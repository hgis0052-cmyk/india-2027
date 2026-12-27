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
