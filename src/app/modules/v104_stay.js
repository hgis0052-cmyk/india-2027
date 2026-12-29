/* V10.4 住宿資訊整合：每日行程「今晚住哪裡」卡片、換飯店提醒、飯店地圖、住宿費用明細
   不新增獨立頁面或導覽欄位。資料來源只有三種，畫面上會分開標示：
   1. 行程本身的住宿安排（DATA.hotels：城市、入住退房日期、晚數）
   2. 你們填的資料（STATE.hotelStatus：訂房狀態、房型、金額、電話……，和「飯店住宿」頁共用同一份，會同步）
   3. 公開資料（私人資料庫 STAYS_PUB.106：飯店公開的地址、入住退房時間、設施、訂房網站公布的距離）
   沒有資料的欄位一律顯示「待確認／待填寫」；不自行產生金額、訂房狀態、電話、照片或經緯度。
   住宿訂單金額只是參考；實際花費只算「花費與記帳」裡已付款、而且連到這間飯店的紀錄。 */
/*@@PRIVATE?:STAYS_PUB.106@@*/
const V104_PUB = typeof STAYS_PUB_V104 !== "undefined" ? STAYS_PUB_V104 : {};
const V104_PAY = ["訂金", "尾款", "全額", "稅金", "額外費用", "其他"];
const V104_BOOK = ["待確認", "已預訂", "已確認", "已取消"];
const V104_PLAN = ["待確認", "訂房時已付款", "到飯店付款", "部分預付"];
let v104Edit = null, v104Open = {};

function v104H(id) { return (DATA.hotels || []).find(h => h.id === id) || null; }
function v104S(id) { return (STATE.hotelStatus || {})[id] || {}; }
/* 你們改了飯店名稱（例如德里候選確定了）：所有頁面都用新名稱 */
function v104Apply() {
  (DATA.hotels || []).forEach(h => {
    if (!h._v104) h._v104 = { zh: h.zh, en: h.en, pending: h.pending };
    const o = h._v104, s = v104S(h.id);
    h.zh = s.nameZh || o.zh; h.en = s.nameEn || o.en; h.pending = (s.nameZh || s.nameEn) ? false : o.pending;
  });
}
function v104Real(h) { return typeof v101HotelReal === "function" ? v101HotelReal(h) : !!(h && h.en && !/candidate|TBC|待確認|候選/i.test(h.en + h.zh)); }
function v104Pick(id, k) { const s = v104S(id), p = V104_PUB[id] || {}; if (s[k] !== undefined && s[k] !== "") return { v: s[k], src: "you" }; if (p[k]) return { v: p[k], src: "pub" }; return { v: "", src: "" }; }
function v104MapQ(id) {
  const h = v104H(id); if (!h) return null; const s = v104S(id);
  if (s.lat && s.lng) return s.lat + "," + s.lng;
  if (!v104Real(h)) return null;
  if (s.addr) return (s.nameEn || h.en) + ", " + s.addr;
  const p = V104_PUB[id]; if (p && p.mq && !s.nameEn) return p.mq;
  return h.en + " " + String(h.city || "").replace(/[^A-Za-z ].*$/, "").trim() + " India";
}
function v104Nav(id) { const q = v104MapQ(id); return q ? navUrl(q) : null; }
function v104Md(d) { return d ? (+d.slice(5, 7)) + "/" + (+d.slice(8, 10)) : ""; }
function v104Wd(d) { return "日一二三四五六".charAt(new Date(d + "T00:00:00").getDay()); }
function v104DayHotel(d) { return d && d.hotel ? v104H(d.hotel) : null; }
function v104PrevHotel(d) { const i = DATA.itinerary.findIndex(x => x.id === d.id); return i > 0 ? v104DayHotel(DATA.itinerary[i - 1]) : null; }
function v104NightNo(h, d) { const a = new Date(h.in + "T00:00:00"), b = new Date(d.date + "T00:00:00"); return Math.round((b - a) / 864e5) + 1; }
function v104Tasks(id) { return (STATE.prepTasks || []).filter(t => t && t.link && t.link.kind === "hotel" && t.link.id === id); }
function v104Docs(id) {
  if (typeof docsCache === "undefined") return []; const h = v104H(id); if (!h) return [];
  const ex = new Set(v104Pays(id).mine.map(x => x.id));
  return docsCache.filter(d => d && (d.stayId === id || (d.cat === "飯店訂房確認" && !d.stayId && d.date >= h.in && d.date < h.out) || (d.expenseId && ex.has(d.expenseId))));
}
function v104Photos(id) {
  if (typeof mediaFor !== "function") return { hotel: [], room: [] };
  return { hotel: mediaFor("site", "hotel:" + id), room: mediaFor("site", "hotelroom:" + id) };
}
function v104Fmt(n, cur) { n = Number(n) || 0; return cur === "TWD" ? v80Ntd(n) : (cur || "") + " " + (Math.round(n * 100) / 100).toLocaleString(); }

/* ---------- 付款紀錄（只算「花費與記帳」裡已付款的紀錄，不重複計算） ---------- */
function v104StayOf(x, byId) { if (!x) return ""; if (x.stayId) return x.stayId; const o = x.refundOf && byId[x.refundOf]; return o && o.stayId ? o.stayId : ""; }
function v104Pays(id) {
  const L = (STATE.expenses || []).filter(x => x && x.kind !== "atm" && x.kind !== "exchange"); const byId = {}; L.forEach(x => { byId[x.id] = x; });
  const mine = L.filter(x => v104StayOf(x, byId) === id), paid = mine.filter(x => x.paid);
  const spend = paid.filter(x => x.kind !== "refund"), ref = paid.filter(x => x.kind === "refund");
  const actual = paid.reduce((a, x) => a + v80Val(x), 0);
  const card = spend.filter(x => Number(x.cardTwd) > 0).reduce((a, x) => a + Number(x.cardTwd), 0);
  const refunds = ref.reduce((a, x) => a + Math.abs(v80Val(x)), 0);
  const byType = {}; spend.forEach(x => { const k = x.stayPay || "未分類"; byType[k] = (byType[k] || 0) + v80Val(x); });
  const s = v104S(id), cur = s.cur || "";
  const sameCur = !!cur && paid.every(x => x.cur === cur);
  const paidOrig = sameCur ? spend.reduce((a, x) => a + (Number(x.amount) || 0), 0) - ref.reduce((a, x) => a + (Number(x.amount) || 0), 0) : null;
  const total = Number(s.total) || 0, totalTwd = Number(s.totalTwd) || 0;
  let unpaid = null, unpaidCur = cur, approx = false;
  if (total > 0) { if (sameCur) unpaid = Math.max(0, total - paidOrig); else { unpaid = Math.max(0, totalTwd - actual); unpaidCur = "TWD"; approx = true; } }
  const payers = {}; spend.forEach(x => { payers[x.payer || "待確認"] = (payers[x.payer || "待確認"] || 0) + v80Val(x); });
  const owners = {}; spend.forEach(x => { const k = { shared: "兩人平分", jun: "均大自己", zi: "姿大自己", custom: "自訂比例", pending: "分攤未設定" }[x.owner] || "分攤未設定"; owners[k] = (owners[k] || 0) + v80Val(x); });
  let state = "訂單金額待填";
  if (total > 0) state = (sameCur ? paidOrig >= total - 0.5 : actual >= totalTwd - 1) && actual > 0 ? "已付清" : actual > 0 ? "已付部分" : "未付款";
  else if (actual > 0) state = "已有付款紀錄";
  return { mine, paid, spend, ref, actual, card, refunds, byType, paidOrig, unpaid, unpaidCur, approx, payers, owners, state, unpaidRecs: mine.filter(x => !x.paid) };
}

