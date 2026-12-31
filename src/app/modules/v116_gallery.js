/* V11.5 旅行相簿與搜尋
   把這台手機裡的旅行照片（現場參觀、景點深度頁、今日體驗、餐廳收藏、自己匯入的）集中成一本相簿：
   縮圖格子、依日期／城市／類型篩選、用文字搜尋（標題、備註、景點、餐廳、城市、日期）、點開看大圖與相關行程。
   照片只存在這台手機（瀏覽器的 IndexedDB），不會上傳，也不會進雲端；這一頁只讀取，不會改照片內容。
   原本「旅行相簿」的文字紀錄保留在頁面最下面。 */
(function () {
  const css = '.v116-g{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:8px 0}.v116-g button{padding:0;border:0;background:#EFE4D2;aspect-ratio:1/1;overflow:hidden;border-radius:8px;position:relative}'
   + '.v116-g img{width:100%;height:100%;object-fit:cover;display:block}.v116-g span{position:absolute;left:0;right:0;bottom:0;font-size:11px;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.6));padding:8px 4px 3px;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
   + '.v116-f{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.v116-f button{min-height:40px;padding:4px 12px;border-radius:999px;border:1px solid #E5D8C3;background:#FFFCF7;font-size:14px}.v116-f button[aria-pressed=true]{background:#1F5C46;color:#fff;border-color:#1F5C46}'
   + '.v116-v img{width:100%;height:auto;border-radius:12px;display:block;background:#EFE4D2}.v116-nav{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}'
   + 'body.dark .v116-f button{background:#22352f;border-color:var(--line);color:var(--text)}';
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();
const V116_TYPES = [["all", "全部"], ["place", "景點"], ["exp", "今日體驗"], ["resto", "餐廳"], ["other", "其他"]];
let v116 = { q: "", date: "", city: "", type: "all", sel: null, del: null };
function v116Info(x) {
  const site = String(x.site || ""), day = DATA.itinerary.find(d => d.date === x.date), idx = day ? DATA.itinerary.indexOf(day) : -1;
  let type = "other", place = "", link = null;
  if (/^exp:/.test(site)) { type = "exp"; const k = site.slice(4), m = /^x:(d\d+):/.exec(k); const D = m && typeof V111 !== "undefined" ? V111[m[1]] : null; const e = D && D.x.find(y => "x:" + m[1] + ":" + slotHash(y[1]) === k); place = e ? e[1] : "今日體驗"; if (m) link = { day: m[1] }; }
  else if (/^resto:/.test(site)) { type = "resto"; const r = (STATE.restos || {})[site.slice(6)]; place = r ? r.name : "餐廳"; }
  else if (/^pla:/.test(site)) { type = "place"; const k = site.slice(4), a = DATA.attractions[k]; if (a) place = a.zh; else { DATA.itinerary.some(d => d.slots.some((s, i) => { if (slotKey(d, i) === k) { place = v81xSplit(s[1]).name; link = { day: d.id, i }; return true; } return false; })); } }
  else if (/^t\d+$/.test(site) && typeof SACRED_SITES !== "undefined") { type = "place"; const s = SACRED_SITES.find(y => y.id === site); place = s ? s.zh : ""; }
  if (!link && type === "place" && day) { day.slots.some((s, i) => { const c = typeof v112Ctx === "function" ? v112Ctx(day.id, i) : null; if (c && (("pla:" + c.id) === site || ("pla:" + c.k) === site || (c.s && c.s.id === site))) { link = { day: day.id, i }; return true; } return false; }); }
  const city = day ? (typeof v105CityName === "function" ? v105CityName(String(day.city || "").split("→")[0]) : day.city) : "";
  return { type, place, city, day, n: idx + 1, md: x.date ? (+x.date.slice(5, 7)) + "/" + (+x.date.slice(8, 10)) : "", link: link || (day ? { day: day.id } : null) };
}
function v116List() {
  const q = v116.q.trim().toLowerCase();
  return mediaCache.map(x => Object.assign({ x }, v116Info(x))).filter(o => (v116.type === "all" || o.type === v116.type) && (!v116.date || o.x.date === v116.date) && (!v116.city || o.city === v116.city)
    && (!q || [o.x.title, o.x.note, o.place, o.city, o.md, o.x.author, o.n > 0 ? "day " + o.n : ""].join(" ").toLowerCase().includes(q)))
    .sort((a, b) => String(b.x.date || "").localeCompare(String(a.x.date || "")) || String(b.x.created || "").localeCompare(String(a.x.created || "")));
}
function v116Viewer(L) {
  const i = L.findIndex(o => o.x.id === v116.sel); if (i < 0) { v116.sel = null; return ""; } const o = L[i], x = o.x;
  const dayBtn = o.link ? (o.link.i != null && typeof v112Open === "function" ? '<button class="ghost" data-v112pl="' + esc(o.link.day + "|" + o.link.i) + '">景點深度頁</button>' : '') + '<button class="ghost" data-v112day="' + esc(o.link.day) + '">打開那天行程</button>' : '';
  return '<section class="card v116-v" id="v116View" aria-label="照片"><div class="row" style="justify-content:space-between;align-items:center;margin:0 0 6px"><b>' + (i + 1) + ' / ' + L.length + '</b><button class="ghost" data-v116close="1">關閉</button></div>'
   + '<img src="' + esc(x.data) + '" alt="' + esc(x.title || o.place || "旅行照片") + '">'
   + '<h3 style="margin:8px 0 2px">' + esc(x.title || o.place || "未命名") + '</h3><p class="muted" style="margin:0;font-size:13.5px">' + esc([o.md, o.n > 0 ? "Day " + String(o.n).padStart(2, "0") : "", o.city, o.place && o.place !== x.title ? o.place : ""].filter(Boolean).join("・")) + '</p>'
   + (x.note ? '<p style="margin:4px 0;font-size:14px">' + esc(x.note) + '</p>' : '') + '<p class="muted" style="font-size:12px;margin:4px 0">作者：' + esc(x.author || "未填") + '｜授權：' + esc(x.license || "") + '</p>'
   + '<div class="v116-nav"><button class="ghost" data-v116step="-1"' + (i === 0 ? ' disabled' : '') + '>‹ 上一張</button><button class="ghost" data-v116step="1"' + (i === L.length - 1 ? ' disabled' : '') + '>下一張 ›</button></div>'
   + '<div class="row">' + dayBtn + (navigator.share ? '<button class="ghost" data-v116share="' + esc(x.id) + '">分享</button>' : '') + '<a class="ghost" style="display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:12px;border:1px solid #E5D8C3;text-decoration:none;color:inherit" href="' + esc(x.data) + '" download="' + esc((x.title || "india2027") + ".jpg") + '">存到手機</a>'
   + (v116.del === x.id ? '<button class="primary" data-v116del="' + esc(x.id) + '|yes">確定刪除這張</button><button class="ghost" data-v116del="cancel">取消</button>' : '<button class="ghost" data-v116del="' + esc(x.id) + '" style="color:#9a2d1b">刪除</button>') + '</div>'
   + '<p class="muted" style="font-size:12px;margin:6px 0 0">刪除照片不會進回收區，請先「存到手機」再刪。</p></section>';
}
function v116Page() {
  if (!mediaReady) { mediaLoad().then(() => { if (currentTab === "sub" && currentSub2 === "album") rerenderCurrent(); }).catch(() => {}); }
  const all = mediaCache.map(x => Object.assign({ x }, v116Info(x))), L = v116List();
  const dates = [...new Set(all.map(o => o.x.date).filter(Boolean))].sort(), cities = [...new Set(all.map(o => o.city).filter(Boolean))];
  const types = V116_TYPES.filter(t => t[0] === "all" || all.some(o => o.type === t[0]));
  const old = (STATE.albumNotes || []).length;
  return '<section class="card"><h2 style="margin:0 0 4px">旅行相簿</h2><p style="margin:2px 0">這台手機裡有 ' + all.length + ' 張旅行照片' + (all.length !== L.length ? '，符合條件 ' + L.length + ' 張' : '') + '。</p>'
   + '<p class="muted" style="font-size:12.5px;margin:2px 0">照片只存在這台手機，不會上傳，也不會同步到另一支手機。換手機前請先把照片存到手機相簿。' + (mediaMemOnly ? '<b>這個瀏覽器無法長期保存圖片，重新整理後會消失。</b>' : '') + '</p>'
   + (all.length ? '<input id="v116Q" type="search" value="' + esc(v116.q) + '" placeholder="搜尋：景點、餐廳、城市、3/2、備註" aria-label="搜尋照片" style="width:100%;font-size:16px;margin-top:6px">'
     + '<div class="v116-f" role="group" aria-label="照片類型">' + types.map(t => '<button type="button" data-v116type="' + t[0] + '" aria-pressed="' + (v116.type === t[0]) + '">' + t[1] + '</button>').join("") + '</div>'
     + '<div class="grid cols2"><label style="font-size:13px">日期<select id="v116Date" style="width:100%;font-size:16px"><option value="">全部日期</option>' + dates.map(d => { const o = all.find(y => y.x.date === d); return '<option value="' + esc(d) + '"' + (v116.date === d ? ' selected' : '') + '>' + esc(o.md + (o.n > 0 ? "（Day " + o.n + "）" : "")) + '</option>'; }).join("") + '</select></label>'
     + '<label style="font-size:13px">城市<select id="v116City" style="width:100%;font-size:16px"><option value="">全部城市</option>' + cities.map(c => '<option' + (v116.city === c ? ' selected' : '') + '>' + esc(c) + '</option>').join("") + '</select></label></div>'
     + ((v116.q || v116.date || v116.city || v116.type !== "all") ? '<button class="ghost" data-v116clear="1" style="margin-top:6px">清除條件</button>' : '') : '<p class="muted" style="margin:6px 0 0">還沒有照片。在景點深度頁、今日體驗、現場參觀或餐廳收藏按「拍照」，照片就會出現在這裡。</p>')
   + '<div class="row" style="margin-top:8px"><button class="ghost" data-go="sub" data-sub="media">匯入有授權的照片</button></div></section>'
   + (v116.sel ? v116Viewer(L) : '')
   + (L.length ? '<div class="v116-g" id="v116Grid">' + L.map(o => '<button type="button" data-v116ph="' + esc(o.x.id) + '" aria-label="' + esc((o.md ? o.md + " " : "") + (o.x.title || o.place || "照片")) + '"><img src="' + esc(o.x.data) + '" alt="" loading="lazy"><span>' + esc(o.md + " " + (o.place || o.x.title || "")) + '</span></button>').join("") + '</div>' : (all.length ? '<p class="muted">沒有符合條件的照片。</p>' : ''))
   + (old ? '<details class="card"><summary>文字相簿紀錄（舊版，' + old + ' 則）</summary>' + subAlbum().replace(/^[\s\S]*?(<div class="card"><strong>)/, "$1") + '</details>' : '');
}
(function () { const fRS = renderSub; renderSub = function (key) { if (key === "album") { currentSub2 = key; return backBar() + safe(() => v116Page(), "旅行相簿"); } return fRS(key); }; })();
/* 每日頁「照片與日誌」：直接打開這一天的照片 */
(function () { if (typeof v111Album !== "function") return; const f = v111Album; v111Album = function (d) { return f(d).replace('<button type="button" data-go="sub" data-sub="media">看照片</button>', '<button type="button" data-v116date="' + esc(d.date) + '">看這天的照片</button>'); }; })();

/* ---- 事件 ---- */
let v116Tm = null;
function v116Re(keepFocus) { const y = window.scrollY; rerenderCurrent(); if (keepFocus) { const n = document.getElementById(keepFocus); if (n) { n.focus(); try { const l = n.value.length; n.setSelectionRange(l, l); } catch (e) {} } } else window.scrollTo(0, y); }
document.addEventListener("click", function (ev) {
  const t = ev.target.closest && ev.target.closest("[data-v116ph],[data-v116type],[data-v116close],[data-v116step],[data-v116del],[data-v116share],[data-v116clear],[data-v116date]"); if (!t) return; ev.preventDefault();
  safe(() => {
    if (t.dataset.v116date) { v116 = { q: "", date: t.dataset.v116date, city: "", type: "all", sel: null, del: null }; setTab("sub", { sub: "album" }); window.scrollTo(0, 0); return; }
    if (t.dataset.v116ph) { v116.sel = t.dataset.v116ph; v116.del = null; rerenderCurrent(); const v = document.getElementById("v116View"); if (v && v.scrollIntoView) v.scrollIntoView({ block: "start" }); return; }
    if (t.dataset.v116type) { v116.type = t.dataset.v116type; v116.sel = null; v116Re(); return; }
    if (t.dataset.v116clear) { v116 = { q: "", date: "", city: "", type: "all", sel: null, del: null }; v116Re(); return; }
    if (t.dataset.v116close) { v116.sel = null; v116.del = null; v116Re(); return; }
    if (t.dataset.v116step) { const L = v116List(), i = L.findIndex(o => o.x.id === v116.sel), j = i + Number(t.dataset.v116step); if (L[j]) { v116.sel = L[j].x.id; v116.del = null; v116Re(); } return; }
    if (t.dataset.v116del) { const [id, yes] = t.dataset.v116del.split("|"); if (id === "cancel") { v116.del = null; v116Re(); return; }
      if (yes !== "yes") { v116.del = id; v116Re(); return; }
      const L = v116List(), i = L.findIndex(o => o.x.id === id), nx = L[i + 1] || L[i - 1]; mediaRemove(id).then(() => { v116.sel = nx ? nx.x.id : null; v116.del = null; toast("已刪除這張照片"); rerenderCurrent(); }).catch(() => toast("刪除失敗，照片還在")); return; }
    if (t.dataset.v116share) { const x = mediaCache.find(y => y.id === t.dataset.v116share); if (!x) return;
      fetch(x.data).then(r => r.blob()).then(b => { const file = new File([b], (x.title || "india2027") + ".jpg", { type: b.type || "image/jpeg" });
        const data = navigator.canShare && navigator.canShare({ files: [file] }) ? { files: [file], title: x.title || "INDIA 2027" } : { title: x.title || "INDIA 2027", text: x.title || "" }; return navigator.share(data); }).catch(() => {}); return; }
  }, "旅行相簿");
});
document.addEventListener("input", function (ev) { const t = ev.target; if (!t || t.id !== "v116Q") return; v116.q = t.value; v116.sel = null; clearTimeout(v116Tm); v116Tm = setTimeout(() => v116Re("v116Q"), 250); });
document.addEventListener("change", function (ev) { const t = ev.target; if (!t) return; if (t.id === "v116Date") { v116.date = t.value; v116.sel = null; v116Re(); } if (t.id === "v116City") { v116.city = t.value; v116.sel = null; v116Re(); } });
