/* V11.4 回收區
   刪除下列資料時，會先把一份完整的副本放進「回收區」，之後可以復原：
   記帳紀錄、預訂、聯絡人、自己新增的常用句、自訂時段；餐廳收藏原本就有「最近刪除」，也一起列在這裡。
   回收區兩人共用、不會自動清掉；只有在回收區按兩次「永久刪除」才會真的移除。
   文件與照片存在手機本機，刪除前本來就會再確認一次，這一版不放進回收區（頁面上有說明）。 */
const V115_KIND = { expenses: ["記帳", x => (x.name || x.cat || "花費") + (x.date ? "・" + x.date.slice(5).replace("-", "/") : "") + (x.amount ? "・" + (x.cur || "") + " " + Number(x.amount).toLocaleString() : "")],
  bookings: ["預訂", x => (x.title || x.cat || "預訂") + (x.date ? "・" + x.date.slice(5).replace("-", "/") : "")],
  prepContacts: ["聯絡人", x => (x.name || "聯絡人") + (x.role ? "・" + x.role : "")],
  phraseMine: ["我的常用句", x => (x.zh || x.en || "常用句")],
  custom: ["自訂時段", x => ((x.slot && x.slot.t) || "") + " " + ((x.slot && x.slot.text) || "") + (x.dayId ? "（" + x.dayId.replace("d", "Day ") + "）" : "")] };
const V115_RE = /^(v80-exp-del-|exp|bk|v80-ct-del-|phdel-)/;
function v115Put(kind, data) {
  STATE.trash = STATE.trash || {}; const id = "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  STATE.trash[id] = { id, kind, data: JSON.parse(JSON.stringify(data)), at: new Date().toISOString(), by: (typeof v111Who === "function" && v111Who()) || "both" }; return id;
}
/* 刪除前後比對，把被移掉的項目放進回收區 */
function v115Wrap(action) {
  const L = ["expenses", "bookings", "prepContacts", "phraseMine"], before = {};
  L.forEach(k => { before[k] = Array.isArray(STATE[k]) ? STATE[k].slice() : []; });
  action();
  L.forEach(k => { const now = new Set((Array.isArray(STATE[k]) ? STATE[k] : []).map(x => x && x.id)); before[k].forEach(x => { if (x && x.id && !now.has(x.id)) v115Put(k, x); }); });
  try { saveState(); } catch (e) {}
}
(function () { if (typeof twoStepConfirm !== "function") return; const f = twoStepConfirm; twoStepConfirm = function (btn, key, action) {
  if (!V115_RE.test(String(key || ""))) return f(btn, key, action);
  if (pendingDelete === key) { pendingDelete = null; v115Wrap(action); toast("已刪除；可以到「回收區」復原"); return; }
  pendingDelete = key; const old = btn.textContent; btn.textContent = "再按一次確認"; toast("再按一次確認；刪除的資料會先放進「回收區」");
  setTimeout(() => { if (pendingDelete === key) { pendingDelete = null; btn.textContent = old && old !== "再按一次確認" ? old : "刪除"; } }, 4000); }; })();
/* 自訂時段：刪除前先複製一份（原本按一次就刪） */
document.addEventListener("click", function (ev) { const t = ev.target.closest && ev.target.closest("[data-custom-del]"); if (!t) return;
  try { const dayId = t.dataset.dayId, i = Number(t.dataset.customDel), s = STATE.custom && STATE.custom[dayId] && STATE.custom[dayId][i]; if (s) { v115Put("custom", { dayId, slot: s }); toast("已刪除；可以到「回收區」復原"); } } catch (e) {} }, true);

