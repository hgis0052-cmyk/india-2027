-- 在真正的 Supabase 專案上檢查權限規則。全部在一個交易裡執行，最後以錯誤訊息回報結果並整個復原，不留下任何測試資料。
do $$
declare
  ju uuid := gen_random_uuid(); zu uuid := gen_random_uuid(); xu uuid := gen_random_uuid();
  b jsonb; sj uuid; sz uuid; ss uuid; r jsonb; n int; ok boolean; out text := ''; pass int := 0; fail int := 0;
begin
  insert into auth.users (id, email, aud, role) values
    (ju, 'jun.check@example.invalid', 'authenticated', 'authenticated'),
    (zu, 'zi.check@example.invalid', 'authenticated', 'authenticated'),
    (xu, 'x.check@example.invalid', 'authenticated', 'authenticated');
  -- 用測試帳號建立臨時的空間（真正的空間要等兩人的帳號建立後才建立）
  if exists (select 1 from spaces) then raise exception 'RESULT 已有正式空間，略過檢查以免動到資料'; end if;
  b := public.bootstrap_trip('jun.check@example.invalid', 'zi.check@example.invalid', true);
  sj := (b->>'jun_space')::uuid; sz := (b->>'zi_space')::uuid; ss := (b->>'shared_space')::uuid;

  -- A 未登入
  perform set_config('request.jwt.claims', '{"role":"anon"}', true); execute 'set local role anon';
  begin execute 'select count(*) from public.records' into n; ok := (n = 0); exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' A1 未登入讀紀錄被拒；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin execute 'select count(*) from public.profiles' into n; ok := (n = 0); exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' A2 未登入讀身分被拒；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin execute 'select public.save_record($1,''expense'',''e1'',''{}''::jsonb,0)' using ss; ok := false; exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' A3 未登入寫入被拒；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin execute 'select count(*) from storage.objects' into n; ok := (n = 0); exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' A4 未登入讀檔案被拒；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  execute 'reset role';

  -- 均大
  perform set_config('request.jwt.claims', json_build_object('sub', ju, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  r := public.save_record(sj, 'journal', 'd1', '{"t":"均大私人"}'::jsonb, 0, 'chk');
  ok := r->>'status' = 'created'; out := out || case when ok then 'PASS' else 'FAIL' end || ' B1 寫入自己的私人空間；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  r := public.save_record(ss, 'expense', 'e1', '{"twd":190}'::jsonb, 0, 'chk');
  r := public.save_record(ss, 'expense', 'e1', '{"twd":200}'::jsonb, 1, 'chk');
  ok := r->>'status' = 'saved' and (r->>'version')::int = 2; out := out || case when ok then 'PASS' else 'FAIL' end || ' B2 帶版本號修改成功；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin execute 'insert into public.records (space_id,collection,record_key,data,updated_by) values ($1,''x'',''y'',''{}''::jsonb,$2)' using ss, ju; ok := false; exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' B3 直接新增被拒；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin execute 'delete from public.records'; get diagnostics n = row_count; ok := (n = 0); exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' B4 直接刪除被拒；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin execute 'update public.profiles set is_admin = true'; get diagnostics n = row_count; ok := (n = 0); exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' B5 自己改管理員身分被拒；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin execute 'select public.bootstrap_trip(''a'',''b'',true)'; ok := false; exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' B6 登入者不能執行初始化；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin execute 'insert into storage.objects (bucket_id, name) values (''private-files'', $1)' using sj::text || '/f1/a.pdf'; ok := true; exception when others then ok := false; out := out || '(' || sqlerrm || ')'; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' B7 上傳到自己空間；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  execute 'reset role';

  -- 姿大
  perform set_config('request.jwt.claims', json_build_object('sub', zu, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  execute 'select count(*) from public.records where space_id = $1' into n using sj; ok := (n = 0);
  out := out || case when ok then 'PASS' else 'FAIL' end || ' C1 讀不到對方私人空間；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin r := public.save_record(sj, 'journal', 'd2', '{}'::jsonb, 0, 'chk'); ok := false; exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' C2 寫不進對方私人空間；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  execute 'select count(*) from public.records where space_id = $1' into n using ss; ok := (n = 1);
  out := out || case when ok then 'PASS' else 'FAIL' end || ' C3 讀得到共同空間；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  r := public.save_record(ss, 'expense', 'e1', '{"twd":210}'::jsonb, 1, 'chk');
  ok := r->>'status' = 'conflict'; out := out || case when ok then 'PASS' else 'FAIL' end || ' C4 舊版本號修改：不覆蓋、存成衝突；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  execute 'select (data->>''twd'')::int from public.records where record_key = ''e1''' into n; ok := (n = 200);
  out := out || case when ok then 'PASS' else 'FAIL' end || ' C5 雲端維持較新版本；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  execute 'select count(*) from storage.objects where bucket_id = ''private-files''' into n; ok := (n = 0);
  out := out || case when ok then 'PASS' else 'FAIL' end || ' C6 讀不到對方私人檔案；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin execute 'insert into storage.objects (bucket_id, name) values (''private-files'', $1)' using sj::text || '/f2/b.pdf'; ok := false; exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' C7 上傳到對方空間被拒；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  execute 'reset role';

  -- 不在空間裡的帳號
  perform set_config('request.jwt.claims', json_build_object('sub', xu, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  execute 'select count(*) from public.records' into n; ok := (n = 0);
  out := out || case when ok then 'PASS' else 'FAIL' end || ' D1 外人讀不到任何紀錄；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  execute 'select count(*) from public.profiles' into n; ok := (n = 0);
  out := out || case when ok then 'PASS' else 'FAIL' end || ' D2 外人看不到兩人身分；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin r := public.save_record(ss, 'expense', 'e9', '{}'::jsonb, 0, 'chk'); ok := false; exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' D3 外人寫入被拒；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  begin r := public.save_records(jsonb_build_array(jsonb_build_object('space', ss, 'collection', 'st:notes', 'key', 'd9', 'data', '{"v":1}'::jsonb))); ok := r->0->>'status' = 'error'; exception when others then ok := true; end;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' D4 外人批次寫入被拒；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  execute 'reset role';

  -- 第 4 批：同步
  perform set_config('request.jwt.claims', json_build_object('sub', ju, 'role', 'authenticated')::text, true); execute 'set local role authenticated';
  r := public.save_records(jsonb_build_array(
    jsonb_build_object('space', ss, 'collection', 'st:expenses', 'key', 'x1', 'data', '{"v":{"id":"x1"}}'::jsonb, 'base_version', 0),
    jsonb_build_object('space', sz, 'collection', 'st:flow_journal', 'key', 'd1', 'data', '{"v":"x"}'::jsonb, 'base_version', 0)), 'chk');
  ok := r->0->>'status' = 'created' and r->1->>'status' = 'error';
  out := out || case when ok then 'PASS' else 'FAIL' end || ' M1 批次寫入：各筆各自成功或被拒；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  r := public.save_record(ss, 'expense', 'e1', '{"twd":999}'::jsonb, 1, 'chk', false, false);
  ok := r->>'status' = 'conflict' and r->>'conflict_id' is null and (r->'data'->>'twd')::int = 200;
  out := out || case when ok then 'PASS' else 'FAIL' end || ' M2 先試合併：回傳雲端內容、不登記衝突；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  r := public.save_record(ss, 'expense', 'e1', '{"twd":999}'::jsonb, 1, 'chk', false, true);
  r := public.resolve_conflict((r->>'conflict_id')::uuid, 'mine', 'chk', '{"twd":555}'::jsonb);
  execute 'select (data->>''twd'')::int from public.records where record_key = ''e1''' into n; ok := (n = 555);
  out := out || case when ok then 'PASS' else 'FAIL' end || ' M3 保留我的（帶目前內容）；'; if ok then pass := pass + 1; else fail := fail + 1; end if;
  execute 'reset role';
  ok := not has_function_privilege('anon', 'public.save_records(jsonb,text)', 'execute')
    and not has_function_privilege('anon', 'public.save_record(uuid,text,text,jsonb,int,text,boolean,boolean)', 'execute')
    and has_function_privilege('authenticated', 'public.save_records(jsonb,text)', 'execute');
  out := out || case when ok then 'PASS' else 'FAIL' end || ' M4 新函式只給登入者使用；'; if ok then pass := pass + 1; else fail := fail + 1; end if;

  raise exception 'RESULT % fail / % ｜%', fail, pass + fail, out;
end $$;
