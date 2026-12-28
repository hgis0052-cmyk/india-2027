/* 均大♾️姿大 INDIA 2027｜雲端同步（執行期）
   每次修改都先存在這台裝置，再排隊上傳；雲端已經有較新的版本時不覆蓋。
   - 判斷新舊靠伺服器的版本號，不靠手機時間。
   - 兩人改同一筆的不同地方：自動合併。改到同一個地方：兩個版本都留下，畫面上讓你選。
   - 同一筆重送兩次，雲端只存一次。上傳失敗不顯示「已同步」。
   - 一次要刪很多筆時先暫停，請你確認。刪除只是加上標記，可以復原。
   本機另外記錄「上次同步時雲端的版本」（IndexedDB），用來判斷哪些是這台裝置新改的。 */
(function () {
  'use strict';
  var C = window.JZSyncCore;
  var LS_KEY = 'ella-india-2027-v1', META_KEY = LS_KEY + '-meta', OWNER_KEY = 'jz-cache-owner';
  var DEL_LIMIT = 20, BATCH = 100, BATCH_BYTES = 700000, PAGE = 500, PERIOD = 30000;
  var SEL = 'collection,record_key,data,version,seq,deleted_at,updated_at,updated_by,device_id';
  var cloud = null, sb = null, me = '', uid = '', dev = '', spaceId = {}, names = {};
  var db = null, base = {}, conf = {}, kv = {}, stage = {}, stageKv = {}, dirty = { base: {}, conf: {}, kv: {} };
  var needsLog = {}, failed = {}, held = null, delOK = false, prevSave = null, origSave = null;
  var st = { blocked: false, running: false, again: false, runP: null, lastOk: '', error: '', offline: false, pending: 0,
    dirty: false, foreign: 0, changed: false, storeWarn: false, panel: false, msg: '', busy: '' };
  var timer = null, backoff = 0, lastInteract = 0, renderWanted = false, renderTimer = null, lastShort = '', logoutArm = 0;

  // ---------- 小工具 ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function online() { return navigator.onLine !== false; }
  function nowIso() { return new Date().toISOString(); }
  function hm(iso) { try { var d = new Date(iso); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); } catch (e) { return ''; } }
  function mdhm(iso) { try { var d = new Date(iso); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + hm(iso); } catch (e) { return ''; } }
  function isNet(e) { return /fetch|network|load failed|timeout|offline|connection/i.test(String((e && (e.message || e.details)) || e || '')); }
  function errText(e) {
    var m = String((e && (e.message || e.msg || e.error_description)) || e || '');
    if (isNet(e)) return '連不上伺服器（可能是網路不穩）';
    if (/jwt|expired|401|invalid claim|not authenticated/i.test(m)) return '登入已過期，請登出後重新登入';
    if (/not allowed|42501|permission/i.test(m)) return '沒有權限寫入這個空間';
    return m || '未知的錯誤';
  }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return v === undefined ? null : false; } }

  // ---------- 本機同步紀錄（IndexedDB；不能用時只存在記憶體） ----------
  function idbOpen(name) {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) { rej(new Error('no indexedDB')); return; }
      var r = indexedDB.open(name, 1);
      r.onupgradeneeded = function () { var d = r.result; ['base', 'conf', 'kv'].forEach(function (s) { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s); }); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error || new Error('idb')); };
      r.onblocked = function () { rej(new Error('blocked')); };
    });
  }
  function idbAll(s) {
    return new Promise(function (res, rej) {
      var out = {}, tx = db.transaction(s, 'readonly'), c = tx.objectStore(s).openCursor();
      c.onsuccess = function () { var cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } };
      tx.oncomplete = function () { res(out); }; tx.onerror = tx.onabort = function () { rej(tx.error || new Error('idb')); };
    });
  }
  function flush() {
    var jobs = ['base', 'conf', 'kv'].filter(function (s) { return Object.keys(dirty[s]).length; });
    if (!db || !jobs.length) { if (!db) dirty = { base: {}, conf: {}, kv: {} }; return Promise.resolve(); }
    var d = dirty; dirty = { base: {}, conf: {}, kv: {} };
    return new Promise(function (res) {
      var tx = db.transaction(jobs, 'readwrite');
      jobs.forEach(function (s) { var os = tx.objectStore(s); Object.keys(d[s]).forEach(function (k) { if (d[s][k] === null) os.delete(k); else os.put(d[s][k], k); }); });
      tx.oncomplete = function () { res(); };
      tx.onerror = tx.onabort = function () { st.storeWarn = true; ['base', 'conf', 'kv'].forEach(function (s) { Object.keys(d[s]).forEach(function (k) { if (!(k in dirty[s])) dirty[s][k] = d[s][k]; }); }); res(); };
    });
  }
  function rowBase(slug, row) { return { space: slug, col: row.collection, key: row.record_key, v: row.version, s: row.seq, d: row.data, c: row.deleted_at ? null : C.cmpOf(row.data), del: !!row.deleted_at }; }
  function getBase(rid) { return stage[rid] || base[rid]; }
  function setBase(rid, b) { base[rid] = b; dirty.base[rid] = b; }
  function commitStage() { Object.keys(stage).forEach(function (r) { setBase(r, stage[r]); }); Object.keys(stageKv).forEach(function (k) { kv[k] = stageKv[k]; dirty.kv[k] = stageKv[k]; }); stage = {}; stageKv = {}; }
  function setConf(rid, c) { if (c) conf[rid] = c; else delete conf[rid]; dirty.conf[rid] = c || null; }
  function remoteInfo(row) { return { data: row.data, version: row.version, deleted: !!(row.deleted_at || row.deleted), at: row.updated_at, by: row.updated_by, dev: row.device_id }; }

  // ---------- 下載：把雲端的新變更放進 STATE（或還沒啟動的資料） ----------
  function handleRemote(target, flat, slug, row) {
    var rid = slug + '|' + row.collection + '|' + row.record_key, b = getBase(rid);
    if (b && b.v >= row.version) return false;
    var del = !!row.deleted_at, rem = { space: slug, col: row.collection, key: row.record_key, data: row.data, deleted: del };
    if (conf[rid]) { var c = conf[rid]; c.remote = remoteInfo(row); setConf(rid, c); return false; }
    var loc = flat[rid], lc = loc ? C.cmpOf(loc.data) : null, bc = b && !b.del ? b.c : null, rc = del ? null : C.cmpOf(row.data);
    if (lc === bc) {
      var ch = false;
      if (lc !== rc) { C.apply(target, rem); ch = true; if (del) delete flat[rid]; else flat[rid] = rem; }
      stage[rid] = rowBase(slug, row); delete needsLog[rid]; return ch;
    }
    if (lc === rc) { stage[rid] = rowBase(slug, row); delete needsLog[rid]; return false; }
    var f = C.fieldOf(row.collection);
    var m = C.mergeField(f, b && !b.del ? b.d.v : undefined, loc ? loc.data.v : undefined, del ? undefined : row.data.v);
    if (m.ok) {
      putMerged(target, flat, slug, rem, loc, m.v);
      stage[rid] = rowBase(slug, row); delete needsLog[rid]; return true;
    }
    needsLog[rid] = remoteInfo(row); // 合併不了：上傳時登記成衝突，兩個版本都保留
    return false;
  }
  function putMerged(target, flat, slug, rem, loc, v) {
    var rid = slug + '|' + rem.col + '|' + rem.key, src = (loc || rem).data || {};
    if (v === undefined) { C.apply(target, { space: slug, col: rem.col, key: rem.key, data: src, deleted: true }); delete flat[rid]; return; }
    var nr = { space: slug, col: rem.col, key: rem.key, data: Object.assign({}, src, { v: v }) };
    C.apply(target, nr); flat[rid] = nr;
  }
  async function pullInto(target) {
    var got = [], changed = false, slugs = me === '*' ? ['jun', 'zi', 'shared'] : [me, 'shared'];
    // 先把雲端的新變更全部下載完，再一次（不中斷地）套用。
    // 若邊下載邊套用，下載等待期間使用者剛改的內容不在比對用的快照裡，可能被雲端的舊版本蓋掉。
    for (var i = 0; i < slugs.length; i++) {
      var slug = slugs[i], id = spaceId[slug]; if (!id) continue;
      var last = stageKv['seq:' + slug] != null ? stageKv['seq:' + slug] : (kv['seq:' + slug] || 0);
      for (;;) {
        var r = await sb.from('records').select(SEL).eq('space_id', id).gt('seq', last).like('collection', 'st:%').order('seq', { ascending: true }).limit(PAGE);
        if (r.error) throw r.error;
        var rows = r.data || [];
        for (var j = 0; j < rows.length; j++) { got.push([slug, rows[j]]); if (rows[j].seq > last) last = rows[j].seq; }
        stageKv['seq:' + slug] = last;
        if (rows.length < PAGE) break;
      }
    }
    if (!got.length) return false;
    var flat = C.flatten(target, me).recs;
    for (var k = 0; k < got.length; k++) { if (handleRemote(target, flat, got[k][0], got[k][1])) changed = true; }
    return changed;
  }

  // ---------- 上傳 ----------
  function savedState() { var raw = ls(LS_KEY); if (!raw) return {}; try { var o = JSON.parse(raw); return C.isObj(o) ? o : null; } catch (e) { return null; } }
  function computePending(flat) {
    var out = [];
    Object.keys(flat).forEach(function (rid) {
      if (conf[rid]) return;
      var b = base[rid], c = C.cmpOf(flat[rid].data);
      if (!b || b.del || b.c !== c) out.push({ rid: rid, rec: flat[rid], del: false, base: b ? b.v : 0 });
    });
    Object.keys(base).forEach(function (rid) {
      var b = base[rid]; if (b.del || flat[rid] || conf[rid]) return;
      if (me !== '*' && b.space !== me && b.space !== 'shared') return;
      if (me === '*' && C.MINE[C.fieldOf(b.col)]) return;
      out.push({ rid: rid, rec: { space: b.space, col: b.col, key: b.key, data: b.d }, del: true, base: b.v });
    });
    return out;
  }
  function pendingNow() {
    var s = savedState(); if (!s) return null;
    var F = C.flatten(s, me); st.foreign = F.foreign;
    var list = computePending(F.recs), dels = list.filter(function (x) { return x.del; });
    if (dels.length > DEL_LIMIT && !delOK) { held = dels; list = list.filter(function (x) { return !x.del; }); } else held = null;
    return list.filter(function (x) { return !(failed[x.rid] && failed[x.rid].perm); });
  }
  async function push() {
    var list = pendingNow(); if (!list) throw new Error('本機資料無法讀取');
    st.pending = list.length;
    if (!list.length) return false;
    var again = false;
    for (var i = 0; i < list.length;) {
      var chunk = [], bytes = 0;
      while (i < list.length && chunk.length < BATCH) {
        var it = list[i], item = { space: spaceId[it.rec.space], collection: it.rec.col, key: it.rec.key, data: it.rec.data, base_version: it.base, deleted: it.del, log_conflict: !!needsLog[it.rid] };
        var sz = JSON.stringify(item).length; if (chunk.length && bytes + sz > BATCH_BYTES) break;
        chunk.push([it, item]); bytes += sz; i++;
      }
      var r = await sb.rpc('save_records', { p_items: chunk.map(function (c) { return c[1]; }), p_device: dev });
      if (r.error) throw r.error;
      var res = Array.isArray(r.data) ? r.data : [];
      for (var j = 0; j < chunk.length; j++) if (handlePush(chunk[j][0], res[j] || { status: 'error', message: '伺服器沒有回應這一筆' })) again = true;
      st.pending = Math.max(0, st.pending - chunk.length);
      render();
    }
    return again;
  }
  function handlePush(it, x) {
    var rid = it.rid;
    if (x.status === 'created' || x.status === 'saved' || x.status === 'same') {
      setBase(rid, { space: it.rec.space, col: it.rec.col, key: it.rec.key, v: x.version, s: x.seq, d: it.rec.data, c: it.del ? null : C.cmpOf(it.rec.data), del: it.del });
      delete needsLog[rid]; delete failed[rid]; return false;
    }
    if (x.status === 'conflict') {
      delete failed[rid];
      var remote = remoteInfo(x);
      if (x.conflict_id) {
        setConf(rid, { rid: rid, space: it.rec.space, col: it.rec.col, key: it.rec.key, cid: x.conflict_id, local: it.del ? null : it.rec.data, remote: remote, at: nowIso() });
        delete needsLog[rid]; return false;
      }
      // 還沒登記衝突：先用雲端目前的內容試著合併
      var b = base[rid], f = C.fieldOf(it.rec.col);
      var m = C.mergeField(f, b && !b.del ? b.d.v : undefined, it.del ? undefined : it.rec.data.v, remote.deleted ? undefined : (x.data || {}).v);
      if (m.ok) {
        var flat = C.flatten(STATE, me).recs;
        putMerged(STATE, flat, it.rec.space, { col: it.rec.col, key: it.rec.key, data: x.data }, flat[rid], m.v);
        setBase(rid, { space: it.rec.space, col: it.rec.col, key: it.rec.key, v: x.version, s: x.seq, d: x.data, c: remote.deleted ? null : C.cmpOf(x.data), del: remote.deleted });
        st.changed = true; return true;
      }
      needsLog[rid] = remote; return true; // 下一輪登記成衝突
    }
    failed[rid] = { msg: x.message || '寫入失敗', perm: x.code === '42501', at: nowIso(), label: label(it.rec) };
    return false;
  }


  // ---------- 旅行照片：存到兩人的私人雲端（Storage 的 private-files），兩支手機都看得到 ----------
  // 照片本體放在「共同空間代號/檔案代號/照片編號.副檔名」，說明（標題、日期、場域、授權）放在 records 的 media:photo。
  // 同一張照片的檔案代號由照片編號算出來，重送不會多一份。刪除只加標記，雲端檔案保留，可以復原。
  // 證件與文件（護照、票券）不在這裡，仍只存在手機。
  var MCOL = 'media:photo', BUCKET = 'private-files';
  var med = { on: false, running: false, again: false, cloud: 0, up: 0, down: 0, err: '', fails: 0, tomb: {}, known: {}, lastOk: '', save: null, remove: null, timer: null };
  function medKey() { return 'jz-media@' + uid; }
  function medLoadMeta() { try { var o = JSON.parse(ls(medKey()) || '{}'); med.tomb = o.tomb || {}; med.known = o.known || {}; } catch (e) { med.tomb = {}; med.known = {}; } }
  function medSaveMeta() { ls(medKey(), JSON.stringify({ tomb: med.tomb, known: med.known })); }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  async function sha256(buf) { return hex(await crypto.subtle.digest('SHA-256', buf)); }
  function uuidOf(h) { return h.slice(0, 8) + '-' + h.slice(8, 12) + '-5' + h.slice(13, 16) + '-' + ((parseInt(h[16], 16) & 3) | 8).toString(16) + h.slice(17, 20) + '-' + h.slice(20, 32); }
  function safeName(s) { return String(s || 'photo').replace(/[^0-9A-Za-z._-]+/g, '_').slice(0, 60) || 'photo'; }
  function isDup(e) { return /exist|duplicate|409|23505/i.test(String((e && (e.message || e.error || e.statusCode || e.code)) || '')); }
  function blobToDataUrl(b) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result)); }; fr.onerror = function () { rej(fr.error); }; fr.readAsDataURL(b); }); }
  function medLocal() { try { return typeof mediaCache !== 'undefined' && Array.isArray(mediaCache) ? mediaCache : []; } catch (e) { return []; } }
  async function medUpload(rec, sid) {
    var mime = ((/^data:([^;,]+)/.exec(rec.data) || [])[1]) || 'image/jpeg';
    var buf = await (await fetch(rec.data)).arrayBuffer();
    var sum = await sha256(buf), fid = uuidOf(await sha256(new TextEncoder().encode('jz-photo:' + rec.id)));
    var ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/heic': 'heic' }[mime] || 'img';
    var pth = sid + '/' + fid + '/' + safeName(rec.id) + '.' + ext;
    var up = await sb.storage.from(BUCKET).upload(pth, buf, { contentType: mime, upsert: false, cacheControl: '31536000' });
    if (up.error && !isDup(up.error)) throw up.error;
    var fi = await sb.from('files').insert({ id: fid, space_id: sid, kind: 'photo', path: pth, filename: safeName(rec.title || rec.id) + '.' + ext, mime: mime, size: buf.byteLength, sha256: sum, linked_collection: MCOL, linked_key: rec.id });
    if (fi.error && !isDup(fi.error)) throw fi.error;
    var meta = {}; Object.keys(rec).forEach(function (k) { if (k !== 'data') meta[k] = rec[k]; });
    var r = await sb.rpc('save_record', { p_space: sid, p_collection: MCOL, p_key: rec.id, p_data: { v: meta, file: { id: fid, path: pth, mime: mime, size: buf.byteLength, sha256: sum } }, p_base_version: 0, p_device: dev, p_deleted: false, p_log_conflict: false });
    if (r.error) throw r.error;
    med.known[rec.id] = true;
  }
  async function medDownload(row) {
    var f = row.data && row.data.file, meta = row.data && row.data.v;
    if (!f || !meta || !meta.id) return false;
    var d = await sb.storage.from(BUCKET).download(f.path); if (d.error) throw d.error;
    var rec = Object.assign({}, meta, { data: await blobToDataUrl(d.data) });
    if (medLocal().some(function (x) { return x && x.id === rec.id; })) return false;
    await med.save.call(window, rec); med.known[rec.id] = true; return true;
  }
  async function medMark(row, del, sid) {
    var r = await sb.rpc('save_record', { p_space: sid, p_collection: MCOL, p_key: row.record_key, p_data: row.data, p_base_version: row.version, p_device: dev, p_deleted: del, p_log_conflict: false });
    if (r.error) throw r.error;
    if (r.data && r.data.status === 'conflict') { r = await sb.rpc('save_record', { p_space: sid, p_collection: MCOL, p_key: row.record_key, p_data: r.data.data, p_base_version: r.data.version, p_device: dev, p_deleted: del, p_log_conflict: false }); if (r.error) throw r.error; }
    var fid = row.data && row.data.file && row.data.file.id;
    if (fid) { var x = await sb.rpc('set_file_deleted', { p_file: fid, p_deleted: del }); if (x.error) throw x.error; }
  }
  async function medRun() {
    if (!med.on || !sb || st.blocked || !spaceId.shared) return;
    if (med.running) { med.again = true; return; }
    if (!online()) { render(); return; }
    med.running = true; var errs = [], changed = false, sid = spaceId.shared;
    try {
      try { if (typeof mediaReady !== 'undefined' && !mediaReady && typeof mediaLoad === 'function') await mediaLoad(); } catch (e) {}
      var q = await sb.from('records').select('record_key,data,version,deleted_at').eq('space_id', sid).eq('collection', MCOL).limit(1000);
      if (q.error) throw q.error;
      var cloud = {}; (q.data || []).forEach(function (r) { cloud[r.record_key] = r; });
      var local = {}; medLocal().forEach(function (x) { if (x && x.id) local[x.id] = x; });
      // 1. 這台裝置刪掉的：雲端加上刪除標記
      for (var id in med.tomb) {
        if (local[id]) { delete med.tomb[id]; continue; }
        try { if (cloud[id] && !cloud[id].deleted_at) { await medMark(cloud[id], true, sid); cloud[id].deleted_at = nowIso(); } delete med.tomb[id]; }
        catch (e) { errs.push(errText(e)); }
      }
      // 2. 另一台裝置刪掉的：這台也移除（雲端仍保留）；這台重新加回來的：取消雲端的刪除標記
      var ids = Object.keys(local);
      for (var i = 0; i < ids.length; i++) {
        var lid = ids[i], c = cloud[lid];
        if (!c || !c.deleted_at) continue;
        try {
          if (med.known[lid]) { await med.remove.call(window, lid); delete local[lid]; changed = true; }
          else { await medMark(c, false, sid); c.deleted_at = null; med.known[lid] = true; }
        } catch (e) { errs.push(errText(e)); }
      }
      // 3. 上傳這台裝置新的照片
      var ups = Object.keys(local).filter(function (k) { return !cloud[k] && typeof local[k].data === 'string' && local[k].data.indexOf('data:') === 0; });
      med.up = ups.length; render();
      for (var u = 0; u < ups.length; u++) {
        try { await medUpload(local[ups[u]], sid); cloud[ups[u]] = { record_key: ups[u] }; } catch (e) { errs.push(errText(e)); }
        med.up--; medSaveMeta(); render();
      }
      Object.keys(local).forEach(function (k) { if (cloud[k]) med.known[k] = true; });
      // 4. 下載另一台裝置的照片
      var downs = Object.keys(cloud).filter(function (k) { return cloud[k].data && !cloud[k].deleted_at && !local[k] && !med.tomb[k]; });
      med.down = downs.length; render();
      for (var dd = 0; dd < downs.length; dd++) {
        try { if (await medDownload(cloud[downs[dd]])) changed = true; } catch (e) { errs.push(errText(e)); }
        med.down--; render();
      }
      med.cloud = Object.keys(cloud).filter(function (k) { return !cloud[k].deleted_at; }).length;
      if (!errs.length) med.lastOk = nowIso();
    } catch (e) { errs.push(errText(e)); }
    med.fails = errs.length; med.err = errs.length ? errs[0] : ''; med.up = 0; med.down = 0;
    medSaveMeta(); med.running = false;
    if (changed) wantRender();
    render();
    if (med.again) { med.again = false; medSchedule(800); } else if (errs.length) medSchedule(30000);
  }
  function medSchedule(ms) { clearTimeout(med.timer); med.timer = setTimeout(medRun, ms); }
  function medAttach() {
    if (typeof window.mediaSave !== 'function' || typeof window.mediaRemove !== 'function') return;
    med.save = window.mediaSave; med.remove = window.mediaRemove;
    window.mediaSave = function () { var p = med.save.apply(this, arguments); Promise.resolve(p).then(function () { medSchedule(800); }, function () {}); return p; };
    window.mediaRemove = function (id) { med.tomb[id] = true; medSaveMeta(); var p = med.remove.apply(this, arguments); Promise.resolve(p).then(function () { medSchedule(800); }, function () {}); return p; };
    medLoadMeta(); med.on = true; medSchedule(1500);
    setInterval(function () { if (!document.hidden && online() && !med.running) medRun(); }, 60000);
    window.addEventListener('online', function () { medSchedule(500); });
  }

  // ---------- 一輪同步 ----------
  function blockedByApp() { try { if (typeof v80Load !== 'undefined' && v80Load && (v80Load.blocked || v80Load.ok === false)) return true; } catch (e) {} return false; }
  function run() {
    if (st.blocked || !sb) { render(); return Promise.resolve(); }
    if (blockedByApp()) { st.blocked = true; st.error = '這台裝置的資料讀取失敗或暫停儲存，為了保護雲端資料，同步先暫停。請到「資料安全中心」處理。'; render(); return Promise.resolve(); }
    if (st.running) { st.again = true; return st.runP; }
    st.running = true; render();
    st.runP = (async function () {
      if (!online()) { st.offline = true; var p = pendingNow(); st.pending = p ? p.length : st.pending; return; }
      st.offline = false; stage = {}; stageKv = {};
      var changed = await pullInto(STATE);
      if (changed && !origSave('')) { stage = {}; stageKv = {}; throw new Error('這台裝置儲存失敗，雲端的新資料先不套用'); }
      commitStage();
      for (var round = 0; round < 4; round++) {
        st.changed = false;
        var more = await push();
        if (st.changed) { changed = true; if (!origSave('')) throw new Error('這台裝置儲存失敗'); }
        if (!more) break;
      }
      if (changed) wantRender();
      var p2 = pendingNow(); st.pending = p2 ? p2.length : 0;
      var nf = Object.keys(failed).length;
      st.error = nf ? nf + ' 筆上傳失敗' : '';
      if (!nf) { st.lastOk = nowIso(); kv.lastOk = st.lastOk; dirty.kv.lastOk = st.lastOk; }
      if (!st.pending && !nf) st.dirty = false;
      backoff = 0;
    })().catch(function (e) {
      st.offline = !online() || isNet(e); st.error = errText(e);
      backoff = Math.min(backoff ? backoff * 3 : 5000, 120000);
    }).then(function () {
      st.running = false; return flush();
    }).then(function () {
      render();
      if (st.again) { st.again = false; schedule(400); } else if (backoff) schedule(backoff);
    });
    return st.runP;
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(run, ms); }
  function onLocalSave() { st.dirty = true; render(); schedule(1500); }

  // ---------- 畫面更新（不打斷正在輸入或閱讀的人） ----------
  function wantRender() { renderWanted = true; tryRender(); }
  function tryRender() {
    if (!renderWanted) return;
    var a = document.activeElement;
    var typing = a && ((a.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|range|file)$/i.test(a.type)) || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable);
    if (typing || document.hidden || Date.now() - lastInteract < 4000 || st.panel) { clearTimeout(renderTimer); renderTimer = setTimeout(tryRender, 3000); return; }
    renderWanted = false;
    var y = window.scrollY;
    try { if (typeof rerenderCurrent === 'function') rerenderCurrent(); } catch (e) {}
    try { window.scrollTo(0, y); } catch (e) {}
  }

  // ---------- 名稱與預覽 ----------
  var EXTRA_ZH = { siteNotes: '景點現場筆記', visitAsk: '問導遊的問題', highlights: '畫重點', readProg: '閱讀進度', bookV81: '靈魂之書進度', readV81: '書籤',
    phraseFav: '常用語收藏', phraseMine: '自訂常用語', emInfo: '緊急資訊', medCard: '醫療卡', weatherNotes: '天氣筆記', memFinal: '回憶錄結語', rateLog: '匯率紀錄',
    phRate: '常用語匯率', lodgingV80: '住宿設定', goaResortV73: '果阿住宿設定', flightV72: '航班設定', slotIdV73: '行程編號設定', prepSeeded: '行前任務設定', prepSeedV81: '行前任務設定',
    memorialAstro: '回憶錄設定', memorialSpend: '回憶錄設定', buddhaStudyV70: '佛陀學習（舊版備份）' };
  function fieldZh(f) { var z = ''; try { if (typeof V80_SECTION_ZH !== 'undefined') z = V80_SECTION_ZH[f] || ''; } catch (e) {} return z || EXTRA_ZH[f] || f; }
  function dayZh(k) { try { if (typeof DATA !== 'undefined' && DATA.itinerary) { var d = DATA.itinerary.filter(function (x) { return x.id === k; })[0]; if (d && typeof fmtDate === 'function') return fmtDate(d.date); } } catch (e) {} return ''; }
  function label(rec) {
    var f = C.fieldOf(rec.col) || rec.col, d = rec.data || {}, k = d.k !== undefined ? d.k : rec.key, v = d.v, who = d.p ? ({ jun: '均大', zi: '姿大', shared: '共同', joint: '共同' })[d.p] || d.p : '';
    var name = C.isObj(v) ? (v.name || v.title || v.text || '') : '';
    var dz = dayZh(String(k).split('/').pop()) || dayZh(String(k).split('-')[0]);
    return fieldZh(f) + (who ? '（' + who + '）' : '') + '・' + (name ? String(name).slice(0, 30) : dz || (k === '#' ? '整份' : String(k).slice(0, 40)));
  }
  function preview(v, deleted) {
    if (deleted) return '（已刪除）';
    if (v === undefined || v === null) return '（空白）';
    if (typeof v === 'string') return v.length > 400 ? v.slice(0, 400) + '…' : v;
    if (typeof v !== 'object') return v === true ? '是' : v === false ? '否' : String(v);
    if (Array.isArray(v)) return v.length + ' 項：' + v.slice(0, 5).map(function (x) { return typeof x === 'object' ? (x && (x.name || x.title || x.text || x.date)) || '…' : String(x); }).join('、') + (v.length > 5 ? '…' : '');
    return Object.keys(v).filter(function (k) { return k !== 'id' && v[k] !== '' && v[k] != null; }).slice(0, 10).map(function (k) {
      var x = v[k]; return k + '：' + (typeof x === 'object' ? (Array.isArray(x) ? x.length + ' 項' : '…') : String(x).slice(0, 80));
    }).join('\n') || '（空白）';
  }

  // ---------- 狀態 ----------
  function status() {
    var nc = Object.keys(conf).length, nf = Object.keys(failed).length;
    if (st.blocked) return { cls: 'bad', short: '同步暫停', long: st.error || '同步暫停' };
    if (nc) return { cls: 'warn', short: '需合併 ' + nc + ' 筆', long: '有 ' + nc + ' 筆在兩台裝置都改過、無法自動合併。兩個版本都保留著，請選擇要留哪一個。' };
    if (!online() || st.offline) return { cls: 'off', short: '離線' + (st.pending || st.dirty ? '・待同步' : ''), long: '沒有網路：修改照常存在這台裝置' + (st.pending ? '（' + st.pending + ' 筆待上傳）' : '') + '，恢復網路後自動上傳。' };
    if (st.error) return { cls: 'bad', short: '同步失敗', long: '同步失敗：' + st.error + '。資料仍在這台裝置，會自動重試，也可以按「立即同步」。' };
    if (held) return { cls: 'warn', short: '刪除待確認', long: '這台裝置一次刪除了 ' + held.length + ' 筆，為了安全先暫停上傳刪除，請確認。' };
    if (st.running) return { cls: 'busy', short: '同步中…', long: '正在和雲端同步…' };
    if (med.up) return { cls: 'busy', short: '照片上傳中 ' + med.up, long: '正在上傳 ' + med.up + ' 張照片到雲端。' };
    if (med.down) return { cls: 'busy', short: '照片下載中 ' + med.down, long: '正在從雲端下載 ' + med.down + ' 張照片。' };
    if (med.err && online()) return { cls: 'bad', short: '照片同步失敗', long: med.fails + ' 張照片同步失敗：' + med.err + '。照片仍在這台裝置，會自動重試。' };
    if (st.pending || st.dirty) return { cls: 'busy', short: (st.pending ? st.pending + ' 筆' : '') + '待同步', long: '已存在這台裝置，還沒上傳到雲端' + (st.pending ? '（' + st.pending + ' 筆）' : '') + '。' };
    if (!st.lastOk) return { cls: 'busy', short: '尚未同步', long: '還沒有和雲端同步過。' };
    return { cls: 'ok', short: '已同步 ' + hm(st.lastOk), long: '這台裝置和雲端一致（最後同步 ' + mdhm(st.lastOk) + '）。' };
  }

  // ---------- 狀態列與同步面板 ----------
  var CSS = '#jzSync{display:flex;align-items:center;gap:8px;background:#f3efe7;border-bottom:1px solid #e3d8c6;padding:6px 10px;font:14px/1.4 -apple-system,"PingFang TC","Noto Sans TC",sans-serif;color:#3a332c}'
    + '#jzSync button{min-height:36px;border-radius:9px;font-size:14px;cursor:pointer}'
    + '#jzSyncBtn{flex:1 1 auto;display:flex;align-items:center;gap:8px;text-align:left;border:1px solid transparent;background:transparent;color:inherit;padding:0 6px;min-width:0}'
    + '#jzSyncBtn span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#jzSync .jz-dot{flex:0 0 10px;width:10px;height:10px;border-radius:50%;background:#9a9086}'
    + '#jzSync.ok .jz-dot{background:#2e8b57}#jzSync.busy .jz-dot{background:#d29b2a}#jzSync.warn .jz-dot,#jzSync.bad .jz-dot{background:#c0392b}#jzSync.off .jz-dot{background:#7a7a7a}'
    + '#jzSync.warn,#jzSync.bad{background:#fbeae6;border-color:#efc2b8}#jzSync .jz-tag{font-size:12px;padding:1px 6px;border-radius:6px;background:#fff3d6;color:#6b4f00;border:1px solid #f0d98c}'
    + '#jzSync .jz-me{font-size:13px;color:#6b6259}#jzLogout{border:1px solid #b9ab98;background:#fff;color:#3a332c;padding:0 10px}'
    + '#jzSyncPanel{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.35);display:flex;align-items:flex-end;justify-content:center}'
    + '#jzSyncPanel .jz-sheet{width:100%;max-width:560px;max-height:88vh;overflow:auto;background:#fffdf9;color:#2b2622;border-radius:16px 16px 0 0;padding:16px 16px max(20px,env(safe-area-inset-bottom));font:16px/1.65 -apple-system,"PingFang TC","Noto Sans TC",sans-serif;box-sizing:border-box}'
    + '#jzSyncPanel h2{font-size:19px;margin:0;color:#165B45}#jzSyncPanel h3{font-size:16px;margin:16px 0 6px}#jzSyncPanel .jz-hd{display:flex;align-items:center;justify-content:space-between;gap:8px}'
    + '#jzSyncPanel button{min-height:44px;padding:0 14px;border-radius:10px;font-size:15px;border:1px solid #165B45;background:#fff;color:#165B45;cursor:pointer}'
    + '#jzSyncPanel button.pri{background:#165B45;color:#fff}#jzSyncPanel button[disabled]{opacity:.55;cursor:default}#jzSyncPanel .jz-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}'
    + '#jzSyncPanel .jz-st{padding:10px 12px;border-radius:10px;background:#eef6f1;margin:12px 0}#jzSyncPanel .jz-st.warn,#jzSyncPanel .jz-st.bad{background:#fbeae6}#jzSyncPanel .jz-st.off,#jzSyncPanel .jz-st.busy{background:#f6efe0}'
    + '#jzSyncPanel dl{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:0;font-size:15px}#jzSyncPanel dt{color:#6b6259}#jzSyncPanel dd{margin:0}'
    + '#jzSyncPanel .jz-cf{border:1px solid #e3d8c6;border-radius:12px;padding:10px 12px;margin:10px 0;background:#fff}'
    + '#jzSyncPanel .jz-two{display:grid;grid-template-columns:1fr;gap:8px;margin-top:6px}@media(min-width:520px){#jzSyncPanel .jz-two{grid-template-columns:1fr 1fr}}'
    + '#jzSyncPanel .jz-v{border-radius:8px;background:#f6f2ea;padding:8px 10px;font-size:14px;white-space:pre-wrap;word-break:break-word}#jzSyncPanel .jz-v b{display:block;font-size:13px;color:#6b6259;margin-bottom:2px}'
    + '#jzSyncPanel .jz-note{font-size:14px;color:#5d554c}#jzSyncPanel .jz-msg{color:#9a2d1b;font-size:15px}'
    + '@media (prefers-color-scheme: dark){#jzSync{background:#26221e;color:#eee6dc;border-color:#3a342d}#jzSync .jz-me{color:#b9ada0}#jzLogout{background:#1d1a17;color:#eee6dc;border-color:#4a433b}'
    + '#jzSync.warn,#jzSync.bad{background:#3a2420}#jzSyncPanel .jz-sheet{background:#1f1c19;color:#eee6dc}#jzSyncPanel h2{color:#7fc4a6}#jzSyncPanel button{background:#1f1c19;color:#7fc4a6;border-color:#7fc4a6}#jzSyncPanel button.pri{background:#2e7d5f;color:#fff}'
    + '#jzSyncPanel .jz-cf{background:#26221e;border-color:#3a342d}#jzSyncPanel .jz-v{background:#2c2723}#jzSyncPanel .jz-st{background:#23332b}#jzSyncPanel .jz-st.warn,#jzSyncPanel .jz-st.bad{background:#3a2420}#jzSyncPanel .jz-st.off,#jzSyncPanel .jz-st.busy{background:#332c20}#jzSyncPanel dt,#jzSyncPanel .jz-note{color:#b9ada0}}';
  function mountBar() {
    var css = document.createElement('style'); css.id = 'jzSyncCss'; css.textContent = CSS; document.head.appendChild(css);
    var old = document.getElementById('jzTrial'); if (old) old.remove();
    var bar = document.createElement('div'); bar.id = 'jzSync'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', '雲端同步');
    bar.innerHTML = '<button type="button" id="jzSyncBtn" aria-haspopup="dialog"><i class="jz-dot" aria-hidden="true"></i><span id="jzSyncTxt" role="status" aria-live="polite"></span></button>'
      + '<span class="jz-tag">' + (cloud.guest ? '公開' : '試用') + '</span><span class="jz-me">' + esc(cloud.profile.display_name) + '</span><button type="button" id="jzLogout">' + (cloud.guest ? '換人' : '登出') + '</button>';
    document.body.insertBefore(bar, document.body.firstChild);
    document.getElementById('jzSyncBtn').addEventListener('click', openPanel);
    document.getElementById('jzLogout').addEventListener('click', onLogout);
  }
  function onLogout() {
    var b = document.getElementById('jzLogout'), n = st.pending;
    if (cloud.guest) { if ((n || st.dirty) && Date.now() - logoutArm > 5000) { logoutArm = Date.now(); b.textContent = '還有資料沒上傳，再按一次換人'; setTimeout(function () { if (b) b.textContent = '換人'; }, 5000); return; } flush().then(function () { cloud.switchPerson(); }); return; }
    if ((n || st.dirty) && Date.now() - logoutArm > 5000) { logoutArm = Date.now(); b.textContent = (n ? n + ' 筆' : '有資料') + '還沒上傳，再按一次登出'; setTimeout(function () { if (b) b.textContent = '登出'; }, 5000); return; }
    flush().then(function () { cloud.logout(); });
  }
  function render() {
    var s = status(), bar = document.getElementById('jzSync');
    if (bar) { bar.className = s.cls; var t = document.getElementById('jzSyncTxt'); if (t) t.textContent = '☁ ' + s.short; }
    if (s.short !== lastShort) { lastShort = s.short; try { if (typeof v80CloudUi === 'function') v80CloudUi(); } catch (e) {} }
    if (st.panel) renderPanel();
  }
  function openPanel() { st.panel = true; st.msg = ''; renderPanel(); if (online() && !st.running) run(); }
  function closePanel() { st.panel = false; var p = document.getElementById('jzSyncPanel'); if (p) p.remove(); tryRender(); }
  function renderPanel() {
    var p = document.getElementById('jzSyncPanel');
    if (!p) {
      p = document.createElement('div'); p.id = 'jzSyncPanel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-labelledby', 'jzSyncH');
      p.addEventListener('click', function (e) { if (e.target === p) closePanel(); var b = e.target.closest && e.target.closest('[data-jz]'); if (b && !b.disabled) panelAct(b.getAttribute('data-jz'), b.getAttribute('data-rid')); });
      document.body.appendChild(p);
    }
    var keepY = p.firstChild ? p.firstChild.scrollTop : 0;
    var s = status(), off = !online(), busy = !!st.busy || st.running;
    var h = '<div class="jz-sheet"><div class="jz-hd"><h2 id="jzSyncH">雲端同步</h2><button type="button" data-jz="close">關閉</button></div>'
      + '<div class="jz-st ' + s.cls + '" role="status">' + esc(s.long) + '</div>'
      + (cloud.guest ? '<p class="jz-note">網站目前是公開的，這支手機沒有登入' + (me === '*' ? '，也沒有指定是誰（訪客）：兩人的內容都看得到、也能修改；閱讀進度與畫重點只存在這支手機。按「換人」可以指定均大或姿大。' : '，使用的是「' + esc(cloud.profile.display_name) + '」的資料。') + '知道網址的人都能看到和修改內容；刪除的資料可以復原。</p>' : '')
      + '<dl><dt>' + (cloud.guest ? '這支手機是' : '登入帳號') + '</dt><dd>' + esc(cloud.profile.display_name) + '</dd><dt>最後同步</dt><dd>' + (st.lastOk ? esc(mdhm(st.lastOk)) : '尚未同步') + '</dd>'
      + '<dt>待上傳</dt><dd>' + (st.pending || 0) + ' 筆</dd><dt>需合併</dt><dd>' + Object.keys(conf).length + ' 筆</dd></dl>'
      + '<div class="jz-row"><button type="button" class="pri" data-jz="now"' + (off || busy ? ' disabled' : '') + '>' + (st.running ? '同步中…' : '立即同步') + '</button></div>'
      + (st.msg ? '<p class="jz-msg" role="alert">' + esc(st.msg) + '</p>' : '');
    var ks = Object.keys(conf);
    if (ks.length) {
      h += '<h3>需要你選擇的 ' + ks.length + ' 筆</h3><p class="jz-note">同一筆在兩台裝置都改過。你選擇之前，兩個版本都不會消失。</p>';
      ks.forEach(function (rid) {
        var c = conf[rid], f = C.fieldOf(c.col), cur = null;
        try { cur = C.flatten(STATE, me).recs[rid] || null; } catch (e) {}
        var mine = cur ? cur.data : c.local, r = c.remote || {}, rv = r.data ? r.data.v : undefined;
        var canBoth = !r.deleted && mine && (C.kindOf(f) === 'list' || (typeof mine.v === 'string' && typeof rv === 'string'));
        var who = names[r.by] || '另一台裝置';
        h += '<div class="jz-cf"><b>' + esc(label({ col: c.col, key: c.key, data: mine || r.data || {} })) + '</b><div class="jz-two">'
          + '<div class="jz-v"><b>這台裝置的版本</b>' + esc(preview(mine ? mine.v : undefined, !mine)) + '</div>'
          + '<div class="jz-v"><b>雲端的版本（' + esc(who) + (r.at ? ' ' + esc(mdhm(r.at)) : '') + '）</b>' + esc(preview(rv, r.deleted)) + '</div></div>'
          + '<div class="jz-row"><button type="button" data-jz="mine" data-rid="' + esc(rid) + '"' + (off || busy ? ' disabled' : '') + '>保留這台裝置的</button>'
          + '<button type="button" data-jz="theirs" data-rid="' + esc(rid) + '"' + (off || busy ? ' disabled' : '') + '>保留雲端的</button>'
          + (canBoth ? '<button type="button" data-jz="both" data-rid="' + esc(rid) + '"' + (off || busy ? ' disabled' : '') + '>兩個都保留</button>' : '') + '</div></div>';
      });
      if (off) h += '<p class="jz-note">需要網路才能處理衝突。</p>';
    }
    if (held && held.length) {
      h += '<h3>刪除待確認</h3><p class="jz-note">這台裝置一次刪除了 ' + held.length + ' 筆（例如：' + esc(held.slice(0, 3).map(function (x) { return label(x.rec); }).join('、')) + '）。'
        + '為了避免誤刪，先不在雲端刪除。雲端的刪除只是加上標記，之後仍可以復原。</p>'
        + '<div class="jz-row"><button type="button" data-jz="delok"' + (off || busy ? ' disabled' : '') + '>確定，雲端也刪除</button><button type="button" class="pri" data-jz="delno"' + (busy ? ' disabled' : '') + '>不要刪，從雲端拿回來</button></div>';
    }
    var fk = Object.keys(failed);
    if (fk.length) h += '<h3>上傳失敗的 ' + fk.length + ' 筆</h3><p class="jz-note">' + fk.slice(0, 6).map(function (k) { return esc(failed[k].label || k) + '：' + esc(failed[k].msg); }).join('<br>') + '</p>';
    h += '<h3>旅行照片</h3><p class="jz-note">雲端有 ' + med.cloud + ' 張'
      + (med.up ? '，正在上傳 ' + med.up + ' 張' : '') + (med.down ? '，正在下載 ' + med.down + ' 張' : '') + (med.err ? '；' + med.fails + ' 張失敗：' + esc(med.err) : '') + '。'
      + '照片存在你們兩人的私人雲端，只有你們兩人看得到；在一支手機加的照片，另一支會自動下載。護照、票券等文件不會上傳，只留在這支手機。</p>'
      + '<p class="jz-note">舊網站的照片：在舊網站「資料安全中心」下載「完整備份 ZIP（含照片）」，再到這裡的「資料安全中心」→「匯入舊版資料」選那個檔案，照片會自動上傳。</p>';
    if (st.foreign) h += '<h3>對方的私人紀錄</h3><p class="jz-note">這台裝置上有 ' + st.foreign + ' 筆屬於' + (me === 'jun' ? '姿大' : '均大') + '的私人紀錄。它們只存在這台裝置，不會上傳到你的帳號；搬家時由本人用自己的帳號匯入。</p>';
    if (st.storeWarn) h += '<p class="jz-note">這台裝置無法保存同步紀錄（可能是私密瀏覽）。資料仍會同步，但每次開啟要重新比對。</p>';
    h += '<h3>試用期間</h3><p class="jz-note">從現在起可以在這裡記錄，會同步到你們兩人的手機。舊網站之前記的資料還沒搬過來；舊網站先不要刪，搬過來時會和這裡的資料合併，不會遺失。</p>'
      + '<p class="jz-note">每次修改都先存在這台裝置，再上傳到雲端。手機時間不準也不會蓋掉較新的資料；兩人改同一筆的不同地方會自動合併。</p></div>';
    p.innerHTML = h;
    if (keepY) p.firstChild.scrollTop = keepY;
  }
  function panelAct(a, rid) {
    if (a === 'close') { closePanel(); return; }
    if (a === 'now') { st.msg = ''; st.error = ''; Object.keys(failed).forEach(function (k) { if (!failed[k].perm) delete failed[k]; }); run(); medSchedule(200); return; }
    if (a === 'delok') { delOK = true; run().then(function () { delOK = false; }); return; }
    if (a === 'delno') { restoreHeld(); return; }
    if (a === 'mine' || a === 'theirs' || a === 'both') resolve(rid, a);
  }
  function restoreHeld() {
    if (!held) return;
    held.forEach(function (x) { var b = base[x.rid]; if (b && !b.del) C.apply(STATE, { space: b.space, col: b.col, key: b.key, data: b.d }); });
    held = null;
    if (!origSave('')) { st.msg = '這台裝置儲存失敗，請稍後再試。'; }
    wantRender(); render(); run();
  }
  async function resolve(rid, choice) {
    var c = conf[rid]; if (!c || !online() || st.busy) return;
    st.busy = rid; st.msg = ''; renderPanel();
    try {
      var f = C.fieldOf(c.col), cur = C.flatten(STATE, me).recs[rid] || null;
      var args = { p_conflict: c.cid, p_choice: choice, p_device: dev };
      if (choice === 'mine' && cur) args.p_data = cur.data;
      if (choice === 'both' && C.kindOf(f) !== 'list') {
        var rv = c.remote && c.remote.data ? c.remote.data.v : '';
        args.p_data = Object.assign({}, c.remote.data, { v: String(rv) + '\n\n—— 另一個版本（' + cloud.profile.display_name + '）——\n' + String(cur ? cur.data.v : (c.local ? c.local.v : '')) });
      }
      var r = await sb.rpc('resolve_conflict', args); if (r.error) throw r.error;
      var q = await sb.from('records').select(SEL).eq('space_id', spaceId[c.space]).eq('collection', c.col).eq('record_key', c.key).maybeSingle();
      if (q.error) throw q.error;
      if (q.data) {
        C.apply(STATE, { space: c.space, col: c.col, key: c.key, data: q.data.data, deleted: !!q.data.deleted_at });
        setBase(rid, rowBase(c.space, q.data));
      }
      setConf(rid, null); delete needsLog[rid];
      if (!origSave('')) st.msg = '已在雲端處理，但這台裝置儲存失敗。';
      wantRender();
    } catch (e) { st.msg = '處理失敗：' + errText(e); }
    st.busy = ''; await flush(); render(); run();
  }

  // ---------- 換人登入：上一位的資料另存，不刪除 ----------
  function move(a, b) { var v = ls(a); if (v === null) return true; if (!ls(b, v) || ls(b) !== v) return false; ls(a, null); return true; }
  function switchOwner() {
    var owner = ls(OWNER_KEY);
    if (owner && owner !== uid) {
      if (!move(LS_KEY, LS_KEY + '@' + owner) || !move(META_KEY, META_KEY + '@' + owner)) return false;
      if (!move(LS_KEY + '@' + uid, LS_KEY) || !move(META_KEY + '@' + uid, META_KEY)) return false;
    }
    ls(OWNER_KEY, uid); return true;
  }
  function userExp(o) { var ex = Array.isArray(o.expenses) ? o.expenses : []; return { all: ex.length, user: ex.filter(function (x) { return x && !/^seed-/.test(String(x.id || '')); }).length }; }
  function writeLocal(obj) {
    var json = JSON.stringify(obj);
    if (!ls(LS_KEY, json) || ls(LS_KEY) !== json) return false;
    try { var m = JSON.parse(ls(META_KEY) || 'null'); if (m && typeof m === 'object') { var u = userExp(obj); m.exp = u.all; m.expUser = u.user; ls(META_KEY, JSON.stringify(m)); } } catch (e) {}
    return true;
  }

  // ---------- 啟動前：先把雲端資料放進這台裝置，App 一打開就是最新的 ----------
  async function prepare(c) {
    cloud = c; sb = c.sb; me = c.profile.person; uid = c.cacheId || c.user.id; dev = c.device;
    (c.spaces || []).forEach(function (s) { spaceId[s.slug] = s.id; });
    names[c.user.id] = c.profile.display_name;
    if (!switchOwner()) { st.blocked = true; st.error = '這台裝置空間不足，無法保存上一位登入者的資料，同步先暫停（資料沒有被刪除）。'; return; }
    try {
      db = await idbOpen('jz-sync-' + uid);
      base = await idbAll('base'); conf = await idbAll('conf'); kv = await idbAll('kv');
    } catch (e) { db = null; st.storeWarn = true; base = {}; conf = {}; kv = {}; }
    st.lastOk = kv.lastOk || '';
    if (!online()) { st.offline = true; return; }
    try { var pr = await sb.from('profiles').select('id,display_name'); (pr.data || []).forEach(function (p) { names[p.id] = p.display_name; }); } catch (e) {}
    var raw = ls(LS_KEY), obj = {};
    if (raw) { try { obj = JSON.parse(raw); if (!C.isObj(obj)) throw new Error('x'); } catch (e) { st.blocked = true; st.error = '這台裝置的資料無法讀取，為了保護雲端資料，同步先暫停（原始資料不會被改動）。'; return; } }
    try {
      stage = {}; stageKv = {};
      var changed = await pullInto(obj);
      if (changed || (raw && !obj.whoV81 && me !== '*')) {
        if (!obj.whoV81 && me !== '*') obj.whoV81 = me;
        if (!writeLocal(obj)) { stage = {}; stageKv = {}; st.error = '這台裝置儲存空間不足，雲端資料先不套用'; return; }
      }
      commitStage(); st.lastOk = nowIso(); kv.lastOk = st.lastOk; dirty.kv.lastOk = st.lastOk;
    } catch (e) { stage = {}; stageKv = {}; st.error = errText(e); st.offline = isNet(e); }
    await flush();
  }

  // ---------- App 啟動後：接上存檔、狀態列、定時同步 ----------
  function attach() {
    try { if (typeof STORE_KEY !== 'undefined' && STORE_KEY !== LS_KEY) { st.blocked = true; st.error = '程式的存檔位置和同步設定不一致，同步先暫停。'; } } catch (e) {}
    if (typeof window.saveState !== 'function') { st.blocked = true; st.error = 'App 沒有正常載入，同步先暫停。'; }
    else {
      prevSave = window.saveState;
      origSave = function (m) { try { return prevSave.call(window, m) !== false; } catch (e) { return false; } };
      window.saveState = function () { var r = prevSave.apply(this, arguments); if (r !== false) onLocalSave(); return r; };
    }
    // 資料安全中心原本的「雲端保存」是舊網站（Claude Artifact）的功能，這裡改成顯示帳號同步的狀態
    try {
      window.v80CloudShort = function () { return ''; }; // 雲端狀態已在最上面那條顯示，標題列不再重複，讓標題完整顯示
      window.v80CloudLong = function () { return status().long; };
      window.v80CloudCard = function () {
        return '<div class="card" id="v80CloudCard"><h3>雲端同步（帳號登入）</h3><p style="font-size:14px;line-height:1.8">狀態：<strong>' + esc(status().long) + '</strong></p>'
          + '<p class="muted" style="font-size:13px;line-height:1.8">登入 ' + esc(cloud.profile.display_name) + ' 的帳號後，紀錄會存進你們兩人的私人資料庫。每次修改都先存在這台裝置，再上傳；兩台裝置都改過同一筆時，兩個版本都會保留讓你選。</p>'
          + '<div class="row"><button class="primary" type="button" data-jzsync="open">查看同步詳情</button></div></div>';
      };
    } catch (e) {}
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-jzsync]'); if (b) { e.preventDefault(); openPanel(); } });
    mountBar(); render();
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, function () { lastInteract = Date.now(); }, { passive: true, capture: true }); });
    window.addEventListener('scroll', function () { lastInteract = Date.now(); }, { passive: true });
    document.addEventListener('focusout', function () { setTimeout(tryRender, 400); });
    window.addEventListener('online', function () { st.offline = false; render(); run(); });
    window.addEventListener('offline', function () { st.offline = true; render(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { tryRender(); run(); } else flush(); });
    window.addEventListener('pagehide', function () { flush(); });
    setInterval(function () { if (!document.hidden && online() && !st.running) run(); }, PERIOD);
    run();
    medAttach();
  }

  window.JZSync = { prepare: prepare, attach: attach, run: run, status: status, open: openPanel,
    media: function () { return new Promise(function (res) { medRun().then(function wait() { if (med.running || med.again) setTimeout(wait, 200); else res({ cloud: med.cloud, err: med.err, fails: med.fails }); }); }); },
    _debug: function () { return { base: base, conf: conf, kv: kv, failed: failed, held: held, needsLog: needsLog, st: st, med: med }; } };
})();
