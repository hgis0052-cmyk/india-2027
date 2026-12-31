/* V11.5 複習卡片
   用行程裡學過的內容做成問答卡：每日課程的小測驗、每日研究的「必學重點」。
   先看問題，想一想再翻答案；按「記得了」就依 1、3、7、14、30、60 天拉長間隔，按「再看一次」明天再出現（和研究室的重點複習同一套間隔）。
   均大、姿大各自的進度分開記（同步到雲端，但互不覆蓋）；答案都附來源標記。 */
(function () {
  const css = '.v117-c{border:2px solid #E5D8C3;border-radius:18px;padding:16px;background:#FFFCF7;min-height:180px;display:flex;flex-direction:column;justify-content:center}.v117-c .q{font-size:19px;font-weight:700;line-height:1.5;margin:0}'
   + '.v117-c .a{font-size:16px;line-height:1.7;margin:10px 0 0;padding-top:10px;border-top:1px dashed #E5D8C3}.v117-src{font-size:12.5px;color:#6B5F52;margin-top:6px}.v117-b{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.v117-b button{min-height:52px;font-size:16px}'
   + 'body.dark .v117-c{background:#22352f;border-color:var(--line)}';
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
})();
const V117_STEPS = [1, 3, 7, 14, 30, 60];
let v117 = { day: "", show: false, cur: null };
function v117Deck() {
  const out = [];
  DATA.itinerary.forEach((d, i) => { const n = i + 1, C = typeof DAILY_COURSE !== "undefined" ? DAILY_COURSE[d.id] : null;
    ((C && C.quiz) || []).forEach((q, j) => { if (q && q[0] && q[1]) out.push({ id: "dq:" + d.id + ":" + j, day: d.id, n, q: q[0], a: q[1], src: q[2] || "" }); });
    const D = typeof V111 !== "undefined" ? V111[d.id] : null;
    ((D && D.rs && D.rs.must) || []).forEach((m, j) => { const k = String(m).indexOf("："); if (k < 1) return; out.push({ id: "dm:" + d.id + ":" + j, day: d.id, n, q: "Day " + String(n).padStart(2, "0") + " 必學：" + m.slice(0, k) + "？", a: m.slice(k + 1), src: "今日研究・" + (D.rs.kind || "") }); }); });
  return out;
}
function v117Who() { return (typeof v111Who === "function" && v111Who()) || "both"; }
function v117Rec(id) { return (STATE.cardRev || {})[id + "|" + v117Who()] || null; }
function v117Today() { const t = typeof p0Now === "function" ? p0Now() : null; const d = new Date(); return (t && t.date) || (d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")); }
function v117Add(date, n) { const d = new Date(date + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function v117Queue() {
  const today = v117Today(), deck = v117Deck().filter(c => !v117.day || c.day === v117.day);
  const due = deck.filter(c => { const r = v117Rec(c.id); return r && r.next <= today; }), fresh = deck.filter(c => !v117Rec(c.id));
  return { deck, due, fresh, q: due.concat(fresh.slice(0, v117.day ? 99 : 10)) };
}
function v117Page() {
  const Q = v117Queue(), all = v117Deck(), learned = all.filter(c => v117Rec(c.id)).length, who = v117Who();
  if (!v117.cur || !Q.q.some(c => c.id === v117.cur)) { v117.cur = Q.q[0] ? Q.q[0].id : null; v117.show = false; }
  const c = Q.q.find(x => x.id === v117.cur), days = [...new Set(all.map(x => x.day))];
  const r = c ? v117Rec(c.id) : null;
  return '<section class="card"><h2 style="margin:0 0 4px">複習卡片</h2><p style="margin:2px 0">' + (who === "both" ? '' : (who === "jun" ? "均大" : "姿大") + '的進度・') + '已學 ' + learned + ' / ' + all.length + ' 張・今天到期 ' + Q.due.length + ' 張</p>'
   + '<label style="font-size:13px">範圍<select id="v117Day" style="width:100%;font-size:16px"><option value="">全部（新卡片每天最多 10 張）</option>' + days.map(id => { const d = DATA.itinerary.find(x => x.id === id), i = DATA.itinerary.indexOf(d); return '<option value="' + id + '"' + (v117.day === id ? ' selected' : '') + '>Day ' + String(i + 1).padStart(2, "0") + '・' + esc((+d.date.slice(5, 7)) + "/" + (+d.date.slice(8, 10)) + " " + String(d.theme || "")) + '</option>'; }).join("") + '</select></label>'
   + '<p class="muted" style="font-size:12.5px;margin:6px 0 0">按「記得了」依 1、3、7、14、30、60 天拉長間隔；按「再看一次」明天再出現。</p></section>'
   + (c ? '<section class="card"><p class="muted" style="margin:0 0 6px;font-size:13px">還有 ' + Q.q.length + ' 張・' + (r ? '第 ' + ((r.step || 0) + 1) + ' 次複習' : '新卡片') + '</p><div class="v117-c" id="v117Card"><p class="q">' + esc(c.q) + '</p>'
       + (v117.show ? '<p class="a">' + esc(c.a) + '</p>' + (c.src ? '<p class="v117-src">來源：' + esc(c.src) + '</p>' : '') : '') + '</div>'
       + (v117.show ? '<div class="v117-b"><button class="ghost" data-v117="again|' + esc(c.id) + '">再看一次</button><button class="primary" data-v117="ok|' + esc(c.id) + '">記得了</button></div>'
         : '<div class="v117-b" style="grid-template-columns:1fr"><button class="primary" data-v117="flip|' + esc(c.id) + '">看答案</button></div>')
       + '<div class="row" style="margin-top:8px"><button class="ghost" data-v112day="' + esc(c.day) + '">打開 Day ' + String(c.n).padStart(2, "0") + ' 行程</button></div></section>'
     : '<section class="card"><p style="margin:0">這個範圍今天沒有要複習的卡片了 🎉</p>' + (v117.day ? '' : '<p class="muted" style="font-size:13px">可以在「範圍」選某一天，把那天的卡片一次看完。</p>') + '</section>');
}
SUBS.push(["cards", "複習卡片"]);
(function () { const fRS = renderSub; renderSub = function (key) { if (key === "cards") { currentSub2 = key; return backBar() + safe(() => v117Page(), "複習卡片"); } return fRS(key); }; })();
if (typeof V98_T !== "undefined") V98_T.cards = ["複習卡片", "#7A4FB5", 'data-go="sub" data-sub="cards"', "用問答卡複習學過的內容"];
/* 今日研究：加上「複習這天的卡片」 */
(function () { if (typeof v111Research !== "function") return; const f = v111Research; v111Research = function (d) { const h = f(d); if (!h) return h; const n = v117Deck().filter(c => c.day === d.id).length; if (!n) return h;
  return h.replace('<button type="button" data-v74go="today">', '<button type="button" data-v117day="' + d.id + '">複習卡片（' + n + ' 張）</button><button type="button" data-v74go="today">'); }; })();
document.addEventListener("click", function (ev) {
  const t = ev.target.closest && ev.target.closest("[data-v117],[data-v117day]"); if (!t) return; ev.preventDefault();
  safe(() => {
    if (t.dataset.v117day) { v117 = { day: t.dataset.v117day, show: false, cur: null }; setTab("sub", { sub: "cards" }); window.scrollTo(0, 0); return; }
    const [a, id] = t.dataset.v117.split("|");
    if (a === "flip") { v117.show = true; rerenderCurrent(); return; }
    STATE.cardRev = STATE.cardRev || {}; const k = id + "|" + v117Who(), old = STATE.cardRev[k] || { step: -1, n: 0 }, today = v117Today();
    const step = a === "ok" ? Math.min((old.step == null ? -1 : old.step) + 1, V117_STEPS.length - 1) : 0;
    STATE.cardRev[k] = { step, next: v117Add(today, a === "ok" ? V117_STEPS[step] : 1), n: (old.n || 0) + 1, at: new Date().toISOString() };
    saveState(a === "ok" ? "下次複習：" + STATE.cardRev[k].next.slice(5).replace("-", "/") : "明天再複習一次");
    v117.cur = null; v117.show = false; rerenderCurrent();
  }, "複習卡片");
});
document.addEventListener("change", function (ev) { const t = ev.target; if (!t || t.id !== "v117Day") return; v117 = { day: t.value, show: false, cur: null }; rerenderCurrent(); });
