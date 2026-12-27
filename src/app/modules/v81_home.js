/* ===== V8.1 第一批｜首頁、底部導航、全站共用介面
   原則：第一層一眼就懂，第二層點開了解，第三層深入研究。功能與資料全部保留，只整理介面。 */
document.head.insertAdjacentHTML("beforeend",'<style>'
 +'body{padding-bottom:calc(84px + env(safe-area-inset-bottom))}'
 +'.v81h-sum{position:relative;overflow:hidden;border-radius:20px;background:#fff;border:1px solid #EFE4D2;padding:16px;margin:12px 0}.v81h-sum h3{margin:0;font-size:15px;color:#6B5F52;font-family:inherit;font-weight:600}'
 +'.v81h-big{display:flex;align-items:baseline;gap:8px;margin:4px 0 2px}.v81h-big b{font-family:"Noto Serif TC",serif;font-size:44px;line-height:1;color:#165B45}.v81h-big span{font-size:16px;color:#262626}'
 +'.v81h-line{margin:6px 0 0;font-size:15px;line-height:1.6}.v81h-line .k{color:#6B5F52;margin-right:6px}'
 +'.v81h-next{display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;min-height:48px;padding:8px 12px;border-radius:14px;border:1px solid #EFE4D2;background:#FFF8EF;color:#262626;text-align:left;font-size:15px}.v81h-next .k{color:#B54708;font-weight:700;flex:none}.v81h-next .t{flex:1;min-width:0}.v81h-next .a{color:#6B5F52;flex:none}'
 +'.v81h-modesel{position:absolute;right:10px;top:8px;width:auto;min-height:44px;font-size:13px;padding:2px 8px;border-radius:18px;background:#FFF8EF;border:1px solid #EFE4D2;color:#6B5F52;max-width:46%}'
 +'.v81h-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.v81h-acts button{flex:1 1 calc(50% - 8px);min-height:44px;border-radius:14px;font-size:14px}'
 +'.v81h-goa{background:linear-gradient(180deg,#FDEBD3 0%,#FFF8EF 60%)}.v81h-goa svg.bg{position:absolute;right:-4px;top:104px;width:min(150px,36%);height:auto;opacity:.9;pointer-events:none}.v81h-goa .v81h-big b{color:#B54708}'
 +'.v81h-safe{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;padding:8px 10px 8px 12px;border-radius:16px;margin:0 0 12px;background:#fff;border:1px solid #EFE4D2;font-size:14px}.v81h-safe .lb{color:#6B5F52;order:3;flex:1 1 100%;font-size:13px;line-height:1.4}.v81h-safe>button{margin-left:auto}.v81h-safe details{order:4}.v81h-safe button{min-height:40px;padding:6px 12px;border-radius:12px;font-size:14px}.v81h-safe details{flex-basis:100%;font-size:13px;color:#6B5F52}.v81h-safe summary{cursor:pointer;min-height:36px;display:flex;align-items:center}.v81h-safe details .row{margin-top:6px}'
 +'.v81h-m4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0 0 18px}@media(min-width:760px){.v81h-m4{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(max-width:360px){.v81h-card h3{font-size:15px}.v81h-card .s{font-size:11px;line-height:1.4}.v81h-card .tx{padding:8px 10px 10px}}'
 +'.v81h-card{display:flex;flex-direction:column;align-items:stretch;padding:0;border-radius:18px;overflow:hidden;background:#fff;border:1px solid #EFE4D2;text-align:left;color:#262626;min-height:0;box-shadow:none}.v81h-card:active{transform:scale(.985)}.v81h-card:focus-visible{outline:3px solid #165B45;outline-offset:2px}'
 +'.v81h-card .art svg{display:block;width:100%;height:auto;aspect-ratio:4/3}.v81h-card .tx{padding:10px 12px 12px}.v81h-card h3{margin:0;font-size:17px;color:#165B45;font-family:"Noto Serif TC",serif}.v81h-card .s{font-size:12px;color:#6B5F52;margin:2px 0 6px}.v81h-card .st{font-size:14px;font-weight:600;display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 6px}.v81h-card .st>span{white-space:nowrap}.v81h-card .st i{font-style:normal;color:#B54708;white-space:nowrap;margin-left:auto}body.v81-sosvis #v80SosFab{visibility:hidden}'
 +'.v81h-sec{display:flex;align-items:center;gap:10px;margin:6px 2px 10px}.v81h-sec h2{margin:0;font-size:18px}.v81h-sec span{flex:1;height:1px;background:#EFE4D2}'
 +'.v81h-tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 18px}'
 +'.v81h-tool{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 2px;border-radius:16px;border:1px solid #EFE4D2;background:#fff;color:#262626;font-size:13px;min-height:80px;box-shadow:none}.v81h-tool svg{width:34px;height:34px}'
 +'.v81h-wis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 14px}.v81h-wis button{display:flex;flex-direction:column;padding:0;overflow:hidden;border-radius:16px;border:1px solid #EFE4D2;background:#fff;color:#262626;text-align:left;box-shadow:none}.v81h-wis svg{display:block;width:100%;height:auto}.v81h-wis span{padding:8px 10px 10px;font-size:14px;font-weight:600;line-height:1.35}'
 +'.v81h-foot{text-align:center;font-size:12px;color:#6B5F52;margin:8px 0 4px}.v81h-foot button{min-height:40px;font-size:13px;border-radius:12px}'
 +'body.dark .v81h-sum,body.dark .v81h-safe,body.dark .v81h-card,body.dark .v81h-tool,body.dark .v81h-wis button{background:var(--card);border-color:var(--line);color:var(--text)}body.dark .v81h-big span,body.dark .v81h-next{color:var(--text)}body.dark .v81h-next,body.dark .v81h-modesel{background:#22352f;border-color:var(--line);color:var(--text)}body.dark .v81h-big b,body.dark .v81h-card h3{color:var(--amber)}body.dark .v81h-sum h3,body.dark .v81h-card .s,body.dark .v81h-safe .lb,body.dark .v81h-foot{color:#BFB2A0}body.dark .v81h-sec span{background:var(--line)}body.dark .v81h-goa{background:linear-gradient(180deg,#2a2a22 0%,var(--card) 70%)}'
 +'.more-sec h3{display:flex;align-items:center;gap:8px}.more-sec h3 i{width:8px;height:8px;border-radius:4px;display:inline-block}.v81-mv{margin-left:auto;margin-right:8px;color:var(--warm);font-size:14px}'
 +'nav.bottom button[aria-current="page"] span{font-weight:700}'
 +'</style>');

