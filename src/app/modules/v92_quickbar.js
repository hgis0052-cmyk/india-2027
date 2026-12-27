
/* ===== V9.2｜首頁快速按鈕：封面下方一排四顆大按鈕，打開首頁不用往下捲就能按 =====
   記一筆（開記帳表單）、拍照（開相機，存進旅行照片）、今天行程、緊急（求助與醫療資訊）。
   都沿用原本的功能，只是把入口放到最上面；下方的「隨身工具」保留不變。 */
const V92_QUICK = [
  ["fx", "記一筆", 'data-v81quick="expense"', "記一筆花費"],
  ["album", "拍照", 'data-v81quick="photo"', "拍照，存進旅行照片"],
  ["today", "今天行程", 'data-v80go="itin"', "看今天的行程"],
  ["sos", "緊急", 'data-go="sub" data-sub="emergency"', "緊急求助與醫療資訊"]
];
const V92_IC_TODAY = '<svg viewBox="0 0 48 48"><rect x="7" y="10" width="34" height="30" rx="4" fill="#fff" stroke="#165B45" stroke-width="3"/><path d="M7 18h34" stroke="#165B45" stroke-width="3"/><path d="M15 6v8M33 6v8" stroke="#165B45" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="29" r="5" fill="#E7AB45"/></svg>';
function v92QuickBar() {
  return '<nav class="v92-quick" aria-label="快速按鈕">' + V92_QUICK.map(([k, l, a, al]) =>
    '<button type="button" class="v92-q' + (k === "sos" ? " v92-sos" : "") + '" ' + a + ' aria-label="' + al + '">'
    + (k === "today" ? V92_IC_TODAY : (V80_TOOL_IC[k] || "")).replace('<svg ', '<svg aria-hidden="true" focusable="false" ') + '<span>' + l + '</span></button>').join("") + '</nav>';
}
v80Home = function (legacy) {
  if (v81WantLegacy) return legacy;
  const date = u83Date(), ph = u83Phase(date); const k = u83Key(); if (k !== u83HomeKey) v80Slide = u83SlideFor(ph, date); u83HomeKey = k;
  /* 資料安全列：有紅色警示（儲存失敗、需要還原等）才放在最上面；平常放在隨身工具下面，讓四大入口不用往下捲 */
  let urgent = false; try { urgent = v80StatusLine().cls === "bad" || v80Warnings().some(w => w.lvl === "bad"); } catch (e) { urgent = true; }
  const safeBox = safe(() => u83Safe(), "資料安全");
  return safe(() => u83Cover(ph, date), "封面") + safe(() => v92QuickBar(), "快速按鈕") + (urgent ? safeBox : "") + safe(() => u83Main4(ph, date), "四大入口")
    + v81Tools().replace('<div class="v81h-sec"><h2>隨身工具</h2><span></span></div>', '<div class="ds-sec"><h2>隨身工具</h2><span></span></div>')
    + (urgent ? "" : safeBox)
    + safe(() => u83Focus(ph, date), "現在的重點")
    + '<p class="v81h-foot"><button class="ghost" data-go="sub" data-sub="overview">原首頁的完整旅程總覽</button></p>'
    + '<p class="v81h-foot">插畫皆為原創；照片來自 Wikimedia Commons 自由授權，攝影者與授權寫在每張照片下方，完整清單見「更多 → 圖片來源與授權」。</p>';
};
document.head.insertAdjacentHTML("beforeend", '<style id="v92Css">'
  + '.v92-quick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0 14px}'
  + '.v92-q{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:84px;padding:10px 2px;border-radius:18px;border:1px solid #D9E9DF;background:#EEF6F1;color:#165B45;font-size:15px;font-weight:700;box-shadow:0 1px 2px rgba(22,91,69,.08);cursor:pointer;-webkit-tap-highlight-color:transparent}'
  + '#v80SaveBadge[hidden]{display:none!important}'
  + '.v92-q svg{width:36px;height:36px}.v92-q:active{transform:scale(.97)}.v92-q:focus-visible{outline:3px solid rgba(22,91,69,.45);outline-offset:2px}'
  + '.v92-q.v92-sos{background:#FBEAE6;border-color:#F0C9C0;color:#9A2D1B}'
  + 'body.big .v92-q{font-size:17px;min-height:96px}body.big .v92-q svg{width:40px;height:40px}'
  + 'body.dark .v92-q{background:var(--card);border-color:var(--line);color:#7FC4A6}body.dark .v92-q.v92-sos{color:#F2A08F}'
  /* 封面再矮一點，四大入口更早出現（規格 03：適度縮小首頁封面高度） */
  + '.u83-cover .v80-slide svg,.u83-cover .v85-ps img{aspect-ratio:600/150}.u83-cover .v80-dots{margin:4px 0 0}.u83-cover .u83-b3{margin-bottom:0}'
  + '@media (max-width:340px){.v92-q{font-size:14px;min-height:78px}.v92-q svg{width:30px;height:30px}}'
  + '</style>');

/* ===== V9.2｜日期統一：首頁倒數、行前準備中心、行程與流日用同一個「今天」 =====
   出發前（含 2/23 當天）與回國後：台灣日期；旅行期間（印度日期 2/23–3/16）：印度日期。
   以前首頁用印度日期、行前準備中心用台灣日期，台灣半夜 0:00–2:30 兩邊倒數會差一天。 */
const V92_T0 = "2027-02-23", V92_T1 = "2027-03-16";
function v92Ymd(tz) { return new Date().toLocaleDateString("en-CA", { timeZone: tz }); }
function v92TripToday() {
  const tw = v92Ymd("Asia/Taipei");
  if (tw <= V92_T0) return tw;
  const ind = v92Ymd("Asia/Kolkata");
  return (ind >= V92_T0 && ind <= V92_T1) ? ind : tw;
}
todayIndia = v92TripToday;
pToday = v92TripToday;

/* ===== V9.2｜狀態只顯示一次：雲端同步列已經說「已同步」，標題列的「已儲存」平常就不再重複；
   本機儲存失敗時，標題列仍會跳出紅色警示。 ===== */
(function () {
  const base = v80Badge;
  v80Badge = function () {
    base();
    const b = document.getElementById("v80SaveBadge");
    if (b) b.hidden = !!document.getElementById("jzSync") && !b.classList.contains("bad");
  };
})();
