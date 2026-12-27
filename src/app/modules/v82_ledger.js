/* ===== V8.2 共用帳本：需擁有者同意才開啟；花費每筆一份文件；衝突保留兩個版本讓使用者選擇 ===== */
const V82L_KEY=STORE_KEY+"-ledger";
const V82L_F=["id","kind","date","time","city","name","cat","cur","amount","rate","twd","cardTwd","method","payer","owner","ratioJun","shared","paid","refundOf","updatedAt"];
const v82L={avail:null,db:null,uid:"",owner:false,canWrite:null,meta:null,metaLoaded:false,remote:{},remoteLoaded:false,status:"",msg:"",busy:false,again:false,timer:null,showAll:false,subs:false};
function v82LCfg(){ try{ const o=JSON.parse(localStorage.getItem(V82L_KEY)||"{}"); return isPlainObj(o)?o:{}; }catch(e){ return {}; } }
function v82LCfgSet(o){ try{ localStorage.setItem(V82L_KEY,JSON.stringify(o)); return true; }catch(e){ return false; } }
/* 只同步記帳需要的欄位；備註與收據照片永遠只留在這台手機 */
function v82LNorm(d){ if(!d||typeof d!=="object") return null; const id=String(d.id||""); if(!/^[A-Za-z0-9_.-]{1,80}$/.test(id)) return null;
  const o={}; V82L_F.forEach(k=>{ const v=d[k]; o[k]=typeof v==="number"?(isFinite(v)?v:0):typeof v==="boolean"?v:String(v==null?"":v).slice(0,200); });
  ["amount","rate","twd","ratioJun"].forEach(k=>{ o[k]=Number(o[k])||0; }); o.cardTwd=(o.cardTwd===""||o.cardTwd==null)?"":(Number(o.cardTwd)||"");
  o.paid=d.paid===undefined?true:!!d.paid; o.shared=!!d.shared; if(!["spend","refund","atm","exchange"].includes(o.kind)) o.kind="spend"; o.id=id; return o; }
function v82LHash(n){ const p=Object.assign({},n); delete p.updatedAt; return v80Fnv(JSON.stringify(p)); }
function v82LRemoteClean(d){ if(!d||typeof d!=="object") return null; if(d.deleted){ const id=String(d.id||""); return /^[A-Za-z0-9_.-]{1,80}$/.test(id)?{id:id,deleted:true,h:"del",at:String(d.at||"").slice(0,40)}:null; }
  const n=v82LNorm(d); if(!n) return null; n.h=v82LHash(n); n.at=String(d.at||"").slice(0,40); n.by=String(d.by||"").slice(0,80); return n; }
function v82LScope(){ return (v82L.meta&&v82L.meta.scope==="all")?"all":"shared"; }
function v82LIn(x,scope){ return !!x&&!!x.id&&(scope==="all"||x.owner==="shared"||x.owner==="custom"); }
function v82LOn(){ return !!(v82L.meta&&v82L.meta.on); }
function v82LJoined(){ return v82LOn()&&!!v82LCfg().joined&&v82L.canWrite!==false; }
function v82LErr(e){ const c=e&&e.code; return ({permission_denied:"沒有寫入權限（用公開連結開啟的人只能看）",forbidden:"沒有寫入權限（用公開連結開啟的人只能看）",quota_exceeded:"雲端空間已滿",resource_exhausted:"操作太頻繁，稍後會再試",unavailable:"暫時無法連線",revoked:"雲端連線已中斷",not_granted:"這個開啟方式沒有共用權限"})[c]||(e&&e.message)||"未知錯誤"; }
function v82LCol(){ return v82L.db.collection("ledger"); }
function v82LMetaRef(){ return v82L.db.collection("ledgerinfo").doc("main"); }
function v82LUi(){ try{ const el=document.getElementById("v82Ledger"); if(el){ const d=document.createElement("div"); d.innerHTML=v82LCard(); if(d.firstElementChild) el.replaceWith(d.firstElementChild); } }catch(e){} }

