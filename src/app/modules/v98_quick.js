/* ===== V9.8｜首頁封面下方的四格快捷：旅行高頻操作，依旅行階段自動切換，也可以各自自訂
   出發前：待辦事項｜預訂管理｜快速記帳｜旅行預習
   北印度探險：下一站導航｜電子票券｜快速記帳｜旅行翻譯
   果阿靈魂假期：今日能量｜靈魂之書｜旅行相簿｜生命日誌
   旅行結束後：旅行相簿｜最終分帳｜智慧收藏｜生命紀念冊
   - 每一格都打開「已經存在」的頁面，不另建重複頁面。
   - 自訂的四格存在 STATE.quickV98[jun|zi]（會同步；均大、姿大各自一份，互不影響）。
   - 緊急求助改成全站固定的 SOS 按鈕（標題列）；拍照留在旅行工具箱，並加到今日探險（景點現場）的快速功能列。 */
const V98_IC = {
  todo: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5h6v2.5H9z"/><path d="M8.5 12l2 2 4-4.5"/><path d="M8.5 17.5h7"/>',
  booking: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/>',
  expense: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v4"/><rect x="4" y="7.5" width="16" height="12" rx="2.5"/><path d="M16 13.5h2"/><path d="M9 11v5M6.5 13.5h5"/>',
  preview: '<path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5V19"/><path d="M17.5 2.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>',
  nextnav: '<path d="M20 4L4 11l6.5 2.5L13 20z"/><path d="M10.5 13.5L20 4"/>',
  tickets: '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z"/><path d="M14.5 6v12" stroke-dasharray="1.6 1.8"/><path d="M7.5 10h4M7.5 14h3"/>',
  phrase: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h8A1.5 1.5 0 0 1 15 5.5v5a1.5 1.5 0 0 1-1.5 1.5H9l-3 2.5V12h-.5A1.5 1.5 0 0 1 4 10.5z"/><path d="M15 8.5h3.5A1.5 1.5 0 0 1 20 10v5a1.5 1.5 0 0 1-1.5 1.5H18V19l-3-2.5h-3.5A1.5 1.5 0 0 1 10 15v-.5"/><path d="M7 7.5h5M9.5 6v1.5"/>',
  energy: '<circle cx="12" cy="12" r="3.5"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  soulbook: '<path d="M6 3.5h11.5A1.5 1.5 0 0 1 19 5v15H7a2 2 0 0 1-2-2V4.5A1 1 0 0 1 6 3.5z"/><path d="M5 18a2 2 0 0 1 2-2h12"/><path d="M9 10c1-1.6 2.5-1.6 3 0 .5 1.6 2 1.6 3 0-1-1.6-2.5-1.6-3 0-.5 1.6-2 1.6-3 0z"/>',
  album: '<rect x="3.5" y="6.5" width="14" height="13" rx="2"/><path d="M7 4h11.5A2 2 0 0 1 20.5 6v10"/><circle cx="8.5" cy="11" r="1.5"/><path d="M3.5 17l4-3.5 3 2.5 2.5-2 4.5 4"/>',
  journal: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H16v18H6.5A1.5 1.5 0 0 1 5 19.5z"/><path d="M8.5 7.5h4M8.5 11h4"/><path d="M19.5 6.5l-4 10.5-1.5 1 .2-1.8 4-10.4a.8.8 0 0 1 1.3.7z"/>',
  settle: '<path d="M12 4v16M7 20h10"/><path d="M5 7h14"/><path d="M5 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/><path d="M19 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
  fav: '<path d="M7 3.5h10A1.5 1.5 0 0 1 18.5 5v16L12 17l-6.5 4V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M12 7.5l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"/>',
  memorial: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8.5 3.5v6l2-1.3 2 1.3v-6"/><path d="M12 17.5c-2.2-1.4-3.5-2.6-3.5-4a1.8 1.8 0 0 1 3.5-.6 1.8 1.8 0 0 1 3.5.6c0 1.4-1.3 2.6-3.5 4z"/>',
  photo: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.5l1.5-2h5l1.5 2h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/>',
  itin: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h3M8 17h6"/>',
  map: '<path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.5"/>',
  weather: '<path d="M7.5 18.5h9a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 7.2 12 3.3 3.3 0 0 0 7.5 18.5z"/><path d="M15 4.5v1.5M19.5 6.5l-1 1M21 11h-1.5"/>',
  fx: '<path d="M5 9h12l-3-3"/><path d="M19 15H7l3 3"/>',
  contacts: '<path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 6a2 2 0 0 1 2-2z"/>',
  check: '<path d="M12 3l7 3v5.5c0 4.3-3 7.7-7 9.5-4-1.8-7-5.2-7-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  learn: '<path d="M3.5 9.5L12 5l8.5 4.5"/><path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7"/><path d="M3.5 19.5h17"/>'
};
/* key: [名稱, 顏色, 觸發方式（沿用既有頁面）, 說明] */
const V98_T = {
  todo: ["待辦事項", "#1F7A5A", 'data-go="sub" data-sub="pcenter"', "行前準備中心的待辦"],
  booking: ["預訂管理", "#2F6FB5", 'data-go="sub" data-sub="booking"', "飯店、交通、門票、導遊"],
  expense: ["快速記帳", "#C27A0E", 'data-v81quick="expense"', "直接打開記一筆"],
  preview: ["旅行預習", "#7A4FB5", 'data-v74go="today"', "今日重點學習"],
  nextnav: ["下一站導航", "#0E7C86", 'data-v98q="nextnav"', "下一個景點的 Google 地圖導航"],
  tickets: ["電子票券", "#D9622B", 'data-v98q="tickets"', "手機裡的票券與文件"],
  phrase: ["旅行翻譯", "#2F6FB5", 'data-go="sub" data-sub="phrase"', "常用句，可放大給對方看"],
  energy: ["今日能量", "#B08900", 'data-v80go="flow:today"', "今天的流日能量"],
  soulbook: ["靈魂之書", "#7A4FB5", 'data-v98q="soulbook"', "自己的靈魂使用說明書"],
  album: ["旅行相簿", "#C2416B", 'data-go="sub" data-sub="album"', "照片與回憶"],
  journal: ["生命日誌", "#1F7A5A", 'data-go="sub" data-sub="journal"', "每天的日誌"],
  settle: ["最終分帳", "#C27A0E", 'data-v98q="settle"', "雙人分帳結算"],
  fav: ["智慧收藏", "#7A4FB5", 'data-v74go="v81:fav"', "收藏的知識與文章"],
  memorial: ["生命紀念冊", "#C2416B", 'data-go="sub" data-sub="memorial"', "旅行生命紀念冊"],
  photo: ["拍照", "#C2416B", 'data-v81quick="photo"', "打開相機"],
  itin: ["今天行程", "#1F7A5A", 'data-v80go="itin"', "今天的行程"],
  map: ["地圖", "#0E7C86", 'data-go="map"', "景點地圖"],
  weather: ["天氣", "#2F6FB5", 'data-go="sub" data-sub="weather"', "天氣與空氣品質"],
  fx: ["匯率", "#C27A0E", 'data-v81quick="fx"', "匯率換算"],
  contacts: ["聯絡人", "#0E7C86", 'data-go="sub" data-sub="contacts"', "司機與導遊"],
  check: ["行程檢查", "#B08900", 'data-go="sub" data-sub="itincheck"', "開放日、節日與待填資料"],
  learn: ["學習館", "#7A4FB5", 'data-go="sub" data-sub="learn"', "神聖智慧圖書館"]
};
const V98_PHASE = { before: ["todo", "booking", "expense", "preview"], during: ["nextnav", "tickets", "expense", "phrase"], goa: ["energy", "soulbook", "album", "journal"], after: ["album", "settle", "fav", "memorial"] };
const V98_PH = { before: "出發前", during: "北印度探險", goa: "果阿靈魂假期", after: "旅行結束後" };
const V98_NAME = { jun: "均大", zi: "姿大" };
let v98Edit = false;

