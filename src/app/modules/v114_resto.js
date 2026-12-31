/* V11.3 餐廳收藏
   記下吃過、想再去的餐廳：名稱、城市（依日期自動帶入）、哪一餐、推薦菜、價格、素食友善、辣度、衛生與飲水、想再去、推薦給朋友、備註、照片。
   兩人各自評分（均大、姿大分開存，不會互相蓋掉）；餐廳資料兩人共用。
   可以從記帳的「餐飲」紀錄一鍵加入（帶入名稱、日期、城市，並連結那筆花費）；每日頁「今日花費」也會列出當天的餐廳。
   刪除先放到「最近刪除」，可以復原；不會自動清掉。照片只存在這台手機。 */
(function () {
  const css = '.v114-c{border:1px solid #EFE4D2;border-radius:14px;padding:10px 12px;margin:0 0 10px;background:#fff}.v114-c h4{margin:0;font-size:16.5px}.v114-m{color:#6B5F52;font-size:13.5px;margin:2px 0 4px}'
   + '.v114-r{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;margin:4px 0;font-size:14px}.v114-st button{min-width:36px;min-height:36px;border:0;background:none;font-size:20px;line-height:1;padding:0;color:#C9B79A}.v114-st button.on{color:#E0A100}'
   + '.v114-tg{display:inline-block;font-size:12px;border-radius:999px;padding:2px 8px;margin:2px 4px 0 0;background:#F3EFE8;color:#3D352D}.v114-tg.g{background:#E8F3EE;color:#1F5C46}.v114-tg.o{background:#FDF1E6;color:#9A3412}'
   + '.v114-f label{display:block;margin:8px 0 2px;font-weight:600;font-size:14px}.v114-f input,.v114-f select,.v114-f textarea{width:100%;font-size:16px}.v114-f .ck{display:flex;gap:8px;align-items:center;font-weight:400}.v114-f .ck input{width:24px;height:24px}'
   + '.v114-flt{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.v114-flt button{min-height:40px;padding:4px 12px;border-radius:999px;border:1px solid #E5D8C3;background:#FFFCF7;font-size:14px}.v114-flt button[aria-pressed=true]{background:#1F5C46;color:#fff;border-color:#1F5C46}'
   + 'body.dark .v114-c{background:var(--card);border-color:var(--line)}body.dark .v114-flt button{background:#22352f;border-color:var(--line);color:var(--text)}body.dark .v114-tg{background:#2a2622;color:var(--text)}';
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  if (typeof V105_ORDER !== "undefined" && !V105_ORDER.includes("王舍城")) { const i = V105_ORDER.indexOf("伽耶"); V105_ORDER.splice(i > -1 ? i + 1 : V105_ORDER.length - 1, 0, "王舍城", "那爛陀"); }
  if (typeof V105_ALIAS !== "undefined") Object.assign(V105_ALIAS, { "王舍城": "王舍城", "rajgir": "王舍城", "那爛陀": "那爛陀", "nalanda": "那爛陀" });
})();
const V114_MEALS = ["早餐", "午餐", "晚餐", "點心或咖啡", "宵夜"], V114_VEG = ["不確定", "素食友善", "沒有素食"], V114_SPICY = ["不確定", "不辣", "小辣", "很辣"];
let v114Edit = null, v114Flt = "all", v114Q = "";
function v114All() { const R = STATE.restos || {}; return Object.keys(R).map(k => R[k]).filter(x => x && x.id); }
function v114Rate(id, who) { return Number((STATE.restoRate || {})[id + "|" + who]) || 0; }
function v114Me() { return typeof v111Who === "function" ? v111Who() : ""; }
function v114CanRate(who) { const me = v114Me(); return !me || me === who; }
function v114Stars(id, who) { const n = v114Rate(id, who), ok = v114CanRate(who), nm = who === "jun" ? "均大" : "姿大";
  return '<span class="v114-st" role="group" aria-label="' + nm + '的評分">' + nm + ' ' + [1, 2, 3, 4, 5].map(i => ok ? '<button type="button" class="' + (i <= n ? 'on' : '') + '" data-v114rate="' + esc(id + "|" + who + "|" + i) + '" aria-label="' + nm + '評 ' + i + ' 顆星" aria-pressed="' + (i <= n) + '">' + (i <= n ? '★' : '☆') + '</button>' : '<span style="font-size:18px;color:' + (i <= n ? '#E0A100' : '#C9B79A') + '">' + (i <= n ? '★' : '☆') + '</span>').join("") + (n ? '' : '<span class="muted" style="font-size:12.5px;margin-left:4px">' + (ok ? '點星星評分' : '還沒評分') + '</span>') + '</span>'; }
