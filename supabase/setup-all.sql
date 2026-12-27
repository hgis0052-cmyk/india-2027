-- 自動產生，請勿手改。來源：20261227000100_core.sql、20261227000200_files_admin.sql、20261227000300_hardening.sql、20261227000400_sync.sql、20261228000500_public_mode.sql
-- 在 Supabase 後台 → SQL Editor 貼上全部內容後按 Run；只需要執行一次。

-- ===== 20261227000100_core.sql =====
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

-- ===== 20261227000200_files_admin.sql =====
-- INDIA 2027 V9.0｜私人檔案、備份與搬家紀錄、版本、初始化

-- 私人檔案登記（檔案本體放在 Storage 的 private-files，路徑：空間代號/檔案代號/原檔名）--------
create table public.files (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces (id) on delete restrict,
  kind text not null check (kind in ('photo', 'pdf', 'ticket', 'receipt', 'document', 'other')),
  path text not null unique,
  filename text not null,
  mime text,
  size bigint not null check (size >= 0),
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  linked_collection text,
  linked_key text,
  offline boolean not null default false,
  created_by uuid not null default auth.uid() references auth.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (path like space_id::text || '/' || id::text || '/%')
);
alter table public.files enable row level security;
-- Supabase 預設會把新表的全部權限給 anon 與 authenticated；先收回，再只開放需要的
revoke all on public.files from anon, authenticated;
create policy read_files on public.files for select to authenticated using (public.is_member(space_id));
create policy add_files on public.files for insert to authenticated
  with check (public.is_member(space_id) and created_by = auth.uid());
grant select, insert on public.files to authenticated;

create function public.set_file_deleted(p_file uuid, p_deleted boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare f files;
begin
  select * into f from files where id = p_file for update;
  if not found then raise exception 'file not found'; end if;
  if auth.uid() is null or not is_member(f.space_id) then raise exception 'not allowed' using errcode = '42501'; end if;
  update files set deleted_at = case when p_deleted then coalesce(f.deleted_at, now()) end where id = p_file;
  return jsonb_build_object('status', case when p_deleted then 'deleted' else 'restored' end);
end $$;

-- Storage：只有所屬空間的成員能上傳與讀取；不提供刪除與覆蓋 -------------------------
insert into storage.buckets (id, name, public) values ('private-files', 'private-files', false)
  on conflict (id) do nothing;
create policy private_files_read on storage.objects for select to authenticated
  using (bucket_id = 'private-files' and public.is_member(public.try_uuid((storage.foldername(name))[1])));
create policy private_files_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'private-files' and public.is_member(public.try_uuid((storage.foldername(name))[1])));

-- 備份、搬家、版本紀錄 -----------------------------------------------------------
create table public.backups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete restrict,
  kind text not null check (kind in ('app', 'daily', 'before_restore', 'before_migration')),
  location text not null,
  sha256 text,
  counts jsonb not null default '{}'::jsonb,
  verified_at timestamptz
);
create table public.migration_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete restrict,
  export_id text not null,
  device text,
  owner text check (owner in ('jun', 'zi', 'both')),
  stage text not null default 'preview' check (stage in ('preview', 'trial', 'imported', 'verified', 'reverted')),
  counts jsonb not null default '{}'::jsonb,
  diff jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create table public.app_versions (
  version text primary key,
  schema_version int not null,
  deployed_at timestamptz not null default now(),
  notes text
);
revoke all on public.backups, public.migration_runs, public.app_versions from anon, authenticated;
alter table public.backups enable row level security;
alter table public.migration_runs enable row level security;
alter table public.app_versions enable row level security;
create policy read_backups on public.backups for select to authenticated using (public.is_admin());
create policy read_own_runs on public.migration_runs for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy add_own_runs on public.migration_runs for insert to authenticated
  with check (user_id = auth.uid());
create policy read_versions on public.app_versions for select to authenticated using (true);
grant select on public.backups, public.app_versions to authenticated;
grant select, insert on public.migration_runs to authenticated;
insert into public.app_versions (version, schema_version, notes)
  values ('V9.0-db1', 1, '核心資料表、權限規則、私人檔案、備份與搬家紀錄');