function v98Who() { try { const p = window.JZ_CLOUD && JZ_CLOUD.profile && JZ_CLOUD.profile.person; if (p === "jun" || p === "zi") return p; } catch (e) {} const w = STATE.whoV81; return w === "jun" || w === "zi" ? w : ""; }
function v98Pref() { const w = v98Who(); let o = null;
  if (w) o = (STATE.quickV98 || {})[w]; else { try { o = JSON.parse(localStorage.getItem("jz-quick-v98") || "null"); } catch (e) {} }
  if (!o || !Array.isArray(o.keys)) return { mode: "auto", keys: null };
  const keys = o.keys.filter(k => V98_T[k]).slice(0, 4); return { mode: o.mode === "custom" && keys.length === 4 ? "custom" : "auto", keys: keys.length === 4 ? keys : null }; }
function v98Keys(ph) { const p = v98Pref(); return p.mode === "custom" ? p.keys : V98_PHASE[ph] || V98_PHASE.before; }
function v98Next() { const today = todayIndia(), d = DATA.itinerary.find(x => x.date === today); if (!d) return null;
  const cn = v80CurNext(d, d.date); if (!cn || !cn.nxt) return { done: true };
  const k = v81xPlace(d, cn.nxt.text), a = k ? DATA.attractions[k] : null;
  return { name: v81xSplit(cn.nxt.text).name, time: p0TimeLabel(cn.nxt), url: a ? navUrl(a.mq || a.en) : null }; }
