/* ===== V9.4｜即時天氣、空氣品質與最新參考匯率（需要網路） =====
   天氣：Open-Meteo 預報模型（免費開放資料，CC BY 4.0，不需要金鑰）。
   空氣品質：Open-Meteo Air Quality（以歐洲哥白尼大氣監測服務 CAMS 的模型估算，不是地面測站）。
   匯率：ExchangeRate-API 開放資料（市場參考價，每天更新一次）。
   - 只送出城市座標（德里、齋浦爾等公開地點），不送任何個人資料。
   - 查到的資料只存在這台手機（localStorage「jz-live-v1」），不上傳雲端、不寫進花費紀錄。
   - 每一筆都標示來源、資料時間與查詢時間；沒網路時顯示上次查到的資料並註明是幾點查的。
   - 查不到就說查不到，不顯示任何模擬、平均或猜測的數字。
   - 「套用為參考匯率」只改之後新記花費的預設匯率；已經記下的每一筆都保留當時的匯率。 */
const V94_KEY = "jz-live-v1";
const V94_WX_URL = "https://api.open-meteo.com/v1/forecast";
const V94_AQ_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";
const V94_FX_URL = "https://open.er-api.com/v6/latest/TWD";
const V94_TTL = { wx: 60 * 60 * 1000, aq: 60 * 60 * 1000, fx: 6 * 60 * 60 * 1000 };
const V94_CITIES = Object.keys(V80_CITY_LL);
const V94_WMO = { 0: "晴", 1: "大致晴", 2: "局部多雲", 3: "陰", 45: "霧", 48: "霧（結霜）", 51: "毛毛雨", 53: "毛毛雨", 55: "較密的毛毛雨", 56: "凍毛毛雨", 57: "凍毛毛雨", 61: "小雨", 63: "中雨", 65: "大雨", 66: "凍雨", 67: "凍雨", 71: "小雪", 73: "中雪", 75: "大雪", 77: "雪粒", 80: "陣雨", 81: "較強陣雨", 82: "猛烈陣雨", 85: "陣雪", 86: "較強陣雪", 95: "雷雨", 96: "雷雨伴冰雹", 99: "強雷雨伴冰雹" };
const V94_AQI = [[50, "良好", "g"], [100, "普通", "y"], [150, "對敏感族群不健康", "o"], [200, "不健康", "r"], [300, "非常不健康", "p"], [1e9, "危害", "m"]];
let v94Busy = {}, v94Err = {};

