/* V10.8 全站智慧地圖與導航
   ・每日行程最上面「今日探索地圖」（可折疊）：出發飯店、依行程順序編號的景點、順序連線、兩站之間的直線距離與粗估車程、
     下一站導航、返回今晚飯店、今日完整路線（Google Maps）、分享路線給司機。切換日期會跟著換。
   ・時間軸每個地點多一個「地圖」：小地圖、在 Google Maps 查看、導航、複製地址（給司機）、分享地點、已造訪（和「參觀完成」同一筆紀錄）。
   ・地圖頁改成可縮放的互動地圖，8 個圖層：完整路線、每日景點、住宿、神廟與佛教聖地、機場與火車站、生活補給與緊急、已參訪、收藏與照片。
   地圖與導航都不用付費服務：導航用 Google Maps 網址（iPhone 有裝 Google Maps 會直接打開 App），
   站內地圖用 Leaflet（存在網站裡）＋ OpenStreetMap 底圖（標示來源；依使用政策不預先下載、不做離線底圖）。
   座標只用查證過的（私人資料 GEO.108，標示來源與精確度）；查不到的不放圖釘，改用名稱讓 Google Maps 搜尋。
   距離一律寫「直線」；車程只有粗估範圍，不是實際路線或即時路況。飯店沒確定的寫「飯店待確認」，不產生導航。 */
/*@@PRIVATE?:GEO.109@@*/
const V108_GEO = typeof GEO_V108 !== "undefined" && GEO_V108 ? GEO_V108 : { date: "", p: {}, miss: {} };
const V108_LF = "/vendor/leaflet-1.9.4/";
const V108_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const V108_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> 貢獻者';
const V108_TYPE = { temple: ["宗教場所", "#B54708"], buddhist: ["佛教聖地", "#C27A0E"], heritage: ["古蹟", "#1F5C46"], market: ["市集", "#7A4E9E"], ghat: ["河壇", "#2F6FB5"],
  nature: ["自然", "#3F8F5F"], beach: ["海灘", "#1E88A8"], church: ["教堂", "#8A5A44"], museum: ["博物館", "#6B4E9E"], airport: ["機場", "#455A64"], station: ["火車站", "#455A64"], hotel: ["住宿", "#9E2A2B"], place: ["地點", "#6B5F52"] };
const V108_SRC = { W: "維基百科資訊欄座標", WG: "維基百科外部連結的座標", WX: "維基百科舊版條目與 Waymarking 實地 GPS 一致", WM: "Waymarking 實地 GPS", WV: "Wikivoyage", B: "bhaktibharat.com（已用距離說明核對）", LL: "latlong.net 與 aroundus 兩個來源一致", SY: "Sygic 與 findlatitudeandlongitude 兩個來源一致", you: "你們填寫的座標" };
const V108_PREC = { s: "", a: "區域範圍（約略位置）", ap: "機場基準點（不是航廈門口）", you: "" };
let v108DayOpen = false, v108Spot = "", v108Layers = { route: true, spots: true, hotels: true, sacred: false, hubs: true, supply: false, visited: false, fav: false }, v108MapDay = "", v108View = null;
const v108Maps = {};

/* ---------- 基本工具 ---------- */
function v108Geo(key) {
  const g = (V108_GEO.p || {})[key]; if (!g || !isFinite(g[0]) || !isFinite(g[1])) return null;
  return { lat: +g[0], lng: +g[1], prec: g[2] || "s", src: g[3] || "W", area: g[4] || "", web: g[5] || "", type: g[6] || "place" };
}
function v108KnownAddr(k) { return ((V108_GEO.a || {})[k]) || ""; }
function v108Km(a, b) { const R = 6371, r = x => x * Math.PI / 180; const dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
function v108KmTxt(km) { return km < 1 ? Math.round(km * 1000 / 10) * 10 + " 公尺" : (km < 10 ? km.toFixed(1) : Math.round(km)) + " 公里"; }
function v108Min(m) { m = Math.max(5, Math.round(m / 5) * 5); return m < 60 ? m + " 分" : (Math.floor(m / 60) + " 小時" + (m % 60 ? " " + (m % 60) + " 分" : "")); }
/* 粗估：道路通常比直線長 1.3～1.7 倍；市區時速約 12～25 公里，城市之間約 35～55 公里。只給範圍，不是實際路線 */
function v108Est(km) {
  if (km < 0.25) return "很近，步行可到";
  if (km < 0.8) return "步行可到，粗估走路約 " + v108Min(km * 1.3 / 4.5 * 60);
  const city = km < 20, lo = km * 1.3 / (city ? 25 : 55) * 60, hi = km * 1.7 / (city ? 12 : 35) * 60;
  const a = v108Min(lo), b = v108Min(hi);
  return a === b ? "粗估車程約 " + a : "粗估車程 " + a + "～" + b;
}
function v108Search(q) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q); }
function v108Addr(p) {
  if (p.addr) return p.addr;
  const en = String(p.en || "").replace(/\s*—.*$/, "").trim(), area = p.geo ? String(p.geo.area || "").replace(/（.*?）/g, "").trim() : "";
  if (!en) return p.mq || "";
  return area && en.toLowerCase().indexOf(area.split(",")[0].toLowerCase()) < 0 ? en + ", " + area + ", India" : (p.mq || en);
}
function v108Esc(s) { return esc(String(s == null ? "" : s)); }

/* ---------- 飯店 ---------- */
function v108HotelState(h) {
  if (!h) return { k: "none", t: "這天沒有住宿（搭機返台）" };
  const s = v104S(h.id), book = s.bookState || (s.confirmed ? "已確認" : "待確認");
  if (!v104Real(h)) return { k: "tbd", t: "飯店待確認" };
  if (book === "已取消") return { k: "cancel", t: "訂房已取消" };
  if (book === "已確認" || book === "已預訂") return { k: "ok", t: "訂房" + book };
  return { k: "chosen", t: "已選定，訂房狀態待確認" };
}
function v108Hotel(h, role) {
  if (!h) return null;
  const s = v104S(h.id), st = v108HotelState(h), lat = parseFloat(s.lat), lng = parseFloat(s.lng);
  const geo = isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && (lat || lng) ? { lat, lng, prec: "you", src: "you", area: "", web: "", type: "hotel" } : null;
  const pub = (typeof V104_PUB !== "undefined" && V104_PUB[h.id]) || {};
  return { key: "hotel:" + h.id, kind: "hotel", hid: h.id, role, zh: st.k === "tbd" ? "飯店待確認" + (h.city ? "（" + h.city + "）" : "") : h.zh, en: st.k === "tbd" ? "" : (s.nameEn || h.en),
    mq: v104MapQ(h.id), nav: v104Nav(h.id), geo, type: "hotel", st, addr: st.k === "tbd" ? "" : (s.addr || pub.addr || ""), web: s.web || pub.web || "" };
}

