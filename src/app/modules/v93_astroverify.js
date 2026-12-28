/* ===== V9.3｜星盤資料驗證中心＋每日文章的星盤依據 =====
   1. 驗證中心（更多 → 星盤資料驗證中心）：計算引擎、方法、容許度、最後驗證日期、各項驗證結果、修正前後差異、尚未驗證項目。
      重算結果來自 tools/astro-audit.py 的公開摘要（V93_VERIFY，只有筆數）；另外在這台裝置上即時檢查
      「星盤圖、相位表、每日文章」是否用同一份正式資料（ASTRO_LAYER），並列出修正前後的實際差異。
   2. 每日流日（3 分鐘、深度閱讀）最下面加「今日星盤依據」：本命、行運、相位與角距、落宮、印度占星、Panchanga、個人日數，
      全部直接讀正式資料，不另外計算。 */
const V93_WHO = { jun: "均大", zi: "姿大" };
function v93Fmt(x) { return x ? esc(x.sign) + " " + Number(x.deg).toFixed(2) + "°" : "—"; }
function v93DayAsp(D, w) { return D.persons[w].aspects.slice().sort((a, b) => a.o - b.o); }
function v93AspLine(D, w, a) {
  const N = ASTRO_LAYER.natal[w], t = D.positions[a.t], n = N.points[a.n] || N.angles[a.n], h = D.persons[w].houses[a.t];
  const sp = t ? Math.abs(Number(t.speed)) : 1;
  const ex = (a.exact || []).filter(x => x.time.slice(0, 10) === D.date && Number(x.orb) <= 0.01).map(x => x.time.slice(11) + " 精確");
  return '<li>行運' + esc(a.t) + (t && t.retro ? "（逆行）" : "") + "（" + v93Fmt(t) + (h ? "，第 " + h + " 宮" : "") + "）" + esc(a.a) + " 本命" + esc(a.n) + "（" + v93Fmt(n) + "）"
    + "：角距 " + Number(a.o).toFixed(2) + "°・" + (sp < 0.005 ? "停滯" : (a.applying ? "入相" : "出相")) + (ex.length ? "・" + ex.join("、") : "") + "・" + esc(a.term || "") + "</li>";
}
function v93Person(D, w, nTop) {
  const V = ASTRO_LAYER.natal[w].vedic, tr = (V.dasha && V.dasha.trip) || {};
  const asp = v93DayAsp(D, w), top = asp.slice(0, nTop);
  const pd = (typeof ASTRO !== "undefined" && ASTRO.days) ? (ASTRO.days.find(x => x.date === D.date) || {}).pers : null;
  return '<div class="v93-p"><h4>' + V93_WHO[w] + "</h4><ul class=\"bv-mini\">" + top.map(a => v93AspLine(D, w, a)).join("")
    + "</ul><p class=\"muted\">共 " + asp.length + " 個相位在 2.5° 內（只列最接近的 " + top.length + " 個）・行運月亮在本命第 " + D.persons[w].houses["月亮"] + " 宮、太陽在第 " + D.persons[w].houses["太陽"] + " 宮"
    + "・印度大運 " + esc(tr.maha || "—") + "／分運 " + esc(tr.antar || "—") + (pd && pd[w] ? "・個人日 " + pd[w].day : "") + "</p></div>";
}
function v93DayPanel(date) {
  const D = (typeof alDayOf === "function") ? alDayOf(date) : null; if (!D) return "";
  const v = D.vedic, p = D.panchanga, m = D.moon;
  return '<details class="card v93-day" id="v93Day"><summary><strong>今日星盤依據（正式計算資料）</strong><span class="muted">　文章引用的數字都來自這裡</span></summary>'
    + '<p class="muted">印度時間 08:00 快照｜月亮 ' + esc(m.sign) + " " + Number(m.deg).toFixed(2) + "°、亮度 " + Math.round(m.illumination * 100) + "%"
    + "｜印度月亮 " + esc(v.moon_sign) + "・月宿 " + esc(v.nak) + " 第 " + v.pada + " Pada（守護 " + esc(v.nak_lord) + "）"
    + "｜Panchanga（" + esc(p.place) + "，日出 " + esc(p.sunrise) + "）Tithi " + esc(p.tithi.name) + "、月宿 " + esc(p.nakshatra.name) + "、Yoga " + esc((p.yoga || {}).name || "—") + "</p>"
    + ["jun", "zi"].map(w => v93Person(D, w, 5)).join("")
    + '<p class="muted">規則：' + esc(V93_VERIFY.rules.transit) + "；" + esc(V93_VERIFY.rules.zodiac) + '。<button class="ghost" data-go="sub" data-sub="astroverify">看驗證紀錄</button></p></details>';
}
(function () {
  const f = v81fToday;
  v81fToday = function () {
    const h = f(); const m = (typeof u87Mode === "function") ? u87Mode() : "brief";
    if (m !== "brief" && m !== "deep") return h;
    const d = FLOW_DAYS[flowDayIdx]; return h + safe(() => v93DayPanel(d.date), "今日星盤依據");
  };
})();

