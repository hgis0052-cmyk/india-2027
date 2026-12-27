/* ===== V9-1 搬家匯出：把這台裝置上的全部資料打包成一個搬家檔，給 V9.0 私人雲端版匯入 =====
   原則：只讀取，不修改、不刪除任何既有資料（主資料、救援副本、照片、文件、雲端都不動）。
   匯出紀錄另存在 STORE_KEY+"-v9export"，不寫進主資料。
   搬家檔＝完整備份 ZIP 的全部內容（可直接用「匯入舊版資料」還原）＋ migration/ 資料夾：
   manifest.json（筆數、每個檔案的 SHA-256）、localstorage.json（本機原始資料逐字複製）、cloud.json（claude.ai 雲端存檔與共用帳本）。 */
const V91_KEY=STORE_KEY+"-v9export", V91_FORMAT="jz-india-2027-v9-migration";
const V91_WHO=[["jun","均大"],["zi","姿大"],["both","兩人共用這台"]];
let v91Busy=false, v91Pend=null;
function v91Rec(){ try{ const o=JSON.parse(localStorage.getItem(V91_KEY)||"{}"); return isPlainObj(o)?o:{}; }catch(e){ return {}; } }
function v91RecSet(o){ try{ localStorage.setItem(V91_KEY,JSON.stringify(o)); return true; }catch(e){ return false; } }
function v91CanSha(){ try{ return !!(window.crypto&&crypto.subtle&&typeof crypto.subtle.digest==="function"); }catch(e){ return false; } }
function v91Hash(u8){ if(v91CanSha()) return crypto.subtle.digest("SHA-256",u8).then(b=>Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join(""));
  return Promise.resolve(("00000000"+v80Crc(u8).toString(16)).slice(-8)); }
function v91Algo(){ return v91CanSha()?"SHA-256":"CRC32"; }
function v91Timeout(p,ms){ return Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error("逾時")),ms))]); }
/* 每個欄位的筆數：陣列算項目數，物件算鍵數；均大／姿大／共同分開的欄位另外列出 */
function v91Counts(S){ const out={}, detail={};
  Object.keys(S||{}).forEach(k=>{ const v=S[k];
    if(Array.isArray(v)) out[k]=v.length;
    else if(isPlainObj(v)){ const ks=Object.keys(v);
      if(ks.length&&ks.every(x=>x==="jun"||x==="zi"||x==="shared")&&ks.every(x=>isPlainObj(v[x])||Array.isArray(v[x]))){ const d={}; let n=0; ks.forEach(x=>{ d[x]=Array.isArray(v[x])?v[x].length:Object.keys(v[x]).length; n+=d[x]; }); detail[k]=d; out[k]=n; }
      else out[k]=ks.length; }
    else out[k]=(v===null||v===undefined||v===""||v===false)?0:1; });
  return {fields:out,byPerson:detail}; }