function v82LInit(){
  if(!(window.claude&&typeof window.claude.use==="function")){ v82L.avail=false; return; }
  Promise.all([window.claude.use("db"),window.claude.use("user")]).then(a=>{ const db=a[0], user=a[1];
    if(!db||!user){ v82L.avail=false; v82LUi(); return; }
    return Promise.all([user.id(),Promise.resolve(user.isOwner?user.isOwner():false).catch(()=>false),Promise.resolve(user.can?user.can("data.write"):null).catch(()=>null)]).then(r=>{
      if(!r[0]){ v82L.avail=false; v82LUi(); return; }
      v82L.db=db; v82L.uid=r[0]; v82L.owner=!!r[1]; v82L.canWrite=(r[2]===true||r[2]===false)?r[2]:(v82L.owner?true:null); v82L.avail=true; v82LSubscribe(); v82LUi(); }); })
   .catch(()=>{ v82L.avail=false; v82LUi(); });
}
function v82LSubscribe(){ if(v82L.subs) return; v82L.subs=true; const late=setTimeout(()=>{ if(!v82L.metaLoaded){ v82L.status="error"; v82L.msg="暫時無法讀取共用帳本"; v82LUi(); } },10000);
  v82L.db.collection("ledgerinfo").onSnapshot(s=>{ const m=s.docs.find(d=>d.id==="main"); if(!m&&s.metadata&&s.metadata.fromCache) return; clearTimeout(late);
      const was=v82LOn(); v82L.meta=m?Object.assign({},m.data()):null; v82L.metaLoaded=true;
      if(was&&!v82LOn()){ const c=v82LCfg(); if(c.joined){ c.joined=false; c.pushed={}; c.conflicts={}; v82LCfgSet(c); toast("共用帳本已由擁有者停止；這台手機的花費都保留"); } }
      if(v82LJoined()) v82LReconcile(); v82LUi(); },
    e=>{ clearTimeout(late); v82L.status="error"; v82L.msg=v82LErr(e); v82LUi(); });
  v82LCol().onSnapshot(s=>{ if(!s.docs.length&&s.metadata&&s.metadata.fromCache) return; const R={}; s.docs.forEach(d=>{ const x=v82LRemoteClean(Object.assign({id:d.id},d.data())); if(x) R[x.id]=x; });
      v82L.remote=R; v82L.remoteLoaded=true; if(v82LJoined()) v82LReconcile(); v82LUi(); },
    e=>{ v82L.status="error"; v82L.msg=v82LErr(e); v82LUi(); });
}
/* 依「上次同步的版本」判斷是哪一邊改的；兩邊都改了就列為衝突，兩個版本都保留 */
function v82LReconcile(){
  if(!v82L.remoteLoaded||!v82L.metaLoaded) return; const c=v82LCfg(); c.pushed=c.pushed||{}; c.conflicts=c.conflicts||{}; const P=c.pushed, C=c.conflicts, R=v82L.remote;
  const E=STATE.expenses=STATE.expenses||[]; let add=0, upd=0, del=0;
  Object.keys(R).forEach(id=>{ if(C[id]) return; const r=R[id]; const i=E.findIndex(x=>x&&x.id===id); const L=i>-1?E[i]:null; const ln=L?v82LNorm(L):null; const lh=ln?v82LHash(ln):null;
    if(r.deleted){ if(!L){ delete P[id]; return; } if(!v82LIn(L,v82LScope())){ delete P[id]; return; } if((c.restored||{})[id]) return; if(P[id]&&P[id]===lh){ E.splice(i,1); delete P[id]; del++; return; } if(!P[id]&&!v82LIn(L,v82LScope())) return; if(P[id]==="del") return; C[id]={remote:null,at:new Date().toISOString()}; return; }
    if(!L){ if(P[id]&&P[id]!=="del") return; const n=Object.assign({},r); delete n.h; delete n.at; delete n.by; E.push(n); P[id]=r.h; add++; return; }
    if(lh===r.h){ P[id]=r.h; return; }
    if(P[id]===lh){ const keep={note:L.note,receiptDoc:L.receiptDoc}; const n=Object.assign({},r); delete n.h; delete n.at; delete n.by; E[i]=Object.assign(n,keep.note?{note:keep.note}:{},keep.receiptDoc?{receiptDoc:keep.receiptDoc}:{}); P[id]=r.h; upd++; return; }
    if(P[id]===r.h) return; /* 只有這台改了：等一下上傳 */
    C[id]={remote:r,at:new Date().toISOString()}; });
  v82LCfgSet(c);
  if(add||upd||del){ if(saveState("")===false){ v82L.status="error"; v82L.msg="這台手機儲存失敗，共用帳本的更新還沒存進來"; v82LUi(); return; }
    toast("共用帳本："+[add?"新增 "+add+" 筆":"",upd?"更新 "+upd+" 筆":"",del?"刪除 "+del+" 筆":""].filter(Boolean).join("、")); try{ if(currentTab==="budget"||(currentTab==="sub"&&currentSub==="expenses")||currentTab==="home") rerenderCurrent(); }catch(e){} }
  v82LSchedule(); }
