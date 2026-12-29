/* V9.9 第二階段：整合重複入口、統一按鈕大小
   ・設定頁：只留常用的（關於、外觀、行程版本、資料安全中心入口），舊版備份工具與一致性檢查收進「進階」
   ・資料安全中心：「更新網站前」移到最上面並改成網站版的步驟；Artifact 時期的搬家與救援工具收進「舊版工具」
   ・花費頁：資料安全列平常放在「快速記帳」下面，有紅色警示才放最上面
   ・不刪除任何功能、按鈕或使用者資料；只是移動位置與更正過時的說明 */
const V99_SITE = { ver: "V10.4", date: "2026-12-28" };

function v99Frag(h) { const t = document.createElement("template"); t.innerHTML = h; return t; }
function v99Card(R, re) {
  return Array.from(R.querySelectorAll(".card")).find(c => { const t = c.querySelector("h3,strong"); return t && re.test(t.textContent.trim()); }) || null;
}
function v99Urgent() {
  try { return v80StatusLine().cls === "bad" || v80Warnings().some(w => w.lvl === "bad" || /data-v80p0="(cloudrestore|cloudmerge|rescueraw)"/.test(w.html)); }
  catch (e) { return true; }
}
function v99PubLine() {
  const J = window.JZ_CLOUD || {};
  if (J.pub === true) return '網站目前設定為<b>不用登入也能進入</b>：知道網址的人都能看到和修改內容（刪除的資料可以復原）。想改回需要登入，跟 Claude 說「改回要登入」。';
  if (J.pub === false) return '網站目前需要帳號登入才能進入。';
  return '現在離線，無法確認網站目前是否需要登入。';
}

/* 過時的說明：以前資料只存在這台裝置、要用備份檔在兩支手機之間搬；現在文字紀錄會自動同步到雲端 */
const V99_FIX = [
  ['所有資料都存在這台裝置的瀏覽器中，包括行程勾選、筆記、日誌、花費、星盤設定與收藏。兩人使用不同手機時<strong>不會自動同步</strong>，需用下方的 JSON 備份手動移轉。',
   '文字紀錄（行程勾選、筆記、日誌、花費、星盤設定與收藏）先存在這台裝置，有網路時<strong>自動同步</strong>到你們的雲端資料庫；照片與文件只存在這台裝置。這裡是舊版的備份工具，平常請用「資料安全中心」。'],
  ['文字資料存在這台裝置的瀏覽器（LocalStorage），照片與文件在 IndexedDB；這兩者都不是跨裝置同步。若在「資料安全中心」開啟雲端保存，文字資料會另外存一份到你 Claude 帳號的私人空間。兩人的手機之間仍用備份檔合併。',
   '文字資料先存在這台裝置的瀏覽器（LocalStorage），有網路時自動同步到雲端資料庫；照片與文件只在這台裝置的 IndexedDB，不會同步。備份檔是另外的保險：換手機或出問題時用來還原。'],
  ['LocalStorage 與 IndexedDB 只存在這台裝置的這個瀏覽器，不是跨裝置的雲端同步。',
   'LocalStorage 與 IndexedDB 是這台裝置的本機儲存；兩支手機之間的同步請看上面的「雲端同步」。照片與文件只存在本機。']
];
function v99FixText(h) { V99_FIX.forEach(p => { h = h.split(p[0]).join(p[1]); }); return h; }

/* ---------- 設定頁 ---------- */
function v99Settings(h) {
  const t = v99Frag(v99FixText(h)), R = t.content;
  const about = R.querySelector("#v81About");
  if (!about) return h;
  about.innerHTML = '<h3>關於與版本</h3><div class="v80-kv"><span>網站版本</span><b>' + V99_SITE.ver + '（' + V99_SITE.date + ' 更新）</b>'
    + '<span>資料格式</span><b>' + esc(APP_VERSION) + '・結構 ' + APP_SCHEMA + '（更新網站不會換儲存位置）</b></div>'
    + '<h3 style="margin-top:12px">隱私與保存</h3><ul class="v99-ul">'
    + '<li>文字紀錄（花費、日誌、待辦勾選、筆記、收藏、星盤設定）先存在這台裝置，有網路時自動同步到你們的雲端資料庫，兩支手機看到同一份。</li>'
    + '<li>照片、收據圖片、電子票券、護照等文件只存在這台裝置，不會上傳。</li>'
    + '<li>' + v99PubLine() + '</li></ul>'
    + '<div class="row"><button class="ghost" data-go="sub" data-sub="phcredits">圖片來源與授權</button></div>';
  const keep = [v99Card(R, /^資料安全中心$/), v99Card(R, /^外觀$/), v99Card(R, /^行程版本$/)].filter(Boolean);
  const old = [/^資料一致性檢查$/, /^資料備份與還原$/, /^備份 2\.0/, /^版本與資料保留$/].map(re => v99Card(R, re)).filter(Boolean);
  let at = about;
  keep.forEach(c => { at.after(c); at = c; });
  if (old.length) {
    const d = document.createElement("details"); d.className = "v99-adv"; d.id = "v99SetAdv";
    d.innerHTML = '<summary><span><b>進階工具</b><small>舊版備份與還原、資料一致性檢查、更新紀錄</small></span></summary>'
      + '<p class="v99-note">平常用不到。備份、匯入、救回資料請優先用「資料安全中心」；這裡保留舊版的按鈕，功能都還在。</p>';
    old.forEach(c => d.appendChild(c));
    at.after(d);
  }
  return t.innerHTML;
}