function v91LocalRaw(){ const o={}; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.indexOf(STORE_KEY)===0&&k!==V91_KEY) o[k]=localStorage.getItem(k); } }catch(e){} return o; }
function v91Cloud(){
  const out={personal:{status:"unavailable"},ledger:{status:"unavailable"}}, jobs=[];
  try{
    if(v80Cloud&&v80Cloud.avail&&v80Cloud.db&&v80Cloud.uid) jobs.push(v91Timeout(v80Col().get(),12000).then(s=>{ const docs={}; s.docs.forEach(d=>{ docs[d.id]=d.data(); });
      out.personal={status:s.docs.length?"ok":"empty",count:s.docs.length,fromCache:!!(s.metadata&&s.metadata.fromCache),docs:docs}; }).catch(e=>{ out.personal={status:"error",error:String((e&&(e.code||e.message))||e)}; }));
    else out.personal={status:v80Cloud&&v80Cloud.avail===false?"unavailable":"not-ready"};
  }catch(e){ out.personal={status:"error",error:String(e&&e.message||e)}; }
  try{
    if(typeof v82L!=="undefined"&&v82L.avail&&v82L.db) jobs.push(v91Timeout(Promise.all([v82LCol().get(),v82LMetaRef().get()]),12000).then(a=>{ const s=a[0], m=a[1], docs={}; s.docs.forEach(d=>{ docs[d.id]=d.data(); });
      out.ledger={status:s.docs.length?"ok":"empty",count:s.docs.length,fromCache:!!(s.metadata&&s.metadata.fromCache),docs:docs,meta:(m&&m.exists)?m.data():null}; }).catch(e=>{ out.ledger={status:"error",error:String((e&&(e.code||e.message))||e)}; }));
    else out.ledger={status:(typeof v82L!=="undefined"&&v82L.avail===false)?"unavailable":"not-ready"};
  }catch(e){ out.ledger={status:"error",error:String(e&&e.message||e)}; }
  return Promise.all(jobs).then(()=>out);
}
function v91Readme(man){
  const w=(V91_WHO.find(x=>x[0]===man.owner)||["",""])[1];
  return ["均大♾️姿大 INDIA 2027｜V9 搬家檔","","建立時間："+v80DT(man.exportedAt)+"　程式版本："+man.appVersion+"　裝置："+(man.device||"未命名")+"　使用者："+w,"",
   "用途：搬到 V9.0 私人雲端版時，在新 App 登入後選擇這個檔案匯入。匯入前會先顯示比較，不會覆蓋雲端上較新的資料。",
   "這個檔案同時是一份完整備份：在舊網站「資料安全中心」→「匯入舊版資料」也能還原。","",
   "內容：","- data.json、expenses.csv、photos/、documents/：與完整備份 ZIP 相同","- migration/manifest.json：每一類資料的筆數，以及每個檔案的檢查碼（"+man.checksum+"）",
   "- migration/localstorage.json：這台裝置瀏覽器內的原始資料，逐字複製（含救援副本）","- migration/cloud.json：claude.ai 雲端存檔與共用帳本（讀得到時）","",
   "隱私：這個檔案含私人花費、日誌與出生資料，請只存在自己的手機、電腦或私人雲端，不要上傳到公開網站或傳給不相關的人。"].join("\r\n");
}
/* 製作搬家檔：回傳 {u8, man, enc} */
function v91Build(owner,inc,pass){
  const need=[]; if(!mediaReady) need.push(mediaLoad()); if(!docsReady) need.push(docsLoad());
  const rawLS=v91LocalRaw();
  return Promise.all(need).then(()=>Promise.all([v80BuildZip(inc),v91Cloud()])).then(a=>v80ZipRead(a[0]).then(m=>({m:m,cloud:a[1]}))).then(o=>{
    const m=o.m; let env={}; try{ env=JSON.parse(new TextDecoder("utf-8").decode(m.get("data.json"))); }catch(e){ throw new Error("無法讀取 data.json"); }
    const lsU8=v80Utf8(JSON.stringify({storeKey:STORE_KEY,note:"逐字複製這台裝置瀏覽器內以 "+STORE_KEY+" 開頭的資料",items:rawLS}));
    const cloudU8=v80Utf8(JSON.stringify(o.cloud));
    const files=[]; m.forEach((d,name)=>{ files.push({name:name,data:d}); });
    files.push({name:"migration/localstorage.json",data:lsU8},{name:"migration/cloud.json",data:cloudU8});
    return Promise.all(files.map(f=>v91Hash(f.data).then(h=>({name:f.name,size:f.data.length,hash:h})))).then(list=>{
      const c=v91Counts(env.data||{});
      const man={format:V91_FORMAT,formatVersion:1,exportId:"m"+Date.now().toString(36)+Math.random().toString(36).slice(2,8),exportedAt:new Date().toISOString(),
        app:"均大♾️姿大 INDIA 2027",appVersion:APP_VERSION,schema:APP_SCHEMA,storeKey:STORE_KEY,device:STATE.deviceName||"",owner:owner,encrypted:!!pass,includesSensitiveDocs:!!inc,
        checksum:v91Algo(),
        counts:{fields:c.fields,byPerson:c.byPerson,labels:env.counts||{},photos:(env.photos||[]).length,documents:(env.documents||[]).length,documentsSkipped:env.docsSkipped||0,
          localStorageKeys:Object.keys(rawLS).length,cloudPersonalDocs:o.cloud.personal.count||0,ledgerDocs:o.cloud.ledger.count||0},
        cloud:{personal:o.cloud.personal.status,ledger:o.cloud.ledger.status},
        files:list};
      const manU8=v80Utf8(JSON.stringify(man,null,1));
      return v91Hash(manU8).then(mh=>{
        const out=files.concat([{name:"migration/manifest.json",data:manU8},{name:"migration/manifest.sha",data:v80Utf8(man.checksum+" "+mh+"\n")},{name:"migration/README.txt",data:v80Utf8(v91Readme(man))}]);
        const zip=v80ZipBuild(out);
        return (pass?v80Enc(zip,pass):Promise.resolve(zip)).then(u8=>({u8:u8,man:man,enc:!!pass}));
      });
    });
  });
}
/* 驗證搬家檔：檢查每個檔案的檢查碼、筆數，並與這台裝置目前的資料比較 */
function v91Verify(u8){
  return v80ZipRead(u8).then(m=>{
    const mf=m.get("migration/manifest.json"); if(!mf) throw new Error("這不是搬家檔（找不到 migration/manifest.json）。一般備份請用「匯入舊版資料」。");
    let man; try{ man=JSON.parse(new TextDecoder("utf-8").decode(mf)); }catch(e){ throw new Error("搬家檔的清單無法讀取"); }
    if(!man||man.format!==V91_FORMAT) throw new Error("這不是搬家檔（格式不符）");
    const shaTxt=m.get("migration/manifest.sha")?new TextDecoder("utf-8").decode(m.get("migration/manifest.sha")).trim().split(/\s+/):[];
    const useSha=man.checksum==="SHA-256";
    if(useSha&&!v91CanSha()) throw new Error("這個瀏覽器無法計算 SHA-256，請改用其他瀏覽器驗證");
    const h=x=>useSha?v91Hash(x):Promise.resolve(("00000000"+v80Crc(x).toString(16)).slice(-8));
    return Promise.all([h(mf)].concat((man.files||[]).map(f=>{ const d=m.get(f.name); return d?h(d).then(x=>({f:f,ok:x===f.hash&&d.length===f.size,miss:false})):Promise.resolve({f:f,ok:false,miss:true}); }))).then(r=>{
      const manOk=shaTxt.length===2&&shaTxt[1]===r[0]; const res=r.slice(1);
      const bad=res.filter(x=>!x.ok&&!x.miss).map(x=>x.f.name), miss=res.filter(x=>x.miss).map(x=>x.f.name);
      let data=null; try{ data=JSON.parse(new TextDecoder("utf-8").decode(m.get("data.json"))).data; }catch(e){}
      const fc=data?v91Counts(data).fields:{}; const want=(man.counts&&man.counts.fields)||{};
      const cntBad=Object.keys(want).filter(k=>fc[k]!==want[k]);
      const now=v91Counts(STATE).fields; const KEYS=["expenses","bookings","prepTasks","albumNotes","notes","journal","flowJournal","v74Notes","dailyNotesV73","highlights","readProg","fav","done","customPlaces"];
      const diffs=KEYS.filter(k=>(want[k]||0)!==(now[k]||0)).map(k=>[k,want[k]||0,now[k]||0]);
      return {ok:manOk&&!bad.length&&!miss.length&&!cntBad.length&&!!data,man:man,files:res.length,manOk:manOk,bad:bad,miss:miss,cntBad:cntBad,diffs:diffs};
    });
  });
}
const V91_LABEL={expenses:"花費",bookings:"預訂",prepTasks:"行前任務",albumNotes:"旅行日誌",notes:"每日筆記",journal:"日誌",flowJournal:"流日覺察日誌",v74Notes:"閱讀筆記",dailyNotesV73:"每日學習筆記",highlights:"畫重點",readProg:"閱讀進度",fav:"收藏",done:"行程完成",customPlaces:"自訂地點"};
function v91ResultHtml(r){
  if(r.err) return '<div class="v91-res bad" role="alert"><strong>驗證未通過</strong><p>'+esc(r.err)+'</p><p class="muted">這個檔案不能當作搬家檔使用。請重新製作一次搬家檔，舊資料沒有受到任何影響。</p></div>';
  const man=r.man, w=(V91_WHO.find(x=>x[0]===man.owner)||["","未指定"])[1];
  const head=r.ok?'<strong>搬家檔完整</strong><p>'+r.files+' 個檔案的檢查碼全部相符，各類筆數與清單一致。</p>':'<strong>搬家檔有問題</strong>'
    +(r.bad.length?'<p>檢查碼不符：'+esc(r.bad.slice(0,6).join("、"))+(r.bad.length>6?' 等 '+r.bad.length+' 個':'')+'</p>':'')
    +(r.miss.length?'<p>缺少檔案：'+esc(r.miss.slice(0,6).join("、"))+'</p>':'')
    +(!r.manOk?'<p>清單本身的檢查碼不符。</p>':'')+(r.cntBad.length?'<p>筆數與清單不一致：'+esc(r.cntBad.slice(0,6).join("、"))+'</p>':'')
    +'<p class="muted">請重新製作一次搬家檔。舊資料沒有受到任何影響。</p>';
  const meta='<p class="muted">建立時間 '+esc(v80DT(man.exportedAt))+'・使用者 '+esc(w)+'・照片 '+(man.counts.photos||0)+' 張・文件 '+(man.counts.documents||0)+' 份'+(man.counts.documentsSkipped?'（未含敏感文件 '+man.counts.documentsSkipped+' 份）':'')+(man.encrypted?'・已加密':'')+'</p>';
  const same=r.diffs.length?'<details><summary>和這台裝置目前的資料不完全相同（'+r.diffs.length+' 類）</summary><p class="muted">如果製作搬家檔之後又記了新資料，這是正常的；搬家前請再製作一次。</p><table class="v80-diag">'+r.diffs.map(d=>'<tr><td class="muted">'+esc(V91_LABEL[d[0]]||d[0])+'</td><td>搬家檔 '+d[1]+'・現在 '+d[2]+'</td></tr>').join("")+'</table></details>':'<p>和這台裝置目前的資料一致。</p>';
  return '<div class="v91-res '+(r.ok?'ok':'bad')+'" role="status">'+head+meta+(r.ok?same:'')+'</div>';
}
function v91Card(){
  const rec=v91Rec(), own=rec.owner||"";
  const last=rec.lastAt?'<p class="v91-last">上次製作：'+esc(v80DT(rec.lastAt))+'・'+esc((V91_WHO.find(x=>x[0]===rec.owner)||["",""])[1])+'・'+(rec.files||0)+' 個檔案・'
    +(rec.verifiedAt&&rec.verifiedId===rec.lastId?'<b class="ok">已驗證完整（'+esc(v80DT(rec.verifiedAt))+'）</b>':'<b class="warn">尚未驗證</b>')+'</p>':'';
  return '<div class="card v91" id="v91Card"><h3>V9 搬家匯出</h3>'
   +'<p style="font-size:14px;line-height:1.8">為 V9.0 私人雲端版準備：把這台裝置上的全部資料打包成一個搬家檔。<strong>只讀取，不會修改或刪除任何資料。</strong>這個檔案同時也是一份完整備份。</p>'
   +'<p class="muted" style="font-size:13px;line-height:1.8">每一台用過這個網站的手機、平板或電腦，都要各做一次。</p>'
   +'<fieldset class="v91-who"><legend>這台裝置主要是誰在用？</legend>'+V91_WHO.map(x=>'<label><input type="radio" name="v91who" value="'+x[0]+'"'+(own===x[0]?' checked':'')+'><span>'+x[1]+'</span></label>').join("")+'</fieldset>'
   +'<p class="muted" style="font-size:12px;margin-top:0">用來決定個人筆記、畫重點、閱讀進度搬到誰的私人空間。這不是登入。</p>'
   +'<label class="v80-chk"><input type="checkbox" class="check" id="v91Sens"><span>也包含護照、簽證、入境文件與保險（預設不包含；包含時必須設定密碼）</span></label>'
   +(v80CanEnc()?'<label class="j-field" style="margin:0"><span>搬家檔密碼（選填，至少 6 個字；設定後整個檔案加密，忘記密碼就無法使用）</span><input type="password" id="v91Pass" autocomplete="new-password" maxlength="64"></label>':'')
   +'<div class="row"><button class="primary" data-v91="export"'+(v91Busy?' disabled':'')+'>'+(v91Busy?'製作中…':'製作搬家檔')+'</button></div>'+last
   +'<h4 style="margin:14px 0 4px">驗證搬家檔</h4><p class="muted" style="font-size:13px;line-height:1.8">下載後，選擇剛才的檔案檢查是否完整。只讀取檔案，不會匯入。</p>'
   +'<div class="row"><label class="v80-a v80-file" tabindex="0">選擇搬家檔驗證<input type="file" class="v80-hide" accept=".zip,.enc,application/zip,application/octet-stream" data-v91file="1" aria-label="選擇搬家檔驗證"></label></div>'
   +'<div id="v91Pass2Box" hidden><label class="j-field" style="margin:0"><span>這個搬家檔有加密，請輸入密碼</span><input type="password" id="v91Pass2" autocomplete="off" maxlength="64"></label><div class="row"><button class="primary" data-v91="unlock">驗證</button></div></div>'
   +'<div id="v91Result" aria-live="polite"></div></div>';
}
function v91Refresh(){ const el=document.getElementById("v91Card"); if(!el) return; const res=document.getElementById("v91Result"); const keep=res?res.innerHTML:""; const d=document.createElement("div"); d.innerHTML=v91Card(); const n=d.firstElementChild; el.replaceWith(n); const r2=document.getElementById("v91Result"); if(r2) r2.innerHTML=keep; }
function v91Export(){
  if(v91Busy) return Promise.resolve(false);
  const sel=document.querySelector('input[name="v91who"]:checked'); const owner=sel?sel.value:"";
  if(!owner){ showError("請先選擇這台裝置主要是誰在用。"); return Promise.resolve(false); }
  const inc=!!(document.getElementById("v91Sens")||{}).checked, pass=String((document.getElementById("v91Pass")||{}).value||"");
  if(pass&&pass.length<6){ showError("搬家檔密碼至少 6 個字。"); return Promise.resolve(false); }
  if(inc&&!pass){ showError("包含護照、簽證等敏感文件時，請設定搬家檔密碼。"); return Promise.resolve(false); }
  v91Busy=true; v80Busy("正在製作搬家檔…"); v91Refresh();
  return v91Build(owner,inc,pass).then(o=>v80Out(v80Fname("V9move_"+owner,o.enc?"zip.enc":"zip"),o.u8,o.enc?"application/octet-stream":"application/zip").then(r=>{
      if(!r||!r.ok){ showError("搬家檔未完成："+((r&&r.reason)||"未知原因")+"。舊資料沒有任何變動。"); return false; }
      const rec=v91Rec(); rec.lastAt=o.man.exportedAt; rec.lastId=o.man.exportId; rec.owner=owner; rec.files=o.man.files.length+3; rec.size=o.u8.length; rec.enc=o.enc; rec.counts=o.man.counts.fields; rec.how=r.how;
      if(!v91RecSet(rec)) toast("搬家檔已"+(r.how==="delivered"?"送出":"下載")+"，但這台裝置無法記錄匯出時間");
      else toast("搬家檔已"+(r.how==="delivered"?"送出":"下載")+"。請接著按「選擇搬家檔驗證」確認檔案完整");
      return true; }))
   .catch(e=>{ showError("搬家檔製作失敗："+(e&&e.message||"未知錯誤")+"。舊資料沒有任何變動。"); return false; })
   .then(x=>{ v91Busy=false; v80Busy(""); v91Refresh(); return x; });
}
function v91Show(r){ const el=document.getElementById("v91Result"); if(el) el.innerHTML=v91ResultHtml(r);
  if(r&&r.ok&&r.man){ const rec=v91Rec(); if(rec.lastId===r.man.exportId){ rec.verifiedAt=new Date().toISOString(); rec.verifiedId=r.man.exportId; v91RecSet(rec); } v91Refresh(); } }