/* ---------- 每個活動對應的地點 ---------- */
function v108SlotPlace(d, i) {
  const s = d.slots[i]; if (!s) return null; const text = String(s[1] || "");
  const k = v81xPlace(d, text);
  if (k) { const a = DATA.attractions[k] || {}; const geo = v108Geo(k); return { key: k, kind: "attr", zh: a.zh || k, en: a.en || "", mq: a.mq || a.en || "", geo, type: geo ? geo.type : "place", photo: k, web: geo ? geo.web : "", addr: v108KnownAddr(k) }; }
  const x = typeof v101Info === "function" ? v101Info(d, text) : null; if (!x) return null;
  if (x.spot) { const geo = v108Geo("s:" + x.spot.id); return { key: "s:" + x.spot.id, kind: "spot", zh: x.spot.zh, en: x.spot.en, mq: x.spot.mq || "", geo, type: geo ? geo.type : (x.spot.type || "place"), web: geo ? geo.web : "", addr: v108KnownAddr("s:" + x.spot.id) }; }
  if (x.hub && x.hub.hub) { const H = V101_HUBS[x.hub.hub], geo = v108Geo("h:" + x.hub.hub); return { key: "h:" + x.hub.hub, kind: "hub", zh: H.zh, en: H.en, mq: H.mq, geo, type: H.kind === "station" ? "station" : "airport", web: geo ? geo.web : "", flight: !!x.hub.f }; }
  if (x.hub && x.hub.hotel) return v108Hotel(x.hub.hotel, x.hub.kind);
  return null;
}
function v108Stops(d) {
  const S = [], prev = typeof v101PrevHotel === "function" ? v101PrevHotel(d) : null, tonight = u85Hotel(d);
  const push = (p, t, key) => {
    const last = S[S.length - 1];
    if (last && last.key === p.key) { if (key) last.slotKeys.push(key); if (p.role === "end") last.role = "end"; return; }
    S.push(Object.assign({}, p, { t: t || "", slotKeys: key ? [key] : [] }));
  };
  if (prev) push(v108Hotel(prev, "start"), "出發", null);
  d.slots.forEach((s, i) => { const p = v108SlotPlace(d, i); if (p) push(p, String(s[0] || ""), slotKey(d, i)); });
  if (tonight) push(v108Hotel(tonight, "end"), "今晚", null);
  let n = 0; S.forEach(p => { p.done = p.slotKeys.length > 0 && p.slotKeys.every(k => STATE.done[k]); p.fav = p.slotKeys.some(k => STATE.fav[k]); if (p.kind !== "hotel") p.n = ++n; });
  return S;
}
/* 兩站之間：搭機、搭火車就不算車程 */
function v108Leg(a, b, d) {
  if (!a.geo || !b.geo) return { t: "距離未知（" + ((!a.geo ? a : b).kind === "hotel" ? "飯店還沒有座標" : "有一站座標待確認") + "）", km: null, mode: "road" };
  const km = v108Km(a.geo, b.geo);
  if (a.type === "airport" && b.type === "airport" && km > 100) return { t: "搭機（直線 " + v108KmTxt(km) + "，不是車程）", km, mode: "fly" };
  if (a.type === "station" && b.type === "station") return { t: "搭火車（直線 " + v108KmTxt(km) + "，鐵路距離不同）", km, mode: "train" };
  const e = v108Est(km);
  return { t: "直線 " + v108KmTxt(km) + "｜" + e + (/車程/.test(e) ? "（不是即時路況）" : ""), km, mode: "road" };
}
/* Google Maps 完整路線：手機瀏覽器最多 3 個中途點，所以每段最多 5 站；搭機、搭火車的地方分段 */
function v108Routes(S) {
  const segs = [[]];
  S.forEach((p, i) => { const prev = S[i - 1]; if (prev) { const L = v108Leg(prev, p); if (L.mode === "fly" || L.mode === "train") segs.push([]); } if (p.mq) segs[segs.length - 1].push(p); });
  const out = [];
  segs.forEach(seg => { for (let i = 0; i < seg.length - 1; i += 4) { const part = seg.slice(i, i + 5); if (part.length < 2) continue;
    const mid = part.slice(1, -1).map(p => p.mq);
    out.push({ from: part[0], to: part[part.length - 1], n: part.length, url: "https://www.google.com/maps/dir/?api=1&origin=" + encodeURIComponent(part[0].mq) + "&destination=" + encodeURIComponent(part[part.length - 1].mq)
      + (mid.length ? "&waypoints=" + encodeURIComponent(mid.join("|")) : "") + "&travelmode=driving" }); } });
  return out;
}
function v108StartMin(t) { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || "")); return m ? (+m[1]) * 60 + (+m[2]) : null; }
function v108Next(d, S) {
  const visit = S.filter(p => (p.kind !== "hotel" || p.role === "end") && (p.nav || p.mq));
  if (d.date === todayIndia()) { const now = p0Now().min; const up = visit.find(p => !p.done && (v108StartMin(p.t) == null || v108StartMin(p.t) >= now - 30)); if (up) return up; }
  return visit.find(p => !p.done) || null;
}
function v108Md(d) { return u85Md(d.date); }

/* ---------- 給司機的分享文字 ---------- */
function v108DriverText(d, S) {
  const L = ["均大♾️姿大 " + v108Md(d) + " 行程（給司機 / For the driver）"];
  S.forEach(p => { if (p.kind === "hotel" && p.st && p.st.k === "tbd") { L.push((p.role === "start" ? "Start" : "Hotel") + ": hotel to be confirmed"); return; }
    const nm = (p.en || p.zh), ad = v108Addr(p);
    L.push((p.n ? p.n + ". " : (p.role === "start" ? "Start: " : "Hotel: ")) + (p.t && p.t !== "出發" && p.t !== "今晚" ? p.t + " " : "") + nm + (ad && ad !== nm ? " — " + ad : ""));
    if (p.mq) L.push("   " + v108Search(p.mq)); });
  return L.join("\n");
}
function v108Share(title, text, url) {
  const full = text + (url ? "\n" + url : "");
  try { if (navigator.share) { navigator.share({ title, text: full }).catch(() => {}); return; } } catch (e) {}
  v108Copy(full, "已複製，可以貼給司機");
}
function v108Copy(t, msg) {
  const ok = () => toast(msg || "已複製");
  try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(ok, () => v108CopyBox(t)); return; } } catch (e) {}
  v108CopyBox(t);
}
function v108CopyBox(t) {
  let o = document.getElementById("v108Copy"); if (!o) { o = document.createElement("div"); o.id = "v108Copy"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); document.body.appendChild(o); }
  o.innerHTML = '<div class="v108-cb"><p>無法自動複製，請長按下面的文字複製：</p><textarea readonly rows="8">' + v108Esc(t) + '</textarea><button class="primary" data-v108x="copyclose">關閉</button></div>'; o.hidden = false;
}