function v94Load() { try { return JSON.parse(localStorage.getItem(V94_KEY) || "{}") || {}; } catch (e) { return {}; } }
function v94Store(kind, val) { const L = v94Load(); L[kind] = val; try { localStorage.setItem(V94_KEY, JSON.stringify(L)); return true; } catch (e) { return false; } }
function v94Num(v, d) { return typeof v === "number" && isFinite(v) ? (d == null ? v : +v.toFixed(d)) : null; }
function v94Wmo(c) { return c == null ? "" : (V94_WMO[c] || ("天氣代碼 " + c)); }
function v94Aqi(v) { if (v == null) return null; const a = V94_AQI.find(x => v <= x[0]); return { v: Math.round(v), t: a[1], c: a[2] }; }
function v94Tpe(iso) { if (!iso) return ""; const d = new Date(iso); if (isNaN(d)) return ""; return d.toLocaleString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }); }
function v94TpeDate(iso) { const d = new Date(iso); if (isNaN(d)) return ""; return d.toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" }); }
function v94Ago(iso) { const m = Math.round((Date.now() - Date.parse(iso)) / 60000); if (!(m >= 0)) return ""; if (m < 2) return "剛剛"; if (m < 60) return m + " 分鐘前"; const h = Math.round(m / 60); return h < 48 ? h + " 小時前" : Math.round(h / 24) + " 天前"; }
function v94Old(kind, iso) { return Date.now() - Date.parse(iso) > V94_TTL[kind] * 3; }
function v94Md(ymd) { return ymd ? (+ymd.slice(5, 7)) + "/" + (+ymd.slice(8, 10)) : ""; }

/* ---------- 連線 ---------- */
function v94Get(url) {
  const c = typeof AbortController !== "undefined" ? new AbortController() : null;
  const t = setTimeout(() => { try { c && c.abort(); } catch (e) {} }, 15000);
  return fetch(url, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: c ? c.signal : undefined })
    .then(r => { clearTimeout(t); if (!r.ok) throw new Error("服務回應 " + r.status); return r.json(); }, e => { clearTimeout(t); throw e; });
}
/* 一次查全部城市；萬一服務不接受多個座標，就一個城市一個城市查 */
function v94Multi(base) {
  const ll = i => V80_CITY_LL[V94_CITIES[i]];
  const all = base + "&latitude=" + V94_CITIES.map((c, i) => ll(i)[0]).join(",") + "&longitude=" + V94_CITIES.map((c, i) => ll(i)[1]).join(",") + "&timezone=Asia%2FKolkata";
  return v94Get(all).then(j => { const a = Array.isArray(j) ? j : [j]; if (a.length !== V94_CITIES.length) throw new Error("城市數不符"); return a; })
    .catch(e => { if (navigator.onLine === false || (e && (e.name === "AbortError" || e.name === "TypeError"))) throw e; /* 連不上就不再逐城重試 */
      return Promise.all(V94_CITIES.map((c, i) => v94Get(base + "&latitude=" + ll(i)[0] + "&longitude=" + ll(i)[1] + "&timezone=Asia%2FKolkata"))); });
}
function v94FetchWx() {
  return v94Multi(V94_WX_URL + "?current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max&forecast_days=16")
    .then(a => { const out = {};
      a.forEach((x, i) => { if (!x || !x.current || !x.daily || !Array.isArray(x.daily.time)) throw new Error("天氣資料格式不符");
        const D = x.daily, days = {}, g = (k, n) => v94Num((D[k] || [])[n], 1);
        D.time.forEach((t, n) => { days[t] = { hi: g("temperature_2m_max", n), lo: g("temperature_2m_min", n), rain: g("precipitation_probability_max", n), code: (D.weather_code || [])[n], uv: g("uv_index_max", n) }; });
        const C = x.current;
        out[V94_CITIES[i]] = { now: { t: C.time, temp: v94Num(C.temperature_2m, 1), feel: v94Num(C.apparent_temperature, 1), hum: v94Num(C.relative_humidity_2m, 0), code: C.weather_code, wind: v94Num(C.wind_speed_10m, 0) }, days }; });
      return { at: new Date().toISOString(), src: "Open-Meteo", cities: out }; });
}
function v94FetchAq() {
  return v94Multi(V94_AQ_URL + "?current=us_aqi,pm2_5,pm10&hourly=us_aqi&forecast_days=5")
    .then(a => { const out = {};
      a.forEach((x, i) => { if (!x || !x.current || !x.hourly || !Array.isArray(x.hourly.time)) throw new Error("空氣品質資料格式不符");
        const mx = {}; x.hourly.time.forEach((t, n) => { const v = v94Num((x.hourly.us_aqi || [])[n]); if (v == null) return; const d = t.slice(0, 10); mx[d] = Math.max(mx[d] == null ? -1 : mx[d], v); });
        out[V94_CITIES[i]] = { now: { t: x.current.time, aqi: v94Num(x.current.us_aqi, 0), pm25: v94Num(x.current.pm2_5, 0), pm10: v94Num(x.current.pm10, 0) }, dayMax: mx }; });
      return { at: new Date().toISOString(), src: "Open-Meteo Air Quality（CAMS）", cities: out }; });
}
function v94FetchFx() {
  return v94Get(V94_FX_URL).then(j => {
    const r = j && j.rates; if (!j || j.result !== "success" || !r || !(r.INR > 0) || !(r.USD > 0)) throw new Error("匯率資料格式不符");
    const upd = j.time_last_update_unix ? new Date(j.time_last_update_unix * 1000).toISOString() : new Date(j.time_last_update_utc).toISOString();
    return { at: new Date().toISOString(), src: "ExchangeRate-API", upd, INR: +(1 / r.INR).toFixed(4), USD: +(1 / r.USD).toFixed(2) };
  });
}
const V94_FETCH = { wx: v94FetchWx, aq: v94FetchAq, fx: v94FetchFx };
function v94Refresh(kinds, force) {
  const L = v94Load();
  const todo = kinds.filter(k => !v94Busy[k] && (force || !L[k] || !(Date.now() - Date.parse(L[k].at) < V94_TTL[k])));
  if (!todo.length) return Promise.resolve(false);
  if (navigator.onLine === false) { todo.forEach(k => { v94Err[k] = "目前沒有網路"; }); v94Paint(); return Promise.resolve(false); }
  todo.forEach(k => { v94Busy[k] = true; delete v94Err[k]; }); v94Paint();
  return Promise.all(todo.map(k => V94_FETCH[k]().then(v => { if (!v94Store(k, v)) v94Err[k] = "查到了，但這台手機的儲存空間不足，沒有存下來"; },
    e => { v94Err[k] = navigator.onLine === false ? "目前沒有網路" : ((e && e.name === "AbortError") ? "連線逾時" : "查詢失敗（" + ((e && e.message) || "連線錯誤") + "）"); })
    .then(() => { v94Busy[k] = false; }))).then(() => { v94Paint(); return true; });
}