/* ---------- 資料安全中心 ---------- */
function v99Safety(h) {
  const t = v99Frag(v99FixText(h)), R = t.content;
  const top = R.querySelector(".v80-safe") || R.querySelector("[data-v80safe]");
  if (!top) return h;
  const upd = v99Card(R, /^更新版本前$/);
  if (upd) {
    upd.id = "v99Upd";
    upd.querySelector("h3").textContent = "更新網站前：先備份";
    const ol = upd.querySelector("ol");
    if (ol) ol.innerHTML = '<li>按下面的「更新前備份」，下載完整備份（無法下載 ZIP 時會改為輕量備份）。</li>'
      + '<li>在「檔案」App 確認備份檔已經存在。</li>'
      + '<li>網站更新會自動送到手機：畫面下方出現「有新版本，點這裡更新」時點一下就好。網址不變，不用打開新的檔案或連結。</li>'
      + '<li>更新後，看首頁「資料安全」的花費筆數與合計是否和更新前一樣。</li>'
      + '<li>一樣才繼續使用；不一樣就用下方「匯入舊版資料」匯入剛才的備份，並告訴 Claude。</li>';
  }
  const cloud = v99Card(R, /^雲端同步/);
  const order = [upd, cloud, v99Card(R, /^下載備份$/), v99Card(R, /^匯入舊版資料$/), R.querySelector("#v80Diag")].filter(Boolean);
  let at = top;
  order.forEach(c => { at.after(c); at = c; });
  const old = [R.querySelector("#v91Card"), R.querySelector("#v80Rescue")].filter(Boolean);
  if (old.length) {
    const rescue = R.querySelector("#v80Rescue"), hasCopies = !!(rescue && rescue.querySelector('[data-v80p0^="rkdl|"]'));
    const d = document.createElement("details"); d.className = "v99-adv"; d.id = "v99SafeOld"; if (hasCopies) d.open = true;
    d.innerHTML = '<summary><span><b>舊版工具</b><small>' + (hasCopies ? '這台裝置有救援副本，請看這裡' : 'V9 搬家匯出、救回舊版資料（平常不需要）') + '</small></span></summary>'
      + '<p class="v99-note">這兩個是從舊版（Claude Artifact 時期）搬資料到網站版時用的。現在網站版的文字紀錄會自動同步，平常不需要；按鈕都保留著，需要時還能用。</p>';
    old.forEach(c => d.appendChild(c));
    at.after(d);
  }
  return t.innerHTML;
}

(function () {
  const fRS = renderSub;
  renderSub = function (key) {
    const h = fRS(key);
    if (typeof h !== "string") return h;
    try {
      if (key === "settings") return v99Settings(h);
      if (key === "datasafety") return v99Safety(h);
    } catch (e) { console.warn("v99", e); }
    return h;
  };
})();

/* ---------- 花費頁：資料安全列放在快速記帳下面（有紅色警示才放最上面） ---------- */
(function () {
  const fB = renderBudget;
  renderBudget = function () {
    const h = fB();
    try {
      if (v99Urgent()) return h;
      const t = v99Frag(h), R = t.content;
      const s = R.querySelector("#v80Safe_exp"), q = R.querySelector(".v81e-h");
      const qc = q && (q.closest(".card") || q.parentElement);
      if (!s || !qc || s.contains(qc) || qc.contains(s)) return h;
      qc.after(s);
      return t.innerHTML;
    } catch (e) { return h; }
  };
})();

document.head.insertAdjacentHTML("beforeend", '<style id="v99Css">'
  /* 統一點擊大小：篩選小按鈕、地圖連結、待辦名稱、自訂按鈕至少 36–40px */
  + '.v80-chips button{min-height:40px;padding:6px 12px;font-size:14px}'
  + '.v81-nm{min-height:40px}'
  + '.v98-cus{min-height:36px}'
  + 'a.tag{display:inline-flex;align-items:center;min-height:36px;padding:0 12px;text-decoration:none}'
  /* 進階／舊版工具折疊區 */
  + '.v99-adv{margin:14px 0;border:1px solid #E2D6C2;border-radius:16px;background:#FFFDF8;padding:0 12px}'
  + '.v99-adv>summary{list-style:none;cursor:pointer;min-height:56px;display:flex;align-items:center;gap:10px;padding:8px 0}'
  + '.v99-adv>summary::-webkit-details-marker{display:none}'
  + '.v99-adv>summary>span{flex:1;display:grid;gap:2px}.v99-adv>summary b{font-size:16px;color:#1F5C46}.v99-adv>summary small{font-size:13px;color:#6B5F52;line-height:1.5}'
  + '.v99-adv>summary::after{content:"";width:9px;height:9px;border-right:2px solid #8A7B69;border-bottom:2px solid #8A7B69;transform:rotate(45deg);margin:0 6px 4px 0;transition:transform .2s}'
  + '.v99-adv[open]>summary::after{transform:rotate(-135deg);margin-bottom:-4px}'
  + '.v99-adv>.card{margin-left:0;margin-right:0}'
  + '.v99-note{background:#FFF7E8;border:1px solid #F1D9A8;border-radius:10px;padding:8px 10px;font-size:13px;line-height:1.7;margin:0 0 10px;color:#5E5347}'
  + '.v99-ul{margin:6px 0 10px;padding-left:20px;font-size:14px;line-height:1.75}.v99-ul li{margin:2px 0}'
  + 'body.dark .v99-adv{background:var(--ds-surface,#1B2B27);border-color:var(--ds-line,#2C3D38)}body.dark .v99-adv>summary b{color:var(--ds-ink,#EDE6D6)}body.dark .v99-adv>summary small,body.dark .v99-note{color:var(--ds-ink2,#BFB2A0)}body.dark .v99-note{background:transparent;border-color:var(--ds-line,#2C3D38)}body.dark .v99-adv>summary::after{border-color:var(--ds-ink2,#BFB2A0)}'
  + '</style>');
