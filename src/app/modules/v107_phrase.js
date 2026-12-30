/* V10.7 旅行翻譯：印地語拼字與發音檢查
   ・2026/12/30 由 Claude 逐句再檢查 208 句的印地語拼字、文法與羅馬拼音。拼字都正確；
     改了 9 句：1 句拼音拼錯、1 句拼音照英文寫容易念錯、7 句改成當地人比較常用的口語說法。
     每句改過的都標示「已校對」並保留原本的寫法，可以對照。仍不是母語者校對。
   ・新增「拼音怎麼念」：給中文使用者的發音重點與稱呼。
   ・新增「當地人確認」：在印度請導遊或司機看一下，按「看得懂」或「看不懂」並記下對方建議的說法（會同步到兩台手機）。 */
const V107_FIX = [
  { id: "basic-14", hi: ["शौचालय कहाँ है?", "टॉयलेट कहाँ है?"], ro: ["Shauchalay kahaan hai?", "Toilet kahaan hai?"], why: "原本的「शौचालय」也正確，但比較正式；口語、招牌和問路大多直接說 toilet。" },
  { id: "train-09", ro: ["Mujhe coolie chahiye.", "Mujhe kuli chahiye."], why: "拼音照英文寫成 coolie 容易念錯；印地語念「ku-li」，兩個音都短。" },
  { id: "train-15", hi: ["क्या यह सीट किसी की है?", "क्या यह सीट खाली है?"], ro: ["Kya yeh seat kisi ki hai?", "Kya yeh seat khaali hai?"], en: ["Is this seat taken?", "Is this seat free?"], why: "原本是「這是誰的座位嗎」，文法對，但當地人通常問「這個座位空著嗎」。" },
  { id: "transport-07", hi: ["सौ रुपये ठीक हैं?", "सौ रुपये चलेगा?"], ro: ["Sau rupaye theek hain?", "Sau rupaye chalega?"], why: "講價時當地人習慣說「chalega?」（這樣可以嗎？），比原本的說法自然。" },
  { id: "food-11", hi: ["आप क्या सुझाएँगे?", "यहाँ क्या अच्छा है?"], ro: ["Aap kya sujhaayenge?", "Yahaan kya achha hai?"], en: ["What do you recommend?", "What's good here?"], why: "原本的「सुझाएँगे」比較書面；在餐廳問「這裡什麼好吃」更常用。" },
  { id: "food-17", hi: ["क्या कार्ड से भुगतान हो सकता है?", "क्या कार्ड से पेमेंट हो सकता है?"], ro: ["Kya card se bhugtaan ho sakta hai?", "Kya card se payment ho sakta hai?"], why: "「भुगतान」（付款）是正式用字；店家口語多半說 payment。" },
  { id: "temple-15", hi: ["क्या यह निःशुल्क है?", "क्या यह मुफ़्त है?"], ro: ["Kya yeh nihshulk hai?", "Kya yeh muft hai?"], why: "「निःशुल्क」多用在告示牌；口語說「मुफ़्त」（免費）。" },
  { id: "guide-06", ro: ["Kya yeh itihaas hai ya kivdanti?", "Kya yeh itihaas hai ya kinvadanti?"], why: "拼音漏了一個音：किंवदंती（傳說）念「kin-va-dan-ti」。印地語原文本來就是對的。" },
  { id: "sos-05", hi: ["यह आपातकाल है।", "यह इमरजेंसी है!"], ro: ["Yeh aapaatkaal hai.", "Yeh emergency hai!"], why: "「आपातकाल」是正式用字（新聞、公文）；緊急時大家直接說 emergency，比較快聽懂。" },
];
const V107_DATE = "2026/12/30";
let v107Applied = 0;
(function () {
  V107_FIX.forEach(f => {
    const p = V80_PH.find(x => x.id === f.id); if (!p) return;
    /* 只有內容還是原本那句時才改，避免改到別的句子 */
    if ((f.hi && p.hi !== f.hi[0]) || (f.ro && p.ro !== f.ro[0]) || (f.en && p.en !== f.en[0])) return;
    p.fix = { why: f.why, hi: f.hi ? f.hi[0] : "", ro: f.ro ? f.ro[0] : "", en: f.en ? f.en[0] : "" };
    if (f.hi) p.hi = f.hi[1]; if (f.ro) p.ro = f.ro[1]; if (f.en) p.en = f.en[1];
    v107Applied++;
  });
})();