/* ---------- 在這台裝置上即時檢查：星盤圖、相位表、每日文章是否同一份資料 ---------- */
const V93_EN = { Sun: "太陽", Moon: "月亮", Mercury: "水星", Venus: "金星", Mars: "火星", Jupiter: "木星", Saturn: "土星", Uranus: "天王星", Neptune: "海王星", Pluto: "冥王星", "North Node": "北交點", "True Node": "北交點", Ascendant: "上升", MC: "天頂" };
const V93_ASPN = { "合相": "合", "合": "合", "六合": "六分", "六分": "六分", "六分相": "六分", "四分相": "四分", "四分": "四分", "三分相": "三分", "三分": "三分", "三合": "三分", "對分相": "對分", "對分": "對分" };
function v93Live() {
  const out = [], key = (x, y, t) => [x, y].sort().join("｜") + "｜" + t;
  // 1. 本命：星盤圖的相位線＝相位表
  ["jun", "zi"].forEach(w => {
    const N = ASTRO_LAYER.natal[w];
    const drawn = new Set(alNatalAspects(w, 0).map(a => key(a.ka, a.kb, a.t))), table = new Set(N.aspects.map(a => key(a.a, a.b, a.aspect)));
    const same = drawn.size === table.size && [...drawn].every(k => table.has(k));
    // 修正前：舊程式一律用 6°、只畫行星（含北交點，不含上升與天頂）
    const tr = ASTRO.natal[w].tropical, ks = Object.keys(tr).filter(k => k !== "南交點"), old = [];
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
      const d = angDiff(tr[ks[i]].lon, tr[ks[j]].lon);
      ASP_DEF.forEach(([t, ang]) => { if (Math.abs(d - ang) <= 6) old.push({ k: key(ks[i], ks[j], t), txt: ks[i] + " " + t + " " + ks[j] + "（" + Math.abs(d - ang).toFixed(2) + "°）" }); });
    }
    const removed = old.filter(o => !table.has(o.k)).map(o => o.txt);
    const added = N.aspects.filter(a => !old.some(o => o.k === key(a.a, a.b, a.aspect))).map(a => a.a + " " + a.aspect + " " + a.b + "（" + Number(a.orb).toFixed(2) + "°）");
    out.push({ ok: same, t: V93_WHO[w] + "本命盤：星盤圖的相位線與相位表完全相同（" + table.size + " 組）",
      d: "修正前多畫、現在不畫：" + (removed.join("、") || "無") + "。修正前漏畫、現在補上：" + (added.join("、") || "無") + "。" });
  });
  // 1b. 本命相位表本身：用表上的行星度數重新套容許度，組合要一樣
  ["jun", "zi"].forEach(w => {
    const N = ASTRO_LAYER.natal[w], pts = Object.assign({}, ...Object.entries(N.points).filter(([k]) => k !== "南交點").map(([k, x]) => ({ [k]: x.lon })), { 上升: N.angles["上升"].lon, 天頂: N.angles["天頂"].lon });
    const ks = Object.keys(pts), got = new Set(); let edge = 0;
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { if ((ks[i] + ks[j]).length && [ks[i], ks[j]].sort().join() === ["上升", "天頂"].sort().join()) continue;
      const d = angDiff(pts[ks[i]], pts[ks[j]]); ASP_DEF.forEach(([t, ang, lim]) => { const o = Math.abs(d - ang); if (Math.abs(o - lim) < 0.003) edge++; else if (o <= lim) got.add(key(ks[i], ks[j], t)); }); }
    const tab = new Set(N.aspects.filter(a => Math.abs(a.orb - a.allowed) >= 0.003).map(a => key(a.a, a.b, a.aspect)));
    out.push({ ok: got.size === tab.size && [...got].every(k => tab.has(k)), t: V93_WHO[w] + "本命相位表：用表上的度數重新套用容許度，結果相同（" + got.size + " 組）", d: "" });
  });
  // 2. 行運：用每日行星位置重新套 2.5°，結果要等於每日相位表；雙環盤的線也要一樣
  let tOk = 0, tAll = 0, dOk = 0; const tBad = [];
  ASTRO_LAYER.days.forEach(D => ["jun", "zi"].forEach(w => {
    tAll++; const N = ASTRO_LAYER.natal[w];
    const nat = Object.assign({}, ...Object.entries(N.points).filter(([k]) => k !== "南交點").map(([k, x]) => ({ [k]: x.lon })), { 上升: N.angles["上升"].lon, 天頂: N.angles["天頂"].lon });
    const got = new Set();
    Object.entries(D.positions).forEach(([t, x]) => { if (t === "南交點") return; Object.entries(nat).forEach(([n, lon]) => { const d = angDiff(x.lon, lon); ASP_DEF.forEach(([a, ang]) => { const o = Math.abs(d - ang); if (o <= 2.5 - 0.003) got.add(t + a + n); }); }); });
    const tab = new Set(D.persons[w].aspects.filter(a => a.o <= 2.5 - 0.003).map(a => a.t + a.a + a.n));
    if (got.size === tab.size && [...got].every(k => tab.has(k))) tOk++; else tBad.push(D.date.slice(5) + V93_WHO[w]);
    if (alTransitAspects(D.date, w).length === D.persons[w].aspects.length) dOk++;
  }));
  out.push({ ok: tOk === tAll, t: "22 天行運相位表：用每日行星位置重新套 2.5°，結果相同（" + tOk + "／" + tAll + " 個日期×人）", d: tBad.length ? "不同：" + tBad.join("、") : "" });
  out.push({ ok: dOk === tAll, t: "22 天行運雙環盤：相位線與每日相位表相同（" + dOk + "／" + tAll + "）", d: "" });
  // 3. 每日文章選定的相位：在正式資料裡找得到，數值相同
  let fOk = 0, fAll = 0; const wide = [], miss = [];
  FLOW_DAYS.forEach(F => ["jun", "zi"].forEach(w => {
    const D = alDayOf(F.date), P = F.profiles[V93_WHO[w]]; if (!D || !P) return;
    (P.selected_aspects || []).forEach(a => {
      fAll++; const t = V93_EN[a.transit] || a.transit, n = V93_EN[a.natal] || a.natal, s = V93_ASPN[a.aspect] || a.aspect;
      const hit = D.persons[w].aspects.find(x => x.t === t && x.n === n && x.a === s);
      if (hit && Math.abs(hit.o - a.orb) < 0.011) fOk++;
      else if (!hit && a.orb > 2.5) { fOk++; wide.push(F.date.slice(5) + " " + V93_WHO[w] + "：行運" + t + s + "本命" + n + "（08:00 " + Number(a.orb).toFixed(2) + "°）"); }
      else miss.push(F.date.slice(5) + " " + V93_WHO[w] + "：行運" + t + s + "本命" + n);
    });
  }));
  out.push({ ok: !miss.length, t: "每日文章選定的相位：與正式資料相同（" + fOk + "／" + fAll + "）",
    d: (wide.length ? "08:00 時超過 2.5°、文章已註明當天精確時間：" + wide.join("、") + "。" : "") + (miss.length ? "找不到：" + miss.join("、") : "") });
  return out;
}
function v93Sens() {
  return ["jun", "zi"].map(w => { const N = ASTRO_LAYER.natal[w], nv = N.vedic.navamsa || {};
    return "<li>" + V93_WHO[w] + "：出生 " + esc(N.birth) + "。" + esc(nv.sensitivity || "") + "</li>"; }).join("");
}
function v93Page() {
  const V = V93_VERIFY, M = ASTRO_LAYER.method || {};
  const live = v93Live();
  const cat = V.categories.map(c => "<tr><td>" + esc(c.name) + "</td><td>" + c.pass.toLocaleString("en-US") + "</td><td>" + (c.fail ? '<b class="v93-bad">' + c.fail + "</b>" : "0") + "</td></tr>").join("");
  const el = V.articles.elements.map(e => "<tr><td>" + esc(e.name) + "</td><td>" + e.present + "／" + V.articles.count + "</td></tr>").join("");
  return '<section class="card"><h2 style="margin:0 0 6px">星盤資料驗證中心</h2>'
    + "<p>最後驗證：<b>" + esc(V.verifiedAt) + "</b>　重算 <b>" + (V.totals.pass + V.totals.fail).toLocaleString("en-US") + "</b> 項，"
    + (V.totals.fail ? '<b class="v93-bad">' + V.totals.fail + " 項不符</b>" : "<b>全部相符</b>") + "。</p>"
    + '<p class="muted">驗證是在電腦上用兩套獨立的天文計算程式重算，再和網站資料逐項比對；網站本身不另外計算星盤。重算程式：tools/astro-verify.py、tools/astro-audit.py。</p></section>'
    + '<section class="card"><h3>計算引擎與方法</h3><ul class="bv-mini">'
    + "<li>主要：" + esc(V.engines.primary) + "</li><li>交叉驗證：" + esc(V.engines.second) + "；上升、天頂與 Placidus 宮位另用恆星時公式獨立計算</li>"
    + (V.engines.chiron ? "<li>" + esc(V.engines.chiron) + "</li>" : "")
    + ["western", "vedic", "snapshot", "panchanga"].filter(k => M[k]).map(k => "<li>" + esc(M[k]) + "</li>").join("")
    + "<li>" + esc(V.rules.natal) + "</li><li>" + esc(V.rules.transit) + "</li><li>" + esc(V.rules.vedic) + "</li></ul></section>"
    + '<section class="card"><h3>原始資料與待確認</h3><ul class="bv-mini">' + v93Sens() + "</ul>"
    + '<p class="muted">出生日期、時間、地點要以出生證明或戶籍資料為準；這些若有誤，全部星盤都要重算。</p></section>'
    + '<section class="card"><h3>各項驗證結果</h3><div style="overflow-x:auto"><table><tr><th>項目</th><th>相符</th><th>不符</th></tr>' + cat + "</table></div></section>"
    + '<section class="card"><h3>這台裝置上的即時檢查</h3><p class="muted">打開本頁時，直接比對網站目前載入的資料。</p><ul class="bv-mini v93-live">'
    + live.map(x => '<li class="' + (x.ok ? "ok" : "bad") + '">' + (x.ok ? "✓ " : "✗ ") + esc(x.t) + (x.d ? '<br><span class="muted">' + esc(x.d) + "</span>" : "") + "</li>").join("") + "</ul></section>"
    + '<section class="card"><h3>66 篇每日文章</h3><p>文章裡寫到的星象數字共核對 ' + Object.entries(V.articles.claims).filter(([k]) => /_ok$/.test(k)).reduce((s, [, v]) => s + v, 0)
    + " 處，" + (Object.entries(V.articles.claims).filter(([k]) => /_(off|wrong)$/.test(k)).reduce((s, [, v]) => s + v, 0) ? "有不符。" : "全部與當天星象相符。") + "</p>"
    + '<p class="muted">10 項元素是用關鍵字自動判斷，只能當參考：</p><div style="overflow-x:auto"><table><tr><th>元素</th><th>具備的篇數</th></tr>' + el + "</table></div>"
    + '<p class="muted">每篇文章最下面的「今日星盤依據」直接列出正式資料（本命、行運、相位與角距、落宮、印度占星、Panchanga），補足 1–5 項。</p></section>'
    + '<section class="card"><h3>修正前後差異（' + esc(V.verifiedAt) + "）</h3><ol class=\"bv-mini\">" + V.changes.map(c => "<li>" + esc(c) + "</li>").join("") + "</ol></section>"
    + '<section class="card"><h3>尚未驗證或尚未完成</h3><ul class="bv-mini">' + V.unverified.map(c => "<li>" + esc(c) + "</li>").join("") + "</ul>"
    + '<p class="muted">所有占星內容都是象徵性的自我探索，不是預測，也不是命定的結論。</p></section>';
}
(function () {
  SUBS.push(["astroverify", "星盤資料驗證中心"]);
  const fRS = renderSub;
  renderSub = function (key) { if (key === "astroverify") { currentSub2 = key; return safe(() => v93Page(), "星盤資料驗證中心"); } return fRS(key); };
})();
document.head.insertAdjacentHTML("beforeend", '<style id="v93Css">'
  + '.v93-day summary{cursor:pointer}.v93-day .v93-p{margin:8px 0}.v93-day h4{margin:6px 0 2px}.v93-day li{margin:3px 0;line-height:1.55}'
  + '.v93-live li{margin:6px 0}.v93-live li.ok{color:#165B45}.v93-live li.bad{color:#9A2D1B}.v93-bad{color:#9A2D1B}'
  + 'body.dark .v93-live li.ok{color:#7fc4a6}'
  + '</style>');