/* ---------- 畫面片段 ---------- */
function v94Status(kind, label) {
  const L = v94Load(), x = L[kind], err = v94Err[kind];
  if (v94Busy[kind]) return '<p class="v94-st">正在查詢' + label + '…</p>';
  if (!x) return '<p class="v94-st' + (err ? ' v94-bad' : '') + '">' + (err ? esc(err) + '，目前沒有' + label + '可顯示。' : '還沒有查詢過' + label + '。') + '</p>';
  return '<p class="v94-st' + (err || v94Old(kind, x.at) ? ' v94-warn' : '') + '">' + (err ? esc(err) + '，以下是' : '') + '查詢於 ' + esc(v94Tpe(x.at)) + '（台灣時間，' + esc(v94Ago(x.at)) + '）' + (err ? '查到的資料' : '') + (v94Old(kind, x.at) && !err ? '，可能已經過時' : '') + '。</p>';
}
function v94CityNow(c) {
  const L = v94Load(), w = L.wx && L.wx.cities[c], a = L.aq && L.aq.cities[c];
  if (!w && !a) return "";
  const q = a ? v94Aqi(a.now.aqi) : null;
  return '<div class="v94-city"><b>' + esc(V80_CITY_ZH[c] || c) + '</b>'
    + (w ? '<span class="v94-t">' + esc(w.now.temp) + '°C</span><span>' + esc(v94Wmo(w.now.code)) + '・體感 ' + esc(w.now.feel) + '°C・濕度 ' + esc(w.now.hum) + '%・風速 ' + esc(w.now.wind) + ' km/h</span><small>天氣資料時間：印度 ' + esc((w.now.t || "").slice(11, 16)) + '</small>' : '')
    + (q ? '<span class="v94-aqi v94-' + q.c + '">AQI ' + q.v + '・' + q.t + '</span><span>PM2.5 ' + esc(a.now.pm25) + '、PM10 ' + esc(a.now.pm10) + ' μg/m³</span><small>空氣資料時間：印度 ' + esc((a.now.t || "").slice(11, 16)) + '</small>' : '')
    + '</div>';
}
function v94NowHtml(date) {
  const cs = v80WxCities(date), others = V94_CITIES.filter(c => !cs.includes(c));
  const now = cs.map(v94CityNow).join("");
  return '<h3 style="margin:0 0 4px">現在的天氣與空氣品質</h3>'
    + v94Status("wx", "天氣") + (v94Err.aq && v94Load().wx ? '<p class="v94-st v94-warn">空氣品質：' + esc(v94Err.aq) + '</p>' : '')
    + now
    + (v94Load().wx || v94Load().aq ? '<details class="v94-more"><summary>其他城市現在</summary>' + others.map(v94CityNow).join("") + '</details>' : '')
    + '<div class="row" style="margin-top:6px"><button type="button" data-v94act="wx">重新查詢</button></div>'
    + '<p class="muted v94-src">天氣：<a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> 預報模型（CC BY 4.0）；空氣品質：Open-Meteo 以哥白尼大氣監測服務（CAMS）模型估算，<strong>不是地面測站</strong>，數字可能和當地測站不同。AQI 用美國標準。只送出城市座標，不送個人資料；查到的資料只存在這台手機。</p>';
}
function v94DayHtml(date) {
  const L = v94Load(); if (!L.wx) return "";
  const cs = v80WxCities(date);
  const parts = cs.map(c => { const w = L.wx.cities[c], f = w && w.days[date]; if (!f) return null;
    const m = L.aq && L.aq.cities[c] && L.aq.cities[c].dayMax[date], q = v94Aqi(m == null ? null : m);
    return { c, f, q, txt: esc(V80_CITY_ZH[c] || c) + '：' + esc(v94Wmo(f.code)) + '　' + esc(f.lo) + '–' + esc(f.hi) + '°C' + (f.rain != null ? '・降雨機率 ' + esc(f.rain) + '%' : '') + (f.uv != null ? '・紫外線 ' + esc(f.uv) : '') + (q ? '・<span class="v94-aqi v94-' + q.c + '">AQI 最高 ' + q.v + ' ' + q.t + '</span>' : '') }; });
  const ok = parts.filter(Boolean);
  if (!ok.length) { const last = Object.keys((L.wx.cities[cs[0]] || {}).days || {}).sort().pop();
    return '<p class="v94-fc muted">即時預報：這天還不在預報範圍內（目前預報只到 ' + esc(v94Md(last)) + '，大約出發前 16 天開始會有）。</p>'; }
  const T = {}; ok.forEach(p => { T.hi = Math.max(T.hi == null ? -99 : T.hi, p.f.hi); T.lo = Math.min(T.lo == null ? 99 : T.lo, p.f.lo); T.rain = Math.max(T.rain == null ? 0 : T.rain, p.f.rain || 0); if (p.q) T.aqi = Math.max(T.aqi || 0, p.q.v); });
  const tips = v80WxTips(T);
  return '<div class="v94-fc"><b>即時預報</b>（Open-Meteo，查詢於 ' + esc(v94Tpe(L.wx.at)) + '）<br>' + ok.map(p => p.txt).join('<br>')
    + (tips.length ? '<ul>' + tips.map(t => '<li>' + esc(t) + '</li>').join("") + '</ul>' : '') + '</div>';
}
function v94HomeHtml() {
  const t = v92TripToday(), on = t >= "2027-02-23" && t <= "2027-03-16";
  const cs = on ? v80WxCities(t) : ["Delhi"], L = v94Load();
  const bits = cs.map(c => { const w = L.wx && L.wx.cities[c], a = L.aq && L.aq.cities[c], q = a ? v94Aqi(a.now.aqi) : null;
    if (!w && !q) return ""; return '<span><b>' + esc((V80_CITY_ZH[c] || c).replace(/（.*）/, "")) + '</b> ' + (w ? esc(Math.round(w.now.temp)) + '° ' + esc(v94Wmo(w.now.code)) : '') + (q ? ' <i class="v94-aqi v94-' + q.c + '">AQI ' + q.v + '</i>' : '') + '</span>'; }).filter(Boolean);
  if (!bits.length) { if (v94Busy.wx) return '<span class="muted">正在查詢即時天氣…</span>'; return ""; }
  const x = L.wx || L.aq;
  return bits.join("") + '<small>' + (on ? '' : '現在・') + '查詢於 ' + esc(v94Tpe(x.at)) + (v94Old("wx", x.at) ? '（較舊）' : '') + '</small>';
}
function v94FxHtml() {
  const L = v94Load(), f = L.fx, r = STATE.rates || {};
  const same = f && Number(r.INR) === f.INR && Number(r.USD) === f.USD;
  return '<h4 style="margin:10px 0 4px">最新市場參考匯率（需要網路）</h4>' + v94Status("fx", "匯率")
    + (f ? '<p class="v94-fx"><b>1 INR ≈ NT$' + esc(f.INR) + '</b>　<b>1 USD ≈ NT$' + esc(f.USD) + '</b><br><small>資料更新：' + esc(v94Tpe(f.upd)) + '（台灣時間）・來源 <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a></small></p>' : '')
    + '<div class="row">' + (f ? (same ? '<span class="muted" style="font-size:13px">上面的參考匯率已經是這組。</span>' : '<button type="button" class="primary" data-v94act="fx-apply">套用為參考匯率</button>') : '') + '<button type="button" data-v94act="fx">重新查詢</button></div>'
    + '<p class="muted" style="font-size:12px;line-height:1.7">這是國際市場的參考價，不是臺灣銀行牌告，也不是換匯所或信用卡的實際價格。套用後只會改變<strong>之後新記</strong>花費的預設匯率；已經記下的每一筆都保留當時的匯率與金額。</p>';
}
function v94Paint() {
  document.querySelectorAll('[data-v94="home"]').forEach(e => { const h = v94HomeHtml(); e.innerHTML = h; e.hidden = !h; });
  document.querySelectorAll('[data-v94="now"]').forEach(e => { e.innerHTML = v94NowHtml(e.dataset.date); });
  document.querySelectorAll('[data-v94day]').forEach(e => { e.innerHTML = v94DayHtml(e.dataset.v94day); });
  document.querySelectorAll('[data-v94="fx"]').forEach(e => { e.innerHTML = v94FxHtml(); });
}
function v94Soon(kinds) { setTimeout(() => { v94Paint(); v94Refresh(kinds, false); }, 0); }

