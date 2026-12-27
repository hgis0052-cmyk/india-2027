/* ===== V8.3 第二批｜行前準備中心
   1. 最上面只放「最需要先做」的 3–5 件事（依逾期、期限、優先順序自動挑選）。
   2. 六大分類保留，預設全部收合，標題上直接看到件數與最近的期限。
   3. 每一項都看得到：負責人、完成狀態、預訂狀態、期限。
   4. 同一筆預訂與待辦共用資料：門票詳情、私人導遊的「已確認」、住宿頁、預訂中心，任何一邊改了，另一邊就跟著改，不用勾兩次。
   只改介面與同步，不刪除、不重設任何待辦或預訂資料。 */
document.head.insertAdjacentHTML("beforeend",'<style id="u84Prep">'
 +'.u84-top{margin:0 0 14px;border:1px solid var(--ds-line);border-radius:var(--ds-r-l);background:var(--ds-surface);overflow:hidden}'
 +'.u84-top>header{display:flex;align-items:baseline;gap:8px;padding:12px 14px 4px}.u84-top>header h3{margin:0;font-size:17px;color:var(--ds-ink)}.u84-top>header span{font-size:13px;color:var(--ds-ink2)}'
 +'.u84-top .v81-list{padding:0 10px 4px}.u84-top .v81-row:last-child{border-bottom:0}.u84-top p.u84-ok{margin:4px 14px 12px;font-size:15px;color:var(--ds-ok)}'
 +'.u84-m{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;margin-top:4px}'
 +'.u84-c{display:inline-flex;align-items:center;min-height:22px;padding:1px 8px;border-radius:11px;font-size:12px;line-height:1.3;border:1px solid var(--ds-line);background:var(--ds-surface2);color:var(--ds-ink2);white-space:nowrap}'
 +'.u84-c.own{border-color:#C9DCD2;background:#EEF5F1;color:#165B45}.u84-c.own.j{border-color:#F2C9A8;background:#FFF1E6;color:#9A3C06}.u84-c.own.z{border-color:#D9CCE8;background:#F5F0FA;color:#5B3D87}'
 +'.u84-c.ok{border-color:#BFDCC8;background:#EAF5EE;color:#1E6B3A}.u84-c.st{color:var(--ds-ink2)}.u84-c.bk{border-style:dashed;color:#6B4E16}'
 +'.u84-m .due{font-size:13px;color:var(--ds-ink2)}.u84-m .due.soon{color:var(--ds-accent);font-weight:600}.u84-m .due.over{color:var(--ds-bad);font-weight:700}'
 +'body.dark .u84-c{background:#22352f;border-color:var(--line);color:#D8CEBD}body.dark .u84-c.own{color:#9FD8BC}body.dark .u84-c.own.j{color:#F0B37A}body.dark .u84-c.own.z{color:#CDB8EA}body.dark .u84-c.ok{color:#9FD8A8}body.dark .u84-c.bk{color:#E7C98A}'
 +'body.dark .u84-m .due.over{color:#FF8A80}body.dark .u84-m .due.soon{color:#FFB74D}'
 +'.v81-ch .nx{font-size:12px;font-weight:600;color:var(--ds-ink2);margin-left:6px;white-space:nowrap}.v81-ch .nx.over{color:var(--ds-bad)}body.dark .v81-ch .nx.over{color:#FF8A80}'
 +'</style>');

/* ---- 待辦 ↔ 門票、導遊的對應（固定 ID，一對一） ---- */
const U84_TK={1:"K05",2:"K10",3:"K09",4:"K13",5:"K17",6:"K19",7:"K20"};
const U84_TR={0:"G05",1:"G06",2:"G08",3:"G09"};
const U84_TK_DONE=["已預訂","已付款","已使用"];
function u84TkOf(id){ for(const i in U84_TK) if(U84_TK[i]===id&&(DATA.tickets||[])[i]) return +i; return -1; }
function u84TrOf(id){ for(const i in U84_TR) if(U84_TR[i]===id&&(DATA.tours||[])[i]) return +i; return -1; }
function u84TkSt(i){ return ((STATE.ticketStatus||{})[i])||((DATA.tickets||[])[i]||{}).status||"待確認"; }
function u84TrOk(i){ return !!(((STATE.tourStatus||{})[i])||{}).ok; }
function u84Back(t){ return t.v81prev&&t.v81prev!=="已完成"?t.v81prev:(t.link||t.cat==="機票與火車"||t.cat==="包車與導遊"?"待確認":"尚未處理"); }

