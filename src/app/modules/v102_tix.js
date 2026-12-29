/* V10.2 今日票券：全螢幕顯示、放大 QR Code、離線查看
   ・新頁面「今日票券」：當天的航班與火車（含你們填的訂位代號）、當天的電子票與文件、景點門票、常用證件
   ・全螢幕看票：白底、可兩指放大；支援的手機會保持螢幕亮著（Wake Lock）
   ・放大 QR Code：在圖片裡找出 QR Code，裁切後放大到整個螢幕（jsQR，存在手機裡，沒網路也能用）
   ・文件中心原本的檢視畫面也多一個「放大 QR」
   ・首頁快捷「電子票券」改開今日票券
   文件只存在各自的手機（IndexedDB），不上傳；PDF 檔請截圖存成圖片，才能用放大 QR。 */
let v102Date = null, v102Lock = null, v102Url = null, v102Doc = null;

function v102Days() { return (DATA.itinerary || []).map(d => d.date); }
function v102Pick() { if (v102Date) return v102Date; const D = v102Days(), t = todayIndia(); if (D.indexOf(t) > -1) return t; return t < D[0] ? D[0] : D[D.length - 1]; }
function v102Day(date) { return (DATA.itinerary || []).find(d => d.date === date) || DATA.itinerary[0]; }
function v102Pnr(no) { const t = (STATE.prepTasks || []).find(x => x && x.info && x.info.flightNo && String(x.info.flightNo).replace(/\s/g, "") === String(no).replace(/\s/g, "")); return t && t.info.code ? String(t.info.code) : ""; }
function v102Flights(date) { const md = u85Md(date); return FLIGHTS_V72.filter(f => f.date ? f.date === date : new RegExp("^\\d{4}/" + md + "\\s").test(f.dateLabel || "")); }
function v102Wd(date) { return "日一二三四五六".charAt(new Date(date + "T00:00:00").getDay()); }
function v102IdCats() { return ["護照", "印度電子簽證", "入境文件", "旅遊保險"]; }
function v102Thumb(x) { return v80IsImg(x) && x.blob ? '<img src="' + v80Url(x.blob) + '" alt="">' : '<span class="v102-pdf">' + (/pdf/i.test(x.type || x.name || "") ? "PDF" : "檔案") + '</span>'; }
function v102DocCard(x) {
  const img = v80IsImg(x);
  return '<div class="v102-doc"><button class="v102-th" data-v102open="' + esc(x.id) + '" aria-label="全螢幕顯示：' + esc(x.title || x.name || "") + '">' + v102Thumb(x) + '</button>'
    + '<div class="v102-dm"><b>' + esc(x.title || x.name || "未命名") + '</b><small>' + esc(x.cat || "") + (x.who ? "・" + esc({ jun: "均大", zi: "姿大", both: "兩人" }[x.who] || "") : "") + '</small>'
    + '<div class="row"><button class="primary" data-v102open="' + esc(x.id) + '">全螢幕</button>' + (img ? '<button class="ghost" data-v102open="' + esc(x.id) + '" data-v102qr="1">放大 QR</button>' : '<span class="v102-tip">PDF 請截圖存成圖片，才能放大 QR</span>') + '</div></div></div>';
}
function v102Page() {
  const date = v102Pick(), d = v102Day(date), D = v102Days(), i = D.indexOf(date);
  const ready = typeof docsReady !== "undefined" && docsReady;
  if (!ready && typeof docsEnsure === "function") docsEnsure(() => { if (currentTab === "sub" && currentSub2 === "todaytix") rerenderCurrent(); });
  const docs = ready ? u85Docs(d) : [], ids = ready ? docsCache.filter(x => v102IdCats().indexOf(x.cat) > -1) : [];
  const fl = v102Flights(date), tr = d.slots.filter(s => /Vande|列車|Express/.test(s[1])), T = u85Tix(d);
  const sec = (t, body, extra) => '<div class="card v102-sec"' + (extra || "") + '><h3>' + t + '</h3>' + body + '</div>';
  let h = '<h2>今日票券</h2>'
    + '<div class="v102-dnav"><button class="ghost" data-v102d="-1" aria-label="前一天"' + (i <= 0 ? " disabled" : "") + '>‹</button><div><b>' + u85Md(date) + '（' + v102Wd(date) + '）・Day ' + String(i + 1).padStart(2, "0") + '</b><small>' + esc(d.city || "") + '</small></div><button class="ghost" data-v102d="1" aria-label="後一天"' + (i >= D.length - 1 ? " disabled" : "") + '>›</button></div>'
    + (date !== todayIndia() && D.indexOf(todayIndia()) > -1 ? '<div class="row"><button class="ghost" data-v102d="0">回到今天</button></div>' : '')
    + '<p class="v102-off">票券存在這支手機裡：先用網路開過一次網站，之後沒有網路也能打開。掃描時把螢幕亮度調到最亮。</p>';
  /* 航班與火車 */
  const fx = fl.map(f => { const pnr = v102Pnr(f.no);
    return '<div class="v102-fl"><div class="v102-fn"><b>' + esc(f.no) + '</b><small>' + esc(f.airline || "") + '</small></div><div class="v102-ft"><span><b>' + esc(f.dep.code) + '</b>' + esc(f.dep.time) + (f.dep.term && f.dep.term !== "—" ? '<i>' + esc(f.dep.term === "單一" ? "單一航廈" : f.dep.term) + '</i>' : '') + '</span><span class="ar">→</span><span><b>' + esc(f.arr.code) + '</b>' + esc(f.arr.time) + (f.arr.term && f.arr.term !== "—" ? '<i>' + esc(f.arr.term === "單一" ? "單一航廈" : f.arr.term) + '</i>' : '') + '</span></div>'
      + '<p class="v102-pnr">訂位代號：' + (pnr ? '<b class="v102-code">' + esc(pnr) + '</b>' : '<span class="pending">待填寫</span>（在行前準備的航班任務填入後會出現在這裡）') + '</p></div>'; }).join("")
    + tr.map(s => { const sp = v81xSplit(s[1]); return '<div class="v102-fl"><div class="v102-fn"><b>' + esc(sp.name) + '</b><small>' + esc(s[0]) + '</small></div>' + (sp.note ? '<p class="v102-pnr">' + esc(sp.note) + '</p>' : '') + '</div>'; }).join("");
  if (fx) h += sec("今天的航班與火車", fx + '<div class="row"><button class="ghost" data-go="sub" data-sub="transport">機票及火車</button><button class="ghost" data-go="sub" data-sub="pcenter">填訂位代號</button></div>');
  /* 電子票與文件 */
  h += sec("電子票與文件（" + (ready ? docs.length : "…") + "）", !ready ? '<p class="muted">讀取中…</p>' : docs.length ? docs.map(v102DocCard).join("")
    : '<p class="muted">這天還沒有存入電子票或文件。在文件中心上傳時把日期選成這一天，就會出現在這裡。每支手機只看得到自己存的文件。</p>', ' id="v102Docs"')
    + '<div class="row v102-up"><button class="ghost" data-go="sub" data-sub="documents">文件中心（上傳電子票）</button></div>';
  /* 景點門票 */
  if (T.length) h += sec("景點門票", T.map(x => '<div class="u85-it"><b>' + esc(x.t.name) + '</b><p class="s">狀態：' + esc(u85TkSt(x.i)) + (x.t.note ? '・' + esc(x.t.note) : '') + '</p></div>').join("") + '<div class="row"><button class="ghost" data-go="sub" data-sub="tickets">門票詳情</button></div>');
  /* 常用證件 */
  h += '<details class="card v102-sec v102-ids"' + (fl.length ? ' open' : '') + '><summary><b>常用證件（' + (ready ? ids.length : "…") + '）</b><small>護照、電子簽證、入境文件、保險</small></summary>'
    + (ids.length ? ids.map(v102DocCard).join("") : '<p class="muted">還沒有存入證件。可以在文件中心上傳護照與電子簽證的照片（只存在這支手機）。</p>') + '</details>';
  return '<div class="v102">' + h + '</div>';
}