function v91VerifyBytes(u8){
  if(v80IsEnc(u8)){ v91Pend=u8; const b=document.getElementById("v91Pass2Box"); if(b){ b.hidden=false; const i=document.getElementById("v91Pass2"); if(i){ i.value=""; i.focus(); } } return Promise.resolve(null); }
  if(!v80IsZip(u8)) { v91Show({err:"這不是 ZIP 檔。請選擇「製作搬家檔」下載的檔案。"}); return Promise.resolve(false); }
  return v91Verify(u8).then(r=>{ v91Show(r); return r.ok; },e=>{ v91Show({err:(e&&e.message)||"無法讀取"}); return false; });
}
function v91Unlock(){ if(!v91Pend) return Promise.resolve(false); const p=String((document.getElementById("v91Pass2")||{}).value||""); if(!p){ showError("請輸入搬家檔密碼。"); return Promise.resolve(false); }
  const u8=v91Pend; return v80Dec(u8,p).then(d=>{ v91Pend=null; const b=document.getElementById("v91Pass2Box"); if(b) b.hidden=true; return v91VerifyBytes(d); },e=>{ v91Show({err:(e&&e.message)||"密碼不正確"}); return false; }); }
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v91]"); if(!b) return; const a=b.getAttribute("data-v91");
  if(a==="export"){ ev.preventDefault(); v91Export(); } else if(a==="unlock"){ ev.preventDefault(); v91Unlock(); } });
