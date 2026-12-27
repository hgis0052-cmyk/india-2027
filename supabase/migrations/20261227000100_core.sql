-- INDIA 2027 V9.0｜核心資料表與權限規則
-- 原則：沒登入讀不到任何資料；只能讀寫自己所屬空間；前端不能直接改表，只能透過函式寫入；
--      不提供刪除，刪除只是標記；每次修改前的版本存進歷史；雲端較新時不覆蓋，改存成衝突。


create table public.profiles (
  id uuid primary key references auth.users (id) on delete restrict,
  person text not null unique check (person in ('jun', 'zi')),
  display_name text not null,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.spaces (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('private', 'shared')),
  slug text not null unique check (slug in ('jun', 'zi', 'shared')),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.space_members (
  space_id uuid not null references public.spaces (id) on delete restrict,
  user_id uuid not null references auth.users (id) on delete restrict,
  role text not null default 'editor' check (role in ('admin', 'editor', 'viewer')),
  primary key (space_id, user_id)
);

create sequence public.records_seq;

create table public.records (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces (id) on delete restrict,
  collection text not null check (collection ~ '^[a-z][a-z0-9_:-]{0,63}$'),
  record_key text not null check (length(record_key) between 1 and 200),
  data jsonb not null,
  version int not null default 1,
  seq bigint not null default nextval('public.records_seq'),
  updated_at timestamptz not null default now(),
  updated_by uuid not null references auth.users (id) on delete restrict,
  device_id text,
  deleted_at timestamptz,
  unique (space_id, collection, record_key)
);
create index records_space_seq on public.records (space_id, seq);

create table public.record_history (
  id bigint generated always as identity primary key,
  record_id uuid not null references public.records (id) on delete restrict,
  version int not null,
  data jsonb not null,
  deleted_at timestamptz,
  updated_at timestamptz not null,
  updated_by uuid not null,
  saved_at timestamptz not null default now(),
  unique (record_id, version)
);

create table public.conflicts (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.records (id) on delete restrict,
  local_data jsonb not null,
  local_deleted boolean not null default false,
  local_base_version int not null,
  remote_data jsonb not null,
  remote_version int not null,
  created_by uuid not null references auth.users (id) on delete restrict,
  device_id text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users (id) on delete restrict,
  resolution text check (resolution in ('mine', 'theirs', 'both'))
);
create index conflicts_open on public.conflicts (record_id) where resolved_at is null;

-- 小工具 --------------------------------------------------------------------
create function public.try_uuid(t text) returns uuid
language plpgsql immutable as $$
begin
  return t::uuid;
exception when others then
  return null;
end $$;

create function public.is_member(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select s is not null and exists (
    select 1 from space_members where space_id = s and user_id = auth.uid())
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from profiles where id = auth.uid()), false)
$$;

-- 權限規則 --------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.spaces enable row level security;
alter table public.space_members enable row level security;
alter table public.records enable row level security;
alter table public.record_history enable row level security;
alter table public.conflicts enable row level security;

create policy read_profiles on public.profiles for select to authenticated
  using (exists (select 1 from public.space_members m where m.user_id = auth.uid()));
create policy read_spaces on public.spaces for select to authenticated
  using (public.is_member(id));
create policy read_own_membership on public.space_members for select to authenticated
  using (public.is_member(space_id));
create policy read_records on public.records for select to authenticated
  using (public.is_member(space_id));
create policy read_history on public.record_history for select to authenticated
  using (exists (select 1 from public.records r where r.id = record_id and public.is_member(r.space_id)));
create policy read_conflicts on public.conflicts for select to authenticated
  using (exists (select 1 from public.records r where r.id = record_id and public.is_member(r.space_id)));
-- 以上六張表都沒有 insert／update／delete 規則：前端不能直接改表或刪除。

-- 寫入：帶著「修改前看到的版本號」；雲端已較新時不覆蓋 ----------------------------
create function public.save_record(
  p_space uuid, p_collection text, p_key text, p_data jsonb,
  p_base_version int, p_device text default null, p_deleted boolean default false)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  cur records;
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
    if coalesce(p_base_version, 0) <> 0 then
      -- 本機以為雲端有這筆，但雲端沒有：仍然存入，不丟資料
      null;
    end if;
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
    insert into conflicts (record_id, local_data, local_deleted, local_base_version,
                           remote_data, remote_version, created_by, device_id)
    values (cur.id, p_data, coalesce(p_deleted, false), coalesce(p_base_version, -1),
            cur.data, cur.version, auth.uid(), p_device);
    return jsonb_build_object('status', 'conflict', 'id', cur.id, 'version', cur.version, 'seq', cur.seq);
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

-- 處理衝突：保留我的、保留雲端的、兩個都保留 -----------------------------------
create function public.resolve_conflict(p_conflict uuid, p_choice text, p_device text default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  c conflicts; r records; nk text; nr records;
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
  if p_choice = 'mine' then
    insert into record_history (record_id, version, data, deleted_at, updated_at, updated_by)
    values (r.id, r.version, r.data, r.deleted_at, r.updated_at, r.updated_by);
    update records set data = c.local_data, version = r.version + 1, seq = nextval('public.records_seq'),
           updated_at = now(), updated_by = auth.uid(), device_id = p_device,
           deleted_at = case when c.local_deleted then now() end
     where id = r.id;
  elsif p_choice = 'both' then
    nk := left(r.record_key, 180) || '~' || left(replace(c.id::text, '-', ''), 8);
    insert into records (space_id, collection, record_key, data, updated_by, device_id)
    values (r.space_id, r.collection, nk, c.local_data, auth.uid(), p_device)
    returning * into nr;
  elsif p_choice <> 'theirs' then
    raise exception 'choice must be mine, theirs or both';
  end if;
  update conflicts set resolved_at = now(), resolved_by = auth.uid(), resolution = p_choice where id = c.id;
  return jsonb_build_object('status', 'resolved', 'resolution', p_choice, 'new_key', nk);
end $$;

-- 回到舊版本：舊版本成為新的一版，原本的版本也留在歷史裡 ----------------------------
create function public.restore_version(p_record uuid, p_version int, p_device text default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  r records; h record_history;
begin
  select * into r from records where id = p_record for update;
  if not found then raise exception 'record not found'; end if;
  if auth.uid() is null or not is_member(r.space_id) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if r.collection like 'content:%' and not is_admin() then
    raise exception 'admin only' using errcode = '42501';
  end if;
  select * into h from record_history where record_id = r.id and version = p_version;
  if not found then raise exception 'version not found'; end if;
  insert into record_history (record_id, version, data, deleted_at, updated_at, updated_by)
  values (r.id, r.version, r.data, r.deleted_at, r.updated_at, r.updated_by);
  update records set data = h.data, deleted_at = h.deleted_at, version = r.version + 1,
         seq = nextval('public.records_seq'), updated_at = now(), updated_by = auth.uid(), device_id = p_device
   where id = r.id returning * into r;
  return jsonb_build_object('status', 'restored', 'version', r.version, 'from_version', p_version);
end $$;

-- 函式與資料表的存取權：沒登入一律沒有；登入者只能讀（再由權限規則過濾）與呼叫寫入函式 ----
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
grant select on public.profiles, public.spaces, public.space_members, public.records,
  public.record_history, public.conflicts to authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.save_record(uuid, text, text, jsonb, int, text, boolean) to authenticated;
grant execute on function public.resolve_conflict(uuid, text, text) to authenticated;
grant execute on function public.restore_version(uuid, int, text) to authenticated;
grant execute on function public.is_member(uuid) to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.try_uuid(text) to authenticated;