/* ---------- 全螢幕看票、放大 QR ---------- */
function v102Close() {
  const v = document.getElementById("v102V"); if (!v) return;
  try { if (v102Url) URL.revokeObjectURL(v102Url); } catch (e) {} v102Url = null; v102Doc = null;
  try { if (v102Lock) v102Lock.release(); } catch (e) {} v102Lock = null;
  v.remove(); document.body.style.overflow = "";
}
function v102Open(id, qr) {
  const x = (typeof docsCache !== "undefined" ? docsCache : []).find(d => d.id === id);
  if (!x || !x.blob) { showError("找不到這份文件。"); return; }
  if (!v80IsImg(x)) { v80OpenDoc(id); return; }
  v102Close(); v102Doc = x; v102Url = URL.createObjectURL(x.blob);
  document.body.insertAdjacentHTML("beforeend", '<div id="v102V" role="dialog" aria-modal="true" aria-label="' + esc(x.title || "電子票") + '"><div class="bar"><b>' + esc(x.title || x.name || "電子票") + '</b>'
    + '<button type="button" data-v102v="qr">放大 QR</button><button type="button" data-v102v="full" hidden>整張票</button><button type="button" class="primary" data-v102v="close">關閉</button></div>'
    + '<div class="body" id="v102Body"><img id="v102Img" src="' + v102Url + '" alt="' + esc(x.title || "電子票") + '"></div>'
    + '<p class="hint" id="v102Hint">兩指可以放大。掃描時把螢幕亮度調到最亮。</p></div>');
  document.body.style.overflow = "hidden";
  try { if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request("screen").then(l => { v102Lock = l; }).catch(() => {}); } catch (e) {}
  const b = document.querySelector('#v102V [data-v102v="close"]'); if (b) b.focus();
  if (qr) v102Qr();
}
function v102LoadQr() {
  if (typeof jsQR === "function") return Promise.resolve(jsQR);
  return new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/vendor/jsQR-1.4.0.js"; s.onload = () => typeof jsQR === "function" ? ok(jsQR) : no(new Error("jsQR")); s.onerror = () => no(new Error("load")); document.head.appendChild(s); });
}
function v102Find(img, lib) {
  for (const max of [1600, 900, 2400]) {
    const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * sc)), h = Math.max(1, Math.round(img.naturalHeight * sc));
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
    const r = lib(g.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: "attemptBoth" });
    if (r && r.location) { const L = r.location, P = [L.topLeftCorner, L.topRightCorner, L.bottomLeftCorner, L.bottomRightCorner];
      return { x0: Math.min(...P.map(p => p.x)) / sc, y0: Math.min(...P.map(p => p.y)) / sc, x1: Math.max(...P.map(p => p.x)) / sc, y1: Math.max(...P.map(p => p.y)) / sc }; }
  }
  return null;
}
function v102Qr() {
  const img = document.getElementById("v102Img"), hint = document.getElementById("v102Hint"); if (!img) return;
  if (hint) hint.textContent = "正在找 QR Code…";
  const go = () => v102LoadQr().then(lib => {
    const B = v102Find(img, lib);
    if (!B) { if (hint) hint.textContent = "這張圖裡找不到 QR Code。可以用兩指放大，或換一張比較清楚的截圖。"; return; }
    const m = Math.max(B.x1 - B.x0, B.y1 - B.y0) * 0.12, x = Math.max(0, B.x0 - m), y = Math.max(0, B.y0 - m);
    const w = Math.min(img.naturalWidth - x, B.x1 - B.x0 + 2 * m), h = Math.min(img.naturalHeight - y, B.y1 - B.y0 + 2 * m), s = Math.max(1, Math.ceil(1000 / Math.max(w, h)));
    const c = document.createElement("canvas"); c.id = "v102Qr"; c.width = Math.round(w * s); c.height = Math.round(h * s);
    const g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, x, y, w, h, 0, 0, c.width, c.height);
    c.setAttribute("role", "img"); c.setAttribute("aria-label", "放大的 QR Code");
    const body = document.getElementById("v102Body"); if (!body) return; img.hidden = true; const old = document.getElementById("v102Qr"); if (old) old.remove(); body.appendChild(c);
    const q = document.querySelector('#v102V [data-v102v="qr"]'), f = document.querySelector('#v102V [data-v102v="full"]'); if (q) q.hidden = true; if (f) f.hidden = false;
    if (hint) hint.textContent = "已放大 QR Code。掃描時把螢幕亮度調到最亮。";
  }).catch(() => { if (hint) hint.textContent = "放大 QR 的工具還沒存到這支手機（第一次使用要有網路）。可以先用兩指放大。"; });
  if (img.complete && img.naturalWidth) go(); else img.addEventListener("load", go, { once: true });
}
function v102Full() {
  const img = document.getElementById("v102Img"), c = document.getElementById("v102Qr"); if (c) c.remove(); if (img) img.hidden = false;
  const q = document.querySelector('#v102V [data-v102v="qr"]'), f = document.querySelector('#v102V [data-v102v="full"]'); if (q) q.hidden = false; if (f) f.hidden = true;
  const hint = document.getElementById("v102Hint"); if (hint) hint.textContent = "兩指可以放大。掃描時把螢幕亮度調到最亮。";
}