function v82LSchedule(){ if(!v82LJoined()||!v82L.avail) return; clearTimeout(v82L.timer); v82L.timer=setTimeout(()=>v82LPush(),1500); }
function v82LPush(){
  if(!v82LJoined()||!v82L.remoteLoaded) return Promise.resolve(false);
  if(v82L.busy){ v82L.again=true; return Promise.resolve(false); } v82L.busy=true; v82L.status="syncing"; v82LUi();
  const c=v82LCfg(); const P=Object.assign({},c.pushed||{}), C=c.conflicts||{}, R=v82L.remote, scope=v82LScope(), now=new Date().toISOString(); const jobs=[]; const seen={};
  (STATE.expenses||[]).forEach(x=>{ if(!v82LIn(x,scope)) return; const n=v82LNorm(x); if(!n||C[n.id]) return; seen[n.id]=1; const h=v82LHash(n); const r=R[n.id];
    if(r&&!r.deleted&&r.h===h){ P[n.id]=h; return; }
    if(r&&r.deleted){ if((c.restored||{})[n.id]) jobs.push({id:n.id,data:Object.assign(n,{h:h,by:v82L.uid,at:now}),h:h,restored:1}); return; }
    if(r&&P[n.id]&&P[n.id]!==r.h) return; /* 對方也改了：交給比對 */
    jobs.push({id:n.id,data:Object.assign(n,{h:h,by:v82L.uid,at:now}),h:h}); });
  Object.keys(P).forEach(id=>{ if(seen[id]||C[id]||P[id]==="del") return; const r=R[id]; if(!r||r.deleted){ delete P[id]; return; }
    if(r.h===P[id]) jobs.push({id:id,data:{id:id,deleted:true,at:now,by:v82L.uid},h:"del"}); });
  const done=[]; let chain=Promise.resolve(); jobs.forEach(j=>{ chain=chain.then(()=>v82LCol().doc(j.id).set(j.data)).then(()=>{ done.push(j); }); });
  return chain.then(()=>{ v82L.status="ok"; v82L.msg=""; v82L.lastAt=now; return true; },e=>{ v82L.status="error"; v82L.msg=v82LErr(e); if(e&&(/permission|denied|forbidden|not_granted/i.test(String(e.code||"")+" "+String(e.message||"")))) v82L.canWrite=false; else { clearTimeout(v82L.timer); v82L.timer=setTimeout(()=>v82LPush(),30000); } return false; })
   .then(ok=>{ const c2=v82LCfg(); c2.pushed=c2.pushed||{}; Object.keys(P).forEach(id=>{ if(P[id]!==(c.pushed||{})[id]) c2.pushed[id]=P[id]; }); Object.keys(c.pushed||{}).forEach(id=>{ if(!(id in P)) delete c2.pushed[id]; }); done.forEach(j=>{ if(j.h==="del") delete c2.pushed[j.id]; else c2.pushed[j.id]=j.h; if(j.restored&&c2.restored) delete c2.restored[j.id]; }); if(ok) c2.lastAt=now; v82LCfgSet(c2); v82L.busy=false; v82LUi(); if(v82L.again){ v82L.again=false; v82LSchedule(); } return ok; });
}
function v82LEnable(){ const ok=document.getElementById("v82LOk"); if(!ok||!ok.checked){ showError("請先勾選同意，才會開啟共用帳本。"); return; }
  const scope=(document.querySelector('input[name="v82LScope"]:checked')||{}).value==="all"?"all":"shared";
  v82LMetaRef().set({on:true,scope:scope,at:new Date().toISOString(),by:v82L.uid}).then(()=>{ const c=v82LCfg(); c.joined=true; c.consentAt=new Date().toISOString(); c.pushed=c.pushed||{}; c.conflicts=c.conflicts||{}; v82LCfgSet(c);
    v82L.meta={on:true,scope:scope}; toast("已開啟共用帳本"); v82LReconcile(); v82LUi(); }).catch(e=>showError("開啟共用帳本失敗："+v82LErr(e))); }