/* ---------- 接到原本的畫面 ---------- */
(function () {
  const fH = v80Home;
  v80Home = function (legacy) {
    const h = fH(legacy); if (h === legacy) return h;
    const i = h.indexOf('<nav class="v92-quick'), j0 = i < 0 ? -1 : h.indexOf('</nav>', i), q = h.indexOf('</section>', j0), j = j0 < 0 ? -1 : (h.indexOf('class="v98-q"') > -1 && q > -1 ? q + 4 : j0); /* 四格快捷整區之後 */
    v94Soon(["wx", "aq"]);
    const chip = '<button type="button" class="v94-home" data-v94="home" data-go="sub" data-sub="weather" aria-label="即時天氣與空氣品質，點一下看詳細"' + (v94HomeHtml() ? '' : ' hidden') + '>' + v94HomeHtml() + '</button>';
    return j < 0 ? chip + h : h.slice(0, j + 6) + chip + h.slice(j + 6);
  };
  const fR = v80RatesCard;
  v80RatesCard = function () {
    const h = fR(); v94Soon(["fx"]);
    const k = h.indexOf('<div class="grid cols2" style="margin-top:6px">');
    const box = '<div data-v94="fx">' + v94FxHtml() + '</div>';
    return (k < 0 ? h.replace(/<\/div>$/, box + '</div>') : h.slice(0, k) + box + h.slice(k))
      .replace('以下是你們<strong>手動輸入</strong>的參考匯率，不是即時匯率', '以下是你們的參考匯率（可以手動輸入，或在下方一鍵套用最新市場價）');
  };
  SUBS.forEach(s => { if (s[0] === "weather") s[1] = "天氣、空氣品質（即時）"; });
})();

