/* 均大♾️姿大 INDIA 2027｜雲端版啟動程式
   流程：登入 → 讀取兩人的空間 → 從私人資料庫取回私人內容（星盤、流日文章、行程、航班）
        → 與公開程式組合 → 執行 App。私人內容只在登入後從資料庫下載，不放在公開網址上。
   第一次使用時，管理員從舊版離線檔案匯入私人內容（只做一次）。 */
(function () {
  'use strict';
  var CFG = window.JZ_CONFIG || {};
  var RE = /\/\*@@PRIVATE:([\w.]+)@@\*\/|@@TOKEN:(t\d+)@@/g;
  // 選用的私人段落：之後才新增的內容（例如靈魂專書新章）。資料庫有就放進去，沒有就留空，不影響開啟
  var RE_OPT = /\/\*@@PRIVATE\?:([\w.]+)@@\*\//g;
  var sb = null, ctx = {}, box = null, publicText = null, layout = null;

  // ---------- 離線：網站本身由 sw.js 存在手機；私人內容每次成功載入後存在這台手機的 IndexedDB ----------
  // 沒有網路時，用這份存檔開啟；修改照常存在手機，恢復網路後由同步程式上傳。登出時刪除。
  var OFF_DB = 'jz-boot', OFF_KEY = 'last';
  function offDb() { return new Promise(function (ok, no) { var r = indexedDB.open(OFF_DB, 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function offPut(v) { return offDb().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, OFF_KEY); t.oncomplete = function () { ok(true); }; t.onerror = function () { no(t.error); }; }); }).catch(function () { return false; }); }
  function offGet() { return offDb().then(function (d) { return new Promise(function (ok) { var r = d.transaction('kv').objectStore('kv').get(OFF_KEY); r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  function offClear() { return offDb().then(function (d) { return new Promise(function (ok) { var t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(OFF_KEY); t.oncomplete = function () { ok(); }; t.onerror = function () { ok(); }; }); }).catch(function () {}); }
  function isNetErr(e) { return navigator.onLine === false || /fetch|network|load failed|offline|timeout|connection/i.test(String((e && (e.message || e.details)) || e || '')); }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function deviceId() {
    try { var d = localStorage.getItem('jz-device'); if (!d) { d = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); localStorage.setItem('jz-device', d); } return d; } catch (e) { return 'd-unknown'; }
  }

  // ---------- 畫面 ----------
  var CSS = '#jzBoot{position:fixed;inset:0;z-index:2147483000;background:#fdf6ec;color:#2b2622;overflow:auto;'
    + 'font:16px/1.7 -apple-system,"PingFang TC","Noto Sans TC",sans-serif;display:flex;align-items:flex-start;justify-content:center;padding:max(24px,env(safe-area-inset-top)) 16px 32px}'
    + '#jzBoot .jz-card{width:100%;max-width:420px;margin-top:6vh;background:#fff;border:1px solid #eadfcf;border-radius:16px;padding:24px 20px;box-shadow:0 1px 2px rgba(0,0,0,.04)}'
    + '#jzBoot h1{font-size:22px;line-height:1.35;margin:0 0 4px;color:#165B45}#jzBoot h2{font-size:19px;margin:0 0 8px;color:#165B45}'
    + '#jzBoot .jz-sub{margin:0 0 18px;color:#6b6259;font-size:15px}#jzBoot p{margin:8px 0}'
    + '#jzBoot label.jz-f{display:block;margin:12px 0 4px;font-weight:600;font-size:15px}'
    + '#jzBoot input[type=email],#jzBoot input[type=password],#jzBoot input[type=text]{box-sizing:border-box;width:100%;font-size:16px;padding:12px;border:1px solid #cfc3b3;border-radius:10px;background:#fff;color:#2b2622}'
    + '#jzBoot input:focus{outline:3px solid rgba(22,91,69,.35);border-color:#165B45}'
    + '#jzBoot .jz-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 18px;margin-top:16px;width:100%;box-sizing:border-box;border:0;border-radius:12px;background:#165B45;color:#fff;font-size:17px;font-weight:700;cursor:pointer}'
    + '#jzBoot .jz-btn.sec{background:#fff;color:#165B45;border:1px solid #165B45;font-weight:600}'
    + '#jzBoot .jz-btn[disabled]{opacity:.6;cursor:default}'
    + '#jzBoot .jz-err{color:#9a2d1b;background:#fbeae6;border-radius:10px;padding:10px 12px;margin-top:12px;font-size:15px}'
    + '#jzBoot .jz-ok{color:#1d6b3a}#jzBoot .jz-note{font-size:13px;color:#6b6259;margin-top:14px}'
    + '#jzBoot .jz-chk{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:15px;min-height:44px}'
    + '#jzBoot .jz-chk input{width:20px;height:20px}#jzBoot .jz-spin{width:28px;height:28px;border:3px solid #d9eade;border-top-color:#165B45;border-radius:50%;animation:jzs 0.9s linear infinite;margin:8px auto}'
    + '@keyframes jzs{to{transform:rotate(360deg)}}#jzBoot .jz-file input{position:absolute;left:-9999px}'
    + '#jzBoot ol{padding-left:20px;margin:8px 0}#jzBoot li{margin:6px 0}#jzBoot .jz-bar{height:8px;background:#eadfcf;border-radius:4px;overflow:hidden;margin-top:12px}#jzBoot .jz-bar i{display:block;height:100%;background:#165B45;width:0}'
    + '#jzTrial{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#fff3d6;color:#5a4300;border-bottom:1px solid #f0d98c;padding:8px 12px;font:14px/1.5 -apple-system,"PingFang TC","Noto Sans TC",sans-serif}'
    + '#jzTrial span{flex:1 1 220px}#jzTrial button{min-height:36px;padding:0 12px;border-radius:8px;border:1px solid #b08a00;background:#fff;color:#5a4300;font-size:14px}'
    + '@media (prefers-color-scheme: dark){#jzBoot{background:#1d1a17;color:#eee6dc}#jzBoot .jz-card{background:#26221e;border-color:#3a342d}#jzBoot input[type=email],#jzBoot input[type=password],#jzBoot input[type=text]{background:#1d1a17;color:#eee6dc;border-color:#4a433b}#jzBoot .jz-sub,#jzBoot .jz-note{color:#b9ada0}#jzBoot h1,#jzBoot h2{color:#7fc4a6}#jzBoot .jz-btn.sec{background:transparent;color:#7fc4a6;border-color:#7fc4a6}}';

  function mount() {
    if (!document.getElementById('jzBootCss')) { var st = document.createElement('style'); st.id = 'jzBootCss'; st.textContent = CSS; document.head.appendChild(st); }
    box = document.createElement('div'); box.id = 'jzBoot'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'jzTitle');
    document.body.appendChild(box);
  }
  function card(html) { box.innerHTML = '<div class="jz-card">' + html + '</div>'; var f = box.querySelector('[autofocus]'); if (f) try { f.focus(); } catch (e) {} }
  function head(sub) { return '<h1 id="jzTitle">均大♾️姿大 INDIA 2027</h1><p class="jz-sub">' + esc(sub) + '</p>'; }
  function loading(msg) { card(head('私人雲端版') + '<div class="jz-spin" aria-hidden="true"></div><p style="text-align:center" role="status">' + esc(msg) + '</p>'); }
  function message(title, body, actions) {
    card(head('私人雲端版') + '<h2>' + esc(title) + '</h2><p>' + esc(body) + '</p>' + (actions || []).map(function (a, i) { return '<button type="button" class="jz-btn' + (i ? ' sec' : '') + '" data-act="' + a[0] + '">' + esc(a[1]) + '</button>'; }).join(''));
    box.querySelectorAll('[data-act]').forEach(function (b) { b.addEventListener('click', function () { act(b.getAttribute('data-act')); }); });
  }
  function act(a) { if (a === 'retry') { if (navigator.onLine === false) offlineStart(); else afterLogin(); } else if (a === 'logout') logout(); else if (a === 'login') showLogin(); else if (a === 'guest') guestStart(); }
  var PERSON_KEY = 'jz-guest-person', publicOn = false;
  var PNAME = { jun: '均大', zi: '姿大', '*': '訪客' }, PICK_KEY = 'jz-pick-person';

  function showLogin(err) {
    card(head('私人雲端版・請登入')
      + '<form id="jzLogin" novalidate>'
      + '<label class="jz-f" for="jzEmail">Email</label><input id="jzEmail" type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" required autofocus>'
      + '<label class="jz-f" for="jzPw">密碼</label><input id="jzPw" type="password" autocomplete="current-password" required>'
      + '<label class="jz-chk"><input type="checkbox" id="jzShow"> 顯示密碼</label>'
      + (err ? '<div class="jz-err" role="alert">' + esc(err) + '</div>' : '')
      + '<button class="jz-btn" type="submit">登入</button></form>'
      + (publicOn ? '<button type="button" class="jz-btn sec" data-act="guest">不用登入，直接進入</button>' : '')
      + '<p class="jz-note">' + (publicOn ? '網站目前是公開的，不登入也能進入。均大、姿大的帳號仍然可以登入。' : '只有均大、姿大兩個帳號能登入，沒有開放註冊。') + '忘記密碼時，請均大在 Supabase 後台重設。</p>');
    var gb = box.querySelector('[data-act=guest]'); if (gb) gb.addEventListener('click', guestStart);
    var f = document.getElementById('jzLogin');
    document.getElementById('jzShow').addEventListener('change', function (e) { document.getElementById('jzPw').type = e.target.checked ? 'text' : 'password'; });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var em = document.getElementById('jzEmail').value.trim(), pw = document.getElementById('jzPw').value;
      if (!em || !pw) { showLogin('請輸入 Email 和密碼。'); return; }
      doLogin(em, pw);
    });
  }
  function mapErr(e) {
    var m = String((e && (e.message || e.error_description || e.msg)) || e || '');
    if (/invalid login credentials|invalid_grant|invalid_credentials/i.test(m)) return 'Email 或密碼不正確。';
    if (/email not confirmed/i.test(m)) return '這個帳號還沒有確認，請在 Supabase 後台確認這個帳號。';
    if (/fetch|network|load failed|timeout/i.test(m)) return '連不上伺服器，請確認網路後再試一次。';
    return '登入失敗：' + m;
  }

  // ---------- 登入 ----------
  function doLogin(email, pw) {
    loading('登入中…');
    sb.auth.signInWithPassword({ email: email, password: pw }).then(function (r) {
      if (r.error || !r.data || !r.data.session) { showLogin(mapErr(r.error)); return; }
      afterLogin();
    }, function (e) { showLogin(mapErr(e)); });
  }
  function logout() {
    loading('登出中…');
    var done = function () { location.reload(); };
    offClear().then(function () { return sb.auth.signOut(); }).then(done, done);
  }

  function afterLogin() {
    loading('正在讀取你的空間…');
    sb.auth.getSession().then(function (r) {
      var s = r && r.data && r.data.session; if (!s) { showLogin(); return null; }
      return Promise.all([
        sb.from('profiles').select('person,display_name,is_admin').eq('id', s.user.id).maybeSingle(),
        sb.from('spaces').select('id,slug,kind,name')
      ]).then(function (a) {
        var p = a[0], sp = a[1];
        if ((p.error || sp.error) && isNetErr(p.error || sp.error)) { offlineStart(); return; }
        if (p.error || sp.error) { message('讀取失敗', '暫時讀不到資料，請稍後再試。（' + ((p.error || sp.error).message || '') + '）', [['retry', '再試一次'], ['logout', '登出']]); return; }
        var shared = (sp.data || []).filter(function (x) { return x.slug === 'shared'; })[0];
        var prof = p.data, guest = false;
        if (!shared && s.user.is_anonymous) { sb.auth.signOut().then(function () { showLogin('網站已改回需要登入，請用帳號登入。'); }, function () { showLogin(); }); return; }
        if (!prof && shared && (s.user.is_anonymous || publicOn)) { // 公開模式：不用登入，直接進入；按「換人」才選是誰
          var who = null, pick = false;
          try { who = localStorage.getItem(PERSON_KEY); pick = sessionStorage.getItem(PICK_KEY) === '1'; } catch (e) {}
          if (pick) { pickPerson(); return; }
          if (who !== 'jun' && who !== 'zi') who = '*';
          prof = { person: who, display_name: PNAME[who], is_admin: false, guest: true }; guest = true;
        }
        if (!prof || !shared) { message('這個帳號還沒有加入旅行', '這個帳號登入成功，但還沒有被加入你們的旅行空間。請管理員在資料庫完成設定。', [['logout', '登出']]); return; }
        ctx = { user: s.user, profile: prof, spaces: sp.data, shared: shared };
        window.JZ_CLOUD = { sb: sb, user: s.user, profile: prof, spaces: sp.data, shared: shared, env: CFG.env || '', device: deviceId(),
          cacheId: guest ? s.user.id + '-' + (prof.person === '*' ? 'all' : prof.person) : s.user.id, guest: guest, pub: publicOn,
          switchPerson: function () { try { sessionStorage.setItem(PICK_KEY, '1'); } catch (e) {} location.reload(); },
          logout: function () { if (!box) mount(); logout(); } };
        return loadApp();
      });
    }).catch(function (e) { if (isNetErr(e)) { offlineStart(); return; } message('讀取失敗', '暫時讀不到資料：' + ((e && e.message) || e), [['retry', '再試一次'], ['logout', '登出']]); });
  }
  function pickPerson() {
    card(head('私人雲端版') + '<h2>這支手機是誰在用？</h2><p>不用登入。選一次，這支手機會記住；之後可以在最上面那條按「換人」再改。</p>'
      + '<button type="button" class="jz-btn" data-person="jun">均大</button><button type="button" class="jz-btn" data-person="zi">姿大</button>'
      + '<button type="button" class="jz-btn sec" data-person="*">訪客（不指定）</button>'
      + '<p class="jz-note">網站目前是公開的：知道網址的人都能看到和修改內容（刪除的資料可以復原）。</p>'
      + '<button type="button" class="jz-btn sec" data-act="login">改用帳號登入</button>');
    box.querySelectorAll('[data-person]').forEach(function (b) { b.addEventListener('click', function () { try { localStorage.setItem(PERSON_KEY, b.getAttribute('data-person')); sessionStorage.removeItem(PICK_KEY); } catch (e) {} afterLogin(); }); });
    box.querySelector('[data-act=login]').addEventListener('click', function () { try { sessionStorage.removeItem(PICK_KEY); } catch (e) {} sb.auth.signOut().then(function () { showLogin(); }, function () { showLogin(); }); });
  }
  function checkPublic() {
    return sb.from('app_settings').select('value').eq('key', 'public_mode').maybeSingle()
      .then(function (r) { if (r.error && isNetErr(r.error)) throw r.error; publicOn = !r.error && !!r.data && r.data.value === true; return publicOn; });
  }
  function registerSW() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    var had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('/sw.js').then(function (reg) {
      var tell = function (w) { if (!had || !w) return; updateNote(w); };
      if (reg.waiting) tell(reg.waiting);
      reg.addEventListener('updatefound', function () { var w = reg.installing; if (w) w.addEventListener('statechange', function () { if (w.state === 'installed') tell(w); }); });
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (window.JZ_UPDATING) location.reload(); });
  }
  function updateNote(w) {
    if (document.getElementById('jzUpdNote')) return;
    var b = document.createElement('button'); b.id = 'jzUpdNote'; b.type = 'button';
    b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:9999;background:#165B45;color:#FFF8EF;border:0;border-radius:999px;padding:10px 18px;font-size:15px;box-shadow:0 4px 16px rgba(0,0,0,.25)';
    b.textContent = '有新版本，點這裡更新';
    b.addEventListener('click', function () { window.JZ_UPDATING = true; b.textContent = '更新中…'; w.postMessage('skipWaiting'); });
    document.body.appendChild(b);
  }
  function guestStart() {
    loading('正在開啟…');
    sb.auth.signInAnonymously().then(function (r) {
      if (r.error || !r.data || !r.data.session) { publicOn = false; showLogin('「不用登入」的設定還沒完成，先用帳號登入。（' + ((r.error && r.error.message) || '') + '）'); return; }
      afterLogin();
    }, function (e) { showLogin(mapErr(e)); });
  }

  // ---------- 私人內容 ----------
  function getPublic() {
    if (publicText && layout) return Promise.resolve();
    return Promise.all([
      fetch('/app-public.txt', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('讀不到程式檔（' + r.status + '）'); return r.text(); }),
      fetch('/private-layout.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('讀不到設定檔（' + r.status + '）'); return r.json(); })
    ]).then(function (a) { publicText = a[0]; layout = a[1]; });
  }
  function neededIds() {
    var code = [], token = [], m; RE.lastIndex = 0;
    while ((m = RE.exec(publicText))) { if (m[1]) { if (code.indexOf(m[1]) < 0) code.push(m[1]); } else if (token.indexOf(m[2]) < 0) token.push(m[2]); }
    return { code: code, token: token };
  }
  function loadContent() {
    return sb.from('records').select('collection,record_key,data,version')
      .eq('space_id', ctx.shared.id).in('collection', ['content:code', 'content:token', 'content:manifest']).is('deleted_at', null)
      .then(function (r) {
        if (r.error) throw new Error(r.error.message || '讀不到私人內容');
        var c = { code: {}, token: {}, version: {}, manifest: null };
        (r.data || []).forEach(function (x) {
          c.version[x.collection + '|' + x.record_key] = x.version;
          if (x.collection === 'content:code') c.code[x.record_key] = x.data && x.data.t;
          else if (x.collection === 'content:token') c.token[x.record_key] = x.data && x.data.t;
          else c.manifest = x.data;
        });
        return c;
      });
  }
  function loadApp() {
    loading('正在載入 App…');
    return Promise.all([getPublic(), loadContent()]).then(function (a) {
      var c = a[1], need = neededIds();
      // 私人內容之後可能更新（例如修正星盤、補行程），所以只檢查每一段都在，不再比對舊版長度
      var missing = need.code.filter(function (id) { return typeof c.code[id] !== 'string' || !c.code[id].length; })
        .concat(need.token.filter(function (id) { return typeof c.token[id] !== 'string' || !c.token[id].length; }));
      if (missing.length) {
        if (ctx.profile.is_admin) { importScreen(); return; }
        message('私人內容還沒匯入', '私人內容要由管理員先匯入一次。請均大登入完成匯入後，再按「再試一次」。', [['retry', '再試一次'], ['logout', '登出']]); return;
      }
      var J = window.JZ_CLOUD;
      offPut({ at: Date.now(), user: { id: ctx.user.id, is_anonymous: !!ctx.user.is_anonymous }, profile: ctx.profile, spaces: ctx.spaces, shared: ctx.shared,
        cacheId: J.cacheId, guest: J.guest, code: c.code, token: c.token });
      assembleRun(c);
    }).catch(function (e) { if (isNetErr(e)) { offlineStart(); return; } message('載入失敗', String((e && e.message) || e), [['retry', '再試一次'], ['logout', '登出']]); });
  }
  function assembleRun(c) {
    RE.lastIndex = 0;
    run(publicText.replace(RE_OPT, function (_, id) { return typeof c.code[id] === 'string' ? c.code[id] : ''; })
      .replace(RE, function (_, cid, tid) { return cid ? c.code[cid] : c.token[tid]; }));
  }
  function offlineStart() {
    loading('沒有網路，正在用這支手機上次存的資料開啟…');
    return Promise.all([offGet(), getPublic().then(function () { return true; }, function () { return false; })]).then(function (a) {
      var o = a[0];
      if (!o || !a[1] || !o.code) { message('目前沒有網路', '這支手機還沒有存過離線資料。請在有網路的地方打開一次網站，之後沒有網路也能打開。', [['retry', '再試一次']]); return; }
      ctx = { user: o.user, profile: o.profile, spaces: o.spaces, shared: o.shared };
      window.JZ_CLOUD = { sb: sb, user: o.user, profile: o.profile, spaces: o.spaces, shared: o.shared, env: CFG.env || '', device: deviceId(),
        cacheId: o.cacheId, guest: !!o.guest, offline: true, offlineAt: o.at,
        switchPerson: function () { try { sessionStorage.setItem(PICK_KEY, '1'); } catch (e) {} location.reload(); },
        logout: function () { if (!box) mount(); logout(); } };
      assembleRun(o);
      offlineNote(o.at);
    });
  }
  function offlineNote(at) {
    var d = new Date(at), t = (d.getMonth() + 1) + '/' + d.getDate() + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    var n = document.createElement('div'); n.id = 'jzOffNote'; n.setAttribute('role', 'status');
    n.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:9999;background:#262626;color:#FFF8EF;border-radius:12px;padding:10px 14px;font-size:14px;line-height:1.5;box-shadow:0 4px 16px rgba(0,0,0,.25)';
    n.textContent = '離線模式：使用這支手機在 ' + t + ' 存下的內容。修改會先存在手機，恢復網路後自動上傳。';
    n.addEventListener('click', function () { n.remove(); }); document.body.appendChild(n);
    setTimeout(function () { if (n.parentNode) n.remove(); }, 9000);
    window.addEventListener('online', function () { if (n.parentNode) n.remove(); }, { once: true });
  }
  function run(js) {
    var go = function () {
      if (box) { box.remove(); box = null; }
      var s = document.createElement('script'); s.textContent = js; document.body.appendChild(s);
      if (window.JZSync) window.JZSync.attach(); else trialBar();
      window.JZ_CLOUD.loaded = true;
    };
    if (!window.JZSync) { go(); return; }
    loading('正在同步你們的資料…');
    window.JZSync.prepare(window.JZ_CLOUD).then(go, go);
  }
  function trialBar() { // 同步程式沒有載入時的備用提示
    var bar = document.createElement('div'); bar.id = 'jzTrial'; bar.setAttribute('role', 'note');
    bar.innerHTML = '<span><b>試用版</b>：同步功能沒有載入，在這裡新增的資料只存在這台裝置。請繼續在原本的網站記錄。</span><button type="button" id="jzLogout">登出 ' + esc(ctx.profile.display_name) + '</button>';
    document.body.insertBefore(bar, document.body.firstChild);
    document.getElementById('jzLogout').addEventListener('click', function () { window.JZ_CLOUD.logout(); });
  }

  // ---------- 匯入（管理員，只做一次） ----------
  function importScreen(err, okMsg) {
    card(head('私人雲端版・第一次設定')
      + '<h2>匯入私人內容</h2>'
      + '<p>星盤、流日文章、行程與航班這些私人內容，不會放在公開網址上，要從你手上的離線版檔案匯入到你們的私人資料庫。只需要做一次。</p>'
      + '<ol><li>先把對話裡的離線版檔案 <b>JunDa_ZiDa_INDIA_2027_V9.0_b1.html</b> 存到手機。</li><li>按下面的按鈕，選擇這個檔案。</li></ol>'
      + '<label class="jz-btn jz-file" tabindex="0">選擇離線版檔案<input type="file" id="jzFile" accept=".html,text/html"></label>'
      + (err ? '<div class="jz-err" role="alert">' + esc(err) + '</div>' : '')
      + (okMsg ? '<p class="jz-ok" role="status">' + esc(okMsg) + '</p>' : '')
      + '<button type="button" class="jz-btn sec" data-act="logout">登出</button>'
      + '<p class="jz-note">檔案只在這支手機上讀取，私人內容會直接存進只有你們兩人能讀取的資料庫。</p>');
    box.querySelector('[data-act=logout]').addEventListener('click', logout);
    document.getElementById('jzFile').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      importFile(f);
    });
  }
  function sha256Hex(text) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
  }
  function stripEmbedded(t) { return t.replace(/<script>var V85_EMB=[\s\S]*?<\/script>\n/, ''); }
  function extract(J) { // 依位置表直接切出（檔案已用 SHA-256 確認是 V9.0-b1，位置一定正確）
    var out = { code: {}, token: {} }, need = neededIds();
    if (!layout.at) throw new Error('缺少位置資訊');
    need.code.concat(need.token).forEach(function (id) {
      var at = layout.at[id], len = layout.length[id];
      if (typeof at !== 'number' || typeof len !== 'number') throw new Error('缺少位置資訊：' + id);
      var val = J.substr(at, len); if (val.length !== len) throw new Error('檔案太短：' + id);
      if (/^t\d+$/.test(id)) out.token[id] = val; else out.code[id] = val;
    });
    return out;
  }
  function importFile(file) {
    loading('正在檢查檔案…');
    var rd = new FileReader();
    rd.onerror = function () { importScreen('讀不到這個檔案，請再選一次。'); };
    rd.onload = function () {
      var t = stripEmbedded(String(rd.result || ''));
      sha256Hex(t).then(function (h) {
        if (h !== layout.legacySha) { importScreen('這個檔案不是 V9.0 第一批的離線版（JunDa_ZiDa_INDIA_2027_V9.0_b1.html），請確認檔名後再選一次。'); return; }
        var i = t.indexOf('<script'), j = t.indexOf('>', i) + 1, k = t.lastIndexOf('</script>');
        var parts;
        try { parts = extract(t.slice(j, k)); } catch (e) { importScreen('無法讀出私人內容：' + e.message); return; }
        return upload(parts);
      }).catch(function (e) { importScreen('檢查檔案時出錯：' + ((e && e.message) || e)); });
    };
    rd.readAsText(file, 'utf-8');
  }
  function upload(parts) {
    return loadContent().then(function (c) {
      var jobs = [];
      Object.keys(parts.code).forEach(function (id) { jobs.push(['content:code', id, parts.code[id]]); });
      Object.keys(parts.token).forEach(function (id) { jobs.push(['content:token', id, parts.token[id]]); });
      var total = jobs.length + 1, done = 0, dev = deviceId();
      card(head('私人雲端版・第一次設定') + '<h2>正在匯入私人內容</h2><p role="status" id="jzProg">0 / ' + total + '</p><div class="jz-bar"><i id="jzBarI"></i></div><p class="jz-note">請不要關閉這個畫面。</p>');
      var tick = function () { done++; var p = document.getElementById('jzProg'), b = document.getElementById('jzBarI'); if (p) p.textContent = done + ' / ' + total; if (b) b.style.width = Math.round(done / total * 100) + '%'; };
      var save = function (col, key, data) {
        return sb.rpc('save_record', { p_space: ctx.shared.id, p_collection: col, p_key: key, p_data: data, p_base_version: c.version[col + '|' + key] || 0, p_device: dev })
          .then(function (r) { if (r.error) throw new Error(r.error.message); var st = r.data && r.data.status; if (st === 'conflict') throw new Error('雲端已有不同的內容（' + key + '）'); tick(); });
      };
      var chain = Promise.resolve();
      jobs.forEach(function (j) { chain = chain.then(function () { return save(j[0], j[1], { t: j[2] }); }); });
      return chain.then(function () {
        return save('content:manifest', 'app', { legacySha: layout.legacySha, code: Object.keys(parts.code), token: Object.keys(parts.token), importedAt: new Date().toISOString(), by: ctx.profile.person });
      }).then(function () { publicText = null; layout = null; return loadApp(); });
    }).catch(function (e) { importScreen('匯入沒有完成：' + ((e && e.message) || e) + '。已存進去的部分不會重複，請再選一次檔案繼續。'); });
  }

  // ---------- 開始 ----------
  function start() {
    mount();
    if (!CFG.url || !CFG.key || !window.supabase || !window.supabase.createClient) { message('還沒有設定資料庫', '這個網址還沒有接上資料庫，暫時無法登入。', []); return; }
    sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'jz-auth', detectSessionInUrl: false } });
    registerSW();
    if (navigator.onLine === false) { offlineStart(); return; }
    loading('正在確認登入狀態…');
    checkPublic().then(function () { return sb.auth.getSession(); }).then(function (r) {
      if (r && r.data && r.data.session) afterLogin(); else if (publicOn) guestStart(); else showLogin();
    }, function (e) { if (isNetErr(e)) offlineStart(); else showLogin(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