/* ---------- 每日行程：換飯店提醒 ---------- */
function v104Change(d) {
  const prev = v104PrevHotel(d), now = v104DayHotel(d);
  if (!prev || (now && prev.id === now.id)) return "";
  const pco = v104Pick(prev.id, "co").v, nci = now ? v104Pick(now.id, "ci").v : "";
  const nos = (typeof FLIGHTS_V72 !== "undefined" ? FLIGHTS_V72 : []).map(f => f.no);
  const tr = d.slots.filter(s => nos.some(n => String(s[1]).indexOf(n) > -1) || /Vande|專車|前往.*(機場|火車站)|接送/.test(s[1])).slice(0, 4);
  const nav = now ? v104Nav(now.id) : null;
  return '<section class="v104-chg" aria-label="今天換飯店"><div class="v104-chg-h"><span class="v104-k">今天換飯店</span></div>'
    + '<div class="v104-chg-r"><span class="lb">退房</span><div><b>' + esc(prev.zh) + '</b><small>退房時間：' + esc(pco || "待確認") + '</small></div></div>'
    + (now ? '<div class="v104-chg-r"><span class="lb in">入住</span><div><b>' + esc(now.zh) + '</b><small>' + esc(now.city || "") + (nci ? '・入住時間：' + esc(nci) : '・入住時間待確認') + '</small></div></div>' : '<div class="v104-chg-r"><span class="lb in">今晚</span><div><b>搭機返台，不住宿</b></div></div>')
    + (tr.length ? '<div class="v104-chg-t">' + tr.map(s => '<p><span>' + esc(s[0]) + '</span>' + esc(v81xSplit(s[1]).name) + '</p>').join("") + '</div>' : '')
    + '<div class="row v104-acts">' + (nav ? '<a class="v80-a" href="' + esc(nav) + '" target="_blank" rel="noopener">導航到下一間飯店</a>' : (now ? '<span class="v104-muted">下一間飯店還沒確定地址，確定後才有導航</span>' : ''))
    + '<button class="ghost" data-go="sub" data-sub="transport">交通資訊</button><button class="ghost" data-sub="todaytix" data-go="sub">今日票券</button></div></section>';
}

