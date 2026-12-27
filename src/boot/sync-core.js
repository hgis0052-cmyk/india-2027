/* 均大♾️姿大 INDIA 2027｜同步核心（純函式，瀏覽器與測試共用）
   把 App 的 STATE 拆成一筆一筆的雲端紀錄，再把雲端紀錄放回 STATE；兩邊都改過時做三方合併。
   一筆的單位：一筆花費、一天的筆記、一個勾選項目……兩人改不同筆不會互相衝突。
   放到哪個空間：
     - 只在這台裝置：顯示設定、裝置名稱、備份時間、天氣快取等。
     - 依人物分開：流日日誌、每日課程筆記、博物館筆記、靈魂之書進度（jun／zi／shared），
       以及舊版日誌（每一天裡的 jun／zi／joint）。均大的只進均大的私人空間，以此類推。
     - 登入者自己的私人空間：畫重點、閱讀進度、章節已讀、收藏、知識進度、常用語收藏。
     - 其餘都在兩人的共同空間。 */
(function (root, factory) {
  var core = factory();
  if (typeof module === 'object' && module.exports) module.exports = core; else root.JZSyncCore = core;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function set(a) { var o = {}; a.forEach(function (k) { o[k] = true; }); return o; }
  // App 自己定義的「只在這台裝置」欄位（V80_LOCAL_ONLY）再加上畫面偏好與快取
  var LOCAL = set(['keyTimes', 'lastBackupAt', 'lastBackupKind', 'deviceName', 'theme', 'big', 'importConflicts', 'migrationLog',
    'whoV81', 'recentPagesV81', 'journalDay', 'wxData', 'flowReadV81', 'homeModeV80']);
  var PERSON1 = set(['flowJournal', 'dailyNotesV73', 'v74Notes', 'bookV81']);
  var PERSON2 = set(['journal']);
  var MINE = set(['highlights', 'readProg', 'learnDone', 'fav', 'readV81', 'knowledge', 'phraseFav']);
  var LIST = set(['expenses', 'bookings', 'prepTasks', 'prepContacts', 'phraseMine', 'highlights', 'customPlaces']);
  var WHOLE = set(['buddhaStudyV70']);
  // 欄位裡只屬於這台裝置的部分：閱讀位置是捲動的像素，換一支手機就不準；最近看過的頁面也是這台裝置的
  var SUBLOCAL = { readV81: set(['pos', 'recent']) };
  var STD1 = set(['jun', 'zi', 'shared']), STD2 = set(['jun', 'zi', 'joint']);

  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function isEmpty(v) { return v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length) || (isObj(v) && !Object.keys(v).length); }
  function stable(v) {
    if (v === undefined) return 'undefined';
    if (v === null || typeof v !== 'object') { var s = JSON.stringify(v); return s === undefined ? 'null' : s; }
    if (Array.isArray(v)) return '[' + v.map(function (x) { return x === undefined || typeof x === 'function' ? 'null' : stable(x); }).join(',') + ']';
    return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined && typeof v[k] !== 'function'; })
      .map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join(',') + '}';
  }
  function eqv(a, b) { return stable(a) === stable(b); }
  function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function fnv(s) { // 64 位元 FNV-1a，產生長鍵與無編號項目的代號
    var h1 = 0x811c9dc5, h2 = 0x01000193 ^ 0x5bd1e995;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619) >>> 0; h2 = Math.imul(h2 ^ c, 2246822519) >>> 0; }
    return ('0000000' + h1.toString(16)).slice(-8) + ('0000000' + h2.toString(16)).slice(-8);
  }
  var COL_RE = /^[a-z][a-z0-9_:-]{0,63}$/;
  function colOf(f) { var c = 'st:' + f.replace(/([A-Z])/g, '_$1').toLowerCase(); return COL_RE.test(c) && fieldOf(c) === f ? c : null; }
  function fieldOf(c) { return c.indexOf('st:') === 0 ? c.slice(3).replace(/_([a-z])/g, function (_, x) { return x.toUpperCase(); }) : null; }
  function subSpace(s) { return s === 'jun' ? 'jun' : s === 'zi' ? 'zi' : 'shared'; }
  function cmpOf(d) { return d ? stable([d.v, d.p === undefined ? null : d.p, d.k === undefined ? null : d.k]) : null; }
  function itemId(it) { return isObj(it) && (typeof it.id === 'string' || typeof it.id === 'number') && String(it.id) !== '' ? String(it.id) : null; }
  function spaceOfField(f, me) { return MINE[f] ? me : 'shared'; }
  function kindOf(f) { return LOCAL[f] ? 'local' : PERSON1[f] ? 'person1' : PERSON2[f] ? 'person2' : LIST[f] ? 'list' : WHOLE[f] ? 'whole' : 'auto'; }

  // STATE → 紀錄 ---------------------------------------------------------------
  // me：'jun'、'zi'，或 '*'＝公開模式的訪客（不指定是誰：兩人的內容都能讀寫，個人的閱讀進度只留在這台裝置）
  function flatten(st, me) {
    var recs = {}, foreign = 0, skipped = [], ALL = me === '*';
    function add(space, f, key, data) {
      var col = colOf(f); if (!col) { if (skipped.indexOf(f) < 0) skipped.push(f); return; }
      var k = String(key);
      if (!k.length || k.length > 180) { data.k = k; k = 'h~' + fnv(k); }
      recs[space + '|' + col + '|' + k] = { space: space, col: col, key: k, data: data };
    }
    Object.keys(st || {}).forEach(function (f) {
      var val = st[f], kind = kindOf(f);
      if (val === undefined || typeof val === 'function' || kind === 'local') return;
      if (kind === 'person1') {
        if (!isObj(val)) return;
        Object.keys(val).forEach(function (sub) {
          var sp = subSpace(sub), inner = val[sub];
          if (!ALL && sp !== 'shared' && sp !== me) { if (isObj(inner)) Object.keys(inner).forEach(function (k) { if (!isEmpty(inner[k])) foreign++; }); else if (!isEmpty(inner)) foreign++; return; }
          var pre = STD1[sub] ? '' : sub + '/';
          if (isObj(inner)) Object.keys(inner).forEach(function (k) { if (!isEmpty(inner[k])) add(sp, f, pre + k, { v: inner[k], p: sub }); });
          else if (!isEmpty(inner)) add(sp, f, pre + '#', { v: inner, p: sub });
        });
        return;
      }
      if (kind === 'person2') {
        if (!isObj(val)) return;
        Object.keys(val).forEach(function (day) {
          var o = val[day]; if (!isObj(o)) return;
          Object.keys(o).forEach(function (sub) {
            var sp = subSpace(sub === 'joint' ? 'shared' : sub);
            if (isEmpty(o[sub])) return;
            if (!ALL && sp !== 'shared' && sp !== me) { foreign++; return; }
            add(sp, f, (STD2[sub] ? '' : sub + '/') + day, { v: o[sub], p: sub });
          });
        });
        return;
      }
      if (ALL && MINE[f]) return;
      var sp = spaceOfField(f, me);
      if (kind === 'list' && Array.isArray(val)) {
        var seen = {};
        val.forEach(function (it, i) {
          var id = itemId(it);
          if (id === null || seen[id]) add(sp, f, 'n~' + fnv(stable(it)), { v: it, i: i, n: 1 });
          else { seen[id] = true; add(sp, f, id, { v: it, i: i }); }
        });
        return;
      }
      if (kind !== 'whole' && isObj(val)) { Object.keys(val).forEach(function (k) { if (!isEmpty(val[k]) && !(SUBLOCAL[f] && SUBLOCAL[f][k])) add(sp, f, k, { v: val[k] }); }); return; }
      if (!isEmpty(val)) add(sp, f, '#', { v: val });
    });
    return { recs: recs, foreign: foreign, skipped: skipped };
  }

  // 紀錄 → STATE --------------------------------------------------------------
  function emptyLike(v) { return Array.isArray(v) ? [] : isObj(v) ? {} : typeof v === 'string' ? '' : v; }
  function strip(key, sub) { return key.indexOf(sub + '/') === 0 ? key.slice(sub.length + 1) : key; }
  function findIdx(arr, key) {
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (key.indexOf('n~') === 0 ? 'n~' + fnv(stable(it)) === key : itemId(it) === key) return i;
    }
    return -1;
  }
  function apply(st, rec) {
    var f = fieldOf(rec.col); if (!f || kindOf(f) === 'local') return false;
    var d = rec.data || {}, del = !!rec.deleted, key = d.k !== undefined ? d.k : rec.key, kind = kindOf(f);
    if (kind === 'person1') {
      var sub = d.p || (rec.space === 'shared' ? 'shared' : rec.space), k = STD1[sub] ? key : strip(key, sub);
      if (!isObj(st[f])) st[f] = {};
      if (k === '#') { if (del) st[f][sub] = emptyLike(st[f][sub]); else st[f][sub] = clone(d.v); return true; }
      if (!isObj(st[f][sub])) st[f][sub] = {};
      if (del) delete st[f][sub][k]; else st[f][sub][k] = clone(d.v);
      return true;
    }
    if (kind === 'person2') {
      var s2 = d.p || (rec.space === 'shared' ? 'joint' : rec.space), day = STD2[s2] ? key : strip(key, s2);
      if (!isObj(st[f])) st[f] = {};
      if (!isObj(st[f][day])) st[f][day] = {};
      if (del) delete st[f][day][s2]; else st[f][day][s2] = clone(d.v);
      return true;
    }
    if (kind === 'list' && (Array.isArray(st[f]) || st[f] === undefined || st[f] === null)) {
      if (!Array.isArray(st[f])) st[f] = [];
      var arr = st[f], idx = findIdx(arr, rec.key);
      if (del) { if (idx >= 0) arr.splice(idx, 1); return true; }
      var item = clone(d.v);
      if (!d.n && isObj(item) && itemId(item) !== rec.key) item.id = rec.key; // 「兩個都保留」產生的另一筆
      if (idx >= 0) arr[idx] = item; else arr.splice(Math.min(typeof d.i === 'number' && d.i >= 0 ? d.i : arr.length, arr.length), 0, item);
      return true;
    }
    if (key === '#') { st[f] = del ? emptyLike(st[f]) : clone(d.v); return true; }
    if (SUBLOCAL[f] && SUBLOCAL[f][key]) return false;
    if (!isObj(st[f])) st[f] = {};
    if (del) delete st[f][key]; else st[f][key] = clone(d.v);
    return true;
  }

  // 三方合併：base＝上次同步時的版本，l＝這台裝置，r＝雲端。undefined 代表不存在（或已刪除）。
  function ok(v) { return { ok: true, v: v }; }
  var ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d/;
  // 自己的閱讀進度在兩支手機上不一樣時：數字取大的（讀得比較多）、時間取晚的；其他內容仍然要你選
  function progressLeaf(l, r) {
    if (typeof l === 'number' && typeof r === 'number') return ok(Math.max(l, r));
    if (typeof l === 'string' && typeof r === 'string' && ISO.test(l) && ISO.test(r)) return ok(l > r ? l : r);
    return { ok: false };
  }
  function merge3(b, l, r, leaf) {
    if (eqv(l, r)) return ok(l);
    if (b === undefined) { if (l === undefined) return ok(r); if (r === undefined) return ok(l); }
    else { if (eqv(b, l)) return ok(r); if (eqv(b, r)) return ok(l); }
    if (isObj(l) && isObj(r) && (b === undefined || isObj(b))) {
      var out = {}, keys = Object.keys(r).concat(Object.keys(l).filter(function (k) { return !(k in r); }));
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i], x = merge3(b === undefined ? undefined : b[k], l[k], r[k], leaf);
        if (!x.ok) return { ok: false, at: k };
        if (x.v !== undefined) out[k] = x.v;
      }
      return ok(out);
    }
    if (Array.isArray(l) && Array.isArray(r) && (b === undefined || Array.isArray(b))) return mergeArr(b, l, r, leaf);
    return leaf && l !== undefined && r !== undefined ? leaf(l, r) : { ok: false };
  }
  function mergeField(f, b, l, r) { return merge3(b, l, r, MINE[f] ? progressLeaf : null); }
  function idList(a) { var m = {}, ids = []; for (var i = 0; i < a.length; i++) { var id = itemId(a[i]); if (id === null || m[id]) return null; m[id] = a[i]; ids.push(id); } return { m: m, ids: ids }; }
  function mergeArr(b, l, r, leaf) {
    var L = idList(l), R = idList(r), B = b ? idList(b) : { m: {}, ids: [] };
    if (L && R && B && (l.length || r.length)) { // 每一項都有編號：逐項合併
      var order = R.ids.slice();
      L.ids.forEach(function (id, i) { if (!(id in R.m)) order.splice(Math.min(i, order.length), 0, id); });
      var out = [];
      for (var j = 0; j < order.length; j++) {
        var id = order[j], x = merge3(b ? B.m[id] : undefined, L.m[id], R.m[id], leaf);
        if (!x.ok) return { ok: false, at: id };
        if (x.v !== undefined) out.push(x.v);
      }
      return ok(out);
    }
    // 沒有編號的清單（例如旅行日誌、自訂行李）：雙方新增的都留下，任一方刪掉的就刪掉
    var cnt = function (a) { var m = {}; (a || []).forEach(function (x) { var s = stable(x); m[s] = (m[s] || 0) + 1; }); return m; };
    var cb = cnt(b), cl = cnt(l), cr = cnt(r), want = {};
    Object.keys(cl).concat(Object.keys(cr)).forEach(function (s) { want[s] = b ? Math.max(0, (cl[s] || 0) + (cr[s] || 0) - (cb[s] || 0)) : Math.max(cl[s] || 0, cr[s] || 0); });
    var res = [], used = {};
    l.forEach(function (x) { var s = stable(x); if ((used[s] || 0) < (want[s] || 0)) { res.push(x); used[s] = (used[s] || 0) + 1; } });
    r.forEach(function (x, i) { var s = stable(x); if ((used[s] || 0) < (want[s] || 0)) { res.splice(Math.min(i, res.length), 0, x); used[s] = (used[s] || 0) + 1; } });
    return ok(res);
  }

  return { LOCAL: LOCAL, PERSON1: PERSON1, PERSON2: PERSON2, MINE: MINE, LIST: LIST, kindOf: kindOf, isObj: isObj, isEmpty: isEmpty,
    stable: stable, eqv: eqv, clone: clone, fnv: fnv, colOf: colOf, fieldOf: fieldOf, cmpOf: cmpOf, flatten: flatten, apply: apply, merge3: merge3, mergeField: mergeField };
});