function v98Cap(k) {
  try {
    if (k === "todo") { const s = pStats(); const n = (s.total || 0) - (s.done || 0); return n > 0 ? n + " 件未完成" : "都完成了"; }
    if (k === "booking" && typeof v97Pending === "function") { const P = v97Pending(); const n = P.hotels.length + P.transport.length + P.tickets.length + P.tours.length + P.flights.length; return n ? n + " 項待填" : "都填好了"; }
    if (k === "nextnav") { const n = v98Next(); return !n ? "今天沒有行程" : n.done ? "今天行程已結束" : String(n.name).slice(0, 12); }
    if (k === "soulbook") { const w = v98Who(); return w ? V98_NAME[w] + "的書" : "兩人的書"; }
  } catch (e) {}
  return { expense: "記一筆", preview: "今日重點", tickets: "離線也能看", phrase: "放大給對方看", energy: "今天的流日", album: "照片與回憶", journal: "今晚寫一點", settle: "雙人結算", fav: "收藏的知識", memorial: "旅程紀念", photo: "打開相機", itin: "今天行程", map: "景點地圖", weather: "即時天氣", fx: "換算", contacts: "司機導遊", check: "開放日節日", learn: "圖書館" }[k] || "";
}
function v98Tile(k) { const t = V98_T[k]; if (!t) return "";
  return '<button type="button" class="v98-t" ' + t[2] + ' style="--c:' + t[1] + '" aria-label="' + esc(t[0] + "：" + t[3]) + '"><span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">' + V98_IC[k] + '</svg></span><b>' + esc(t[0]) + '</b><small>' + esc(v98Cap(k)) + '</small></button>'; }
function v98Editor() { const p = v98Pref(), w = v98Who(), cur = p.keys || V98_PHASE[u83Phase(u83Date())] || V98_PHASE.before;
  const opts = sel => Object.keys(V98_T).map(k => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + esc(V98_T[k][0]) + '</option>').join("");
  return '<div class="v98-ed" id="v98Ed"><p class="muted" style="margin:0 0 8px;font-size:13px;line-height:1.7">' + (w ? '這是<b>' + V98_NAME[w] + '</b>的四格，' + (w === "jun" ? "姿大" : "均大") + '不受影響（會同步到' + V98_NAME[w] + '的其他裝置）。' : '還不知道你是誰，設定只存在這台手機。') + '</p>'
    + '<div class="v98-rad" role="radiogroup" aria-label="四格的排法"><label><input type="radio" name="v98m" value="auto"' + (p.mode === "auto" ? " checked" : "") + '> 依旅行階段自動切換</label><label><input type="radio" name="v98m" value="custom"' + (p.mode === "custom" ? " checked" : "") + '> 用我自己排的四格</label></div>'
    + '<div class="v98-sl">' + [0, 1, 2, 3].map(i => '<label><span>第 ' + (i + 1) + ' 格</span><select data-v98slot="' + i + '">' + opts(cur[i]) + '</select></label>').join("") + '</div>'
    + '<div class="row" style="margin-top:8px"><button type="button" class="primary" data-v98act="save">儲存</button><button type="button" data-v98act="cancel">取消</button></div></div>'; }