/* 完成狀態：門票已預訂／已付款／已使用，或導遊已確認，對應的待辦就算完成 */
(function(){ const f=pIsDone; pIsDone=function(t){ if(f(t)) return true; if(!t||t.status==="不適用") return false;
  const k=u84TkOf(t.id); if(k>-1&&U84_TK_DONE.indexOf(u84TkSt(k))>-1) return true;
  const r=u84TrOf(t.id); if(r>-1&&u84TrOk(r)) return true; return false; }; })();

/* 在待辦勾選：門票或導遊的狀態一起改 */
(function(){ const f=v81Toggle; v81Toggle=function(id){ const t=pTaskById(id); if(!t) return f(id);
  const k=u84TkOf(id), r=u84TrOf(id); if((k<0&&r<0)||v81Locked(t)||(t.link&&t.link.kind==="hotel")||v81Booking(t)) return f(id);
  const done=pIsDone(t);
  if(k>-1){ const cur=u84TkSt(k); STATE.ticketStatus=STATE.ticketStatus||{};
    if(done){ if(cur==="已付款"||cur==="已使用"){ toast("這張門票已付款或已使用，請到「門票詳情」修改狀態。"); return; }
      if(U84_TK_DONE.indexOf(cur)>-1){ const d=(DATA.tickets[k]||{}).status; STATE.ticketStatus[k]=d&&U84_TK_DONE.indexOf(d)<0?d:"待確認"; } }
    else if(U84_TK_DONE.indexOf(cur)<0) STATE.ticketStatus[k]="已預訂"; }
  if(r>-1){ STATE.tourStatus=STATE.tourStatus||{}; STATE.tourStatus[r]=Object.assign({},STATE.tourStatus[r],{ok:!done}); }
  if(done) pSetStatus(t,u84Back(t)); else { t.v81prev=t.status; pSetStatus(t,"已完成"); }
  v81Commit(done?(k>-1?"已移回待辦，門票狀態也改回「待確認」":"已移回待辦，導遊改回未確認"):(k>-1?"已完成，門票狀態同時改為「已預訂」":"已完成，導遊同時標為已確認")); }; })();

/* 在門票詳情或私人導遊頁改狀態：待辦一起改 */
function u84Sync(id,on){ const t=pTaskById(id); if(!t||v81Locked(t)||t.status==="不適用") return false;
  if(on&&t.status!=="已完成"){ t.v81prev=t.status; pSetStatus(t,"已完成"); return true; }
  if(!on&&t.status==="已完成"){ pSetStatus(t,u84Back(t)); return true; } return false; }
document.addEventListener("change",function(e){ const el=e.target; if(!el||!el.dataset) return; let ch=false;
  if(el.dataset.status==="ticket"&&U84_TK[el.dataset.id]) ch=u84Sync(U84_TK[el.dataset.id],U84_TK_DONE.indexOf(el.value)>-1);
  else if(el.dataset.tourOk!==undefined&&U84_TR[el.dataset.tourOk]) ch=u84Sync(U84_TR[el.dataset.tourOk],!!el.checked);
  if(ch){ try{ pSave(); }catch(x){} toast("行前準備的對應待辦已一起更新"); } });

/* ---- 每一項的負責人、完成狀態、預訂狀態、期限 ---- */
function u84Own(t){ return t.owner==="jun"?["均大"," j"]:t.owner==="zi"?["姿大"," z"]:["共同",""]; }
function u84Book(t){ if(t.link&&t.link.kind==="hotel") return "住宿頁："+((((STATE.hotelStatus||{})[t.link.id])||{}).confirmed?"已確認":"待確認");
  const b=v81Booking(t); if(b) return "預訂："+(b.status||"待確認");
  const k=u84TkOf(t.id); if(k>-1) return "門票："+u84TkSt(k);
  const r=u84TrOf(t.id); if(r>-1) return "導遊："+(u84TrOk(r)?"已確認":"待確認"); return ""; }
function u84Meta(t,done){ const o=u84Own(t), lock=v81Locked(t); const pp=t.pp&&!done&&(t.pp.jun||t.pp.zi);
  const c=['<span class="u84-c own'+o[1]+'" title="負責人">'+o[0]+'</span>'];
  if(lock) c.push('<span class="u84-c ok">已購買</span>');
  else if(t.status==="不適用") c.push('<span class="u84-c st">不適用</span>');
  else if(done) c.push('<span class="u84-c ok">已完成'+(t.doneDate&&/^\d{4}-\d\d-\d\d$/.test(t.doneDate)?' '+v81Md(t.doneDate):'')+'</span>');
  else c.push('<span class="u84-c st">'+(pp?(t.pp.jun?'均大已完成，等姿大':'姿大已完成，等均大'):esc(t.status||"尚未處理"))+'</span>');
  const bk=u84Book(t); if(bk&&!lock) c.push('<span class="u84-c bk">'+esc(bk)+'</span>');
  const dt=v81DueTag(t,done); if(dt) c.push(dt);
  return '<div class="u84-m">'+c.join("")+'</div>'; }