/* ---- 首頁 ---- */
let v81WantLegacy=false;
const V81_GOA_ART='<svg class="bg" viewBox="0 0 180 120" aria-hidden="true"><defs><filter id="v81gw"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter></defs><g filter="url(#v81gw)"><circle cx="120" cy="58" r="22" fill="#F2A33A" opacity=".75"/><rect x="0" y="66" width="180" height="26" fill="#4F9DB5" opacity=".55"/><path d="M0 92 q90 -10 180 4 v24 h-180z" fill="#F1D7A8" opacity=".85"/><path d="M46 118 q6 -36 2 -62" stroke="#6B4E2E" stroke-width="3" fill="none"/>'+[-150,-110,-60,-20,20].map(a=>{ const r=a*Math.PI/180; return '<path d="M48 56 q'+(Math.cos(r)*12).toFixed(1)+' '+(Math.sin(r)*10-6).toFixed(1)+' '+(Math.cos(r)*26).toFixed(1)+' '+(Math.sin(r)*14+4).toFixed(1)+'" stroke="#2F7A4E" stroke-width="3" fill="none"/>'; }).join("")+'<path d="M150 116 q-14 -20 -6 -40 q8 18 6 40z M150 116 q10 -16 24 -22 q-10 14 -24 22z" fill="#6B8E4E" opacity=".8"/></g></svg>';
function v81IsGoa(date){ const o=v80DayOf(date); return !!(o.fd&&o.fd.goa_candidate)||(date>="2027-03-08"&&date<="2027-03-16"); }
function v81ModeSel(){ const m=STATE.homeModeV80||"auto"; const auto={before:"出發前",during:"旅行中",after:"旅行結束後"}[v80AutoMode()];
  return '<select class="v81h-modesel" id="v81Mode" aria-label="首頁顯示模式">'+[["auto","自動："+auto],["before","出發前"],["during","旅行中"],["after","旅行結束後"]].map(([k,l])=>'<option value="'+k+'"'+(m===k?' selected':'')+'>'+l+'</option>').join("")+'</select>'; }