function v107Ck(id) { const c = (STATE.phCheck || {})[id]; return c && (c.s === "ok" || c.s === "no") ? c : null; }
function v107CkCount() { const C = STATE.phCheck || {}; let ok = 0, no = 0; Object.keys(C).forEach(k => { if (C[k] && C[k].s === "ok") ok++; else if (C[k] && C[k].s === "no") no++; }); return { ok, no }; }
function v107Name(w) { return w === "jun" ? "均大" : w === "zi" ? "姿大" : ""; }
function v107RowExtra(p) {
  let pre = "", panel = "", btn = "";
  if (p.fix) pre += '<details class="v107-fix"><summary>已校對（' + V107_DATE + '）</summary><p>' + esc(p.fix.why) + '</p>'
    + '<p class="o">原本寫：' + (p.fix.hi ? '<span lang="hi">' + esc(p.fix.hi) + '</span> ' : '') + (p.fix.ro ? esc(p.fix.ro) : '') + (p.fix.en ? '（' + esc(p.fix.en) + '）' : '') + '</p></details>';
  if (p.hi && !p.mine) {
    const c = v107Ck(p.id), open = v107Open === p.id;
    if (c) pre += '<p class="v107-st ' + c.s + '">' + (c.s === "ok" ? "✓ 當地人看得懂" : "✗ 當地人看不懂") + '<small>' + esc((c.at || "").slice(5, 10).replace("-", "/")) + (v107Name(c.by) ? '・' + v107Name(c.by) : '') + '</small></p>'
      + (c.note ? '<p class="v107-sug">對方建議：<b lang="hi">' + esc(c.note) + '</b></p>' : '');
    btn = '<button class="ghost" data-v107open="' + esc(p.id) + '" aria-expanded="' + open + '">' + (c ? '改確認' : '當地人確認') + '</button>';
    panel = '<div class="v107-ck"' + (open ? '' : ' hidden') + ' id="v107ck-' + esc(p.id) + '"><p class="v107-tip">在印度時，請導遊、司機或飯店人員看一下這句，再按下面的按鈕。</p>'
      + '<div class="v107-btns"><button data-v107ck="ok|' + esc(p.id) + '">看得懂</button><button data-v107ck="no|' + esc(p.id) + '">看不懂</button>' + (c ? '<button class="ghost" data-v107ck="clr|' + esc(p.id) + '">清除</button>' : '') + '</div>'
      + '<label class="v107-in"><span>對方建議怎麼說（可不填）</span><input data-v107note="' + esc(p.id) + '" value="' + esc(c && c.note || "") + '" maxlength="120" placeholder="可以請對方直接打在這裡"></label></div>';
  }
  return { pre, panel, btn };
}
let v107Open = "";
(function () {
  const fR = v80PhRow;
  v80PhRow = function (p) {
    const h = fR(p); const x = v107RowExtra(p); if (!x.pre && !x.btn) return h;
    const i = h.indexOf('<div class="row">'), j = h.lastIndexOf('</div></div>'); if (i < 0 || j < i) return h;
    return h.slice(0, i) + x.pre + h.slice(i, j) + x.btn + '</div>' + x.panel + '</div>';
  };
  const fL = v80PhList;
  v80PhList = function () {
    if (!String(v80PhQ || "").trim() && v80PhCat === "checked") return v80PhAll().filter(p => v107Ck(p.id) || p.fix);
    return fL();
  };
  const fH = v80PhListHtml;
  v80PhListHtml = function () { if (!String(v80PhQ || "").trim() && v80PhCat === "checked" && !v80PhList().length) return '<p class="muted">還沒有校對或確認紀錄。</p>'; return fH(); };
})();
function v107GuideHtml() {
  const r = (a, b) => '<li><b>' + a + '</b><span>' + b + '</span></li>';
  return '<details class="card v107-guide"><summary><strong>拼音怎麼念（給中文使用者）</strong></summary>'
    + '<ul class="v107-g">'
    + r("aa、ee、oo", "要拉長：naam（名字）、theek（好）、door（遠）。")
    + r("單獨的 a", "短而輕，像「ㄜ」：bas（夠了）念起來接近「ㄅㄜㄙ」，不是「巴斯」。")
    + r("hai、hain、main", "念起來像「嘿」「嘿～」「妹～」；字尾的 n 是鼻音，不必把 n 念出來。nahin（不）也一樣。")
    + r("kh、gh、chh、th、dh、ph、bh", "字母後面的 h 表示要噴氣。th 不是英文的 th，ph 也不是 f：phir（再）念「ㄆ一ㄦ」，不是 fir。")
    + r("k、t、p、ch（後面沒有 h）", "不噴氣，聽起來比中文的ㄎㄊㄆ輕，接近ㄍㄉㄅ。")
    + r("-iye 結尾", "kijiye、dijiye、boliye 是有禮貌的請求，對陌生人、司機、店員都用這種，不會失禮。")
    + '</ul><p class="v107-h"><b>稱呼</b>：對司機、店員可以叫 <b>Bhaiya</b>（大哥），對女性叫 <b>Didi</b>（大姐）；名字或稱呼後面加 <b>ji</b>（例如 Guide ji）表示尊敬。</p>'
    + '<p class="v107-h">拼音只是幫助開口，念不準也沒關係，大多數人都聽得懂；最保險的是按「大字」直接給對方看印地語。</p>'
    + '<p class="v107-h">按 🔊 印 沒有聲音時：iPhone 到 設定 → 輔助使用 → 朗讀內容 → 聲音，確認有「印地語」語音。</p></details>';
}
(function () {
  const fP = v80PhrasePage;
  v80PhrasePage = function () {
    let h = fP();
    const C = v107CkCount();
    h = h.replace(/<p class="muted" style="font-size:12px;line-height:1\.7">印地語與拼音由 Claude 依常用說法撰寫，未經母語者逐句校對；/,
      '<p class="muted" style="font-size:12px;line-height:1.7">印地語與拼音由 Claude 撰寫，' + V107_DATE + ' 再逐句檢查拼字、文法與拼音：拼字都正確，改了 ' + v107Applied + ' 句比較自然的說法或拼音（標示「已校對」）。仍不是印地語母語者校對；'
      + (C.ok + C.no ? '目前當地人確認：看得懂 ' + C.ok + ' 句、看不懂 ' + C.no + ' 句。' : '到印度後可以在每句下面記錄「當地人確認」。'));
    h = h.replace('<label class="j-field" style="margin:6px 0"><span>搜尋（中文、英文、印地語或拼音）</span>', v107GuideHtml() + '<label class="j-field" style="margin:6px 0"><span>搜尋（中文、英文、印地語或拼音）</span>');
    h = h.replace('data-v80phc="mine">我的句子</button>', 'data-v80phc="mine">我的句子</button><button class="' + (v80PhCat === "checked" && !v80PhQ ? 'on' : '') + '" data-v80phc="checked">校對與確認</button>');
    return h;
  };
})();