function v82LJoin(){ const ok=document.getElementById("v82LOk"); if(!ok||!ok.checked){ showError("請先勾選同意，才會加入共用帳本。"); return; }
  const c=v82LCfg(); c.joined=true; c.consentAt=new Date().toISOString(); c.pushed={}; c.conflicts={}; v82LCfgSet(c); toast("已加入共用帳本"); v82LReconcile(); v82LUi(); }
function v82LLeave(){ const c=v82LCfg(); c.joined=false; c.pushed={}; c.conflicts={}; v82LCfgSet(c); toast("這台手機已停止同步；花費都保留"); v82LUi(); }
function v82LScopeSet(s){ if(!v82L.owner) return; const m=Object.assign({},v82L.meta||{},{scope:s==="all"?"all":"shared",at:new Date().toISOString(),by:v82L.uid});
  v82LMetaRef().set(m).then(()=>{ v82L.meta=m; toast(s==="all"?"共用範圍：全部花費":"共用範圍：只有共同花費"); v82LSchedule(); v82LUi(); }).catch(e=>showError("更改範圍失敗："+v82LErr(e))); }
function v82LStop(){ if(!v82L.owner) return Promise.resolve(false); v80Busy("正在停止共用並刪除雲端上的共用帳本…");
  return v82LMetaRef().set({on:false,at:new Date().toISOString(),by:v82L.uid}).then(()=>v82LCol().get()).then(s=>{ let ch=Promise.resolve(); s.docs.forEach(d=>{ ch=ch.then(()=>v82LCol().doc(d.id).delete()); }); return ch; })
   .then(()=>{ const c=v82LCfg(); c.joined=false; c.pushed={}; c.conflicts={}; v82LCfgSet(c); v82L.meta={on:false}; v80Busy(""); toast("已停止共用，雲端上的共用帳本已刪除；這台手機的花費不受影響"); v82LUi(); return true; })
   .catch(e=>{ v80Busy(""); showError("停止共用失敗："+v82LErr(e)+"。雲端上的資料可能還在，請再按一次。"); v82LUi(); return false; }); }
function v82LResolve(id,how){ const c=v82LCfg(); c.pushed=c.pushed||{}; const k=(c.conflicts||{})[id]; if(!k) return; const E=STATE.expenses=STATE.expenses||[]; const i=E.findIndex(x=>x&&x.id===id); const L=i>-1?E[i]:null; const r=k.remote?v82LRemoteClean(k.remote):null; const now=new Date().toISOString();
  const strip=o=>{ const n=Object.assign({},o); delete n.h; delete n.at; delete n.by; return n; };
  const setP=(h)=>{ const c2=v82LCfg(); c2.pushed=c2.pushed||{}; if(h) c2.pushed[id]=h; else delete c2.pushed[id]; v82LCfgSet(c2); };
  let job=()=>Promise.resolve();
  const writeLocal=()=>{ const n=v82LNorm(E.find(x=>x&&x.id===id)); if(!n) return Promise.resolve(); const h=v82LHash(n); return v82LCol().doc(id).set(Object.assign(n,{h:h,by:v82L.uid,at:now})).then(()=>setP(h)); };
  if(how==="theirs"){ if(!r){ if(i>-1) E.splice(i,1); delete c.pushed[id]; } else { const n=strip(r); if(L&&L.note) n.note=L.note; if(L&&L.receiptDoc) n.receiptDoc=L.receiptDoc; if(i>-1) E[i]=n; else E.push(n); c.pushed[id]=r.h; } }
  else if(how==="both"&&r&&L){ const n=strip(r); n.id=id+"-2"; n.updatedAt=now; E.push(n); job=writeLocal; }
  else job=L?writeLocal:()=>v82LCol().doc(id).set({id:id,deleted:true,at:now,by:v82L.uid}).then(()=>setP(null));
  delete c.conflicts[id];
  if(saveState(how==="theirs"?"已改用共用帳本的版本":how==="both"?"兩筆都保留":"保留這台手機的版本")===false){ showError("儲存失敗，請再試一次；兩個版本都還在。"); return; }
  v82LCfgSet(c); job().catch(e=>showError("上傳共用帳本失敗："+v82LErr(e))).then(()=>{ v82LSchedule(); v82LUi(); }); v82LUi(); try{ rerenderCurrent(); }catch(e){} }
