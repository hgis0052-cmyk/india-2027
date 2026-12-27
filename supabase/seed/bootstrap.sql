-- 只執行一次：在 Supabase 後台 → SQL Editor 貼上，把兩個 email 換成你在
-- Authentication → Users 建立的帳號，然後按 Run。重複執行不會產生重複資料。
-- 第三個參數 true＝姿大也是管理員；改成 false＝只有均大是管理員。
select public.bootstrap_trip('均大的email@example.com', '姿大的email@example.com', true);