function v115Restore(id) {
  const x = (STATE.trash || {})[id]; if (!x) return "找不到這筆";
  if (x.kind === "custom") { STATE.custom = STATE.custom || {}; const a = (STATE.custom[x.data.dayId] = STATE.custom[x.data.dayId] || []); a.push(x.data.slot); }
  else { const arr = (STATE[x.kind] = Array.isArray(STATE[x.kind]) ? STATE[x.kind] : []); if (arr.some(y => y && y.id === x.data.id)) { delete STATE.trash[id]; return "已經在原本的地方了"; } arr.push(x.data); }
  delete STATE.trash[id]; return "";
}
function v115Page() {
  const T = Object.values(STATE.trash || {}).filter(x => x && x.id && V115_KIND[x.kind]).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const R = typeof v114All === "function" ? v114All().filter(x => x.del) : [];
  const when = s => { const d = new Date(s); return isNaN(d) ? "" : (d.getMonth() + 1) + "/" + d.getDate() + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const who = w => w === "jun" ? "均大" : w === "zi" ? "姿大" : "";
  return '<div class="row" style="margin:4px 0 8px"><button class="ghost" data-go="sub" data-sub="datasafety">‹ 資料安全中心</button></div>'
   + '<section class="card"><h2 style="margin:0 0 4px">回收區</h2><p style="margin:4px 0">刪除的記帳、預訂、聯絡人、我的常用句、自訂時段會先放在這裡，按「復原」就回到原本的地方。回收區不會自動清空，兩個人都看得到。</p>'
   + '<p class="muted" style="font-size:13px;margin:4px 0">文件與照片存在手機本機，刪除前會再確認一次，目前不會放進回收區。</p></section>'
   + (T.length ? T.map(x => { const k = V115_KIND[x.kind]; return '<div class="card" style="display:flex;justify-content:space-between;gap:8px;align-items:center"><div style="min-width:0"><span class="tag">' + esc(k[0]) + '</span> <b>' + esc(k[1](x.data || {})) + '</b><br><span class="muted" style="font-size:12.5px">' + esc(when(x.at)) + ' 刪除' + (who(x.by) ? '・' + who(x.by) : '') + '</span></div>'
       + '<div class="row" style="flex:none"><button class="primary" data-v115undo="' + esc(x.id) + '">復原</button><button class="ghost" data-v115kill="' + esc(x.id) + '" style="color:#9a2d1b">永久刪除</button></div></div>'; }).join("") : '<div class="card"><p class="muted" style="margin:0">回收區是空的。</p></div>')
   + (R.length ? '<section class="card"><h3>餐廳收藏・最近刪除</h3>' + R.map(x => '<div class="row" style="justify-content:space-between;align-items:center"><span>' + esc(x.name) + '</span><button class="ghost" data-v114undo="' + esc(x.id) + '">復原</button></div>').join("") + '</section>' : '');
}
SUBS.push(["trash", "回收區"]);
(function () { const fRS = renderSub; renderSub = function (key) { if (key === "trash") { currentSub2 = key; return safe(() => v115Page(), "回收區"); }
  const h = fRS(key); if (key !== "datasafety" || typeof h !== "string") return h; const n = Object.keys(STATE.trash || {}).length;
  return h + '<div class="card" id="v115Entry" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span><b>回收區</b><br><span class="muted" style="font-size:13px">' + (n ? n + ' 筆可以復原' : '刪除的資料會先放在這裡') + '</span></span><button class="ghost" data-go="sub" data-sub="trash">打開</button></div>'; }; })();
if (typeof V98_T !== "undefined") V98_T.trash = ["回收區", "#6B5F52", 'data-go="sub" data-sub="trash"', "刪除的資料可以復原"];
document.addEventListener("click", function (ev) {
  const t = ev.target.closest && ev.target.closest("[data-v115undo],[data-v115kill]"); if (!t) return; ev.preventDefault();
  safe(() => {
    if (t.dataset.v115undo) { const m = v115Restore(t.dataset.v115undo); saveState(m || "已復原"); rerenderCurrent(); return; }
    if (t.dataset.v115kill) { const id = t.dataset.v115kill; twoStepConfirm(t, "trashdel-" + id, () => { if (STATE.trash) delete STATE.trash[id]; saveState("已永久刪除"); rerenderCurrent(); }); return; }
  }, "回收區");
});
