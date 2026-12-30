/* V10.5 記帳：自動帶入城市、城市與類別統計、最終結算畫面
   ・快速記帳：城市依「日期＋時間」自動帶入（換城市的那天，中午 12 點前算出發城市、之後算抵達城市）；改日期或時間會跟著改，自己改過城市就不再自動改
   ・統計：城市名稱統一（「阿格拉 Agra」「阿格拉」算同一個）；類別與城市都有比例條、筆數；城市依行程順序，並列出住幾晚、平均每晚；可切換全部／均大負擔／姿大負擔
   ・最終結算：結算結果、結算前要確認的紀錄、個人明細、不算花費的提款與換匯、匯出、標記結算完成
   所有金額都用每筆紀錄當時存下的換算（或信用卡實際結算）；更新匯率不會改變。不新增預算。 */
const V105_ALIAS = { "德里": "新德里", "新德里": "新德里", "delhi": "新德里", "new delhi": "新德里", "jaipur": "齋浦爾", "齋浦爾": "齋浦爾", "agra": "阿格拉", "阿格拉": "阿格拉",
  "varanasi": "瓦拉納西", "瓦拉納西": "瓦拉納西", "sarnath": "鹿野苑", "鹿野苑": "鹿野苑", "舊德里": "新德里", "old delhi": "新德里", "bodh gaya": "菩提伽耶", "bodhgaya": "菩提伽耶", "菩提伽耶": "菩提伽耶", "gaya": "伽耶", "伽耶": "伽耶", "goa": "果阿", "果阿": "果阿", "台北": "台灣", "桃園": "台灣", "台灣": "台灣", "abhaneri": "阿巴內里", "fatehpur sikri": "法特普爾西克里" };
const V105_ORDER = ["台灣（行前）", "台灣", "新德里", "齋浦爾", "阿巴內里", "法特普爾西克里", "阿格拉", "瓦拉納西", "鹿野苑", "菩提伽耶", "伽耶", "果阿", "台灣（回國後）"];
let v105Who = "all", v105Confirm = false;