function v82LRowTxt(x){ if(!x) return "（已刪除）"; return (x.date||"").slice(5).replace("-","/")+"　"+(x.name||x.cat||"未命名")+"　"+(x.cur||"")+" "+(Number(x.amount)||0).toLocaleString()+"（"+v80Ntd(v80Val(x))+"）　"+(x.payer||"付款人未填"); }
function v82LCard(){
  const c=v82LCfg(); const head='<div class="card v82-ledger" id="v82Ledger">';
  if(v82L.avail===false) return head+'<details><summary><b>共用帳本</b><span class="muted">　需用網頁連結開啟並登入 Claude</span></summary><p class="muted" style="font-size:13px">下載到手機的檔案沒有共用功能。花費仍會正常存在這台手機。</p></details></div>';
  if(!v82L.avail||!v82L.metaLoaded) return head+'<p class="muted" style="margin:0;font-size:13px">共用帳本：'+(v82L.status==="error"?esc(v82L.msg||"無法讀取"):"檢查中…")+'</p></div>';
  const scopeTxt=v82LScope()==="all"?"全部花費":"只有共同花費";
  const who='<p class="muted" style="font-size:13px;line-height:1.8">誰看得到：網頁分享設成「知道連結的任何人」時，<b>有網址並登入 Claude 的人都看得到</b>，但只有你能修改；若改成「只有你」並用 email 邀請姿大「可編輯」，就只有你們兩人看得到，兩人都能記帳。只上傳日期、名稱、分類、金額、匯率、付款人與分攤；<b>備註和收據照片不會上傳</b>。</p>';
  if(!v82LOn()){
    if(!v82L.owner) return head+'<p class="muted" style="margin:0;font-size:13px">共用帳本尚未開啟。這裡的花費只存在這台手機。</p></div>';
    return head+'<details'+(c.openSetup?' open':'')+'><summary><b>共用帳本（選用，需你同意）</b><span class="muted">　尚未開啟</span></summary>'
      +'<p style="font-size:14px;line-height:1.8">開啟後，你記的花費會存到這個網頁的共用空間，其他人打開同一個網址就能看到同一份帳本。</p>'+who
      +'<fieldset class="v82-scope"><legend>要共用哪些花費</legend><label><input type="radio" name="v82LScope" value="shared" checked> 只有共同花費（分攤設為共同或自訂比例）</label><label><input type="radio" name="v82LScope" value="all"> 全部花費（包含兩人的個人花費）</label></fieldset>'
      +'<label class="v80-chk"><input type="checkbox" class="check" id="v82LOk"><span>我同意把上述花費保存到共用空間，並了解有權限的人都看得到；隨時可以停止並刪除。</span></label>'
      +'<div class="row"><button class="primary" data-v82l="enable">開啟共用帳本</button></div></details></div>';
  }
  const R=v82L.remote; const live=Object.values(R).filter(x=>!x.deleted);
  if(v82LJoined()){
    const conf=Object.keys(c.conflicts||{}); const st=v82L.status==="syncing"?"同步中…":v82L.status==="error"?"尚未同步（"+esc(v82L.msg)+"）":"已同步"+(c.lastAt?"（"+esc(v80DT(c.lastAt))+"）":"");
    let h=head+'<details'+(conf.length?' open':'')+'><summary><b>共用帳本</b><span class="muted">　'+st+' · '+live.length+' 筆 · '+scopeTxt+'</span></summary>'+who;
    if(conf.length) h+='<div class="v82-conf"><b>有 '+conf.length+' 筆兩邊都改過，兩個版本都保留著，請選擇：</b>'+conf.map(id=>{ const k=c.conflicts[id]; const L=(STATE.expenses||[]).find(x=>x&&x.id===id);
      return '<div class="v82-cf"><div><span class="muted">這台手機</span>　'+esc(v82LRowTxt(L))+'</div><div><span class="muted">共用帳本</span>　'+esc(v82LRowTxt(k.remote))+'</div><div class="row"><button data-v82l="mine|'+esc(id)+'">保留這台的</button><button data-v82l="theirs|'+esc(id)+'">改用共用帳本的</button>'+(L&&k.remote?'<button data-v82l="both|'+esc(id)+'">兩筆都保留</button>':'')+'</div></div>'; }).join("")+'</div>';
    if(v82L.owner) h+='<div class="row" style="margin-top:6px"><span class="muted" style="font-size:13px">共用範圍</span><button class="'+(v82LScope()==="shared"?"primary":"ghost")+'" data-v82l="scope|shared">只有共同花費</button><button class="'+(v82LScope()==="all"?"primary":"ghost")+'" data-v82l="scope|all">全部花費</button></div>'
      +'<div class="row"><button class="ghost" data-v82l="stop" style="color:#9a2d1b">停止共用並刪除雲端上的共用帳本</button></div><p class="muted" style="font-size:12px">停止後，這台手機的花費全部保留。</p>';
    else h+='<div class="row"><button class="ghost" data-v82l="leave">這台手機停止同步</button></div>';
    return h+'</details></div>';
  }
  if(v82L.canWrite!==false){
    return head+'<details open><summary><b>共用帳本已開啟</b><span class="muted">　'+live.length+' 筆 · '+scopeTxt+'</span></summary>'
      +'<p style="font-size:14px;line-height:1.8">加入後，這台手機的花費會和共用帳本雙向同步。兩邊都改過的同一筆，會兩個版本都保留讓你選擇，不會直接覆蓋。</p>'+who
      +'<label class="v80-chk"><input type="checkbox" class="check" id="v82LOk"><span>我同意這台手機加入共用帳本。</span></label><div class="row"><button class="primary" data-v82l="join">加入共用帳本</button></div>'+v82LList(live,true)+'</details></div>';
  }
  return head+'<h3 style="margin-top:0">共用帳本（唯讀）</h3><p class="muted" style="font-size:13px">這是旅行者公開的花費紀錄，'+scopeTxt+'。你可以看，不能修改；你自己在這頁記的花費只存在你的手機。</p>'+v82LList(live,false)+'</div>';
}
function v82LList(live,small){ if(!v82L.remoteLoaded) return '<p class="muted">讀取中…</p>'; if(!live.length) return '<p class="muted">共用帳本目前沒有花費。</p>';
  const sp=live.filter(x=>x.kind!=="atm"&&x.kind!=="exchange"&&x.paid); const tot=sp.reduce((a,x)=>a+v80Val(x),0);
  const by={}; live.slice().sort((a,b)=>String(b.date+b.time).localeCompare(String(a.date+a.time))).forEach(x=>{ (by[x.date]=by[x.date]||[]).push(x); });
  const days=Object.keys(by); const lim=v82L.showAll?days.length:Math.min(days.length,small?2:5);
  return '<div class="v82-tot"><span class="muted">總支出（不含 ATM 與換匯）</span><b>'+v80Ntd(tot)+'</b><span class="muted">'+sp.length+' 筆</span></div>'
   +days.slice(0,lim).map(d=>'<div class="v82-day"><b>'+esc(String(d).slice(5).replace("-","/"))+'</b>'+by[d].map(x=>'<div class="v82-row"><span>'+esc(x.name||x.cat||"未命名")+(x.kind==="atm"?'<em class="muted">　ATM 提款</em>':x.kind==="exchange"?'<em class="muted">　換匯</em>':x.kind==="refund"?'<em class="muted">　退款</em>':'')+'<small class="muted">'+esc([x.cat,x.city,x.payer?x.payer+" 付":""].filter(Boolean).join(" · "))+'</small></span><b>'+v80Ntd(v80Val(x))+'</b></div>').join("")+'</div>').join("")
   +(days.length>lim?'<div class="row"><button class="ghost" data-v82l="more">顯示全部 '+days.length+' 天</button></div>':''); }

