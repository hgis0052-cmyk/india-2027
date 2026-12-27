/* ===== V8.1 第三批｜神聖智慧圖書館、繼續閱讀、閱讀紀錄、收藏、上一篇／下一篇
   學習首頁：搜尋、繼續上次閱讀、今日重點學習、九大主題（照片與插畫卡）、十二大智慧學院、我的收藏、閱讀紀錄。
   文章與 24 館、十二學院共用同一份資料，不重複建立文章。 */
document.head.insertAdjacentHTML("beforeend",'<style>'
 +'.v81l-hero{padding:16px}.v81l-hero h2{margin:0;font-size:24px}.v81l-hero p{margin:4px 0 10px;font-size:13px;color:#6B5F52}'
 +'.v81l-q{display:flex;gap:8px}.v81l-q input{flex:1;min-width:0;min-height:48px;border-radius:14px;font-size:16px}.v81l-q button{flex:none;min-height:48px;border-radius:14px;padding:0 16px}'
 +'.v81l-cont{display:flex;align-items:center;gap:12px;padding:12px 14px}.v81l-cont .tx{flex:1;min-width:0}.v81l-cont .k{font-size:12px;color:#B54708;font-weight:700}.v81l-cont .t{font-size:16px;font-weight:600;line-height:1.4;margin:2px 0}.v81l-cont .m{font-size:12px;color:#6B5F52}.v81l-cont button{flex:none;min-height:44px;border-radius:14px}'
 +'.v81l-sec{display:flex;align-items:center;gap:10px;margin:18px 2px 10px}.v81l-sec h3{margin:0;font-size:18px}.v81l-sec span{flex:1;height:1px;background:#EFE4D2}.v81l-sec small{font-size:12px;color:#6B5F52}'
 +'.v81l-today{padding:12px 14px}.v81l-today .hd{display:flex;justify-content:space-between;gap:8px;align-items:baseline;flex-wrap:wrap}.v81l-today .hd b{font-size:16px}.v81l-today .hd span{font-size:12px;color:#6B5F52}'
 +'.v81l-tg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}@media(min-width:700px){.v81l-tg{grid-template-columns:repeat(3,minmax(0,1fr))}}'
 +'.v81l-tc{border:1px solid #EFE4D2;border-radius:14px;padding:8px 10px;background:#FFFDF8;min-width:0}.v81l-tc h4{margin:0 0 4px;font-size:13px;color:#165B45}.v81l-tc .kn-link{display:block;width:100%;text-align:left;margin:3px 0;min-height:36px;padding:4px 8px;font-size:13.5px;white-space:normal;line-height:1.35}.v81l-tc p{font-size:13px;line-height:1.55;margin:2px 0}.v81l-tc .none{color:#8A8378;font-size:12.5px}'
 +'.v81l-cats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}@media(max-width:380px){.v81l-cats{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:760px){.v81l-cats{grid-template-columns:repeat(5,minmax(0,1fr))}}'
 +'.v81l-cat{display:flex;flex-direction:column;padding:0;border-radius:16px;overflow:hidden;border:1px solid #EFE4D2;background:#fff;text-align:left;color:#262626;box-shadow:none;min-height:0}.v81l-cat .im{aspect-ratio:1/1;overflow:hidden;background:#F3E2C4}.v81l-cat .im img,.v81l-cat .im svg{display:block;width:100%;height:100%;object-fit:cover}.v81l-cat b{padding:8px 10px 0;font-size:14.5px;line-height:1.3}.v81l-cat small{padding:2px 10px 10px;font-size:11.5px;color:#6B5F52;line-height:1.35}'
 +'.v81l-fold{margin:0 0 10px}.v81l-fold>summary{min-height:48px;display:flex;align-items:center;font-weight:600;cursor:pointer}'
 +'.v81r-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}.v81r-bar button{min-height:40px;border-radius:20px;padding:4px 14px;font-size:14px}.v81r-bar .fav{margin-left:auto;color:#B54708}'
 +'.v81r-pn{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0 6px}.v81r-pn button{min-height:56px;border-radius:14px;text-align:left;font-size:14px;line-height:1.35;padding:8px 12px;white-space:normal}.v81r-pn button.nx{text-align:right;grid-column:2}.v81r-pn small{display:block;font-size:11.5px;color:#6B5F52}'
 +'.v81r-list .it{display:flex;align-items:center;gap:10px;min-height:56px;border-top:1px solid #EFE4D2;padding:6px 0}.v81r-list .it:first-child{border-top:0}.v81r-list .it .tx{flex:1;min-width:0}.v81r-list .it b{display:block;font-size:15px;line-height:1.4}.v81r-list .it small{font-size:12px;color:#6B5F52}.v81r-list .it button{flex:none;min-height:40px;border-radius:20px}'
 +'body.dark .v81l-tc{background:var(--card);border-color:var(--line)}body.dark .v81l-cat{background:var(--card);border-color:var(--line);color:var(--text)}body.dark .v81l-sec span{background:var(--line)}body.dark .v81l-hero p,body.dark .v81l-cont .m,body.dark .v81l-cat small,body.dark .v81l-today .hd span,body.dark .v81l-sec small,body.dark .v81r-pn small,body.dark .v81r-list .it small{color:#BFB2A0}body.dark .v81r-list .it{border-color:var(--line)}'
 +'</style>');

