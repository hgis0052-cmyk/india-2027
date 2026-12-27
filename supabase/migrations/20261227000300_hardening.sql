-- 依 Supabase 安全建議：固定 try_uuid 的 search_path
-- （save_record 等寫入函式開放給登入者呼叫是刻意的設計：函式內部會檢查空間成員資格）
alter function public.try_uuid(text) set search_path = '';