/* ---------- 每日行程：今晚住哪裡 ---------- */
function v104Hero(h, ph) {
  const p = ph.hotel[0] || ph.room[0];
  if (p) return '<figure class="v104-hero"><img src="' + p.data + '" alt="' + esc(h.zh) + '" loading="lazy"><figcaption>你們加入的照片' + (ph.hotel[0] ? '' : '（房間）') + '</figcaption></figure>';
  return '<div class="v104-hero v104-ph" role="img" aria-label="還沒有飯店照片"><svg viewBox="0 0 320 120" aria-hidden="true"><g fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"><path d="M20 120V60a30 30 0 0 1 60 0v60M100 120V50a40 40 0 0 1 80 0v70M200 120V60a30 30 0 0 1 60 0v60"/><path d="M270 120V75a20 20 0 0 1 40 0v45"/></g></svg>'
    + '<span>' + esc(String(h.city || "").replace(/\s*[A-Za-z].*$/, "")) + '</span><small>還沒有飯店照片。請加入你們訂房時看到的照片或自己拍的照片，不使用其他飯店的照片代替。</small></div>';
}
function v104Card(d) {
  const h = v104DayHotel(d);
  if (!h) {
    if (d.id !== DATA.itinerary[DATA.itinerary.length - 1].id) return "";
    return '<section class="v104 v104-none" aria-label="今晚住哪裡"><div class="v104-k">今晚住哪裡</div><h3>今晚搭機返台，不住宿</h3><p class="v104-muted">長榮班機 19:55 從新德里 T3 起飛，3/17 04:20 抵達桃園。</p></section>';
  }
  const id = h.id, s = v104S(id), P = V104_PUB[id] || {}, real = v104Real(h), ph = v104Photos(id), pay = v104Pays(id);
  const nn = v104NightNo(h, d), nav = v104Nav(id), book = s.bookState || (s.confirmed ? "已確認" : "待確認");
  const total = Number(s.total) || 0, per = total > 0 ? total / (h.nights || 1) : 0;
  const tel = s.phone ? String(s.phone).replace(/[^0-9+]/g, "") : "", wa = s.wa ? String(s.wa).replace(/[^0-9]/g, "") : "";
  const docs = v104Docs(id), tk = v104Tasks(id), open = !!v104Open[id];
  const pk = k => v104Pick(id, k), tag = o => o.src === "pub" ? '<i class="v104-pub">公開資料</i>' : '';
  const kv = (k, o, ph2) => '<div class="v104-kv"><dt>' + k + '</dt><dd>' + (o.v ? esc(o.v) + tag(o) : '<span class="pending">' + (ph2 || "待確認") + '</span>') + '</dd></div>';
  let h2 = '<section class="v104" id="v104-' + id + '" aria-label="今晚住哪裡">' + v104Hero(h, ph)
    + '<div class="v104-body"><div class="v104-k">今晚住哪裡・第 ' + nn + ' 晚／共 ' + h.nights + ' 晚</div>'
    + '<h3 class="v104-zh">' + esc(h.zh) + '</h3>' + (h.en && h.en !== h.zh ? '<p class="v104-en">' + esc(P.full && !s.nameEn ? P.full : h.en) + '</p>' : '')
    + (real ? '' : '<p class="v104-warn">' + (/候選/.test(h.zh) ? '還在候選，飯店沒有確定。' : '飯店還沒有確定。') + '確定後按下面「編輯住宿資料」填入名稱，所有頁面會一起更新。</p>')
    + (P.warn && !s.nameEn ? '<p class="v104-warn">' + esc(P.warn) + '</p>' : '')
    + '<div class="v104-dates"><div><span>入住</span><b>' + v104Md(h.in) + '（' + v104Wd(h.in) + '）</b><small>' + esc(pk("ci").v || "時間待確認") + '</small></div><i aria-hidden="true">→</i><div><span>退房</span><b>' + v104Md(h.out) + '（' + v104Wd(h.out) + '）</b><small>' + esc(pk("co").v || "時間待確認") + '</small></div><div class="n"><b>' + h.nights + '</b><span>晚</span></div></div>'
    + '<div class="v104-chips"><span class="c ' + (book === "已確認" ? "ok" : book === "已取消" ? "bad" : "") + '">訂房：' + esc(book) + '</span><span class="c ' + (pay.state === "已付清" ? "ok" : "") + '">付款：' + esc(pay.state) + '</span>' + (s.roomType ? '<span class="c">' + esc(s.roomType) + '</span>' : '') + (s.guests ? '<span class="c">' + esc(s.guests) + ' 人</span>' : '') + '</div>'
    + '<div class="v104-money"><div><span>住宿總金額</span><b>' + (total > 0 ? esc(v104Fmt(total, s.cur)) : '待填寫') + '</b>' + (total > 0 && s.cur !== "TWD" && s.totalTwd ? '<small>約 ' + v80Ntd(s.totalTwd) + '（訂房時匯率）</small>' : '') + '</div><div><span>平均每晚</span><b>' + (per > 0 ? esc(v104Fmt(per, s.cur)) : '待填寫') + '</b>' + (h.perNight && !total ? '<small>' + esc(h.perNight) + '</small>' : '') + '</div></div>'
    + '<div class="v104-acts">' + (nav ? '<a class="v104-btn pri" href="' + esc(nav) + '" target="_blank" rel="noopener">返回飯店</a>' : '<span class="v104-btn dis" aria-disabled="true">地址待確認</span>')
    + (tel ? '<a class="v104-btn" href="tel:' + esc(tel) + '">電話</a>' : '') + (wa ? '<a class="v104-btn" href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener">WhatsApp</a>' : '')
    + '<button class="v104-btn" data-v104open="' + id + '" aria-expanded="' + open + '">' + (open ? '收起' : '完整資訊') + '</button></div>';
  if (open) {
    const addr = pk("addr"), web = pk("web"), q = v104MapQ(id);
    h2 += '<div class="v104-more">'
      + '<h4>地址與地圖</h4>' + kv("地址", addr, real ? "待確認" : "飯店確定後填寫") + (P.area && !s.addr ? '<p class="v104-note">' + esc(P.area) + '</p>' : '')
      + (addr.v ? '<div class="row"><button class="ghost" data-v104copy="' + esc(addr.v) + '">複製地址</button></div>' : '')
      + (q ? '<div class="v104-map" data-v104map="' + esc(q) + '"><button class="ghost" data-v104mapload="' + id + '">顯示地圖（需要網路）</button></div><p class="v104-note">地圖位置由 Google 依飯店名稱與地址搜尋' + (s.lat ? '；經緯度是你們填的' : '；經緯度待確認') + '，請以訂房憑證核對。</p>' : '<p class="v104-note">飯店還沒確定，沒有地圖。</p>')
      + v104Around(id, q)
      + '<h4>訂房與付款</h4><dl>' + kv("訂房狀態", { v: book, src: "you" }) + kv("付款方式", { v: s.payPlan || "", src: "you" }) + kv("訂房管道", { v: s.bookVia || "", src: "you" }, "待填寫") + kv("訂房編號", { v: s.booking || "", src: "you" }, "待填寫") + kv("房型", { v: s.roomType || "", src: "you" }, "待填寫") + kv("入住人數", { v: s.guests ? s.guests + " 人" : "", src: "you" }, "待填寫") + '</dl>'
      + v104PayBlock(id, pay, s, h)
      + '<h4>飯店資訊</h4><dl>' + kv("入住時間", pk("ci")) + kv("退房時間", pk("co")) + kv("早餐", pk("breakfast")) + kv("設施", pk("fac")) + kv("取消政策", pk("cancel"), "待填寫（看訂房憑證）") + kv("最後免費取消", { v: s.freeCancel || "", src: "you" }, "待填寫") + '</dl>'
      + (P.pay ? '<p class="v104-note">付款提醒：' + esc(P.pay) + '</p>' : '') + (P.tip ? '<p class="v104-tip">' + esc(P.tip) + '</p>' : '')
      + '<dl>' + '<div class="v104-kv"><dt>官方網站</dt><dd>' + (web.v ? '<a class="v80-a" href="' + esc(web.v) + '" target="_blank" rel="noopener">打開官網</a>' + tag(web) : '<span class="pending">待確認</span>') + '</dd></div>'
      + '<div class="v104-kv"><dt>電話</dt><dd>' + (tel ? '<a class="v80-a" href="tel:' + esc(tel) + '">' + esc(s.phone) + '</a>' : '<span class="pending">待填寫</span>') + '</dd></div>'
      + '<div class="v104-kv"><dt>WhatsApp</dt><dd>' + (wa ? '<a class="v80-a" href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener">' + esc(s.wa) + '</a>' : '<span class="pending">待填寫</span>') + '</dd></div></dl>'
      + '<h4>相關交通</h4>' + (s.transport ? '<p>' + esc(s.transport) + '</p>' : '') + v104Dist(id) + v104DayTrans(h)
      + '<h4>訂房與付款憑證（' + docs.length + '）</h4>' + (docs.length ? docs.map(x => '<div class="row"><button class="ghost" data-v80doc="view|' + esc(x.id) + '">' + esc((x.cat || "") + "｜" + (x.title || x.name || "")) + '</button></div>').join("") : '<p class="v104-muted">還沒有存入訂房憑證。</p>')
      + '<label class="v104-up">上傳訂房憑證（圖片或 PDF，只存在這支手機）<input type="file" accept="image/*,application/pdf" data-v104doc="' + id + '"></label>'
      + '<h4>照片</h4>' + v104Gallery(ph) + '<div class="row v104-phb"><label class="v104-up sm">加入飯店照片<input type="file" accept="image/*" data-v104ph="' + id + '|hotel"></label><label class="v104-up sm">加入房間照片<input type="file" accept="image/*" data-v104ph="' + id + '|room"></label></div>'
      + '<h4>個人住宿備註</h4>' + (s.note ? '<p>' + esc(s.note) + '</p>' : '<p class="v104-muted">還沒有備註。</p>')
      + '<h4>行前準備</h4>' + (tk.length ? tk.map(t => '<p>' + esc(t.title) + '：<b>' + esc(t.status) + '</b></p>').join("") : '<p class="v104-muted">沒有對應的行前任務。</p>') + '<div class="row"><button class="ghost" data-go="sub" data-sub="pcenter">打開行前準備</button><button class="ghost" data-v104pay="' + id + '">記一筆住宿付款</button></div>'
      + (P.src ? '<p class="v104-src">公開資料來源：' + esc(P.src) + '（2026-12-30 查詢）。標示「公開資料」的欄位請以訂房憑證為準；你們填的資料會優先顯示。</p>' : '')
      + (v104Edit === id ? v104Form(id) : '<div class="row"><button class="primary" data-v104edit="' + id + '">編輯住宿資料</button></div>')
      + '</div>';
  }
  return h2 + '</div></section>';
}
function v104Gallery(ph) { const all = ph.hotel.map(x => [x, "飯店"]).concat(ph.room.map(x => [x, "房間"])); if (!all.length) return '<p class="v104-muted">還沒有照片。</p>';
  return '<div class="v104-gal">' + all.map(([x, l]) => '<figure><img src="' + x.data + '" alt="' + l + '照片" loading="lazy"><figcaption>' + l + '</figcaption></figure>').join("") + '</div>'; }