/* ---------- 今日探索地圖 ---------- */
function v108DayCard(d) {
  const S = v108Stops(d); if (!S.length) return "";
  const nx = v108Next(d, S), tonight = S.find(p => p.role === "end"), R = v108Routes(S);
  const geoN = S.filter(p => p.geo).length, legs = S.slice(1).map((p, i) => v108Leg(S[i], p)).filter(L => L.mode === "road");
  const kmSum = legs.length && legs.every(L => L.km != null) ? legs.reduce((a, L) => a + L.km, 0) : 0, isToday = d.date === todayIndia();
  if (!S.some(p => p.kind !== "hotel")) return '<section class="card v108-day v108-free" id="v108Card" data-v108d="' + v108Esc(d.id) + '"><span class="v108-t">今日探索地圖</span><p class="v108-note">這天沒有排定要去的地點（' + v108Esc(d.city) + '）。' + (/果阿|Goa/.test(d.city) ? '想出門的話，可以看果阿可選景點。' : '') + '</p><div class="v108-acts"><button type="button" class="v108-b" data-v108x="fullmap" data-v108d="">打開旅行地圖</button></div></section>';
  const hotelBtn = !u85Hotel(d) ? '<span class="v108-b off">今晚搭機返台</span>'
    : (tonight && tonight.nav ? '<a class="v108-b" href="' + v108Esc(tonight.nav) + '" target="_blank" rel="noopener">返回今晚飯店</a>' : '<span class="v108-b off">飯店待確認，沒有導航</span>');
  const stop = (p, i) => {
    const leg = i ? v108Leg(S[i - 1], p) : null, col = (V108_TYPE[p.type] || V108_TYPE.place)[1];
    const tag = p.kind === "hotel" ? '<span class="v108-n h" aria-hidden="true">住</span>' : '<span class="v108-n" style="background:' + col + '" aria-hidden="true">' + p.n + '</span>';
    const quiet = leg && leg.km == null && ((p.kind === "hotel" && !p.geo) || (S[i - 1].kind === "hotel" && !S[i - 1].geo));
    return (leg && !quiet ? '<li class="v108-leg' + (leg.mode && leg.mode !== "road" ? ' t' : '') + '">' + v108Esc(leg.t) + '</li>' : '')
      + '<li class="v108-st' + (p.done ? ' done' : '') + '">' + tag + '<div class="v108-sb"><b>' + v108Esc(p.zh) + (p.done ? ' <span class="v108-ok">已造訪</span>' : '') + '</b>'
      + '<small>' + v108Esc([p.t && !/^(出發|今晚)$/.test(p.t) ? p.t : (p.role === "start" ? "出發" : p.role === "end" ? "今晚住宿" : ""), p.en].filter(Boolean).join("・")) + '</small>'
      + (p.kind === "hotel" && p.st ? '<small class="v108-hs ' + p.st.k + '">' + v108Esc(p.st.t) + '</small>' : '')
      + (!p.geo ? '<small class="v108-nog">' + (p.kind === "hotel" ? (p.st && p.st.k === "tbd" ? "沒有地圖位置" : "地圖位置：用地址導航（還沒有座標）") : "座標待確認，導航用名稱搜尋") + '</small>' : (V108_PREC[p.geo.prec] ? '<small class="v108-nog">' + V108_PREC[p.geo.prec] + '</small>' : ''))
      + '</div><div class="v108-sa">' + (p.nav || p.mq ? '<a href="' + v108Esc(p.nav || navUrl(p.mq)) + '" target="_blank" rel="noopener" aria-label="導航到' + v108Esc(p.zh) + '">導航</a>' : '') + '</div></li>';
  };
  const hotelGap = S.some((p, i) => i && (!p.geo || !S[i - 1].geo) && (p.kind === "hotel" ? !p.geo : !S[i - 1].geo && S[i - 1].kind === "hotel"));
  return '<section class="card v108-day" id="v108Card" data-v108d="' + v108Esc(d.id) + '">'
    + '<div class="v108-hd"><span class="v108-t">今日探索地圖</span><span class="v108-s">' + v108Esc(v108Md(d)) + '・' + S.filter(p => p.kind !== "hotel").length + ' 個地點' + (kmSum ? '・車程直線合計約 ' + v108KmTxt(kmSum) : '') + '</span></div>'
    + '<div class="v108-acts">' + (nx && (nx.nav || nx.mq) ? '<a class="v108-b pri" href="' + v108Esc(nx.nav || navUrl(nx.mq)) + '" target="_blank" rel="noopener">' + (isToday ? '下一站：' : '第一站：') + v108Esc(nx.zh) + '</a>' : '<span class="v108-b off">今天的地點都完成了</span>')
    + hotelBtn + (R.length ? '<a class="v108-b" href="' + v108Esc(R[0].url) + '" target="_blank" rel="noopener">今日完整路線' + (R.length > 1 ? '（第 1 段）' : '') + '</a>' : '')
    + '<button type="button" class="v108-b" data-v108x="share" data-v108d="' + v108Esc(d.id) + '">分享路線給司機</button></div>'
    + '<details class="v108-body" id="v108Day" data-v108d="' + v108Esc(d.id) + '"' + (v108DayOpen ? ' open' : '') + '><summary>展開地圖與完整路線</summary>'
    + '<div class="v108-map" id="v108DayMap" data-v108d="' + v108Esc(d.id) + '" role="region" aria-label="' + v108Esc(v108Md(d)) + ' 的地圖，' + geoN + ' 個地點有座標"></div>'
    + '<p class="v108-note">虛線只表示行程順序，不是實際道路。距離都是直線；車程是粗估範圍，實際請按「導航」用 Google Maps 查看。' + (geoN < S.length ? '有 ' + (S.length - geoN) + ' 個地點沒有座標，沒有出現在地圖上。' : '') + (hotelGap ? '飯店還沒有座標，所以和飯店之間不顯示距離。' : '') + '</p>'
    + '<ol class="v108-list">' + S.map(stop).join("") + '</ol>'
    + (R.length > 1 ? '<div class="v108-segs"><b>今日完整路線（Google Maps 每段最多 5 站）</b>' + R.map((r, i) => '<a href="' + v108Esc(r.url) + '" target="_blank" rel="noopener">第 ' + (i + 1) + ' 段：' + v108Esc(r.from.zh) + ' → ' + v108Esc(r.to.zh) + '（' + r.n + ' 站）</a>').join("") + '</div>' : '')
    + '</details></section>';
}

