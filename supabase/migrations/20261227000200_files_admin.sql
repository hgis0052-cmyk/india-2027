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