function v104Dist(id) { const P = V104_PUB[id]; if (!P || !P.dist || v104S(id).nameEn) return ''; return '<ul class="v104-dist">' + P.dist.map(([a, b]) => '<li><b>' + esc(a) + '</b><span>' + esc(b) + '（估計）</span></li>').join("") + '</ul><p class="v104-note">距離與車程都是估計，來自飯店官網或訂房網站公布的資料，不是即時路況；出發前請用導航確認。</p>'; }
function v104DayTrans(h) {
  const out = []; const nos = (typeof FLIGHTS_V72 !== "undefined" ? FLIGHTS_V72 : []).map(f => f.no);
  [h.in, h.out].forEach((dt, k) => { const d = DATA.itinerary.find(x => x.date === dt); if (!d) return;
    const tr = d.slots.filter(s => nos.some(n => String(s[1]).indexOf(n) > -1) || /Vande|專車|前往.*(機場|火車站)|接送/.test(s[1])).slice(0, 3);
    if (tr.length) out.push('<p class="v104-tl"><b>' + (k ? '退房日 ' : '入住日 ') + v104Md(dt) + '</b>' + tr.map(s => esc(s[0]) + ' ' + esc(v81xSplit(s[1]).name)).join('；') + '</p>'); });
  return out.join("");
}
function v104Around(id, q) {
  if (!q) return '';
  const L = [["餐廳", "restaurants"], ["咖啡", "cafe"], ["藥局", "pharmacy"], ["ATM", "ATM"], ["超市與便利商店", "supermarket"]];
  const s = u => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(u + " near " + q);
  return '<h4>飯店周邊</h4><div class="v104-near">' + L.map(([a, b]) => '<a href="' + esc(s(b)) + '" target="_blank" rel="noopener">' + a + '</a>').join("") + '</div><p class="v104-note">打開 Google Maps 搜尋飯店附近；營業時間與評價以 Google Maps 為準。</p>';
}
function v104PayBlock(id, pay, s, h) {
  const rows = []; const add = (k, v) => rows.push('<div class="v104-kv"><dt>' + k + '</dt><dd>' + v + '</dd></div>');
  add("訂單金額", Number(s.total) > 0 ? esc(v104Fmt(s.total, s.cur)) + (s.cur !== "TWD" && s.totalTwd ? '（約 ' + v80Ntd(s.totalTwd) + '）' : '') + '<i class="v104-pub">參考，不算花費</i>' : '<span class="pending">待填寫</span>');
  add("實際已付", pay.paid.length ? v80Ntd(pay.actual) + '（' + pay.spend.length + ' 筆付款' + (pay.ref.length ? '、' + pay.ref.length + ' 筆退款' : '') + '）' : '<span class="v104-muted">還沒有付款紀錄</span>');
  if (pay.unpaid !== null) add("未付", (pay.approx ? '約 ' : '') + esc(v104Fmt(pay.unpaid, pay.unpaidCur)));
  Object.keys(pay.byType).forEach(k => add("・" + k, v80Ntd(pay.byType[k])));
  if (pay.card) add("信用卡實際扣款", v80Ntd(pay.card));
  if (pay.refunds) add("退款", v80Ntd(pay.refunds));
  if (pay.unpaidRecs.length) add("未付款的紀錄", pay.unpaidRecs.length + ' 筆（不計入花費）');
  return '<dl>' + rows.join("") + '</dl>' + (s.paid && !pay.paid.length ? '<p class="v104-note">「飯店住宿」頁勾了已付款，但還沒有付款紀錄，所以沒有算進花費。按「記一筆住宿付款」補上金額。</p>' : '');
}

/* ---------- 編輯住宿資料（和「飯店住宿」頁共用同一份資料） ---------- */
function v104Form(id) {
  const h = v104H(id), s = v104S(id), P = V104_PUB[id] || {};
  const inp = (n, l, v, ph, t) => '<label class="v104-f"><span>' + l + '</span><input name="' + n + '"' + (t ? ' type="' + t + '"' : '') + ' value="' + esc(v == null ? "" : v) + '" placeholder="' + esc(ph || "待填寫") + '"' + (t === "number" ? ' inputmode="decimal" step="any" min="0"' : '') + '></label>';
  const sel = (n, l, opts, v) => '<label class="v104-f"><span>' + l + '</span><select name="' + n + '">' + opts.map(o => '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>').join("") + '</select></label>';
  const ta = (n, l, v, ph) => '<label class="v104-f"><span>' + l + '</span><textarea name="' + n + '" rows="2" placeholder="' + esc(ph || "待填寫") + '">' + esc(v || "") + '</textarea></label>';
  const rate = s.rate || (s.cur && s.cur !== "TWD" ? STATE.rates[s.cur] : "") || "";
  return '<form class="v104-ed" data-v104form="' + id + '" novalidate><h4>編輯住宿資料</h4><p class="v104-note">留空的欄位會顯示「待確認」或公開資料。改名稱後，每日行程、飯店住宿頁、導航、記帳都會用新名稱。</p>'
    + inp("nameZh", "中文名稱", s.nameZh || "", h._v104 ? h._v104.zh : h.zh) + inp("nameEn", "英文名稱（導航用）", s.nameEn || "", h._v104 ? h._v104.en : h.en)
    + sel("bookState", "訂房狀態", V104_BOOK, s.bookState || (s.confirmed ? "已確認" : "待確認")) + sel("payPlan", "付款方式", V104_PLAN, s.payPlan || "待確認")
    + inp("bookVia", "訂房管道", s.bookVia, "例如 Booking.com、飯店官網") + inp("booking", "訂房編號", s.booking)
    + inp("roomType", "房型", s.roomType) + inp("guests", "入住人數", s.guests, "例如 2", "number")
    + '<div class="v104-g3">' + inp("total", "住宿總金額（含稅）", s.total, "訂房憑證上的總額", "number") + sel("cur", "幣別", DATA.currencies, s.cur || "INR") + inp("rate", "訂房時匯率（1 單位＝新台幣）", rate, "例如 0.38", "number") + '</div>'
    + '<p class="v104-note">換算的新台幣在儲存時算好、之後不會因為更新匯率而改變。訂單金額只是參考；實際付了多少請在「記一筆住宿付款」記錄。</p>'
    + inp("addr", "完整地址", s.addr, P.addr || "待填寫") + '<div class="v104-g2">' + inp("lat", "緯度（選填）", s.lat, "例如 26.92", "number") + inp("lng", "經度（選填）", s.lng, "例如 75.80", "number") + '</div>'
    + inp("web", "官方網站", s.web, P.web || "https://…") + '<div class="v104-g2">' + inp("phone", "電話（含國碼）", s.phone, "+91…") + inp("wa", "WhatsApp（含國碼）", s.wa, "+91…") + '</div>'
    + '<div class="v104-g2">' + inp("ci", "入住時間", s.ci, P.ci || "例如 14:00") + inp("co", "退房時間", s.co, P.co || "例如 12:00") + '</div>'
    + inp("breakfast", "早餐", s.breakfast, P.breakfast || "含早餐／不含早餐") + inp("fac", "飯店設施", s.fac, P.fac || "")
    + ta("cancel", "取消政策", s.cancel, "看訂房憑證") + inp("freeCancel", "最後免費取消日期", s.freeCancel, "", "date")
    + ta("transport", "相關交通（接送、司機、車程）", s.transport) + ta("note", "個人住宿備註", s.note)
    + '<p class="v104-err" id="v104Err" role="alert"></p><div class="row"><button class="primary" type="submit">儲存</button><button type="button" class="ghost" data-v104edit="">取消</button></div></form>';
}
function v104Save(f) {
  const id = f.dataset.v104form, err = f.querySelector("#v104Err"); const g = n => { const el = f.elements.namedItem(n); return el ? String(el.value || "").trim() : ""; };
  const prev = STATE.hotelStatus[id], s = Object.assign({}, prev || {});
  ["nameZh", "nameEn", "bookVia", "booking", "roomType", "addr", "web", "phone", "wa", "ci", "co", "breakfast", "fac", "cancel", "freeCancel", "transport", "note"].forEach(k => { const v = g(k); if (v) s[k] = v; else delete s[k]; });
  const bs = g("bookState"), pp = g("payPlan"); s.bookState = bs; s.payPlan = pp;
  const num = k => { const v = g(k); if (v === "") return null; const n = Number(v); return isFinite(n) ? n : NaN; };
  const guests = num("guests"), total = num("total"), rate = num("rate"), lat = num("lat"), lng = num("lng"), cur = g("cur") || "INR";
  if ([guests, total, rate, lat, lng].some(v => Number.isNaN(v))) { err.textContent = "數字欄位只能填數字。"; return; }
  if (guests !== null) s.guests = guests; else delete s.guests;
  if ((lat === null) !== (lng === null)) { err.textContent = "經緯度要兩個都填，或兩個都留空。"; return; }
  if (lat !== null && !(lat > 5 && lat < 38 && lng > 67 && lng < 98)) { err.textContent = "經緯度不在印度範圍內，請再確認。"; return; }
  if (lat !== null) { s.lat = lat; s.lng = lng; } else { delete s.lat; delete s.lng; }
  if (total !== null && total > 0) {
    const r = cur === "TWD" ? 1 : rate;
    if (!(r > 0)) { err.textContent = "請填訂房時的匯率（1 單位等於多少新台幣）。"; return; }
    const same = prev && Number(prev.total) === total && prev.cur === cur && Number(prev.rate) === r && prev.totalTwd;
    s.total = total; s.cur = cur; s.rate = r; s.totalTwd = same ? prev.totalTwd : Math.round(total * r);
  } else { delete s.total; delete s.cur; delete s.rate; delete s.totalTwd; }
  const wasC = !!(prev && prev.confirmed); s.confirmed = bs === "已確認";
  STATE.hotelStatus[id] = s;
  /* 和行前準備同步：訂房確認時，對應的住宿任務改成完成；取消確認時回到原本狀態 */
  const changed = [];
  if (wasC !== s.confirmed) v104Tasks(id).forEach(t => { changed.push([t, t.status, t.v81prev]); if (s.confirmed) { if (t.status !== "已完成") { t.v81prev = t.status; pSetStatus(t, "已完成"); } } else if (t.status === "已完成") pSetStatus(t, t.v81prev && t.v81prev !== "已完成" ? t.v81prev : "待確認"); });
  if (saveState("已儲存住宿資料") === false) { if (prev === undefined) delete STATE.hotelStatus[id]; else STATE.hotelStatus[id] = prev; changed.forEach(([t, st, pv]) => { t.status = st; t.v81prev = pv; }); err.textContent = "沒有存成功，資料沒有改變。"; return; }
  v104Edit = null; v104Apply(); rerenderCurrent();
  setTimeout(() => { const el = document.getElementById("v104-" + id); if (el) el.scrollIntoView({ block: "start" }); }, 0);
}