function v107Save(id, patch, msg) {
  STATE.phCheck = STATE.phCheck || {};
  const prev = STATE.phCheck[id] ? Object.assign({}, STATE.phCheck[id]) : undefined;
  const cur = Object.assign({}, prev || {}, patch, { by: (typeof v98Who === "function" ? v98Who() : "") || (prev && prev.by) || "", at: new Date().toISOString() });
  STATE.phCheck[id] = cur;
  if (saveState(msg) === false) { if (prev) STATE.phCheck[id] = prev; else delete STATE.phCheck[id]; return false; }
  return true;
}
function v107Repaint(id) { v107Open = ""; if (typeof v80PhRefresh === "function") v80PhRefresh(); }
document.addEventListener("click", function (ev) {
  const b = ev.target.closest && ev.target.closest("[data-v107open]"); if (!b) return; ev.preventDefault();
  const id = b.dataset.v107open, el = document.getElementById("v107ck-" + id); if (!el) return;
  const show = el.hidden; document.querySelectorAll(".v107-ck").forEach(x => { x.hidden = true; }); document.querySelectorAll("[data-v107open]").forEach(x => x.setAttribute("aria-expanded", "false"));
  el.hidden = !show; b.setAttribute("aria-expanded", String(show)); v107Open = show ? id : "";
  if (show) { const i = el.querySelector("input"); if (i) setTimeout(() => el.scrollIntoView({ block: "nearest" }), 0); }
});
document.addEventListener("click", function (ev) {
  const b = ev.target.closest && ev.target.closest("[data-v107ck]"); if (!b) return; ev.preventDefault();
  safe(() => {
    const [a, id] = b.dataset.v107ck.split("|"); if (!V80_PH.some(p => p.id === id)) return;
    const box = b.closest(".v107-ck"), inp = box && box.querySelector("[data-v107note]"), note = inp ? String(inp.value || "").trim().slice(0, 120) : "";
    if (a === "clr") {
      const prev = (STATE.phCheck || {})[id]; if (!prev) return;
      /* 清除：記成空白狀態（同步時另一台也會清掉） */
      if (!v107Save(id, { s: "", note: "" }, "已清除確認")) return;
    } else if (a === "ok" || a === "no") { if (!v107Save(id, { s: a, note }, a === "ok" ? "已記錄：看得懂" : "已記錄：看不懂")) return; }
    v107Repaint(id);
  }, "當地人確認");
});
document.addEventListener("change", function (ev) {
  const t = ev.target; if (!t || !t.dataset || !t.dataset.v107note) return;
  const id = t.dataset.v107note, c = (STATE.phCheck || {})[id], note = String(t.value || "").trim().slice(0, 120);
  if (!c || !c.s || c.note === note) return;
  safe(() => { if (v107Save(id, { note }, "已存對方建議")) v107Repaint(id); }, "對方建議");
});