function v114Exp(x) { return x && x.expId ? (STATE.expenses || []).find(e => e.id === x.expId) : null; }
function v114Card(x) {
  const md = x.date ? (+x.date.slice(5, 7)) + "/" + (+x.date.slice(8, 10)) : "", e = v114Exp(x), np = typeof mediaFor === "function" ? mediaFor("site", "resto:" + x.id).length : 0;
  const q = [x.name, typeof v113CityEn === "function" ? v113CityEn(x.city) : "", x.addr || ""].filter(Boolean).join(" ");
  const tags = [x.again ? '<span class="v114-tg g">想再去</span>' : '', x.reco ? '<span class="v114-tg g">推薦給朋友</span>' : '', x.veg && x.veg !== "不確定" ? '<span class="v114-tg">' + esc(x.veg) + '</span>' : '', x.spicy && x.spicy !== "不確定" ? '<span class="v114-tg o">' + esc(x.spicy) + '</span>' : ''].join("");
  return '<div class="v114-c" id="v114-' + esc(x.id) + '"><h4>' + esc(x.name) + '</h4><p class="v114-m">' + esc([x.city, md, x.meal].filter(Boolean).join("・")) + '</p>'
   + '<div class="v114-r">' + v114Stars(x.id, "jun") + v114Stars(x.id, "zi") + '</div>' + (tags ? '<div>' + tags + '</div>' : '')
   + (x.dishes ? '<p style="margin:4px 0;font-size:14.5px"><b>推薦菜：</b>' + esc(x.dishes) + '</p>' : '') + (x.price ? '<p style="margin:2px 0;font-size:14px"><b>價格：</b>' + esc(x.price) + '</p>' : '')
   + (e ? '<p style="margin:2px 0;font-size:14px"><b>記帳：</b>' + esc(e.cur || "") + ' ' + Number(e.amount || 0).toLocaleString() + '（' + v80Ntd(v80Val(e)) + '）</p>' : '')
   + (x.clean ? '<p style="margin:2px 0;font-size:14px"><b>衛生與飲水：</b>' + esc(x.clean) + '</p>' : '') + (x.note ? '<p style="margin:2px 0;font-size:14px" class="muted">' + esc(x.note) + '</p>' : '')
   + '<div class="row" style="margin-top:6px"><button class="ghost" data-v114edit="' + esc(x.id) + '">編輯</button><a class="ghost" style="display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:12px;border:1px solid #E5D8C3;text-decoration:none;color:inherit" href="' + esc(navUrl(q)) + '" target="_blank" rel="noopener">導航</a>'
   + '<button class="ghost" data-v114ph="' + esc(x.id) + '"' + (window.indexedDB ? '' : ' disabled') + '>拍照' + (np ? '（' + np + '）' : '') + '</button><button class="ghost" data-v114del="' + esc(x.id) + '" style="color:#9a2d1b">刪除</button></div></div>';
}
function v114Form() {
  const R = STATE.restos || {}, x = v114Edit && v114Edit.id && R[v114Edit.id] ? R[v114Edit.id] : (v114Edit && v114Edit.pre) || {};
  const date = x.date || (v114Edit && v114Edit.date) || (typeof v80SelDate === "function" ? v80SelDate() : "") || "";
  const city = x.city || (typeof v105CityAt === "function" ? v105CityAt(date, x.meal === "早餐" ? "08:00" : x.meal === "午餐" ? "12:30" : "19:00") : "");
  const opt = (arr, v) => arr.map(o => '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>').join("");
  const exps = (STATE.expenses || []).filter(e => e && e.kind === "spend" && v80Cat(e) === "餐飲" && (!date || e.date === date || e.id === x.expId));
  return '<form id="v114Form" class="card v114-f" autocomplete="off"><h3 style="margin:0">' + (v114Edit && v114Edit.id ? '編輯餐廳' : '記一家餐廳') + '</h3>'
   + '<label for="v114n">餐廳名稱（必填）</label><input id="v114n" name="name" required maxlength="120" value="' + esc(x.name || "") + '" placeholder="店名，英文或中文都可以">'
   + '<div class="grid cols2"><div><label for="v114d">日期</label><input id="v114d" type="date" name="date" value="' + esc(date) + '"></div><div><label for="v114m">哪一餐</label><select id="v114m" name="meal">' + opt(V114_MEALS, x.meal || "午餐") + '</select></div></div>'
   + '<label for="v114c">城市（依日期自動帶入，可以改）</label><input id="v114c" name="city" maxlength="60" value="' + esc(city) + '" list="v114cl"><datalist id="v114cl">' + (typeof V105_ORDER !== "undefined" ? V105_ORDER.map(c => '<option value="' + esc(c) + '">').join("") : '') + '</datalist>'
   + '<label for="v114di">推薦菜</label><input id="v114di" name="dishes" maxlength="200" value="' + esc(x.dishes || "") + '" placeholder="例：Thali、Masala Dosa">'
   + '<label for="v114p">價格</label><input id="v114p" name="price" maxlength="80" value="' + esc(x.price || "") + '" placeholder="例：兩人約 ₹1,200">'
   + '<div class="grid cols2"><div><label for="v114v">素食</label><select id="v114v" name="veg">' + opt(V114_VEG, x.veg || "不確定") + '</select></div><div><label for="v114s">辣度</label><select id="v114s" name="spicy">' + opt(V114_SPICY, x.spicy || "不確定") + '</select></div></div>'
   + '<label for="v114cl2">衛生與飲水</label><input id="v114cl2" name="clean" maxlength="120" value="' + esc(x.clean || "") + '" placeholder="例：有瓶裝水、餐具乾淨">'
   + '<label for="v114a">地址或地標（選填，導航用）</label><input id="v114a" name="addr" maxlength="160" value="' + esc(x.addr || "") + '">'
   + '<label class="ck"><input type="checkbox" name="again"' + (x.again ? ' checked' : '') + '> 想再去</label><label class="ck"><input type="checkbox" name="reco"' + (x.reco ? ' checked' : '') + '> 推薦給朋友</label>'
   + '<label for="v114e">連結記帳（選填）</label><select id="v114e" name="expId"><option value="">不連結</option>' + exps.map(e => '<option value="' + esc(e.id) + '"' + (e.id === x.expId ? ' selected' : '') + '>' + esc((e.name || "餐飲") + "・" + (e.cur || "") + " " + Number(e.amount || 0).toLocaleString()) + '</option>').join("") + '</select>'
   + '<label for="v114no">備註</label><textarea id="v114no" name="note" maxlength="1000" rows="3">' + esc(x.note || "") + '</textarea>'
   + '<input type="hidden" name="id" value="' + esc((v114Edit && v114Edit.id) || "") + '">'
   + '<div class="row" style="margin-top:10px"><button class="primary" type="submit">儲存</button><button type="button" class="ghost" data-v114cancel="1">取消</button></div>'
   + '<p class="muted" style="font-size:12.5px">評分在儲存後的卡片上點星星；均大、姿大各評各的。</p></form>';
}
function v114Page() {
  const all = v114All(), live = all.filter(x => !x.del), gone = all.filter(x => x.del);
  const cities = (typeof V105_ORDER !== "undefined" ? V105_ORDER : []).filter(c => live.some(x => x.city === c)).concat([...new Set(live.map(x => x.city).filter(c => c && !(typeof V105_ORDER !== "undefined" && V105_ORDER.includes(c))))]);
  const q = v114Q.trim().toLowerCase();
  let L = live.filter(x => v114Flt === "all" || (v114Flt === "again" ? x.again : x.city === v114Flt)).filter(x => !q || [x.name, x.city, x.dishes, x.note, x.meal].join(" ").toLowerCase().includes(q));
  L.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || String(b.t || "").localeCompare(String(a.t || "")));
  const rs = live.map(x => [v114Rate(x.id, "jun"), v114Rate(x.id, "zi")]).flat().filter(n => n > 0), avg = rs.length ? (rs.reduce((a, b) => a + b, 0) / rs.length).toFixed(1) : "";
  const fb = (k, t) => '<button type="button" data-v114f="' + esc(k) + '" aria-pressed="' + (v114Flt === k) + '">' + esc(t) + '</button>';
  return '<div class="row" style="margin:4px 0 8px"><button class="ghost" data-go="sub" data-sub="expenses">‹ 記帳</button><button class="primary" data-v114new="">＋ 記一家餐廳</button></div>'
   + (v114Edit ? v114Form() : '')
   + '<section class="card"><h2 style="margin:0 0 4px">餐廳收藏</h2><p style="margin:2px 0">' + live.length + ' 家' + (live.length ? '・想再去 ' + live.filter(x => x.again).length + ' 家' + (avg ? '・平均 ' + avg + ' 顆星' : '') : '') + '</p>'
   + (live.length ? '<div class="v114-flt">' + fb("all", "全部") + fb("again", "想再去") + cities.map(c => fb(c, c)).join("") + '</div><input id="v114Q" type="search" value="' + esc(v114Q) + '" placeholder="搜尋店名、推薦菜、備註" aria-label="搜尋餐廳" style="width:100%;font-size:16px">' : '<p class="muted">還沒有記錄。可以按「＋ 記一家餐廳」，或在記帳的餐飲紀錄按「加到餐廳收藏」。</p>') + '</section>'
   + L.map(v114Card).join("") + (live.length && !L.length ? '<p class="muted">沒有符合的餐廳。</p>' : '')
   + (gone.length ? '<details class="card"><summary>最近刪除（' + gone.length + '）</summary>' + gone.map(x => '<div class="row" style="justify-content:space-between;align-items:center"><span>' + esc(x.name) + '<span class="muted" style="font-size:12.5px">・' + esc(x.city || "") + '</span></span><button class="ghost" data-v114undo="' + esc(x.id) + '">復原</button></div>').join("") + '<p class="muted" style="font-size:12.5px">刪除的餐廳先留在這裡，不會自動清掉。</p></details>' : '')
   + '<input type="file" accept="image/*" capture="environment" id="v114Cam" hidden><p class="muted" id="v114CamSt" aria-live="polite" style="font-size:13px"></p>';
}
SUBS.push(["restos", "餐廳收藏"]);
(function () { const fRS = renderSub; renderSub = function (key) { if (key === "restos") { currentSub2 = key; return safe(() => v114Page(), "餐廳收藏"); }
  const h = fRS(key); if (key !== "expenses" || typeof h !== "string") return h; return safe(() => { const t = document.createElement("template"); t.innerHTML = h; const first = t.content.querySelector(".card"); if (!first) return v114Entry() + h;
    first.insertAdjacentHTML("afterend", v114Entry()); const w = document.createElement("div"); w.appendChild(t.content); return w.innerHTML; }, "餐廳收藏") || h; }; })();