v80WeatherPage = function () {
  const date = v80SelDate(); const W = STATE.weatherNotes || {}, D = STATE.wxData || {}; const g = q => "https://www.google.com/search?q=" + encodeURIComponent(q);
  const today = v80WxCities(date); const sun = c => { const s = v80SunCity(date, c); return s && s.rise != null ? v80M2T(s.rise) + '／' + v80M2T(s.set) : '—'; };
  v94Soon(["wx", "aq"]);
  const rows = FLOW_DAYS.map((x, i) => { const cs = v80WxCities(x.date); const d = D[x.date] || {}; const tips = v80WxTips(d);
    return '<details class="kn-item"' + (x.date === date ? ' open' : '') + '><summary><strong>' + x.date.slice(5).replace("-", "/") + '（' + V80_DOW[v80Dow(x.date)] + '）・第 ' + (i + 1) + ' 天</strong>　' + esc(cs.join(" → ")) + (d.hi ? '　<span class="muted">' + esc(d.lo || "?") + '–' + esc(d.hi) + '°C' + (d.aqi ? '・AQI ' + esc(d.aqi) : '') + '</span>' : '') + '</summary>'
      + '<p style="font-size:14px;margin:6px 0">' + cs.map(c => { const s = v80SunCity(x.date, c); return esc(V80_CITY_ZH[c] || c) + '：日出 ' + (s && s.rise != null ? v80M2T(s.rise) : '—') + '、日落 ' + (s && s.set != null ? v80M2T(s.set) : '—'); }).join('<br>') + '</p>'
      + '<div data-v94day="' + x.date + '">' + v94DayHtml(x.date) + '</div>'
      + '<div class="row" style="margin:6px 0">' + cs.map(c => '<a class="v80-a" href="' + g("weather " + c + " India") + '" target="_blank" rel="noopener">' + esc(c) + ' 天氣</a><a class="v80-a" href="' + g("AQI " + c + " India") + '" target="_blank" rel="noopener">' + esc(c) + ' 空氣品質</a>').join("") + '</div>'
      + '<p class="muted" style="font-size:12px;margin:4px 0">自己查到的數字也可以記在這裡（會同步給兩個人）：</p>'
      + '<div class="v80-wx-grid">' + V80_WX_F.map(f => '<label class="j-field" style="margin:0"><span style="font-size:12px">' + esc(f[1]) + '</span><input data-v80wxd="' + x.date + '|' + f[0] + '" value="' + esc(d[f[0]] || "") + '"' + (/hi|lo|rain|aqi/.test(f[0]) ? ' inputmode="decimal"' : '') + '></label>').join("") + '</div>'
      + (tips.length ? '<p style="font-size:12px;margin:6px 0 0">依你們填的數字：</p><ul style="margin:2px 0 6px;padding-left:18px;font-size:14px">' + tips.map(t => '<li>' + esc(t) + '</li>').join("") + '</ul>' : '')
      + '<label class="j-field"><span>其他筆記</span><textarea data-v80wx="' + x.date + '" placeholder="自行查詢後填寫">' + esc(W[x.date] || "") + '</textarea></label></details>'; }).join("");
  return backBar() + '<h2>天氣、空氣品質與時間</h2><div class="card"><div class="v80-kv"><b>印度時間</b><span>' + esc(p0Now().hm) + '（Asia/Kolkata）</span><b>台灣時間</b><span>' + esc(v80TpeTime()) + '（Asia/Taipei）</span>' + today.map(c => '<b>' + esc(V80_CITY_ZH[c] || c) + '</b><span>日出／日落 ' + sun(c) + '</span>').join("") + '</div>'
    + '<p class="muted" style="font-size:12px;line-height:1.7;margin:6px 0 0">日出日落是天文計算值（誤差約 ±2 分鐘），不是天氣預報。</p></div>'
    + '<div class="card v94-now" data-v94="now" data-date="' + date + '">' + v94NowHtml(date) + '</div>'
    + '<p class="muted" style="font-size:13px;line-height:1.8">每天的預報來自 Open-Meteo，最多 16 天；一般預報在 7–10 天內才比較可靠，空氣品質預報只有 5 天。還沒進入預報範圍的日子不會顯示任何數字。</p>' + rows;
};

