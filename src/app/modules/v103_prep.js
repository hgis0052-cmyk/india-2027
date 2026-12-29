/* V10.3 行前準備中心：7 大分類＋母任務／子任務
   ・7 大分類：證件與簽證｜機票與交通｜住宿｜導遊與門票｜金錢、網路與保險｜行李、健康與其他｜行前學習
   ・同一件事的幾個步驟收在一個母任務底下（例如「印度電子簽證」＝申辦、付款、核准、列印），母任務顯示完成幾項與最近期限
   ・母任務是畫面上的整理，不另外存資料；每個子任務的勾選、狀態、負責人、期限、備註都和原本一樣，也一樣同步
   ・重要期限裡的「旅遊醫學門診」「保險、eSIM、信用卡及現金」「行李與出發前確認」也放進對應分類（同一筆，不會重複計算）
   ・更正過時說明：資料會同步到雲端，不是只存在這台裝置 */
V81_GROUPS.splice(0, V81_GROUPS.length,
  ["證件與簽證", "#2E6F8E"], ["機票與交通", "#165B45"], ["住宿", "#B54708"], ["導遊與門票", "#C98A1B"],
  ["金錢、網路與保險", "#7A4E2D"], ["行李、健康與其他", "#A23B5A"], ["行前學習", "#6B8E4E"]);
Object.assign(V81_GMAP, {
  "證件與簽證": "證件與簽證", "證件與保險": "證件與簽證",
  "機票與火車": "機票與交通", "機票與交通": "機票與交通",
  "住宿": "住宿", "住宿確認": "住宿",
  "包車與導遊": "導遊與門票", "景點門票": "導遊與門票", "景點與導遊": "導遊與門票", "導遊與門票": "導遊與門票",
  "金錢與網路": "金錢、網路與保險", "金錢、網路與保險": "金錢、網路與保險",
  "出發前準備": "行李、健康與其他", "其他": "行李、健康與其他", "行李、健康與其他": "行李、健康與其他",
  "文明學習": "行前學習", "行前學習": "行前學習"
});
Object.assign(V81_IDMAP, {
  D09: "機票與交通", D11: "住宿", D13: "金錢、網路與保險",
  G01: "機票與交通", G02: "機票與交通", G03: "機票與交通", G07: "機票與交通", G10: "機票與交通", G11: "機票與交通", G12: "機票與交通",
  E03: "行李、健康與其他", E07: "金錢、網路與保險", E09: "行李、健康與其他"
});
Object.assign(V81_NEWCAT, { "證件與簽證": "證件與簽證", "機票與交通": "機票與火車", "住宿": "住宿", "導遊與門票": "包車與導遊", "金錢、網路與保險": "金錢與網路", "行李、健康與其他": "出發前準備", "行前學習": "文明學習" });
const V103_IN_MAIN = ["E03", "E07", "E09"];
v81InMain = function (t) { return !!t && (t.cat !== "重要期限" || V103_IN_MAIN.indexOf(t.id) > -1); };
v81Grp = function (t) { return V81_IDMAP[t.id] || V81_GMAP[t.cat] || "行李、健康與其他"; };

/* 母任務 */
const V103_PAR = {
  D01: "護照", D02: "護照", D03: "護照",
  D04: "印度電子簽證", D05: "印度電子簽證", D06: "印度電子簽證", D07: "印度電子簽證",
  D08: "入境準備", D10: "入境準備", D12: "入境準備",
  T01: "國際航班", T06: "國際航班", D09: "國際航班",
  T03: "印度國內航班", T04: "印度國內航班", T05: "印度國內航班",
  G01: "機場與車站接送", G03: "機場與車站接送", G10: "機場與車站接送", G11: "機場與車站接送",
  G02: "私人包車", G07: "私人包車", G12: "私人包車",
  G04: "私人導遊與導覽", G05: "私人導遊與導覽", G06: "私人導遊與導覽", G08: "私人導遊與導覽", G09: "私人導遊與導覽",
  M02: "信用卡與現金", M03: "信用卡與現金", M01: "手機網路", E07: "手機網路",
  L02: "印度教神祇與信仰", L03: "印度教神祇與信仰", L04: "印度教神祇與信仰", L05: "印度教神祇與信仰", L06: "印度教神祇與信仰", L07: "印度教神祇與信仰", L08: "印度教神祇與信仰",
  L09: "佛陀與佛教", L10: "佛陀與佛教", L11: "佛陀與佛教",
  L01: "歷史與文化", L12: "歷史與文化", L13: "歷史與文化", L14: "歷史與文化", L15: "歷史與文化", L16: "歷史與文化",
  L17: "果阿", L18: "果阿"
};
function v103Par(t) {
  if (!t) return "";
  if (V103_PAR[t.id]) return V103_PAR[t.id];
  if (t.cat === "景點門票") { const s = String(t.title || ""); if (s.indexOf("｜") > -1) return "門票：" + s.split("｜")[0]; }
  return "";
}
let v103GOpen = {};
function v103ParOpen(P, kids, fOn) {
  if (v103GOpen[P] !== undefined) return v103GOpen[P];
  if (fOn) return true;
  const today = pToday();
  return kids.some(t => { const d = v81DL(t); return d && pDays(today, d) <= 21; });
}
function v103Parent(g, P, kids, fOn) {
  const all = v81Tasks().filter(x => pIsActive(x) && v81Grp(x) === g && v103Par(x) === P), dn = all.filter(pIsDone).length;
  const isO = v103ParOpen(P, kids, fOn), pct = all.length ? Math.round(dn / all.length * 100) : 0, key = esc(g + "|" + P);
  return '<div class="v103-par" id="v103p-' + key.replace(/[^\w\u4e00-\u9fff-]/g, "_") + '"><button class="v103-ph" data-v103g="' + key + '" aria-expanded="' + isO + '">'
    + '<span class="t">' + esc(P) + '</span><span class="m"><b>' + dn + '/' + all.length + '</b> 完成' + (isO ? '' : u84Next(kids)) + '</span>'
    + '<span class="v103-pb" aria-hidden="true"><i style="width:' + pct + '%"></i></span><span class="chev" aria-hidden="true">›</span></button>'
    + (isO ? '<div class="v103-kids">' + kids.map(v81Row).join("") + '</div>' : '') + '</div>';
}

