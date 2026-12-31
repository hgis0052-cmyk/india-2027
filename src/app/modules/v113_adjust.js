/* V11.2 行程調整工具
   1. 活動鎖定：時間軸上有時間的活動可以「鎖定時間」；延誤調整時，鎖定的活動不會被移動（兩人共用）。
   2. 時間衝突提醒：自訂時段或延誤後的時間和其他活動重疊、選到常見休館日，會顯示在「今日重要提醒」與時間軸上。
   3. 中英文行程：每天一份中英對照的行程文字，可以複製或分享給司機、導遊（英文為自動整理，請對方確認）。
   4. 原始版／調整版比較：逐日列出兩個版本的差別，可以直接切換。
   不會改動任何原始行程資料；鎖定、自訂時段都是另外存的紀錄。 */
(function () {
  const css = '.v113-cf{border:1px solid #F3B3A6;background:#FFF1EE;border-radius:12px;padding:8px 10px;margin:8px 0}.v113-cf b{color:#9F2D20}.v113-cf ul{margin:4px 0 0;padding-left:20px;font-size:14.5px}'
   + '.v113-pre{white-space:pre-wrap;font-family:inherit;font-size:14.5px;line-height:1.6;background:#FFFCF7;border:1px solid #EFE4D2;border-radius:12px;padding:10px;margin:8px 0;user-select:text}'
   + '.v113-dif{font-size:14.5px;margin:4px 0;padding-left:20px}.v113-dif .add{color:#1F5C46}.v113-dif .del{color:#9F2D20;text-decoration:line-through}.v113-dif .mv{color:#7A4A00}'
   + 'body.dark .v113-cf{background:#3a2420;border-color:#7a3b30}body.dark .v113-cf b{color:#ffb4a6}body.dark .v113-pre{background:#22352f;border-color:var(--line);color:var(--text)}';
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();

/* ---- 1. 活動鎖定 ---- */
function v113Locked(d, i) { return !!(STATE.slotLock && STATE.slotLock[slotKey(d, i)]); }
(function () { if (typeof p0Rows !== "function") return; const f = p0Rows; p0Rows = function (d, minutes, locks, nowMin) {
  const L = Object.assign({}, locks || {}); (d.slots || []).forEach((s, i) => { if (v113Locked(d, i)) L[i] = true; }); return f(d, minutes, L, nowMin); }; })();
(function () { if (typeof p0Click !== "function") return; const f = p0Click; p0Click = function (t) { const before = typeof p0Pending !== "undefined" ? p0Pending : null; const r = f(t);
  try { if (p0Pending && p0Pending !== before && !p0Pending.v113) { const d = DATA.itinerary.find(x => x.id === p0Pending.dayId); if (d) { p0Pending.locks = p0Pending.locks || {}; d.slots.forEach((s, i) => { if (v113Locked(d, i)) p0Pending.locks[i] = true; }); } p0Pending.v113 = true; rerenderCurrent(); } } catch (e) {}
  return r; }; })();

/* ---- 2. 時間衝突與休館日 ---- */
const V113_CLOSED = { taj: [5, "泰姬瑪哈陵一般週五休館"], lotus: [1, "蓮花寺一般週一休館"], akshardham: [1, "阿克薩達姆神廟一般週一休館"], redfort: [1, "德里紅堡一般週一休館"], "sarnath-museum": [5, "鹿野苑考古博物館一般週五休館"], "nalanda-museum": [5, "那爛陀考古博物館一般週五休館"] };
function v113Rng(t) { const m = /^(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/.exec(String(t || "").trim()); if (m) return [(+m[1]) * 60 + (+m[2]), (+m[3]) * 60 + (+m[4])]; const p = /^(\d{1,2}):(\d{2})$/.exec(String(t || "").trim()); return p ? [(+p[1]) * 60 + (+p[2]), null] : null; }
function v113Hm(n) { return String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0"); }
function v113Items(d) {
  const disp = typeof p0Display === "function" ? p0Display(d) : [];
  const out = d.slots.map((s, i) => { const x = disp.find(y => y.i === i); const r = x && x.from2 != null ? [x.from2, x.to2] : v113Rng(s[0]); return { i, key: slotKey(d, i), text: s[1], name: v81xSplit(s[1]).name, r, custom: false, shifted: !!(x && x.changed) }; });
  ((STATE.custom && STATE.custom[d.id]) || []).forEach((c, j) => out.push({ i: "c" + j, key: d.id + "-c" + j, text: c.text || "", name: c.text || "自訂時段", r: v113Rng(c.t), custom: true, shifted: false }));
  return out;
}
function v113Conflicts(d) {
  const it = v113Items(d), out = [], hit = new Set();
  for (let a = 0; a < it.length; a++) for (let b = a + 1; b < it.length; b++) {
    const A = it[a], B = it[b]; if (!A.r || !B.r) continue; if (!(A.custom || B.custom || A.shifted || B.shifted)) continue;
    const A2 = A.r[1] == null ? A.r[0] : A.r[1], B2 = B.r[1] == null ? B.r[0] : B.r[1];
    const ov = (A.r[1] != null && B.r[1] != null) ? (A.r[0] < B2 && B.r[0] < A2) : (A.r[1] == null ? (B.r[1] != null && A.r[0] > B.r[0] && A.r[0] < B2) : (A.r[0] < B.r[0] && B.r[0] < A2));
    if (!ov) continue; hit.add(A.key); hit.add(B.key);
    const lab = x => "「" + x.name + "」" + v113Hm(x.r[0]) + (x.r[1] != null ? "–" + v113Hm(x.r[1]) : "");
    out.push("時間重疊：" + lab(A) + " 和 " + lab(B) + (A.custom || B.custom ? "（自訂時段）" : "（延誤調整後）"));
  }
  const wd = new Date(d.date + "T12:00:00").getDay(), wn = "日一二三四五六";
  it.forEach(x => { const k = v81xPlace(d, x.text); const c = k && V113_CLOSED[k]; if (c && c[0] === wd) { hit.add(x.key); out.push(c[1] + "，這天是星期" + wn[wd] + "：「" + x.name + "」（待當地確認）"); } });
  return { list: out, keys: hit };
}
(function () { if (typeof v111Imp !== "function") return; const f = v111Imp; v111Imp = function (d) { const h = f(d); const c = v113Conflicts(d); if (!c.list.length) return h;
  return h.replace('<h3>今日重要提醒</h3>', '<h3>今日重要提醒</h3><div class="v113-cf" role="alert"><b>時間與開放日要再看一次</b><ul>' + c.list.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></div>'); }; })();

/* 時間軸：鎖定按鈕、已鎖定與衝突標記 */
(function () { const fT = v81xTimeline; v81xTimeline = function (d, isToday, cn) { const h = fT(d, isToday, cn);
  return safe(() => { const t = document.createElement("template"); t.innerHTML = h; const cf = v113Conflicts(d);
    d.slots.forEach((s, i) => { const key = slotKey(d, i), li = t.content.querySelector('[id="v81x-' + key + '"]'); if (!li) return; const nm = li.querySelector(".v81x-nm");
      const lk = v113Locked(d, i), fixed = typeof P0_LOCK_RE !== "undefined" && (P0_LOCK_RE.test(s[1]) || P0_LOCK_RE.test(s[0]));
      if (nm && lk) nm.insertAdjacentHTML("beforeend", '<span class="v81x-pill fix">已鎖定</span>');
      if (nm && cf.keys.has(key)) nm.insertAdjacentHTML("beforeend", '<span class="v81x-pill pend">要再確認時間</span>');
      if (!fixed && v113Rng(s[0])) { const b = '<button type="button" data-v113lock="' + esc(key) + '" aria-pressed="' + lk + '">' + (lk ? '🔒 已鎖定時間' : '鎖定時間') + '</button>';
        const row = li.querySelector(".v81x-row"); if (row) row.insertAdjacentHTML("beforeend", b); else li.insertAdjacentHTML("beforeend", '<div class="v81x-row">' + b + '</div>'); } });
    ((STATE.custom && STATE.custom[d.id]) || []).forEach((c, j) => { const key = d.id + "-c" + j; if (!cf.keys.has(key)) return; const li = t.content.querySelector('[id="v81x-' + key + '"]'); const nm = li && li.querySelector(".v81x-nm"); if (nm) nm.insertAdjacentHTML("beforeend", '<span class="v81x-pill pend">時間重疊</span>'); });
    const w = document.createElement("div"); w.appendChild(t.content); return w.innerHTML; }, "行程調整") || h; }; })();

/* ---- 3. 中英文行程 ---- */
const V113_CITY = [["新德里", "New Delhi"], ["舊德里", "Old Delhi"], ["德里", "Delhi"], ["齋浦爾", "Jaipur"], ["阿格拉", "Agra"], ["瓦拉納西", "Varanasi"], ["鹿野苑", "Sarnath"], ["菩提伽耶", "Bodh Gaya"], ["伽耶機場", "Gaya Airport"], ["伽耶", "Gaya"], ["王舍城", "Rajgir"], ["那爛陀", "Nalanda"], ["果阿", "Goa"]];
const V113_EN = [[/飯店出發/, "Depart hotel"], [/早餐盒/, "Packed breakfast"], [/早餐/, "Breakfast"], [/午餐/, "Lunch"], [/晚餐/, "Dinner"], [/退房/, "Check-out"], [/入住/, "Check-in"], [/返回|回到/, "Return"], [/前往|車程|專車/, "Drive"],
  [/自由活動|自由休息/, "Free time"], [/休息/, "Rest"], [/整理行李/, "Pack luggage"], [/靜心|靜坐/, "Meditation"], [/導遊交流/, "Talk with guide"], [/火車/, "Train"], [/起飛|航班|機場/, "Flight / airport"], [/抵達/, "Arrive"], [/安檢/, "Security check"], [/接送|接機/, "Transfer"],
  [/新月/, "New moon"], [/流日|星象/, "Morning reflection"], [/覺察紀錄|日誌/, "Journal"], [/觀景|散步/, "Walk"], [/購物|市集|市場/, "Market"]];
function v113CityEn(s) { let t = String(s || "");
  V113_CITY.forEach(([zh, en]) => { t = t.split(zh + " " + en).join(en); }); V113_CITY.forEach(([zh, en]) => { t = t.split(zh).join(en); }); return t.replace(/[^\x20-\x7E→・]/g, "").replace(/\s+/g, " ").replace(/・/g, " · ").trim(); }
function v113En(d, s) {
  const text = String(s[1] || ""), c = v112Ctx(d.id, d.slots.indexOf(s)), place = c ? (c.a ? c.a.en : c.spot.en) || "" : "";
  const asc = (text.replace(/@@[^@]*@@/g, "").match(/[A-Za-z][A-Za-z0-9'’&.\-]*(?: [A-Za-z0-9'’&.\-]+)*/g) || []).map(x => x.trim()).filter(x => x.length >= 2 && !(place && place.toLowerCase().indexOf(x.toLowerCase()) > -1) && !/^(and|the)$/i.test(x));
  if (/航空|航班|起飛/.test(text) && /[A-Z]{2}\s?\d{3,4}/.test(text)) return "Flight: " + asc.join(" ").replace(/\s+/g, " ");
  const words = []; V113_EN.forEach(([re, w]) => { if (words.length < 2 && re.test(text) && words.indexOf(w) < 0) words.push(w); });
  const main = [place, asc.filter(x => x.length >= 3).slice(0, 2).join(", ")].filter(Boolean).join(" — ");
  return [words.join(" · "), main].filter(Boolean).join(": ") || "(see Chinese)";
}
function v113ShareText(d) {
  const idx = DATA.itinerary.indexOf(d), dt = new Date(d.date + "T12:00:00"), mon = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[dt.getMonth()], wk = "Sun Mon Tue Wed Thu Fri Sat".split(" ")[dt.getDay()];
  const h = d.hotel ? (DATA.hotels || []).find(x => x.id === d.hotel) : null, hs = typeof v108HotelState === "function" ? v108HotelState(h) : null;
  const L = ["INDIA 2027 · Day " + String(idx + 1).padStart(2, "0") + " · " + wk + " " + dt.getDate() + " " + mon + " " + dt.getFullYear(), v113CityEn(d.city) + "　" + String(d.city || "").replace(/[A-Za-z]/g, "").replace(/\s+/g, " ").trim(), ""];
  d.slots.forEach(s => { const sp = v81xSplit(s[1]); L.push(s[0] + (s[2] === "*" ? "  ★ Must" : s[2] === "~" ? "  (optional)" : "")); L.push("  " + v113En(d, s)); L.push("  " + sp.name); });
  ((STATE.custom && STATE.custom[d.id]) || []).forEach(c => { L.push((c.t || "") + "  (added)"); L.push("  " + (c.text || "")); });
  if (h) { L.push(""); L.push("Hotel 住宿: " + (h.en || h.zh || "") + (h.addr ? "\n" + h.addr : "") + (hs && /待/.test(hs.t) ? "（" + hs.t + "）" : "")); }
  L.push(""); L.push("Times are planned and may change. Please confirm pickup times with us. Thank you!"); L.push("時間為預定，可能調整；接送時間請再跟我們確認。");
  return L.join("\n").replace(/@@[^@]*@@/g, "");
}
let v113ShareDay = null;
function v113SharePage() {
  const d = DATA.itinerary.find(x => x.id === v113ShareDay) || DATA.itinerary.find(x => x.id === activeDay) || DATA.itinerary[0], txt = v113ShareText(d), md = (+d.date.slice(5, 7)) + "/" + (+d.date.slice(8, 10));
  return '<div class="row" style="margin:4px 0 8px"><button class="ghost" data-v112day="' + d.id + '">‹ 回到 ' + md + ' 行程</button></div>'
   + '<section class="card"><h2 style="margin:0 0 4px">中英文行程（' + md + '）</h2><p class="muted" style="font-size:13.5px;margin:0">給司機、導遊看。英文是從景點名稱自動整理的，請對方確認；分享出去的內容包含飯店名稱。</p>'
   + '<pre class="v113-pre" id="v113Txt" lang="en">' + esc(txt) + '</pre>'
   + '<div class="row"><button class="primary" data-v113copy="' + d.id + '">複製文字</button>' + (navigator.share ? '<button class="ghost" data-v113send="' + d.id + '">分享…</button>' : '') + '</div>'
   + '<textarea id="v113Fb" readonly hidden style="width:100%;min-height:160px;font-size:14px"></textarea></section>';
}
SUBS.push(["dayshare", "中英文行程"]);

/* ---- 4. 原始版／調整版比較 ---- */
function v113Diff(dId) {
  const O = (DATA.itineraryOriginal || []).find(x => x.id === dId), P = typeof ITIN_OPT !== "undefined" ? ITIN_OPT[dId] : null;
  if (!O) return null; const a = O.slots || [], b = P ? P.slots : a;
  const core = s => slotCore(s[1]), A = new Map(a.map(s => [core(s), s])), B = new Map(b.map(s => [core(s), s]));
  const add = b.filter(s => !A.has(core(s))), del = a.filter(s => !B.has(core(s))), mv = b.filter(s => A.has(core(s)) && A.get(core(s))[0] !== s[0]).map(s => [A.get(core(s))[0], s]);
  return { same: !add.length && !del.length && !mv.length, add, del, mv, changes: P ? (P.changes || []) : [] };
}
function v113CmpPage() {
  const cur = STATE.itinVersion === "original" ? "original" : "optimized";
  let n = 0; const rows = DATA.itinerary.slice(0, 13).map(d => { const x = v113Diff(d.id); if (!x) return ""; if (!x.same) n++; const md = (+d.date.slice(5, 7)) + "/" + (+d.date.slice(8, 10));
    return '<details class="card"><summary><b>' + md + ' ' + esc(String(d.city || "")) + '</b>　' + (x.same ? '<span class="muted">兩版相同</span>' : '<span style="color:#7A4A00">有 ' + (x.add.length + x.del.length + x.mv.length) + ' 處不同</span>') + '</summary>'
     + (x.same ? '<p class="muted">這天兩個版本一樣。</p>' : '<ul class="v113-dif">' + x.del.map(s => '<li class="del">原始版才有：' + esc(s[0] + " " + v81xSplit(s[1]).name) + '</li>').join("") + x.add.map(s => '<li class="add">調整版新增：' + esc(s[0] + " " + v81xSplit(s[1]).name) + '</li>').join("") + x.mv.map(p => '<li class="mv">時間不同：' + esc(v81xSplit(p[1][1]).name) + '（原始 ' + esc(p[0]) + ' → 調整 ' + esc(p[1][0]) + '）</li>').join("") + '</ul>')
     + (x.changes.length ? '<p class="muted" style="font-size:13.5px">調整原因：' + esc(x.changes.join("；")) + '</p>' : '') + '</details>'; }).join("");
  return '<div class="row" style="margin:4px 0 8px"><button class="ghost" data-go="itin">‹ 回到行程</button></div>'
   + '<section class="card"><h2 style="margin:0 0 4px">原始版與調整版比較</h2><p style="margin:4px 0">現在使用：<b>' + (cur === "original" ? "原始版" : "調整版（建議優化版）") + '</b>。2/23～3/7 共有 ' + n + ' 天兩版不同；3/8 以後兩版相同。</p>'
   + '<div class="row"><button data-itinver="optimized"' + (cur === "optimized" ? ' disabled' : '') + '>使用調整版</button><button class="ghost" data-itinver="original"' + (cur === "original" ? ' disabled' : '') + '>使用原始版</button></div>'
   + '<p class="muted" style="font-size:13px">切換版本不會刪除任何勾選、收藏或照片；兩個版本裡相同的活動，紀錄會跟著出現。</p></section>' + rows;
}
SUBS.push(["itincmp", "原始版與調整版比較"]);
(function () { const fRS = renderSub; renderSub = function (key) { if (key === "dayshare") { currentSub2 = key; return safe(() => v113SharePage(), "中英文行程"); } if (key === "itincmp") { currentSub2 = key; return safe(() => v113CmpPage(), "版本比較"); } return fRS(key); }; })();

/* 今日概要：加上入口 */
(function () { if (typeof v111Summary !== "function") return; const f = v111Summary; v111Summary = function (d, idx) { const h = f(d, idx); const x = v113Diff(d.id);
  const btns = '<div class="v111-chips" style="margin-top:8px"><button type="button" data-v113share="' + d.id + '">中英文行程（給司機、導遊）</button>' + (x && !x.same ? '<button type="button" data-go="sub" data-sub="itincmp">原始版／調整版比較</button>' : '') + '</div>';
  return h.replace(/<\/dl><\/section>$/, '</dl>' + btns + '</section>'); }; })();

/* ---- 事件 ---- */
document.addEventListener("click", function (ev) {
  const t = ev.target.closest && ev.target.closest("[data-v113lock],[data-v113share],[data-v113copy],[data-v113send]"); if (!t) return; ev.preventDefault();
  safe(() => {
    if (t.dataset.v113lock) { const k = t.dataset.v113lock; STATE.slotLock = STATE.slotLock || {}; if (STATE.slotLock[k]) delete STATE.slotLock[k]; else STATE.slotLock[k] = true; saveState(STATE.slotLock[k] ? "已鎖定時間：延誤調整時不會移動" : "已取消鎖定"); rerenderCurrent(); return; }
    if (t.dataset.v113share) { v113ShareDay = t.dataset.v113share; setTab("sub", { sub: "dayshare" }); window.scrollTo(0, 0); return; }
    const d = DATA.itinerary.find(x => x.id === (t.dataset.v113copy || t.dataset.v113send)); if (!d) return; const txt = v113ShareText(d);
    if (t.dataset.v113send) { navigator.share({ title: "INDIA 2027 " + d.date, text: txt }).catch(() => {}); return; }
    const fb = () => { const ta = document.getElementById("v113Fb"); if (ta) { ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); } toast("請長按文字框，選「全選」再「拷貝」"); };
    try { navigator.clipboard.writeText(txt).then(() => toast("已複製中英文行程"), fb); } catch (e) { fb(); }
  }, "行程調整");
});