function v81NextTask(){ const s=pStats(); const L=pSortTasks((s.openList||[]).filter(t=>t&&v81InMain(t)&&pDue(t)),"due"); return L[0]||null; }
function v81Summary(mode,date){
  if(mode==="before"){ const days=Math.max(0,pDays(todayIndia(),"2027-02-23")); const t=v81NextTask();
    const due=t?(pDue(t)||""):""; const n=due?pDays(pToday(),due):null;
    return '<section class="v81h-sum" aria-label="旅行倒數">'+v81ModeSel()+'<h3>出發倒數</h3><div class="v81h-big"><b>'+days+'</b><span>天</span></div>'
     +'<p class="v81h-line"><span class="k">出發</span>2/23（二）11:00　@@TOKEN:t3@@　桃園 T2</p>'
     +(t?'<button class="v81h-next" data-pcenter-tab="tasks"><span class="k">下一件事</span><span class="t">'+esc(v81Short(t))+(due?'<span class="muted" style="font-size:13px">　'+(n<0?'已逾期':v81Md(due)+(n<=14?'・'+n+' 天後':''))+'</span>':'')+'</span><span class="a">›</span></button>':'')+'</section>'; }
  if(mode==="after"){ const days=Math.max(0,pDays("2027-03-17",todayIndia())); const ex=v80Expenses(null); const dd=Object.values(STATE.dayDone||{}).filter(Boolean).length;
    return '<section class="v81h-sum" aria-label="旅程回顧">'+v81ModeSel()+'<h3>旅程回顧</h3><div class="v81h-big"><b>'+dd+'</b><span>/ 22 天打卡</span></div><p class="v81h-line"><span class="k">回到台灣</span>'+(days>0?days+' 天':'今天')+'　<span class="k">實際花費</span>'+ex.n+' 筆・NT$'+Math.round(ex.twd).toLocaleString()+'</p>'
     +'<div class="v81h-acts"><button data-go="sub" data-sub="album">旅行相簿</button><button data-go="sub" data-sub="learn">學習成果</button><button data-go="sub" data-sub="journal">雙人紀錄</button><button data-v80go="sub:expenses">實際花費</button><button class="primary" data-go="sub" data-sub="memorial" style="flex-basis:100%">旅行生命紀念冊</button></div></section>'; }
  const o=v80DayOf(date), d=o.d, fd=o.fd; const goa=v81IsGoa(date); const cn=v80CurNext(d,date);
  if(goa){ return '<section class="v81h-sum v81h-goa" aria-label="果阿靈魂假期">'+V81_GOA_ART+v81ModeSel()+'<h3>果阿靈魂假期</h3><div class="v81h-big"><b>'+(o.i+1)+'</b><span>/ 22 天・'+esc(date.slice(5).replace("-","/"))+'</span></div><p class="v81h-line" style="max-width:60%">住在度假村休息，不安排觀光與交通。今天想讀、想寫、想散步，都由你們決定。</p>'
     +v80DateSel(date)+'<div class="v81h-acts"><button class="primary" data-v80go="flow:today">今日流日能量</button><button data-v80go="astro:bp_jun">靈魂專書</button><button data-v80go="flow:syn">雙人對話</button><button data-go="sub" data-sub="memorial">旅行回顧</button><button data-go="sub" data-sub="journal" style="flex-basis:100%">生命日誌</button></div></section>'; }
  let now='';
  if(cn.today){ now=(cn.cur?'<p class="v81h-line"><span class="k">現在</span>'+esc(p0TimeLabel(cn.cur))+'　'+esc(cn.cur.text)+'</p>':'')+(cn.nxt?'<button class="v81h-next" data-v80go="itin"><span class="k">下一站</span><span class="t">'+esc(p0TimeLabel(cn.nxt))+'　'+esc(cn.nxt.text)+'</span><span class="a">›</span></button>':'<p class="v81h-line">今天的行程都結束了，好好休息。</p>'); }
  else if(d&&d.slots) now='<p class="v81h-line"><span class="k">預覽</span>第一個活動 '+esc(d.slots[0][0])+'　'+esc(d.slots[0][1])+'</p>';
  return '<section class="v81h-sum" aria-label="今天">'+v81ModeSel()+'<h3>第 '+(o.i+1)+' / 22 天</h3><div class="v81h-big"><b>'+esc(date.slice(5).replace("-","/"))+'</b><span>'+esc(d?d.city:(fd&&fd.city)||"")+'</span></div>'
   +(d&&d.theme?'<p class="v81h-line"><span class="k">主題</span>'+esc(d.theme)+'</p>':'')+now+v80DateSel(date)+'</section>'; }
