/* V10.0 印度國內航班：Akasa Air 新德里 ↔ 果阿（3/8、3/16，已購買）
   航班資料放在私人資料庫（FLIGHTS_DOM.105）；還沒放進去時，這個模組什麼都不做，App 照舊顯示原本的行程。
   ・航班卡、預訂資料、地圖航線、紀念冊：5 段已購買航班
   ・3/8、3/16 行程：換掉「自行安排」那一格，改成機場、航班與德里 T1 → T3 轉機；其他格子（新月練習、夜間紀錄、長榮班機）不動
   ・行前任務 T04、T05：從「不適用」改為「已購買」，填入航班資訊；訂位代號留給你們填（不自行產生）
   ・舊的「自行安排」那一格如果有勾選或收藏，搬到新的航班格，不會不見 */
/*@@PRIVATE?:FLIGHTS_DOM.105@@*/
const V100_ON = typeof FLIGHTS_DOM_V100 !== "undefined" && Array.isArray(FLIGHTS_DOM_V100) && FLIGHTS_DOM_V100.length === 2;
const V100_OLD = { d14: /^從新德里前往果阿度假村（自行安排）$/, d22: /^從果阿度假村出發前往新德里（自行安排）$/ };
const V100_BAG = "託運 1 件 15 kg・手提 7 kg（Akasa 國內線一般票種，依票種可能不同，以電子票為準）";