/* ---------- Leaflet 載入與地圖 ---------- */
let v108LP = null;
function v108Leaflet() {
  if (window.L && window.L.map) return Promise.resolve(window.L);
  if (v108LP) return v108LP;
  v108LP = new Promise((res, rej) => {
    if (!document.getElementById("v108LfCss")) { const c = document.createElement("link"); c.id = "v108LfCss"; c.rel = "stylesheet"; c.href = V108_LF + "leaflet.css"; document.head.appendChild(c); }
    const s = document.createElement("script"); s.src = V108_LF + "leaflet.js"; s.onload = () => window.L ? res(window.L) : rej(new Error("leaflet")); s.onerror = () => { v108LP = null; rej(new Error("leaflet")); }; document.head.appendChild(s);
  });
  return v108LP;
}
function v108Kill(id) { const m = v108Maps[id]; if (m) { try { m.remove(); } catch (e) {} delete v108Maps[id]; } }
function v108Base(L, el, opt) {
  v108Kill(el.id);
  const m = L.map(el, Object.assign({ zoomControl: true, attributionControl: true, scrollWheelZoom: false }, opt || {}));
  const tl = L.tileLayer(V108_TILES, { maxZoom: 19, attribution: V108_ATTR, crossOrigin: false });
  let fails = 0; tl.on("tileerror", () => { if (++fails === 3) { const n = document.createElement("div"); n.className = "v108-off"; n.textContent = "底圖載入不了（可能沒有網路）。地點、順序和導航按鈕仍可使用。"; el.appendChild(n); } });
  tl.addTo(m); v108Maps[el.id] = m; m.v108Tiles = tl; return m;
}
function v108Pin(L, p, label) {
  const col = (V108_TYPE[p.type] || V108_TYPE.place)[1];
  return L.marker([p.geo.lat, p.geo.lng], { icon: L.divIcon({ className: "v108-pin", html: '<span style="background:' + col + '">' + v108Esc(label) + '</span>', iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14] }), title: p.zh, keyboard: true });
}
function v108Popup(p, extra) {
  const ph = p.photo && typeof v85Attr === "function" ? v85Attr(p.photo) : null;
  return '<div class="v108-pop">' + (ph ? '<img src="' + v108Esc(v85Src(ph.f)) + '" alt="' + v108Esc(p.zh) + '" loading="lazy">' : '')
    + '<b>' + v108Esc(p.zh) + '</b>' + (p.en ? '<small>' + v108Esc(p.en) + '</small>' : '') + (extra || '')
    + (p.geo && V108_PREC[p.geo.prec] ? '<small class="v108-nog">' + V108_PREC[p.geo.prec] + '</small>' : '')
    + '<div class="v108-pa">' + (p.nav || p.mq ? '<a href="' + v108Esc(p.nav || navUrl(p.mq)) + '" target="_blank" rel="noopener">導航</a>' : '')
    + (p.mq ? '<a href="' + v108Esc(v108Search(p.mq)) + '" target="_blank" rel="noopener">Google Maps</a>' : '') + '</div>'
    + (ph && typeof v85Credit === "function" ? '<small class="v108-cr">照片：' + v85Credit(ph.f) + '</small>' : '') + '</div>';
}
function v108InitDay() {
  const det = document.getElementById("v108Day"), el = document.getElementById("v108DayMap"); if (!det || !el || !det.open) return;
  const d = DATA.itinerary.find(x => x.id === el.dataset.v108d); if (!d) return;
  if (v108Maps[el.id] && v108Maps[el.id].getContainer() === el) { v108Maps[el.id].invalidateSize(); return; }
  v108Leaflet().then(L => {
    if (!document.body.contains(el)) return;
    const S = v108Stops(d), G = S.filter(p => p.geo); const m = v108Base(L, el);
    if (!G.length) { m.setView([22.5, 80], 4); const n = document.createElement("div"); n.className = "v108-off"; n.textContent = "這天的地點都還沒有座標，請用下面的導航按鈕。"; el.appendChild(n); el.dataset.pins = "0"; return; }
    G.forEach(p => v108Pin(L, p, p.kind === "hotel" ? "住" : String(p.n)).addTo(m).bindPopup(v108Popup(p, '<small>' + v108Esc(p.t || "") + '</small>')));
    /* 順序連線：同一天、不跨搭機的部分 */
    let seg = []; const segs = [seg];
    S.forEach((p, i) => { if (i && (v108Leg(S[i - 1], p).mode === "fly")) { seg = []; segs.push(seg); } if (p.geo) seg.push([p.geo.lat, p.geo.lng]); });
    segs.forEach(s => { if (s.length > 1) L.polyline(s, { color: "#C27A0E", weight: 3, opacity: .85, dashArray: "6 8" }).addTo(m); });
    const near = G.filter(p => p.type !== "airport" || G.length < 3), B = L.latLngBounds((near.length ? near : G).map(p => [p.geo.lat, p.geo.lng]));
    if (G.length === 1) m.setView(B.getCenter(), 15); else m.fitBounds(B, { padding: [28, 28], maxZoom: 16 });
    el.dataset.pins = String(G.length);
  }).catch(() => { el.innerHTML = '<div class="v108-off">地圖程式載入不了（可能沒有網路，而且這台手機還沒存過地圖程式）。下面的地點和導航按鈕仍可使用。</div>'; });
}
/* 自己處理展開／收起（記住狀態；換日期、重畫畫面後維持） */
document.addEventListener("click", function (ev) {
  const sm = ev.target.closest && ev.target.closest("#v108Day > summary"); if (!sm) return;
  ev.preventDefault(); ev.stopPropagation();
  const det = sm.parentElement; v108DayOpen = !det.open; det.open = v108DayOpen;
  if (v108DayOpen) setTimeout(v108InitDay, 0); else v108Kill("v108DayMap");
}, true);

