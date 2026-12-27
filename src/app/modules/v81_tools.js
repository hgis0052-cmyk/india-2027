/* ===== V8.1 第四批｜日期同步、旅行快捷工具、返回與儲存
   - 旅行快捷工具：右下角一顆可收合的按鈕，取代原本只有 SOS 的浮動鈕；往下捲動時自動收起，不擋底部導航與文章。
   - 全站日期：首頁、探險、學習、流日、記帳、日誌共用同一個日期；預覽別天時清楚標示，並可一鍵回到今天。
   - 人物：均大／姿大／共同在學習、靈魂之書、流日與日誌一致；只是切換顯示，不是登入，個人與共同資料分開保存。
   - 圖片全螢幕、最近瀏覽、離線狀態、備份提醒。 */
document.head.insertAdjacentHTML("beforeend",'<style>'
 +'body{padding-bottom:calc(140px + env(safe-area-inset-bottom))}'
 +'#v80SosFab{display:none!important}'
 +'#v81Fab{position:fixed;right:14px;bottom:calc(78px + env(safe-area-inset-bottom));z-index:45;width:56px;height:56px;min-height:56px;padding:0;border-radius:28px;border:0;background:#165B45;color:#fff;box-shadow:0 4px 14px rgba(22,91,69,.32);display:flex;align-items:center;justify-content:center;transition:transform .2s,opacity .2s}'
 +'#v81Fab svg{width:26px;height:26px}#v81Fab.hide{transform:translateY(140%);opacity:0;pointer-events:none}#v81Fab .dot{position:absolute;top:6px;right:6px;width:10px;height:10px;border-radius:5px;background:#E7AB45;border:2px solid #165B45}'
 +'@media print{#v81Fab,#v81Sheet,#v81DateBar,#v81Off{display:none!important}}'
 +'#v81Sheet{position:fixed;inset:0;z-index:60;display:none}#v81Sheet.on{display:block}#v81Sheet .bk{position:absolute;inset:0;background:rgba(38,38,38,.42)}'
 +'#v81Sheet .pn{position:absolute;left:0;right:0;bottom:0;max-height:86vh;overflow:auto;background:#FFF8EF;border-radius:22px 22px 0 0;padding:10px 14px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -8px 24px rgba(0,0,0,.18)}@media(min-width:760px){#v81Sheet .pn{left:50%;right:auto;width:560px;transform:translateX(-50%)}}'
 +'#v81Sheet .gr{width:40px;height:5px;border-radius:3px;background:#D9CDBB;margin:0 auto 8px}#v81Sheet .hd{display:flex;align-items:center;gap:8px}#v81Sheet .hd h2{margin:0;font-size:18px;flex:1}#v81Sheet .hd small{display:block;font-size:12.5px;color:#6B5F52;font-weight:400}#v81Sheet .x{flex:none;width:44px;height:44px;min-height:44px;padding:0;border-radius:22px;font-size:20px}'
 +'.v81t-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0 4px}'
 +'.v81t-b{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:84px;padding:8px 4px;border-radius:16px;border:1px solid #EFE4D2;background:#fff;color:#262626;text-decoration:none;font-size:14px;font-weight:600;text-align:center;line-height:1.25;box-shadow:none}'
 +'.v81t-b svg{width:26px;height:26px;color:#165B45}.v81t-b small{font-size:11px;font-weight:400;color:#6B5F52;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.v81t-b.sos{background:#B3261E;border-color:#B3261E;color:#fff}.v81t-b.sos svg,.v81t-b.sos small{color:#fff}.v81t-b[aria-expanded="true"]{border-color:#B54708;box-shadow:0 0 0 2px rgba(181,71,8,.2)}'
 +'.v81t-p{background:#fff;border:1px solid #EFE4D2;border-radius:16px;padding:10px 12px;margin:8px 0}.v81t-p h3{margin:0 0 6px;font-size:15px}.v81t-p p{font-size:14px;line-height:1.6;margin:4px 0}.v81t-p textarea{width:100%;min-height:96px;font-size:16px}.v81t-p .row{margin-top:8px}'
 +'#v81DateBar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px;padding:8px 12px;border-radius:14px;background:rgba(231,171,69,.16);border:1px solid rgba(231,171,69,.45);font-size:13.5px;line-height:1.45}#v81DateBar b{color:#8A3A0B}#v81DateBar .sp{flex:1;min-width:140px}#v81DateBar button{min-height:40px;border-radius:20px;padding:4px 14px;font-size:13.5px}'
 +'#v81Off{position:fixed;left:50%;transform:translateX(-50%);top:calc(70px + env(safe-area-inset-top));z-index:44;background:#262626;color:#fff;border-radius:20px;padding:6px 14px;font-size:13px;display:none;max-width:92vw;text-align:center}body.v81-offline #v81Off{display:block}'
 +'#v81Lb{position:fixed;inset:0;z-index:70;background:rgba(10,10,10,.94);display:none;flex-direction:column}#v81Lb.on{display:flex}#v81Lb .im{flex:1;display:flex;align-items:center;justify-content:center;padding:12px;min-height:0}#v81Lb img{max-width:100%;max-height:100%;object-fit:contain}#v81Lb .cap{color:#eee;font-size:12.5px;line-height:1.5;padding:8px 16px calc(14px + env(safe-area-inset-bottom));max-height:30vh;overflow:auto}#v81Lb .cap a{color:#F3D6A4}#v81Lb .x{position:absolute;top:calc(10px + env(safe-area-inset-top));right:12px;width:48px;height:48px;min-height:48px;border-radius:24px;background:rgba(255,255,255,.16);color:#fff;border:0;font-size:22px}'
 +'figure.v85-fig img,.v81x-ph img,.v81x-dt figure img{cursor:zoom-in}'
 +'.v81-recent{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}.v81-recent::-webkit-scrollbar{display:none}.v81-recent button{flex:none;min-height:40px;border-radius:20px;padding:4px 12px;font-size:13.5px;white-space:nowrap}'
 +'.v81x-tz{display:block;font-size:10.5px;color:#B54708;line-height:1.3;margin-top:2px}'
 +'body.dark #v81Sheet .pn{background:var(--bg,#16231f)}body.dark .v81t-b,body.dark .v81t-p{background:var(--card);border-color:var(--line);color:var(--text)}body.dark .v81t-b small,body.dark #v81Sheet .hd small{color:#BFB2A0}body.dark .v81t-b svg{color:var(--amber)}body.dark .v81t-b.sos{background:#A3271F;border-color:#A3271F;color:#fff}body.dark .v81t-b.sos svg,body.dark .v81t-b.sos small{color:#fff}body.dark #v81DateBar{background:rgba(231,171,69,.12)}body.dark #v81DateBar b{color:#F3C98B}'
 +'</style>');