function v100Gap() { const f = v100F("d22"); if (!f) return ""; const [h, m] = f.arr.time.split(":").map(Number), d = 19 * 60 + 55 - (h * 60 + m); return Math.floor(d / 60) + " 小時" + (d % 60 ? " " + (d % 60) + " 分" : ""); }
function v100F(day) { return V100_ON ? FLIGHTS_DOM_V100.find(f => f.day === day) : null; }
function v100FlightSlot(f) {
  const a = f.dep.code === "DEL" ? "新德里 DEL（" + f.dep.term + "）" : "果阿 GOX（Mopa 機場）";
  const b = f.arr.code === "DEL" ? "新德里 DEL（" + f.arr.term + " 抵達" : "果阿 GOX（Mopa 機場";
  return [f.dep.time + "–" + f.arr.time, "已購買｜" + f.airline + " " + f.no + " " + a + " → " + b + "，" + f.dur + "）｜固定行程", ""];
}
function v100Slots(day) {
  const f = v100F(day); if (!f) return null;
  if (day === "d14") return [
    ["07:00–08:00", "早餐、整理行李及退房", ""],
    ["08:00–08:50", "前往德里機場 " + f.dep.term + "（國內線航廈，不是 3/7 抵達的 T3）；實際出發時間依住宿位置調整", "!"],
    ["08:50–10:10", "機場報到、托運及安檢（國內線建議起飛前 2 小時到機場）", ""],
    v100FlightSlot(f),
    [f.arr.time + " 以後", "領取行李，前往果阿度假村（Mopa 機場在北果阿，到南果阿車程約 1–2.5 小時；接送待安排）", "!"]
  ];
  return [
    ["07:00–08:30", "早餐、整理行李及度假村退房", ""],
    ["08:30–09:45", "前往果阿 Mopa 機場（GOX）；實際出發時間依度假村位置與接送安排調整", "!"],
    ["09:45–11:05", "機場報到、托運及安檢（Akasa 國內線託運一般 1 件 15 kg）", ""],
    v100FlightSlot(f),
    [f.arr.time + "–16:00", "在 " + f.arr.term + " 領取行李，搭機場免費接駁車（約每 20 分鐘一班）或計程車到 T3；兩個航廈相距約 8 公里，不能步行", ""],
    ["16:00–19:00", "T3 長榮櫃台報到、出境審查及安檢（國際線建議起飛前 3 小時到）", ""]
  ];
}
function v100Notes(day) {
  const f = v100F(day); if (!f) return null;
  if (day === "d14") return [
    "已購買 " + f.airline + " " + f.no + "（3/8 " + f.dep.time + " 新德里 " + f.dep.term + " → " + f.arr.time + " 果阿 Mopa 機場）",
    "德里出發是 " + f.dep.term + " 國內線航廈，和 3/7 抵達的 T3 不同",
    "Akasa 國內線託運行李一般 1 件 15 kg、手提 7 kg，依票種可能不同，請以電子票為準"];
  return [
    "上午 " + f.airline + " " + f.no + " 果阿 → 新德里（" + f.dep.time + "–" + f.arr.time + "，已購買）；晚上 19:55 長榮國際班機已確定",
    "兩段是分開買的機票，行李不會直掛：在德里 " + f.arr.term + " 領行李，自己到 T3 重新報到；中間約 " + v100Gap(),
    "Akasa 國內線託運行李一般只有 1 件 15 kg（比國際線少）；行李較重，請事先在網路加購，通常比在機場便宜"];
}
function v100PatchDay(d) {
  if (!d || !V100_OLD[d.id] || !Array.isArray(d.slots)) return null;
  const i = d.slots.findIndex(s => V100_OLD[d.id].test(String(s[1])));
  if (i < 0) return null;
  const oldText = d.slots[i][1];
  d.slots.splice(i, 1, ...v100Slots(d.id).map(s => s.slice()));
  d.notes = v100Notes(d.id).slice();
  const f = v100F(d.id); d.transport = f.airline + " " + f.no + "（已購買）" + (d.id === "d22" ? " → 長榮國際班機（已購買）" : "");
  delete d.slotIds;
  return oldText;
}
/* 舊格子的勾選、收藏搬到新的航班格（ID 由活動名稱算出，名稱變了 ID 就會變） */
function v100MoveChecks() {
  let n = 0;
  (DATA.itinerary || []).forEach(d => {
    if (!V100_OLD[d.id] || typeof slotHash !== "function") return;
    const oldId = "a:" + d.id + ":" + slotHash(slotCore(d.id === "d14" ? "從新德里前往果阿度假村（自行安排）" : "從果阿度假村出發前往新德里（自行安排）"));
    const i = d.slots.findIndex(s => /^已購買｜Akasa/.test(String(s[1])));
    if (i < 0) return;
    const nk = slotKey(d, i);
    ["done", "fav"].forEach(st => { const o = STATE[st]; if (o && oldId in o) { if (!(nk in o)) o[nk] = o[oldId]; delete o[oldId]; n++; } });
  });
  return n;
}
/* 行前任務 T04、T05：不帶時間戳，兩台手機各自執行的結果完全相同，同步時不會變成衝突 */
function v100Migrate() {
  if (!V100_ON) return 0;
  let n = v100MoveChecks();
  if (STATE.domFlightV100) { if (n) { try { saveState(); } catch (e) {} } return n; }
  (STATE.prepTasks || []).forEach(t => {
    const f = t && FLIGHTS_DOM_V100.find(x => x.task === t.id); if (!f) return;
    const toGoa = f.dep.code === "DEL";
    t.title = f.md + " " + (toGoa ? "新德里至果阿" : "果阿至新德里") + "國內航班（" + f.no + "，已購買）";
    if (["不適用", "尚未處理", "待確認", ""].indexOf(t.status || "") > -1) { if (t.statusBeforeV100 === undefined) t.statusBeforeV100 = t.status || ""; t.status = "已購買"; }
    t.pri = "高"; t.web = "https://www.akasaair.com/";
    const old = String(t.note || "").split("\n").filter(x => x && !/自行安排|App 不追蹤/.test(x));
    t.note = old.concat(["V10.0：已購買 " + f.airline + " " + f.no + "（" + f.md + " " + f.dep.code + " " + f.dep.time + " → " + f.arr.code + " " + f.arr.time + "），固定行程。訂位代號與電子票號待補。"
      + (toGoa ? "" : "抵達德里 T1 後要領行李，再到 T3 搭晚上 19:55 的長榮班機。")]).join("\n");
    if (!t.pp) t.pp = { jun: false, zi: false };
    const info = t.info || {};
    t.info = Object.assign({ code: "", seat: "" }, info, {
      flightNo: f.no, dep: f.dep.time, arr: f.arr.time,
      depAp: f.dep.code === "DEL" ? "DEL 新德里 " + f.dep.term : "GOX 果阿 Mopa 機場",
      arrAp: f.arr.code === "DEL" ? "DEL 新德里 " + f.arr.term : "GOX 果阿 Mopa 機場",
      terminal: f.dep.code === "DEL" ? "出發 " + f.dep.term : "抵達 " + f.arr.term,
      baggage: info.baggage || V100_BAG });
    n++;
  });
  STATE.domFlightV100 = true;
  try { saveState(); } catch (e) {}
  return n;
}

