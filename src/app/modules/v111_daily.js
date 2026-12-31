/* V11.0 每日深度探索：每日頁面依 1–10 的順序排列
   1 首圖 2 日期・主題・住宿 3 重要提醒 4 地圖與時間軸 5 必做體驗 6 今日研究 7 今日靈魂探索 8 今日流日能量 9 今日花費 10 照片與日誌
   原本的「今日資訊」「延誤調整」「更多今日內容」全部保留，放在最後。
   資料：體驗勾選存在 done（兩人共用）、收藏存在 fav（各自）、體驗心得存在 xNote（兩人共用）、研究筆記存在 rsNote（兩人共用）；
   自由書寫沿用原本的靈魂日誌（flowJournal：均大、姿大各自的空間，「共同」放在共用空間）；照片存在這台手機。 */
(function () {
  const css = '.v111{border-radius:18px}.v111 h3{margin:0 0 6px;font-size:17px}.v111-meta{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;font-size:14px;margin:0}.v111-meta dt{color:#6B5F52;font-weight:600}.v111-meta dd{margin:0}'
   + '.v111-imp{border-left:5px solid #B54708;background:#FFF8F1}.v111-imp ul{margin:4px 0 6px;padding-left:20px}.v111-imp li{margin:3px 0;font-size:15px}.v111-tbc{color:#9A3412;background:#FDEBD8;border-radius:6px;padding:0 4px;font-weight:600;white-space:nowrap}'
   + '.v111-tip{display:grid;grid-template-columns:5.2em 1fr;gap:6px 8px;font-size:14px;margin:6px 0}.v111-tip b{color:#6B5F52}'
   + '.v111-leg{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px;font-size:13px}.v111-t{display:inline-block;min-width:2.6em;text-align:center;border-radius:999px;padding:2px 8px;font-size:12px;font-weight:700}'
   + '.v111-t.m{background:#FDF1E6;color:#9A3412}.v111-t.r{background:#E8F3EE;color:#1F5C46}.v111-t.f{background:#F1EDE6;color:#5B5045}'
   + '.v111-x{border:1px solid #EFE4D2;border-radius:14px;padding:10px 12px;margin:0 0 8px;background:#fff}.v111-x.done{background:#F6FBF8;border-color:#CFE6DA}.v111-xh{display:flex;gap:10px;align-items:flex-start}'
   + '.v111-xh input{width:26px;height:26px;margin:2px 0 0;flex:none}.v111-xh .tx{flex:1;min-width:0}.v111-xh .tx .hd{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.v111-xh .tx .hd b{font-size:15.5px}.v111-xh .tx .ds{display:block;color:#5B5045;font-size:14px;margin-top:3px;line-height:1.5}'
   + '.v111-xa{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0 36px}.v111-xa button{min-height:40px;padding:4px 12px;border-radius:999px;border:1px solid #E5D8C3;background:#FFFCF7;font-size:14px}.v111-xa button[aria-pressed=true]{background:#FFF1D6;border-color:#E0B25A}'
   + '.v111-xn{margin:8px 0 0 36px}.v111-xn textarea{width:100%;min-height:70px;font-size:15px}'
   + '.v111-dep{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:4px 0 10px}.v111-dep button{min-height:44px;border-radius:12px;border:1px solid #E5D8C3;background:#FFFCF7;font-size:14px;padding:4px}.v111-dep button[aria-pressed=true]{background:#1F5C46;color:#fff;border-color:#1F5C46}'
   + '.v111-k{display:inline-block;font-size:12px;border-radius:6px;padding:1px 6px;margin:0 4px 2px 0;background:#EEF2F8;color:#2F4B7C;font-weight:600}'
   + '.v111-blk{margin:10px 0}.v111-blk h4{margin:0 0 4px;font-size:15px}.v111-blk p{margin:2px 0 6px;font-size:15px;line-height:1.6}.v111-blk ul,.v111-blk ol{margin:2px 0 6px;padding-left:20px;font-size:15px}'
   + '.v111-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.v111-chips button,.v111-chips a{min-height:40px;padding:4px 12px;border-radius:999px;border:1px solid #E5D8C3;background:#FFFCF7;font-size:14px;color:inherit;text-decoration:none;display:inline-flex;align-items:center}'
   + '.v111-note{font-size:13px;color:#6B5F52;background:#F7F3EC;border-radius:10px;padding:6px 10px;margin:4px 0 8px}'
   + '.v111-w label{display:block;margin:8px 0}.v111-w label span{display:block;font-weight:600;font-size:14px;margin-bottom:3px}.v111-w textarea{width:100%;min-height:80px;font-size:15px}'
   + '.v111-sp{display:flex;justify-content:space-between;gap:8px;font-size:14.5px;padding:4px 0;border-bottom:1px dashed #EFE4D2}'
   + 'body.dark .v111-imp{background:#2a2420}body.dark .v111-x{background:var(--card);border-color:var(--line)}body.dark .v111-x.done{background:#1f2e28}body.dark .v111-xa button,body.dark .v111-dep button,body.dark .v111-chips button,body.dark .v111-chips a{background:#22352f;border-color:var(--line);color:var(--text)}'
   + 'body.dark .v111-note{background:#2a2622;color:var(--text)}body.dark .v111-xh .tx .ds{color:var(--text)}body.dark .v111-tbc{background:#4a2a12;color:#ffd7b0}';
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();
const V111_TIER = { "必": ["m", "必做"], "推": ["r", "推薦"], "彈": ["f", "彈性"] };
let v111Depth = {}, v111Open = new Set();
function v111D(id) { return (typeof V111 !== "undefined" && V111[id]) || null; }
function v111XKey(d, x) { return "x:" + d.id + ":" + slotHash(x[1]); }
function v111Who() { try { const p = window.JZ_CLOUD && JZ_CLOUD.profile; if (p && !p.guest && (p.person === "jun" || p.person === "zi")) return p.person; } catch (e) {} return ""; }
function v111Can(who) { const me = v111Who(); return who === "shared" || !me || me === who; }
function v111Tbc(s) { return esc(s).replace(/待當地確認|待確認|待核實|待核對/g, m => '<span class="v111-tbc">' + m + '</span>'); }
function v111Goa(d) { return d.date >= "2027-03-09" && d.date <= "2027-03-15"; }
function v111Sec(t, sub) { return '<div class="v81x-sec"><h3>' + t + '</h3><span></span>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; }

/* 2｜日期・主題・住宿 */
function v111Summary(d, idx) {
  const wk = "日一二三四五六"[new Date(d.date + "T12:00:00").getDay()], h = d.hotel ? (DATA.hotels || []).find(x => x.id === d.hotel) : null;
  const hs = typeof v108HotelState === "function" ? v108HotelState(h) : null;
  const sl = (typeof SOUL_JOURNEY !== "undefined" && SOUL_JOURNEY.days) ? SOUL_JOURNEY.days.find(x => x.date === d.date) : null;
  return '<section class="card v111 v111-sum" id="v111Sum" aria-label="今日概要"><h3>Day ' + String(idx + 1).padStart(2, "0") + '・' + esc(d.date.slice(5).replace("-", "/")) + '（星期' + wk + '）</h3><dl class="v111-meta">'
   + '<dt>城市</dt><dd>' + esc(d.city || "") + '</dd><dt>主題</dt><dd>' + esc(d.theme || "") + '</dd>'
   + (sl ? '<dt>靈魂主題</dt><dd>' + esc(sl.title) + '</dd>' : '')
   + '<dt>住宿</dt><dd>' + (h ? esc(h.zh || "") + (hs ? '<br><span style="font-size:13px">' + v111Tbc(hs.t) + '</span>' : '') : (hs ? esc(hs.t) : '—')) + '</dd>'
   + (d.transport ? '<dt>交通</dt><dd>' + v111Tbc(d.transport) + '</dd>' : '') + '</dl></section>';
}
/* 3｜重要提醒 */
function v111Imp(d) {
  const D = v111D(d.id) || {}, imp = D.imp || [], notes = (d.notes || []).filter(n => imp.indexOf(n) < 0), tips = D.tip || [];
  const top = imp.length ? imp : notes.slice(0, 2);
  const restN = notes.filter(n => top.indexOf(n) < 0);
  const open = v111Open.has("imp:" + d.id);
  return '<section class="card v111 v111-imp" id="v111Imp" aria-label="今日重要提醒"><h3>今日重要提醒</h3><ul>' + top.map(n => '<li>' + v111Tbc(n) + '</li>').join("") + '</ul>'
   + ((restN.length || tips.length) ? '<details data-v111fold="imp:' + d.id + '"' + (open ? ' open' : '') + '><summary>全部注意事項（' + (restN.length + tips.length) + ' 項）</summary>'
     + (restN.length ? '<h4 style="margin:8px 0 2px;font-size:14px">行程備註</h4><ul>' + restN.map(n => '<li>' + v111Tbc(n) + '</li>').join("") + '</ul>' : '')
     + (tips.length ? '<div class="v111-tip">' + tips.map(t => '<b>' + esc(t[0]) + '</b><span>' + v111Tbc(t[1]) + '</span>').join("") + '</div>' : '')
     + '<p class="muted" style="font-size:12.5px;margin:6px 0 0">標示「待當地確認」的規定，請以現場公告或導遊說明為準。</p></details>' : '') + '</section>';
}
/* 5｜必做體驗 */
function v111Exp(d) {
  const D = v111D(d.id); if (!D || !D.x) return "";
  const keys = D.x.map(x => v111XKey(d, x)), doneN = keys.filter(k => STATE.done && STATE.done[k]).length, note = STATE.xNote || {};
  const goa = v111Goa(d) || d.date === "2027-03-08";
  const cards = D.x.map((x, i) => { const k = keys[i], t = V111_TIER[x[0]] || V111_TIER["彈"], dn = !!(STATE.done && STATE.done[k]), fv = !!(STATE.fav && STATE.fav[k]);
    const nt = note[k] || "", ph = typeof mediaFor === "function" ? mediaFor("site", "exp:" + k).length : 0, op = v111Open.has(k);
    return '<div class="v111-x' + (dn ? ' done' : '') + '"><div class="v111-xh"><input type="checkbox" class="check" data-v111x="' + esc(k) + '"' + (dn ? ' checked' : '') + ' aria-label="完成：' + esc(x[1]) + '">'
     + '<div class="tx"><div class="hd"><span class="v111-t ' + t[0] + '">' + t[1] + '</span><b>' + esc(x[1]) + '</b></div><span class="ds">' + v111Tbc(x[2]) + '</span></div></div>'
     + '<div class="v111-xa"><button type="button" data-v111fav="' + esc(k) + '" aria-pressed="' + fv + '">' + (fv ? '★ 已收藏' : '☆ 收藏') + '</button>'
     + '<button type="button" data-v111xn="' + esc(k) + '" aria-expanded="' + op + '">' + (nt ? '心得（已寫）' : '寫心得') + '</button>'
     + '<button type="button" data-v111ph="' + esc(k) + '" data-v111pt="' + esc(x[1]) + '"' + (window.indexedDB ? '' : ' disabled') + '>加照片' + (ph ? '（' + ph + '）' : '') + '</button></div>'
     + '<div class="v111-xn"' + (op ? '' : ' hidden') + ' id="v111xn-' + esc(k.replace(/[^a-z0-9]/gi, "_")) + '"><textarea data-v111note="' + esc(k) + '" placeholder="這個體驗的心得（兩人都看得到）" aria-label="心得：' + esc(x[1]) + '">' + esc(nt) + '</textarea></div></div>'; }).join("");
  return v111Sec(goa ? "今日體驗（自由選擇）" : "今日必做體驗", "完成 " + doneN + " / " + D.x.length)
   + '<section class="v111-exps" id="v111Exp" aria-label="今日體驗">'
   + '<div class="v111-leg"><span class="v111-t m">必做</span><span class="v111-t r">推薦</span><span class="v111-t f">彈性</span>' + (goa ? '<span class="muted">果阿的練習都是自由選擇，不需要打卡。</span>' : '<span class="muted">勾選、收藏、心得會同步；照片只存在這台手機。</span>') + '</div>'
   + cards + '<input type="file" accept="image/*" capture="environment" id="v111Cam" hidden><p class="muted" id="v111CamSt" aria-live="polite" style="font-size:13px;margin:2px 0 0"></p></section>';
}
/* 6｜今日研究：30 秒／3 分鐘／10 分鐘／完整延伸 */
function v111Sites(d) {
  const out = [], seen = new Set();
  (d.places || []).forEach(k => { const a = DATA.attractions[k]; if (!a || seen.has(k)) return; seen.add(k);
    const s = typeof v81xSite === "function" ? v81xSite(k, a.zh) : null; out.push({ k, a, s, g: typeof TEMPLE_GUIDES !== "undefined" ? TEMPLE_GUIDES[k] : null }); });
  return out;
}
function v111Research(d) {
  const D = v111D(d.id), rs = D && D.rs; if (!rs) return "";
  const C = (typeof DAILY_COURSE !== "undefined" && DAILY_COURSE[d.id]) || null, dep = v111Depth[d.id] || "30";
  const btn = (k, t) => '<button type="button" data-v111dep="' + d.id + '|' + k + '" aria-pressed="' + (dep === k) + '">' + t + '</button>';
  const sites = v111Sites(d);
  let body = '';
  if (dep === "30") body = '<div class="v111-blk"><p>' + esc(rs.s30) + '</p><h4>必學重點</h4><ul>' + rs.must.map(m => '<li>' + esc(m) + '</li>').join("") + '</ul></div>';
  else if (dep === "3") body = C ? '<div class="v111-blk"><h4>歷史背景</h4><p>' + esc(C.history || "") + '</p><h4>重點</h4><ul>' + (C.items || []).map(it => '<li><b>' + esc(it.t) + '</b>：' + esc(it.s) + '</li>').join("") + '</ul></div>' : '<p class="muted">這天的課程資料還沒建立。</p>';
  else if (dep === "10") body = C ? '<div class="v111-blk">'
     + ((C.gods || []).length ? '<h4>神祇與信仰對象</h4><ul>' + C.gods.map(g => '<li><b>' + esc(g.n) + '</b>：' + esc(g.d) + '</li>').join("") + '</ul>' : '')
     + ((C.figures || []).length ? '<h4>歷史人物</h4><ul>' + C.figures.map(g => '<li><b>' + esc(g.n) + '</b>：' + esc(g.d) + '</li>').join("") + '</ul>' : '')
     + (C.myth ? '<h4><span class="v111-k">宗教傳說</span>' + esc(C.myth.t) + '</h4><p>' + esc(C.myth.b) + '</p>' : '')
     + (C.philosophy ? '<h4><span class="v111-k">哲學</span>經典與思想</h4><p>' + esc(C.philosophy) + '</p>' : '')
     + (C.architecture ? '<h4><span class="v111-k">歷史</span>建築與象徵</h4><p>' + esc(C.architecture) + '</p>' : '')
     + ((C.artifacts || []).length ? '<h4>現場可以找的細節</h4><ul>' + C.artifacts.map(g => '<li><b>' + esc(g.n) + '</b>：' + esc(g.d) + '</li>').join("") + '</ul>' : '')
     + ((C.guide || []).length ? '<h4>問導遊</h4><ol>' + C.guide.map(q => '<li>' + esc(q[0]) + '<br><span class="muted" style="font-size:13px">' + esc(q[1]) + '</span></li>').join("") + '</ol>' : '') + '</div>' : '<p class="muted">這天的課程資料還沒建立。</p>';
  else body = '<div class="v111-blk">' + (C ? '<h4>延伸細節</h4><ul>' + (C.items || []).map(it => '<li><b>' + esc(it.t) + '</b>：' + esc(it.d) + '</li>').join("") + '</ul>' : '')
     + '<h4>進階研究方向</h4><ul>' + rs.adv.map(m => '<li>' + esc(m) + '</li>').join("") + '</ul>'
     + (C && C.task ? '<h4>現場任務</h4><p>' + esc(C.task) + '</p>' : '')
     + (C && (C.quiz || []).length ? '<h4>小測驗</h4><ol>' + C.quiz.map(q => '<li>' + esc(q[0]) + '<details><summary>看答案</summary>' + esc(q[1]) + ' <span class="muted">' + esc(q[2] || "") + '</span></details></li>').join("") + '</ol>' : '')
     + (C && (C.refs || []).length ? '<h4>資料來源</h4><ul style="font-size:13.5px">' + C.refs.map(r => '<li><a href="' + esc(r[1]) + '" target="_blank" rel="noopener">' + esc(r[0]) + '</a> <span class="muted">' + esc(r[2] || "") + '</span></li>').join("") + '</ul>' : '') + '</div>';
  const fv = !!(STATE.fav && STATE.fav["rs:" + d.id]), nt = (STATE.rsNote || {})[d.id] || "";
  return v111Sec("今日研究", esc(rs.kind))
   + '<section class="card v111 v111-rs" id="v111Rs" aria-label="今日研究"><h3>' + esc(rs.core) + '</h3>'
   + '<div class="v111-dep" role="group" aria-label="閱讀深度">' + btn("30", "30 秒") + btn("3", "3 分鐘") + btn("10", "10 分鐘") + btn("full", "完整延伸") + '</div>' + body
   + (sites.length ? '<div class="v111-blk"><h4>和今天的景點連結</h4><div class="v111-chips">' + sites.map(x => x.s ? '<button type="button" data-v81xsite="' + esc(x.s.id) + '">' + esc(x.a.zh) + '・神聖場域導覽</button>' : '<a href="' + esc(navUrl(x.a.mq || x.a.en)) + '" target="_blank" rel="noopener">' + esc(x.a.zh) + '・導航</a>').join("") + '</div></div>' : '')
   + '<div class="v111-chips"><button type="button" data-v74go="today">完整今日學習課程</button><button type="button" data-v111rfav="' + d.id + '" aria-pressed="' + fv + '">' + (fv ? '★ 已收藏今日研究' : '☆ 收藏今日研究') + '</button></div>'
   + '<label class="v111-w" style="display:block;margin-top:8px"><span style="font-weight:600;font-size:14px">研究筆記（兩人共用）</span><textarea data-v111rnote="' + d.id + '" style="width:100%;min-height:70px;font-size:15px" placeholder="今天想記住的知識、想追問的問題">' + esc(nt) + '</textarea></label>'
   + '<p class="muted" style="font-size:12.5px;margin:6px 0 0">內容標示：歷史、宗教傳說、哲學、現代詮釋分開寫；[W] 維基百科、[U] UNESCO、[G] 一般知識（建議現場再核對）。</p></section>';
}
/* 7｜今日靈魂探索 */
function v111Soul(d, idx) {
  const D = v111D(d.id), s = D && D.sl; if (!s) return "";
  const P = (typeof DAILY_PRACTICE !== "undefined" && DAILY_PRACTICE[idx]) || null, J = typeof jStore === "function" ? jStore() : { jun: {}, zi: {}, shared: {} };
  const f = (who, key, label, ph) => { const e = (J[who] || {})[d.date] || {}; const ok = v111Can(who);
    return '<label><span>' + label + '</span>' + (ok ? '<textarea data-jw="' + who + '" data-jd="' + esc(d.date) + '" data-jk="' + key + '" placeholder="' + esc(ph) + '">' + esc(e[key] || "") + '</textarea>'
      : '<span class="muted" style="font-weight:400">只有' + (who === "jun" ? "均大" : "姿大") + '登入時可以看到與書寫（私人空間）。</span>') + '</label>'; };
  const row = (k, t) => '<li><b>' + t + '</b>：' + esc(s[k]) + '</li>';
  return v111Sec("今日靈魂探索", "自由選擇")
   + '<section class="card v111 v111-soul" id="v111Soul" aria-label="今日靈魂探索"><h3>' + esc(s.th) + '</h3>'
   + '<p class="v111-note">這是現代靈性與心理學的反思練習，不是宗教教義，也不是命定結論；可以只讀，不寫。</p>'
   + '<div class="v111-blk"><h4>生命課題</h4><p>' + esc(s.ls) + '</p><h4>宗教與生命的連結</h4><p>' + esc(s.rl) + '</p>'
   + '<ul>' + row("lt", "光明面") + row("sd", "陰影面") + row("bf", "身分與信念") + row("em", "情感與關係") + row("tf", "轉化方向") + '</ul></div>'
   + (P ? '<div class="v111-blk"><h4>今日練習：' + esc(P.title || "") + '</h4><p><b>3 分鐘</b>　' + esc(P.three || "") + '</p>' + (P.ten ? '<p><b>10 分鐘</b>　' + esc(P.ten) + '</p>' : '') + (P.note ? '<p class="muted" style="font-size:13px">' + esc(P.note) + '</p>' : '') + '</div>' : '')
   + '<div class="v111-blk"><h4>自我提問</h4><ol>' + s.q.map(q => '<li>' + esc(q) + '</li>').join("") + '</ol></div>'
   + '<details class="v111-w" data-v111fold="soul:' + d.id + '"' + (v111Open.has("soul:" + d.id) ? ' open' : '') + '><summary>自由書寫（均大・姿大・兩人對話・晚間整合）</summary>'
   + f("jun", "free", "均大的自由書寫", "寫給自己，不需要完整") + f("zi", "free", "姿大的自由書寫", "寫給自己，不需要完整")
   + f("shared", "dialogue", "兩人對話（共同）", "今晚聊了什麼？誰說了哪一句話？") + f("shared", "evening", "晚間整合（共同）", "今天的光明、陰影，和明天想帶著的一句話")
   + '<p class="muted" style="font-size:12.5px">和「靈魂日誌」是同一份資料；均大、姿大的書寫存在各自的私人空間，共同的兩欄兩人都看得到。</p></details></section>';
}
/* 8｜今日流日能量 */
function v111Flow(d) {
  const F = typeof FLOW_DAYS !== "undefined" ? FLOW_DAYS.find(x => x.date === d.date) : null, E = typeof V62_ESSAYS !== "undefined" ? V62_ESSAYS[d.date] : null, sh = E && E.shared;
  const D = v111D(d.id);
  return v111Sec("今日流日能量", "")
   + '<section class="card v111" id="v111Flow" aria-label="今日流日能量">'
   + (F ? '<h3>' + esc(F.theme || "") + '</h3>' + (sh && sh.title ? '<p style="margin:2px 0 6px">兩人共同：' + esc(sh.title) + (sh.kw && sh.kw.length ? '<br><span class="muted" style="font-size:13px">關鍵詞：' + esc(sh.kw.join("、")) + '</span>' : '') + '</p>' : '')
     : '<p class="muted">這天的流日資料還沒載入（登入或連線後會出現）。</p>')
   + (D && D.sl ? '<p style="font-size:14px;margin:4px 0">和今天的靈魂主題「' + esc(D.sl.th) + '」一起讀：流日是象徵性的觀察角度，不是預測。</p>' : '')
   + '<div class="v111-chips"><button type="button" data-v80go="flow:today">打開今日流日能量</button></div></section>';
}
/* 9｜今日花費（ATM 提款、換匯不算消費；未付款的預訂另外列） */
function v111Spend(d) {
  const xs = (STATE.expenses || []).filter(x => x && x.date === d.date);
  const paid = xs.filter(x => x.paid && x.kind !== "atm" && x.kind !== "exchange"), unpaid = xs.filter(x => !x.paid && x.kind !== "atm" && x.kind !== "exchange"), cash = xs.filter(x => x.kind === "atm" || x.kind === "exchange");
  const val = x => typeof v80Val === "function" ? v80Val(x) : (Number(x.twd) || 0);
  const tot = paid.reduce((a, x) => a + val(x), 0);
  return v111Sec("今日花費", paid.length ? "已付 " + paid.length + " 筆" : "")
   + '<section class="card v111" id="v111Spend" aria-label="今日花費">'
   + (paid.length ? paid.slice(0, 8).map(x => '<div class="v111-sp"><span>' + esc(x.name || x.cat || "未命名") + '</span><b>NT$' + Math.round(val(x)).toLocaleString() + '</b></div>').join("") + (paid.length > 8 ? '<p class="muted" style="font-size:13px">還有 ' + (paid.length - 8) + ' 筆，請到記帳查看。</p>' : '')
     + '<div class="v111-sp" style="border:0"><b>今天合計</b><b>NT$' + Math.round(tot).toLocaleString() + '</b></div>' : '<p class="muted" style="margin:0 0 6px">今天還沒有記帳。</p>')
   + (unpaid.length ? '<p class="muted" style="font-size:13px;margin:4px 0">另有 ' + unpaid.length + ' 筆尚未付款，不算進今天的花費。</p>' : '')
   + (cash.length ? '<p class="muted" style="font-size:13px;margin:4px 0">ATM 提款與換匯 ' + cash.length + ' 筆，不算消費。</p>' : '')
   + '<div class="v111-chips"><button type="button" data-v81quick="expense">記一筆</button><button type="button" data-go="sub" data-sub="expenses">打開記帳</button></div></section>';
}
/* 10｜今日照片與日誌 */
function v111Album(d) {
  const ph = typeof mediaFor === "function" ? mediaFor("date", d.date).length : 0, nt = (STATE.notes && STATE.notes[d.id]) || "";
  return v111Sec("今日照片與日誌", "")
   + '<section class="card v111" id="v111Album" aria-label="今日照片與日誌"><p style="margin:0 0 6px">這天的照片：' + ph + ' 張（存在這台手機）</p>'
   + '<div class="v111-chips"><button type="button" data-go="sub" data-sub="media">看照片</button><button type="button" data-v80go="sub:journal">寫今日日誌</button></div>'
   + '<label class="v111-w" style="display:block;margin-top:8px"><span style="font-weight:600;font-size:14px">今日旅行紀錄（和「個人筆記」同一份）</span><textarea data-v111day="' + d.id + '" style="width:100%;min-height:80px;font-size:15px" placeholder="今天去了哪裡、遇見誰、最想記住什麼">' + esc(nt) + '</textarea></label></section>';
}

/* ---- 組合頁面：插入 2、3（首圖後）與 5–10（時間軸後） ---- */
(function () { const fI = renderItinerary; renderItinerary = function () { const h0 = fI();
  return safe(() => { const d = DATA.itinerary.find(x => x.id === activeDay) || DATA.itinerary[0]; const idx = DATA.itinerary.indexOf(d);
    const t = document.createElement("template"); t.innerHTML = h0; const R = t.content;
    const hero = R.querySelector(".v81x-hero"), tl = R.querySelector(".v81x-tl"); if (!hero || !tl) return h0;
    hero.insertAdjacentHTML("afterend", v111Summary(d, idx) + v111Imp(d));
    tl.insertAdjacentHTML("afterend", v111Exp(d) + v111Research(d) + v111Soul(d, idx) + v111Flow(d) + v111Spend(d) + v111Album(d));
    const w = document.createElement("div"); w.appendChild(R); return w.innerHTML; }, "每日深度探索") || h0; }; })();

/* ---- 事件 ---- */
function v111Rerender() { const y = window.scrollY; rerenderCurrent(); window.scrollTo(0, y); }
let v111CamKey = null, v111CamTitle = "";
document.addEventListener("click", function (ev) {
  const t = ev.target.closest && ev.target.closest("[data-v111fav],[data-v111xn],[data-v111ph],[data-v111dep],[data-v111rfav]"); if (!t) return; ev.preventDefault();
  safe(() => {
    if (t.dataset.v111fav) { const k = t.dataset.v111fav; STATE.fav = STATE.fav || {}; if (STATE.fav[k]) delete STATE.fav[k]; else STATE.fav[k] = true; saveState(); const on = !!STATE.fav[k]; t.setAttribute("aria-pressed", String(on)); t.textContent = on ? "★ 已收藏" : "☆ 收藏"; return; }
    if (t.dataset.v111rfav) { const k = "rs:" + t.dataset.v111rfav; STATE.fav = STATE.fav || {}; if (STATE.fav[k]) delete STATE.fav[k]; else STATE.fav[k] = true; saveState(); const on = !!STATE.fav[k]; t.setAttribute("aria-pressed", String(on)); t.textContent = on ? "★ 已收藏今日研究" : "☆ 收藏今日研究"; return; }
    if (t.dataset.v111xn) { const k = t.dataset.v111xn, box = document.getElementById("v111xn-" + k.replace(/[^a-z0-9]/gi, "_")); if (!box) return; const open = box.hasAttribute("hidden");
      if (open) { box.removeAttribute("hidden"); v111Open.add(k); const ta = box.querySelector("textarea"); if (ta) ta.focus(); } else { box.setAttribute("hidden", ""); v111Open.delete(k); } t.setAttribute("aria-expanded", String(open)); return; }
    if (t.dataset.v111ph) { v111CamKey = t.dataset.v111ph; v111CamTitle = t.dataset.v111pt || ""; const c = document.getElementById("v111Cam"); if (c) { c.value = ""; c.click(); } return; }
    if (t.dataset.v111dep) { const [id, k] = t.dataset.v111dep.split("|"); v111Depth[id] = k; v111Rerender(); const el = document.getElementById("v111Rs"); if (el && el.scrollIntoView) el.scrollIntoView({ block: "start" }); return; }
  }, "每日深度探索");
});
document.addEventListener("toggle", function (ev) { const t = ev.target; if (!t || !t.dataset || !t.dataset.v111fold) return; if (t.open) v111Open.add(t.dataset.v111fold); else v111Open.delete(t.dataset.v111fold); }, true);
document.addEventListener("change", function (ev) {
  const t = ev.target; if (!t || !t.dataset) return;
  if (t.dataset.v111x) { safe(() => { STATE.done = STATE.done || {}; const k = t.dataset.v111x; if (t.checked) STATE.done[k] = true; else delete STATE.done[k]; saveState(); v111Rerender(); }, "勾選體驗"); return; }
  if (t.id === "v111Cam" && t.files && t.files[0]) { const file = t.files[0], st = document.getElementById("v111CamSt"), say = m => { if (st) st.textContent = m; };
    const d = DATA.itinerary.find(x => x.id === activeDay) || DATA.itinerary[0], k = v111CamKey; if (!k) return;
    if (!/^image\//.test(file.type || "image/")) { say("只接受照片檔。"); return; } if (file.size > 15 * 1024 * 1024) { say("照片太大（超過 15 MB），沒有存入。"); return; }
    say("照片處理中…");
    mediaRead(file).then(mediaShrink).then(r => mediaSave({ id: "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: v111CamTitle || "今日體驗", author: "均大／姿大", src: "", license: MEDIA_LICENSES[0], date: d.date, site: "exp:" + k, note: "今日體驗", data: r.data, w: r.w, h: r.h, created: new Date().toISOString() }))
      .then(() => { v111Rerender(); const s2 = document.getElementById("v111CamSt"); if (s2) s2.textContent = "已存入「我的旅行照片」（只在這台手機）。" + (mediaMemOnly ? "這個瀏覽器無法長期保存圖片，重新整理後會消失。" : ""); })
      .catch(() => say("這張照片無法讀取，沒有存入。")); }
});
document.addEventListener("input", function (ev) {
  const t = ev.target; if (!t || !t.dataset) return;
  if (t.dataset.v111note) { STATE.xNote = STATE.xNote || {}; const v = String(t.value).slice(0, 4000); if (v) STATE.xNote[t.dataset.v111note] = v; else delete STATE.xNote[t.dataset.v111note]; saveState(); return; }
  if (t.dataset.v111rnote) { STATE.rsNote = STATE.rsNote || {}; const v = String(t.value).slice(0, 4000); if (v) STATE.rsNote[t.dataset.v111rnote] = v; else delete STATE.rsNote[t.dataset.v111rnote]; saveState(); return; }
  if (t.dataset.v111day) { STATE.notes = STATE.notes || {}; STATE.notes[t.dataset.v111day] = String(t.value).slice(0, 8000); saveState(); return; }
});