/* ---------- 全站日期：預覽日期與實際今天 ---------- */
function v81Today(){ return todayIndia(); }
function v81InTrip(d){ return d>="2027-02-23"&&d<="2027-03-16"; }
function v81Preview(){ const t=v81Today(), s=v80SelDate(); return s!==t; }
function v81DayLabel(date){ const o=v80DayOf(date); return (+date.slice(5,7))+"/"+(+date.slice(8,10))+(o.i>-1?"（Day "+String(o.i+1).padStart(2,"0")+"）":""); }
function v81DateBarHtml(k){ const t=v81Today(), s=k==="sub:expenses"?v80ExpDate():v80SelDate(); if(s===t) return ""; if((k==="home"||k==="sub:expenses")&&!viewDate) return "";
  const inTrip=v81InTrip(t);
  return '<div id="v81DateBar" role="status"><span class="sp"><b>'+(inTrip?'預覽日期 ':(t<"2027-02-23"?'出發前預覽 ':'旅程回顧 '))+esc(v81DayLabel(s))+'</b>　<span style="white-space:nowrap">實際今天是 '+(+t.slice(5,7))+'/'+(+t.slice(8,10))+'</span>'+(inTrip?'':'<span style="white-space:nowrap">（不在旅程期間）</span>')+'</span>'
   +(inTrip?'<button class="primary" data-v81today="1">回到今天</button>':(viewDate?'<button class="ghost" data-v81today="1">'+(t<"2027-02-23"?'回到第一天':'回到最後一天')+'</button>':''))+'</div>'; }