function v105CityName(s) {
  s = String(s || "").trim(); if (!s) return "未填";
  if (V105_ORDER.includes(s)) return s;
  if (/→/.test(s)) return s.split(/→/).map(x => v105CityName(x)).join(" → ");
  s = s.replace(/附近$/, "");
  const zh = s.split(/\s*[A-Za-z(（]/)[0].replace(/附近$/, "").trim(), lc = s.toLowerCase().replace(/[()（）]/g, "").trim();
  return V105_ALIAS[zh] || V105_ALIAS[lc] || V105_ALIAS[lc.split(",")[0].trim()] || zh || s;
}
function v105CityAt(date, time) {
  const days = DATA.itinerary || []; if (!date || !days.length) return "";
  if (date < days[0].date) return "台灣（行前）"; if (date > days[days.length - 1].date) return "台灣（回國後）";
  const d = days.find(x => x.date === date); if (!d) return "";
  const parts = String(d.city || "").split(/→/).map(x => v105CityName(x)).filter(x => x && x !== "未填");
  if (!parts.length) return "";
  if (parts.length > 1 && time && time < "12:00") return parts[0];
  return parts[parts.length - 1];
}
/* 每個城市住幾晚（依住宿資料） */
function v105Nights() { const N = {}; (DATA.hotels || []).forEach(h => { const c = v105CityName(h.city); N[c] = (N[c] || 0) + (h.nights || 0); }); return N; }

/* ---------- 快速記帳：城市自動帶入 ---------- */
(function () {
  const fF = v80ExpForm;
  v80ExpForm = function () {
    const h = fF.apply(this, arguments);
    try {
      if (v80ExpEdit || v80ExpRefund) return h;
      const t = document.createElement("template"); t.innerHTML = h; const R = t.content, f = R.querySelector("#v80ExpForm"); if (!f) return h;
      const dt = f.querySelector('input[name="date"]'), tm = f.querySelector('input[name="time"]'), ci = f.querySelector('input[name="city"]'); if (!dt || !ci) return h;
      const c = v105CityAt(dt.value, tm ? tm.value : ""); if (c) { ci.setAttribute("value", c); ci.setAttribute("data-v105auto", "1"); }
      ci.setAttribute("list", "v105Cities");
      if (!R.querySelector("#v105Cities")) f.insertAdjacentHTML("beforeend", '<datalist id="v105Cities">' + V105_ORDER.map(x => '<option value="' + esc(x) + '">').join("") + '</datalist>');
      const ctx = R.querySelector(".v81e-ctx"); if (ctx && c) ctx.textContent = "自動帶入：" + dt.value.slice(5).replace("-", "/") + "・" + c + (tm && tm.value ? "・" + tm.value : "");
      return t.innerHTML;
    } catch (e) { return h; }
  };
})();
document.addEventListener("input", function (ev) { const t = ev.target; if (t && t.name === "city" && t.form && t.form.getAttribute("id") === "v80ExpForm") t.removeAttribute("data-v105auto"); });
document.addEventListener("change", function (ev) {
  const t = ev.target; if (!t || !t.form || t.form.getAttribute("id") !== "v80ExpForm" || (t.name !== "date" && t.name !== "time")) return;
  const f = t.form, ci = f.elements.namedItem("city"); if (!ci || !ci.hasAttribute("data-v105auto")) return;
  const c = v105CityAt((f.elements.namedItem("date") || {}).value, (f.elements.namedItem("time") || {}).value); if (c) ci.value = c;
  const ctx = f.closest(".v81e") && f.closest(".v81e").querySelector(".v81e-ctx"); if (ctx && c) ctx.textContent = "自動帶入：" + String(f.elements.namedItem("date").value || "").slice(5).replace("-", "/") + "・" + c + (f.elements.namedItem("time").value ? "・" + f.elements.namedItem("time").value : "");
});

/* ---------- 統計 ---------- */
function v105Stats(who) {
  const S = { total: 0, n: 0, cat: {}, city: {}, skipped: 0, skippedN: 0 };
  (STATE.expenses || []).forEach(x => {
    if (!x || !x.paid || x.kind === "atm" || x.kind === "exchange") return;
    let v = v80Val(x);
    if (who !== "all") { const s = v80Share(x); if (s === null || !V80_PAYERS.includes(x.payer)) { S.skipped += v; S.skippedN++; return; } const sh = who === "jun" ? s : 1 - s; if (!sh) return; v = v * sh; }
    S.total += v; S.n++;
    const c = v80Cat(x), ct = v105CityName(x.city);
    S.cat[c] = S.cat[c] || { v: 0, n: 0 }; S.cat[c].v += v; S.cat[c].n++;
    S.city[ct] = S.city[ct] || { v: 0, n: 0 }; S.city[ct].v += v; S.city[ct].n++;
  });
  return S;
}
function v105Bars(obj, total, order, extra) {
  let keys = Object.keys(obj);
  const at = k => { const i = order ? order.indexOf(String(k).split(" → ")[0]) : -1; return i < 0 ? 99 : i + (/→/.test(k) ? 0.5 : 0); };
  if (order) keys.sort((a, b) => { const i = at(a), j = at(b); return i - j || obj[b].v - obj[a].v; });
  else keys.sort((a, b) => obj[b].v - obj[a].v);
  const max = Math.max(1, ...keys.map(k => Math.abs(obj[k].v)));
  if (!keys.length) return '<p class="v105-empty">還沒有紀錄。</p>';
  return '<ul class="v105-bars">' + keys.map(k => { const v = obj[k].v, r = total ? v / total * 100 : 0, pct = r > 0 && r < 1 ? "不到 1" : Math.round(r);
    return '<li><div class="r"><b>' + esc(k) + '</b><span class="a">' + v80Ntd(v) + '</span></div><div class="bar" aria-hidden="true"><i style="width:' + Math.max(2, Math.round(Math.abs(v) / max * 100)) + '%"></i></div><div class="m">' + pct + '%・' + obj[k].n + ' 筆' + (extra ? extra(k, v) : '') + '</div></li>'; }).join("") + '</ul>';
}
function v105StatsHtml(prefix) {
  const S = v105Stats(v105Who), N = v105Nights();
  const tab = (k, l) => '<button type="button" class="' + (v105Who === k ? 'on' : '') + '" data-v105who="' + k + '" aria-pressed="' + (v105Who === k) + '">' + l + '</button>';
  return '<div class="v105-who" role="group" aria-label="統計對象">' + tab("all", "全部花費") + tab("jun", "均大的部分") + tab("zi", "姿大的部分") + '</div>'
    + (v105Who !== "all" && S.skippedN ? '<p class="v105-note">有 ' + S.skippedN + ' 筆（' + v80Ntd(S.skipped) + '）還沒選誰付或算誰的，沒有算進個人部分。</p>' : '')
    + '<div class="v105-grid"><div class="card"><h3>各類別</h3>' + v105Bars(S.cat, S.total) + '</div>'
    + '<div class="card"><h3>各城市</h3>' + v105Bars(S.city, S.total, V105_ORDER, (k, v) => N[k] ? '・住 ' + N[k] + ' 晚，平均每晚 ' + v80Ntd(v / N[k]) : '') + '<p class="v105-note">城市依行程順序；「阿格拉 Agra」和「阿格拉」算同一個城市。平均每晚是這個城市的花費除以住宿晚數，只是參考。</p></div></div>';
}
(function () {
  const fB = renderBudget;
  renderBudget = function () {
    const h = fB.apply(this, arguments);
    try {
      const t = document.createElement("template"); t.innerHTML = h; const R = t.content;
      const h3 = Array.from(R.querySelectorAll("h3")).find(x => x.textContent.trim() === "各類別"); if (!h3) return h;
      const grid = h3.closest(".grid") || h3.closest(".card"); const box = document.createElement("div"); box.id = "v105Stats"; box.innerHTML = v105StatsHtml(); grid.replaceWith(box);
      const sp = Array.from(R.querySelectorAll(".card")).find(c => { const z = c.querySelector(":scope > h3"); return z && z.textContent.trim() === "雙人分帳"; });
      if (sp) sp.insertAdjacentHTML("beforeend", '<div class="row" style="margin-top:8px"><button class="primary" data-go="sub" data-sub="settle">打開最終結算</button></div>');
      return t.innerHTML;
    } catch (e) { console.warn("v105", e); return h; }
  };
})();

/* ---------- 最終結算 ---------- */
function v105Issues() {
  const X = (STATE.expenses || []).filter(x => x && x.kind !== "atm" && x.kind !== "exchange");
  const I = [], seedId = "seed-flight-eva-2027", Y = X.filter(x => x.id !== seedId);
  const add = (key, title, L, why, act) => { if (L.length) I.push({ key, title, L, why, act }); };
  add("payer", "還沒選「誰付的錢」", Y.filter(x => x.paid && !V80_PAYERS.includes(x.payer)), "總支出有算，但不知道誰付的，所以先不算進誰要給誰。", "edit");
  add("owner", "還沒選「算誰的」", Y.filter(x => x.paid && V80_PAYERS.includes(x.payer) && (x.owner === "pending" || !x.owner)), "總支出有算，但還沒選兩人平分、均大的或姿大的，所以先不算進誰要給誰。可以一筆一筆選，或到記帳頁按「全部設成兩人平分」。", "own");
  add("unpaid", "標示「未付款」的紀錄", X.filter(x => !x.paid), "不算進任何金額。如果其實已經付了，請編輯並勾選已付款。", "edit");
  add("rate", "外幣沒有換算金額", X.filter(x => x.paid && x.cur !== "TWD" && Number(x.amount) > 0 && !(Number(x.twd) > 0) && !(Number(x.cardTwd) > 0)), "沒有新台幣金額，總支出會少算。請編輯並填入當時匯率或信用卡結算金額。", "edit");
  const seed = X.find(x => x.id === seedId); if (seed && (seed.owner === "pending" || !seed.owner)) I.push({ key: "eva", title: "長榮來回機票：單人或雙人總價待確認", L: [seed], why: "目前只算一次、沒有乘以二。確認後請編輯這筆，選「誰付的錢」和「算誰的」。", act: "edit" });
  if (typeof v104Pays === "function") { const U = (DATA.hotels || []).map(h => [h, v104Pays(h.id)]).filter(([h, p]) => p.unpaid > 0); if (U.length) I.push({ key: "stay", title: "住宿訂單還有未付金額", L: [], stays: U, why: "訂單金額不算花費；實際付了以後，請記一筆住宿付款。", act: "stay" }); }
  return I;
}
function v105Settle() {
  const T = v80ExpTotals(), net = T.netJun;
  const dir = Math.abs(net) < 1 ? "" : (net > 0 ? "姿大應付給均大" : "均大應付給姿大");
  return { T, net, dir, amt: Math.abs(net), text: dir ? dir + " " + v80Ntd(Math.abs(net)) : "兩人已平均分擔，不需要互相付款" };
}
/* 結算完成標記：存成清單裡的一筆（id=final），兩台手機同步時整筆一起更新 */
function v105Done() { return (STATE.settleLog || []).find(x => x && x.id === "final") || null; }
function v105Sig() { const T = v80ExpTotals(); return Math.round(T.total) + "|" + Math.round(T.netJun) + "|" + T.n; }
function v105Text() {
  const s = v105Settle(), T = s.T, S = v105Stats("all");
  const top = Object.entries(S.cat).sort((a, b) => b[1].v - a[1].v).slice(0, 5).map(([k, o]) => k + " " + v80Ntd(o.v)).join("、");
  return ["均大♾️姿大 INDIA 2027 旅費結算", "旅程總支出：" + v80Ntd(T.total) + "（" + T.n + " 筆）", "均大付了 " + v80Ntd(T.jun + T.fund / 2) + "，該出 " + v80Ntd(T.bJun), "姿大付了 " + v80Ntd(T.zi + T.fund / 2) + "，該出 " + v80Ntd(T.bZi),
    T.fund ? "共同資金付的 " + v80Ntd(T.fund) + " 算兩人各出一半，已加在「付了」裡" : "", "結算：" + s.text, T.pend ? "另有 " + v80Ntd(T.pend) + " 還沒選誰付或算誰的，沒有算進結算。" : "", "主要花費：" + top, "（金額以每筆紀錄當時的換算或信用卡結算為準）"].filter(Boolean).join("\n");
}
function v105Page() {
  const s = v105Settle(), T = s.T, I = v105Issues(), done = v105Done(), changed = done && done.sig !== v105Sig();
  const atm = (STATE.expenses || []).filter(x => x && x.kind === "atm"), exc = (STATE.expenses || []).filter(x => x && x.kind === "exchange");
  const sumCur = L => { const o = {}; L.forEach(x => { o[x.cur || "?"] = (o[x.cur || "?"] || 0) + (Number(x.amount) || 0); }); return Object.entries(o).map(([c, v]) => c + " " + Math.round(v).toLocaleString()).join("、") || "—"; };
  const person = who => { const S = v105Stats(who); return Object.entries(S.cat).sort((a, b) => b[1].v - a[1].v).map(([k, o]) => '<li><span>' + esc(k) + '</span><b>' + v80Ntd(o.v) + '</b></li>').join("") || '<li><span>還沒有紀錄</span></li>'; };
  const rec = x => '<div class="v105-rec"><div><b>' + esc(x.name || "未命名") + '</b><small>' + esc((x.date || "").slice(5).replace("-", "/")) + '・' + esc(x.payer || "誰付的未選") + '・' + esc(v104FmtSafe(x)) + '</small></div><button class="ghost" data-v105edit="' + esc(x.id) + '">編輯</button></div>';
  let h = '<h2>最終結算</h2><p class="muted" style="font-size:13px">金額以每筆紀錄當時存下的換算或信用卡實際結算為準，更新匯率不會改變。ATM 提款與換匯不算花費。</p>';
  h += '<section class="card v105-res"><span class="k">結算結果</span><p class="big">' + esc(s.text) + '</p>'
    + '<div class="v105-two"><div><span>均大</span><p>付了 <b>' + v80Ntd(T.jun + T.fund / 2) + '</b></p><p>該出 <b>' + v80Ntd(T.bJun) + '</b></p></div><div><span>姿大</span><p>付了 <b>' + v80Ntd(T.zi + T.fund / 2) + '</b></p><p>該出 <b>' + v80Ntd(T.bZi) + '</b></p></div></div>'
    + '<p class="v105-note">付了比該出多的人，另一個人要把差額給他。' + (T.fund ? '共同資金付的 ' + v80Ntd(T.fund) + ' 算兩人各出一半，已加在「付了」裡。' : '') + '旅程總支出 ' + v80Ntd(T.total) + '（' + T.n + ' 筆）' + (T.pend ? '；其中 ' + v80Ntd(T.pend) + ' 還沒選誰付或算誰的，沒有算進結算。' : '。') + '</p>'
    + (done ? '<p class="v105-done' + (changed ? ' warn' : '') + '">' + (changed ? '標記結算之後，紀錄又有變動，請重新確認。' : '已在 ' + esc(done.at.slice(0, 10).replace(/-/g, "/")) + ' 標記結算完成：' + esc(done.text)) + '</p>' : '') + '</section>';
  h += '<section class="card"><h3>結算前要確認（' + (I.length ? I.reduce((a, x) => a + (x.L.length || x.stays.length), 0) + ' 項' : '沒有') + '）</h3>'
    + (I.length ? I.map(x => '<details class="v105-iss"' + (x.key === "owner" || x.key === "payer" ? ' open' : '') + '><summary><b>' + esc(x.title) + '</b><span>' + (x.L.length || x.stays.length) + '</span></summary><p class="v105-note">' + esc(x.why) + '</p>'
      + (x.act === "stay" ? x.stays.map(([ho, p]) => '<div class="v105-rec"><div><b>' + esc(ho.zh) + '</b><small>未付 ' + (p.approx ? '約 ' : '') + esc(v104Fmt(p.unpaid, p.unpaidCur)) + '</small></div><button class="ghost" data-v104pay="' + ho.id + '">記一筆付款</button></div>').join("")
        : x.act === "own" ? '<p><button class="ghost" data-go="sub" data-sub="expenses">到記帳頁一次選好</button></p>' + x.L.slice(0, 8).map(rec).join("") : x.L.slice(0, 12).map(rec).join("") + (x.L.length > 12 ? '<p class="v105-note">還有 ' + (x.L.length - 12) + ' 筆，請在記帳頁「全部紀錄」查看。</p>' : ''))
      + '</details>').join("") : '<p class="v105-ok">每一筆都選好誰付、算誰的，可以結算。</p>') + '</section>';
  h += '<section class="v105-sec"><h3>分類與城市</h3>' + v105StatsHtml() + '</section>';
  h += '<section class="card"><h3>兩人各自的部分</h3><div class="grid cols2"><div><h4>均大</h4><ul class="v105-pl">' + person("jun") + '</ul></div><div><h4>姿大</h4><ul class="v105-pl">' + person("zi") + '</ul></div></div><p class="v105-note">只算「誰付的」和「算誰的」都選好的紀錄；兩人平分的各算一半。</p></section>';
  h += '<section class="card"><h3>不算花費的紀錄</h3><div class="v80-kv"><b>ATM 提款</b><span>' + atm.length + ' 筆・' + esc(sumCur(atm)) + '</span><b>換匯</b><span>' + exc.length + ' 筆・' + esc(sumCur(exc)) + '</span></div><p class="v105-note">提款與換匯只是把錢換成現金，用現金買東西時再記一筆，才不會重複計算。</p></section>';
  h += '<section class="card"><h3>匯出與完成</h3><div class="row"><button id="expCsv">下載 CSV（Excel 可開）</button><button class="ghost" data-v105copy="1">複製結算文字</button></div><details class="v105-txt"><summary>查看結算文字（可長按複製）</summary><textarea readonly rows="9">' + esc(v105Text()) + '</textarea></details>'
    + (done && !changed ? '<div class="row"><button class="ghost" data-v105undo="1">取消結算完成標記</button></div>'
      : '<div class="row"><button class="' + (v105Confirm ? 'danger' : 'primary') + '" data-v105done="1">' + (v105Confirm ? '確定標記結算完成（再按一次）' : '標記結算完成') + '</button></div>' + (I.some(x => x.key === "owner" || x.key === "payer") ? '<p class="v105-note">還有沒選誰付或算誰的紀錄；可以先標記，但結果不包含那些金額。</p>' : ''))
    + '<p class="v105-note">標記只是記下這次結算的金額與日期，不會鎖住或刪除任何紀錄。</p></section>';
  return '<div class="v105">' + h + '</div>';
}
function v104FmtSafe(x) { try { return (x.kind === "refund" ? "退款 " : "") + (x.cur === "TWD" ? v80Ntd(x.amount) : x.cur + " " + Number(x.amount || 0).toLocaleString()) + (x.cur !== "TWD" && Number(x.twd) > 0 ? "（" + v80Ntd(x.twd) + "）" : ""); } catch (e) { return ""; } }

SUBS.push(["settle", "最終結算"]);
(function () { const fRS = renderSub; renderSub = function (key) { if (key === "settle") { currentSub2 = key; return safe(() => v105Page(), "最終結算"); } return fRS(key); }; })();
document.addEventListener("click", function (ev) {
  const t = ev.target.closest && ev.target.closest("[data-v105who],[data-v105edit],[data-v105copy],[data-v105done],[data-v105undo]"); if (!t) return;
  safe(() => {
    const d = t.dataset;
    if (d.v105who) { v105Who = d.v105who; rerenderCurrent(); return; }
    if (d.v105edit) { v80ExpEdit = d.v105edit; v80ExpRefund = null; setTab("sub", { sub: "expenses" }); setTimeout(() => { const c = document.getElementById("v80ExpCard"); if (c) c.scrollIntoView({ block: "start" }); }, 60); return; }
    if (d.v105copy) { const txt = v105Text(); try { navigator.clipboard.writeText(txt).then(() => toast("已複製結算文字"), () => toast("無法複製")); } catch (e) { toast("無法複製"); } return; }
    if (d.v105done) {
      if (!v105Confirm) { v105Confirm = true; rerenderCurrent(); return; }
      const s = v105Settle(), prev = (STATE.settleLog || []).slice();
      STATE.settleLog = prev.filter(x => x && x.id !== "final").concat([{ id: "final", at: new Date().toISOString(), text: s.text, total: Math.round(s.T.total), net: Math.round(s.net), sig: v105Sig(), updatedAt: new Date().toISOString() }]);
      v105Confirm = false;
      if (saveState("已標記結算完成") === false) { STATE.settleLog = prev; }
      rerenderCurrent(); return;
    }
    if (d.v105undo) { const prev = (STATE.settleLog || []).slice(); STATE.settleLog = prev.filter(x => x && x.id !== "final"); if (saveState("已取消結算標記") === false) STATE.settleLog = prev; rerenderCurrent(); return; }
  }, "最終結算");
});
(function () { const fS = setTab; setTab = function (a, b) { v105Confirm = false; v105Who = "all"; return fS(a, b); }; })();
/* 首頁快捷「最終分帳」→ 最終結算 */
if (typeof V98_T !== "undefined" && V98_T.settle) { V98_T.settle[2] = 'data-go="sub" data-sub="settle"'; V98_T.settle[3] = "最終結算與雙人分帳"; }

document.head.insertAdjacentHTML("beforeend", '<style id="v105Css">'
  + '.v105-who{display:flex;gap:6px;margin:4px 0 10px}.v105-who button{flex:1;min-height:44px;border-radius:12px;border:1px solid #D9CBB3;background:#fff;color:#5E5347;font-size:14px}.v105-who button.on{background:#1F5C46;border-color:#1F5C46;color:#fff;font-weight:700}'
  + '.v105-bars{list-style:none;margin:0;padding:0}.v105-bars li{padding:8px 0;border-bottom:1px dashed #EADFCB}.v105-bars .r{display:flex;justify-content:space-between;gap:8px;font-size:15px}.v105-bars .a{font-weight:700}'
  + '.v105-bars .bar{height:8px;border-radius:4px;background:#F1EADF;margin:5px 0 3px;overflow:hidden}.v105-bars .bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#2F7A5B,#C98A1B)}.v105-bars .m{font-size:12px;color:#6B5F52}'
  + '.v105-grid{display:grid;grid-template-columns:1fr;gap:12px}@media(min-width:640px){.v105-grid{grid-template-columns:1fr 1fr}}.v105-grid>.card{margin:0}'
  + '.v105-note{font-size:12px;color:#6B5F52;line-height:1.6;margin:6px 0}.v105-empty{color:#8A7B69;font-size:14px}'
  + '.v105-res{background:linear-gradient(160deg,#1F5C46,#2F7A5B);color:#fff;border:0}.v105-res .k{font-size:12px;letter-spacing:.12em;opacity:.85}.v105-res .big{font-size:24px;font-weight:800;margin:6px 0 12px;font-family:"Noto Serif TC",Georgia,serif}'
  + '.v105-res .v105-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.v105-res .v105-two>div{background:rgba(255,255,255,.12);border-radius:14px;padding:10px 12px}.v105-res .v105-two span{font-size:13px;opacity:.9}.v105-res .v105-two p{margin:2px 0;font-size:13px}.v105-res .v105-two b{font-size:16px}'
  + '.v105-res .v105-note{color:rgba(255,255,255,.88)}.v105-done{margin:10px 0 0;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.16);font-size:13px}.v105-done.warn{background:#FDF1E8;color:#8A3B12}'
  + '.v105-iss{border-top:1px solid #EADFCB}.v105-iss>summary{list-style:none;display:flex;justify-content:space-between;align-items:center;min-height:52px;cursor:pointer}.v105-iss>summary::-webkit-details-marker{display:none}.v105-iss>summary span{min-width:2em;text-align:center;padding:2px 8px;border-radius:999px;background:#FDF1E8;color:#8A3B12;font-weight:700}'
  + '.v105-rec{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #EADFCB}.v105-rec>div{flex:1;min-width:0;display:grid}.v105-rec small{font-size:12px;color:#6B5F52}.v105-rec button{min-height:40px}'
  + '.v105-txt textarea{width:100%;font-size:14px;line-height:1.6;border-radius:10px;border:1px solid #D9CBB3;padding:8px;background:#FFFDF8}.v105-txt summary{min-height:44px;display:flex;align-items:center}'
  + '.v105-sec{margin:14px 0}.v105-sec>h3{margin:0 0 6px}'
  + '.v105-ok{color:#1F5C46;font-weight:600}.v105-pl{list-style:none;margin:0;padding:0}.v105-pl li{display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px dashed #EADFCB;font-size:14px}.v105 h4{margin:4px 0;color:#1F5C46}'
  + 'body.dark .v105-who button{background:#22332E;color:#EDE6D6;border-color:#3A4C46}body.dark .v105-who button.on{background:#2F7A5B}body.dark .v105-bars .bar{background:#2C3D38}'
  + '</style>');