-- 初始化：建立兩人的身分、三個空間與成員資格（只由專案擁有者在 SQL Editor 執行一次）--------
create function public.bootstrap_trip(p_jun_email text, p_zi_email text, p_zi_admin boolean default true)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  ju uuid; zu uuid; sj uuid; sz uuid; ss uuid;
begin
  select id into ju from auth.users where lower(email) = lower(p_jun_email);
  select id into zu from auth.users where lower(email) = lower(p_zi_email);
  if ju is null or zu is null then raise exception '找不到帳號：請先在 Authentication → Users 建立兩個帳號'; end if;
  if ju = zu then raise exception '兩個 email 必須不同'; end if;
  insert into profiles (id, person, display_name, is_admin) values (ju, 'jun', '均大', true)
    on conflict (id) do nothing;
  insert into profiles (id, person, display_name, is_admin) values (zu, 'zi', '姿大', p_zi_admin)
    on conflict (id) do nothing;
  insert into spaces (kind, slug, name) values ('private', 'jun', '均大私人') on conflict (slug) do nothing;
  insert into spaces (kind, slug, name) values ('private', 'zi', '姿大私人') on conflict (slug) do nothing;
  insert into spaces (kind, slug, name) values ('shared', 'shared', '共同') on conflict (slug) do nothing;
  select id into sj from spaces where slug = 'jun';
  select id into sz from spaces where slug = 'zi';
  select id into ss from spaces where slug = 'shared';
  insert into space_members (space_id, user_id, role) values
    (sj, ju, 'admin'), (sz, zu, 'admin'), (ss, ju, 'admin'),
    (ss, zu, case when p_zi_admin then 'admin' else 'editor' end)
    on conflict do nothing;
  return jsonb_build_object('jun_space', sj, 'zi_space', sz, 'shared_space', ss);
end $$;

revoke execute on function public.bootstrap_trip(text, text, boolean) from public, anon, authenticated;
revoke execute on function public.set_file_deleted(uuid, boolean) from public, anon;
grant execute on function public.set_file_deleted(uuid, boolean) to authenticated;

-- ===== 20261227000300_hardening.sql =====
-- 依 Supabase 安全建議：固定 try_uuid 的 search_path
-- （save_record 等寫入函式開放給登入者呼叫是刻意的設計：函式內部會檢查空間成員資格）
alter function public.try_uuid(text) set search_path = '';

-- ===== 20261227000400_sync.sql =====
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

-- ===== 20261228000500_public_mode.sql =====
-- INDIA 2027 V9.0｜公開模式（2026-12-28 使用者選擇「正式網址完全公開」）
-- 開啟後：打開網址的人不用登入（App 會自動建立匿名身分），三個空間都能讀寫；
--   私人內容（content:）仍然只有管理員能改；刪除仍然只是加標記，可以復原；每次修改都留歷史版本。
-- 這個檔案只建立開關，預設是關閉。正式網站開啟：
--   update public.app_settings set value = 'true'::jsonb, updated_at = now() where key = 'public_mode';
-- 改回只限兩人帳號（立即生效）：
--   update public.app_settings set value = 'false'::jsonb, updated_at = now() where key = 'public_mode';
create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
-- 網頁要先知道是不是公開模式，才決定顯示登入畫面或直接進入
create policy read_settings on public.app_settings for select to anon, authenticated using (true);
grant select on public.app_settings to anon, authenticated;
insert into public.app_settings (key, value) values ('public_mode', 'false'::jsonb) on conflict (key) do nothing;

create function public.public_mode() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select value = 'true'::jsonb from app_settings where key = 'public_mode'), false)
$$;

-- 成員判斷：原本的成員，或公開模式時任何已建立身分（含匿名）的人
create or replace function public.is_member(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select s is not null and (
    exists (select 1 from space_members where space_id = s and user_id = auth.uid())
    or (auth.uid() is not null and public.public_mode() and exists (select 1 from spaces where id = s)))
$$;

-- 公開模式時也能看到兩人的名稱（用來顯示「誰改的」）
create policy read_profiles_public on public.profiles for select to authenticated using (public.public_mode());

revoke execute on function public.public_mode() from public, anon;
grant execute on function public.public_mode() to authenticated;