const V81_DATED={home:1,itin:1,"sub:flow":1,"sub:expenses":1,"sub:journal":1,"sub:learn":1};
function v81DateBarSync(){ try{ const old=document.getElementById("v81DateBar"); if(old) old.remove(); const k=currentTab==="sub"?"sub:"+currentSub2:currentTab; if(!V81_DATED[k]) return;
  if(k==="sub:learn"&&(hallOpen||(v74View&&v74View!=="today"))) return; if(k==="sub:flow"&&flowTab!=="today") return;
  const h=v81DateBarHtml(k); if(!h) return; const v=document.querySelector(".view.active"); if(!v) return; v.insertAdjacentHTML("afterbegin",h); }catch(e){} }
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81today]"); if(!b) return; ev.preventDefault();
  safe(()=>{ const t=v81Today(); if(v81InTrip(t)){ v80SetDate(t); viewDate=null; } else { viewDate=null; v80SetDate(v80SelDate()); viewDate=null; } if(typeof v81xOpen!=="undefined") v81xOpen.clear(); const y=window.scrollY; rerenderCurrent(); window.scrollTo(0,Math.min(y,0)); },"回到今天"); });
/* 日誌也跟著全站日期；在日誌換日期，全站一起換 */
(function(){ const fJ=subJournal; subJournal=function(){ const o=v80DayOf(v80SelDate()); if(o.d&&STATE.journalDay!==o.d.id) STATE.journalDay=o.d.id; return fJ(); }; })();
document.addEventListener("change",function(ev){ const t=ev.target; if(!t||t.id!=="journalDay") return; const d=DATA.itinerary.find(x=>x.id===t.value); if(d){ v80SetDate(d.date); if(d.date===v81Today()) viewDate=null; } },true);

/* ---------- 人物：均大／姿大／共同 一致 ---------- */
function v81WhoSet(w){ if(!["jun","zi","shared"].includes(w)) return; if(STATE.whoV81!==w){ STATE.whoV81=w; saveState(""); } soulWho=w; flowWho=w==="shared"?"both":w; }
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-flow-who],[data-knwho],[data-soul-who]"); if(!b) return;
  const w=b.dataset.flowWho?(b.dataset.flowWho==="both"?"shared":b.dataset.flowWho):(b.dataset.knwho||b.dataset.soulWho); if(w){ STATE.whoV81=w; soulWho=w; } },true);
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-flow-who],[data-knwho],[data-soul-who]"); if(!b) return; setTimeout(()=>{ const w=STATE.whoV81; if(w){ soulWho=w; flowWho=w==="shared"?"both":w; saveState(""); } },0); });
(function(){ try{ const w=STATE.whoV81; if(w&&["jun","zi","shared"].includes(w)){ soulWho=w; flowWho=w==="shared"?"both":w; } }catch(e){} })();

