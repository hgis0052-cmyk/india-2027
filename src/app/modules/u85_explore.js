/* ===== V8.3 第三批｜今日探險：旅行現場優先
   1. 「現在與下一站」放在當日照片下方，旁邊直接導航；四個現場快捷：導航、票券、住宿、司機導遊（點了在原地打開，不離開本頁）。
   2. 景點「現場參觀模式」：進門前的參拜規則、神祇與故事、語音導覽、問導遊、拍照、學習筆記、標記參觀完成，一頁完成。
   3. 延誤調整：一律先預覽再確認。再延後一次會從「目前的時間」往後算，已開始的時段不會跳回原本時間；
      取消調整也要先看預覽。已購買的航班、火車與固定預約不會被改動；原始行程資料不改寫。
   沒有實際資料的電話、姓名一律顯示「待填寫」，不自行產生。 */
document.head.insertAdjacentHTML("beforeend",'<style id="u85Css">'
 /* 現在與下一站 */
 +'.u85-field{margin:-4px 0 14px;border:1px solid var(--ds-line);border-radius:var(--ds-r-l);background:var(--ds-surface);overflow:hidden}'
 +'.u85-nn{padding:10px 12px 4px}.u85-r{display:flex;align-items:center;gap:10px;padding:6px 0}.u85-r+.u85-r{border-top:1px dashed var(--ds-line)}'
 +'.u85-r .k{flex:none;min-width:52px;padding:2px 8px;border-radius:10px;font-size:12px;font-weight:700;text-align:center;background:var(--ds-tint);color:var(--ds-accent)}.u85-r.now .k{background:#165B45;color:#fff}'
 +'.u85-r .t{flex:1;min-width:0;line-height:1.4}.u85-r .t b{display:block;font-size:16px;color:var(--ds-ink)}.u85-r .t small{display:block;font-size:13px;color:var(--ds-ink2)}'
 +'.u85-go{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:64px;min-height:44px;padding:0 14px;border-radius:22px;background:#165B45;color:#fff!important;font-weight:700;text-decoration:none}'
 +'.u85-pre{margin:0 0 4px;font-size:13px;color:var(--ds-ink2)}'
 +'.u85-q{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:6px 10px 10px}'
 +'.u85-q button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;min-height:72px;padding:8px 2px 6px;border-radius:14px;border:1px solid var(--ds-line);background:var(--ds-surface2);color:var(--ds-ink);font-size:14px;font-weight:600;line-height:1.25}'
 +'.u85-q button svg{width:22px;height:22px;color:#165B45}.u85-q small{font-size:11px;font-weight:400;color:var(--ds-ink2);text-align:center}.u85-q small.pend{color:var(--ds-warn)}'
 +'.u85-dl{display:block;width:calc(100% - 20px);margin:0 10px 10px;min-height:44px;border-radius:14px;border:1px dashed var(--ds-accent);background:transparent;color:var(--ds-accent);font-weight:600}'
 +'body.dark .u85-r .t b{color:var(--text)}body.dark .u85-q button svg{color:#9FD8BC}body.dark .u85-r.now .k{background:#2C5446}'
 /* 底部面板 */
 +'#u85Sheet{position:fixed;inset:0;z-index:1200}#u85Sheet[hidden]{display:none}.u85-bd{position:absolute;inset:0;background:rgba(0,0,0,.4)}'
 +'.u85-pn{position:absolute;left:0;right:0;bottom:0;max-height:82vh;overflow:auto;background:var(--ds-surface);border-radius:var(--ds-r-l) var(--ds-r-l) 0 0;padding:0 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -6px 24px rgba(0,0,0,.18)}'
 +'@media(min-width:700px){.u85-pn{left:50%;right:auto;width:640px;transform:translateX(-50%)}}'
 +'.u85-hd{position:sticky;top:0;display:flex;align-items:center;gap:8px;padding:14px 0 8px;background:var(--ds-surface);z-index:1}.u85-hd h3{flex:1;margin:0;font-size:18px}.u85-hd button{min-width:44px;min-height:44px}'
 +'.u85-it{padding:10px 0;border-top:1px solid var(--ds-line)}.u85-it:first-child{border-top:0}.u85-it b{display:block;font-size:15px}.u85-it .s{font-size:13px;color:var(--ds-ink2);margin:2px 0 0}.u85-it .row{margin-top:6px}'
 +'.u85-it a.v80-a,.u85-it button{min-height:44px}.u85-tf{color:var(--ds-ink2)}'
 /* 現場參觀模式 */
 +'#u85Visit{position:fixed;inset:0;z-index:1150;background:var(--ds-bg);overflow:auto;-webkit-overflow-scrolling:touch}#u85Visit[hidden]{display:none}'
 +'.u85-vh{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:#165B45;color:#fff}'
 +'.u85-vh button{flex:none;min-height:44px;min-width:44px;border-radius:22px;border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;padding:0 12px}.u85-vh .tt{flex:1;min-width:0}.u85-vh h2{margin:0;font-size:18px;color:#fff;line-height:1.3}.u85-vh small{display:block;font-size:12px;opacity:.85}'
 +'.u85-vb{max-width:760px;margin:0 auto;padding:12px 14px 120px}.u85-vb .card{margin:0 0 12px}.u85-vb h3{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:17px}'
 +'.u85-vb h3 .n{flex:none;width:26px;height:26px;border-radius:13px;background:var(--ds-tint);color:var(--ds-accent);font-size:13px;display:flex;align-items:center;justify-content:center}'
 +'.u85-vb ul{margin:4px 0;padding-left:20px}.u85-vb li{margin:4px 0;line-height:1.6}.u85-chips{display:flex;flex-wrap:wrap;gap:6px}'
 +'.u85-ask label{display:flex;align-items:flex-start;gap:10px;min-height:44px;padding:8px 0;border-top:1px dashed var(--ds-line);line-height:1.55}.u85-ask label:first-child{border-top:0}.u85-ask input{flex:none;width:22px;height:22px;margin-top:2px}'
 +'.u85-ask label.on span{color:var(--ds-ink2);text-decoration:line-through}'
 +'.u85-tts{display:flex;flex-wrap:wrap;gap:8px}.u85-tts button{min-height:44px}.u85-st{font-size:13px;color:var(--ds-ink2);margin:6px 0 0;min-height:1.4em}'
 +'#u85Note{width:100%;min-height:140px;line-height:1.7}.u85-ft{position:fixed;left:0;right:0;bottom:0;z-index:2;display:flex;gap:8px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:var(--ds-surface);border-top:1px solid var(--ds-line)}'
 +'.u85-ft button,.u85-ft a{flex:1;min-height:48px;display:inline-flex;align-items:center;justify-content:center;border-radius:14px;font-weight:700}'
 +'.u85-ft a{background:#165B45;color:#fff;text-decoration:none}.u85-ft button.on{background:#EAF5EE;border-color:#BFDCC8;color:#1E6B3A}'
 +'body.dark .u85-vh{background:#1E3A30}body.dark .u85-ft button.on{background:#1E3A30;color:#9FD8A8}'
 +'.v81x-row .u85-vbtn{background:#165B45;color:#fff;border-color:#165B45;font-weight:700}body.dark .v81x-row .u85-vbtn{background:#2C5446;border-color:#2C5446}'
 /* 延誤調整預覽 */
 +'.u85-dtb{width:100%;border-collapse:collapse;font-size:14px}.u85-dtb th,.u85-dtb td{padding:8px 6px;border-top:1px solid var(--ds-line);text-align:left;vertical-align:top}.u85-dtb th{font-size:12px;color:var(--ds-ink2);font-weight:600}'
 +'.u85-dtb td.mv{font-weight:800;color:var(--ds-accent)}.u85-dtb td.same{color:var(--ds-ink2)}.u85-dtb input{width:22px;height:22px}'
 +'.u85-dbt{display:flex;flex-wrap:wrap;gap:8px}.u85-dbt button{min-height:44px}.u85-pv{margin-top:10px;padding:12px;border:2px solid var(--ds-accent);border-radius:var(--ds-r-m);background:var(--ds-surface)}'
 +'.u85-pv h4{margin:0 0 6px;font-size:16px}.u85-pv .note{font-size:13px;color:var(--ds-ink2);margin:0 0 6px}'
 +'</style>');