document.addEventListener("click", function (ev) {
  const b = ev.target && ev.target.closest && ev.target.closest("[data-v94act]"); if (!b) return;
  const a = b.dataset.v94act;
  if (a === "wx") { v94Refresh(["wx", "aq"], true); return; }
  if (a === "fx") { v94Refresh(["fx"], true); return; }
  if (a === "fx-apply") {
    const f = v94Load().fx; if (!f) return;
    const before = JSON.stringify({ r: STATE.rates, d: STATE.ratesDate, l: STATE.rateLog });
    STATE.rates = Object.assign({}, STATE.rates, { INR: f.INR, USD: f.USD }); STATE.ratesDate = v94TpeDate(f.upd);
    STATE.rateLog = (STATE.rateLog || []).concat([{ at: new Date().toISOString(), date: STATE.ratesDate, INR: f.INR, USD: f.USD, src: "ExchangeRate-API 市場參考價" }]).slice(-200);
    if (!saveState()) { const o = JSON.parse(before); STATE.rates = o.r; STATE.ratesDate = o.d; STATE.rateLog = o.l; toast("沒有存成功，參考匯率維持原本的數字"); v94Paint(); return; }
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set("rateINR", f.INR); set("rateUSD", f.USD); set("rateDate", STATE.ratesDate);
    toast("已套用新的參考匯率；已經記下的花費不會改變"); v94Paint();
  }
});
window.addEventListener("online", function () { if (document.querySelector('[data-v94="now"],[data-v94="home"]')) v94Refresh(["wx", "aq"], false); if (document.querySelector('[data-v94="fx"]')) v94Refresh(["fx"], false); });