/* ---------- 旅行快捷工具 ---------- */
const V81T_IC={
 itin:'<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="16" r="3"/>',next:'<path d="M5 12h12M13 6l6 6-6 6"/>',hotel:'<path d="M3 20V8l9-5 9 5v12"/><path d="M9 20v-6h6v6"/>',
 exp:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>',ticket:'<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
 trans:'<path d="M4 5h8M8 3v2M6 5c0 4 3 7 6 8M10 5c0 3-3 7-6 9"/><path d="M13 21l4-10 4 10M14.5 17h5"/>',driver:'<path d="M6 19v-1a6 6 0 0 1 12 0v1"/><circle cx="12" cy="8" r="4"/>',
 note:'<path d="M5 4h10l4 4v12H5z"/><path d="M8 12h8M8 16h5"/>',sos:'<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',tool:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'};
function v81tIc(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+V81T_IC[k]+'</svg>'; }
let v81tPanel=null, v81tMsg="";
function v81tDay(){ const date=v80SelDate(); const o=v80DayOf(date); return {date,d:o.d,fd:o.fd,i:o.i}; }
function v81tNext(){ const {date,d}=v81tDay(); if(!d) return null; const cn=v80CurNext(d,date); let s=cn&&cn.nxt; let k=s?v81xPlace(d,s.text):null;
  if(!k){ const rest=(d.slots||[]).map((x,i)=>({x,i})).filter(o=>!cn||!cn.today||!cn.nxt||o.i>=cn.nxt.i); for(const o of rest){ const kk=v81xPlace(d,o.x[1]); if(kk){ k=kk; s={text:o.x[1],t:o.x[0]}; break; } } }
  if(!k) return null; const a=DATA.attractions[k]; return {k,a,label:v81xSplit(s.text).name,url:navUrl(a.mq||a.en)}; }
function v81tHotel(){ const {d}=v81tDay(); if(!d||!d.hotel) return null; const h=DATA.hotels.find(x=>x.id===d.hotel); if(!h) return null; const ok=STATE.hotelStatus&&STATE.hotelStatus[h.id]&&STATE.hotelStatus[h.id].confirmed;
  const cand=/候選|待確認|自行/.test(h.zh+h.en); return {h,ok,cand,url:gmapsUrl(h.en.replace(/\(candidate\)/i,"").trim()+" "+h.city)}; }
function v81tSheetHtml(){ const T=v81tDay(); const nx=v81tNext(), ht=v81tHotel();
  const btn=(k,label,sub,attrs,cls)=>'<button type="button" class="v81t-b '+(cls||"")+'" '+attrs+'>'+v81tIc(k)+label+(sub?'<small>'+esc(sub)+'</small>':'')+'</button>';
  const link=(k,label,sub,url)=>'<a class="v81t-b" href="'+esc(url)+'" target="_blank" rel="noopener">'+v81tIc(k)+label+(sub?'<small>'+esc(sub)+'</small>':'')+'</a>';
  const pBtn=(k,label,sub,p)=>btn(k,label,sub,'data-v81tp="'+p+'" aria-expanded="'+(v81tPanel===p)+'"');
  let panel="";
  if(v81tPanel==="ticket"){ const ds=(typeof docsCache!=="undefined"?docsCache:[]).filter(x=>x.date===T.date&&x.cat!=="收據");
    panel='<div class="v81t-p"><h3>'+esc(v81DayLabel(T.date))+' 的票券與文件</h3>'+(ds.length?ds.map(x=>'<div class="row"><button class="primary" data-v80doc="view|'+esc(x.id)+'">'+esc(x.cat+"｜"+(x.title||x.name))+'</button></div>').join(""):'<p>這一天還沒有加入文件。票券、電子簽證與保單可以在文件中心加入，存在這台裝置。</p>')+'<div class="row"><button class="ghost" data-v81tgo="documents">文件中心</button></div></div>'; }
  else if(v81tPanel==="driver"){ const C=(STATE.prepContacts||[]).filter(c=>c&&/司機|導遊|包車|接送|車行/.test((c.cat||"")+(c.name||"")+(c.svc||""))); const G=typeof v80GuideTasks==="function"?v80GuideTasks(T.date):[];
    panel='<div class="v81t-p"><h3>今天的司機與導遊</h3>'+(G.length?G.map(t=>'<p>・'+esc(t.title)+'</p>').join(""):'<p>這一天沒有安排包車或導遊。</p>')
     +(C.length?C.map(c=>'<div class="row" style="align-items:center"><span style="flex:1;font-size:14px">'+esc(c.name)+'</span>'+(c.phone&&!/待/.test(c.phone)?'<a class="v80-a" href="tel:'+esc(String(c.phone).replace(/[^\d+]/g,""))+'">撥打 '+esc(c.phone)+'</a>':'<span class="muted" style="font-size:13px">電話待填寫</span>')+(c.wa?'<a class="v80-a" href="https://wa.me/'+esc(String(c.wa).replace(/[^\d]/g,""))+'" target="_blank" rel="noopener">WhatsApp</a>':'')+'</div>').join(""):'<p class="muted">聯絡簿裡還沒有司機或導遊的電話（App 不會自行產生電話）。</p>')
     +'<div class="row"><button class="ghost" data-v81tgo="contacts">聯絡簿</button></div></div>'; }
  else if(v81tPanel==="note"){ const d=T.d; panel='<div class="v81t-p"><h3>快速筆記・'+esc(v81DayLabel(T.date))+'</h3>'+(d?'<label for="v81tNote" class="muted" style="font-size:13px">存到這一天的個人筆記（加上時間）</label><textarea id="v81tNote" placeholder="想到什麼就寫下來…"></textarea><div class="row"><button class="primary" data-v81tsave="1">儲存</button><button class="ghost" data-v81tgo="note-open">看這天的筆記</button></div>':'<p>這一天不在行程中。</p>')+(v81tMsg?'<p role="status" style="font-size:13px;color:#165B45">'+esc(v81tMsg)+'</p>':'')+'</div>'; }
  else if(v81tPanel==="next"){ panel='<div class="v81t-p"><h3>前往下一站</h3><p>'+(T.d?'這一天接下來沒有可以導航的景點。':'這一天不在行程中。')+'</p><div class="row"><button class="ghost" data-v81tgo="itin">打開今日行程</button></div></div>'; }
  else if(v81tPanel==="hotel"){ panel='<div class="v81t-p"><h3>返回飯店</h3><p>'+(T.d&&T.d.hotel?'這一天的住宿還沒有確定的名稱與地址。':'這一天沒有住宿資料（例如搭機日）。')+'</p><div class="row"><button class="ghost" data-v81tgo="hotels">住宿資料</button></div></div>'; }
  return '<div class="bk" data-v81tclose="1"></div><div class="pn" role="dialog" aria-modal="true" aria-labelledby="v81tTitle"><div class="gr" aria-hidden="true"></div><div class="hd"><h2 id="v81tTitle">旅行快捷工具<small>'+esc(v81DayLabel(T.date))+(T.d?'・'+esc(T.d.city):'')+(v81Preview()?'・預覽':'')+'</small></h2><button class="ghost x" data-v81tclose="1" aria-label="關閉">✕</button></div>'
   +'<div class="v81t-g">'
   +btn("itin","今日行程",T.d?T.d.city.split(/[ →]/)[0]:"",'data-v81tgo="itin"')
   +(nx?link("next","前往下一站",nx.label,nx.url):pBtn("next","前往下一站","",'next'))
   +(ht?link("hotel","返回飯店",(ht.ok?"已確認・":(ht.cand?"候選・":"待確認・"))+ht.h.city,ht.url):pBtn("hotel","返回飯店","",'hotel'))
   +btn("exp","快速記帳","直接記一筆",'data-v81tgo="expense"')
   +pBtn("ticket","出示票券","今天的文件",'ticket')
   +btn("trans","旅行翻譯","常用句",'data-v81tgo="phrase"')
   +pBtn("driver","聯絡司機","司機與導遊",'driver')
   +pBtn("note","快速筆記","存到今天",'note')
   +btn("sos","緊急求助","112・醫院・使館",'data-v81tgo="emergency"',"sos")+'</div>'+panel+'</div>'; }
function v81tOpen(){ let s=document.getElementById("v81Sheet"); if(!s){ document.body.insertAdjacentHTML("beforeend",'<div id="v81Sheet"></div>'); s=document.getElementById("v81Sheet"); }
  if(typeof docsEnsure==="function") docsEnsure(()=>{ if(s.classList.contains("on")&&v81tPanel==="ticket") v81tRender(); });
  v81tRender(); s.classList.add("on"); document.body.style.overflow="hidden"; const f=s.querySelector(".x"); if(f) f.focus(); }
function v81tRender(){ const s=document.getElementById("v81Sheet"); if(!s) return; const keep=s.querySelector("#v81tNote"); const txt=keep?keep.value:""; s.innerHTML=v81tSheetHtml(); const n=s.querySelector("#v81tNote"); if(n&&txt) n.value=txt; }
function v81tClose(){ const s=document.getElementById("v81Sheet"); if(s) s.classList.remove("on"); document.body.style.overflow=""; v81tPanel=null; v81tMsg=""; const f=document.getElementById("v81Fab"); if(f) f.focus(); }
function v81FabSync(){ let b=document.getElementById("v81Fab"); if(!b&&document.body){ document.body.insertAdjacentHTML("beforeend",'<button id="v81Fab" type="button" aria-label="旅行快捷工具：今日行程、下一站、飯店、記帳、票券、翻譯、司機、筆記、緊急求助" aria-haspopup="dialog">'+v81tIc("tool")+'</button><div id="v81Off" role="status">離線中：資料都在這台裝置；地圖、天氣與外部連結需要網路</div>'); b=document.getElementById("v81Fab"); }
  if(b){ b.classList.remove("hide"); } }
v80SosSync=function(){ const o=document.getElementById("v80SosFab"); if(o) o.remove(); v81FabSync(); };
document.addEventListener("click",function(ev){ const t=ev.target;
  if(t.closest&&t.closest("#v81Fab")){ ev.preventDefault(); safe(()=>v81tOpen(),"快捷工具"); return; }
  const c=t.closest&&t.closest("#v81Sheet [data-v81tclose]"); if(c){ ev.preventDefault(); v81tClose(); return; }
  const p=t.closest&&t.closest("#v81Sheet [data-v81tp]"); if(p){ ev.preventDefault(); v81tPanel=v81tPanel===p.dataset.v81tp?null:p.dataset.v81tp; v81tMsg=""; v81tRender(); const n=document.getElementById("v81tNote"); if(n) n.focus(); return; }
  const s=t.closest&&t.closest("#v81Sheet [data-v81tsave]"); if(s){ ev.preventDefault(); safe(()=>{ const n=document.getElementById("v81tNote"); const v=(n&&n.value||"").trim(); const T=v81tDay(); if(!v||!T.d){ v81tMsg=v?"":"請先寫一點內容。"; v81tRender(); return; }
      const prev=STATE.notes[T.d.id]||""; const hm=p0Now().hm; STATE.notes[T.d.id]=(prev?prev.replace(/\s+$/,"")+"\n":"")+"［"+hm+"］"+v;
      if(saveState("已存到筆記")===false){ STATE.notes[T.d.id]=prev; v81tMsg="沒有存成功，內容還在上方，請稍後再試或先備份。"; v81tRender(); const n2=document.getElementById("v81tNote"); if(n2) n2.value=v; return; }
      v81tMsg="已存到 "+v81DayLabel(T.date)+" 的個人筆記。"; v81tRender(); const n3=document.getElementById("v81tNote"); if(n3) n3.value=""; if(currentTab==="itin") rerenderCurrent(); },"快速筆記"); return; }
  const g=t.closest&&t.closest("#v81Sheet [data-v81tgo]"); if(g){ ev.preventDefault(); const k=g.dataset.v81tgo; v81tClose();
    safe(()=>{ if(k==="itin"||k==="note-open"){ const T=v81tDay(); if(T.d){ v80SetDate(T.date); if(T.date===v81Today()) viewDate=null; } setTab("itin"); setTimeout(()=>{ const el=k==="note-open"?document.getElementById("dayNote"):document.querySelector("#v-itin li.slot.now")||document.querySelector("#v-itin .v81x-tl"); if(el){ const det=el.closest("details"); if(det) det.open=true; el.scrollIntoView({block:"center"}); } },30); return; }
      if(k==="expense"){ v81Quick("expense"); return; } setTab("sub",{sub:k}); },"快捷工具"); return; }
  const a=t.closest&&t.closest("#v81Sheet a.v81t-b"); if(a){ setTimeout(v81tClose,50); }
});
document.addEventListener("keydown",function(ev){ if(ev.key==="Escape"){ const s=document.getElementById("v81Sheet"); if(s&&s.classList.contains("on")) v81tClose(); const l=document.getElementById("v81Lb"); if(l&&l.classList.contains("on")) v81LbClose(); } });
/* 往下捲動時收起，往上或停在頂端／底端時出現 */
(function(){ let lastY=0, tm=null; window.addEventListener("scroll",function(){ const b=document.getElementById("v81Fab"); if(!b) return; const y=window.scrollY; const down=y>lastY+4; const sh=document.documentElement.scrollHeight; const atEnd=sh>window.innerHeight+40&&(window.innerHeight+y)>=(sh-8);
  if(down&&y>120&&!atEnd) b.classList.add("hide"); else if(y<lastY-4||y<120) b.classList.remove("hide"); lastY=y; clearTimeout(tm); tm=setTimeout(()=>{ if(window.scrollY<120) b.classList.remove("hide"); },900); },{passive:true}); })();

/* ---------- 圖片全螢幕 ---------- */
function v81LbClose(){ const l=document.getElementById("v81Lb"); if(l){ l.classList.remove("on"); l.innerHTML=""; } document.body.style.overflow=""; }
document.addEventListener("click",function(ev){ const img=ev.target.closest&&ev.target.closest("figure.v85-fig img, .v81x-ph img, .v81x-dt figure img"); if(!img||img.closest("button,a")) return; ev.preventDefault();
  let l=document.getElementById("v81Lb"); if(!l){ document.body.insertAdjacentHTML("beforeend",'<div id="v81Lb" role="dialog" aria-modal="true" aria-label="圖片全螢幕"></div>'); l=document.getElementById("v81Lb"); }
  const fig=img.closest("figure"); const cap=fig&&fig.querySelector("figcaption"); const cr=!cap&&img.closest(".v81x-hero")?img.closest(".v81x-hero").querySelector(".v81x-credit"):null;
  l.innerHTML='<button class="x" type="button" data-v81lb="close" aria-label="關閉全螢幕">✕</button><div class="im" data-v81lb="close"><img src="'+esc(img.currentSrc||img.src)+'" alt="'+esc(img.alt||"")+'"></div><div class="cap">'+(cap?cap.innerHTML:(cr?cr.innerHTML:esc(img.alt||"")))+'</div>';
  l.classList.add("on"); document.body.style.overflow="hidden"; const x=l.querySelector(".x"); if(x) x.focus(); });
document.addEventListener("click",function(ev){ const c=ev.target.closest&&ev.target.closest('[data-v81lb="close"]'); if(!c) return; if(ev.target.tagName==="IMG") return; ev.preventDefault(); v81LbClose(); });

/* ---------- 最近瀏覽（更多頁上方） ---------- */
function v81RecentPush(){ const l=(typeof v81Loc==="function")?v81Loc():null; if(!l||l.tab==="home"||l.tab==="more") return; const name=v81LocName(l); if(!name||name==="上一頁") return;
  const A=Array.isArray(STATE.recentPagesV81)?STATE.recentPagesV81:[]; const n=A.filter(x=>x&&x.key!==l.key); n.unshift({key:l.key,tab:l.tab,sub:l.sub||"",name,at:new Date().toISOString()}); STATE.recentPagesV81=n.slice(0,8); }
(function(){ const fS=setTab; setTab=function(t,o){ const r=fS(t,o); try{ v81RecentPush(); v81DateBarSync(); v80SosSync(); }catch(e){} return r; }; })();
(function(){ const fR=render; render=function(tab,opts){ const r=fR(tab,opts); setTimeout(v81DateBarSync,0); return r; }; })();
(function(){ const fM=renderMore; renderMore=function(){ const h=fM(); const A=(Array.isArray(STATE.recentPagesV81)?STATE.recentPagesV81:[]).slice(0,6); if(!A.length) return h;
  const row='<section class="more-sec"><h3><i style="background:#E7AB45"></i>最近瀏覽</h3><div class="v81-recent">'+A.map(x=>'<button class="ghost" data-v81rp="'+esc(x.key)+'">'+esc(x.name)+'</button>').join("")+'</div></section>';
  const i=h.indexOf('<section class="more-sec">'); return i<0?h+row:h.slice(0,i)+row+h.slice(i); }; })();
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81rp]"); if(!b) return; ev.preventDefault(); const x=(STATE.recentPagesV81||[]).find(y=>y.key===b.dataset.v81rp); if(!x) return; safe(()=>{ if(x.tab==="sub") setTab("sub",{sub:x.sub}); else setTab(x.tab); },"最近瀏覽"); });