v81Inner = function () {
  const T = v81Tasks(); const s = pStats(); const act = T.filter(pIsActive);
  const open = act.filter(t => !pIsDone(t)), done = act.filter(pIsDone), na = T.filter(t => !pIsActive(t));
  const filtered = open.filter(v81Filter); const fOn = !!(pFilt.owner || pFilt.q || v81OnlyDue);
  let h = '';
  if (v81Undo) h += '<div class="v81-undo" role="status"><span>已刪除「' + esc(v81Short(v81Undo.t)) + '」</span><button class="ghost" data-v81undo="1">復原</button></div>';
  h += '<section class="v81-prog" aria-label="完成進度"><p>已完成 <b>' + s.done + '</b> 項・還剩 <b style="color:var(--v81sf)">' + s.open + '</b> 項</p><div class="v81-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + s.pct + '" aria-label="完成率 ' + s.pct + '%"><i style="width:' + s.pct + '%"></i></div></section>';
  if (!fOn) h += u84Top();
  h += '<div class="v81-tools" id="v81list">' + (fOn ? '<span class="muted" style="font-size:13px;margin-right:auto">已套用篩選</span><button class="ghost" data-v81clear="1" style="min-height:40px">清除</button>' : '<span class="muted" style="font-size:13px;margin-right:auto">7 大分類</span>') + v81PageMenu() + '</div>';
  if (pEdit) h += pForm();
  V81_GROUPS.forEach(([g, c], gi) => {
    const L = v81Sort(filtered.filter(t => v81Grp(t) === g)); const isO = v81IsOpen(g) || (fOn && L.length > 0);
    const allG = act.filter(t => v81Grp(t) === g), dG = allG.filter(pIsDone).length;
    h += '<section class="v81-cat" aria-label="' + g + '"><button class="v81-ch" data-v81cat="' + g + '" aria-expanded="' + isO + '"><span class="dot" style="background:' + c + '"></span>' + g
      + '<span class="n">' + (L.length ? L.length + ' 項' : '完成') + (L.length && !isO ? u84Next(L) : '') + '</span><span class="chev" aria-hidden="true">›</span></button>';
    if (isO) {
      h += '<div class="v81-list">';
      if (!L.length) h += '<p class="v81-empty">' + (open.some(t => v81Grp(t) === g) ? '沒有符合篩選的事項。' : '這一類都完成了。') + '</p>';
      const seen = {};
      L.forEach(t => {
        const P = v103Par(t);
        if (!P) { h += v81Row(t); return; }
        if (seen[P]) return; seen[P] = 1;
        const kids = L.filter(x => v103Par(x) === P);
        const tot = act.filter(x => v81Grp(x) === g && v103Par(x) === P).length;
        h += tot <= 1 ? kids.map(v81Row).join("") : v103Parent(g, P, kids, fOn);
      });
      if (g === "行李、健康與其他") h += v103PackRow();
      h += '<div class="v81-add"><i aria-hidden="true"></i><input id="v81add-' + gi + '" data-v81addin="' + gi + '" placeholder="新增事項" aria-label="新增到' + g + '" enterkeyhint="done" autocomplete="off"><button class="ghost" data-v81add="' + gi + '">新增</button></div></div>';
    }
    h += '</section>';
  });
  h += '<details class="v81-fold" id="v81Done"><summary>已完成（' + done.length + '）</summary><div class="v81-list">' + (done.length ? v81Sort(done).map(v81Row).join("") : '<p class="v81-empty">還沒有完成的事項。</p>') + '</div></details>';
  if (v81ShowNA) h += '<details class="v81-fold" open><summary>不適用（' + na.length + '，不計入未完成）</summary><div class="v81-list">' + (na.map(v81Row).join("") || '<p class="v81-empty">沒有。</p>') + '</div></details>';
  else if (na.length) h += '<p class="v81-note">另有 ' + na.length + ' 項不適用（例如果阿的當地交通由你們自行安排），已隱藏、不計入未完成，資料都保留。<button class="ghost" data-v81showna="1" style="min-height:36px">顯示</button></p>';
  h += '<details class="v81-fold"><summary>次要工具：行事曆、聯絡簿、重要期限</summary><div class="v81-toolgrid">'
    + [['data-ptab="calendar"', '行事曆'], ['data-go="sub" data-sub="contacts"', '聯絡簿'], ['data-ptab="milestones"', '重要期限（' + (STATE.prepTasks || []).filter(t => t && t.cat === "重要期限" && pIsActive(t) && !pIsDone(t)).length + '）'], ['data-ptab="docs"', '證件逐人核對'], ['data-ptab="transport"', '交通與住宿細節'], ['data-ptab="tours"', '包車與門票細節'], ['data-ptab="final"', '出發前 24 小時確認'], ['data-go="sub" data-sub="tickets"', '門票詳情'], ['data-pics="1"', '匯出到手機行事曆']].map(([a, l]) => '<button class="ghost" ' + a + '>' + l + '</button>').join("")
    + '</div></details>';
  h += '<p class="v81-note">同一筆預訂只要勾一次：住宿頁、門票詳情、私人導遊與預訂中心的狀態都和這裡同步。勾選與狀態會同步到雲端，兩支手機看到同一份；更新網站前請到「資料安全中心」備份。本頁不會自動把尚未確認的預訂標為完成。</p>';
  return '<div id="v81Wrap">' + h + '</div>';
};

