/* ===== V9.3｜靈魂使用說明書：新增章節（均大、姿大） =====
   內容是私人資料，存在資料庫的選用段落；資料庫沒有就不顯示、不影響開啟。
   第一批 SOUL_BOOK2：行星與命主星（各 8 章）；第二批 SOUL_BOOK3：外行星、交點與關係主題（各 8 章）；
   第三批 SOUL_BOOK4：印度占星、時間與整合（各 9 章）；共同 SOUL_BOOK5：合盤、組合盤與共同生活（12 章）。
   每章的「星盤依據」由正式計算資料自動列出；正文是占星傳統的象徵詮釋與自我覺察，不是預測。 */
/*@@PRIVATE?:SOUL_BOOK2.101@@*/
/*@@PRIVATE?:SOUL_BOOK3.102@@*/
/*@@PRIVATE?:SOUL_BOOK4.103@@*/
/*@@PRIVATE?:SOUL_BOOK5.104@@*/
(function () {
  const books = [];
  if (typeof SOUL_BOOK2 !== "undefined" && SOUL_BOOK2) books.push([SOUL_BOOK2, "行星與命主星（V9.3 新增）"]);
  if (typeof SOUL_BOOK3 !== "undefined" && SOUL_BOOK3) books.push([SOUL_BOOK3, "外行星、交點與關係（V9.3 新增）"]);
  if (typeof SOUL_BOOK4 !== "undefined" && SOUL_BOOK4) books.push([SOUL_BOOK4, "印度占星、時間與整合（V9.3 新增）"]);
  if (typeof SOUL_BOOK5 !== "undefined" && SOUL_BOOK5) books.push([SOUL_BOOK5, "合盤、組合盤與共同生活（V9.3 新增）"]);
  if (!books.length) return;
  const base = v81BChapters;
  v81BChapters = function (w) {
    const out = base(w);
    if (w === "jun" || w === "zi" || w === "syn") books.forEach(([B, part]) => (B[w] || []).forEach(c => out.push({ id: c.id, part, t: c.t, basis: c.basis,
      paras: c.paras.concat(["生命實踐｜" + c.practice.join("　")]), ask: c.ask })));
    return out;
  };
})();