document.head.insertAdjacentHTML("beforeend", '<style id="v94Css">'
  + '.v94-home{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;width:100%;margin:-4px 0 12px;padding:9px 12px;min-height:44px;border-radius:14px;border:1px solid #D9E9DF;background:#fff;color:inherit;font-size:14px;text-align:left;cursor:pointer}'
  + '.v94-home[hidden]{display:none!important}.v94-home small{flex-basis:100%;color:#6B7A72;font-size:12px}.v94-home i{font-style:normal}'
  + '.v94-st{font-size:13px;margin:2px 0 6px;color:#4C5D55}.v94-st.v94-warn{color:#8A5A00}.v94-st.v94-bad{color:#9A2D1B}'
  + '.v94-city{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;padding:8px 0;border-top:1px solid #E7EEE9;font-size:14px}.v94-city b{min-width:4.5em}.v94-city .v94-t{font-size:22px;font-weight:700}.v94-city small{flex-basis:100%;color:#6B7A72;font-size:12px}'
  + '.v94-aqi{display:inline-block;padding:1px 8px;border-radius:999px;font-weight:700;font-size:13px}'
  + '.v94-g{background:#E3F4E8;color:#1D6B3A}.v94-y{background:#FFF4C9;color:#6E5600}.v94-o{background:#FFE3C7;color:#8A4300}.v94-r{background:#FBD9D3;color:#9A2D1B}.v94-p{background:#EBDDF5;color:#5B2C83}.v94-m{background:#E8D3D3;color:#6B1414}'
  + '.v94-src{font-size:12px;line-height:1.7;margin:8px 0 0}.v94-more summary{cursor:pointer;font-size:14px;padding:6px 0;min-height:32px}'
  + '.v94-fc{font-size:14px;line-height:1.7;margin:6px 0;padding:8px 10px;border-radius:12px;background:#F3F8F5}.v94-fc.muted{background:none;padding:0}.v94-fc ul{margin:4px 0 0;padding-left:18px}'
  + '.v94-fx{font-size:15px;line-height:1.8;margin:4px 0}.v94-fx small{font-size:12px;color:#6B7A72}'
  + 'body.dark .v94-home{background:var(--card);border-color:var(--line)}body.dark .v94-fc{background:rgba(255,255,255,.05)}body.dark .v94-city{border-color:var(--line)}'
  + '</style>');