(function(){
  const css=document.createElement("style"); css.textContent='.v82-ledger summary{cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;gap:4px;align-items:baseline;min-height:40px;padding:4px 0}.v82-ledger summary::-webkit-details-marker{display:none}.v82-ledger summary::after{content:"›";margin-left:auto;transform:rotate(90deg);color:#8a7a68}.v82-ledger details[open] summary::after{transform:rotate(-90deg)}'
   +'.v82-scope{border:0;padding:0;margin:8px 0;display:grid;gap:6px}.v82-scope legend{font-weight:700;margin-bottom:4px}.v82-scope label{display:flex;gap:8px;align-items:center;min-height:40px;font-size:14px}'
   +'.v82-tot{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;padding:10px 12px;border-radius:14px;background:#F4EFE4;margin:8px 0}.v82-tot b{font-size:20px;color:#165B45}.v82-day{padding:8px 0;border-top:1px solid rgba(38,38,38,.08)}.v82-day>b{font-size:13px;color:#B54708}'
   +'.v82-row{display:flex;justify-content:space-between;gap:10px;padding:6px 0;font-size:14px}.v82-row span{display:flex;flex-direction:column;min-width:0}.v82-row small{font-size:12px}.v82-row b{white-space:nowrap}'
   +'.v82-conf{margin:8px 0;padding:10px;border-radius:14px;background:#FBF0D9}.v82-cf{padding:8px 0;border-top:1px solid rgba(38,38,38,.1);font-size:13px;line-height:1.7}'
   +'body.dark .v82-tot{background:#22302A}body.dark .v82-tot b{color:#9ED8BD}body.dark .v82-conf{background:#3A2E1A}body.dark .v82-day{border-color:rgba(255,255,255,.1)}';
  document.head.appendChild(css);
  const fP=v80ExpPage; v80ExpPage=function(){ const h=fP(); try{ const t=document.createElement("template"); t.innerHTML=h; const R=t.content; const anchor=R.querySelector("#v80ExpCard")||[...R.children].find(x=>x.tagName==="H2"); const d=document.createElement("template"); d.innerHTML=v82LCard(); if(anchor) anchor.after(d.content); else R.prepend(d.content); return [...R.childNodes].map(n=>n.nodeType===1?n.outerHTML:(n.textContent||"")).join(""); }catch(e){ return v82LCard()+h; } };
  const fS=saveState; saveState=function(){ const r=fS.apply(this,arguments); if(r!==false) try{ v82LSchedule(); }catch(e){} return r; };
  document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v82l]"); if(!b) return; ev.preventDefault(); const [a,arg]=b.dataset.v82l.split("|");
    if(a==="enable") v82LEnable(); else if(a==="join") v82LJoin(); else if(a==="leave") v82LLeave(); else if(a==="scope") v82LScopeSet(arg);
    else if(a==="stop") twoStepConfirm(b,"v82-stop",()=>v82LStop()); else if(a==="more"){ v82L.showAll=true; v82LUi(); }
    else if(a==="mine"||a==="theirs"||a==="both") v82LResolve(arg,a); });
  window.addEventListener("online",()=>{ if(v82LJoined()) v82LSchedule(); });
  setTimeout(()=>{ try{ v82LInit(); }catch(e){} },0);
})();

/* 復原刪除：標記為「這台手機刻意復原」，同步時以這台為準，不當成衝突 */
function v82LMarkRestored(id){ const c=v82LCfg(); if(!c.joined) return; c.restored=c.restored||{}; c.restored[id]=1; v82LCfgSet(c); }