if (typeof V98_T !== "undefined") V98_T.resto = ["餐廳收藏", "#B5513A", 'data-go="sub" data-sub="restos"', "吃過、想再去的餐廳"];

/* 記帳：餐飲紀錄加上「加到餐廳收藏」 */
(function () { if (typeof v80ExpRow !== "function") return; const f = v80ExpRow; v80ExpRow = function (x) { const h = f(x); if (!x || x.kind !== "spend" || v80Cat(x) !== "餐飲") return h;
  const has = v114All().find(r => r.expId === x.id && !r.del); const b = '<button class="ghost" data-v114fromexp="' + esc(x.id) + '">' + (has ? '餐廳：已收藏' : '加到餐廳收藏') + '</button>';
  const i = h.indexOf('<button class="ghost" data-v80exp="del|'); return i > -1 ? h.slice(0, i) + b + h.slice(i) : h; }; })();
/* 記帳頁上方的入口 */
function v114Entry() { const n = v114All().filter(x => !x.del).length;
  return '<div class="card" id="v114Entry" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span><b>餐廳收藏</b><br><span class="muted" style="font-size:13px">' + (n ? n + ' 家・吃過、想再去的餐廳' : '吃過、想再去的餐廳') + '</span></span><button class="ghost" data-go="sub" data-sub="restos">打開</button></div>'; }