const U85_IC={nav:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 tix:'<path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V4H3z" transform="translate(0 2)"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
 hotel:'<path d="M3 20V7"/><path d="M3 16h18v4"/><path d="M21 16v-4a3 3 0 0 0-3-3h-7v7"/><circle cx="7" cy="12" r="2"/>',
 crew:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4a3 3 0 0 1 0 6"/><path d="M18 20a5 5 0 0 0-2-4"/>'};
function u85Ic(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+U85_IC[k]+'</svg>'; }
function u85Day(){ return DATA.itinerary.find(x=>x.id===activeDay)||DATA.itinerary[0]; }
function u85Hotel(d){ return d&&d.hotel?(DATA.hotels||[]).find(h=>h.id===d.hotel):null; }
function u85Md(date){ return (+date.slice(5,7))+"/"+(+date.slice(8,10)); }
function u85Tix(d){ const md=u85Md(d.date); return (DATA.tickets||[]).map((t,i)=>({t,i})).filter(x=>x.t.date===md); }
function u85TkSt(i){ return typeof u84TkSt==="function"?u84TkSt(i):(((STATE.ticketStatus||{})[i])||DATA.tickets[i].status); }
function u85Docs(d){ return (typeof docsCache!=="undefined"?docsCache:[]).filter(x=>x&&x.date===d.date&&x.cat!=="收據"); }
function u85NavFor(d,text){ const k=text?v81xPlace(d,text):null; const a=k?DATA.attractions[k]:null; if(a&&(a.mq||a.en)) return navUrl(a.mq||a.en);
  if(/飯店|入住|返回飯店|度假村/.test(String(text||""))){ const h=u85Hotel(d); if(h&&h.en&&!/candidate/i.test(h.en)) return navUrl(h.en+" "+d.city); } return null; }

/* ---- 現在與下一站＋四個現場快捷 ---- */
function u85Field(d,cn){ const nm=t=>esc(v81xSplit(t).name);
  let nn='';
  if(cn&&cn.today){ const nu=cn.nxt?u85NavFor(d,cn.nxt.text):null;
    nn='<div class="u85-r now"><span class="k">現在</span><div class="t"><b>'+(cn.cur?nm(cn.cur.text):'沒有進行中的行程')+'</b>'+(cn.cur?'<small>'+esc(p0TimeLabel(cn.cur))+'</small>':'')+'</div></div>'
     +'<div class="u85-r nx"><span class="k">下一站</span><div class="t"><b>'+(cn.nxt?nm(cn.nxt.text):'今天的行程都結束了')+'</b>'+(cn.nxt?'<small>'+esc(p0TimeLabel(cn.nxt))+'</small>':'')+'</div>'+(nu?'<a class="u85-go" href="'+esc(nu)+'" target="_blank" rel="noopener" aria-label="導航到下一站：'+nm(cn.nxt.text)+'">導航</a>':'')+'</div>'; }
  else { const disp=p0Display(d); const f=disp.find(x=>x.timed)||disp[0]; const nu=f?u85NavFor(d,f.text):null;
    nn='<p class="u85-pre">'+(d.date<todayIndia()?'這天已經過去。':'這天還沒到。')+'「現在」與「下一站」只在當天依印度時間自動顯示。</p>'
     +(f?'<div class="u85-r nx"><span class="k">第一站</span><div class="t"><b>'+nm(f.text)+'</b><small>'+esc(p0TimeLabel(f))+'</small></div>'+(nu?'<a class="u85-go" href="'+esc(nu)+'" target="_blank" rel="noopener" aria-label="導航到第一站">導航</a>':'')+'</div>':''); }
  const P=(d.places||[]).filter(k=>DATA.attractions[k]).length, T=u85Tix(d), Dc=u85Docs(d).length, h=u85Hotel(d), hs=h?((STATE.hotelStatus||{})[h.id]||{}):null, G=v80GuideTasks(d.date);
  const gFill=G.filter(t=>t.info&&(t.info.phone||t.info.whatsapp)).length;
  const q=(k,l,sub,pend)=>'<button type="button" data-u85q="'+k+'" aria-haspopup="dialog">'+u85Ic(k)+l+'<small'+(pend?' class="pend"':'')+'>'+sub+'</small></button>';
  return '<section class="u85-field" aria-label="現在與下一站"><div class="u85-nn">'+nn+'</div>'
   +'<div class="u85-q" role="group" aria-label="現場快捷">'+q("nav","導航",P?P+' 個地點':'今日地點',false)+q("tix","票券",(T.length||Dc)?T.length+' 張・文件 '+Dc:'沒有',false)
   +q("hotel","住宿",h?(hs&&hs.confirmed?'已確認':'待確認'):(d.goa||/果阿/.test(d.city)?'度假村':'沒有'),!!(h&&!(hs&&hs.confirmed)))+q("crew","司機導遊",G.length?G.length+' 項・'+(gFill?'有電話':'電話待填'):'沒有',!!(G.length&&!gFill))+'</div>'
   +(d.slots.some(s=>/\d{1,2}:\d{2}/.test(s[0]))?'<button type="button" class="u85-dl" data-u85q="delay">行程延誤了？先預覽再調整</button>':'')+'</section>'; }

/* ---- 四個快捷的內容（底部面板） ---- */
function u85SheetNav(d){ const it=(t,s,url,extra)=>'<div class="u85-it"><b>'+t+'</b>'+(s?'<p class="s">'+s+'</p>':'')+'<div class="row">'+(url?'<a class="v80-a" href="'+esc(url)+'" target="_blank" rel="noopener">Google Maps 導航</a>':'<span class="u85-tf">沒有導航地址</span>')+(extra||'')+'</div></div>';
  const P=(d.places||[]).filter(k=>DATA.attractions[k]); const h=u85Hotel(d);
  return (P.map(k=>{ const a=DATA.attractions[k]; return it(esc(a.zh),esc(a.en||""),navUrl(a.mq||a.en),'<button class="ghost" data-u85visit-k="'+esc(k)+'">現場參觀</button>'); }).join("")||'<p class="muted">這天沒有排定景點。</p>')
   +(h?it('今晚住宿：'+esc(h.zh),esc(h.en||""),/candidate/i.test(h.en||"")?null:navUrl(h.en+" "+d.city),/candidate/i.test(h.en||"")?'<span class="u85-tf">住宿還沒確定，確定後才會有導航</span>':''):'')
   +'<p class="muted" style="font-size:12px">導航會打開 Google Maps；沒有網路時無法規劃路線。</p>'; }
function u85SheetTix(d){ const T=u85Tix(d), Ds=u85Docs(d); const fix=d.slots.filter(s=>/BR\d|AI\d|Vande|火車/.test(s[1]));
  return (fix.length?'<div class="u85-it"><b>今天的固定交通</b>'+fix.map(s=>'<p class="s">'+esc(s[0])+'　'+esc(v81xSplit(s[1]).name)+'</p>').join("")+'<div class="row"><button class="ghost" data-go="sub" data-sub="booking">航班與預訂資訊</button></div></div>':'')
   +(T.length?T.map(x=>'<div class="u85-it"><b>'+esc(x.t.name)+'</b><p class="s">狀態：'+esc(u85TkSt(x.i))+(x.t.note?'・'+esc(x.t.note):'')+'</p></div>').join(""):'<div class="u85-it"><b>門票</b><p class="s">這天沒有記錄需要先買的門票。</p></div>')
   +'<div class="u85-it"><b>今日文件與電子票（'+Ds.length+'）</b>'+(Ds.length?Ds.map(x=>'<div class="row"><button class="ghost" data-v80doc="view|'+esc(x.id)+'">'+esc(x.cat+"｜"+(x.title||x.name||""))+'</button></div>').join(""):'<p class="s">還沒有存入這天的電子票或文件。可以在文件中心上傳，日期選這一天就會出現在這裡。</p>')
   +'<div class="row"><button class="ghost" data-go="sub" data-sub="tickets">門票詳情</button><button class="ghost" data-go="sub" data-sub="documents">文件中心</button></div></div>'; }
function u85SheetHotel(d){ const h=u85Hotel(d); if(!h) return '<p class="muted">'+(d.goa||/果阿/.test(d.city)?'果阿的住宿由你們自行安排，App 沒有建立資料。':'這天沒有住宿資料。')+'</p>';
  const hs=(STATE.hotelStatus||{})[h.id]||{}; const cand=/candidate|候選/.test(h.en+h.zh);
  return '<div class="u85-it"><b>'+esc(h.zh)+'</b><p class="s">'+esc(h.en||"")+'</p><p class="s">'+u85Md(h.in)+' 入住・'+u85Md(h.out)+' 退房・'+esc(h.nights||"")+' 晚</p>'
   +'<p class="s">訂房：'+(hs.confirmed?'已確認':'<span class="pending">待確認</span>')+(cand?'（目前還是候選名單）':'')+'</p>'
   +'<p class="s">飯店電話：'+(hs.phone?'<a class="v80-a" href="tel:'+v80Tel(hs.phone)+'">'+esc(hs.phone)+'</a>':'待填寫（在住宿頁填入後會出現在這裡）')+'</p>'
   +(h.note?'<p class="s">'+esc(h.note)+'</p>':'')
   +'<div class="row">'+(cand?'':'<a class="v80-a" href="'+esc(navUrl(h.en+" "+d.city))+'" target="_blank" rel="noopener">導航到飯店</a>')+'<button class="ghost" data-go="sub" data-sub="hotels">住宿頁</button></div></div>'; }
function u85SheetCrew(d){ const G=v80GuideTasks(d.date);
  const wa=n=>"https://wa.me/"+String(n||"").replace(/[^\d]/g,"");
  const rows=G.map(t=>{ const I=t.info||{}; return '<div class="u85-it"><b>'+esc(t.title)+'</b><p class="s">'+(I.guide?esc(I.guide):'姓名待填寫')+(I.plate?'・車牌 '+esc(I.plate):'')+(I.hours?'・'+esc(I.hours):'')+'・'+esc(t.status||"")+'</p>'
    +'<div class="row">'+(I.phone?'<a class="v80-a" href="tel:'+v80Tel(I.phone)+'">打電話 '+esc(I.phone)+'</a>':'<span class="u85-tf">電話待填寫</span>')+(I.whatsapp?'<a class="v80-a" href="'+esc(wa(I.whatsapp))+'" target="_blank" rel="noopener">WhatsApp</a>':'')+'</div></div>'; }).join("");
  const C=(STATE.prepContacts||[]).filter(c=>c&&c.phone&&/司機|導遊|包車/.test(String(c.cat||"")+String(c.name||"")));
  return (rows||'<p class="muted">這天沒有包車或導遊任務。</p>')
   +(C.length?'<div class="u85-it"><b>聯絡簿裡的司機與導遊</b>'+C.map(c=>'<div class="row" style="align-items:center;justify-content:space-between"><span>'+esc(c.name)+'</span><a class="v80-a" href="tel:'+v80Tel(c.phone)+'">'+esc(c.phone)+'</a></div>').join("")+'</div>':'')
   +'<p class="muted" style="font-size:12px">沒有實際資料的欄位保持待填寫，App 不會自行產生電話或聯絡人。</p><div class="row"><button class="ghost" data-pcenter-tab="tours">填寫包車與導遊資料</button><button class="ghost" data-go="sub" data-sub="contacts">聯絡簿</button></div>'; }
let u85Ret=null;
function u85Sheet(kind){ const d=u85Day(); const M={nav:["導航",u85SheetNav],tix:["票券與文件",u85SheetTix],hotel:["今晚住宿",u85SheetHotel],crew:["司機與導遊",u85SheetCrew]}; const m=M[kind]; if(!m) return;
  if(kind==="tix"&&typeof docsEnsure==="function") docsEnsure(()=>{ const b=document.querySelector("#u85Sheet[data-k='tix'] .u85-bdy"); if(b) b.innerHTML=u85SheetTix(u85Day()); });
  let el=document.getElementById("u85Sheet"); if(!el){ el=document.createElement("div"); el.id="u85Sheet"; document.body.appendChild(el); }
  u85Ret=document.activeElement; el.dataset.k=kind;
  el.innerHTML='<div class="u85-bd" data-u85close="1"></div><div class="u85-pn" role="dialog" aria-modal="true" aria-labelledby="u85ShT"><div class="u85-hd"><h3 id="u85ShT">'+m[0]+'・'+esc(u85Md(d.date))+' '+esc(d.city)+'</h3><button class="ghost" data-u85close="1" aria-label="關閉">✕</button></div><div class="u85-bdy">'+m[1](d)+'</div></div>';
  el.hidden=false; const b=el.querySelector(".u85-hd button"); if(b) b.focus(); }
function u85SheetClose(){ const el=document.getElementById("u85Sheet"); if(!el||el.hidden) return; el.hidden=true; el.innerHTML=""; if(u85Ret&&document.contains(u85Ret)) try{ u85Ret.focus(); }catch(e){} u85Ret=null; }

/* ---- 現場參觀模式 ---- */
let u85V=null, u85NoteT=null;
function u85Ctx(d,key,text,k){ const s=v81xSite(k,text), g=k&&typeof TEMPLE_GUIDES!=="undefined"?TEMPLE_GUIDES[k]:null, tp=v81xTemple(text), a=k?DATA.attractions[k]:null; return {d,key,text,k,s,g,tp,a,nk:k||(s?"site:"+s.id:(tp?"tp:"+tp.id:"slot:"+key))}; }
function u85Speech(c){ const a=c.a,s=c.s,g=c.g; const parts=[a?a.zh:v81xSplit(c.text).name,a&&a.intro,(s&&s.hist)||(g&&g.hist),(s&&s.deity)||(g&&g.deity),s&&s.myth,(s&&s.arch)||(g&&g.arch),s&&s.phil].filter(Boolean).map(x=>String(x).trim().replace(/[。.]$/,""));
  return parts.join("。")+"。"; }
function u85Asks(c){ return String((c.s&&c.s.ask)||(c.g&&c.g.ask)||"").split(/(?<=[？?])\s*[,，；;]?\s*/).map(x=>x.trim()).filter(Boolean); }
function u85Links(c){ if(!c.k||typeof kdbBuild!=="function") return []; const K=kdbBuild(), n=K["pla:"+c.k]; if(!n) return [];
  return [...n.links].filter(id=>/^(kn|myth|scr):/.test(id)&&K[id]).sort((x,y)=>(x.indexOf("myth:")===0)-(y.indexOf("myth:")===0)).slice(0,14).map(id=>[id,K[id].zh||id]); }
function u85SiteId(c){ return c.s?c.s.id:("pla:"+(c.k||c.key)); }
function u85VisitHtml(c){ const name=c.a?c.a.zh:v81xSplit(c.text).name; const en=c.a?c.a.en:"";
  const rules=(c.tp?c.tp.quick:[]).slice(0,5); const et=(c.s&&c.s.etiquette)||(c.g&&c.g.etiquette)||""; const chk=c.tp&&typeof v80TempleChecks==="function"?v80TempleChecks(c.tp).filter(x=>x.day===c.d.id&&x.level!=="ok"):[];
  const L=u85Links(c), asks=u85Asks(c), A=(STATE.visitAsk||{})[c.nk]||{}; const note=((STATE.siteNotes||{})[c.nk]||{}); const done=!!STATE.done[c.key];
  const sp=u85Speech(c); const mins=Math.max(1,Math.round(sp.length/250)); const nPh=typeof mediaFor==="function"?mediaFor("site",u85SiteId(c)).length:0;
  const cn=v80CurNext(c.d,c.d.date); const nxt=cn&&cn.today&&cn.nxt&&cn.nxt.text!==c.text?cn.nxt:null; const nu=nxt?u85NavFor(c.d,nxt.text):null;
  const sec=(n,t,body)=>'<section class="card"><h3><span class="n">'+n+'</span>'+t+'</h3>'+body+'</section>';
  return '<header class="u85-vh"><button type="button" data-u85vclose="1" aria-label="返回今日探險">‹ 返回</button><div class="tt"><h2 id="u85VT">'+esc(name)+'</h2><small>現場參觀模式'+(en?'・'+esc(en):'')+'</small></div></header>'
   +'<div class="u85-vb">'+(c.k&&typeof v85AttrFig==="function"?v85AttrFig(c.k):'')
   +sec(1,'進門前：參拜規則',(rules.length||et||chk.length)?((rules.length?'<ul>'+rules.map(r=>'<li>'+esc(r)+'</li>').join("")+'</ul>':'')+(et?'<p>'+esc(et)+'</p>':'')+(chk.length?'<ul>'+chk.map(x=>'<li class="v80-chk-'+x.level+'">'+esc(x.msg)+'</li>').join("")+'</ul>':'')+(c.tp?'<div class="row"><button class="ghost" data-u85vgo="1" data-v80tp="go|'+esc(c.tp.id)+'">完整規則與來源</button></div>':'')):'<p class="muted">這裡沒有特別的參拜規則資料；進入宗教場所時，仍請衣著端莊、留意現場告示。</p>')
   +sec(2,'神祇與故事',((c.s&&c.s.deity)||(c.g&&c.g.deity)?'<p>'+esc((c.s&&c.s.deity)||(c.g&&c.g.deity))+'</p>':'')+(c.s&&c.s.myth?'<p>'+esc(c.s.myth)+'</p>':'')
     +(L.length?'<div class="u85-chips">'+L.map(([id,zh])=>'<button class="ghost" data-u85vgo="1" data-v74ent="'+esc(id)+'">'+(id.indexOf("myth:")===0?'故事：':'')+esc(zh)+'</button>').join("")+'</div>':'')
     +(!L.length&&!(c.s&&c.s.myth)&&!((c.s&&c.s.deity)||(c.g&&c.g.deity))?'<p class="muted">這裡還沒有連結的神祇或故事。</p>':''))
   +sec(3,'語音導覽',v80SpeechOk()?'<p class="muted" style="font-size:13px">用手機內建的中文語音朗讀這裡的介紹，約 '+mins+' 分鐘。不需要網路，但聲音由手機決定。</p><div class="u85-tts"><button class="primary" data-u85tts="play">播放</button><button class="ghost" data-u85tts="pause">暫停</button><button class="ghost" data-u85tts="resume">繼續</button><button class="ghost" data-u85tts="stop">停止</button></div><p class="u85-st" id="u85TtsSt" aria-live="polite"></p>'
     :'<p class="muted">這個瀏覽器不支援語音朗讀。可以直接閱讀下方「詳細介紹」。</p>')
   +sec(4,'問導遊',asks.length?'<div class="u85-ask">'+asks.map((q,i)=>'<label class="'+(A[i]?'on':'')+'"><input type="checkbox" data-u85ask="'+i+'"'+(A[i]?' checked':'')+'><span>'+esc(q)+'</span></label>').join("")+'</div><p class="muted" style="font-size:12px;margin:6px 0 0">問過的勾起來，會記住。</p>':'<p class="muted">這裡沒有準備好的問題；可以問導遊：這裡最重要的節日是什麼？當地人通常怎麼參拜？</p>')
   +sec(5,'拍照','<p class="muted" style="font-size:13px" id="u85PhN">這個地方已有 '+nPh+' 張照片（只存在這台手機）。</p><div class="row"><button class="primary" data-u85cam="1"'+(window.indexedDB?'':' disabled')+'>拍一張</button><button class="ghost" data-u85vgo="1" data-go="sub" data-sub="media">看我的照片</button></div><input id="u85Cam" type="file" accept="image/*" capture="environment" hidden aria-hidden="true" tabindex="-1"><p class="u85-st" id="u85CamSt" aria-live="polite"></p><p class="muted" style="font-size:12px">清真寺、部分神殿內部禁止拍照，請先看規則或問導遊。</p>')
   +sec(6,'學習筆記','<label for="u85Note" class="muted" style="font-size:13px">看到、聽到、想到的都可以寫下來；會自動儲存。</label><textarea id="u85Note" data-u85note="1" placeholder="例如：導遊說這裡每天傍晚會……">'+esc(note.text||"")+'</textarea><p class="u85-st" id="u85NoteSt" aria-live="polite">'+(note.at?'上次儲存 '+esc(v80DT(note.at)):'')+'</p>')
   +sec(7,'詳細介紹','<details><summary>歷史、建築、宗教哲學與現場學習</summary>'+v81xDetail(c.k,c.text).replace(/^\s*<figure[\s\S]*?<\/figure>/,"").replace(/<div class="row">[\s\S]*$/,"")+'</details>')
   +'</div><div class="u85-ft"><button type="button" data-u85done="1" class="'+(done?'on':'')+'" aria-pressed="'+done+'">'+(done?'✓ 已參觀完成':'標記參觀完成')+'</button>'+(nu?'<a href="'+esc(nu)+'" target="_blank" rel="noopener">導航下一站</a>':'')+'</div>'; }
function u85Visit(key,kOnly){ const d=u85Day(); let text="", k=null;
  if(kOnly){ k=kOnly; const i=d.slots.findIndex(s=>v81xPlace(d,s[1])===k); key=i>-1?slotKey(d,i):d.id+"-pla-"+k; text=i>-1?d.slots[i][1]:(DATA.attractions[k]||{}).zh||k; }
  else { const li=document.getElementById("v81x-"+key); const inp=li&&li.querySelector("[data-slot]"); text=inp?String(inp.getAttribute("aria-label")||"").replace(/^完成：/,""):""; if(!text){ const i=d.slots.findIndex((s,j)=>slotKey(d,j)===key); if(i>-1) text=d.slots[i][1]; } k=v81xPlace(d,text); }
  u85SheetClose(); u85V=u85Ctx(d,key,text,k); u85V.y=window.scrollY; u85V.ret=document.activeElement;
  let el=document.getElementById("u85Visit"); if(!el){ el=document.createElement("div"); el.id="u85Visit"; el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true"); el.setAttribute("aria-labelledby","u85VT"); document.body.appendChild(el); }
  el.innerHTML=u85VisitHtml(u85V); el.hidden=false; el.scrollTop=0; document.body.style.overflow="hidden";
  if(typeof mediaReady!=="undefined"&&!mediaReady&&typeof mediaLoad==="function") mediaLoad().then(()=>u85PhCount());
  const b=el.querySelector("[data-u85vclose]"); if(b) b.focus(); }
function u85PhCount(){ const p=document.getElementById("u85PhN"); if(p&&u85V) p.textContent="這個地方已有 "+mediaFor("site",u85SiteId(u85V)).length+" 張照片（只存在這台手機）。"; }
function u85NoteSave(){ if(!u85V) return; const ta=document.getElementById("u85Note"); if(!ta) return; clearTimeout(u85NoteT); u85NoteT=null;
  STATE.siteNotes=STATE.siteNotes||{}; const v=ta.value; const prev=STATE.siteNotes[u85V.nk];
  if((prev&&prev.text||"")===v) return;
  if(v.trim()) STATE.siteNotes[u85V.nk]={text:v,at:new Date().toISOString(),date:u85V.d.date,place:u85V.k||"",title:u85V.a?u85V.a.zh:v81xSplit(u85V.text).name}; else delete STATE.siteNotes[u85V.nk];
  const ok=saveState("")!==false; const st=document.getElementById("u85NoteSt");
  if(!ok){ if(prev) STATE.siteNotes[u85V.nk]=prev; else delete STATE.siteNotes[u85V.nk]; if(st) st.textContent="⚠ 沒有存成功：請先複製這段文字，到「資料安全中心」看原因。"; return; }
  if(st) st.textContent="已自動儲存 "+v80HM(new Date().toISOString()); }
function u85VisitClose(){ const el=document.getElementById("u85Visit"); if(!el||el.hidden) return; u85NoteSave(); try{ if(v80SpeechOk()) speechSynthesis.cancel(); }catch(e){}
  const v=u85V; el.hidden=true; el.innerHTML=""; document.body.style.overflow=""; u85V=null;
  if(v&&v.changed&&currentTab==="itin"){ rerenderCurrent(); window.scrollTo(0,v.y||0); }
  if(v&&v.ret&&document.contains(v.ret)) try{ v.ret.focus(); }catch(e){} }
function u85Tts(cmd){ if(!u85V||!v80SpeechOk()) return; const st=document.getElementById("u85TtsSt"); const say=m=>{ if(st) st.textContent=m; };
  try{ if(cmd==="stop"){ speechSynthesis.cancel(); say("已停止"); return; } if(cmd==="pause"){ speechSynthesis.pause(); say("已暫停"); return; } if(cmd==="resume"){ speechSynthesis.resume(); say("播放中…"); return; }
    speechSynthesis.cancel(); const txt=u85Speech(u85V); const chunks=txt.match(/[^。！？]+[。！？]?/g)||[txt]; const vs=(speechSynthesis.getVoices&&speechSynthesis.getVoices())||[];
    const voice=vs.find(x=>/zh[-_](TW|Hant)/i.test(x.lang))||vs.find(x=>/^zh/i.test(x.lang))||null; let n=0;
    chunks.forEach((c,i)=>{ const u=new SpeechSynthesisUtterance(c); u.lang="zh-TW"; if(voice) u.voice=voice; u.rate=Number(STATE.phRate||0.95)||0.95; u.onend=()=>{ n++; if(n===chunks.length) say("播放完畢"); }; u.onerror=()=>say("這台手機目前無法朗讀（可能沒有中文語音）。"); speechSynthesis.speak(u); });
    say("播放中…（"+chunks.length+" 段）"); }catch(e){ say("這台手機目前無法朗讀。"); } }
function u85CamSave(file){ if(!file||!u85V) return; const st=document.getElementById("u85CamSt"); const say=m=>{ if(st) st.textContent=m; }; const v=u85V;
  if(!/^image\//.test(file.type||"image/")){ say("只接受照片檔。"); return; } if(file.size>15*1024*1024){ say("照片太大（超過 15 MB），沒有存入。"); return; }
  const now=new Date(), hm=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0"); const inTrip=FLOW_DAYS.some(f=>f.date===todayIndia());
  const name=v.a?v.a.zh:v81xSplit(v.text).name; say("照片處理中…");
  mediaRead(file).then(mediaShrink).then(r=>mediaSave({id:"m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),title:name+" "+hm,author:"均大／姿大",src:"",license:MEDIA_LICENSES[0],date:inTrip?todayIndia():"",site:u85SiteId(v),note:"現場參觀模式",data:r.data,w:r.w,h:r.h,created:now.toISOString()}))
   .then(()=>{ say("已存入「我的旅行照片」（只在這台手機）。"+(mediaMemOnly?"這個瀏覽器無法長期保存圖片，重新整理後會消失。":"")); u85PhCount(); })
   .catch(()=>say("這張照片無法讀取，沒有存入。")); }

/* ---- 延誤調整：從「目前的時間」計算；預覽後才套用；取消也先預覽 ---- */
let u85UndoDay=null;
p0Rows=function(d,minutes,locks,nowMin){ const disp=p0Display(d);
  const rows=d.slots.map((s,i)=>{ const r=p0Range(s[0]); const cur=disp[i]||{}; const locked=!!(locks&&locks[i])||P0_LOCK_RE.test(s[1]);
    const row={i,label:s[0],text:s[1],timed:!!r,locked,from:r?cur.from2:null,to:r?cur.to2:null,orig:r?[r[0],r[1]]:null,newFrom:null,newTo:null,moved:false,shifted:false};
    if(r){ const future=nowMin==null||cur.from2>=nowMin; const sh=(!locked&&future)?minutes:0; row.newFrom=cur.from2+sh; row.newTo=cur.to2+sh; row.moved=sh!==0; row.shifted=row.newFrom!==r[0]||row.newTo!==r[1]; }
    return row; });
  const conflicts=[];
  rows.forEach(R=>{ if(!R.timed||!R.moved) return;
    if(R.newTo>=1440) conflicts.push("「"+v81xSplit(R.text).name+"」調整後會超過當天 24:00，請自行確認是否改期。");
    if(R.newFrom<0) conflicts.push("「"+v81xSplit(R.text).name+"」提前後會早於當天 00:00。");
    rows.forEach(L=>{ if(L===R||!L.timed||!L.locked) return; if(L.from>=R.from&&R.newTo>L.from&&R.newFrom<L.to) conflicts.push("「"+v81xSplit(R.text).name+"」調整後可能與固定項目「"+v81xSplit(L.text).name+"」（"+p0Hm(L.from)+"）重疊，請自行決定取捨。"); }); });
  return {rows,conflicts}; };
(function(){ const f=p0Click; p0Click=function(t){
  if(t.dataset.p0Delay!==undefined) u85UndoDay=null;
  if(t.dataset.p0Apply!==undefined&&p0Pending){ const id=p0Pending.dayId, m=p0Pending.minutes, prev=STATE.shifts[id]; const d=DATA.itinerary.find(x=>x.id===id);
    const pv=p0Rows(d,m,p0Pending.locks,p0Pending.nowMin); if(!pv.rows.some(r=>r.moved)){ toast("這次預覽沒有時段會移動（都已固定或已開始），所以沒有套用。"); return; }
    f(t); const now=STATE.shifts[id];
    if(now&&now!==prev){ now.history=((prev&&(prev.history||[prev.minutes]))||[]).concat([m]); if(prev&&prev.locks) now.locks=Object.assign({},prev.locks,now.locks);
      if(saveState("")===false){ STATE.shifts[id]=prev; if(!prev) delete STATE.shifts[id]; } rerenderCurrent(); }
    return; }
  return f(t); }; })();
function u85Hist(sh){ const H=sh.history||[sh.minutes]; return H.map((m,i)=>(i?'再':'')+(m<0?'提前 '+(-m):'延後 '+m)+' 分').join("、"); }
v81xDelay=function(d){ const pend=(typeof p0Pending!=="undefined"&&p0Pending&&p0Pending.dayId===d.id)?p0Pending:null; const applied=STATE.shifts&&STATE.shifts[d.id]; const undo=u85UndoDay===d.id&&applied;
  let h='<details class="card v81x-fold v81x-delay u85-delay" id="u85Delay"'+(pend||applied?' open':'')+'><summary>行程延誤了？調整後面的時間'+(applied?'（已調整：'+esc(u85Hist(applied))+'）':'')+'</summary>'
   +'<p class="muted" style="font-size:13px;margin:4px 0 8px">先預覽、再確認。'+(d.date===todayIndia()?'今天只會移動還沒開始的時段。':'這天還沒到，會移動所有有時間的時段。')+'已購買的航班、火車與固定預約不會被改動；原始行程資料也不會被改寫。</p>';
  if(applied&&!pend) h+='<p style="margin:0 0 8px"><b>目前：</b>'+esc(u85Hist(applied))+'（'+esc(v80DT(applied.appliedAt||""))+'）</p>';
  h+='<div class="u85-dbt">'+[15,30,60,90].map(m=>'<button type="button" data-p0-delay="'+m+'">'+(applied?'再':'')+'延後 '+m+' 分</button>').join("")+'</div>'
   +'<div class="row" style="margin-top:8px"><input id="p0Custom" type="number" inputmode="numeric" step="5" placeholder="自訂分鐘（負數為提前）" aria-label="自訂分鐘" style="flex:1 1 160px"><button type="button" data-p0-delay="custom">預覽</button></div>';
  if(pend){ const pv=p0Rows(d,pend.minutes,pend.locks,pend.nowMin); const mv=pv.rows.filter(r=>r.moved).length;
    h+='<div class="u85-pv" role="region" aria-label="變更預覽"><h4>預覽：'+(applied?'在目前時間上':'')+(pend.minutes<0?'提前 '+(-pend.minutes):'延後 '+pend.minutes)+' 分鐘</h4><p class="note">會移動 '+mv+' 個時段。勾「固定」的項目不會動。還沒套用，確認後才會改。</p>'
     +'<div style="overflow-x:auto"><table class="u85-dtb"><tr><th>固定</th><th>項目</th><th>目前</th><th>預覽後</th></tr>'
     +pv.rows.map(r=>'<tr><td><input type="checkbox" data-p0-lock="'+r.i+'" aria-label="固定：'+esc(v81xSplit(r.text).name)+'"'+(r.locked?' checked':'')+(r.timed?'':' disabled')+'></td><td>'+esc(v81xSplit(r.text).name)+'</td><td>'+(r.timed?esc(p0Hm(r.from)+"–"+p0Hm(r.to)):esc(r.label))+'</td>'
       +(!r.timed?'<td class="same">時間不固定</td>':(r.moved?'<td class="mv">'+esc(p0Hm(r.newFrom)+"–"+p0Hm(r.newTo))+'</td>':'<td class="same">不變</td>'))+'</tr>').join("")+'</table></div>'
     +(pv.conflicts.length?'<div role="alert" class="v80-warn warn"><b>要注意</b><ul>'+pv.conflicts.map(c=>'<li>'+esc(c)+'</li>').join("")+'</ul></div>':'<p class="note">預覽沒有時間衝突。</p>')
     +'<div class="u85-dbt"><button type="button" class="primary" data-p0-apply="1"'+(mv?'':' disabled')+'>確認套用</button><button type="button" data-p0-cancel="1">取消預覽</button></div></div>'; }
  else if(undo){ const disp=p0Display(d);
    h+='<div class="u85-pv" role="region" aria-label="取消調整預覽"><h4>預覽：回到原本的時間</h4><p class="note">確認後，這天所有調整都會取消。</p><div style="overflow-x:auto"><table class="u85-dtb"><tr><th>項目</th><th>目前</th><th>回到</th></tr>'
     +disp.filter(x=>x.timed).map(x=>{ const r=p0Range(x.label); return '<tr><td>'+esc(v81xSplit(x.text).name)+'</td><td>'+esc(p0TimeLabel(x))+'</td>'+(x.changed?'<td class="mv">'+esc(p0Hm(r[0])+"–"+p0Hm(r[1]))+'</td>':'<td class="same">不變</td>')+'</tr>'; }).join("")+'</table></div>'
     +'<div class="u85-dbt"><button type="button" class="primary" data-u85undo="ok">確認回到原本時間</button><button type="button" data-u85undo="no">先不要</button></div></div>'; }
  else if(applied) h+='<div class="u85-dbt" style="margin-top:8px"><button type="button" class="ghost" data-u85undo="show">取消這天的調整…</button></div>';
  return h+'</details>'; };

/* ---- 掛到頁面：英雄區下方放「現在與下一站」；時間軸每個景點多一個「現場參觀」 ---- */
(function(){ const fH=v81xHero; v81xHero=function(d,idx,cn){ return fH(d,idx,null)+u85Field(d,cn); }; })();
(function(){ const fT=v81xTimeline; v81xTimeline=function(d,isToday,cn){ const h=fT(d,isToday,cn); return h.replace(/<button type="button" data-v81xd="([^"]+)"/g,(m,k)=>'<button type="button" class="u85-vbtn" data-u85visit="'+k+'">現場參觀</button>'+m); }; })();

/* ---- 事件 ---- */
document.addEventListener("click",function(ev){ const t=ev.target.closest?ev.target.closest("[data-u85q],[data-u85close],[data-u85visit],[data-u85visit-k],[data-u85vclose],[data-u85tts],[data-u85cam],[data-u85done],[data-u85undo],[data-u85vgo]"):null; if(!t) return;
  safe(()=>{
    if(t.dataset.u85q!==undefined){ ev.preventDefault(); if(t.dataset.u85q==="delay"){ const x=document.getElementById("u85Delay"); if(x){ x.open=true; x.scrollIntoView({block:"start",behavior:"smooth"}); const b=x.querySelector("summary"); if(b) b.focus(); } return; } u85Sheet(t.dataset.u85q); return; }
    if(t.dataset.u85close!==undefined){ u85SheetClose(); return; }
    if(t.dataset.u85visit!==undefined){ ev.preventDefault(); u85Visit(t.dataset.u85visit); return; }
    if(t.dataset.u85visitK!==undefined){ ev.preventDefault(); u85Visit(null,t.dataset.u85visitK); return; }
    if(t.dataset.u85vclose!==undefined){ u85VisitClose(); return; }
    if(t.dataset.u85vgo!==undefined){ u85VisitClose(); return; } /* 連到其他頁面：先關掉參觀模式（筆記已存），再交給原本的連結處理 */
    if(t.dataset.u85tts!==undefined){ u85Tts(t.dataset.u85tts); return; }
    if(t.dataset.u85cam!==undefined){ const c=document.getElementById("u85Cam"); if(c){ c.value=""; c.click(); } return; }
    if(t.dataset.u85done!==undefined&&u85V){ const k=u85V.key; const on=!STATE.done[k]; STATE.done[k]=on; if(saveState(on?"已標記參觀完成":"")===false){ STATE.done[k]=!on; return; } u85V.changed=true; t.classList.toggle("on",on); t.setAttribute("aria-pressed",String(on)); t.textContent=on?"✓ 已參觀完成":"標記參觀完成"; return; }
    if(t.dataset.u85undo!==undefined){ const d=u85Day(); const a=t.dataset.u85undo;
      if(a==="show"){ if(typeof p0Pending!=="undefined") p0Pending=null; u85UndoDay=d.id; rerenderCurrent(); setTimeout(()=>{ const x=document.getElementById("u85Delay"); if(x) x.scrollIntoView({block:"start"}); },0); return; }
      if(a==="no"){ u85UndoDay=null; rerenderCurrent(); return; }
      if(a==="ok"){ const prev=STATE.shifts[d.id]; delete STATE.shifts[d.id]; if(saveState("已回到原本的時間")===false){ STATE.shifts[d.id]=prev; return; } u85UndoDay=null; rerenderCurrent(); return; } }
  },"今日探險"); });
/* 面板裡點了其他頁面的連結：先關面板 */
document.addEventListener("click",function(ev){ const p=ev.target.closest&&ev.target.closest("#u85Sheet [data-go],#u85Sheet [data-v80doc],#u85Sheet [data-pcenter-tab],#u85Sheet a[href]"); if(p) setTimeout(u85SheetClose,0); });
document.addEventListener("keydown",function(ev){ if(ev.key!=="Escape") return; const s=document.getElementById("u85Sheet"); if(s&&!s.hidden){ u85SheetClose(); return; } const v=document.getElementById("u85Visit"); if(v&&!v.hidden) u85VisitClose(); });
document.addEventListener("input",function(ev){ if(ev.target&&ev.target.id==="u85Note"){ const st=document.getElementById("u85NoteSt"); if(st) st.textContent="輸入中…"; clearTimeout(u85NoteT); u85NoteT=setTimeout(u85NoteSave,700); } });
document.addEventListener("focusout",function(ev){ if(ev.target&&ev.target.id==="u85Note") u85NoteSave(); });
document.addEventListener("change",function(ev){ const t=ev.target; if(!t) return;
  if(t.id==="u85Cam"){ const f=t.files&&t.files[0]; if(f) u85CamSave(f); return; }
  if(t.dataset&&t.dataset.u85ask!==undefined&&u85V){ STATE.visitAsk=STATE.visitAsk||{}; const A=STATE.visitAsk[u85V.nk]=Object.assign({},STATE.visitAsk[u85V.nk]); if(t.checked) A[t.dataset.u85ask]=true; else delete A[t.dataset.u85ask];
    if(saveState("")===false){ t.checked=!t.checked; return; } const l=t.closest("label"); if(l) l.classList.toggle("on",t.checked); } });
/* 換日期或換頁時關掉面板與參觀模式 */
(function(){ const fS=setTab; setTab=function(t,o){ u85SheetClose(); if(u85V) u85VisitClose(); return fS(t,o); }; })();