function v81SafeHome(){ const W=v80Warnings(); if(W.length) return v80SafeCard("home");
  const st=v80StatusLine(); const sd=x=>String(x||"").replace(/^\d{4}-(\d\d)-(\d\d)/,(m,a,b)=>(+a)+"/"+(+b)); const lb=STATE.lastBackupAt?sd(v80DT(STATE.lastBackupAt)):"尚未備份"; const n=(STATE.expenses||[]).length, nu=v80UserExp().length;
  const lastOk=v80Save.okAt?v80DT(v80Save.okAt):((v80Load.prevMeta&&v80Load.prevMeta.at)?v80DT(v80Load.prevMeta.at)+"（上次開啟時）":"這次開啟後尚未儲存");
  return '<div class="v81h-safe" id="v80Safe_home" data-v80safe="home"><span class="v80-pill '+st.cls+'" role="status">'+esc(st.text)+'</span><span class="lb">最後備份 '+esc(lb)+(STATE.lastBackupAt&&v80ChangedSinceBackup()?'・之後有新變更':'')+'</span><button class="primary" data-v80p0="backup">備份</button>'
   +'<details><summary>資料細節</summary><div class="v80-kv"><span>花費紀錄</span><b>'+n+' 筆'+(n!==nu?'（含 '+(n-nu)+' 筆預設機票，待確認）':'')+'・已付合計 NT$ '+v80ExpSum().toLocaleString("en-US")+'</b><span>最後成功儲存</span><b>'+esc(lastOk)+'</b><span>雲端保存</span><b>'+esc(v80CloudLong())+'</b></div><div class="row"><button class="ghost" data-go="sub" data-sub="datasafety">資料安全中心</button></div></details></div>'; }
function v81Main4(date){ const o=v80DayOf(date), d=o.d, fd=o.fd; const s=pStats(); const ex=v80Expenses(null);
  const card=(art,title,sub,st,act,attrs)=>'<button class="v81h-card" '+attrs+' aria-label="'+title+'：'+esc(st.replace(/<[^>]+>/g,""))+'"><span class="art">'+V80_ART[art]+'</span><span class="tx"><h3>'+title+'</h3><span class="s">'+sub+'</span><span class="st"><span>'+st+'</span><i aria-hidden="true">'+act+' ›</i></span></span></button>';
  return '<nav class="v81h-m4" aria-label="四大入口">'
   +card("explore","今日探險","行程・景點・導航",esc(date.slice(5).replace("-","/"))+' '+esc(d?d.city.split(/[→ ]/)[0]:(v81IsGoa(date)?"果阿":"")),"出發",'data-v80go="itin"')
   +card("flow","今日流日能量流","星盤・宇宙・雙人靈魂",esc(((fd&&fd.theme)||"22 天流日").split("｜")[0]),"探索",'data-v80go="flow:today"')
   +card("prep","行前準備中心","待辦・預訂・行李・文件",s.done+" / "+s.total+" 完成","查看",'data-go="sub" data-sub="pcenter"')
   +card("spend","花費與記帳","支出・匯率・分帳",ex.n+" 筆・NT$"+Math.round(ex.twd).toLocaleString(),"記一筆",'data-v81quick="expense"')
   +'</nav>'; }