function v92QuickBar() {
  const ph = u83Phase(u83Date()), p = v98Pref(), keys = v98Keys(ph), w = v98Who();
  const label = p.mode === "custom" ? (w ? V98_NAME[w] + "的四格" : "我的四格") : V98_PH[ph] + "・常用";
  return '<section class="v98-q" aria-label="快捷功能"><div class="v98-h"><span>' + esc(label) + '</span><button type="button" class="v98-cus" data-v98act="edit" aria-expanded="' + (v98Edit ? "true" : "false") + '">' + (v98Edit ? "收起" : "自訂") + '</button></div>'
    + '<nav class="v92-quick v98-grid" aria-label="' + esc(label) + '">' + keys.map(v98Tile).join("") + '</nav>' + (v98Edit ? v98Editor() : "") + '</section>';
}
function v98Save() {
  const m = (document.querySelector('input[name="v98m"]:checked') || {}).value || "auto";
  const keys = [0, 1, 2, 3].map(i => (document.querySelector('[data-v98slot="' + i + '"]') || {}).value).filter(k => V98_T[k]);
  if (keys.length !== 4) { toast("請把四格都選好"); return; }
  if (new Set(keys).size !== 4) { toast("四格不能重複，請換一個"); return; }
  const w = v98Who(), val = { mode: m, keys, at: new Date().toISOString() };
  if (w) { const before = STATE.quickV98 ? JSON.parse(JSON.stringify(STATE.quickV98)) : undefined;
    STATE.quickV98 = Object.assign({}, STATE.quickV98, { [w]: val });
    if (saveState() === false) { if (before === undefined) delete STATE.quickV98; else STATE.quickV98 = before; toast("沒有存成功，四格維持原本的樣子"); return; } }
  else { try { localStorage.setItem("jz-quick-v98", JSON.stringify(val)); } catch (e) { toast("沒有存成功，四格維持原本的樣子"); return; } }
  v98Edit = false; toast(m === "custom" ? "已改成你自己排的四格" : "已改回依旅行階段自動切換"); render("home");
}
document.addEventListener("click", function (ev) {
  const t = ev.target && ev.target.closest && ev.target.closest("[data-v98q],[data-v98act],[data-v98photo]"); if (!t) return;
  if (t.dataset.v98act) { ev.preventDefault();
    if (t.dataset.v98act === "edit") { v98Edit = !v98Edit; render("home"); setTimeout(() => { const e = document.getElementById("v98Ed"); if (e) e.scrollIntoView({ block: "nearest" }); }, 0); return; }
    if (t.dataset.v98act === "cancel") { v98Edit = false; render("home"); return; }
    if (t.dataset.v98act === "save") { safe(() => v98Save(), "自訂四格"); return; } return; }
  if (t.dataset.v98photo !== undefined) { ev.preventDefault(); if (!document.getElementById("v81Cam")) document.body.insertAdjacentHTML("beforeend", v81CamInput()); safe(() => v81Quick("photo"), "拍照"); return; }
  ev.preventDefault();
  const k = t.dataset.v98q;
  safe(() => {
    if (k === "nextnav") { const n = v98Next(); if (n && n.url) { window.open(n.url, "_blank", "noopener"); return; } const o = v80DayOf(v80SelDate()); if (o.d) activeDay = o.d.id; setTab("itin"); return; }
    if (k === "tickets") { try { v80DocCat = ""; v80DocQ = ""; } catch (e) {} setTab("sub", { sub: "documents" }); return; }
    if (k === "soulbook") { astroSub = "bp_" + (v98Who() || "jun"); setTab("sub", { sub: "astro" }); return; }
    if (k === "settle") { setTab("sub", { sub: "expenses" }); setTimeout(() => { const h = [...document.querySelectorAll("#v-sub h3")].find(x => x.textContent.trim() === "雙人分帳"); if (h) h.scrollIntoView({ block: "start" }); }, 0); return; }
  }, "快捷功能");
});

