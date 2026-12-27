/* =========================================================
   更多功能（V3）、文明學習館、果阿候選、雙人日誌、紀念冊、分享版本、設定
   ========================================================= */
const SUBS = [
  ["pcenter","行前準備中心"],["astro","占星與星象（雙系統）"],["flow","流日能量手冊（22 天）"],["media","圖像與照片素材"],["knowledge","共用知識庫"],["booking","預訂中心與行程狀態"],["sos","英文 SOS 與離線求助"],["expenses","花費與分帳"],["hotels","飯店住宿"],["transport","機票及火車"],["cars","包車及交通"],["tours","私人導遊"],
  ["tickets","景點門票"],["buy","印度必買"],["learn","文明學習館（24 館）"],["goa","果阿背景資料"],
  ["food","美食與餐廳"],["prep","旅行準備與行李"],["journal","雙人每日日誌"],["notes","個人筆記"],["album","旅行相簿"],
  ["memorial","旅行紀念冊"],["emergency","緊急求助"],["links","重要網站"],["english","英文司機行程"],["share","分享版本"],["settings","設定與資料備份"]
];
let currentSub2="settings";
const MORE_GROUPS=[["每天會用到",["astro","journal","expenses","knowledge"]],["行前與預訂",["pcenter","booking","prep"]],["緊急求助",["sos","emergency"]]];
function renderMore(){
  const lab=k=>{ const x=SUBS.find(y=>y[0]===k); return x?x[1]:k; };
  const row=k=>'<button class="more-row" data-sub="'+k+'"><span>'+esc(lab(k))+'</span><span class="more-arrow" aria-hidden="true">›</span></button>';
  const used=new Set(["flow","learn","settings"].concat(...MORE_GROUPS.map(g=>g[1])));
  const other=SUBS.map(x=>x[0]).filter(k=>!used.has(k));
  return '<h2>更多功能</h2>'
    +MORE_GROUPS.map(([t,ks])=>'<section class="more-sec"><h3>'+esc(t)+'</h3>'+ks.map(row).join("")+'</section>').join("")
    +'<details class="more-sec"><summary>其他功能（'+other.length+'）</summary>'+other.map(row).join("")+'</details>'
    +'<section class="more-sec">'+row("settings")+'</section>'
    +'<p class="muted" style="font-size:12px">流日能量與文明學習在下方導覽列。</p>';
}
function renderSub(key){
  currentSub2=key;
  return safe(()=>{
    switch(key){
    case "astro": return renderAstro(astroSub);
    case "pcenter": return pcenterPage();
    case "flow": return subFlow();
    case "booking": return subBooking();
    case "sos": return subSos();
    case "expenses": return renderBudget();
    case "hotels": return subHotels();
    case "transport": return subTransport();
    case "cars": return subCars();
    case "tours": return subTours();
    case "tickets": return subTickets();
    case "buy": return subBuy();
    case "learn": return subLearn();
    case "goa": return subGoa();
    case "food": return subFood();
    case "prep": case "packing": return subPacking();
    case "journal": return subJournal();
    case "notes": return subNotes();
    case "album": return subAlbum();
    case "memorial": return subMemorial();
    case "emergency": return subEmergency();
    case "links": return subLinks();
    case "english": return subEnglish();
    case "share": return subShare();
    case "settings": return subSettings();
    case "media": return subMedia();
    case "knowledge": return subKnowledge();
    default: return '<div class="empty">找不到此頁面。</div>';
    }
  }, "功能頁面");
}
/* ---- 文明學習館 ---- */
let hallOpen=null;
function subLearn(){
  const done=(id)=>!!STATE.learnDone[id];
  const list=DATA.halls.map(h=>'<button data-hall="'+h.id+'" style="text-align:left;padding:12px">第 '+h.no+' 館・'+esc(h.zh)+(done(h.id)?' ✓':'')+'<br><small class="muted">'+esc(h.era)+'</small></button>').join("");
  const head='<div class="card"><h2>文明學習館（24 館）</h2><p class="muted">第一篇章 北印度 1–16 館，第二篇章 果阿 17–24 館。每館提供背景、故事、宗教、藝術、人物、時間軸、名詞、與景點的關聯、觀察任務、延伸問題與小測驗。歷史年代有爭議處已標示。</p>'
    +'<div class="bst-jump"><button class="primary" data-hall="h05">佛陀的覺醒之路｜13 課深度學習</button><p class="muted">兩位老師、禪定、苦行、成道、七週聖地、初轉法輪與個人筆記。</p></div><div class="grid cols3" style="gap:8px">'+list+'</div></div>';
  const detail = hallOpen ? hallDetail(DATA.halls.find(h=>h.id===hallOpen)) : '';
  return backBar()+head+detail;
}
function hallDetail(h){
  if(!h) return '';
  const sites=(h.sites||[]).map(id=>{const a=DATA.attractions[id]; return a?'<span class="tag">'+esc(a.zh)+'</span>':''}).join("");
  const tl=(h.timeline||[]).map(t=>'<li><strong>'+esc(t[0])+'</strong>　'+esc(t[1])+'</li>').join("")||'<li class="muted">本館無特定時間軸</li>';
  const terms=(h.terms||[]).map(t=>'<li><strong>'+esc(t[0])+'</strong>：'+esc(t[1])+'</li>').join("");
  const quiz=(h.quiz||[]).map((q,i)=>'<details><summary>小測驗 '+(i+1)+'：'+esc(q.q)+'</summary><p><button class="ghost" data-quiz-show="'+h.id+'|'+i+'">顯示答案</button></p><div id="quiz-'+h.id+'-'+i+'" style="display:none"><p><strong>答案：</strong>'+esc(q.a)+'</p><p class="muted">'+esc(q.exp)+'</p></div></details>').join("");
  return '<div class="card" id="hallCard"><div class="row" style="justify-content:space-between"><h2 style="margin:0">第 '+h.no+' 館・'+esc(h.zh)+'</h2><button class="ghost" data-hall-close="1">收合</button></div>'
    +'<p class="muted">'+esc(h.en)+'・'+esc(h.era)+'</p><p>'+esc(h.summary)+'</p>'+hallModes(h)+(h.id==='h05'?bStudyHtml():h.id==='h06'?'<div class="bst-jump"><b>延伸專題：佛陀如何成道？</b><p>由兩位老師、苦行、四禪三明到緣起與初轉法輪。</p><button data-hall="h05">閱讀佛陀的覺醒之路</button></div>':'')
    +(V52_DIAG[h.id]?'<div class="v52-diag">'+V52_DIAG[h.id]()+'</div>':'')
    +'<h3>基礎背景</h3><p>'+esc(h.background)+'</p>'
    +'<h3>歷史故事</h3><p>'+esc(h.story)+'</p>'
    +'<h3>宗教與傳統</h3><p>'+esc(h.religion)+'</p>'
    +'<h3>藝術特色</h3><p>'+esc(h.art)+'</p>'
    +'<h3>相關人物</h3><p>'+(h.people||[]).map(p=>'<span class="tag">'+esc(p)+'</span>').join("")+'</p>'
    +'<h3>時間軸</h3><ul>'+tl+'</ul>'
    +'<h3>名詞解釋</h3><ul>'+terms+'</ul>'
    +'<h3>與景點的關聯</h3><p>'+(sites||'<span class="muted">無</span>')+'</p>'
    +photoSlots("",h.zh)
    +'<h3>觀察任務</h3><p>'+esc(h.task)+'</p>'
    +'<h3>延伸問題（可詢問導遊）</h3><ol>'+(h.questions||[]).map(q=>'<li>'+esc(q)+'</li>').join("")+'</ol>'
    +'<h3>小測驗</h3>'+(quiz||'<p class="muted">無</p>')
    +'<h3>資料來源</h3><ul>'+(h.sources||[]).map(s=>'<li>'+esc(s)+'</li>').join("")+'</ul>'
    +'<p class="muted">內容為學習摘要，歷史年代與史料解讀可能有不同見解，建議參考可靠的學術與官方資料。</p>'
    +'<label class="row" style="color:var(--text);margin-top:8px"><input type="checkbox" class="check" data-learndone="'+h.id+'" '+(STATE.learnDone[h.id]?'checked':'')+'> 已完成閱讀</label>'
    +'<label>個人學習筆記</label><textarea data-learnnote="'+h.id+'">'+esc(STATE.learnNotes[h.id]||"")+'</textarea></div>';
}
/* ---- 果阿候選 ---- */
function subGoa(){
  const groups=[...new Set(DATA.goa.map(g=>g.group))];
  const dayOpts=DATA.itinerary.filter(d=>d.goa).map(d=>'<option value="'+d.id+'">'+fmtDate(d.date)+'</option>').join("");
  const html=groups.map(gr=>'<h3>'+esc(gr)+'</h3><div class="grid cols2 m1">'+DATA.goa.filter(g=>g.group===gr).map(g=>'<div class="card"><strong>'+esc(g.zh)+'</strong> <span class="muted">'+esc(g.en)+'</span><p class="muted">'+esc(g.city)+'</p><p>'+esc(g.intro)+'</p><p class="pending">'+esc(g.note)+'</p>'+photoSlots(g.city,g.en)+'<div class="row" style="margin-top:6px"><a class="tag" href="'+gmapsUrl(g.mq)+'" target="_blank" rel="noopener">Google Maps</a><a class="tag" href="'+navUrl(g.mq)+'" target="_blank" rel="noopener">導航</a></div><div class="row" style="margin-top:6px"><select data-goa-day="'+g.id+'">'+dayOpts+'</select><button data-goa-add="'+g.id+'">加入此日（候選）</button></div></div>').join("")+'</div>').join("");
  return backBar()+'<h2>果阿背景資料</h2><div class="card"><p class="pending">你們 3/8–3/16 住在果阿度假村，以下景點不列入行程，只作背景閱讀。</p><p class="muted">果阿資料可參考：UNESCO 世界遺產（whc.unesco.org/en/list/234）、印度旅遊官方（incredibleindia.gov.in/en/goa）、果阿旅遊官方（goatourism.gov.in）。</p></div>'+html;
}
/* ---- 雙人日誌 ---- */
function subJournal(){
  const dayOpts=DATA.itinerary.map((d,i)=>'<option value="'+d.id+'" '+(d.id===(STATE.journalDay||'d01')?'selected':'')+'>Day '+String(i+1).padStart(2,"0")+'・'+fmtDate(d.date)+'・'+esc(d.city)+'</option>').join("");
  const id=STATE.journalDay||"d01";
  const j=(STATE.journal&&STATE.journal[id])||{};
  const per=(who,label)=>{ const x=j[who]||{}; return '<div class="card"><h3>'+label+'</h3>'
    +'<label>今日心情</label><input data-jr="'+id+'|'+who+'|mood" value="'+esc(x.mood||"")+'">'
    +'<label>今日夢境（請自行填寫）</label><textarea data-jr="'+id+'|'+who+'|dream">'+esc(x.dream||"")+'</textarea>'
    +'<label>今日星象反思</label><textarea data-jr="'+id+'|'+who+'|sky">'+esc(x.sky||"")+'</textarea>'
    +'<label>今天學到的知識</label><textarea data-jr="'+id+'|'+who+'|learned">'+esc(x.learned||"")+'</textarea>'
    +'<label>今日最喜歡的景點</label><input data-jr="'+id+'|'+who+'|fav" value="'+esc(x.fav||"")+'">'
    +'<label>最有感受的神話或歷史</label><textarea data-jr="'+id+'|'+who+'|myth">'+esc(x.myth||"")+'</textarea>'
    +'<label>導遊講述的故事</label><textarea data-jr="'+id+'|'+who+'|guide">'+esc(x.guide||"")+'</textarea>'
    +'<label>身心感受</label><textarea data-jr="'+id+'|'+who+'|body">'+esc(x.body||"")+'</textarea>'
    +'<label>今日感謝</label><input data-jr="'+id+'|'+who+'|thanks" value="'+esc(x.thanks||"")+'">'
    +'<label>想繼續研究的問題</label><input data-jr="'+id+'|'+who+'|question" value="'+esc(x.question||"")+'">'
    +'<p class="muted">個人日數：'+(ASTRO.days.find(d=>d.date===(DATA.itinerary.find(x=>x.id===id)||{}).date)||{pers:{jun:{day:"—"},zi:{day:"—"}}}).pers[who==="jun"?"jun":"zi"].day+'</p></div>'; };
  const joint=j.joint||{};
  const jointCard='<div class="card"><h3>兩人共同之旅</h3>'
    +'<label>今天一起做了什麼</label><textarea data-jr="'+id+'|joint|did">'+esc(joint.did||"")+'</textarea>'
    +'<label>兩人不同的觀察</label><textarea data-jr="'+id+'|joint|diff">'+esc(joint.diff||"")+'</textarea>'
    +'<label>今天一起學習的內容</label><textarea data-jr="'+id+'|joint|learned">'+esc(joint.learned||"")+'</textarea>'
    +'<label>今天最瘋狂的經歷</label><input data-jr="'+id+'|joint|wild" value="'+esc(joint.wild||"")+'">'
    +'<label>最難忘的時刻</label><textarea data-jr="'+id+'|joint|memory">'+esc(joint.memory||"")+'</textarea>'
    +'<label>今天對彼此的新認識</label><textarea data-jr="'+id+'|joint|newknow">'+esc(joint.newknow||"")+'</textarea>'
    +'<label>明天想一起探索的事</label><input data-jr="'+id+'|joint|tomorrow" value="'+esc(joint.tomorrow||"")+'">'
    +'<p class="muted">日誌內容由你們自行填寫，網站不會代為推測兩人的心情、夢境或對話。</p></div>';
  return backBar()+'<h2>雙人每日日誌</h2><div class="card"><label for="journalDay">選擇日期</label><select id="journalDay">'+dayOpts+'</select></div>'
    +'<div class="grid cols2">'+per("jun","均大今日之旅")+per("zi","姿大今日之旅")+'</div>'+jointCard;
}
/* ---- 旅行紀念冊（只整理使用者填寫的內容） ---- */
function subMemorial(){
  const includeAstro=!!STATE.memorialAstro, includeSpend=!!STATE.memorialSpend;
  const chapters=[
    ["第一篇章：文明與覺醒","北印度 Day 01–13（依你的日誌與學習紀錄整理）", DATA.itinerary.slice(0,13)],
    ["第二篇章：海洋與自由","果阿 Day 14–22", DATA.itinerary.slice(13)]
  ];
  const parts=chapters.map(([t,sub,days])=>'<h2>'+t+'</h2><p class="muted">'+sub+'</p>'+days.map(d=>{
    const j=(STATE.journal&&STATE.journal[d.id])||{};
    const has=j.joint&&(j.joint.did||j.joint.learned)||(j.jun&&j.jun.learned)||(j.zi&&j.zi.learned);
    return has? '<div class="card"><strong>'+fmtDate(d.date)+'　'+esc(d.city)+'</strong>'
      +(j.joint&&j.joint.did?'<p>一起：'+esc(j.joint.did)+'</p>':'')
      +(j.jun&&j.jun.learned?'<p>均大學到：'+esc(j.jun.learned)+'</p>':'')
      +(j.zi&&j.zi.learned?'<p>姿大學到：'+esc(j.zi.learned)+'</p>':'')+'</div>' : '';
  }).join("")||'<p class="muted">尚未有日誌內容。</p>');
  const my=(who)=>DATA.itinerary.map(d=>{const j=(STATE.journal&&STATE.journal[d.id])||{}; const x=j[who]||{}; return x.mood||x.learned||x.thanks?'<p><strong>'+fmtDate(d.date)+'</strong>　'+esc(x.learned||x.mood||"")+(x.thanks?'　感謝：'+esc(x.thanks):'')+'</p>':'';}).join("")||'<p class="muted">尚未填寫。</p>';
  return backBar()+'<h2>均大♾️姿大 INDIA 2027</h2><p><strong>瘋狂探險之旅・共同生命紀錄</strong></p>'
    +'<div class="card"><label class="row" style="color:var(--text)"><input type="checkbox" class="check" id="memAstro" '+(includeAstro?'checked':'')+'> 加入出生時間與私人星盤資料（預設不加入）</label>'
    +'<label class="row" style="color:var(--text)"><input type="checkbox" class="check" id="memSpend" '+(includeSpend?'checked':'')+'> 加入花費統計（預設不加入）</label>'
    +'<div class="row" style="margin-top:8px"><button class="primary" data-print-page="1">列印或另存 PDF</button></div><p class="muted">列印會使用瀏覽器的列印功能（Ctrl/⌘ + P），可選「另存為 PDF」。</p></div>'
    +flightMemorialHtml()+parts.join("")
    +'<h2>第三篇章：均大眼中的印度</h2>'+my("jun")
    +'<h2>第四篇章：姿大眼中的印度</h2>'+my("zi")
    +'<h2>第五篇章：兩人的共同探索</h2>'+(DATA.itinerary.map(d=>{const j=(STATE.journal&&STATE.journal[d.id])||{}; const jt=j.joint||{}; return jt.memory||jt.did?'<p><strong>'+fmtDate(d.date)+'</strong>　'+esc(jt.memory||jt.did)+'</p>':'';}).join("")||'<p class="muted">尚未填寫。</p>')
    +'<h2>第六篇章：這趟旅程教會我們的事</h2><div class="card"><label>請由你們自行填寫</label><textarea id="memFinal" data-mem="final">'+esc(STATE.memFinal||"")+'</textarea></div>'
    +(includeAstro?'<div class="card"><h3>私人星盤資料</h3><p class="muted">出生資料：均大 @@TOKEN:t6@@ 17:10、姿大 @@TOKEN:t7@@ 04:28（GMT+8）。</p></div>':'')
    +(includeSpend?'<div class="card"><h3>花費統計</h3>'+(typeof u84SpendLine==="function"?u84SpendLine():'<p>均大 NT$'+Math.round(spendTotals().jun).toLocaleString()+'　姿大 NT$'+Math.round(spendTotals().zi).toLocaleString()+'　共同 NT$'+Math.round(spendTotals().joint).toLocaleString()+'</p>')+'</div>':'');
}
/* ---- 分享版本（不含個人資料） ---- */
function subShare(){
  const shareObj={app:"均大♾️姿大 INDIA 2027",kind:"share",itinerary:DATA.itinerary.map(d=>({date:d.date,city:d.city,theme:d.theme,slots:d.slots})),halls:DATA.halls.map(h=>({no:h.no,zh:h.zh}))};
  return backBar()+'<h2>分享版本</h2><div class="card"><p>此版本只包含行程與學習館目錄，<strong>不含</strong>出生資料、星盤、日誌、花費與個人筆記。</p>'
    +'<div class="row"><button class="primary" data-share="1">產生分享文字</button></div></div>';
}
/* ---- 設定與備份 ---- */
function itinVersionCardHtml(){
  const cur=(STATE&&STATE.itinVersion)==="original"?"original":"optimized";
  const changed=DATA.itineraryOriginal.filter(d=>ITIN_OPT[d.id]).map(d=>'<li><b>'+esc(d.id.replace("d","Day "))+'｜'+esc(fmtDate(d.date))+' '+esc(d.city)+'</b>：'+ITIN_OPT[d.id].changes.map(esc).join('；')+'</li>').join('');
  return '<div class="card"><h3>行程版本</h3>'
   +'<p>目前使用：<strong>'+(cur==="optimized"?"建議優化版":"原始版")+'</strong></p>'
   +'<p class="muted">優化版只調整 Day 01–13 的順序、停留、緩衝、午餐與彈性項目；城市順序、已確認的航班、火車、住宿與導遊、指定必去景點均未改動。交通時間為估計值，需實際核對。果阿 Day 14–21 住在度假村，不安排景點。</p>'
   +'<div class="row"><button data-itinver="optimized" '+(cur==="optimized"?'disabled':'')+'>使用建議優化版</button><button class="ghost" data-itinver="original" '+(cur==="original"?'disabled':'')+'>還原為原始版</button></div>'
   +'<details><summary>查看 Day 01–13 的優化內容</summary><ul>'+changed+'</ul></details></div>';
}
function subSettings(){
  return backBar()+'<h2>設定與資料備份</h2>'
  +itinVersionCardHtml()
  +'<div class="card"><h3>外觀</h3><div class="row"><button id="setTheme">切換深色／淺色模式</button><button id="setSize">切換字體大小</button><button id="setPrint">列印目前頁面</button></div>'
  +'<p class="muted">設定會記憶在本機。列印或另存 PDF 請用瀏覽器的列印功能。</p></div>'
  +'<div class="card"><h3>資料備份與還原</h3><p class="muted">所有資料都存在這台裝置的瀏覽器中，包括行程勾選、筆記、日誌、花費、星盤設定與收藏。兩人使用不同手機時<strong>不會自動同步</strong>，需用下方的 JSON 備份手動移轉。</p>'
  +'<p class="muted">備份檔包含個人日誌與花費，請勿上傳至不明網站。本頁面不會要求或儲存護照號碼、信用卡號碼等敏感資料。</p>'
  +'<div class="row"><button class="primary" id="btnExport">下載 JSON 備份</button><input type="file" id="btnImport" accept="application/json,.json" aria-label="匯入 JSON 備份"></div>'
  +'<div class="row" style="margin-top:10px"><button class="ghost" id="btnClear" style="color:#9a2d1b;border-color:#d9a08f">清除全部資料</button></div>'
  +'<p class="muted" id="storageInfo"></p></div>'
  +'<div class="card"><h3>版本與資料保留</h3><p class="muted">V3 會保留 V2 的既有紀錄（行程勾選、筆記、花費、行李等），不會因升級而清空。</p><p class="muted">'+esc(DATA.tripInfo.lastUpdated)+'。所有班次、價格、寺廟規定與祭典時間皆為參考或待確認，請出發前自行核對官方資訊。</p></div>';
}