function v81Tools(){ const T=[["nav","導航",'data-go="map"'],["ticket","票券",'data-go="sub" data-sub="documents"'],["trans","翻譯",'data-go="sub" data-sub="phrase"'],["fx","匯率",'data-v81quick="fx"'],["wx","天氣",'data-go="sub" data-sub="weather"'],["driver","聯絡人",'data-go="sub" data-sub="contacts"'],["album","拍照",'data-v81quick="photo"'],["sos","求助",'data-go="sub" data-sub="emergency"']];
  return '<div class="v81h-sec"><h2>隨身工具</h2><span></span></div><nav class="v81h-tools" aria-label="隨身工具">'+T.map(([k,l,a])=>'<button class="v81h-tool" '+a+'>'+V80_TOOL_IC[k].replace('<svg ','<svg aria-hidden="true" focusable="false" ')+'<span>'+l+'</span></button>').join("")+'</nav>'+v81CamInput(); }
function v81Wisdom(){ const R=[["museum","文明智慧圖書館",'data-go="sub" data-sub="learn"'],["manual","靈魂使用說明書",'data-v80go="astro:bp_jun"'],["memorial","旅行生命紀念冊",'data-go="sub" data-sub="memorial"']];
  return '<div class="v81h-sec"><h2>智慧與紀錄</h2><span></span></div><nav class="v81h-wis" aria-label="智慧與紀錄">'+R.map(([k,l,a])=>'<button '+a+'>'+V80_ROW_ART[k]+'<span>'+l+'</span></button>').join("")+'</nav>'; }
v80Home=function(legacy){ if(v81WantLegacy) return legacy;
  const mode=v80Mode(), date=v80SelDate();
  return v80Hero()+v81Summary(mode,date)+safe(()=>v81SafeHome(),"資料安全")+v81Main4(date)+v81Tools()+v81Wisdom()
   +'<p class="v81h-foot"><button class="ghost" data-go="sub" data-sub="overview">原首頁的完整旅程總覽</button></p>'
   +'<p class="v81h-foot">插畫皆為原創；照片來自 Wikimedia Commons 自由授權，攝影者與授權寫在每張照片下方，完整清單見「更多 → 圖片來源與授權」。</p>'; };
/* 原首頁內容（兩大篇章、延誤調整、本日星象、精選景點等）完整保留在這一頁 */
function v81Overview(){ v81WantLegacy=true; let h=""; try{ h=renderHome(); } finally { v81WantLegacy=false; }
  return backBar()+'<h2>完整旅程總覽</h2><p class="muted" style="font-size:13px">這是原本首頁的全部內容：兩大篇章、今日快速頁與延誤調整、本日星象、精選景點與學習入口。資料與功能都沒有刪除，只是不再長期放在首頁。</p><div id="v81Ov">'+h+'</div>'; }

/* ---- 快速入口：直接到對應功能 ---- */
function v81Quick(k){
  if(k==="expense"){ setTab("sub",{sub:"expenses"}); setTimeout(()=>{ const f=document.getElementById("v80ExpForm"); if(f){ f.scrollIntoView({block:"start"}); const a=f.querySelector('input[name="amount"]')||f.querySelector("input"); if(a) a.focus({preventScroll:true}); } },0); return; }
  if(k==="fx"){ setTab("sub",{sub:"expenses"}); setTimeout(()=>{ const r=document.getElementById("v80Rates"); if(r){ r.scrollIntoView({block:"start"}); const x=document.getElementById("v80Fx"); if(x) x.focus({preventScroll:true}); } },0); return; }
  if(k==="photo"){ const c=document.getElementById("v81Cam"); if(c&&!v81CamOff()){ try{ c.value=""; c.click(); return; }catch(e){} } setTab("sub",{sub:"media"}); return; }
}