/* ---------- 閱讀位置與紀錄 ---------- */
function v81R(){ const r=STATE.readV81=(STATE.readV81&&typeof STATE.readV81==="object")?STATE.readV81:{}; if(!Array.isArray(r.recent)) r.recent=[]; if(!r.pos||typeof r.pos!=="object") r.pos={}; if(!r.fav||typeof r.fav!=="object") r.fav={}; return r; }
/* 目前所在的閱讀位置（只用全域狀態判斷，不讀畫面） */
function v81RKey(){ if(typeof currentTab==="undefined"||currentTab!=="sub") return null; const s=currentSub2;
  if(s==="learn"){ if(hallOpen) return "hall:"+hallOpen; if(v74View&&!/^(v81:|idx:|b5:search$|today$)/.test(v74View)) return "v74:"+v74View; return null; }
  if(s==="flow"){ if(flowTab==="soul"&&soulSys&&soulArt!=null) return "soul:"+soulSys+":"+soulArt; if(flowTab==="scripture"&&soulScr) return "scr:"+soulScr; return null; }
  if(s==="astro"&&typeof v81BookKey==="function") return v81BookKey();
  return null; }
function v81RTitle(){ const v=document.getElementById("v-sub"); if(!v) return ""; const h=v.querySelector("h2:not(.v81-skip)")||v.querySelector("h3"); return h?h.textContent.replace(/\s+/g," ").trim().slice(0,60):""; }
function v81RKind(k){ const p=String(k).split(":")[0]; return {v74:"學習",hall:"文明學習館",soul:"靈魂覺醒之書",scr:"經典導讀",book:"靈魂使用說明書"}[p]||"閱讀"; }
let v81RLast=null;
function v81RTrack(){ const k=v81RKey(); if(!k){ v81RLast=null; return; } if(v81RLast&&v81RLast.k===k) return;
  const t=v81RTitle()||k; const r=v81R(); r.recent=r.recent.filter(x=>x&&x.k!==k); r.recent.unshift({k,t,at:new Date().toISOString()}); if(r.recent.length>40) r.recent.length=40;
  v81RLast={k,t}; if(r.fav[k]&&r.fav[k].t!==t) r.fav[k].t=t; saveState(""); }
window.addEventListener("scroll",function(){ if(!v81RLast) return; const k=v81RKey(); if(k!==v81RLast.k) return; v81R().pos[k]=Math.round(window.scrollY); },{passive:true});
document.addEventListener("visibilitychange",function(){ if(document.visibilityState==="hidden"&&v81RLast) saveState(""); });
(function(){ const fR=render; render=function(tab,opts){ const r=fR(tab,opts); if(tab==="sub") setTimeout(v81RTrack,0); return r; }; })();
/* 打開某個閱讀位置，並回到上次讀到的地方 */
function v81ROpen(k){ const [p,...rest]=String(k).split(":"); const a=rest.join(":"); const y=v81R().pos[k]||0;
  if(p==="v74"){ v74Stack=[]; v74View=a; hallOpen=null; setTab("sub",{sub:"learn"}); }
  else if(p==="hall"){ v74View=null; v74Stack=[]; hallOpen=a; setTab("sub",{sub:"learn"}); }
  else if(p==="soul"){ const [s,ar]=a.split(":"); flowTab="soul"; soulSys=s; soulArt=isNaN(Number(ar))?ar:Number(ar); setTab("sub",{sub:"flow"}); }
  else if(p==="scr"){ flowTab="scripture"; soulScr=a; setTab("sub",{sub:"flow"}); }
  else if(p==="book"&&typeof v81BookOpen==="function"){ v81BookOpen(a); }
  else return;
  setTimeout(()=>window.scrollTo(0,y),30); }
