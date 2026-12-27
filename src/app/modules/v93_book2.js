/* ===== V9.3｜靈魂使用說明書：行星章（均大、姿大各 8 章） =====
   內容是私人資料，存在資料庫（SOUL_BOOK2.101）；這裡是選用段落，資料庫沒有就不顯示、不影響開啟。
   每章的「星盤依據」由正式計算資料自動列出；正文是占星傳統的象徵詮釋與自我覺察，不是預測。 */
/*@@PRIVATE?:SOUL_BOOK2.101@@*/
(function () {
  if (typeof SOUL_BOOK2 === "undefined" || !SOUL_BOOK2) return;
  const base = v81BChapters;
  v81BChapters = function (w) {
    const out = base(w);
    if ((w === "jun" || w === "zi") && Array.isArray(SOUL_BOOK2[w]))
      SOUL_BOOK2[w].forEach(c => out.push({ id: c.id, part: "行星與命主星（V9.3 新增）", t: c.t, basis: c.basis,
        paras: c.paras.concat(["生命實踐｜" + c.practice.join("　")]), ask: c.ask }));
    return out;
  };
})();