if (V100_ON) {
  /* 行程：原始版、優化版都換（優化版只有 Day 01–13，這兩天用的是原始版） */
  [DATA.itineraryOriginal, DATA.itinerary].forEach(list => (list || []).forEach(v100PatchDay));
  if (typeof ITIN_OPT !== "undefined") ["d14", "d22"].forEach(k => { if (ITIN_OPT[k]) { ITIN_OPT[k].id = ITIN_OPT[k].id || k; v100PatchDay(ITIN_OPT[k]); } });

  /* 3/16 的時區小標原本用「第幾格」標示；格子變多了，改成依內容找到長榮與抵台那兩格 */
  if (typeof V81_TZ !== "undefined") {
    const o22 = (DATA.itineraryOriginal || []).find(d => d.id === "d22");
    if (o22) {
      const z = {};
      o22.slots.forEach((s, i) => { if (/^19:55/.test(s[0])) z[i] = "新德里當地時間"; else if (/^04:20/.test(s[0])) z[i] = "台灣時間"; });
      if (Object.keys(z).length === 2) V81_TZ.d22 = z;
    }
  }

  /* 航班卡：依日期插在印度航空（3/7）之後、長榮返程之前 */
  if (!FLIGHTS_V72.some(f => f.no === FLIGHTS_DOM_V100[0].no)) {
    const i = FLIGHTS_V72.findIndex(f => f.dep.code === "DEL" && f.arr.code === "TPE");
    FLIGHTS_V72.splice(i < 0 ? FLIGHTS_V72.length : i, 0, ...FLIGHTS_DOM_V100.map(f => Object.assign({ dom: true }, f)));
  }
  (function () {
    const fT = flightTicketHtml;
    flightTicketHtml = function (f) {
      let h = fT(f);
      if (f && f.dom) h = h.split("航廈 單一").join("單一航廈").replace("行李額度：待確認", "行李：託運 15 kg・手提 7 kg（一般票種）");
      return h;
    };
    const fC = flightCardsHtml;
    flightCardsHtml = function () {
      return fC().replace("三段航班已購買", "五段航班已購買")
        .replace("3/8 新德里 → 果阿、3/16 果阿 → 新德里由你們自行安排，App 不追蹤這兩段交通。",
          "3/8、3/16 的果阿來回是 Akasa Air 國內線（已購買）。德里的國內線航廈是 T1，和長榮、印度航空用的 T3 不同；3/16 要在 T1 領行李，再到 T3 重新報到。Akasa 國內線託運行李一般只有 1 件 15 kg。");
    };
    const fL = flightLegsHtml;
    flightLegsHtml = function () {
      const li = FLIGHTS_DOM_V100.map(f => '<li>' + f.md + ' ' + (f.dep.code === "DEL" ? "新德里 DEL → 果阿 GOX" : "果阿 GOX → 新德里 DEL") + '，' + esc(f.no) + '（已購買，固定）</li>');
      return fL().replace("<li>3/16 果阿 → 新德里：自行安排</li>", "")
        .replace(/(<li>3\/7[^<]*<\/li>)/, "$1" + li[0])
        .replace(/(<li>3\/16 新德里 DEL → 台北[^<]*<\/li>)/, li[1] + "$1");
    };
  })();

  /* 交通清單（私人資料）：只改這兩筆的內容，不改順序，讓已存的交通狀態仍對得上 */
  (DATA.transports || []).forEach(t => {
    const f = /^新德里 → 果阿度假村$/.test(t.route) ? FLIGHTS_DOM_V100[0] : (/^果阿度假村 → 新德里$/.test(t.route) ? FLIGHTS_DOM_V100[1] : null);
    if (!f) return;
    t.route = f.dep.code === "DEL" ? "新德里 DEL（" + f.dep.term + "）→ 果阿 GOX（Mopa）" : "果阿 GOX（Mopa）→ 新德里 DEL（" + f.arr.term + "）";
    t.type = "國內機票";
    t.code = f.airline + " " + f.no + "｜" + f.dep.time + "–" + f.arr.time + "｜已購買（訂位代號、電子票號待補）";
  });

  /* 3/16 每日課程 */
  if (typeof DAILY_COURSE_B7 !== "undefined" && DAILY_COURSE_B7.d22) {
    const c = DAILY_COURSE_B7.d22, f = FLIGHTS_DOM_V100[1];
    c.history = String(c.history || "").replace("果阿到新德里由你們自行安排 [G]。", "上午先搭已購買的 " + f.airline + " " + f.no + " 從果阿 Mopa 機場飛回新德里（" + f.dep.time + " → " + f.arr.time + "，T1 抵達）[G]。");
    (c.items || []).forEach(it => {
      if (it.t !== "從果阿度假村出發") return;
      it.s = "上午搭 " + f.airline + " " + f.no + "：果阿 GOX " + f.dep.time + " 起飛，新德里 " + f.arr.term + " " + f.arr.time + " 抵達（已購買）。";
      it.d = "兩段是分開的機票：在 T1 領行李後，搭免費接駁車或計程車到 T3 重新報到，中間約 " + v100Gap() + " [G]。";
    });
  }

  /* 預訂資料：折疊區標題不再寫「自行安排」 */
  (function () { const fB = subBooking; subBooking = function () { return String(fB()).replace("<summary>自行安排的交通與待確認事項</summary>", "<summary>交通提醒與待確認事項</summary>"); }; })();

  /* 資料一致性檢查 */
  (function () {
    const fA = v80Audit;
    v80Audit = function () {
      const R = fA();
      const dom = FLIGHTS_DOM_V100.map(f => FLIGHTS_V72.find(x => x.no === f.no));
      const ok = dom.every((x, i) => x && x.dep.time === FLIGHTS_DOM_V100[i].dep.time && x.arr.time === FLIGHTS_DOM_V100[i].arr.time);
      const tk = (STATE.prepTasks || []).filter(t => t && (t.id === "T04" || t.id === "T05"));
      const j = R.findIndex(r => r.label === "三段已購買航班為固定行程");
      const add = [{ ok, label: "果阿來回國內航班（3/8、3/16）已列入固定行程", detail: FLIGHTS_DOM_V100.map(f => f.no + " " + f.md + " " + f.dep.time + "→" + f.arr.time).join("、"), level: ok ? "ok" : "err" },
        { ok: true, label: "3/16 德里轉機時間", detail: "國內線 " + FLIGHTS_DOM_V100[1].arr.time + " 抵達 " + FLIGHTS_DOM_V100[1].arr.term + "，國際線 19:55 從 T3 起飛，中間 " + v100Gap() + "；要領行李、換航廈、重新報到", level: "info" }];
      R.splice(j < 0 ? R.length : j + 1, 0, ...add);
      const g = R.findIndex(r => r.label === "果阿交通由你們自行安排");
      if (g > -1) { const all = tk.length > 0 && tk.every(t => t.status === "已購買"); R[g] = { ok: all, label: "果阿來回國內航班的行前任務為「已購買」", detail: tk.map(t => t.id + "：" + t.status).join("、"), level: all ? "ok" : "warn" }; }
      return R;
    };
  })();

  /* 開啟時執行一次（在行前任務建立之後） */
  (function () { const fM = contactsMigrateV80; contactsMigrateV80 = function () { const r = fM.apply(this, arguments); try { v100Migrate(); } catch (e) { console.warn("v100", e); } return r; }; })();
}