function v81Ago(iso){ const m=Math.round((Date.now()-Date.parse(iso))/60000); if(!(m>=0)) return ""; if(m<1) return "剛剛"; if(m<60) return m+" 分鐘前"; const h=Math.round(m/60); if(h<24) return h+" 小時前"; const d=Math.round(h/24); return d+" 天前"; }

/* ---------- 文章工具列：返回、學習首頁、收藏；文末上一篇／下一篇 ---------- */
let v81Ctx=null;
v74Back=function(){ const k=v74View?"v74:"+v74View:null; const on=k&&v81R().fav[k];
  return '<div class="v81r-bar" role="toolbar" aria-label="閱讀工具"><button data-v74back="1">‹ 返回</button><button class="ghost" data-v74home="1">學習首頁</button>'
   +(k?'<button class="ghost fav" data-v81fav="'+esc(k)+'" aria-pressed="'+!!on+'">'+(on?'★ 已收藏此篇':'☆ 收藏此篇')+'</button>':'')+'</div>'; };
function v81PN(){ if(!v74View||!v81Ctx) return ""; const L=v81Ctx.list; const i=L.findIndex(x=>x.v===v74View); if(i<0) return "";
  const p=L[i-1], n=L[i+1]; if(!p&&!n) return "";
  return '<nav class="v81r-pn" aria-label="上一篇與下一篇">'+(p?'<button data-v81pn="'+esc(p.v)+'"><small>‹ 上一篇</small>'+esc(p.t)+'</button>':'<span></span>')+(n?'<button class="nx" data-v81pn="'+esc(n.v)+'"><small>下一篇 ›</small>'+esc(n.t)+'</button>':'')+'</nav><p class="muted" style="font-size:12px;text-align:center;margin:0 0 8px">'+esc(v81Ctx.label||"")+'・第 '+(i+1)+' / '+L.length+' 篇</p>'; }