/* ---------- 時間軸每個地點：地圖與工具 ---------- */
function v108SpotPanel(d, i) {
  const p = v108SlotPlace(d, i); if (!p) return "";
  const key = slotKey(d, i), done = !!STATE.done[key], addr = v108Addr(p);
  const ph = p.photo && typeof v85Attr === "function" ? v85Attr(p.photo) : null;
  return '<div class="v108-sp" id="v108sp-' + v108Esc(key) + '">'
    + (p.geo ? '<div class="v108-mini" id="v108mini-' + v108Esc(key) + '" data-key="' + v108Esc(key) + '" data-v108d="' + v108Esc(d.id) + '" data-i="' + i + '" role="region" aria-label="' + v108Esc(p.zh) + ' 的位置"></div>' : '<p class="v108-nog">這個地點的座標待確認，沒有小地圖；導航和 Google Maps 會用名稱搜尋。' + (V108_GEO.miss && V108_GEO.miss[p.key] ? '（' + v108Esc(V108_GEO.miss[p.key]) + '）' : '') + '</p>')
    + '<dl class="v108-kv"><dt>名稱</dt><dd>' + v108Esc(p.zh) + (p.en ? '<br><span lang="en">' + v108Esc(p.en) + '</span>' : '') + '</dd>'
    + (addr ? '<dt>給司機看</dt><dd lang="en">' + v108Esc(addr) + '</dd>' : '')
    + (p.kind === "hotel" && p.st ? '<dt>狀態</dt><dd>' + v108Esc(p.st.t) + '</dd>' : '')
    + (p.geo ? '<dt>座標</dt><dd>' + p.geo.lat.toFixed(5) + ', ' + p.geo.lng.toFixed(5) + '<small>（' + v108Esc(V108_SRC[p.geo.src] || p.geo.src) + (V108_PREC[p.geo.prec] ? '；' + V108_PREC[p.geo.prec] : '') + '）</small></dd>' : '')
    + (p.web ? '<dt>官方網站</dt><dd><a href="' + v108Esc(p.web) + '" target="_blank" rel="noopener">' + v108Esc(p.web.replace(/^https?:\/\//, "")) + '</a></dd>' : '')
    + '<dt>Place ID</dt><dd>沒有取得（需要 Google 付費服務，沒有啟用）</dd></dl>'
    + (ph && typeof v85Credit === "function" ? '<small class="v108-cr">上方照片：' + v85Credit(ph.f) + '</small>' : '')
    + '<div class="v108-tools">' + (p.mq ? '<a href="' + v108Esc(v108Search(p.mq)) + '" target="_blank" rel="noopener">在 Google Maps 查看</a>' : '')
    + (p.nav || p.mq ? '<a href="' + v108Esc(p.nav || navUrl(p.mq)) + '" target="_blank" rel="noopener">導航</a>' : '')
    + (addr ? '<button type="button" data-v108x="copy" data-t="' + v108Esc(addr) + '">複製地址</button>' : '')
    + (p.mq ? '<button type="button" data-v108x="sharep" data-t="' + v108Esc(p.zh + (p.en ? "（" + p.en + "）" : "")) + '" data-u="' + v108Esc(v108Search(p.mq)) + '">分享地點</button>' : '')
    + (p.kind !== "hotel" ? '<button type="button" class="' + (done ? 'on' : '') + '" data-v108x="visit" data-key="' + v108Esc(key) + '" aria-pressed="' + done + '">' + (done ? '✓ 已造訪' : '標記已造訪') + '</button>' : '')
    + '</div></div>';
}
function v108InitMini(el) {
  const d = DATA.itinerary.find(x => x.id === el.dataset.v108d); if (!d) return; const p = v108SlotPlace(d, +el.dataset.i); if (!p || !p.geo) return;
  v108Leaflet().then(L => { if (!document.body.contains(el)) return; const m = v108Base(L, el, { dragging: true, zoomControl: true });
    m.setView([p.geo.lat, p.geo.lng], p.geo.prec === "s" ? 16 : (p.geo.prec === "ap" ? 13 : 14)); v108Pin(L, p, "●").addTo(m); el.dataset.pins = "1"; })
    .catch(() => { el.innerHTML = '<div class="v108-off">地圖程式載入不了（可能沒有網路）。</div>'; });
}
(function () {
  const fT = v81xTimeline;
  v81xTimeline = function (d, isToday, cn) {
    const h = fT(d, isToday, cn);
    try {
      const t = document.createElement("template"); t.innerHTML = h; let ch = false;
      d.slots.forEach((s, i) => {
        const key = slotKey(d, i), li = t.content.querySelector('[id="v81x-' + key.replace(/"/g, "") + '"]'); if (!li) return;
        const p = v108SlotPlace(d, i); if (!p || (p.kind === "hotel" && p.st && p.st.k === "tbd")) return;
        const open = v108Spot === key;
        const btn = '<button type="button" class="v108-mb" data-v108spot="' + v108Esc(key) + '" aria-expanded="' + open + '">' + (open ? '收起地圖' : '地圖') + '</button>';
        let row = li.querySelector(".v81x-row");
        if (!row) { const top = li.querySelector(".v81x-top"); if (!top) return; top.insertAdjacentHTML("afterend", '<div class="v81x-row"></div>'); row = li.querySelector(".v81x-row"); }
        row.insertAdjacentHTML("beforeend", btn);
        if (open) row.insertAdjacentHTML("afterend", v108SpotPanel(d, i));
        ch = true;
      });
      return ch ? t.innerHTML : h;
    } catch (e) { console.warn("v108", e); return h; }
  };
})();

/* 每日行程：地圖卡放在最上面（換飯店提醒之後） */
(function () {
  const fR = renderItinerary;
  renderItinerary = function () {
    const h = fR.apply(this, arguments);
    try {
      const d = DATA.itinerary.find(x => x.id === activeDay) || DATA.itinerary[0]; const card = v108DayCard(d); if (!card) return h;
      const t = document.createElement("template"); t.innerHTML = h; const R = t.content;
      const chg = R.querySelector(".v104-chg"), hero = R.querySelector(".v81x-hero"), tl = R.querySelector(".v81x-tl");
      const at = chg || hero; if (at) at.insertAdjacentHTML("afterend", card); else if (tl) tl.insertAdjacentHTML("beforebegin", card); else return h;
      setTimeout(v108AfterRender, 0);
      return t.innerHTML;
    } catch (e) { console.warn("v108", e); return h; }
  };
})();
function v108AfterRender() {
  Object.keys(v108Maps).forEach(id => { const m = v108Maps[id]; if (!m || !document.body.contains(m.getContainer())) v108Kill(id); });
  v108InitDay();
  document.querySelectorAll(".v108-mini").forEach(el => { if (!v108Maps[el.id] || v108Maps[el.id].getContainer() !== el) v108InitMini(el); });
  const fm = document.getElementById("v108Full"); if (fm && (!v108Maps[fm.id] || v108Maps[fm.id].getContainer() !== fm)) v108InitFull();
}

/* ---------- 整趟旅行：所有地點 ---------- */
function v108All() {
  const P = {}, order = [];
  DATA.itinerary.forEach(d => { v108Stops(d).forEach(p => {
    if (p.kind === "hotel") { if (!P[p.key]) { P[p.key] = Object.assign({}, p, { days: [] }); order.push(p.key); } if (!P[p.key].days.some(x => x.d === d.id)) P[p.key].days.push({ d: d.id, date: d.date, t: p.role === "start" ? "出發" : "住宿" }); return; }
    if (!P[p.key]) { P[p.key] = Object.assign({}, p, { days: [], slotKeys: [] }); order.push(p.key); }
    const q = P[p.key]; q.days.push({ d: d.id, date: d.date, t: p.t }); q.slotKeys = q.slotKeys.concat(p.slotKeys);
  }); });
  /* 果阿可選景點：不在固定行程裡，但有座標的也放進來 */
  Object.keys(DATA.attractions || {}).forEach(k => { if (P[k]) return; const geo = v108Geo(k); if (!geo) return; const a = DATA.attractions[k];
    P[k] = { key: k, kind: "attr", zh: a.zh || k, en: a.en || "", mq: a.mq || a.en || "", geo, type: geo.type, photo: k, web: geo.web, addr: v108KnownAddr(k), days: [], slotKeys: [], optional: true }; order.push(k); });
  const ph = {}; (typeof mediaCache !== "undefined" ? mediaCache : []).forEach(x => { if (x && x.site) ph[x.site] = (ph[x.site] || 0) + 1; });
  return order.map(k => { const p = P[k]; p.visited = p.slotKeys && p.slotKeys.some(s => STATE.done[s]); p.faved = p.slotKeys && p.slotKeys.some(s => STATE.fav[s]);
    p.photos = (ph[p.key] || 0) + (ph[p.key.replace(/^s:/, "")] || 0) + (p.slotKeys || []).reduce((a, s) => a + (ph["slot:" + s] || 0), 0); return p; });
}
const V108_LAYERS = [["route", "完整路線"], ["spots", "每日景點"], ["hotels", "住宿"], ["sacred", "神廟與佛教聖地"], ["hubs", "機場與火車站"], ["supply", "生活補給與緊急"], ["visited", "已參訪"], ["fav", "收藏與照片"]];
function v108DayLabel(x) { const d = DATA.itinerary.find(y => y.id === x.d); return d ? v108Md(d) + "（第 " + (DATA.itinerary.indexOf(d) + 1) + " 天）" + (x.t && !/^(出發|住宿)$/.test(x.t) ? " " + x.t : (x.t ? " " + x.t : "")) : ""; }
function v108InLayer(p, k) {
  if (k === "spots") return (p.kind === "attr" || p.kind === "spot") && (!v108MapDay || p.days.some(x => x.d === v108MapDay)) && (!p.optional || !v108MapDay);
  if (k === "hotels") return p.kind === "hotel" && p.st && p.st.k !== "tbd";
  if (k === "sacred") return /^(temple|buddhist|ghat)$/.test(p.type);
  if (k === "hubs") return p.kind === "hub";
  if (k === "visited") return !!p.visited;
  if (k === "fav") return !!(p.faved || p.photos);
  return false;
}
function v108FullPage() {
  const A = v108All(), on = k => !!v108Layers[k];
  const shown = A.filter(p => V108_LAYERS.some(([k]) => on(k) && v108InLayer(p, k)));
  const noGeo = shown.filter(p => !p.geo), hotels = A.filter(p => p.kind === "hotel");
  const chip = ([k, l]) => '<button type="button" class="' + (on(k) ? 'on' : '') + '" data-v108layer="' + k + '" aria-pressed="' + on(k) + '">' + v108Esc(l) + '</button>';
  const dayOpt = '<option value="">全部日期</option>' + DATA.itinerary.map((d, i) => '<option value="' + d.id + '"' + (v108MapDay === d.id ? ' selected' : '') + '>' + v108Md(d) + '（第 ' + (i + 1) + ' 天）' + v108Esc(d.city) + '</option>').join("");
  const cnt = { visited: A.filter(p => p.visited).length, fav: A.filter(p => p.faved || p.photos).length };
  return '<h2>旅行地圖</h2>'
    + '<div class="card v108-full"><div class="v108-layers" role="group" aria-label="地圖圖層">' + V108_LAYERS.map(chip).join("") + '</div>'
    + '<label class="v108-dsel"><span>每日景點：</span><select id="v108MapDay">' + dayOpt + '</select></label>'
    + '<div class="v108-map big" id="v108Full" role="region" aria-label="整趟旅行的互動地圖"></div>'
    + '<p class="v108-note">底圖 © OpenStreetMap 貢獻者。線只表示行程順序，不是道路。座標來源：' + (V108_GEO.date ? '維基百科（' + v108Esc(V108_GEO.date) + ' 查證）' : '還沒有載入地點資料') + '；查不到的地點沒有放圖釘，列在下面用名稱導航。</p>'
    + (on("visited") && !cnt.visited ? '<p class="v108-note">還沒有已參訪的地點：在時間軸勾選完成，或在地點的「地圖」按「標記已造訪」。</p>' : '')
    + (on("fav") && !cnt.fav ? '<p class="v108-note">還沒有收藏或照片：在時間軸按「☆ 收藏」，或在地點加入照片。</p>' : '')
    + '</div>'
    + (on("hotels") ? '<div class="card"><h3>住宿</h3>' + hotels.map(p => '<div class="v108-li"><div><b>' + v108Esc(p.zh) + '</b><small>' + v108Esc(p.days.filter(x => x.t === "住宿").map(x => DATA.itinerary.find(y => y.id === x.d)).filter(Boolean).map(d => v108Md(d)).join("、")) + '</small><small class="v108-hs ' + p.st.k + '">' + v108Esc(p.st.t) + (p.geo ? '' : (p.st.k === "tbd" ? '' : '・還沒有座標，用地址導航')) + '</small></div>'
      + (p.nav ? '<a href="' + v108Esc(p.nav) + '" target="_blank" rel="noopener">導航</a>' : '<span class="v108-b off">沒有導航</span>') + '</div>').join("")
      + '<p class="v108-note">飯店確定後，在每日行程的「今晚住哪裡」填地址或座標（Google Maps 長按飯店位置就能複製座標），地圖就會出現飯店圖釘。</p></div>' : '')
    + (on("supply") ? v108SupplyHtml() : '')
    + (noGeo.length ? '<details class="card"><summary><b>沒有座標的地點（' + noGeo.length + '）：用名稱導航</b></summary>' + noGeo.map(p => '<div class="v108-li"><div><b>' + v108Esc(p.zh) + '</b><small>' + v108Esc(p.days.map(v108DayLabel).join("、")) + '</small></div>' + (p.nav || p.mq ? '<a href="' + v108Esc(p.nav || navUrl(p.mq)) + '" target="_blank" rel="noopener">導航</a>' : '') + '</div>').join("") + '</details>' : '')
    + v108OfflineHtml()
    + (typeof flightLegsHtml === "function" ? flightLegsHtml() : '');
}
function v108SupplyHtml() {
  const c = v108View && v108View.c ? v108View.c : null;
  const near = (q, l) => c ? '<a href="' + v108Esc(v108Search(q + " near " + c[0].toFixed(4) + "," + c[1].toFixed(4))) + '" target="_blank" rel="noopener">' + l + '</a>' : '';
  return '<div class="card v108-sup"><h3>生活補給與緊急服務</h3>'
    + '<p class="v108-note">醫院、藥局、ATM 沒有可靠的免費位置資料，所以這一層不放圖釘；按下面的按鈕，會用 Google Maps 搜尋你目前地圖中心附近。</p>'
    + (c ? '<div class="v108-tools">' + near("hospital", "醫院") + near("pharmacy", "藥局") + near("ATM", "ATM") + near("supermarket", "超市") + near("police station", "警察局") + '</div>' : '<p class="v108-note">打開地圖後就能搜尋附近。</p>')
    + '<p><b>印度緊急電話 112</b>（警察、消防、救護車）　<button type="button" data-go="sub" data-sub="emergency">打開緊急求助</button></p>'
    + (typeof V80_TECC !== "undefined" ? V80_TECC.map(t => '<div class="v108-li"><div><b>' + v108Esc(t.name) + '</b><small lang="en">' + v108Esc(t.addr) + '</small></div><a href="' + v108Esc(navUrl(t.addr)) + '" target="_blank" rel="noopener">導航</a></div>').join("") : '')
    + '</div>';
}
function v108OfflineHtml() {
  return '<details class="card v108-offl"><summary><b>沒有網路時怎麼辦？（Google Maps 離線地圖）</b></summary>'
    + '<p>這個網站的地點名稱、地址、座標和行程順序存在手機裡，沒有網路也看得到；但<b>站內地圖的底圖需要網路</b>，沒有離線底圖，也不能離線導航。</p>'
    + '<p><b>出發前在 Google Maps App 下載離線地圖（iPhone）：</b></p><ol><li>連上網路，打開 Google Maps App（不要用無痕模式）。</li><li>點右上角的個人頭像 →「離線地圖」。</li><li>點「選取自己的地圖」，把方框移到要去的城市（德里、齋浦爾、阿格拉、瓦拉納西、菩提伽耶、果阿可以分開下載）。</li><li>點「下載」。</li></ol>'
    + '<p class="v108-note">離線時 Google Maps 只能開車導航，沒有步行、大眾運輸和即時路況；離線地圖會過期，出發前幾天再更新一次比較保險。</p></details>';
}
function v108InitFull() {
  const el = document.getElementById("v108Full"); if (!el) return;
  v108Leaflet().then(L => {
    if (!document.body.contains(el)) return;
    const A = v108All(), m = v108Base(L, el); const on = k => !!v108Layers[k]; let pins = 0; const bnd = [];
    if (on("route")) DATA.itinerary.forEach((d, i) => { let seg = []; const segs = [seg]; const S = v108Stops(d);
      S.forEach((p, j) => { if (j && v108Leg(S[j - 1], p).mode === "fly") { seg = []; segs.push(seg); } if (p.geo) seg.push([p.geo.lat, p.geo.lng]); });
      segs.forEach(s => { if (s.length > 1) L.polyline(s, { color: i % 2 ? "#C27A0E" : "#1F5C46", weight: 2.5, opacity: .75, dashArray: "5 7" }).addTo(m); }); });
    const seen = {};
    A.forEach(p => {
      if (!p.geo || seen[p.key]) return;
      const ly = V108_LAYERS.filter(([k]) => on(k) && v108InLayer(p, k)).map(([k]) => k); if (!ly.length) return; seen[p.key] = 1;
      const lab = p.kind === "hotel" ? "住" : p.kind === "hub" ? (p.type === "station" ? "車" : "機") : p.visited ? "✓" : p.faved ? "★" : p.optional ? "·" : "";
      const days = p.days.length ? '<small>' + v108Esc(p.days.slice(0, 3).map(v108DayLabel).join("、")) + (p.days.length > 3 ? " 等" : "") + '</small><div class="v108-pa">' + p.days.slice(0, 2).map(x => '<button type="button" data-v108x="day" data-v108d="' + v108Esc(x.d) + '">打開 ' + v108Esc(v108DayLabel({ d: x.d })) + ' 行程</button>').join("") + '</div>' : (p.optional ? '<small>果阿可選景點（沒有排進固定行程）</small>' : '');
      v108Pin(L, p, lab).addTo(m).bindPopup(v108Popup(p, days + (p.visited ? '<small class="v108-ok">已參訪</small>' : '') + (p.photos ? '<small>你們的照片 ' + p.photos + ' 張</small>' : '')));
      pins++; bnd.push([p.geo.lat, p.geo.lng]);
    });
    const india = bnd.filter(b => b[1] < 100);
    if (v108View && v108View.z) m.setView(v108View.c, v108View.z); else if (india.length > 1) m.fitBounds(india, { padding: [20, 20] }); else m.setView([23, 80], 5);
    if (!v108View) { const c0 = m.getCenter(); v108View = { c: [c0.lat, c0.lng], z: 0 }; const sp0 = document.querySelector(".v108-sup"); if (sp0) sp0.outerHTML = v108SupplyHtml(); }
    m.on("moveend", () => { const c = m.getCenter(); v108View = { c: [c.lat, c.lng], z: m.getZoom() }; const sp = document.querySelector(".v108-sup"); if (sp) sp.outerHTML = v108SupplyHtml(); });
    el.dataset.pins = String(pins);
  }).catch(() => { el.innerHTML = '<div class="v108-off">地圖程式載入不了（可能沒有網路，而且這台手機還沒存過地圖程式）。下面的清單和導航仍可使用。</div>'; });
}
renderMap = function () { setTimeout(v108AfterRender, 0); return safe(() => v108FullPage(), "地圖"); };

/* ---------- 按鈕 ---------- */
document.addEventListener("click", function (ev) {
  const b = ev.target.closest && ev.target.closest("[data-v108x],[data-v108spot],[data-v108layer]"); if (!b) return;
  if (b.dataset.v108spot !== undefined) { ev.preventDefault(); const k = b.dataset.v108spot; v108Spot = v108Spot === k ? "" : k; Object.keys(v108Maps).forEach(id => { if (/^v108mini-/.test(id)) v108Kill(id); }); rerenderCurrent(); setTimeout(() => { const p = document.getElementById("v108sp-" + k); if (p) p.scrollIntoView({ block: "nearest" }); }, 60); return; }
  if (b.dataset.v108layer) { ev.preventDefault(); const k = b.dataset.v108layer; v108Layers[k] = !v108Layers[k]; v108Kill("v108Full"); rerenderCurrent(); return; }
  const a = b.dataset.v108x; ev.preventDefault();
  safe(() => {
    if (a === "copy") v108Copy(b.dataset.t, "已複製地址，可以貼給司機");
    else if (a === "sharep") v108Share(b.dataset.t, b.dataset.t, b.dataset.u);
    else if (a === "share") { const d = DATA.itinerary.find(x => x.id === b.dataset.v108d); if (d) v108Share("均大♾️姿大 " + v108Md(d) + " 行程", v108DriverText(d, v108Stops(d))); }
    else if (a === "copyclose") { const o = document.getElementById("v108Copy"); if (o) o.hidden = true; }
    else if (a === "day") { activeDay = b.dataset.v108d; v108DayOpen = true; setTab("itin"); }
    else if (a === "fullmap") { v108MapDay = b.dataset.v108d || ""; v108Layers.spots = true; v108View = null; v108Kill("v108Full"); setTab("map"); }
    else if (a === "visit") {
      const k = b.dataset.key, on = !STATE.done[k]; STATE.done[k] = on;
      if (saveState(on ? "已標記已造訪" : "已取消已造訪") === false) STATE.done[k] = !on;
      rerenderCurrent();
    }
  }, "地圖");
});
document.addEventListener("change", function (ev) { const t = ev.target; if (t && t.id === "v108MapDay") { v108MapDay = t.value; if (!v108Layers.spots) v108Layers.spots = true; v108Kill("v108Full"); v108View = null; rerenderCurrent(); } });

document.head.insertAdjacentHTML("beforeend", '<style id="v108Css">'
  + '.v108-hd{display:grid;gap:2px}.v108-body>summary{list-style:none;cursor:pointer;min-height:46px;display:flex;align-items:center;justify-content:center;border-radius:14px;background:#F7F1E6;color:#1F5C46;font-weight:700;font-size:14px}.v108-body>summary::-webkit-details-marker{display:none}.v108-body>summary:after{content:" ▾"}.v108-body[open]>summary:after{content:" ▴"}.v108-body[open]>summary{margin-bottom:10px}body.dark .v108-body>summary{background:#22332E;color:#EDE6D6}'
  + '.v108-free{display:grid;gap:4px}.v108-day>summary{list-style:none;cursor:pointer;display:flex;flex-direction:column;gap:2px;min-height:48px;justify-content:center}.v108-day>summary::-webkit-details-marker{display:none}'
  + '.v108-day>summary:after{content:"展開地圖 ▾";font-size:12px;color:#C27A0E;font-weight:700}.v108-day[open]>summary:after{content:"收起 ▴"}'
  + '.v108-t{font-family:"Noto Serif TC",Georgia,serif;font-size:19px;font-weight:800;color:#1F5C46}.v108-s{font-size:13px;color:#6B5F52}'
  + '.v108-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.v108-b{display:flex;align-items:center;justify-content:center;text-align:center;min-height:46px;padding:6px 10px;border-radius:14px;border:1px solid #D9CBB3;background:#fff;color:#1F5C46;font-weight:700;font-size:14px;text-decoration:none;line-height:1.3}'
  + '.v108-b.pri{grid-column:1/-1;background:#1F5C46;border-color:#1F5C46;color:#fff}.v108-b.off{color:#8A7B69;background:#F4EEE4;font-weight:500}'
  + '.v108-map{height:300px;border-radius:16px;overflow:hidden;border:1px solid #E6DAC6;background:#EFE8DC;position:relative;z-index:0}.v108-map.big{height:62vh;min-height:360px}'
  + '.v108-off{position:absolute;left:8px;right:8px;bottom:8px;z-index:500;background:rgba(255,253,248,.95);border-radius:10px;padding:8px 10px;font-size:13px;color:#6B5F52}'
  + '.v108-note{font-size:12px;color:#6B5F52;line-height:1.6;margin:8px 0}'
  + '.v108-list{list-style:none;margin:8px 0 0;padding:0}.v108-st{display:flex;gap:10px;align-items:flex-start;padding:8px 0}.v108-st.done .v108-sb b{color:#6B8F7D}'
  + '.v108-n{flex:0 0 28px;height:28px;border-radius:50%;color:#fff;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center}.v108-n.h{background:#9E2A2B}'
  + '.v108-sb{flex:1;min-width:0;display:grid;gap:2px}.v108-sb b{font-size:15px}.v108-sb small{font-size:12px;color:#6B5F52}.v108-nog{color:#8A7B69!important;font-size:12px}'
  + '.v108-hs{font-weight:700}.v108-hs.tbd,.v108-hs.cancel{color:#B54708!important}.v108-hs.ok{color:#1F5C46!important}.v108-hs.chosen{color:#8A6A1F!important}'
  + '.v108-ok{display:inline-block;font-size:11px;font-weight:700;color:#1F5C46;background:#E3F0E8;border-radius:999px;padding:1px 8px}'
  + '.v108-sa a{display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:12px;border:1px solid #D9CBB3;color:#1F5C46;font-weight:700;text-decoration:none;font-size:14px}'
  + '.v108-leg{margin-left:13px;padding:2px 0 2px 22px;border-left:2px dashed #E0C48F;font-size:12px;color:#8A6A1F}.v108-leg.t{color:#2F6FB5;border-left-color:#9DBFE6}'
  + '.v108-segs{display:grid;gap:6px;margin-top:10px}.v108-segs b{font-size:13px}.v108-segs a{min-height:44px;display:flex;align-items:center;padding:0 12px;border-radius:12px;background:#F7F1E6;color:#1F5C46;font-weight:600;text-decoration:none;font-size:14px}'
  + '.v108-pin{background:none;border:0}.v108-pin span{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;color:#fff;font-weight:800;font-size:13px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)}'
  + '.v108-pop{display:grid;gap:3px;min-width:180px;max-width:240px;font-size:13px}.v108-pop img{width:100%;height:110px;object-fit:cover;border-radius:10px}.v108-pop small{color:#6B5F52}'
  + '.v108-pa{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.v108-pa a,.v108-pa button{min-height:40px;padding:0 10px;border-radius:10px;border:1px solid #D9CBB3;background:#fff;color:#1F5C46;font-weight:700;display:inline-flex;align-items:center;text-decoration:none;font-size:13px}'
  + '.v108-cr{font-size:11px;color:#8A7B69;line-height:1.5}.v108-cr a{color:inherit}'
  + '.v108-mb{min-height:40px}.v108-sp{margin:8px 0 4px;padding:10px;border:1px solid #E6DAC6;border-radius:14px;background:#FFFDF8}.v108-mini{height:190px;border-radius:12px;overflow:hidden;border:1px solid #E6DAC6;position:relative;z-index:0}'
  + '.v108-kv{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;margin:10px 0;font-size:13px}.v108-kv dt{color:#6B5F52}.v108-kv dd{margin:0;word-break:break-word}.v108-kv small{display:block;color:#8A7B69}'
  + '.v108-tools{display:grid;grid-template-columns:1fr 1fr;gap:6px}.v108-tools a,.v108-tools button{min-height:44px;display:flex;align-items:center;justify-content:center;text-align:center;border-radius:12px;border:1px solid #D9CBB3;background:#fff;color:#1F5C46;font-weight:700;text-decoration:none;font-size:14px;padding:4px 8px}.v108-tools button.on{background:#1F5C46;color:#fff;border-color:#1F5C46}'
  + '.v108-layers{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.v108-layers button{min-height:40px;border-radius:999px;border:1px solid #D9CBB3;background:#fff;color:#5E5347;font-size:13px;padding:0 12px}.v108-layers button.on{background:#1F5C46;border-color:#1F5C46;color:#fff;font-weight:700}'
  + '.v108-dsel{display:flex;align-items:center;gap:8px;margin:4px 0 10px;font-size:14px}.v108-dsel select{min-height:44px;flex:1}'
  + '.v108-li{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px dashed #EADFCB}.v108-li>div{display:grid;gap:2px;min-width:0}.v108-li small{font-size:12px;color:#6B5F52}.v108-li a{min-height:40px;display:inline-flex;align-items:center;padding:0 12px;border-radius:12px;border:1px solid #D9CBB3;color:#1F5C46;font-weight:700;text-decoration:none;white-space:nowrap}'
  + '.v108-offl ol{padding-left:20px;line-height:1.8;font-size:14px}.v108-offl p{font-size:14px;line-height:1.7}'
  + '#v108Copy{position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px}#v108Copy[hidden]{display:none}.v108-cb{background:#FFFDF8;border-radius:16px;padding:16px;width:100%;max-width:420px;display:grid;gap:10px}.v108-cb textarea{width:100%;font-size:14px}'
  + 'body.dark .v108-b,body.dark .v108-tools a,body.dark .v108-tools button,body.dark .v108-sa a,body.dark .v108-li a,body.dark .v108-layers button,body.dark .v108-pa a,body.dark .v108-pa button{background:#22332E;color:#EDE6D6;border-color:#3A4C46}'
  + 'body.dark .v108-b.pri,body.dark .v108-layers button.on{background:#2F7A5B}body.dark .v108-t{color:#9ED9BC}body.dark .v108-sp{background:#1E2D29;border-color:#3A4C46}body.dark .v108-segs a{background:#22332E;color:#EDE6D6}'
  + 'body.dark .v108-note,body.dark .v108-sb small,body.dark .v108-s{color:#BFB2A0}body.dark .v108-off{background:rgba(30,45,41,.95);color:#EDE6D6}'
  + '</style>');