/* 行李清單：在「行李、健康與其他」顯示進度，點了打開行李清單 */
function v103PackRow() {
  const P = DATA.packingList || []; if (!P.length) return "";
  const all = P.reduce((a, c) => a + c.items.length, 0) + (STATE.customPack || []).length;
  const dn = Object.keys(STATE.packed || {}).filter(k => STATE.packed[k]).length, pct = all ? Math.min(100, Math.round(dn / all * 100)) : 0;
  return '<div class="v103-par v103-pack"><button class="v103-ph" data-go="sub" data-sub="prep"><span class="t">行李清單</span><span class="m"><b>' + dn + '/' + all + '</b> 已準備</span>'
    + '<span class="v103-pb" aria-hidden="true"><i style="width:' + pct + '%"></i></span><span class="chev" aria-hidden="true">›</span></button></div>';
}

document.addEventListener("click", function (ev) {
  const el = ev.target.closest && ev.target.closest("[data-v103g]"); if (!el) return;
  safe(() => {
    const key = el.dataset.v103g, i = key.indexOf("|"), g = key.slice(0, i), P = key.slice(i + 1);
    const fOn = !!(pFilt.owner || pFilt.q || v81OnlyDue);
    const kids = v81Tasks().filter(t => pIsActive(t) && !pIsDone(t) && v81Grp(t) === g && v103Par(t) === P).filter(v81Filter);
    v103GOpen[P] = !v103ParOpen(P, kids, fOn); v81Refresh();
    const b = Array.from(document.querySelectorAll("[data-v103g]")).find(x => x.dataset.v103g === key); if (b) b.focus();
  }, "行前準備");
});

document.head.insertAdjacentHTML("beforeend", '<style id="v103Css">'
  + '.v103-par{margin:8px 0;border:1px solid var(--ds-line,#E4DACB);border-radius:14px;background:var(--ds-surface,#fff);overflow:hidden}'
  + '.v103-ph{width:100%;display:grid;grid-template-columns:1fr auto 18px;grid-template-rows:auto 6px;column-gap:10px;row-gap:6px;align-items:center;min-height:56px;padding:10px 12px;background:none;border:0;text-align:left;color:inherit;font:inherit;cursor:pointer}'
  + '.v103-ph .t{font-weight:700;font-size:16px;min-width:0}.v103-ph .m{font-size:13px;color:var(--ds-ink2,#6B5F52);display:flex;gap:6px;align-items:center;white-space:nowrap}.v103-ph .m b{color:var(--ds-ink,#2B2520)}'
  + '.v103-ph .chev{grid-row:1;grid-column:3;transition:transform .2s;color:var(--ds-ink2,#8A7B69);font-size:20px;line-height:1}.v103-ph[aria-expanded="true"] .chev{transform:rotate(90deg)}'
  + '.v103-pb{grid-column:1/3;grid-row:2;height:6px;border-radius:3px;background:var(--ds-tint,#F1EADF);overflow:hidden}.v103-pb i{display:block;height:100%;background:#2F7A5B;border-radius:3px}'
  + '.v103-kids{border-top:1px solid var(--ds-line,#E4DACB);padding:2px 8px 4px 12px}.v103-kids .v81-row:last-child{border-bottom:0}'
  + '.v103-gd{margin-left:6px;font-size:12px;color:var(--ds-ink2,#8A7B69);font-weight:500}'
  + '.v103-pack .v103-ph .chev{transform:none}'
  + 'body.dark .v103-par{background:var(--ds-surface,#1B2B27);border-color:var(--ds-line,#2C3D38)}body.dark .v103-ph .m b{color:var(--ds-ink,#EDE6D6)}'
  + '</style>');
