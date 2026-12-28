/* ===== V9.7｜行程資料檢查：開放日、節日、火車班次與還沒填的資料
   查核日期 2026-12-28。開放時間會變，每一筆都附來源；非官方來源另外標示。
   只調整「建議優化版」行程中兩個時段的時間與順序（活動內容與文字不變，所以勾選、筆記、延誤調整都還對得上）；
   原始版行程不動。訂位代號、聯絡人、價格一律不自動填寫。 */
const V97_CHECKED = "2026-12-28";
const V97_SRC = {
  akshardham: ["Akshardham 官方網站", "https://akshardham.com/"],
  lotus: ["德里觀光局（Delhi Tourism）", "https://delhitourism.gov.in/tourist_place/bahai_temple.html"],
  jama: ["德里觀光局（Delhi Tourism）", "https://www.delhitourism.gov.in/delhitourism/tourist_place/jama_masjid.jsp"],
  govind: ["Yatradham 神廟資訊（非官方）", "https://temple.yatradham.org/temple/thikana-mandir-sri-govinddevji-jaipur"],
  hawa: ["齋浦爾古蹟時間整理（非官方）", "https://www.rajasthantourtrip.com/blog/jaipur-monuments-timing-entry-fee.html"],
  taj: ["泰姬瑪哈陵官方網站", "https://tajmahal.gov.in/faqs.aspx"],
  vb: ["印度鐵道部公告 CC-311/2024", "https://indianrailways.gov.in/railwayboard/uploads/directorate/coaching/Coaching_Circulars/2024/CC%20311-2024-INTRO-VANDE%20BHARAT-%20AGC-BSBS.pdf"],
  arp: ["印度中央鐵路局公告（60 天預售）", "https://cr.indianrailways.gov.in/cris//uploads/files/1730790990721-DOC-20241018-WA0002..pdf"],
  aadhaar: ["india.com（2026/1 開放日新規定）", "https://www.india.com/news/india/indian-railways-irctc-big-update-ashwini-vaishnaw-reservation-window-advance-booking-railway-ministry-narendra-modi-vande-bharat-sharabdi-rajdhani-tejas-express-tatkal-aadhaar-verification-8264847/"],
  aarti: ["恆河夜祭時間整理（非官方）", "https://www.brijhotels.com/our-journals-and-travel-stories/ganga-aarti-timing"],
  sarnath: ["Incredible India（印度觀光部）", "https://www.incredibleindia.gov.in/en/uttar-pradesh/varanasi/sarnath-museum"],
  mahabodhi: ["比哈爾邦觀光局", "https://tourism.bihar.gov.in/en/destinations/gaya/mahabodhi-temple"],
  shivaratri: ["Drik Panchang（德里時間）", "https://www.drikpanchang.com/festivals/maha-shivaratri/maha-shivaratri-date-time.html"],
  ramadan: ["Wego 齋戒月預估（依月亮觀測，可能差一天）", "https://blog.wego.com/india-ramadan-timetable/"],
  holi: ["Office Holidays", "https://www.officeholidays.com/countries/india/holi.php"]
};
/* 開放日、班次與節日核對：[日期, 星期, 地點, 規則, 結果 ok|fix|info, 來源鍵] */
const V97_CHECKS = [
  ["2/24", "三", "蓮花寺", "週一休館", "ok", "lotus"],
  ["2/24", "三", "阿克薩達姆神廟", "週一休館；最後入場 18:30；手機、相機要寄放", "ok", "akshardham"],
  ["2/25", "四", "賈瑪清真寺", "遊客時段 07:00–12:00、13:30–18:30，禮拜時不開放；你們 11:15–12:00，請在 12:00 前離開", "ok", "jama"],
  ["2/26", "五", "Govind Dev Ji 神廟", "中午約 12:00 後關門、傍晚才再開放；原本排 15:00，可能進不去", "fix", "govind"],
  ["2/26", "五", "風之宮", "約 16:30–17:00 關門（各資料不同）；原本排 15:45，太晚", "fix", "hawa"],
  ["2/28", "日", "泰姬瑪哈陵", "日出前 30 分鐘開、日落前 30 分鐘關，每週五休館；週日可以去，但人多，盡量開門就入場", "ok", "taj"],
  ["3/1", "一", "火車 Vande Bharat 20176", "每週五停駛，其他天都開；06:00 Agra Cantt → 13:00 Banaras 站（代號 BSBS，不是 Varanasi Jn）", "ok", "vb"],
  ["3/1", "一", "恆河夜祭（Dashashwamedh）", "冬季約 18:00 開始；你們 17:15 到，時間剛好", "ok", "aarti"],
  ["3/3", "三", "鹿野苑考古博物館", "週五休館", "ok", "sarnath"],
  ["3/4–3/6", "", "摩訶菩提寺", "05:00–21:00；手機與電子用品不能帶進去，入口寄放", "info", "mahabodhi"],
  ["3/6", "六", "濕婆大夜節", "確定是 3/6（週六）；夜間供奉日落後開始，德里時間第二段約 21:28–00:32，神廟人多", "info", "shivaratri"]
];
const V97_FEST = [
  ["齋戒月（Ramadan）", "印度預計約 2/9–3/10，開齋節約 3/10（依月亮觀測，可能差一天）。北印度這段行程都在齋戒月期間：老德里、賈瑪清真寺與蘇非聖人陵墓在日落開齋時人潮最多；請尊重白天禁食的人，不在他們面前大口吃喝。", "ramadan"],
  ["濕婆大夜節", "3/6（週六），正好在伽耶、菩提伽耶那天；行程最後一段已經安排可選的夜間儀式。", "shivaratri"],
  ["洪麗節（Holi）", "2027 年約在 3/22–3/23，在你們回台灣之後，不會遇到。", "holi"]
];
/* 建議優化版的時間調整（文字不變） */
const V97_D04 = [["Hawa Mahal", "15:00–15:45"], ["Tripolia Bazaar", "16:00–17:00"], ["Govind Dev Ji", "17:15–18:00"], ["Johari Bazaar", "18:15–19:00"]];
const V97_NOTES = {
  d02: "阿克薩達姆與蓮花寺都是週一休館（2/24 是週三，可以去）；阿克薩達姆最後入場 18:30，手機、相機要寄放。",
  d03: "賈瑪清真寺遊客時段 07:00–12:00、13:30–18:30，禮拜時不開放；這天在齋戒月期間，請在 12:00 前離開。",
  d04: "Govind Dev Ji 中午約 12:00 後關門、傍晚才再開放，所以改到傍晚（確切時段以當天公告為準）；風之宮約 16:30–17:00 關門，所以提前到 15:00。",
  d06: "泰姬瑪哈陵日出前 30 分鐘開門、日落前 30 分鐘關門，每週五休館；2/28 是週日，人多，盡量開門就入場。",
  d07: "火車 20176 每週五停駛，3/1 週一有開；終點是 Banaras 站（代號 BSBS），不是 Varanasi Jn 車站。恆河夜祭冬季約 18:00 開始。",
  d09: "鹿野苑考古博物館週五休館（3/3 是週三，可以去）。",
  d10: "摩訶菩提寺 05:00–21:00；手機與電子用品不能帶進去，入口有寄物處。",
  d11: "摩訶菩提寺手機與電子用品不能帶進去，入口有寄物處。",
  d12: "3/6 是濕婆大夜節：夜間供奉日落後開始，德里時間第二段約 21:28–00:32（伽耶相近），神廟人多。"
};
(function () {
  if (typeof ITIN_OPT === "undefined") return;
  const o = ITIN_OPT.d04;
  if (o && Array.isArray(o.slots)) {
    let moved = 0;
    V97_D04.forEach(([key, t]) => { const s = o.slots.find(x => String(x[1]).indexOf(key) >= 0); if (s && s[0] !== t) { s[0] = t; moved++; } });
    if (moved) {
      const st = s => { const m = /^(\d{1,2}):(\d{2})/.exec(s[0]); return m ? (+m[1]) * 60 + (+m[2]) : 9999; };
      o.slots.sort((a, b) => st(a) - st(b));
      o.changes = (o.changes || []).concat(["Govind Dev Ji 中午會關門，改到傍晚開放時段；風之宮提前到 15:00，兩個市集跟著順延（活動沒有增減，2026/12/28 依開放時間調整）"]);
    }
  }
  Object.keys(V97_NOTES).forEach(id => { const d = ITIN_OPT[id]; if (d && Array.isArray(d.notes) && !d.notes.includes(V97_NOTES[id])) d.notes.push(V97_NOTES[id]); });
  if (typeof DATA !== "undefined" && Array.isArray(DATA.transports)) DATA.transports.forEach(t => { if (t && typeof t.route === "string") t.route = t.route.replace("Banaras (BNRS)", "Banaras（BSBS）"); });
})();