/* ---------- 頁面登記與事件 ---------- */
SUBS.push(["todaytix", "今日票券"]);
(function () {
  const fRS = renderSub;
  renderSub = function (key) { if (key === "todaytix") { currentSub2 = key; return safe(() => v102Page(), "今日票券"); } return fRS(key); };
})();
document.addEventListener("click", function (ev) {
  const t = ev.target.closest && ev.target.closest("[data-v102d],[data-v102open],[data-v102v],[data-v102qrdoc]"); if (!t) return;
  if (t.dataset.v102d !== undefined) { const D = v102Days(), n = +t.dataset.v102d; if (n === 0) v102Date = null; else { const i = D.indexOf(v102Pick()) + n; if (i >= 0 && i < D.length) v102Date = D[i]; } rerenderCurrent(); window.scrollTo(0, 0); return; }
  if (t.dataset.v102open !== undefined) { const go = () => v102Open(t.dataset.v102open, t.dataset.v102qr === "1"); if (docsReady) go(); else docsLoad().then(go); return; }
  if (t.dataset.v102qrdoc !== undefined) { const id = t.dataset.v102qrdoc; v80CloseDoc(); v102Open(id, true); return; }
  const a = t.dataset.v102v; if (a === "close") v102Close(); else if (a === "qr") v102Qr(); else if (a === "full") v102Full();
});
document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && document.getElementById("v102V")) v102Close(); });
(function () { const fS = setTab; setTab = function (t, o) { v102Close(); return fS(t, o); }; })();