/* 拍照：直接開相機，照片存在這台裝置的「我的旅行照片」（IndexedDB），不上傳 */
function v81CamOff(){ return !window.indexedDB; }
function v81CamInput(){ return '<input id="v81Cam" type="file" accept="image/*" capture="environment" hidden aria-hidden="true" tabindex="-1">'; }
function v81CamSave(file){ if(!file) return; const msg=m=>{ mediaMsg=m; };
  if(!/^image\//.test(file.type||"image/")){ msg("只接受照片檔。"); setTab("sub",{sub:"media"}); return; }
  if(file.size>15*1024*1024){ msg("照片太大（超過 15 MB），請改用「匯入一張照片」。"); setTab("sub",{sub:"media"}); return; }
  const date=v80SelDate(), now=new Date(); const hm=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0");
  const inTrip=FLOW_DAYS.some(f=>f.date===todayIndia());
  msg("照片處理中…"); setTab("sub",{sub:"media"});
  mediaRead(file).then(mediaShrink).then(r=>mediaSave({id:"m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),title:"旅行照片 "+(inTrip?todayIndia().slice(5).replace("-","/")+" ":"")+hm,author:"均大／姿大",src:"",license:MEDIA_LICENSES[0],date:inTrip?todayIndia():"",site:"",note:"首頁「拍照」",data:r.data,w:r.w,h:r.h,created:now.toISOString()}))
   .then(()=>{ mediaMsg="已存入「我的旅行照片」（只在這台裝置）。"+(mediaMemOnly?"此瀏覽器無法長期保存圖片，重新整理後會消失。":""); if(currentTab==="sub"&&currentSub2==="media") render("sub",{sub:"media"}); })
   .catch(()=>{ mediaMsg="這張照片無法讀取，沒有存入。請改用「匯入一張照片」再試一次。"; if(currentTab==="sub"&&currentSub2==="media") render("sub",{sub:"media"}); }); }
document.addEventListener("change",function(ev){ const t=ev.target; if(t&&t.id==="v81Cam"){ const f=t.files&&t.files[0]; if(f) safe(()=>v81CamSave(f),"拍照"); } });

/* 首頁的「求助」工具在畫面上時，暫時隱藏右下角的 SOS 浮動鈕，避免重複又擋住工具 */
let v81SosObs=null;
function v81SosWatch(){ try{ if(v81SosObs){ v81SosObs.disconnect(); v81SosObs=null; } document.body.classList.remove("v81-sosvis");
  if(currentTab!=="home"||!window.IntersectionObserver) return; const t=document.querySelector('#v-home .v81h-tool[data-sub="emergency"]'); if(!t) return;
  v81SosObs=new IntersectionObserver(es=>{ es.forEach(e=>document.body.classList.toggle("v81-sosvis",e.isIntersecting&&currentTab==="home")); },{threshold:0.2}); v81SosObs.observe(t); }catch(e){} }

/* ---- 共用：返回上一頁、記住每頁的捲動位置、底部導航目前位置 ---- */
let v81Hist=[], v81Pos={}, v81Back=false, v81NavTap=false, v81From=null, v81InNav=false;
function v81Loc(){ if(typeof currentTab==="undefined") return null; const t=currentTab; if(t==="sub") return {key:"sub:"+currentSub2,tab:"sub",sub:currentSub2}; return {key:t,tab:t}; }
function v81LocName(l){ if(!l) return "更多"; if(l.tab==="home") return "首頁"; if(l.tab==="itin") return "探險"; if(l.tab==="more") return "更多"; if(l.tab==="map") return "地圖"; if(l.tab==="budget") return "記帳"; if(l.tab==="sub"){ if(l.sub==="learn") return "學習"; if(l.sub==="flow") return "流日能量"; const x=SUBS.find(y=>y[0]===l.sub); return x?x[1].replace(/（.*?）/g,""):"上一頁"; } return "上一頁"; }
function v81BackTarget(){ const cur=v81Loc(); if(v81InNav&&!v81Back&&v81From&&(!cur||v81From.key!==cur.key)) return v81From; for(let i=v81Hist.length-1;i>=0;i--){ if(!cur||v81Hist[i].key!==cur.key) return v81Hist[i]; } return null; }
backBar=function(){ const t=v81BackTarget(); return '<div class="row"><button class="ghost" data-sub-back="1">← 返回'+esc(v81LocName(t||{tab:"more"}))+'</button></div>'; };
function v81NavSync(){ document.querySelectorAll("nav.bottom button").forEach(b=>{ if(b.classList.contains("on")) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); }); }
(function(){ const fS=setTab; setTab=function(t,o){ const from=v81Loc(); if(from) v81Pos[from.key]=window.scrollY; v81From=from; v81InNav=true; let r;
    try{ r=fS(t,o); } finally { v81InNav=false; }
    const to=v81Loc();
    if(from&&to&&from.key!==to.key&&!v81Back){ v81Hist.push(from); if(v81Hist.length>40) v81Hist.shift(); }
    if(to&&(v81Back||v81NavTap)&&to.key!=="sub:flow"&&v81Pos[to.key]>0&&(!from||from.key!==to.key)){ const y=v81Pos[to.key]; setTimeout(()=>window.scrollTo(0,y),0); }
    v81NavSync(); v81SosWatch(); return r; }; })();
function v81GoBack(){ let tgt=null; const cur=v81Loc(); while(v81Hist.length){ const x=v81Hist.pop(); if(!cur||x.key!==cur.key){ tgt=x; break; } }
  v81Back=true; try{ if(tgt) setTab(tgt.tab,tgt.sub?{sub:tgt.sub}:undefined); else setTab("more"); } finally { v81Back=false; } }
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-sub-back]"); if(!b) return; ev.stopImmediatePropagation(); ev.preventDefault(); safe(()=>v81GoBack(),"返回"); },true);
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("nav.bottom button"); if(!b) return; v81NavTap=true; setTimeout(()=>{ v81NavTap=false; },0); },true);
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81quick]"); if(!b) return; ev.preventDefault(); safe(()=>v81Quick(b.dataset.v81quick),"快速入口"); });
document.addEventListener("change",function(ev){ const t=ev.target; if(t&&t.id==="v81Mode"){ STATE.homeModeV80=t.value; saveState(""); setTab("home"); } });
/* 完整旅程總覽中的按鈕若只更新了首頁，重新整理這一頁 */
document.addEventListener("click",function(ev){ if(currentTab!=="sub"||currentSub2!=="overview") return; const b=ev.target.closest&&ev.target.closest("#v81Ov button,#v81Ov input"); if(!b) return; setTimeout(()=>{ if(currentTab==="sub"&&currentSub2==="overview"){ const y=window.scrollY; const v=document.getElementById("v-sub"); if(v){ v.innerHTML=renderSub("overview"); window.scrollTo(0,y); } } },30); });