document.head.insertAdjacentHTML("beforeend", '<style id="v107Css">'
  + '.v107-fix{margin:6px 0 2px;font-size:13px}.v107-fix>summary{cursor:pointer;min-height:36px;display:flex;align-items:center;gap:8px}'
  + '.v107-fix>summary{color:#1F5C46;font-weight:600}.v107-fix p{margin:4px 0;line-height:1.6}.v107-fix .o{color:#8A7B69}'
  + '.v107-st{margin:4px 0;font-size:13px;font-weight:600;display:flex;gap:8px;align-items:center}.v107-st.ok{color:#1F5C46}.v107-st.no{color:#B54708}.v107-st small{font-weight:400;color:#8A7B69}.v107-ck{margin:6px 0;padding:10px;border:1px dashed #D9CBB3;border-radius:12px;font-size:13px}'
  + '.v107-btns{display:grid;grid-template-columns:1fr 1fr auto;gap:6px;margin:6px 0}.v107-btns button{min-height:44px}.v107-tip{margin:4px 0;color:#6B5F52;line-height:1.6}'
  + '.v107-in{display:grid;gap:4px;margin:4px 0 8px}.v107-in span{font-size:12px;color:#6B5F52}.v107-in input{min-height:44px;font-size:16px}.v107-sug{margin:4px 0}'
  + '.v107-guide>summary{min-height:44px;display:flex;align-items:center;cursor:pointer}.v107-g{list-style:none;margin:8px 0;padding:0}.v107-g li{display:grid;gap:2px;padding:8px 0;border-bottom:1px dashed #EADFCB}.v107-g b{color:#1F5C46}.v107-g span,.v107-h{font-size:14px;line-height:1.7}'
  + 'body.dark .v107-fix>summary,body.dark .v107-st.ok,body.dark .v107-g b{color:#9ED9BC}body.dark .v107-st.no{color:#F3C98B}body.dark .v107-tip,body.dark .v107-in span{color:#BFB2A0}'
  + '</style>');