/* 文件中心原本的檢視畫面：圖片多一個「放大 QR」 */
(function () {
  const fO = v80OpenDoc;
  v80OpenDoc = function (id) {
    const r = fO(id); const x = (docsCache || []).find(d => d.id === id), v = document.getElementById("v80Viewer");
    if (x && v && v80IsImg(x)) { const s = v.querySelector('[data-v80view="save"]'); if (s) s.insertAdjacentHTML("beforebegin", '<button data-v102qrdoc="' + esc(id) + '">放大 QR</button>'); }
    return r;
  };
})();

/* 首頁快捷「電子票券」→ 今日票券 */
if (typeof V98_T !== "undefined" && V98_T.tickets) { V98_T.tickets[2] = 'data-go="sub" data-sub="todaytix"'; V98_T.tickets[3] = "今天的電子票，可以放大 QR Code"; }
(function () {
  if (typeof v98Cap !== "function") return; const fC = v98Cap;
  v98Cap = function (k) { if (k === "tickets") { try { if (typeof docsReady !== "undefined" && docsReady) { const n = u85Docs(v102Day(v102Pick())).length; if (n) return "今天 " + n + " 份"; } } catch (e) {} return "離線也能看"; } return fC(k); };
})();

/* 今日探險的「票券」面板：航班改用完整航班清單（含國內線），最上面加今日票券的入口 */
function u85SheetTix(d) {
  const T = u85Tix(d), Ds = u85Docs(d), nos = v102Flights(d.date).map(f => f.no);
  const fix = d.slots.filter(s => nos.some(n => String(s[1]).indexOf(n) > -1) || /Vande|火車/.test(s[1]));
  return '<div class="row"><button class="primary" data-go="sub" data-sub="todaytix" style="width:100%">打開今日票券（全螢幕、放大 QR）</button></div>'
    + (fix.length ? '<div class="u85-it"><b>今天的固定交通</b>' + fix.map(s => '<p class="s">' + esc(s[0]) + '　' + esc(v81xSplit(s[1]).name) + '</p>').join("") + '<div class="row"><button class="ghost" data-go="sub" data-sub="booking">航班與預訂資訊</button></div></div>' : '')
    + (T.length ? T.map(x => '<div class="u85-it"><b>' + esc(x.t.name) + '</b><p class="s">狀態：' + esc(u85TkSt(x.i)) + (x.t.note ? '・' + esc(x.t.note) : '') + '</p></div>').join("") : '<div class="u85-it"><b>門票</b><p class="s">這天沒有記錄需要先買的門票。</p></div>')
    + '<div class="u85-it"><b>今日文件與電子票（' + Ds.length + '）</b>' + (Ds.length ? Ds.map(x => '<div class="row"><button class="ghost" data-v80doc="view|' + esc(x.id) + '">' + esc(x.cat + "｜" + (x.title || x.name || "")) + '</button></div>').join("") : '<p class="s">還沒有存入這天的電子票或文件。可以在文件中心上傳，日期選這一天就會出現在這裡。</p>')
    + '<div class="row"><button class="ghost" data-go="sub" data-sub="tickets">門票詳情</button><button class="ghost" data-go="sub" data-sub="documents">文件中心</button></div></div>';
}
/* 面板裡的今日票券按鈕：先關面板 */
document.addEventListener("click", function (ev) { const p = ev.target.closest && ev.target.closest('#u85Sheet [data-sub="todaytix"]'); if (p && typeof u85SheetClose === "function") setTimeout(u85SheetClose, 0); });