/* 從清單點進文章時，記下同一組清單，作為上一篇／下一篇 */
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v74go],[data-v74ent]"); if(!b||b.closest(".v81r-pn")) return; if(b.closest(".v81l-cats,.v81r-bar")){ v81Ctx=null; return; } const g=b.dataset.v74go;
  if(g&&(g==="fav"||g.indexOf("nav:")===0||g==="b5:search"||g.indexOf("v81:")===0)) return;
  const box=b.closest(".card,section,.v74-acs,.v74-entries,.row")||b.parentElement; if(!box) return;
  const L=[]; box.querySelectorAll("[data-v74go],[data-v74ent]").forEach(x=>{ const gv=x.dataset.v74go, ev2=x.dataset.v74ent; const v=gv?gv:("ent:"+ev2); if(!v||v==="fav"||v.indexOf("nav:")===0||v==="b5:search"||v.indexOf("v81:")===0) return; if(L.some(y=>y.v===v)) return; L.push({v,t:x.textContent.replace(/\s+/g," ").trim().replace(/›$/,"").trim().slice(0,40)}); });
  if(L.length>1){ const h=box.querySelector("h2,h3"); v81Ctx={list:L,label:h?h.textContent.replace(/\s+/g," ").trim().slice(0,30):""}; } },true);
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81pn]"); if(!b) return; ev.preventDefault(); safe(()=>{ v74View=b.dataset.v81pn; hallOpen=null; render("sub",{sub:"learn"}); window.scrollTo(0,0); },"上一篇／下一篇"); });
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81fav]"); if(!b) return; ev.preventDefault();
  safe(()=>{ const k=b.dataset.v81fav, F=v81R().fav; const had=!!F[k]; if(had) delete F[k]; else F[k]={t:(b.dataset.v81favT||v81RTitle()||k),at:new Date().toISOString()};
    if(saveState(had?"已取消收藏":"已收藏")===false){ if(had) F[k]={t:k,at:new Date().toISOString()}; else delete F[k]; return; }
    document.querySelectorAll('[data-v81fav="'+k.replace(/"/g,'\\"')+'"]').forEach(x=>{ x.setAttribute("aria-pressed",String(!had)); const t=x.textContent; x.textContent=t.length<=2?(had?"☆":"★"):(had?t.replace("★ 已收藏","☆ 收藏"):t.replace("☆ 收藏","★ 已收藏")); }); },"收藏"); });

/* ---------- 今日重點學習：以首頁／探險選的日期為準，先看當天景點的知識，流日延伸放後面 ---------- */
function v81TodayData(){ const date=v80SelDate(); const d=DATA.itinerary.find(x=>x.date===date)||null; const fi=FLOW_DAYS.findIndex(f=>f.date===date);
  const E=kdbBuild(); const places=(d&&d.places||[]).filter(k=>E["pla:"+k]);
  const G={dei:[],myth:[],tl:[],phil:[],art:[]}; const seen=new Set();
  const cnt={}; places.forEach(k=>[...E["pla:"+k].links].forEach(id=>{ cnt[id]=(cnt[id]||0)+1; const e=E[id]; if(!e||seen.has(id)) return; const t=e.type; const g=t==="dei"?"dei":t==="myth"?"myth":t==="tl"?"tl":(t==="scr"||t==="trad"||t==="rel"||t==="phil")?"phil":(t==="art"||t==="imp")?"art":null; if(!g) return; seen.add(id); G[g].push(id); }));
  /* 當天越多景點連到的條目越前面（同分維持原順序），避免新增內容把當地主神擠出前三名 */
  Object.keys(G).forEach(g=>{ const o=G[g].map((id,i)=>[id,i]); o.sort((x,y)=>(cnt[y[0]]-cnt[x[0]])||(x[1]-y[1])); G[g]=o.map(x=>x[0]); });
  const ask=[]; places.forEach(k=>{ const s=(typeof v81xSite==="function")?v81xSite(k,""):null; const g=(typeof TEMPLE_GUIDES!=="undefined")?TEMPLE_GUIDES[k]:null; String((s&&s.ask)||(g&&g.ask)||"").split(/(?<=[？?])\s*[,，；;]?\s*/).map(x=>x.trim()).filter(Boolean).forEach(q=>{ if(ask.length<6&&!ask.includes(q)) ask.push(q); }); });
  return {date,d,fi,places,G,ask}; }
function v81TodayCard(){ const T=v81TodayData(), E=kdbBuild(); const d=T.d; const btn=id=>'<button class="ghost kn-link" data-v74ent="'+esc(id)+'">'+esc(E[id].zh)+(E[id].type==="tl"&&E[id].o?'（'+esc(E[id].o)+'）':'')+'</button>';
  const tile=(h,ids)=>ids.length?'<div class="v81l-tc"><h4>'+h+'</h4>'+ids.slice(0,3).map(btn).join("")+'</div>':'';
  const any=T.G.dei.length+T.G.myth.length+T.G.tl.length+T.G.phil.length+T.G.art.length+T.ask.length;
  const fd=FLOW_DAYS[T.fi];
  return '<section class="card v81l-today" aria-label="今日重點學習"><div class="hd"><b>'+esc(T.date.slice(5).replace("-","/"))+' '+esc(d?d.city:(fd&&fd.goa_candidate?"果阿":""))+'</b><span>依首頁與探險頁選的日期</span></div>'
   +(T.places.length&&any?'<div class="v81l-tg">'+tile("今日神祇",T.G.dei)+tile("今日神話",T.G.myth)+tile("今日歷史",T.G.tl)+tile("今日宗教哲學",T.G.phil)+tile("今日文物與法器",T.G.art)
     +(T.ask.length?'<div class="v81l-tc"><h4>今日導遊提問</h4>'+T.ask.slice(0,2).map(q=>'<p>・'+esc(q)+'</p>').join("")+'</div>':'')+'</div>'
    :T.places.length?'<div class="row" style="margin-top:8px">'+T.places.map(k=>'<button class="ghost kn-link" data-v74ent="pla:'+esc(k)+'">'+esc(DATA.attractions[k].zh)+'</button>').join("")+'</div>'
    :'<p style="font-size:14px;line-height:1.7;margin:8px 0 0">'+(fd&&fd.goa_candidate?'果阿度假日，沒有景點課程。可以從流日能量與靈魂使用說明書開始。':'這一天沒有安排景點。')+'</p>')
   +'<div class="row" style="margin-top:10px"><button class="primary" data-v74go="today">完整今日學習</button>'+(fd?'<button class="ghost" data-v80go="flow:today">今日流日延伸</button>':'')+'</div></section>'; }
v74Today=function(){ const T=v81TodayData(), E=kdbBuild(); const d=T.d, fd=FLOW_DAYS[T.fi];
  const grp=(h,ids)=>ids.length?'<h4>'+h+'</h4><div class="row">'+ids.map(id=>'<button class="ghost kn-link" data-v74ent="'+esc(id)+'">'+esc(E[id].zh)+'</button>').join("")+'</div>':'';
  const ext=fd?(KN_LINKS["deep:"+fd.date+":jun"]||[]).concat(KN_LINKS["deep:"+fd.date+":zi"]||[]).filter((x,i,a)=>a.indexOf(x)===i).slice(0,12):[];
  return v74Back()+'<div class="card"><h2 style="margin:0">今日重點學習</h2><p class="muted">'+esc(T.date.slice(5).replace("-","/"))+(d?'・'+esc(d.city)+'・'+esc(d.theme||""):'')+'。依首頁與探險頁選的日期（全站同步），先整理當天實際景點的知識，流日相關知識放在最後作為延伸。</p>'
   +(T.places.length?'<h4>今日景點</h4><div class="row">'+T.places.map(k=>'<button class="ghost kn-link" data-v74ent="pla:'+esc(k)+'">'+esc(DATA.attractions[k].zh)+'</button>').join("")+'</div>'
     +grp("今日神祇",T.G.dei)+grp("今日神話",T.G.myth)+grp("今日歷史",T.G.tl)+grp("今日宗教哲學與經典",T.G.phil)+grp("今日文物與法器",T.G.art)
     +(T.ask.length?'<h4>今日導遊提問</h4><ol>'+T.ask.map(q=>'<li>'+esc(q)+'</li>').join("")+'</ol>':''):'<p>這一天沒有安排景點。</p>')+'</div>'
   +(d&&typeof dailyCourseHtml==="function"?dailyCourseHtml(d):'')
   +(ext.length?'<details class="card v81l-fold"><summary>延伸：今天流日文章裡的 '+ext.length+' 個知識點</summary>'+knWhoBar()+ext.map(c=>knConceptHtml(c)).join("")+'</details>':''); };

/* ---------- 收藏與閱讀紀錄頁 ---------- */
let v81RUndo=null;
function v81FavPage(){ const F=v81R().fav; const ks=Object.keys(F).sort((a,b)=>String(F[b].at).localeCompare(String(F[a].at)));
  return v74Back()+'<div class="card"><h2 style="margin:0 0 4px">我的收藏</h2><p class="muted" style="font-size:13px">在文章或靈魂使用說明書按「☆ 收藏」就會出現在這裡。</p><div class="v81r-list">'
   +(ks.length?ks.map(k=>'<div class="it"><span class="tx"><b>'+esc(F[k].t||k)+'</b><small>'+esc(v81RKind(k))+'</small></span><button class="ghost" data-v81read="'+esc(k)+'">閱讀</button><button class="ghost" data-v81fav="'+esc(k)+'" aria-pressed="true" aria-label="取消收藏">★</button></div>').join(""):'<p class="muted">還沒有收藏的文章。</p>')
   +'</div><div class="row" style="margin-top:10px"><button class="ghost" data-v74go="fav">知識點收藏（共用知識庫）</button></div></div>'; }
function v81RecentPage(){ const L=v81R().recent;
  return v74Back()+'<div class="card"><h2 style="margin:0 0 4px">閱讀紀錄</h2><p class="muted" style="font-size:13px">最近讀過的 '+L.length+' 篇（只存在這台裝置）。按「繼續」會回到上次讀到的位置。</p>'
   +(v81RUndo?'<div class="row"><button class="primary" data-v81rundo="1">復原剛才清除的紀錄</button></div>':'')
   +'<div class="v81r-list">'+(L.length?L.map(x=>'<div class="it"><span class="tx"><b>'+esc(x.t||x.k)+'</b><small>'+esc(v81RKind(x.k))+'・'+esc(v81Ago(x.at))+'</small></span><button class="ghost" data-v81read="'+esc(x.k)+'">繼續</button></div>').join(""):'<p class="muted">還沒有閱讀紀錄。</p>')+'</div>'
   +(L.length?'<div class="row" style="margin-top:10px"><button class="ghost" data-v81rclear="1">清除閱讀紀錄</button></div>':'')+'</div>'; }
(function(){ const fV=v74Render; v74Render=function(){ const v=v74View||""; if(v==="v81:fav") return v81FavPage(); if(v==="v81:recent") return v81RecentPage(); const r=fV(); return r?r+v81PN():r; }; })();
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81read],[data-v81rclear],[data-v81rundo]"); if(!b) return; ev.preventDefault();
  safe(()=>{ if(b.dataset.v81read){ v81ROpen(b.dataset.v81read); return; }
    const r=v81R(); if(b.dataset.v81rclear){ v81RUndo=r.recent.slice(); r.recent=[]; saveState("已清除閱讀紀錄"); }
    else if(b.dataset.v81rundo){ if(v81RUndo) r.recent=v81RUndo.concat(r.recent.filter(x=>!v81RUndo.some(y=>y.k===x.k))).slice(0,40); v81RUndo=null; saveState("已復原"); }
    render("sub",{sub:"learn"}); },"閱讀紀錄"); });

/* ---------- 學習首頁 ---------- */
const V81L_CATS=[["宗教沿革","25 個歷史階段","timeline",{ph:["hall","h01"]}],["神祇圖鑑","濕婆、女神、毗濕奴…","idx:dei",{ph:["deity","shiva"]}],["神話故事","攪乳海、恆河降世…","idx:myth",{ph:["myth","ganga"]}],
 ["佛陀智慧","佛陀與佛教文明","academy:ac06",{ph:["attr","mahabodhi"]}],["經典哲學","15 部經典導讀","nav:scr:all",{il:"origin"}],["神聖幾何","密續、曼荼羅、手印","academy:ac08",{il:"shriyantra"}],
 ["藝術文物","文物與法器圖鑑","b5:art",{ph:["hall","h11"]}],["世界神秘學","跨文化比較研究","academy:ac12",{il:"ouroboros"}],["芳香智慧","神聖植物與香氣","academy:ac11",{il:"plants"}]];
function v81LPh(o){ if(o.ph&&typeof V85_MAP!=="undefined"){ const m=V85_MAP[o.ph[0]]; const v=m&&!Array.isArray(m)?m[o.ph[1]]:null; const f=typeof v==="string"?v:(v&&v.f); if(f&&typeof v85Img==="function") return v85Img(f,""); }
  return typeof illusSvg==="function"?illusSvg(o.il||"origin"):""; }
function v81LearnHome(legacyHalls){ const r=v81R(); const last=r.recent[0];
  const t=document.createElement("template"); t.innerHTML=v74Home(); const R=t.content;
  const acs=R.querySelector(".v74-acs"); const entries=R.querySelector(".v74-entries");
  const used=new Set(V81L_CATS.map(c=>c[2]).concat(["today","fav"]));
  const moreRows=entries?[...entries.querySelectorAll("[data-v74go]")].filter(b=>!used.has(b.dataset.v74go)).map(b=>b.outerHTML).join(""):"";
  const sec=R.querySelector(".v74-home"); const extra=[]; if(sec){ [...sec.children].forEach(x=>{ if(x===acs||x===entries||x.tagName==="H2"||(x.tagName==="P"&&!x.querySelector("button"))) return; if(x.querySelector&&x.querySelector("button")) extra.push(x.outerHTML); }); }
  return '<section class="card v81l-hero"><h2>神聖智慧圖書館</h2><p>宗教、神祇、神話、經典、藝術與世界智慧；十二學院與 24 館共用同一份資料。</p>'
   +'<form class="v81l-q" id="v81lSearch" role="search"><input id="v81lQ" type="search" placeholder="搜尋神祇、神話、經典、景點、植物…" aria-label="全站知識搜尋" autocomplete="off"><button class="primary" type="submit">搜尋</button></form></section>'
   +(last?'<div class="card v81l-cont"><span class="tx"><span class="k">繼續上次閱讀</span><div class="t">'+esc(last.t||last.k)+'</div><span class="m">'+esc(v81RKind(last.k))+'・'+esc(v81Ago(last.at))+'</span></span><button class="primary" data-v81read="'+esc(last.k)+'">繼續閱讀</button></div>':'')
   +'<div class="v81l-sec"><h3>今日重點學習</h3><span></span></div>'+v81TodayCard()
   +'<div class="v81l-sec"><h3>主題</h3><span></span></div><nav class="v81l-cats" aria-label="學習主題">'+V81L_CATS.map(([n,s,go,o])=>'<button class="v81l-cat" data-v74go="'+esc(go)+'"><span class="im">'+v81LPh(o)+'</span><b>'+esc(n)+'</b><small>'+esc(s)+'</small></button>').join("")+'</nav>'
   +'<div class="v81l-sec"><h3>十二大智慧學院</h3><span></span></div>'+(acs?acs.outerHTML:'')
   +'<div class="v81l-sec"><h3>我的閱讀</h3><span></span></div><section class="card" style="padding:4px 14px">'
   +'<button class="more-row" data-v74go="v81:fav"><span>我的收藏（'+Object.keys(r.fav).length+'）</span><span class="more-arrow" aria-hidden="true">›</span></button>'
   +'<button class="more-row" data-v74go="v81:recent"><span>閱讀紀錄（'+r.recent.length+'）</span><span class="more-arrow" aria-hidden="true">›</span></button>'
   +'<button class="more-row" data-v74go="fav"><span>知識點收藏</span><span class="more-arrow" aria-hidden="true">›</span></button>'
   +'<button class="more-row" data-v80go="astro:bp_jun"><span>靈魂使用說明書</span><span class="more-arrow" aria-hidden="true">›</span></button></section>'
   +'<details class="card v81l-fold"><summary>文明學習館（24 館・佛陀 13 課）</summary>'+legacyHalls+'</details>'
   +'<details class="card v81l-fold"><summary>更多索引與專題</summary><div>'+moreRows+'</div>'+extra.join("")+'<button class="more-row" data-knlib="1"><span>共用知識庫（'+Object.keys(KN).length+' 個知識點）</span><span class="more-arrow" aria-hidden="true">›</span></button></details>'; }
(function(){ const fL=subLearn; subLearn=function(){
  if(v74View&&!hallOpen){ return fL(); }
  if(hallOpen){ const h=DATA.halls.find(x=>x.id===hallOpen); if(!h){ hallOpen=null; return subLearn(); } const i=DATA.halls.indexOf(h), p=DATA.halls[i-1], n=DATA.halls[i+1]; const k="hall:"+h.id, on=v81R().fav[k];
    return '<div class="v81r-bar" role="toolbar" aria-label="閱讀工具"><button data-v81hall="close">‹ 返回學習首頁</button><button class="ghost fav" data-v81fav="'+k+'" aria-pressed="'+!!on+'">'+(on?'★ 已收藏':'☆ 收藏')+'</button></div>'+hallDetail(h)
     +'<nav class="v81r-pn" aria-label="上一館與下一館">'+(p?'<button data-hall="'+p.id+'"><small>‹ 上一館</small>第 '+p.no+' 館・'+esc(p.zh)+'</button>':'<span></span>')+(n?'<button class="nx" data-hall="'+n.id+'"><small>下一館 ›</small>第 '+n.no+' 館・'+esc(n.zh)+'</button>':'')+'</nav>'; }
  /* 首頁：原本的 24 館清單放在摺疊區（同一份資料） */
  const saveV=v74View; let legacy=""; try{ const t=document.createElement("template"); t.innerHTML=fL(); const c=[...t.content.querySelectorAll(".card")].find(x=>/文明學習館（24 館）/.test(x.textContent)); if(c){ const h=c.querySelector("h2"); if(h) h.remove(); legacy=c.innerHTML; } }catch(e){} v74View=saveV;
  return v81LearnHome(legacy); }; })();
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest('[data-v81hall="close"]'); if(!b) return; ev.preventDefault(); safe(()=>{ hallOpen=null; render("sub",{sub:"learn"}); window.scrollTo(0,v74Pos.home||0); },"學習"); });
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-hall]"); if(!b||currentTab!=="sub"||currentSub2!=="learn") return; if(!hallOpen) v74Pos.home=window.scrollY; setTimeout(()=>window.scrollTo(0,0),0); },true);
document.addEventListener("submit",function(ev){ const f=ev.target; if(!f||f.id!=="v81lSearch") return; ev.preventDefault(); const q=(document.getElementById("v81lQ")||{}).value||""; v85Q=q.trim(); v74Open("b5:search"); setTimeout(()=>{ const i=document.getElementById("v85SearchIn"); if(i){ i.value=v85Q; i.dispatchEvent(new Event("input",{bubbles:true})); } },0); });