/* ---------- 離線狀態 ---------- */
function v81OffSync(){ document.body.classList.toggle("v81-offline",navigator.onLine===false); }
window.addEventListener("online",v81OffSync); window.addEventListener("offline",v81OffSync);

/* ---------- 備份提醒：超過 7 天沒備份、之後又有新變更 ---------- */
(function(){ const fW=v80Warnings; v80Warnings=function(){ const W=fW(); try{ if(STATE.lastBackupAt&&v80ChangedSinceBackup()){ const days=Math.floor((Date.now()-Date.parse(STATE.lastBackupAt))/864e5); if(days>=7) W.push({lvl:"warn",html:'距離上次備份已經 '+days+' 天，之後又有新的紀錄。建議再下載一份備份。'}); } }catch(e){} return W; }; })();

/* ---------- 航班日的時間依出發與抵達機場時區標示 ---------- */
const V81_TZ={d01:{0:"台北時間",1:"台北起飛・新德里抵達（各為當地時間）"},d22:{1:"新德里當地時間",2:"台灣時間"}};
(function(){ const fT=v81xTimeline; v81xTimeline=function(d,isToday,cn){ let h=fT(d,isToday,cn); const Z=V81_TZ[d.id]; if(!Z) return h;
  Object.keys(Z).forEach(i=>{ const key=slotKey(d,Number(i)); const mark='id="v81x-'+key+'"'; const p=h.indexOf(mark); if(p<0) return; const q=h.indexOf('<div class="time">',p); if(q<0) return; const e=h.indexOf('</div>',q); h=h.slice(0,e)+'<span class="v81x-tz">'+esc(Z[i])+'</span>'+h.slice(e); });
  return h; }; })();
(function(){ const fI=renderItinerary; renderItinerary=function(){ const h=fI(); return V81_TZ[activeDay]?h.replace('<small>印度當地時間</small>','<small>航班依起降機場當地時間</small>'):h; }; })();

/* 啟動 */
(function(){ const go=()=>{ try{ v81FabSync(); v81OffSync(); v81DateBarSync(); }catch(e){} }; if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",go); else setTimeout(go,0); })();