/* ---- 更多：依功能分類，不再是一長串清單 ---- */
SUBS.push(["overview","完整旅程總覽（原首頁）"]);
(function(){ const x=SUBS.find(s=>s[0]==="settings"); if(x) x[1]="設定與關於"; const c=SUBS.find(s=>s[0]==="contacts"); if(c) c[1]="聯絡簿（司機與導遊）"; const m=SUBS.find(s=>s[0]==="media"); if(m) m[1]="我的旅行照片"; })();
renderMore=function(){ const lab=k=>{ const x=SUBS.find(y=>y[0]===k); return x?x[1]:k; };
  const row=(k,label,extra)=>'<button class="more-row" '+(extra||'data-sub="'+k+'"')+'><span>'+esc(label||lab(k))+'</span><span class="more-arrow" aria-hidden="true">›</span></button>';
  const dark=document.body.classList.contains("dark"), big=document.body.classList.contains("big");
  const G=[["旅行管理","#165B45",[row("pcenter","行前準備中心"),row("booking","預訂資料"),row("documents","電子文件與票券"),row("contacts","聯絡簿"),row("overview","完整旅程總覽（原首頁）")]],
   ["生活工具","#B54708",[row("expenses","花費與記帳"),row("","匯率換算",'data-v81quick="fx"'),row("phrase","旅行翻譯"),row("weather","天氣"),row("emergency","緊急求助")]],
   ["智慧紀錄","#E7AB45",[row("","我的收藏",'data-v74go="fav"'),row("notes","學習筆記"),row("album","旅行相簿"),row("media","我的旅行照片"),row("journal","雙人日誌"),row("memorial","旅行生命紀念冊")]],
   ["系統設定","#6B5F52",['<button class="more-row" data-v81set="size"><span>字體大小</span><span class="v81-mv">'+(big?'大字':'標準')+'</span><span class="more-arrow" aria-hidden="true">›</span></button>','<button class="more-row" data-v81set="theme"><span>深色模式</span><span class="v81-mv">'+(dark?'開':'關')+'</span><span class="more-arrow" aria-hidden="true">›</span></button>',row("datasafety","資料備份與匯入"),row("settings","隱私、版本與關於")]]];
  const used=new Set(["pcenter","booking","documents","contacts","overview","expenses","phrase","weather","emergency","notes","album","media","journal","memorial","datasafety","settings","learn","flow"]);
  const other=SUBS.map(x=>x[0]).filter(k=>!used.has(k));
  return '<h2>更多</h2>'+G.map(([t,c,rows])=>'<section class="more-sec"><h3><i style="background:'+c+'"></i>'+t+'</h3>'+rows.join("")+'</section>').join("")
   +'<details class="more-sec"><summary>旅行資料與參考（'+other.length+'）</summary>'+other.map(k=>row(k)).join("")+'</details>'
   +'<p class="muted" style="font-size:12px;text-align:center">學習與流日能量在下方導覽列。</p>'; };
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81set]"); if(!b) return; const id=b.dataset.v81set==="theme"?"btnTheme":"btnSize"; const h=document.getElementById(id); if(h) h.click(); if(currentTab==="more"){ const v=document.getElementById("v-more"); if(v) v.innerHTML=renderMore(); } });