document.addEventListener("change",function(ev){ const t=ev.target; if(!t||!t.matches) return;
  if(t.matches("[data-v91file]")){ const f=t.files&&t.files[0]; t.value=""; if(!f) return; const el=document.getElementById("v91Result"); if(el) el.innerHTML='<p class="muted">正在檢查 '+esc(f.name)+'…</p>';
    v80ReadBytes(f).then(v91VerifyBytes).catch(e=>v91Show({err:(e&&e.message)||"無法讀取檔案"})); }
  else if(t.matches('input[name="v91who"]')){ const rec=v91Rec(); rec.owner=t.value; v91RecSet(rec); } });
(function(){ const f=v80SafetyPage; v80SafetyPage=function(){ const h=f(); const mk='<div class="card"><h3>下載備份</h3>'; return h.indexOf(mk)>-1?h.replace(mk,v91Card()+mk):h+v91Card(); }; })();
(function(){ const css=document.createElement("style"); css.textContent=
  '.v91 .v91-who{border:1px solid var(--ds-line,#ddd);border-radius:10px;padding:8px 12px;margin:8px 0;display:flex;flex-wrap:wrap;gap:6px 18px}'
 +'.v91 .v91-who legend{font-size:14px;font-weight:600;padding:0 4px}'
 +'.v91 .v91-who label{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:15px;flex:0 0 auto;width:auto;margin:0}'
 +'.v91 .v91-who input[type=radio]{flex:0 0 auto;width:22px;height:22px;min-height:0;min-width:0;margin:0;padding:0}'
 +'.v91 .v91-who span{white-space:nowrap}.v91 [data-v91="export"]{margin-top:10px}'
 +'.v91 .v91-last{font-size:13px;margin:8px 0 0}.v91 .v91-last .ok{color:#1d6b3a}.v91 .v91-last .warn{color:#9a5b00}'
 +'.v91-res{border-radius:10px;padding:10px 12px;margin-top:10px;font-size:14px;line-height:1.7}'
 +'.v91-res.ok{background:color-mix(in srgb,#1d6b3a 10%,transparent);border:1px solid color-mix(in srgb,#1d6b3a 35%,transparent)}'
 +'.v91-res.bad{background:color-mix(in srgb,#9a2d1b 8%,transparent);border:1px solid color-mix(in srgb,#9a2d1b 35%,transparent)}'
 +'.v91-res p{margin:4px 0}.v91-res table{margin-top:6px}';
  document.head.appendChild(css); })();