v81Row=function(t){ const done=pIsDone(t), lock=v81Locked(t); const pp=t.pp&&!done&&(t.pp.jun||t.pp.zi);
  const st=lock?'true':done?'true':pp?'mixed':'false'; const det=v81Det[t.id];
  return '<div class="v81-row'+(done?' done':'')+'" id="v81r-'+esc(t.id)+'"><button class="v81-ck'+(lock?' lock':'')+'" role="checkbox" aria-checked="'+st+'" data-v81ck="'+esc(t.id)+'" aria-label="'+(done?'取消完成：':'完成：')+esc(v81Short(t))+'"><i></i></button>'
   +'<div class="v81-m"><button class="v81-nm" data-v81open="'+esc(t.id)+'" aria-expanded="'+(det?'true':'false')+'">'+esc(v81Short(t))+'</button>'+u84Meta(t,done)+'</div>'
   +(det?v81Detail(t):'')+'</div>'; };

/* ---- 最需要先做的 3–5 件 ---- */
function u84Score(t){ const d=v81DL(t); const n=d?pDays(pToday(),d):99999; const hi=t.pri==="高";
  return [n<0?0:n<=14?1:(hi&&n<=45)?2:n<=45?3:hi?4:5, n, hi?0:1]; }
function u84Urgent(){ const L=v81Tasks().filter(t=>pIsActive(t)&&!pIsDone(t)&&!v81Locked(t)).map(t=>({t,s:u84Score(t)}))
   .sort((a,b)=>a.s[0]-b.s[0]||a.s[1]-b.s[1]||a.s[2]-b.s[2]);
  const hot=L.filter(x=>x.s[0]<=3).length; return L.slice(0,Math.min(5,Math.max(3,hot))).map(x=>x.t); }
function u84Top(){ const U=u84Urgent();
  if(!U.length) return '<section class="u84-top" aria-label="最需要先做"><header><h3>最需要先做</h3></header><p class="u84-ok">目前沒有待處理的事項。</p></section>';
  return '<section class="u84-top" aria-label="最需要先做" id="u84Top"><header><h3>最需要先做（'+U.length+'）</h3><span>依逾期與期限排序</span></header><div class="v81-list">'
   +U.map(t=>v81Row(t).replace('id="v81r-'+esc(t.id)+'"','id="u84r-'+esc(t.id)+'"')).join("")+'</div></section>'; }

/* ---- 分類：預設收合；標題直接看到件數與最近期限；有篩選時自動展開有結果的分類 ---- */
v81DefaultOpen=function(){ return []; };
function u84Next(L){ const ds=L.map(v81DL).filter(Boolean).sort(); if(!ds.length) return ""; const n=pDays(pToday(),ds[0]);
  return '<span class="nx'+(n<0?' over':'')+'">'+(n<0?'有逾期':'最近 '+v81Md(ds[0]))+'</span>'; }
