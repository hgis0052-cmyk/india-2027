/* V11.1 景點深度頁：每個行程景點一頁，17 項
   名稱、照片或原創插畫、重要程度、建議停留、歷史、宗教、神祇與人物、神話、建築與象徵、哲學、必做、注意、觀察、問導遊、導航、相關學習、我的紀錄。
   內容來源依序：神聖場域導覽 → 參拜導覽 → 參拜規則 → 每日課程 → V11.1 補充資料；沒有的欄位就不顯示，不自行編造。
   沒有授權照片的景點，用原創示意插畫，並標明「不是實景照片」。
   已造訪＝時間軸同一格的勾選（同一筆紀錄）；收藏各自保存；照片和現場參觀模式存在同一個地方（只在這台手機）；筆記兩人共用。 */
(function () {
  const css = '.v112 .card{border-radius:18px}.v112-hd h2{margin:0;font-size:22px}.v112-hd .en{color:#6B5F52;font-size:14px;margin:2px 0 6px}.v112-bd{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}'
   + '.v112-bd span{font-size:13px;border-radius:999px;padding:3px 10px;background:#F3EFE8;color:#3D352D;font-weight:600}.v112-bd .m{background:#FDF1E6;color:#9A3412}.v112-bd .r{background:#E8F3EE;color:#1F5C46}.v112-bd .f{background:#F1EDE6;color:#5B5045}'
   + '.v112-ill{border-radius:14px;overflow:hidden;background:#FFF8EF;border:1px solid #EFE4D2}.v112-ill svg{display:block;width:100%;height:auto}.v112-ill figcaption{font-size:12.5px;color:#6B5F52;padding:6px 10px}'
   + '.v112 h3{margin:0 0 6px;font-size:17px}.v112 p{margin:4px 0;line-height:1.65;font-size:15px}.v112 ul,.v112 ol{margin:4px 0;padding-left:20px;font-size:15px;line-height:1.6}'
   + '.v112-k{display:inline-block;font-size:11.5px;border-radius:6px;padding:1px 6px;margin-left:6px;background:#EEF2F8;color:#2F4B7C;font-weight:600;vertical-align:middle}'
   + '.v112-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 0}.v112-acts a,.v112-acts button{min-height:46px;border-radius:12px;border:1px solid #E5D8C3;background:#FFFCF7;font-size:15px;display:flex;align-items:center;justify-content:center;text-decoration:none;color:inherit;font-weight:600}'
   + '.v112-acts [aria-pressed=true]{background:#E8F3EE;border-color:#7FB59B;color:#1F5C46}.v112-ln{display:flex;flex-wrap:wrap;gap:6px}.v112-ln button{min-height:42px;padding:4px 12px;border-radius:999px;border:1px solid #E5D8C3;background:#FFFCF7;font-size:14px}'
   + 'body.dark .v112-ill{background:#22352f;border-color:var(--line)}body.dark .v112-acts a,body.dark .v112-acts button,body.dark .v112-ln button{background:#22352f;border-color:var(--line);color:var(--text)}body.dark .v112-bd span{background:#2a2622;color:var(--text)}';
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();
/* 地名對照：時間軸文字裡用簡稱的景點（3/4 Mangala Gauri、3/5 苦行山） */
const V112_ALIAS = { "mangala-gauri": ["Mangala Gauri"], dungeshwari: ["Dungeshwari"] };
(function () { const f = v81xPlace; v81xPlace = function (d, text) { const r = f(d, text); if (r) return r;
  const t = String(text || ""); let bk = null, bp = 1e9;
  ((d && d.places) || []).forEach(k => (V112_ALIAS[k] || []).forEach(n => { const i = t.indexOf(n); if (i > -1 && i < bp) { bp = i; bk = k; } }));
  if (!bk) return null; const x = typeof v101SpotAt === "function" ? v101SpotAt(t) : null; if (x && x.p < bp) return null; return bk; }; })();

/* 原創示意插畫（簡單幾何，不描繪真實建築的細節） */
function v112Ill(type) {
  const sky = '<rect width="320" height="150" fill="#F6E7CF"/><circle cx="262" cy="38" r="16" fill="#F2B84B" opacity=".85"/>', g = '<rect y="128" width="320" height="22" fill="#D9C3A0"/>';
  const S = {
   temple: '<path d="M130 128V84h60v44z" fill="#C9844E"/><path d="M160 22l26 62h-52z" fill="#B5652F"/><rect x="152" y="98" width="16" height="30" rx="8" fill="#6B3A1E"/><path d="M160 14v10" stroke="#B5652F" stroke-width="3"/><path d="M100 128v-28h30v28zM190 128v-28h30v28z" fill="#D9A06A"/>',
   tomb: '<rect x="96" y="84" width="128" height="44" fill="#F4F0E8" stroke="#CDBFA8"/><path d="M128 84a32 30 0 0 1 64 0z" fill="#FBF8F2" stroke="#CDBFA8"/><path d="M160 46v8" stroke="#CDBFA8" stroke-width="3"/><rect x="72" y="58" width="8" height="70" fill="#EDE6DA"/><rect x="240" y="58" width="8" height="70" fill="#EDE6DA"/><path d="M150 128v-22a10 10 0 0 1 20 0v22z" fill="#CDBFA8"/>',
   fort: '<path d="M40 128V78h240v50z" fill="#B5513A"/><path d="M40 78v-10h16v10h16v-10h16v10h16v-10h16v10h16v-10h16v10h16v-10h16v10h16v-10h16v10h16v-10h16v10h16v-10h16v10" fill="#B5513A"/><path d="M146 128v-30a14 14 0 0 1 28 0v30z" fill="#5E2A1E"/><rect x="60" y="58" width="22" height="70" fill="#A2452F"/><rect x="238" y="58" width="22" height="70" fill="#A2452F"/>',
   palace: '<rect x="80" y="62" width="160" height="66" fill="#E59A8C"/><g fill="#B85C4E">' + [0, 1, 2, 3, 4].map(i => '<rect x="' + (92 + i * 30) + '" y="74" width="16" height="20" rx="8"/><rect x="' + (92 + i * 30) + '" y="102" width="16" height="20" rx="8"/>').join("") + '</g><path d="M80 62l80-26 80 26z" fill="#D0786A"/>',
   stupa: '<rect x="96" y="108" width="128" height="20" fill="#C98F5A"/><path d="M108 108a52 52 0 0 1 104 0z" fill="#D9A06A"/><rect x="150" y="44" width="20" height="14" fill="#B5652F"/><path d="M160 30v14" stroke="#8C4A22" stroke-width="3"/>',
   ghat: '<rect y="96" width="320" height="54" fill="#8FB7C9"/>' + [0, 1, 2, 3, 4].map(i => '<rect x="0" y="' + (60 + i * 8) + '" width="' + (200 - i * 24) + '" height="8" fill="' + (i % 2 ? "#C9A97C" : "#D8BC93") + '"/>').join("") + '<path d="M40 60V30h20v30zM90 60V40h16v20z" fill="#B5652F"/>',
   river: '<rect y="92" width="320" height="58" fill="#8FB7C9"/><path d="M0 108c40-8 80 8 120 0s80-8 120 0 60 6 80 0" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><path d="M120 110l40-6 40 6-10 8h-60z" fill="#8C4A22"/>',
   mountain: '<path d="M0 128l90-80 60 46 50-62 120 96z" fill="#9C8A6B"/><path d="M200 32l20 24h-40z" fill="#C2B293"/><rect x="190" y="40" width="20" height="8" fill="#B5513A"/>',
   ruins: [0, 1, 2, 3].map(i => '<rect x="' + (30 + i * 70) + '" y="' + (80 + (i % 2) * 14) + '" width="56" height="' + (48 - (i % 2) * 14) + '" fill="#B5513A"/><path d="M' + (30 + i * 70) + ' ' + (92 + (i % 2) * 14) + 'h56M' + (30 + i * 70) + ' ' + (104 + (i % 2) * 14) + 'h56" stroke="#8C3A26"/>').join(""),
   museum: '<path d="M90 70l70-30 70 30z" fill="#C9B08A"/><rect x="90" y="70" width="140" height="8" fill="#B89B70"/>' + [0, 1, 2, 3, 4].map(i => '<rect x="' + (98 + i * 28) + '" y="80" width="12" height="44" fill="#E8DCC6"/>').join("") + '<rect x="86" y="124" width="148" height="6" fill="#B89B70"/>',
   market: [0, 1, 2].map(i => '<rect x="' + (30 + i * 92) + '" y="82" width="80" height="46" fill="#E8D2B0"/><path d="M' + (26 + i * 92) + ' 82h88l-8-18h-72z" fill="' + ["#C0392B", "#1F7A5A", "#E07A2E"][i] + '"/>').join(""),
   workshop: '<rect x="80" y="80" width="160" height="48" fill="#E8D2B0"/><path d="M76 80h168l-12-22H88z" fill="#B5652F"/><circle cx="130" cy="104" r="10" fill="#F4F0E8" stroke="#1F7A5A" stroke-width="3"/><circle cx="190" cy="104" r="10" fill="#F4F0E8" stroke="#C0392B" stroke-width="3"/>',
   gate: '<path d="M110 128V58h100v70h-30V96a20 20 0 0 0-40 0v32z" fill="#C9A97C"/><rect x="104" y="50" width="112" height="10" fill="#B89B70"/>',
   garden: '<rect x="60" y="108" width="200" height="20" fill="#8FB7C9"/><circle cx="80" cy="92" r="18" fill="#5E9C76"/><circle cx="240" cy="92" r="18" fill="#5E9C76"/><circle cx="160" cy="86" r="22" fill="#4F8A66"/><rect x="77" y="100" width="6" height="12" fill="#6B4E2E"/><rect x="237" y="100" width="6" height="12" fill="#6B4E2E"/><rect x="157" y="98" width="6" height="14" fill="#6B4E2E"/>',
   observatory: '<path d="M70 128l90-80v80z" fill="#D9A06A"/><path d="M160 128V48" stroke="#8C4A22" stroke-width="3"/><path d="M180 128a40 40 0 0 1 80 0z" fill="#E8C48E"/>',
   cave: '<path d="M0 128c40-60 100-90 160-90s120 30 160 90z" fill="#9C8A6B"/><path d="M130 128v-26a30 26 0 0 1 60 0v26z" fill="#4A3B2A"/>',
   statue: '<rect x="120" y="108" width="80" height="20" fill="#C9B08A"/><circle cx="160" cy="48" r="14" fill="#C98F5A"/><path d="M132 108c0-30 12-46 28-46s28 16 28 46z" fill="#B5652F"/>',
   monument: '<path d="M148 128l4-96h16l4 96z" fill="#B5513A"/><path d="M146 70h28M147 96h26M150 48h20" stroke="#8C3A26" stroke-width="3"/>'
  };
  return '<svg viewBox="0 0 320 150" role="img" aria-label="原創示意插畫">' + sky + g + (S[type] || S.temple) + '</svg>';
}
function v112Arr(v) { if (!v) return []; if (Array.isArray(v)) return v.map(x => Array.isArray(x) ? x[0] : String(x)).filter(Boolean); return String(v).split(/(?<=[？?])\s*[,，；;]?\s*/).map(x => x.trim()).filter(Boolean); }
function v112Min(t) { const m = /^(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/.exec(String(t || "")); if (!m) return 0; return ((+m[3]) * 60 + (+m[4])) - ((+m[1]) * 60 + (+m[2])); }
/* 一個時段 → 景點資料 */
function v112Ctx(dId, i) {
  const d = DATA.itinerary.find(x => x.id === dId); if (!d || !d.slots[i]) return null;
  const s = d.slots[i], text = s[1], key = slotKey(d, i), k = v81xPlace(d, text), sp = typeof v101SpotAt === "function" ? v101SpotAt(text) : null;
  const spot = !k && sp && sp.s ? sp.s : null; if (!k && !spot) return null;
  /* 地名只出現在括號說明裡（例如「不強制安排摩訶菩提寺」）就不算這個景點 */
  if (k && !s[2]) { const nm = v81xSplit(text).name, a0 = DATA.attractions[k]; const hasName = n => n && n.length >= 2 && (nm.indexOf(n) > -1 || nm.toLowerCase().indexOf(String(n).toLowerCase()) > -1);
    if (!hasName(a0.zh) && !hasName(a0.en) && !(V112_ALIAS[k] || []).some(hasName) && !/[A-Za-z]{4,}/.test(nm)) return null; }
  const c = u85Ctx(d, key, text, k), id = k || "s:" + spot.id;
  return Object.assign(c, { id, spot, slot: s, i, X: (typeof V112_PL !== "undefined" && V112_PL[id]) || {}, C: (typeof DAILY_COURSE !== "undefined" && DAILY_COURSE[d.id]) || null });
}
function v112Visits(id) { const out = []; DATA.itinerary.forEach(d => d.slots.forEach((s, i) => { const k = v81xPlace(d, s[1]); let sid = k; if (!k) { const x = typeof v101SpotAt === "function" ? v101SpotAt(s[1]) : null; sid = x && x.s ? "s:" + x.s.id : null; } if (sid === id) out.push({ d, i, s }); })); return out; }
let v112Cur = null, v112Back = null;
function v112Page() {
  const c = v112Cur ? v112Ctx(v112Cur.d, v112Cur.i) : null;
  if (!c) return '<div class="card"><p>找不到這個景點。</p><button class="ghost" data-go="itin">回到行程</button></div>';
  const { d, a, s, g, tp, X, spot, slot } = c, name = a ? a.zh : spot.zh, en = a ? a.en : spot.en, mq = (a && (a.mq || a.en)) || spot.mq || spot.en;
  const lv = slot[2] === "*" ? ["m", "必去"] : slot[2] === "~" ? ["f", "彈性・選配"] : ["r", "推薦"], min = v112Min(slot[0]);
  const vis = v112Visits(c.id), md = x => (+x.d.date.slice(5, 7)) + "/" + (+x.d.date.slice(8, 10));
  const ph = a && typeof v85Attr === "function" ? v85Attr(c.k) : null;
  const fig = ph ? v85AttrFig(c.k) : '<figure class="v112-ill">' + v112Ill(X.ill || (spot && spot.type === "ghat" ? "ghat" : "temple")) + '<figcaption>原創示意插畫（不是實景照片）。還沒有可授權的實景照片；到現場可以用下方「拍照」存下自己的照片。</figcaption></figure>';
  const sec = (t, body, kind) => body ? '<section class="card"><h3>' + t + (kind ? '<span class="v112-k">' + kind + '</span>' : '') + '</h3>' + body + '</section>' : '';
  const P = v => v ? '<p>' + esc(v) + '</p>' : '';
  const L = arr => arr && arr.length ? '<ul>' + arr.map(x => '<li>' + (typeof v111Tbc === "function" ? v111Tbc(x) : esc(x)) + '</li>').join("") + '</ul>' : '';
  const hist = (s && s.hist) || (g && g.hist) || X.h || (a && a.intro) || "";
  const rel = X.r || (tp && tp.rel) || (g && g.rel) || "";
  const gods = (s && s.deity) || (g && g.deity) || X.g || "";
  const myth = (s && s.myth) || (g && g.myth) || X.m || "";
  const arch = (s && s.arch) || (g && g.arch) || X.a || "";
  const phil = (s && s.phil) || (g && g.phil) || X.p || "";
  const rules = (tp ? (tp.quick || []) : []).slice(0, 5).concat(X.n || []), et = (s && s.etiquette) || (g && g.etiquette) || "";
  const obs = v112Arr((s && s.observe) || (g && g.observe)).concat(X.o || []);
  const ask = v112Arr((s && s.ask) || (g && g.ask)).concat(X.q || []);
  const nk = c.nk, done = !!(STATE.done && STATE.done[c.key]), fv = !!(STATE.fav && STATE.fav["pl:" + c.id]), np = typeof mediaFor === "function" ? mediaFor("site", u85SiteId(c)).length : 0, note = (STATE.plNote || {})[c.id] || "";
  const learn = [c.k ? '<button data-v74ent="pla:' + esc(c.k) + '">歷史與知識</button>' : '', g ? '<button data-v74go="temple:' + esc(c.k) + '">參拜導覽</button>' : '', tp ? '<button data-v80tp="go|' + esc(tp.id) + '">參拜規則與來源</button>' : '', s ? '<button data-v81xsite="' + esc(s.id) + '">神聖場域導覽</button>' : '',
    '<button data-v112day="' + d.id + '">' + md({ d }) + ' 今日研究與靈魂探索</button>'].join("");
  return '<div class="v112">'
   + '<div class="row" style="margin:4px 0 8px"><button class="ghost" data-v112day="' + d.id + '">‹ 回到 ' + md({ d }) + ' 行程</button></div>'
   + '<section class="card v112-hd"><h2>' + esc(name) + '</h2><p class="en">' + esc(en || "") + (a && a.city ? '・' + esc(a.city) : '') + '</p>' + fig
   + '<div class="v112-bd"><span class="' + lv[0] + '">重要程度：' + lv[1] + '</span><span>建議停留：' + (min > 0 ? (min >= 60 ? Math.floor(min / 60) + " 小時" + (min % 60 ? " " + (min % 60) + " 分" : "") : min + " 分鐘") + '（依行程表）' : '依現場安排') + '</span>'
   + '<span>行程：' + vis.map(md).filter((x, i, A) => A.indexOf(x) === i).join("、") + '</span></div>'
   + '<div class="v112-acts"><a href="' + esc(navUrl(mq)) + '" target="_blank" rel="noopener">Google Maps 導航</a><button type="button" data-v112done="' + esc(d.id + "|" + c.i) + '" aria-pressed="' + done + '">' + (done ? '✓ 已造訪' : '標記已造訪') + '</button>'
   + '<button type="button" data-v112fav="' + esc(c.id) + '" aria-pressed="' + fv + '">' + (fv ? '★ 已收藏' : '☆ 收藏') + '</button><button type="button" data-v112ph="1"' + (window.indexedDB ? '' : ' disabled') + '>拍照' + (np ? '（' + np + '）' : '') + '</button></div>'
   + '<input type="file" accept="image/*" capture="environment" id="v112Cam" hidden><p class="muted" id="v112CamSt" aria-live="polite" style="font-size:13px;margin:4px 0 0"></p></section>'
   + sec("必做體驗", L(X.x))
   + sec("注意事項", L(rules) + (et ? P(et) : ''))
   + sec("歷史背景", P(hist), "歷史")
   + sec("宗教背景", P(rel), "宗教")
   + sec("神祇與人物", P(gods))
   + sec("神話傳說", P(myth), "宗教傳說，不是史實")
   + sec("建築與象徵", P(arch))
   + sec("哲學思想", P(phil), "哲學")
   + sec("現場可以觀察的細節", L(obs))
   + sec("可以問導遊", ask.length ? '<ol>' + ask.map(q => '<li>' + esc(q) + '</li>').join("") + '</ol>' : '')
   + sec("相關學習", '<div class="v112-ln">' + learn + '</div>')
   + sec("我的紀錄", '<p class="muted" style="font-size:13px">「已造訪」和時間軸的勾選是同一筆；照片只存在這台手機；筆記兩人共用。</p><textarea data-v112note="' + esc(c.id) + '" style="width:100%;min-height:80px;font-size:15px" placeholder="在這裡看到、聽到、想到的">' + esc(note) + '</textarea>')
   + '<p class="muted" style="font-size:12.5px;margin:8px 4px">內容標示：[W] 維基百科、[U] UNESCO、[B] 比哈爾觀光局、[A] Google Arts & Culture、[G] 一般知識；標示「待核實」「待當地確認」的地方，請以現場說明為準。</p></div>';
}
SUBS.push(["place", "景點深度頁"]);
(function () { const fRS = renderSub; renderSub = function (key) { if (key === "place") { currentSub2 = key; return safe(() => v112Page(), "景點深度頁"); } return fRS(key); }; })();
function v112Open(dId, i) { v112Cur = { d: dId, i: +i }; setTab("sub", { sub: "place" }); window.scrollTo(0, 0); }

/* 時間軸：每個景點加上「景點深度頁」 */
(function () { const fT = v81xTimeline; v81xTimeline = function (d, isToday, cn) { const h = fT(d, isToday, cn);
  return safe(() => { const t = document.createElement("template"); t.innerHTML = h;
    d.slots.forEach((s, i) => { if (!v112Ctx(d.id, i)) return; const li = t.content.querySelector('[id="v81x-' + slotKey(d, i) + '"]'); if (!li) return;
      const row = li.querySelector(".v81x-row"); const b = '<button type="button" data-v112pl="' + d.id + '|' + i + '">景點深度頁</button>';
      if (row) row.insertAdjacentHTML("afterbegin", b); else li.insertAdjacentHTML("beforeend", '<div class="v81x-row">' + b + '</div>'); });
    const w = document.createElement("div"); w.appendChild(t.content); return w.innerHTML; }, "景點深度頁") || h; }; })();
/* 今日研究：景點連結改成打開景點深度頁 */
(function () { if (typeof v111Sites !== "function") return; const fR = v111Research; v111Research = function (d) { let h = fR(d);
  const firsts = {}; d.slots.forEach((s, i) => { const c = v112Ctx(d.id, i); if (c && !(c.id in firsts)) firsts[c.id] = i; });
  const btns = Object.keys(firsts).map(id => { const c = v112Ctx(d.id, firsts[id]); const nm = c.a ? c.a.zh : c.spot.zh; return '<button type="button" data-v112pl="' + d.id + '|' + firsts[id] + '">' + esc(nm) + '</button>'; }).join("");
  if (!btns) return h;
  return h.replace(/<div class="v111-blk"><h4>和今天的景點連結<\/h4><div class="v111-chips">[\s\S]*?<\/div><\/div>/, "").replace('<div class="v111-chips"><button type="button" data-v74go="today">', '<div class="v111-blk"><h4>今天的景點深度頁</h4><div class="v111-chips">' + btns + '</div></div><div class="v111-chips"><button type="button" data-v74go="today">'); }; })();
/* 神聖場域導覽：連回行程中的景點（學習 → 景點） */
(function () { if (typeof siteDetail !== "function") return; const fS = siteDetail; siteDetail = function (id) { const h = fS(id);
  return safe(() => { const out = []; DATA.itinerary.forEach(d => d.slots.forEach((s, i) => { const c = v112Ctx(d.id, i); if (c && c.s && c.s.id === id && !out.some(x => x.id === c.id && x.d === d.id)) out.push({ id: c.id, d: d.id, i, nm: c.a ? c.a.zh : c.spot.zh, md: (+d.date.slice(5, 7)) + "/" + (+d.date.slice(8, 10)) }); }));
    if (!out.length) return h;
    return h + '<section class="card"><h3>在這趟行程中</h3><div class="row">' + out.map(x => '<button class="ghost" data-v112pl="' + x.d + '|' + x.i + '">' + esc(x.md + " " + x.nm) + '・景點深度頁</button>').join("") + '</div></section>'; }, "神聖場域導覽") || h; }; })();

/* ---- 事件 ---- */
document.addEventListener("click", function (ev) {
  const t = ev.target.closest && ev.target.closest("[data-v112pl],[data-v112day],[data-v112done],[data-v112fav],[data-v112ph]"); if (!t) return; ev.preventDefault();
  safe(() => {
    if (t.dataset.v112pl) { const [d, i] = t.dataset.v112pl.split("|"); v112Open(d, i); return; }
    if (t.dataset.v112day) { activeDay = t.dataset.v112day; setTab("itin"); return; }
    if (t.dataset.v112done) { const [dId, i] = t.dataset.v112done.split("|"); const d = DATA.itinerary.find(x => x.id === dId); const k = slotKey(d, +i); STATE.done = STATE.done || {}; if (STATE.done[k]) delete STATE.done[k]; else STATE.done[k] = true; saveState(); rerenderCurrent(); return; }
    if (t.dataset.v112fav) { const k = "pl:" + t.dataset.v112fav; STATE.fav = STATE.fav || {}; if (STATE.fav[k]) delete STATE.fav[k]; else STATE.fav[k] = true; saveState(); rerenderCurrent(); return; }
    if (t.dataset.v112ph) { const c = document.getElementById("v112Cam"); if (c) { c.value = ""; c.click(); } return; }
  }, "景點深度頁");
});
document.addEventListener("change", function (ev) {
  const t = ev.target; if (!t || t.id !== "v112Cam" || !t.files || !t.files[0] || !v112Cur) return;
  const c = v112Ctx(v112Cur.d, v112Cur.i); if (!c) return; const file = t.files[0], st = document.getElementById("v112CamSt"), say = m => { if (st) st.textContent = m; };
  if (!/^image\//.test(file.type || "image/")) { say("只接受照片檔。"); return; } if (file.size > 15 * 1024 * 1024) { say("照片太大（超過 15 MB），沒有存入。"); return; }
  say("照片處理中…"); const nm = c.a ? c.a.zh : c.spot.zh;
  mediaRead(file).then(mediaShrink).then(r => mediaSave({ id: "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: nm, author: "均大／姿大", src: "", license: MEDIA_LICENSES[0], date: c.d.date, site: u85SiteId(c), note: "景點深度頁", data: r.data, w: r.w, h: r.h, created: new Date().toISOString() }))
    .then(() => { rerenderCurrent(); const s2 = document.getElementById("v112CamSt"); if (s2) s2.textContent = "已存入「我的旅行照片」（只在這台手機）。"; })
    .catch(() => say("這張照片無法讀取，沒有存入。"));
});
document.addEventListener("input", function (ev) { const t = ev.target; if (!t || !t.dataset || !t.dataset.v112note) return; STATE.plNote = STATE.plNote || {}; const v = String(t.value).slice(0, 4000); if (v) STATE.plNote[t.dataset.v112note] = v; else delete STATE.plNote[t.dataset.v112note]; saveState(); });