/* 全站固定的 SOS（標題列），任何頁面一鍵到緊急求助 */
(function () {
  if (document.getElementById("v98Sos")) return;
  const th = document.getElementById("btnTheme"); if (!th || !th.parentNode) return;
  th.insertAdjacentHTML("beforebegin", '<button id="v98Sos" class="v98-sos" type="button" data-go="sub" data-sub="emergency" aria-label="緊急求助 SOS：急救、報警、醫院與聯絡人"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.5l9 16H3z"/><path d="M12 10v4.5M12 17.2v.3"/></svg>SOS</button>');
})();
/* 今日探險（景點現場）的快速功能列加上「拍照」 */
(function () {
  const fI = renderItinerary; renderItinerary = function () { const h = fI(); if (h.indexOf("data-v98photo") > -1) return h;
    return h.replace('<button data-v80go="sub:journal">今日日誌</button>', '<button data-v98photo>拍照</button><button data-v80go="sub:journal">今日日誌</button>'); };
})();
document.head.insertAdjacentHTML("beforeend", '<style id="v98Css">'
  + '.v98-q{margin:2px 0 12px}.v98-h{display:flex;align-items:center;justify-content:space-between;margin:0 2px 6px}.v98-h span{font-size:13px;font-weight:700;color:#5E5347;letter-spacing:.04em}'
  + '.v98-cus{min-height:32px;padding:0 12px;border-radius:16px;border:1px solid #E2D6C2;background:#fff;color:#5E5347;font-size:13px}'
  + '.v98-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0}'
  + '.v98-t{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;min-height:96px;padding:10px 4px 8px;border-radius:16px;border:1px solid #EFE6D8;background:#fff;box-shadow:0 1px 2px rgba(60,40,10,.05);color:#2B2620;cursor:pointer;text-align:center}'
  + '.v98-t:active{transform:scale(.97)}.v98-t .ic{display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:#F4EFE6;background:color-mix(in srgb,var(--c) 13%,#fff);color:var(--c)}'
  + '.v98-t svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
  + '.v98-t b{font-size:13.5px;line-height:1.25;font-weight:700}.v98-t small{font-size:11px;line-height:1.3;color:#7A6E60;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
  + '@media (max-width:359px){.v98-t small{display:none}.v98-t{min-height:82px}.v98-t b{font-size:12.5px}}'
  + '.v98-ed{margin-top:10px;padding:12px;border-radius:16px;border:1px solid #EFE6D8;background:#FFFCF6}.v98-rad{display:grid;gap:4px;margin-bottom:8px}.v98-rad label{display:flex;align-items:center;justify-content:flex-start;gap:10px;min-height:40px;font-size:14.5px;text-align:left;cursor:pointer}.v98-rad input[type=radio]{flex:0 0 auto;width:20px;height:20px;min-height:0;margin:0;padding:0;accent-color:#1F7A5A}'
  + '.v98-sl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.v98-sl label{display:grid;gap:2px;font-size:12px;color:#6B5F52}.v98-sl select{min-height:40px;font-size:15px;border-radius:10px}'
  + 'header.top .v98-sos,.v98-sos{display:inline-flex;align-items:center;gap:4px;min-height:40px;min-width:0;padding:0 12px;border-radius:20px;border:1.5px solid #fff !important;background:#D32F2F !important;color:#fff !important;font-weight:800;letter-spacing:.06em;font-size:14px;box-shadow:0 1px 3px rgba(0,0,0,.18)}.v98-sos svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}'
  + 'body.dark .v98-t{background:var(--card);border-color:var(--line);color:var(--ink)}body.dark .v98-t .ic{background:color-mix(in srgb,var(--c) 22%,transparent)}body.dark .v98-t small,body.dark .v98-h span{color:var(--muted)}body.dark .v98-cus,body.dark .v98-ed{background:var(--card);border-color:var(--line);color:var(--ink)}'
  + '</style>');