v81Inner=function(){ const T=v81Tasks(); const s=pStats(); const act=T.filter(pIsActive);
  const open=act.filter(t=>!pIsDone(t)), done=act.filter(pIsDone), na=T.filter(t=>!pIsActive(t));
  const filtered=open.filter(v81Filter); const fOn=!!(pFilt.owner||pFilt.q||v81OnlyDue);
  let h='';
  if(v81Undo) h+='<div class="v81-undo" role="status"><span>已刪除「'+esc(v81Short(v81Undo.t))+'」</span><button class="ghost" data-v81undo="1">復原</button></div>';
  h+='<section class="v81-prog" aria-label="完成進度"><p>已完成 <b>'+s.done+'</b> 項・還剩 <b style="color:var(--v81sf)">'+s.open+'</b> 項</p><div class="v81-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+s.pct+'" aria-label="完成率 '+s.pct+'%"><i style="width:'+s.pct+'%"></i></div></section>';
  if(!fOn) h+=u84Top();
  h+='<div class="v81-tools" id="v81list">'+(fOn?'<span class="muted" style="font-size:13px;margin-right:auto">已套用篩選</span><button class="ghost" data-v81clear="1" style="min-height:40px">清除</button>':'<span class="muted" style="font-size:13px;margin-right:auto">全部分類</span>')+v81PageMenu()+'</div>';
  if(pEdit) h+=pForm();
  V81_GROUPS.forEach(([g,c],gi)=>{ const L=v81Sort(filtered.filter(t=>v81Grp(t)===g)); const isO=v81IsOpen(g)||(fOn&&L.length>0);
    h+='<section class="v81-cat" aria-label="'+g+'"><button class="v81-ch" data-v81cat="'+g+'" aria-expanded="'+isO+'"><span class="dot" style="background:'+c+'"></span>'+g+'<span class="n">'+(L.length?L.length+' 項':'完成')+(L.length&&!isO?u84Next(L):'')+'</span><span class="chev" aria-hidden="true">›</span></button>';
    if(isO){ let last=null; h+='<div class="v81-list">';
      if(!L.length) h+='<p class="v81-empty">'+(open.some(t=>v81Grp(t)===g)?'沒有符合篩選的事項。':'這一類都完成了。')+'</p>';
      L.forEach(t=>{ const sub=v81Sub(t); if(sub&&sub!==last){ h+='<div class="v81-h4">'+esc(sub)+'</div>'; last=sub; } h+=v81Row(t); });
      h+='<div class="v81-add"><i aria-hidden="true"></i><input id="v81add-'+gi+'" data-v81addin="'+gi+'" placeholder="新增事項" aria-label="新增到'+g+'" enterkeyhint="done" autocomplete="off"><button class="ghost" data-v81add="'+gi+'">新增</button></div></div>'; }
    h+='</section>'; });
  h+='<details class="v81-fold" id="v81Done"><summary>已完成（'+done.length+'）</summary><div class="v81-list">'+(done.length?v81Sort(done).map(v81Row).join(""):'<p class="v81-empty">還沒有完成的事項。</p>')+'</div></details>';
  if(v81ShowNA) h+='<details class="v81-fold" open><summary>不適用（'+na.length+'，不計入未完成）</summary><div class="v81-list">'+(na.map(v81Row).join("")||'<p class="v81-empty">沒有。</p>')+'</div></details>';
  else if(na.length) h+='<p class="v81-note">另有 '+na.length+' 項不適用（例如果阿的交通由你們自行安排），已隱藏、不計入未完成，資料都保留。<button class="ghost" data-v81showna="1" style="min-height:36px">顯示</button></p>';
  h+='<details class="v81-fold"><summary>次要工具：行事曆、聯絡簿、重要期限</summary><div class="v81-toolgrid">'
   +[['data-ptab="calendar"','行事曆'],['data-go="sub" data-sub="contacts"','聯絡簿'],['data-ptab="milestones"','重要期限（'+(STATE.prepTasks||[]).filter(t=>t&&t.cat==="重要期限"&&pIsActive(t)&&!pIsDone(t)).length+'）'],['data-ptab="docs"','證件逐人核對'],['data-ptab="transport"','交通與住宿細節'],['data-ptab="tours"','包車與門票細節'],['data-ptab="final"','出發前 24 小時確認'],['data-go="sub" data-sub="tickets"','門票詳情'],['data-pics="1"','匯出到手機行事曆']].map(([a,l])=>'<button class="ghost" '+a+'>'+l+'</button>').join("")
   +'</div></details>';
  h+='<p class="v81-note">同一筆預訂只要勾一次：住宿頁、門票詳情、私人導遊與預訂中心的狀態都和這裡同步。資料只存在這台裝置；請定期到「資料安全中心」備份。本頁不會自動把尚未確認的預訂標為完成。</p>';
  return '<div id="v81Wrap">'+h+'</div>'; };

/* ---- 預訂中心的「包車・導遊・門票」：顯示真正的狀態（以前固定顯示預設值） ---- */
(function(){ const f=subBooking; subBooking=function(){ let h=f(); try{
  (DATA.tours||[]).forEach((t,i)=>{ const tid=U84_TR[i]; const task=tid&&pTaskById(tid); const lab=u84TrOk(i)?"已確認":(task&&pIsDone(task)?"已完成":t.status); h=u84SwapSt(h,t.need,t.status,lab); });
  (DATA.tickets||[]).forEach((t,i)=>{ const tid=U84_TK[i]; const task=tid&&pTaskById(tid); const cur=u84TkSt(i); const lab=U84_TK_DONE.indexOf(cur)>-1?cur:(task&&pIsDone(task)?"已完成":cur); h=u84SwapSt(h,t.name,t.status,lab); });
  }catch(e){} return h; }; })();
function u84SwapSt(h,name,oldSt,lab){ if(lab===oldSt) return h; const k='<span class="v81b-nm" style="font-weight:500">'+esc(name)+'</span>'; const i=h.indexOf(k); if(i<0) return h;
  const e=h.indexOf('</div>',i); if(e<0) return h; const seg=h.slice(i,e); const j=seg.lastIndexOf(v81bSt(oldSt)); if(j<0) return h;
  return h.slice(0,i)+seg.slice(0,j)+v81bSt(lab)+seg.slice(j+v81bSt(oldSt).length)+h.slice(e); }