/* 每日頁「今日花費」：當天的餐廳 */
(function () { if (typeof v111Spend !== "function") return; const f = v111Spend; v111Spend = function (d) { const h = f(d); const L = v114All().filter(x => !x.del && x.date === d.date);
  const add = (L.length ? '<div class="v111-blk"><h4>今天的餐廳</h4><ul>' + L.map(x => '<li>' + esc(x.name) + (x.meal ? '（' + esc(x.meal) + '）' : '') + (x.again ? '・想再去' : '') + '</li>').join("") + '</ul></div>' : '') + '<div class="v111-chips"><button type="button" data-v114new="' + esc(d.date) + '">記錄今天的餐廳</button><button type="button" data-go="sub" data-sub="restos">餐廳收藏</button></div>';
  return h.replace(/<\/section>$/, add + '</section>'); }; })();

/* ---- 事件 ---- */
function v114Go() { setTab("sub", { sub: "restos" }); window.scrollTo(0, 0); }
let v114CamId = null;
document.addEventListener("click", function (ev) {
  const t = ev.target.closest && ev.target.closest("[data-v114new],[data-v114edit],[data-v114del],[data-v114undo],[data-v114rate],[data-v114fromexp],[data-v114f],[data-v114ph],[data-v114cancel]"); if (!t) return; ev.preventDefault();
  safe(() => {
    const R = (STATE.restos = STATE.restos || {});
    if (t.dataset.v114new !== undefined) { v114Edit = { date: t.dataset.v114new || "" }; v114Go(); return; }
    if (t.dataset.v114edit) { v114Edit = { id: t.dataset.v114edit }; v114Go(); return; }
    if (t.dataset.v114cancel) { v114Edit = null; rerenderCurrent(); return; }
    if (t.dataset.v114del) { const x = R[t.dataset.v114del]; if (!x) return; if (!confirm("刪除「" + x.name + "」？（會先放到「最近刪除」，可以復原）")) return; R[x.id] = Object.assign({}, x, { del: true, t: new Date().toISOString() }); saveState("已移到最近刪除"); rerenderCurrent(); return; }
    if (t.dataset.v114undo) { const x = R[t.dataset.v114undo]; if (!x) return; const y = Object.assign({}, x, { t: new Date().toISOString() }); delete y.del; R[x.id] = y; saveState("已復原"); rerenderCurrent(); return; }
    if (t.dataset.v114rate) { const [id, who, n] = t.dataset.v114rate.split("|"); if (!v114CanRate(who)) return; STATE.restoRate = STATE.restoRate || {}; const k = id + "|" + who; if (Number(STATE.restoRate[k]) === +n) delete STATE.restoRate[k]; else STATE.restoRate[k] = +n; saveState(); rerenderCurrent(); return; }
    if (t.dataset.v114fromexp) { const e = (STATE.expenses || []).find(x => x.id === t.dataset.v114fromexp); if (!e) return; const has = v114All().find(r => r.expId === e.id && !r.del);
      v114Edit = has ? { id: has.id } : { date: e.date || "", pre: { name: e.name || "", date: e.date || "", city: e.city || "", expId: e.id, meal: e.time ? (e.time < "10:30" ? "早餐" : e.time < "16:00" ? "午餐" : "晚餐") : "午餐" } }; v114Go(); return; }
    if (t.dataset.v114f) { v114Flt = t.dataset.v114f; rerenderCurrent(); return; }
    if (t.dataset.v114ph) { v114CamId = t.dataset.v114ph; const c = document.getElementById("v114Cam"); if (c) { c.value = ""; c.click(); } return; }
  }, "餐廳收藏");
});
document.addEventListener("submit", function (ev) {
  const f = ev.target; if (!f || !f.getAttribute || f.getAttribute("id") !== "v114Form") return; ev.preventDefault();
  safe(() => { const g = n => { const el = f.elements.namedItem(n); return el ? (el.type === "checkbox" ? el.checked : String(el.value || "").trim()) : ""; };
    const name = g("name"); if (!name) { toast("請填餐廳名稱"); return; }
    const R = (STATE.restos = STATE.restos || {}), id = g("id") || ("r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)), old = R[id] || {};
    R[id] = Object.assign({}, old, { id, name: name.slice(0, 120), date: g("date"), meal: g("meal"), city: g("city").slice(0, 60), dishes: g("dishes").slice(0, 200), price: g("price").slice(0, 80), veg: g("veg"), spicy: g("spicy"), clean: g("clean").slice(0, 120), addr: g("addr").slice(0, 160), again: !!g("again"), reco: !!g("reco"), expId: g("expId"), note: g("note").slice(0, 1000), t: new Date().toISOString(), by: v114Me() || "both" });
    if (!old.id) R[id].created = R[id].t;
    v114Edit = null; saveState("已儲存餐廳"); rerenderCurrent(); setTimeout(() => { const el = document.getElementById("v114-" + id); if (el && el.scrollIntoView) el.scrollIntoView({ block: "center" }); }, 0); }, "餐廳收藏");
});
let v114Tm = null;
document.addEventListener("input", function (ev) { const t = ev.target; if (!t || t.id !== "v114Q") return; v114Q = t.value; clearTimeout(v114Tm); const pos = t.selectionStart; v114Tm = setTimeout(() => { rerenderCurrent(); const n = document.getElementById("v114Q"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }, 250); });
document.addEventListener("change", function (ev) {
  const t = ev.target; if (!t) return;
  if (t.id === "v114d") { const c = document.getElementById("v114c"), m = document.getElementById("v114m"); if (c && typeof v105CityAt === "function") { const v = v105CityAt(t.value, m && m.value === "早餐" ? "08:00" : m && m.value === "午餐" ? "12:30" : "19:00"); if (v) c.value = v; } return; }
  if (t.id !== "v114Cam" || !t.files || !t.files[0] || !v114CamId) return;
  const x = (STATE.restos || {})[v114CamId]; if (!x) return; const file = t.files[0], st = document.getElementById("v114CamSt"), say = m => { if (st) st.textContent = m; };
  if (!/^image\//.test(file.type || "image/")) { say("只接受照片檔。"); return; } if (file.size > 15 * 1024 * 1024) { say("照片太大（超過 15 MB），沒有存入。"); return; }
  say("照片處理中…");
  mediaRead(file).then(mediaShrink).then(r => mediaSave({ id: "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: x.name, author: "均大／姿大", src: "", license: MEDIA_LICENSES[0], date: x.date || "", site: "resto:" + x.id, note: "餐廳收藏", data: r.data, w: r.w, h: r.h, created: new Date().toISOString() }))
    .then(() => { rerenderCurrent(); const s2 = document.getElementById("v114CamSt"); if (s2) s2.textContent = "已存入「我的旅行照片」（只在這台手機）。"; }).catch(() => say("這張照片無法讀取，沒有存入。"));
});