/* ---------- 掛到每日行程 ---------- */
(function () {
  const fR = renderItinerary;
  renderItinerary = function () {
    v104Apply();
    const h = fR.apply(this, arguments);
    try {
      const d = DATA.itinerary.find(x => x.id === activeDay) || DATA.itinerary[0];
      const t = document.createElement("template"); t.innerHTML = h; const R = t.content;
      const tl = R.querySelector(".v81x-tl"), hero = R.querySelector(".v81x-hero");
      const card = v104Card(d), chg = v104Change(d);
      if (tl && card) tl.insertAdjacentHTML("afterend", card);
      if (chg) { if (hero) hero.insertAdjacentHTML("afterend", chg); else if (tl) tl.insertAdjacentHTML("beforebegin", chg); }
      return (card || chg) && tl ? t.innerHTML : h;
    } catch (e) { console.warn("v104", e); return h; }
  };
  const fS = renderSub; renderSub = function (k) { v104Apply(); return fS(k); };
})();
/* 導航：用住宿資料的地址或經緯度（沒確定的飯店不產生導航） */
if (typeof v101HotelNav === "function") v101HotelNav = function (h, d) { return h ? v104Nav(h.id) : null; };

/* ---------- 事件 ---------- */
document.addEventListener("click", function (ev) {
  const t = ev.target.closest && ev.target.closest("[data-v104open],[data-v104edit],[data-v104mapload],[data-v104copy],[data-v104pay]"); if (!t) return;
  safe(() => {
    const d = t.dataset;
    if (d.v104open !== undefined) { v104Open[d.v104open] = !v104Open[d.v104open]; if (!v104Open[d.v104open] && v104Edit === d.v104open) v104Edit = null; rerenderCurrent(); const el = document.getElementById("v104-" + d.v104open); if (el && v104Open[d.v104open]) el.scrollIntoView({ block: "start" }); return; }
    if (d.v104edit !== undefined) { v104Edit = d.v104edit || null; rerenderCurrent(); const f = document.querySelector('[data-v104form]'); if (f) { f.scrollIntoView({ block: "start" }); } return; }
    if (d.v104mapload !== undefined) { const box = t.closest("[data-v104map]"); if (!box) return; const q = box.dataset.v104map;
      box.innerHTML = '<iframe title="飯店地圖" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + encodeURIComponent(q) + '&z=15&output=embed"></iframe>'; return; }
    if (d.v104copy !== undefined) { try { navigator.clipboard.writeText(d.v104copy).then(() => toast("已複製地址"), () => toast("無法複製，請長按地址")); } catch (e) { toast("無法複製，請長按地址"); } return; }
    if (d.v104pay !== undefined) { v104PayStart(d.v104pay); return; }
  }, "住宿");
});
document.addEventListener("submit", function (ev) { const f = ev.target; if (!f || !f.dataset || f.dataset.v104form === undefined) return; ev.preventDefault(); safe(() => v104Save(f), "住宿"); });
document.addEventListener("change", function (ev) {
  const t = ev.target; if (!t || !t.dataset) return;
  if (t.dataset.v104doc !== undefined) { const id = t.dataset.v104doc, h = v104H(id), f = t.files && t.files[0]; if (!f || !h) return;
    const go = () => v80AddDoc(f, { cat: "飯店訂房確認", title: h.zh + " 訂房憑證", date: h.in, who: "both", stayId: id }).then(() => { toast("已存入訂房憑證（只在這支手機）"); rerenderCurrent(); });
    if (typeof docsReady !== "undefined" && !docsReady) docsLoad().then(go); else go(); return; }
  if (t.dataset.v104ph !== undefined) { const [id, kind] = t.dataset.v104ph.split("|"), h = v104H(id), f = t.files && t.files[0]; if (!f || !h) return;
    if (!/^image\//.test(f.type || "image/")) { toast("只接受照片檔"); return; }
    mediaRead(f).then(mediaShrink).then(r => mediaSave({ id: "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: h.zh + (kind === "room" ? " 房間" : " 飯店"), author: "均大／姿大", src: "", license: MEDIA_LICENSES[0], date: "", site: (kind === "room" ? "hotelroom:" : "hotel:") + id, note: kind === "room" ? "房間照片" : "飯店照片", data: r.data, w: r.w, h: r.h, created: new Date().toISOString() }))
      .then(() => { toast("已加入照片"); rerenderCurrent(); }).catch(() => toast("這張照片無法讀取，沒有存入")); return; }
  if (t.name === "cat" && t.form && t.form.getAttribute("id") === "v80ExpForm") { const b = document.getElementById("v104SF"); if (b) { b.hidden = t.value !== "住宿"; if (!b.hidden) v104AutoPick(t.form); } }
  if (t.name === "date" && t.form && t.form.getAttribute("id") === "v80ExpForm") v104AutoPick(t.form, true);
});

/* ---------- 記帳：表單加「哪一間飯店、付款項目」，只在分類是住宿時出現 ---------- */
function v104StayFor(date) { return (DATA.hotels || []).find(h => date >= h.in && date < h.out) || null; }
function v104AutoPick(f, force) { const sel = f.elements.namedItem("stayId"); if (!sel || (sel.value && !force)) return; const dt = (f.elements.namedItem("date") || {}).value || ""; const h = v104StayFor(dt); if (h) sel.value = h.id; }
(function () {
  const fF = v80ExpForm;
  v80ExpForm = function () {
    const h = fF.apply(this, arguments);
    try {
      const e = v80ExpEdit ? (STATE.expenses || []).find(x => x.id === v80ExpEdit) : null, rf = v80ExpRefund ? (STATE.expenses || []).find(x => x.id === v80ExpRefund) : null;
      const base = e || rf, cat = base ? v80Cat(base) : "", sid = base ? (base.stayId || "") : "", sp = e ? (e.stayPay || "") : "";
      const blk = '<div class="v104-sf" id="v104SF"' + (cat === "住宿" ? '' : ' hidden') + '><label class="v81e-lb" for="v104SId">哪一間飯店</label><select id="v104SId" name="stayId"><option value="">（不指定）</option>'
        + (DATA.hotels || []).map(x => '<option value="' + x.id + '"' + (x.id === sid ? ' selected' : '') + '>' + esc(v104Md(x.in) + "–" + v104Md(x.out) + " " + x.zh) + '</option>').join("") + '</select>'
        + '<label class="v81e-lb" for="v104SPay">付款項目</label><select id="v104SPay" name="stayPay"><option value="">（未分類）</option>' + V104_PAY.map(k => '<option' + (k === sp ? ' selected' : '') + '>' + k + '</option>').join("") + '</select>'
        + '<p class="v104-note">只算實際付掉的錢；訂了還沒付的住宿費不要記成支出。</p></div>';
      const k = '<span class="v81e-lb">誰付的錢</span>';
      if (h.indexOf(k) > -1) return h.replace(k, blk + k);
      return h.replace("</form>", blk + "</form>");
    } catch (er) { return h; }
  };
})();
function v104PayStart(id) {
  const h = v104H(id); if (!h) return;
  try { v80ExpEdit = null; v80ExpRefund = null; } catch (e) {}
  setTab("sub", { sub: "expenses" });
  setTimeout(() => {
    const f = document.getElementById("v80ExpForm"); if (!f) return;
    const c = f.querySelector('input[name="cat"][value="住宿"]'); if (c) { c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); }
    const n = f.elements.namedItem("name"); if (n && !n.value) n.value = h.zh + " 住宿";
    const ci = f.elements.namedItem("city"); if (ci) ci.value = String(h.city || "").replace(/\s*[A-Za-z（(].*$/, "");
    const b = document.getElementById("v104SF"); if (b) b.hidden = false;
    const sel = f.elements.namedItem("stayId"); if (sel) sel.value = id;
    f.scrollIntoView({ block: "start" }); const a = f.elements.namedItem("amount"); if (a) a.focus();
  }, 60);
}

/* ---------- 記帳頁：住宿費用明細（放在「各類別」旁） ---------- */
function v104ExpCard() {
  const H = DATA.hotels || []; if (!H.length) return "";
  const G = (typeof LODGING_GROUPS !== "undefined" ? LODGING_GROUPS : []).map(([g, ids]) => g + " " + ids.reduce((a, id) => a + ((v104H(id) || {}).nights || 0), 0) + " 晚").join("、");
  const nights = H.reduce((a, h) => a + (h.nights || 0), 0);
  let ordTwd = 0, ordN = 0, act = 0, unp = 0, unpApprox = false;
  const rows = H.map(h => { const s = v104S(h.id), p = v104Pays(h.id); act += p.actual; if (Number(s.total) > 0) { ordN++; ordTwd += Number(s.totalTwd) || 0; if (p.unpaid !== null) { unp += p.unpaidCur === "TWD" ? p.unpaid : p.unpaid * (Number(s.rate) || 0); if (p.approx || p.unpaidCur !== "TWD") unpApprox = true; } } return [h, s, p]; });
  const one = ([h, s, p]) => {
    const total = Number(s.total) || 0, per = total ? total / (h.nights || 1) : 0, docs = v104Docs(h.id);
    const L = (k, v) => '<div class="v104-kv"><dt>' + k + '</dt><dd>' + v + '</dd></div>';
    return '<details class="v104-xr"><summary><div><b>' + esc(h.zh) + '</b><small>' + v104Md(h.in) + '–' + v104Md(h.out) + '・' + h.nights + ' 晚・' + esc(String(h.city || "").replace(/\s*[A-Za-z].*$/, "")) + '</small></div><span class="v104-xs ' + (p.state === "已付清" ? "ok" : "") + '">' + esc(p.state) + '</span><span class="v104-xa">' + (p.actual ? v80Ntd(p.actual) : (total ? '未付' : '—')) + '</span></summary><dl>'
      + L("訂單金額", total ? esc(v104Fmt(total, s.cur)) + (s.cur !== "TWD" && s.totalTwd ? '（約 ' + v80Ntd(s.totalTwd) + '）' : '') + '<i class="v104-pub">參考，不算花費</i>' : '<span class="pending">待填寫</span>')
      + L("每晚平均", per ? esc(v104Fmt(per, s.cur)) : (h.perNight ? esc(h.perNight) : '<span class="pending">待填寫</span>'))
      + L("實際已付", p.paid.length ? v80Ntd(p.actual) + '（' + p.spend.length + ' 筆）' : '<span class="v104-muted">沒有付款紀錄</span>')
      + (p.unpaid !== null ? L("未付", (p.approx ? '約 ' : '') + esc(v104Fmt(p.unpaid, p.unpaidCur))) : '')
      + Object.keys(p.byType).map(k => L("・" + k, v80Ntd(p.byType[k]))).join("")
      + (p.card ? L("信用卡實際扣款", v80Ntd(p.card)) : '') + (p.refunds ? L("退款", v80Ntd(p.refunds)) : '')
      + (Object.keys(p.payers).length ? L("付款人", Object.entries(p.payers).map(([k, v]) => esc(k) + ' ' + v80Ntd(v)).join("、")) : '')
      + (Object.keys(p.owners).length ? L("分攤", Object.entries(p.owners).map(([k, v]) => esc(k) + ' ' + v80Ntd(v)).join("、")) : '')
      + L("憑證", docs.length ? docs.length + ' 份' : '<span class="v104-muted">沒有</span>')
      + (p.unpaidRecs.length ? L("未付款的紀錄", p.unpaidRecs.length + ' 筆（不計入花費）') : '')
      + '</dl>' + (p.mine.length ? '<div class="v104-recs">' + p.mine.map(x => '<p><span>' + esc(v104Md(x.date)) + '</span>' + esc(x.name) + (x.stayPay ? '・' + esc(x.stayPay) : '') + (x.kind === "refund" ? '・退款' : '') + (x.paid ? '' : '・未付款') + '<b>' + (x.kind === "refund" ? '−' : '') + esc(v104Fmt(x.amount, x.cur)) + '</b></p>').join("") + '</div>' : '')
      + '<div class="row"><button class="ghost" data-v104pay="' + h.id + '">記一筆住宿付款</button><button class="ghost" data-v104goto="' + h.id + '">編輯住宿資料</button></div></details>';
  };
  const loose = (STATE.expenses || []).filter(x => x && x.paid && x.kind === "spend" && v80Cat(x) === "住宿" && !x.stayId);
  return '<div class="card v104-exp" id="v104Exp"><h3>住宿費用明細</h3>'
    + '<p class="v104-note">共 ' + H.length + ' 段、' + nights + ' 晚' + (G ? '（' + esc(G) + '）' : '') + '。訂單金額是參考，<b>不算進花費</b>；實際花費只算下面「已付款」、而且連到飯店的紀錄，和上面的總支出是同一批，不會重複計算。</p>'
    + '<div class="v104-sum"><div><span>訂單金額（' + ordN + '/' + H.length + ' 間已填）</span><b>' + (ordN ? v80Ntd(ordTwd) : '待填寫') + '</b></div><div><span>實際已付</span><b>' + v80Ntd(act) + '</b></div><div><span>未付</span><b>' + (ordN ? (unpApprox ? '約 ' : '') + v80Ntd(unp) : '—') + '</b></div></div>'
    + rows.map(one).join("")
    + (loose.length ? '<p class="v104-note">還有 ' + loose.length + ' 筆住宿支出沒有指定飯店（' + v80Ntd(loose.reduce((a, x) => a + v80Val(x), 0)) + '），已算在總支出裡。按該筆的「編輯」，在「哪一間飯店」選擇後就會出現在對應的飯店。</p>' : '')
    + '</div>';
}
(function () {
  const fB = renderBudget;
  renderBudget = function () {
    v104Apply();
    const h = fB.apply(this, arguments);
    try {
      const t = document.createElement("template"); t.innerHTML = h; const R = t.content;
      const h3 = Array.from(R.querySelectorAll("h3")).find(x => x.textContent.trim() === "各類別"); if (!h3) return h;
      let at = h3.closest(".card"); if (at && at.parentElement && at.parentElement.classList.contains("grid")) at = at.parentElement;
      at.insertAdjacentHTML("afterend", v104ExpCard());
      return t.innerHTML;
    } catch (e) { console.warn("v104", e); return h; }
  };
})();
document.addEventListener("click", function (ev) {
  const t = ev.target.closest && ev.target.closest("[data-v104goto]"); if (!t) return;
  const id = t.dataset.v104goto, h = v104H(id); if (!h) return;
  const d = DATA.itinerary.find(x => x.date === h.in); if (d) activeDay = d.id; v104Open[id] = true; v104Edit = id; setTab("itin");
  setTimeout(() => { const f = document.querySelector('[data-v104form="' + id + '"]'); if (f) f.scrollIntoView({ block: "start" }); }, 60);
});

/* ---------- 今日票券：今晚住宿的憑證 ---------- */
(function () {
  if (typeof v102Page !== "function") return; const fP = v102Page;
  v102Page = function () {
    const h = fP.apply(this, arguments);
    try {
      const d = v102Day(v102Pick()), ho = v104DayHotel(d); if (!ho) return h;
      const docs = (typeof docsReady !== "undefined" && docsReady) ? v104Docs(ho.id).filter(x => x.cat !== "收據") : [];
      const s = v104S(ho.id), sec = '<div class="card v102-sec"><h3>今晚住宿</h3><div class="u85-it"><b>' + esc(ho.zh) + '</b><p class="s">' + v104Md(ho.in) + ' 入住・' + v104Md(ho.out) + ' 退房・訂房編號：' + (s.booking ? '<b class="v102-code">' + esc(s.booking) + '</b>' : '<span class="pending">待填寫</span>') + '</p></div>'
        + (docs.length ? docs.map(typeof v102DocCard === "function" ? v102DocCard : (x => '')).join("") : '<p class="muted">還沒有存入訂房憑證。在每日行程的住宿卡片「完整資訊」裡可以上傳。</p>') + '</div>';
      const k = '<details class="card v102-sec v102-ids"'; return h.indexOf(k) > -1 ? h.replace(k, sec + k) : h;
    } catch (e) { return h; }
  };
})();

/* ---------- 資料一致性檢查：21 晚、日期連續、每日對應正確 ---------- */
(function () {
  if (typeof v80Audit !== "function") return; const fA = v80Audit;
  v80Audit = function () {
    const R = fA();
    try {
      const H = (DATA.hotels || []).slice().sort((a, b) => a.in.localeCompare(b.in));
      const n = id => ((v104H(id) || {}).nights || 0), north = ["h1", "h2", "h3", "h4", "h5"].reduce((a, id) => a + n(id), 0), tot = H.reduce((a, h) => a + (h.nights || 0), 0);
      const gaps = []; for (let i = 1; i < H.length; i++) if (H[i - 1].out !== H[i].in) gaps.push(v104Md(H[i - 1].out) + "≠" + v104Md(H[i].in));
      const nightsOk = H.every(h => Math.round((new Date(h.out) - new Date(h.in)) / 864e5) === h.nights);
      const dayBad = DATA.itinerary.filter(d => { const h = v104DayHotel(d); return h ? !(d.date >= h.in && d.date < h.out) : d.id !== DATA.itinerary[DATA.itinerary.length - 1].id; }).map(d => d.id);
      const ok = tot === 21 && north === 12 && n("h7") === 1 && n("h6") === 8 && !gaps.length && nightsOk && !dayBad.length;
      R.push({ ok, label: "住宿 21 晚：北印度 12、德里過渡 1、果阿 8，日期連續、每天對應正確", detail: "合計 " + tot + " 晚（北印度 " + north + "、德里過渡 " + n("h7") + "、果阿 " + n("h6") + "）" + (gaps.length ? "；日期沒接上：" + gaps.join("、") : "") + (nightsOk ? "" : "；晚數和日期不符") + (dayBad.length ? "；對應不到住宿的日子：" + dayBad.join("、") : ""), level: ok ? "ok" : "err" });
    } catch (e) {}
    return R;
  };
})();

document.head.insertAdjacentHTML("beforeend", '<style id="v104Css">'
  + '.v104{margin:14px 0;border-radius:20px;overflow:hidden;background:#FFFDF8;border:1px solid #E8DCC8;box-shadow:0 6px 20px rgba(31,92,70,.08)}'
  + '.v104-hero{position:relative;margin:0;aspect-ratio:16/10;background:#1F5C46;overflow:hidden}.v104-hero img{width:100%;height:100%;object-fit:cover;display:block}'
  + '.v104-hero figcaption{position:absolute;right:10px;bottom:8px;background:rgba(0,0,0,.45);color:#fff;font-size:11px;padding:2px 8px;border-radius:8px}'
  + '.v104-ph{display:flex;flex-direction:column;justify-content:flex-end;padding:16px 18px;color:#fff;background:linear-gradient(160deg,#1F5C46 0%,#2F7A5B 55%,#C98A1B 140%)}'
  + '.v104-ph svg{position:absolute;inset:auto 0 0 0;width:100%;height:60%}.v104-ph span{position:relative;font-family:"Noto Serif TC","Songti TC",Georgia,serif;font-size:30px;letter-spacing:.08em}.v104-ph small{position:relative;font-size:12px;line-height:1.6;opacity:.92;max-width:28em}'
  + '.v104-body{padding:16px 16px 18px}.v104-k{font-size:12px;letter-spacing:.12em;color:#D9622B;font-weight:700}'
  + '.v104-zh{margin:6px 0 2px;font-family:"Noto Serif TC","Songti TC",Georgia,serif;font-size:23px;line-height:1.3;color:#1F3B32}.v104-en{margin:0 0 8px;font-size:13px;color:#6B5F52;letter-spacing:.02em}'
  + '.v104-warn{margin:6px 0;padding:8px 10px;border-radius:10px;background:#FFF4E5;border:1px solid #F1D3A2;color:#7A4E10;font-size:13px;line-height:1.6}'
  + '.v104-dates{display:grid;grid-template-columns:1fr auto 1fr auto;gap:8px;align-items:center;margin:12px 0 8px;padding:10px 12px;border-radius:14px;background:#F6EFE3}'
  + '.v104-dates>div{display:grid}.v104-dates span{font-size:11px;color:#6B5F52}.v104-dates b{font-size:17px;color:#1F3B32}.v104-dates small{font-size:11px;color:#6B5F52;line-height:1.4}.v104-dates i{font-style:normal;color:#C98A1B}'
  + '.v104-dates .n{text-align:center;padding-left:8px;border-left:1px solid #E2D4BD}.v104-dates .n b{font-size:22px;color:#D9622B}'
  + '.v104-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.v104-chips .c{font-size:12px;padding:3px 10px;border-radius:999px;background:#F1EADF;color:#5E5347}.v104-chips .ok{background:#E1F1E8;color:#1F5C46}.v104-chips .bad{background:#FBE4E0;color:#9B2C1E}'
  + '.v104-money{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}.v104-money>div{display:grid;padding:10px 12px;border-radius:14px;border:1px solid #EADFCB}.v104-money span{font-size:11px;color:#6B5F52}.v104-money b{font-size:16px;color:#1F3B32}.v104-money small{font-size:11px;color:#6B5F52}'
  + '.v104-acts{display:flex;flex-wrap:wrap;gap:8px}.v104-btn{flex:1 1 30%;min-height:48px;display:inline-flex;align-items:center;justify-content:center;border-radius:14px;border:1px solid #D9CBB3;background:#fff;color:#1F3B32;font-size:15px;font-weight:600;text-decoration:none;padding:0 10px}'
  + '.v104-btn.pri{background:#1F5C46;border-color:#1F5C46;color:#fff;flex-basis:100%}.v104-btn.dis{color:#8A7B69;background:#F6EFE3;flex-basis:100%}'
  + '.v104-more{margin-top:14px;border-top:1px solid #EADFCB;padding-top:4px}.v104-more h4{margin:16px 0 6px;font-size:14px;color:#1F5C46;letter-spacing:.06em}.v104-more p{margin:4px 0;font-size:14px;line-height:1.7}'
  + '.v104 dl{margin:0}.v104-kv{display:grid;grid-template-columns:7.5em 1fr;gap:8px;padding:6px 0;border-bottom:1px dashed #EADFCB;font-size:14px}.v104-kv dt{color:#6B5F52}.v104-kv dd{margin:0;word-break:break-word}'
  + '.v104-pub{display:inline-block;margin-left:6px;font-style:normal;font-size:11px;padding:0 6px;border-radius:6px;background:#F6EFE3;color:#7A6A55}'
  + '.v104-note{font-size:12px!important;color:#6B5F52;line-height:1.6!important}.v104-muted{color:#8A7B69;font-size:13px}.v104-tip{padding:8px 10px;border-radius:10px;background:#FDF1E8;border:1px solid #F3CDB1;color:#8A3B12}'
  + '.v104-src{font-size:11px!important;color:#8A7B69;margin-top:14px!important}'
  + '.v104-map iframe{width:100%;aspect-ratio:4/3;border:0;border-radius:14px;background:#EFE4D2}.v104-map button{width:100%;min-height:48px}'
  + '.v104-near{display:flex;flex-wrap:wrap;gap:8px}.v104-near a{min-height:40px;display:inline-flex;align-items:center;padding:0 14px;border-radius:999px;border:1px solid #D9CBB3;background:#fff;color:#1F5C46;text-decoration:none;font-size:14px}'
  + '.v104-dist{list-style:none;margin:6px 0;padding:0}.v104-dist li{display:grid;gap:2px;padding:6px 0;border-bottom:1px dashed #EADFCB;font-size:14px}.v104-dist span{font-size:13px;color:#6B5F52}'
  + '.v104-tl{font-size:13px!important}.v104-tl b{margin-right:6px}'
  + '.v104-up{display:flex;align-items:center;justify-content:center;min-height:48px;margin:6px 0;border:1px dashed #C9B89C;border-radius:14px;color:#1F5C46;font-size:14px;cursor:pointer;text-align:center;padding:0 10px}.v104-up input{position:absolute;opacity:0;width:1px;height:1px}.v104-up.sm{flex:1}'
  + '.v104-phb{gap:8px}.v104-gal{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.v104-gal figure{margin:0}.v104-gal img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px}.v104-gal figcaption{font-size:11px;color:#6B5F52}'
  + '.v104-ed{margin-top:14px;padding:14px;border-radius:16px;background:#F6EFE3}.v104-f{display:grid;gap:4px;margin:8px 0;font-size:13px;color:#5E5347}.v104-f input,.v104-f select,.v104-f textarea{min-height:44px;font-size:16px}'
  + '.v104-g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.v104-g3{display:grid;grid-template-columns:1fr 6em;gap:8px}.v104-g3>label:last-child{grid-column:1/-1}.v104-err{color:#B42318;font-size:14px;min-height:1em}'
  + '.v104-chg{margin:12px 0;padding:14px;border-radius:18px;background:#FDF1E8;border:1px solid #F3CDB1}.v104-chg-h .v104-k{color:#D9622B}'
  + '.v104-chg-r{display:grid;grid-template-columns:3.2em 1fr;gap:8px;align-items:start;margin:8px 0}.v104-chg-r .lb{font-size:12px;font-weight:700;text-align:center;padding:3px 0;border-radius:8px;background:#fff;color:#8A3B12;border:1px solid #F3CDB1}.v104-chg-r .lb.in{color:#1F5C46;border-color:#B9DCC8}'
  + '.v104-chg-r b{display:block;font-size:16px;color:#1F3B32}.v104-chg-r small{font-size:12px;color:#6B5F52}.v104-chg-t p{margin:2px 0;font-size:13px}.v104-chg-t span{display:inline-block;min-width:7.5em;color:#8A3B12}'
  + '.v104-chg .row{margin-top:8px;flex-wrap:wrap;gap:8px}.v104-chg .row>*{min-height:44px}'
  + '.v104-none{padding:16px}.v104-none h3{font-family:"Noto Serif TC",Georgia,serif;margin:6px 0}'
  + '.v104-sf{margin:8px 0 4px;padding:10px 12px;border-radius:12px;background:#F6EFE3}.v104-sf select{width:100%;min-height:44px;font-size:16px}'
  + '.v104-sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}.v104-sum>div{display:grid;padding:8px 10px;border-radius:12px;background:#F6EFE3}.v104-sum span{font-size:11px;color:#6B5F52}.v104-sum b{font-size:15px}'
  + '.v104-xr{border-top:1px solid #EADFCB}.v104-xr>summary{list-style:none;display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;min-height:56px;cursor:pointer;padding:6px 0}.v104-xr>summary::-webkit-details-marker{display:none}'
  + '.v104-xr summary div{display:grid}.v104-xr summary small{font-size:12px;color:#6B5F52}.v104-xs{font-size:11px;padding:2px 8px;border-radius:999px;background:#F1EADF;color:#5E5347}.v104-xs.ok{background:#E1F1E8;color:#1F5C46}.v104-xa{font-weight:700;min-width:5em;text-align:right}'
  + '.v104-recs p{display:grid;grid-template-columns:3.5em 1fr auto;gap:6px;font-size:13px;margin:2px 0}.v104-recs span{color:#6B5F52}'
  + 'body.dark .v104{background:#1B2B27;border-color:#2C3D38}body.dark .v104-zh,body.dark .v104-dates b,body.dark .v104-money b,body.dark .v104-chg-r b{color:#EDE6D6}body.dark .v104-dates,body.dark .v104-ed,body.dark .v104-sf,body.dark .v104-sum>div{background:#22332E}body.dark .v104-btn{background:#22332E;color:#EDE6D6;border-color:#3A4C46}body.dark .v104-btn.pri{background:#2F7A5B}body.dark .v104-chg{background:#2A2420;border-color:#4A3A2E}'
  + '</style>');
