-- INDIA 2027 V9.0｜第 4 批：同步
-- 1. save_record 多一個選項 p_log_conflict：App 先試著自動合併，真的合併不了才登記成衝突。
--    雲端較新時回傳雲端目前的內容，App 不必再讀一次；登記衝突時回傳衝突編號。
-- 2. save_records：一次寫入多筆（最多 200 筆），每筆各自成功或失敗，不會互相影響。
-- 3. resolve_conflict 可帶 p_data：「保留我的」寫入這台裝置目前的內容；
--    「兩個都保留」帶 p_data 時，寫入兩段合在一起的內容（例如兩段筆記文字）。
-- 只替換函式，不動任何資料表與資料。

drop function public.save_record(uuid, text, text, jsonb, int, text, boolean);
create function public.save_record(
  p_space uuid, p_collection text, p_key text, p_data jsonb,
  p_base_version int, p_device text default null, p_deleted boolean default false,
  p_log_conflict boolean default true)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  cur records; cid uuid;
begin
  if auth.uid() is null or not is_member(p_space) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_collection like 'content:%' and not is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;
  if p_data is null then
    raise exception 'data required';
  end if;
  select * into cur from records
   where space_id = p_space and collection = p_collection and record_key = p_key
   for update;
  if not found then
    -- 本機以為雲端有這筆、但雲端沒有時，仍然存入，不丟資料
    insert into records (space_id, collection, record_key, data, updated_by, device_id, deleted_at)
    values (p_space, p_collection, p_key, p_data, auth.uid(), p_device,
            case when p_deleted then now() end)
    returning * into cur;
    return jsonb_build_object('status', 'created', 'id', cur.id, 'version', cur.version, 'seq', cur.seq);
  end if;
  if cur.data = p_data and (cur.deleted_at is not null) = coalesce(p_deleted, false) then
    return jsonb_build_object('status', 'same', 'id', cur.id, 'version', cur.version, 'seq', cur.seq);
  end if;
  if cur.version <> coalesce(p_base_version, -1) then
    if coalesce(p_log_conflict, true) then
      insert into conflicts (record_id, local_data, local_deleted, local_base_version,
                             remote_data, remote_version, created_by, device_id)
      values (cur.id, p_data, coalesce(p_deleted, false), coalesce(p_base_version, -1),
              cur.data, cur.version, auth.uid(), p_device)
      returning id into cid;
    end if;
    return jsonb_build_object('status', 'conflict', 'id', cur.id, 'version', cur.version, 'seq', cur.seq,
      'conflict_id', cid, 'data', cur.data, 'deleted', cur.deleted_at is not null,
      'updated_at', cur.updated_at, 'updated_by', cur.updated_by, 'device_id', cur.device_id);
  end if;
  insert into record_history (record_id, version, data, deleted_at, updated_at, updated_by)
  values (cur.id, cur.version, cur.data, cur.deleted_at, cur.updated_at, cur.updated_by);
  update records
     set data = p_data, version = cur.version + 1, seq = nextval('public.records_seq'),
         updated_at = now(), updated_by = auth.uid(), device_id = p_device,
         deleted_at = case when p_deleted then coalesce(cur.deleted_at, now()) end
   where id = cur.id
   returning * into cur;
  return jsonb_build_object('status', 'saved', 'id', cur.id, 'version', cur.version, 'seq', cur.seq);
end $$;

-- 一次寫入多筆：每筆各自處理，一筆被拒絕不影響其他筆 --------------------------------
create function public.save_records(p_items jsonb, p_device text default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  it jsonb; one jsonb; res jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) > 200 then
    raise exception 'items must be an array of at most 200';
  end if;
  for it in select value from jsonb_array_elements(p_items) loop
    begin
      one := save_record(try_uuid(it ->> 'space'), it ->> 'collection', it ->> 'key', it -> 'data',
                         coalesce((it ->> 'base_version')::int, 0), p_device,
                         coalesce((it ->> 'deleted')::boolean, false),
                         coalesce((it ->> 'log_conflict')::boolean, false));
    exception when others then
      one := jsonb_build_object('status', 'error', 'code', sqlstate, 'message', sqlerrm);
    end;
    res := res || jsonb_build_array(one || jsonb_build_object(
      'space', it ->> 'space', 'collection', it ->> 'collection', 'key', it ->> 'key'));
  end loop;
  return res;
end $$;

-- 處理衝突：保留我的、保留雲端的、兩個都保留 -----------------------------------
drop function public.resolve_conflict(uuid, text, text);
create function public.resolve_conflict(p_conflict uuid, p_choice text, p_device text default null,
                                        p_data jsonb default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  c conflicts; r records; nk text; nr records; d jsonb; del boolean;
begin
  select * into c from conflicts where id = p_conflict for update;
  if not found then raise exception 'conflict not found'; end if;
  select * into r from records where id = c.record_id for update;
  if auth.uid() is null or not is_member(r.space_id) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if r.collection like 'content:%' and not is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;
  if c.resolved_at is not null then
    return jsonb_build_object('status', 'already', 'resolution', c.resolution);
  end if;
  if p_choice not in ('mine', 'theirs', 'both') then
    raise exception 'choice must be mine, theirs or both';
  end if;
  if p_choice = 'mine' or (p_choice = 'both' and p_data is not null) then
    -- 保留我的：寫入這台裝置的版本（帶 p_data 時寫入它）；兩個都保留＋p_data：寫入合在一起的內容
    d := coalesce(p_data, c.local_data);
    del := case when p_data is null then c.local_deleted else false end;
    insert into record_history (record_id, version, data, deleted_at, updated_at, updated_by)
    values (r.id, r.version, r.data, r.deleted_at, r.updated_at, r.updated_by);
    update records set data = d, version = r.version + 1, seq = nextval('public.records_seq'),
           updated_at = now(), updated_by = auth.uid(), device_id = p_device,
           deleted_at = case when del then now() end
     where id = r.id returning * into r;
  elsif p_choice = 'both' then
    -- 兩個都保留：這台裝置的版本另存成一筆新紀錄
    nk := left(r.record_key, 180) || '~' || left(replace(c.id::text, '-', ''), 8);
    insert into records (space_id, collection, record_key, data, updated_by, device_id)
    values (r.space_id, r.collection, nk, c.local_data, auth.uid(), p_device)
    returning * into nr;
  end if;
  update conflicts set resolved_at = now(), resolved_by = auth.uid(), resolution = p_choice where id = c.id;
  return jsonb_build_object('status', 'resolved', 'resolution', p_choice, 'new_key', nk,
                            'version', r.version, 'seq', r.seq);
end $$;

revoke execute on function public.save_record(uuid, text, text, jsonb, int, text, boolean, boolean) from public, anon;
revoke execute on function public.save_records(jsonb, text) from public, anon;
revoke execute on function public.resolve_conflict(uuid, text, text, jsonb) from public, anon;
grant execute on function public.save_record(uuid, text, text, jsonb, int, text, boolean, boolean) to authenticated;
grant execute on function public.save_records(jsonb, text) to authenticated;
grant execute on function public.resolve_conflict(uuid, text, text, jsonb) to authenticated;