/* ---------- 還沒填的資料（依這台手機上目前的狀態） ---------- */
function v97Pending() {
  const P = { hotels: [], transport: [], tickets: [], tours: [], flights: [] };
  const pend = s => /待填寫|待確認|待補|待訂票|參考班表|待報價/.test(String(s || ""));
  (DATA.hotels || []).forEach(h => { const s = (STATE.hotelStatus || {})[h.id] || {};
    if (!s.confirmed) P.hotels.push(h.city + "：" + (h.pending ? "還沒決定住哪裡" : String(h.zh).replace(/^候選：/, "候選 ")) + "（" + h.in.slice(5).replace("-", "/") + " 入住）");
    else if (!s.booking) P.hotels.push(h.city + "：已確認，訂房編號還沒填"); });
  (DATA.transports || []).forEach((t, i) => { const v = (STATE.transportStatus || {})[i] || t.code; if (/自行安排/.test(v)) return;
    if (/已購買/.test(v) && /待補/.test(v)) P.flights.push(t.date + " " + t.type + "：" + String(v).split("｜")[0] + "（訂位代號、電子票號還沒填）");
    else if (pend(v)) P.transport.push(t.date + " " + t.route); });
  (DATA.tickets || []).forEach((t, i) => { const v = (STATE.ticketStatus || {})[i] || t.status; if (v === "待確認") P.tickets.push(t.date + " " + t.name); });
  (DATA.tours || []).forEach((t, i) => { const s = (STATE.tourStatus || {})[i] || {}; if (!s.name) P.tours.push(t.date + " " + t.city + "：" + t.need); });
  return P;
}
function v97Days(ymd) { const t = new Date(new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" }) + "T00:00:00Z"); return Math.round((Date.parse(ymd + "T00:00:00Z") - t) / 864e5); }
function v97Src(k) { const s = V97_SRC[k]; return s ? '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>' : ''; }
function v97Page() {
  const P = v97Pending(), nPend = P.hotels.length + P.transport.length + P.tickets.length + P.tours.length + P.flights.length;
  const ic = { ok: "✅", fix: "🔧", info: "ℹ️" }, open = v97Days("2026-12-31");
  const sec = (title, arr, sub) => arr.length ? '<h4 style="margin:10px 0 4px">' + esc(title) + '（' + arr.length + '）</h4><ul class="bv-mini">' + arr.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul><button class="kn-link" data-go="sub" data-sub="' + sub + '">到「' + esc(title) + '」填寫</button>' : '';
  return backBar() + '<h2>行程資料檢查</h2>'
    + '<div class="card"><p style="margin:0;line-height:1.8">查核日期：' + V97_CHECKED + '。把每一天的景點和<b>當天是星期幾、開放時間、節日、火車班次</b>對過一遍。發現 <b>2 個時段</b>會遇到關門，已經在「建議優化版」行程裡調整（活動沒有增減，原始版不動）。另外有 <b>' + nPend + ' 項</b>資料還沒填，列在最下面。</p>'
    + '<p class="muted" style="font-size:12px;margin:6px 0 0">開放時間可能改變，出發前一週和當天請再確認。非官方來源已經標出來。</p></div>'
    + '<div class="card"><h3 style="margin:0 0 6px">已經調整的（2/26 齋浦爾）</h3><ul class="bv-mini"><li>Govind Dev Ji：15:00 → <b>17:15–18:00</b>（中午約 12:00 後關門、傍晚才再開）</li><li>風之宮：15:45 → <b>15:00–15:45</b>（約 16:30–17:00 關門）</li><li>三門市集 16:00–17:00、珠寶市場 18:15–19:00 跟著順延；晚餐 19:30 不變</li></ul>'
    + '<div class="row"><button class="kn-link" data-v97day="d04">看 2/26 的行程</button></div><p class="muted" style="font-size:12px;margin:4px 0 0">若想用原來的安排，可以在行程頁切回「原始版」。</p></div>'
    + '<div class="card"><h3 style="margin:0 0 6px">開放日與班次核對</h3><div class="v97-tb">' + V97_CHECKS.map(c => '<div class="v97-row v97-' + c[4] + '"><span class="i" aria-hidden="true">' + ic[c[4]] + '</span><div><b>' + esc(c[0]) + (c[1] ? '（' + esc(c[1]) + '）' : '') + ' ' + esc(c[2]) + '</b><p>' + esc(c[3]) + '</p><small>來源：' + v97Src(c[5]) + '</small></div></div>').join("") + '</div></div>'
    + '<div class="card"><h3 style="margin:0 0 6px">這段期間的節日</h3>' + V97_FEST.map(f => '<p style="margin:6px 0;line-height:1.8"><b>' + esc(f[0]) + '</b>：' + esc(f[1]) + '<br><small class="muted">來源：' + v97Src(f[2]) + '</small></p>').join("") + '</div>'
    + (open >= -30 ? '<div class="card v97-alert"><h3 style="margin:0 0 6px">🚆 3/1 的火車票什麼時候能訂</h3><p style="margin:0;line-height:1.8">印度火車一般在出發前 <b>60 天</b>（不含出發當天）的早上 8:00（印度時間，台灣 10:30）開賣，3/1 的車票是 <b>2026/12/31</b> 開賣' + (open > 0 ? '（還有 ' + open + ' 天）' : open === 0 ? '（就是今天）' : '（已經開賣）') + '。依 2026 年 1 月起的規定，開賣當天的一般座位先給完成 Aadhaar（印度身分證）認證的帳號，外國人的帳號通常要等隔天才能訂。外國旅客專用配額有時可以更早訂，以 IRCTC 網站實際顯示為準；也可以請飯店或旅行社代訂。</p><small class="muted">來源：' + v97Src("arp") + '、' + v97Src("aadhaar") + '、' + v97Src("vb") + '</small><div class="row" style="margin-top:6px"><button class="kn-link" data-go="sub" data-sub="transport">到「機票及火車」更新狀態</button></div></div>' : '')
    + '<div class="card"><h3 style="margin:0 0 6px">還沒填的資料（' + nPend + '）</h3><p class="muted" style="font-size:13px;margin:0">依這台手機目前的資料計算。訂位代號、電話與價格不會自動產生，請拿到後自己填。</p>'
    + sec("飯店住宿", P.hotels, "hotels") + sec("機票訂位代號", P.flights, "transport") + sec("機票及火車", P.transport, "transport") + sec("景點門票", P.tickets, "tickets") + sec("私人導遊", P.tours, "tours")
    + (nPend ? '' : '<p>全部都填好了。</p>') + '</div>';
}
(function () {
  SUBS.push(["itincheck", "行程資料檢查"]);
  const fRS = renderSub; renderSub = function (key) { if (key === "itincheck") { currentSub2 = key; return safe(() => v97Page(), "行程資料檢查"); } return fRS(key); };
  const fI = renderItinerary; renderItinerary = function () { const h = fI(); const P = v97Pending(); const n = P.hotels.length + P.transport.length + P.tickets.length + P.tours.length + P.flights.length;
    return '<button type="button" class="v97-bn" data-go="sub" data-sub="itincheck"><b>行程資料檢查</b><span>已核對開放日與節日・2 個時段已調整・' + n + ' 項待填寫</span><i aria-hidden="true">›</i></button>' + h; };
})();
document.addEventListener("click", function (ev) { const b = ev.target && ev.target.closest && ev.target.closest("[data-v97day]"); if (!b) return; ev.preventDefault(); activeDay = b.dataset.v97day; setTab("itin"); });
document.head.insertAdjacentHTML("beforeend", '<style id="v97Css">'
  + '.v97-bn{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 8px;width:100%;margin:0 0 12px;padding:10px 14px;min-height:52px;border-radius:14px;border:1px solid #F0D9A8;background:#FFF8E8;color:inherit;text-align:left;cursor:pointer}.v97-bn span{grid-column:1;font-size:13px;color:#6B5A2E}.v97-bn i{grid-column:2;grid-row:1/3;font-style:normal;font-size:22px;color:#8A6E2B}'
  + '.v97-row{display:grid;grid-template-columns:1.6em minmax(0,1fr);gap:6px;padding:8px 0;border-top:1px solid var(--line,#E6DCCB)}.v97-row:first-child{border-top:0}.v97-row p{margin:2px 0;font-size:14px;line-height:1.7}.v97-row small{font-size:12px;color:var(--muted,#6B5F52)}.v97-fix b{color:#9A4A00}'
  + '.v97-alert{border:2px solid #E7AB45}body.dark .v97-bn{background:var(--card);border-color:var(--line)}body.dark .v97-bn span{color:var(--muted)}'
  + '</style>');
