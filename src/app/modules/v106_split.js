/* V10.6 分帳簡化
   ・記帳只問兩件事：「誰付的錢」、「這筆算誰的」（兩人平分／均大的／姿大的），新紀錄預設兩人平分
   ・下面一行白話說明：這筆之後誰要給誰多少（邊填邊更新）
   ・不是平分時，在「更多欄位」選其他比例
   ・還沒選的舊紀錄：可一筆一筆選，或按兩次「全部設成兩人平分」
   金額照舊用每筆紀錄當時的台幣換算；舊紀錄不會被自動改。 */
let v106AllAsk = false;

function v106WhoText(twd, payer, owner, ratioJun) {
  if (!owner || owner === "pending") return "還沒選「算誰的」：選好才會算進兩人誰要給誰。";
  if (!V80_PAYERS.includes(payer)) return "選好「誰付的錢」，就會算出誰要給誰。";
  const s = owner === "jun" ? 1 : owner === "zi" ? 0 : owner === "custom" ? Math.max(0, Math.min(100, Number(ratioJun) || 0)) / 100 : 0.5;
  const who = { 均大: "均大付", 姿大: "姿大付", 共同資金: "用共同資金付" }[payer];
  const of = owner === "shared" ? "兩人平分" : owner === "jun" ? "算均大的" : owner === "zi" ? "算姿大的" : "均大出 " + Math.round(s * 100) + "%、姿大出 " + Math.round((1 - s) * 100) + "%";
  if (!(twd > 0)) return who + "、" + of + "。填好金額就會算出誰要給誰。";
  const paidJun = payer === "均大" ? twd : payer === "姿大" ? 0 : twd / 2;
  const net = paidJun - twd * s;
  if (Math.abs(net) < 0.5) return who + "、" + of + " → 不用另外給錢。";
  return who + "、" + of + " → " + (net > 0 ? "姿大要給均大 " : "均大要給姿大 ") + v80Ntd(Math.abs(net)) + "。";
}
function v106FormTwd(f) {
  const g = n => (f.elements.namedItem(n) || {}).value;
  const amt = Number(g("amount")) || 0, cur = g("cur"), rate = cur === "TWD" ? 1 : Number(g("rate")) || Number((STATE.rates || {})[cur]) || 0;
  return amt * rate;
}
function v106Refresh(f) {
  const p = f.querySelector("#v106Who"), box = f.querySelector("#v106Own"); if (!p) return;
  const g = n => (f.elements.namedItem(n) || {}).value;
  const k = g("kind"); if (box) box.hidden = (k === "atm" || k === "exchange");
  p.textContent = v106WhoText(v106FormTwd(f), g("payer"), g("owner") || "pending", g("ratioJun"));
}
function v106Ev(ev) {
  const t = ev.target; if (!t || !t.form || t.form.getAttribute("id") !== "v80ExpForm") return;
  const f = t.form;
  /* 改了比例就自動選「其他比例」 */
  if (t.name === "ratioJun" && ev.type === "input") { const c = f.querySelector('input[name="owner"][value="custom"]'); if (c) c.checked = true; }
  if (["amount", "cur", "rate", "payer", "owner", "ratioJun", "kind"].includes(t.name)) v106Refresh(f);
}
document.addEventListener("input", v106Ev);
document.addEventListener("change", v106Ev);

/* 全部設成兩人平分（按兩次才會做） */
document.addEventListener("click", function (ev) {
  const b = ev.target.closest && ev.target.closest("[data-v106all]"); if (!b) return; ev.preventDefault();
  safe(() => {
    if (!v106AllAsk) { v106AllAsk = true; rerenderCurrent(); return; }
    v106AllAsk = false;
    const L = (STATE.expenses || []).filter(x => x && x.paid && (x.kind === "spend" || x.kind === "refund") && V80_PAYERS.includes(x.payer) && (x.owner === "pending" || !x.owner));
    const prev = L.map(x => [x, { owner: x.owner, ratioJun: x.ratioJun, shared: x.shared, updatedAt: x.updatedAt }]);
    const now = new Date().toISOString();
    L.forEach(x => { x.owner = "shared"; x.ratioJun = 50; x.shared = true; x.updatedAt = now; });
    if (saveState("已把 " + L.length + " 筆設成兩人平分") === false) prev.forEach(([x, o]) => Object.assign(x, o));
    rerenderCurrent();
  }, "全部設成兩人平分");
});
(function () { const fS = setTab; setTab = function (a, b) { v106AllAsk = false; return fS(a, b); }; })();

document.head.insertAdjacentHTML("beforeend", '<style id="v106Css">'
  + '.v106-who{margin:8px 0 4px;padding:10px 12px;border-radius:12px;background:#EEF5F0;color:#1F5C46;font-size:14px;line-height:1.55;font-weight:600}'
  + '.v106-cus{margin:6px 0 10px;padding:10px 12px;border:1px dashed #D9CBB3;border-radius:12px;display:grid;gap:6px;font-size:14px}.v106-cus label{display:flex;align-items:center;gap:8px;min-height:40px}.v106-cus input[type=radio]{width:22px;height:22px}.v106-cus input[type=number]{width:5em;display:inline-block;min-height:40px}'
  + '.v106-split .v106-big{font-size:21px;font-weight:800;color:#1F5C46;margin:4px 0 10px;font-family:"Noto Serif TC",Georgia,serif}'
  + '.v106-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.v106-two>div{background:#F7F1E6;border-radius:14px;padding:10px 12px}.v106-two span{font-size:13px;color:#6B5F52}.v106-two p{margin:2px 0;font-size:14px}.v106-two b{font-size:16px}'
  + '.v106-s{font-size:12px;color:#6B5F52;line-height:1.6;margin:8px 0}'
  + '.v81e-own .it{display:grid!important;grid-template-columns:repeat(3,1fr);gap:6px;align-items:center;padding:8px 0}.v81e-own .it .nm{grid-column:1/-1}.v81e-own .it button{min-height:44px;width:100%;margin:0}'
  + 'body.dark .v106-who{background:#22352f;color:#BFE3D0}body.dark .v106-two>div{background:#22332E}body.dark .v106-two span,body.dark .v106-s{color:#BFB2A0}body.dark .v106-split .v106-big{color:#9ED9BC}'
  + '</style>');