document.head.insertAdjacentHTML("beforeend", '<style id="v102Css">'
  + '.v102-dnav{display:flex;align-items:center;gap:8px;margin:4px 0 8px}.v102-dnav>div{flex:1;text-align:center;display:grid}.v102-dnav b{font-size:18px}.v102-dnav small{color:var(--ds-ink2);font-size:13px}'
  + '.v102-dnav button{min-width:48px;min-height:48px;font-size:22px;padding:0}.v102-dnav button[disabled]{opacity:.35}'
  + '.v102-off{font-size:13px;line-height:1.7;color:var(--ds-ink2);background:var(--ds-tint);border-radius:12px;padding:8px 12px;margin:0 0 10px}'
  + '.v102-fl{border:1px solid var(--ds-line);border-radius:14px;padding:10px 12px;margin:8px 0}.v102-fn{display:flex;align-items:baseline;gap:8px}.v102-fn b{font-size:20px}.v102-fn small{color:var(--ds-ink2)}'
  + '.v102-ft{display:flex;align-items:center;gap:10px;margin-top:6px}.v102-ft span{display:grid;font-size:15px}.v102-ft span b{font-size:22px;letter-spacing:.02em}.v102-ft i{font-style:normal;font-size:12px;color:var(--ds-ink2)}.v102-ft .ar{font-size:20px;color:var(--ds-ink2)}'
  + '.v102-pnr{margin:8px 0 0;font-size:14px}.v102-code{font-size:20px;letter-spacing:.08em;font-family:ui-monospace,Menlo,monospace}'
  + '.v102-doc{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-top:1px solid var(--ds-line)}.v102-doc:first-of-type{border-top:0}'
  + '.v102-th{flex:0 0 84px;width:84px;height:84px;padding:0;border-radius:12px;overflow:hidden;border:1px solid var(--ds-line);background:#fff;display:flex;align-items:center;justify-content:center}.v102-th img{width:100%;height:100%;object-fit:cover}'
  + '.v102-pdf{font-weight:800;color:#B23A2B}.v102-dm{flex:1;min-width:0;display:grid;gap:2px}.v102-dm b{font-size:16px;word-break:break-word}.v102-dm small{color:var(--ds-ink2)}.v102-dm .row{margin-top:6px;flex-wrap:wrap;gap:8px}.v102-dm .row button{min-height:44px}'
  + '.v102-tip{font-size:12px;color:var(--ds-ink2);align-self:center}'
  + '.v102-ids>summary{cursor:pointer;min-height:48px;display:flex;flex-direction:column;justify-content:center;list-style:none}.v102-ids>summary::-webkit-details-marker{display:none}.v102-ids>summary small{color:var(--ds-ink2);font-size:13px}'
  + '#v102V{position:fixed;inset:0;z-index:1300;background:#fff;color:#111;display:flex;flex-direction:column}'
  + '#v102V .bar{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 8px) 10px 8px;border-bottom:1px solid #ddd;background:#fff}'
  + '#v102V .bar b{flex:1;min-width:0;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#v102V .bar button{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid #bbb;background:#fff;color:#111;font-size:15px}#v102V .bar .primary{background:#1F5C46;color:#fff;border-color:#1F5C46}'
  + '#v102V .body{flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;padding:12px;background:#fff;touch-action:pinch-zoom pan-x pan-y}'
  + '#v102V .body img{max-width:100%;max-height:100%;object-fit:contain}#v102V canvas{width:min(92vw,78vh);height:auto;image-rendering:pixelated;background:#fff}'
  + '#v102V .hint{margin:0;padding:8px 14px calc(env(safe-area-inset-bottom) + 10px);font-size:13px;color:#444;text-align:center;background:#fff}'
  + '</style>');