/* ---- 設定與關於：版本資訊、隱私說明集中在這裡 ---- */
(function(){ const fRS=renderSub; renderSub=function(key){
  if(key==="overview"){ currentSub2=key; return safe(()=>v81Overview(),"完整旅程總覽"); }
  let h=fRS(key);
  /* 每一個子頁都有「返回」（學習、流日能量是底部導航的主頁，不需要） */
  if(key!=="learn"&&key!=="flow"&&typeof h==="string"&&h.indexOf("data-sub-back")<0) h=backBar()+h;
  if(key==="media") h=h.replace('<h2>圖像與照片素材</h2>','<h2>我的旅行照片</h2>').replace(/<p>本版沒有內嵌真實照片：[^<]*?你可以匯入/,'<p>App 內建的景點照片來自 Wikimedia Commons（作者與授權見「圖片來源與授權」）。這裡放你們自己的照片：首頁「拍照」會直接開相機並存到這裡；也可以匯入');
  if(key==="settings"){ const about='<div class="card" id="v81About"><h3>關於與版本</h3><div class="v80-kv"><span>程式版本</span><b>'+esc(APP_VERSION)+'</b><span>資料儲存位置</span><b>固定，不因版本更新而改變</b></div><p class="muted" style="font-size:13px;line-height:1.7">'+esc(DATA.tripInfo.lastUpdated||"")+'</p>'
     +'<h3 style="margin-top:12px">隱私</h3><p style="font-size:14px;line-height:1.7">花費、日誌、待辦勾選、文件與醫療卡只存在這台裝置；開啟雲端保存時，文字資料另存一份到你自己 Claude 帳號的私人空間。頁面本身的內容（行程、星盤、學習資料）任何拿到分享連結的人都看得到。</p>'
     +'<div class="row"><button class="ghost" data-go="sub" data-sub="phcredits">圖片來源與授權</button><button class="ghost" data-go="sub" data-sub="datasafety">資料安全中心</button></div></div>';
    h=h.replace('<h2>設定與資料備份</h2>','<h2>設定與關於</h2>'+about); }
  return h; }; })();
