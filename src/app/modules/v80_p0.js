/* ===== V8.0 P0 起：永久資料保存與跨版本資料繼承 =====
   原則：儲存位置 ella-india-2027-v1 永遠不變；版本號只用於程式與資料結構遷移；
   不在初始化時覆寫使用者資料；儲存失敗不得顯示成功；匯入一律先預覽、依 ID 合併。 */
const V80_ACCEPT=".json,.zip,.enc,.txt,application/json,application/zip,text/plain,application/octet-stream";
V80_LOCAL_ONLY.push("lastBackupKind");
document.head.insertAdjacentHTML("beforeend",'<style id="v80p0css">'
+'.v80-sb{font-size:12px!important;min-height:32px!important;padding:4px 9px!important;border-radius:999px!important;display:inline-flex;gap:4px;align-items:center;white-space:nowrap;line-height:1}'
+'.v80-sb.bad{background:#b3261e!important;color:#fff!important;border-color:#b3261e!important}'
+'.v80-sb .v80-sbc{opacity:.9}'
+'.v80-sb .v80-sbs{display:none}@media(max-width:380px){.v80-sb .v80-sbt,.v80-sb .v80-sbc{display:none}.v80-sb .v80-sbs{display:inline}}'
+'.v80-safe-h{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}'
+'.v80-pill{font-size:12px;border-radius:999px;padding:3px 10px;border:1px solid var(--line);white-space:nowrap;color:var(--text)!important}'
+'.v80-pill.ok{background:rgba(46,125,50,.12);border-color:rgba(46,125,50,.35)}.v80-pill.bad{background:#b3261e;color:#fff!important;border-color:#b3261e}.v80-pill.warn{background:rgba(214,140,0,.16);border-color:rgba(214,140,0,.45)}'
+'.v80-warn{border-radius:12px;padding:10px 12px;margin:8px 0;font-size:14px;line-height:1.7;border:1px solid var(--line)}'
+'.v80-warn.bad{border-color:#b3261e;background:rgba(179,38,30,.08)}.v80-warn.warn{border-color:rgba(214,140,0,.6);background:rgba(214,140,0,.10)}.v80-warn.info{background:rgba(46,125,50,.08);border-color:rgba(46,125,50,.35)}'
+'.v80-warn .row{margin-top:6px}'
+'.v80-file{position:relative;overflow:hidden;cursor:pointer}'
+'.v80-hide{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;overflow:hidden}'
+'.v80-bk{border-top:1px solid var(--line);padding:10px 0}.v80-bk:first-of-type{border-top:0}.v80-bk p{margin:6px 0 0;font-size:13px;line-height:1.7}'
+'.v80-steps{margin:6px 0 0;padding-left:20px;line-height:1.8;font-size:14px}'
+'.v80-diag td{padding:3px 8px 3px 0;vertical-align:top;font-size:13px}.v80-diag td:first-child{white-space:nowrap}'+'.v80-chk{display:flex!important;gap:10px;align-items:flex-start;color:var(--text);margin:8px 0;font-size:14px;line-height:1.6}.v80-chk input{flex:0 0 auto;margin-top:2px}'+'.v80-file{justify-content:center;text-align:center}'
+'</style>');
/* ---------- 小工具 ---------- */
function v80Pad(n){ return String(n).padStart(2,"0"); }
function v80DT(iso){ if(!iso) return ""; const d=new Date(iso); if(isNaN(d)) return String(iso); return d.getFullYear()+"-"+v80Pad(d.getMonth()+1)+"-"+v80Pad(d.getDate())+" "+v80Pad(d.getHours())+":"+v80Pad(d.getMinutes()); }
function v80HM(iso){ const d=new Date(iso); return isNaN(d)?"":v80Pad(d.getHours())+":"+v80Pad(d.getMinutes()); }
function v80Fname(kind,ext){ const d=new Date(); return "JunDa_ZiDa_"+kind+"_"+APP_VERSION+"_"+d.getFullYear()+"-"+v80Pad(d.getMonth()+1)+"-"+v80Pad(d.getDate())+"_"+v80Pad(d.getHours())+v80Pad(d.getMinutes())+"."+ext; }
function v80Utf8(s){ return new TextEncoder().encode(String(s)); }
function v80B64(u8){ let s=""; for(let i=0;i<u8.length;i+=0x8000) s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000)); return btoa(s); }
function v80DataUrlParts(u){ const m=/^data:([^;,]*)(;base64)?,(.*)$/.exec(String(u||"")); if(!m) return null; const raw=m[2]?atob(m[3]):decodeURIComponent(m[3]); const b=new Uint8Array(raw.length); for(let i=0;i<raw.length;i++) b[i]=raw.charCodeAt(i); return {mime:m[1]||"application/octet-stream",bytes:b}; }
function v80BlobBytes(b){ return new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(new Uint8Array(fr.result)); fr.onerror=()=>rej(fr.error||new Error("無法讀取檔案")); fr.readAsArrayBuffer(b); }); }
function v80SafeName(s){ return String(s||"file").replace(/[\\/:*?"<>|\u0000-\u001f]/g,"_").replace(/\s+/g," ").trim().slice(0,80)||"file"; }
function v80Ext(mime){ return ({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif","image/heic":"heic","application/pdf":"pdf"})[mime]||"bin"; }
function v80DocExt(d){ const m=/\.([A-Za-z0-9]{1,6})$/.exec(d.name||""); return "."+(m?m[1].toLowerCase():v80Ext(d.type)); }
function v80UserExp(){ return (STATE.expenses||[]).filter(x=>x&&!/^seed-/.test(String(x.id||""))); }
function v80ExpSum(){ try{ return Math.round(v80ExpTotals().total); }catch(e){ return 0; } }
function v80HasUserData(){ const S=STATE; return v80UserExp().length>0||(S.albumNotes||[]).length>0||(S.bookings||[]).length>0||(S.customPlaces||[]).length>0||(S.customPack||[]).length>0||Object.keys(S.notes||{}).length>0||Object.keys(S.journal||{}).length>0; }
function v80LastChange(){ const t=STATE.keyTimes||{}; return Object.keys(t).reduce((m,k)=>t[k]>m?t[k]:m,""); }
function v80ChangedSinceBackup(){ const c=v80LastChange(); return !!c&&(!STATE.lastBackupAt||c>STATE.lastBackupAt); }
/* ---------- 儲存狀態（由 saveState 呼叫） ---------- */
function v80SaveMark(ok,err,json){
  const now=new Date().toISOString();
  if(ok){
    v80Save=Object.assign({},v80Save,{state:"saved",at:now,okAt:now,err:""});
    try{ localStorage.setItem(V80_META_KEY,JSON.stringify({app:"均大♾️姿大 INDIA 2027",ver:APP_VERSION,schema:APP_SCHEMA,tab:V80_TAB,at:now,len:json?json.length:0,exp:(STATE.expenses||[]).length,expUser:v80UserExp().length})); }catch(e){}
    try{ v80CloudSchedule(); }catch(e){}
  } else {
    v80Save=Object.assign({},v80Save,{state:err==="blocked"?"blocked":"failed",at:now,err:err||""});
    if(Date.now()-v80LastErrAt>4000){ v80LastErrAt=Date.now();
      showError(err==="blocked"?"為保護無法讀取的原始資料，目前暫停儲存，剛才的變更尚未保存。請先到「資料安全中心」下載救援檔。":"儲存失敗：剛才的變更沒有寫入這台裝置（可能是儲存空間已滿或瀏覽器禁止儲存）。請不要關閉頁面，先到「資料安全中心」下載備份。"); }
  }
  try{ v80Badge(); v80RefreshSafe(); }catch(e){}
}
function v80StatusLine(){
  if(v80Load.blocked||v80Save.state==="blocked") return {cls:"bad",text:"⚠ 暫停儲存（保護原始資料）"};
  if(v80Save.state==="failed") return {cls:"bad",text:"⚠ 儲存失敗："+v80DT(v80Save.at)};
  if(!v80Load.ok&&v80Load.err==="storage") return {cls:"bad",text:"⚠ 這個開啟方式無法儲存"};
  if(v80Save.state==="saved") return {cls:"ok",text:"✓ 已儲存 "+v80HM(v80Save.okAt)};
  return {cls:"",text:"尚未有新變更"};
}
function v80Badge(){
  const b=document.getElementById("v80SaveBadge"); if(!b) return;
  const st=v80StatusLine(); const bad=st.cls==="bad";
  const txt=bad?(v80Save.state==="failed"?"儲存失敗":(v80Load.blocked?"暫停儲存":"無法儲存")):(v80Save.state==="saved"?"已儲存 "+v80HM(v80Save.okAt):"已就緒");
  const c=v80CloudShort();
  b.className="v80-sb"+(bad?" bad":"");
  b.innerHTML='<span aria-hidden="true">'+(bad?"⚠":"✓")+'</span><span class="v80-sbt">'+esc(txt)+'</span><span class="v80-sbs" aria-hidden="true">'+(bad?"失敗":(c&&/需合併|待同步/.test(c)?"☁!":"已存"))+'</span>'+(c?'<span class="v80-sbc">'+esc(c)+'</span>':'');
  b.setAttribute("aria-label","儲存狀態："+txt+(c?"；雲端："+c:"")+"。開啟資料安全中心");
}
/* ---------- 警示與資料安全卡（首頁、花費頁、資料安全中心） ---------- */
function v80Warnings(){
  const W=[];
  if(v80Load.err==="parse") W.push({lvl:"bad",html:'已儲存的資料無法讀取（可能損毀）。'+(v80Load.rescueKey?'原始內容已另存為救援副本，不會被覆蓋。':'無法建立救援副本，所以這次開啟期間暫停儲存。')+'<div class="row"><button class="primary" data-v80p0="rescueraw">下載救援檔</button></div>'});
  if(v80Load.err==="storage") W.push({lvl:"bad",html:'這個開啟方式不允許使用本機儲存空間（例如私密瀏覽）。你輸入的資料關閉後可能不會留下，請改用平常的開啟方式，或立即下載備份。'});
  if(v80Save.state==="failed") W.push({lvl:"bad",html:'最近一次儲存失敗（'+esc(v80DT(v80Save.at))+'）。剛才的變更可能還沒有保存，請先下載備份。'});
  v80Load.integrity.forEach(x=>W.push(x));
  if(v80Cloud.status==="conflict") W.push({lvl:"warn",html:'雲端保存有另一台裝置的較新變更（'+esc(v80DT((v80Cloud.remote||{}).at))+'）。為避免互相覆蓋，雲端同步已暫停，請先比較並合併。<div class="row"><button class="primary" data-v80p0="cloudmerge">比較並合併雲端資料</button></div>'});
  if(!v80HasUserData()&&(v80Load.fresh||v80Load.err)){
    const rm=v80Cloud.remote;
    W.push({lvl:"warn",html:'<strong>這裡目前沒有任何花費或日誌紀錄。</strong>如果你之前已經記過帳，請不要在這裡重新輸入，也不要刪除舊版本：先用當初記帳的同一種方式打開舊版本、下載備份，再按「匯入舊版資料」。'
      +(rm&&rm.expUser!==undefined?'<br>雲端保存找到你的資料：花費 '+Number(rm.expUser)+' 筆，最後保存於 '+esc(v80DT(rm.at))+'。<div class="row"><button class="primary" data-v80p0="cloudrestore">從雲端取回（先預覽）</button></div>':'')
      +'<div class="row"><button class="ghost" data-go="sub" data-sub="datasafety">看救回舊資料的步驟</button></div>'});
  }
  const p=v80Load.prevMeta, ack=v80Ack();
  if(p&&p.ver&&p.ver!==APP_VERSION&&ack!==APP_VERSION) W.push({lvl:"info",html:'已從 '+esc(p.ver)+' 更新到 '+APP_VERSION+'。更新前花費 '+Number(p.expUser||0)+' 筆，現在 '+v80UserExp().length+' 筆。建議現在下載一份備份。<div class="row"><button class="primary" data-v80p0="backup">立即備份</button><button class="ghost" data-v80p0="ack">知道了</button></div>'});
  else if(!p&&!v80Load.fresh&&v80HasUserData()&&ack!==APP_VERSION) W.push({lvl:"info",html:'資料保護已啟用：儲存位置與舊版相同，你的紀錄都在這裡。建議先下載一份備份，作為這次更新前的保險。<div class="row"><button class="primary" data-v80p0="backup">立即備份</button><button class="ghost" data-v80p0="ack">知道了</button></div>'});
  if(v80HasUserData()&&!STATE.lastBackupAt) W.push({lvl:"warn",html:'還沒有下載過任何備份。換手機、換開啟方式或清除瀏覽器資料時，沒有備份就無法救回。'});
  return W;
}
function v80Ack(){ try{ return localStorage.getItem(V80_ACK_KEY)||""; }catch(e){ return ""; } }
function v80SafeCard(where){
  const st=v80StatusLine(); const n=(STATE.expenses||[]).length, nu=v80UserExp().length;
  const lastOk=v80Save.okAt?v80DT(v80Save.okAt):((v80Load.prevMeta&&v80Load.prevMeta.at)?v80DT(v80Load.prevMeta.at)+"（上次開啟時）":"這次開啟後尚未儲存");
  const lb=STATE.lastBackupAt?v80DT(STATE.lastBackupAt)+(STATE.lastBackupKind?"（"+STATE.lastBackupKind+"）":""):"尚未備份";
  const W=v80Warnings(); const compact=where==="home";
  return '<div class="card v80-safe" id="v80Safe_'+where+'" data-v80safe="'+where+'"><div class="v80-safe-h"><strong>資料安全</strong><span class="v80-pill '+st.cls+'" role="status">'+esc(st.text)+'</span></div>'
   +'<div class="v80-kv"><span>花費紀錄</span><b>'+n+' 筆'+(n!==nu?'（含 '+(n-nu)+' 筆預設機票，待確認）':'')+'・已付合計 NT$ '+v80ExpSum().toLocaleString("en-US")+'</b>'
   +'<span>最後成功儲存</span><b>'+esc(lastOk)+'</b><span>最後備份</span><b>'+esc(lb)+(STATE.lastBackupAt&&v80ChangedSinceBackup()?'，之後有新變更':'')+'</b>'
   +'<span>雲端保存</span><b>'+esc(v80CloudLong())+'</b></div>'
   +(compact&&W.length>2?W.slice(0,2):W).map(w=>'<div class="v80-warn '+w.lvl+'">'+w.html+'</div>').join("")
   +(compact&&W.length>2?'<p class="muted" style="font-size:13px">還有 '+(W.length-2)+' 則提醒，請到資料安全中心查看。</p>':'')
   +'<div class="row"><button class="primary" data-v80p0="backup">立即備份</button><label class="v80-a v80-file" tabindex="0">匯入舊版資料<input type="file" class="v80-hide" accept="'+V80_ACCEPT+'" data-v80p0file="1" aria-label="選擇要匯入的備份檔（JSON 或 ZIP）"></label>'
   +(where==="center"?'':'<button class="ghost" data-go="sub" data-sub="datasafety">資料安全中心</button>')+'</div>'
   +(v80BusyText?'<p class="muted" style="font-size:13px" data-v80busy="1">'+esc(v80BusyText)+'</p>':'')+'</div>';
}
function v80RefreshSafe(){ document.querySelectorAll("[data-v80safe]").forEach(el=>{ const w=el.getAttribute("data-v80safe"); const d=document.createElement("div"); d.innerHTML=v80SafeCard(w); if(d.firstElementChild) el.replaceWith(d.firstElementChild); }); }
function v80Busy(t){ v80BusyText=t||""; if(t) toast(t); try{ v80RefreshSafe(); }catch(e){} }
/* ---------- 下載：成功才記錄為已備份 ---------- */
function v80Out(name,payload,mime){
  return new Promise(res=>{
    const isText=typeof payload==="string";
    if(!v73InFrame()){
      try{ const blob=new Blob([payload],{type:mime||"application/octet-stream"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>{ try{ URL.revokeObjectURL(url); }catch(e){} },4000); return res({ok:true,how:"download"}); }catch(e){}
      if(isText){ v73FileSheet(name,payload); return res({ok:true,how:"sheet"}); }
      return res({ok:false,reason:"這個瀏覽器無法下載檔案"});
    }
    v73DlInit();
    const getDl=()=>{ if(v73Dl) return Promise.resolve(v73Dl); try{ if(window.claude&&typeof window.claude.use==="function") return Promise.race([window.claude.use("downloads").then(d=>{ if(d) v73Dl=d; return d; },()=>null),new Promise(r=>setTimeout(()=>r(null),5000))]); }catch(e){} return Promise.resolve(null); };
    getDl().then(()=>{
    if(v73Dl&&typeof v73Dl.save==="function"){
      v73Dl.save({filename:name,data:new Blob([payload],{type:mime||"application/octet-stream"})}).then(r=>res({ok:true,how:r&&r.status==="delivered"?"delivered":"saved"})).catch(err=>{ const c=err&&err.code;
        if(c==="declined") return res({ok:false,reason:"已取消下載"});
        if(c==="rate_limited") return res({ok:false,reason:"已有一個下載視窗開著，請稍後再試"});
        if(isText){ v73FileSheet(name,payload); return res({ok:true,how:"sheet"}); }
        res({ok:false,reason:"下載失敗（"+(c||"未知原因")+"）"}); });
      return;
    }
    if(isText){ v73FileSheet(name,payload); return res({ok:true,how:"sheet"}); }
    res({ok:false,reason:"這個開啟方式無法下載二進位檔案，請改用輕量備份（可複製）"});
    });
  });
}
function v80AfterBackup(r,label){
  if(!r||!r.ok){ showError(label+"未完成："+((r&&r.reason)||"未知原因")+"。"); return false; }
  if(r.how==="sheet"){ v80Save.sheetLabel=label; toast("請按「複製全部」，貼到備忘錄或文字檔保存"); return true; }
  STATE.lastBackupAt=new Date().toISOString(); STATE.lastBackupKind=label; saveState();
  toast(label+(r.how==="delivered"?"已送出":"已下載")); v80RefreshSafe(); return true;
}
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest('[data-fs="copy"]'); if(!b||!v80Save.sheetLabel) return; const label=v80Save.sheetLabel; v80Save.sheetLabel=""; STATE.lastBackupAt=new Date().toISOString(); STATE.lastBackupKind=label+"（複製）"; saveState(); setTimeout(v80RefreshSafe,50); },true);
(function(){ const fE=v80Envelope; v80Envelope=function(kind){ const e=fE(kind); e.appVersion=APP_VERSION; e.storeKey=STORE_KEY; return e; }; })();
exportBackup=function(){
  let text; try{ text=JSON.stringify(v80Envelope("light"),null,2); }catch(e){ showError("無法產生備份："+e.message); return Promise.resolve(false); }
  return v80Out(v80Fname("backup","json"),text,"application/json").then(r=>v80AfterBackup(r,"輕量備份"));
};
exportFullBackup=function(){
  const inc=!!(document.getElementById("v80IncSens")||document.getElementById("v80ZipSens")||{}).checked;
  v80Busy("正在製作完整備份（JSON）…");
  const need=[]; if(!mediaReady) need.push(mediaLoad()); if(!docsReady) need.push(docsLoad());
  return Promise.all(need).then(()=>{ const ds=docsCache.filter(d=>d.blob&&(inc||!V80_SENS.includes(d.cat)));
    return Promise.all(ds.map(d=>v80BlobToDataUrl(d.blob).then(u=>{ const o=Object.assign({},d); delete o.blob; o.data=u; return o; }))).then(docs=>{
      const env=v80Envelope("full"); env.media=(mediaCache||[]).map(x=>Object.assign({},x)); env.docs=docs; env.docsSensitive=inc;
      return v80Out(v80Fname("fulljson","json"),JSON.stringify(env),"application/json"); }); })
   .then(r=>v80AfterBackup(r,"完整備份 JSON")).catch(e=>{ showError("完整備份失敗："+(e&&e.message||"檔案可能太大")+"。請先下載輕量備份。"); return false; }).then(x=>{ v80Busy(""); return x; });
};
function v80ExpCsvText(){
  const head=["編號","日期","時間","城市","名稱","類型","分類","幣別","原始金額","交易匯率","換算台幣","信用卡實際結算","計入金額","付款方式","付款人","消費歸屬","均大比例%","已付款","備註"];
  const kl=k=>(V80_KIND.find(x=>x[0]===k)||[k,k])[1], ol=o=>(V80_OWNERS.find(x=>x[0]===o)||[o,o==="pending"?"待確認":o])[1];
  const rows=(STATE.expenses||[]).map(x=>[x.id,x.date,x.time,x.city,x.name,kl(x.kind),v80Cat(x),x.cur,x.amount,x.rate,Math.round(Number(x.twd)||0),x.cardTwd,(x.kind==="atm"||x.kind==="exchange")?0:Math.round(v80Val(x)),x.method,x.payer,ol(x.owner),x.ratioJun,x.paid?"是":"否",x.note].map(csvCell).join(","));
  return "﻿"+[head.join(",")].concat(rows).join("\r\n");
}
exportExpensesCsv=function(){ return v80Out(v80Fname("expenses","csv"),v80ExpCsvText(),"text/csv;charset=utf-8").then(r=>{ if(r.ok&&r.how!=="sheet") toast("已下載花費 CSV（可用 Excel 開啟）"); else if(!r.ok) showError("CSV 未完成："+r.reason); return r.ok; }); };
/* ---------- ZIP（不壓縮、含 CRC32 校驗；可讀取一般壓縮 ZIP） ---------- */
const V80_CRC=(function(){ const t=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?(0xEDB88320^(c>>>1)):(c>>>1); t[n]=c>>>0; } return t; })();
function v80Crc(u8){ let c=0xFFFFFFFF; for(let i=0;i<u8.length;i++) c=V80_CRC[(c^u8[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
function v80DosTime(d){ return {time:(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),date:((Math.max(1980,d.getFullYear())-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate()}; }
function v80ZipBuild(files){
  const parts=[], central=[]; let off=0; const now=v80DosTime(new Date());
  files.forEach(f=>{ const nm=v80Utf8(f.name), d=f.data, crc=v80Crc(d);
    const lh=new DataView(new ArrayBuffer(30)); lh.setUint32(0,0x04034b50,true); lh.setUint16(4,20,true); lh.setUint16(6,0x0800,true); lh.setUint16(8,0,true); lh.setUint16(10,now.time,true); lh.setUint16(12,now.date,true); lh.setUint32(14,crc,true); lh.setUint32(18,d.length,true); lh.setUint32(22,d.length,true); lh.setUint16(26,nm.length,true); lh.setUint16(28,0,true);
    parts.push(new Uint8Array(lh.buffer),nm,d);
    const ch=new DataView(new ArrayBuffer(46)); ch.setUint32(0,0x02014b50,true); ch.setUint16(4,20,true); ch.setUint16(6,20,true); ch.setUint16(8,0x0800,true); ch.setUint16(10,0,true); ch.setUint16(12,now.time,true); ch.setUint16(14,now.date,true); ch.setUint32(16,crc,true); ch.setUint32(20,d.length,true); ch.setUint32(24,d.length,true); ch.setUint16(28,nm.length,true); ch.setUint32(42,off,true);
    central.push(new Uint8Array(ch.buffer),nm); off+=30+nm.length+d.length; });
  const cd=central.reduce((n,a)=>n+a.length,0);
  const end=new DataView(new ArrayBuffer(22)); end.setUint32(0,0x06054b50,true); end.setUint16(8,files.length,true); end.setUint16(10,files.length,true); end.setUint32(12,cd,true); end.setUint32(16,off,true);
  const all=parts.concat(central,[new Uint8Array(end.buffer)]); const out=new Uint8Array(all.reduce((n,a)=>n+a.length,0)); let p=0; all.forEach(a=>{ out.set(a,p); p+=a.length; }); return out;
}
function v80Inflate(raw){ if(typeof DecompressionStream==="undefined") return Promise.reject(new Error("這個瀏覽器無法讀取壓縮過的 ZIP，請匯入 App 下載的原始 ZIP 檔")); return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer().then(b=>new Uint8Array(b)); }
function v80ZipRead(u8){
  try{ const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength); let e=-1;
    for(let i=u8.length-22;i>=Math.max(0,u8.length-65557);i--){ if(dv.getUint32(i,true)===0x06054b50){ e=i; break; } }
    if(e<0) throw new Error("不是有效的 ZIP 檔");
    const n=dv.getUint16(e+10,true); let p=dv.getUint32(e+16,true); const jobs=[];
    for(let i=0;i<n;i++){ if(dv.getUint32(p,true)!==0x02014b50) throw new Error("ZIP 目錄損毀");
      const method=dv.getUint16(p+10,true), crc=dv.getUint32(p+16,true), csz=dv.getUint32(p+20,true), nl=dv.getUint16(p+28,true), xl=dv.getUint16(p+30,true), cl=dv.getUint16(p+32,true), lo=dv.getUint32(p+42,true);
      const name=new TextDecoder("utf-8").decode(u8.subarray(p+46,p+46+nl)); p+=46+nl+xl+cl;
      if(/\/$/.test(name)||/^__MACOSX\//.test(name)) continue;
      if(dv.getUint32(lo,true)!==0x04034b50) throw new Error("ZIP 內容損毀："+name);
      const start=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true); const raw=u8.subarray(start,start+csz);
      jobs.push((method===0?Promise.resolve(raw):method===8?v80Inflate(raw):Promise.reject(new Error("不支援的壓縮方式（"+method+"）"))).then(d=>{ if(v80Crc(d)!==crc) throw new Error("「"+name+"」校驗失敗，檔案可能損毀"); return [name,d]; })); }
    return Promise.all(jobs).then(a=>new Map(a));
  }catch(err){ return Promise.reject(err); }
}
function v80Readme(env){
  return ["均大♾️姿大 INDIA 2027｜完整備份","","程式版本："+APP_VERSION+"　資料結構："+APP_SCHEMA+"　建立時間："+v80DT(env.exportedAt)+(env.device?"　裝置："+env.device:""),
   "","內容：","- data.json：所有文字資料（花費、預訂、行前任務、聯絡人、日誌、學習進度、收藏與設定）","- expenses.csv：花費明細，可用 Excel 或 Numbers 開啟","- photos/：照片素材","- documents/：電子票券、收據與文件"+(env.docsSensitive?"（含護照、簽證等敏感文件）":"（不含護照、簽證、入境文件與保險）"),
   "","還原：打開 App →「資料安全中心」→「匯入舊版資料」，選擇這個 ZIP 檔。匯入前會先顯示比較，不會直接覆蓋。","","隱私：這個檔案含私人花費與日誌，請只存在自己的手機、電腦或私人雲端，不要上傳到公開網站或傳給不相關的人。"].join("\r\n");
}
function v80BuildZip(inc){
  const env=v80Envelope("zip"); const photos=[], documents=[], files=[], used=new Set();
  const uniq=n=>{ let s=n, i=1; while(used.has(s)){ s=n.replace(/(\.[^./]*)?$/,"-"+(i++)+"$1"); } used.add(s); return s; };
  (mediaCache||[]).forEach(x=>{ const p=v80DataUrlParts(x.data); if(!p) return; const fn=uniq("photos/"+v80SafeName(x.id)+"."+v80Ext(p.mime)); const o=Object.assign({},x); delete o.data; o.file=fn; o.mime=p.mime; photos.push(o); files.push({name:fn,data:p.bytes}); });
  const ds=(docsCache||[]).filter(d=>d.blob&&(inc||!V80_SENS.includes(d.cat)));
  return Promise.all(ds.map(d=>v80BlobBytes(d.blob).then(b=>({d,b})))).then(list=>{
    list.forEach(({d,b})=>{ const fn=uniq("documents/"+v80SafeName((d.cat||"文件")+"_"+(d.title||d.name||d.id))+v80DocExt(d)); const o=Object.assign({},d); delete o.blob; o.file=fn; documents.push(o); files.push({name:fn,data:b}); });
    env.photos=photos; env.documents=documents; env.docsSensitive=inc; env.docsSkipped=(docsCache||[]).filter(d=>d.blob).length-ds.length;
    return v80ZipBuild([{name:"data.json",data:v80Utf8(JSON.stringify(env,null,1))},{name:"expenses.csv",data:v80Utf8(v80ExpCsvText())},{name:"README.txt",data:v80Utf8(v80Readme(env))}].concat(files));
  });
}
function v80FromZip(m){
  let dn=null; m.forEach((v,k)=>{ if(/(^|\/)data\.json$/.test(k)&&(!dn||k.length<dn.length)) dn=k; });
  if(!dn) throw new Error("ZIP 裡找不到 data.json，可能不是本 App 的完整備份");
  const pre=dn.slice(0,dn.length-9); let env; try{ env=JSON.parse(new TextDecoder("utf-8").decode(m.get(dn))); }catch(e){ throw new Error("data.json 不是有效的 JSON"); }
  const media=[], docs=[]; let miss=0;
  (env.photos||[]).forEach(p=>{ const b=m.get(pre+p.file); if(!b){ miss++; return; } const o=Object.assign({},p); delete o.file; delete o.mime; o.data="data:"+(p.mime||"image/jpeg")+";base64,"+v80B64(b); media.push(o); });
  (env.documents||[]).forEach(d=>{ const b=m.get(pre+d.file); if(!b){ miss++; return; } const o=Object.assign({},d); delete o.file; o.data="data:"+(d.type||"application/octet-stream")+";base64,"+v80B64(b); docs.push(o); });
  delete env.photos; delete env.documents; env.media=media; env.docs=docs; env.zipMissing=miss; return env;
}
/* ---------- 加密（選用；AES-GCM 256，PBKDF2 25 萬次） ---------- */
function v80CanEnc(){ try{ return !!(window.crypto&&crypto.subtle&&crypto.getRandomValues); }catch(e){ return false; } }
function v80Key(pass,salt,use){ return crypto.subtle.importKey("raw",v80Utf8(pass),"PBKDF2",false,["deriveKey"]).then(k=>crypto.subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:250000,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,[use])); }
function v80Enc(u8,pass){ const salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
  return v80Key(pass,salt,"encrypt").then(key=>crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,u8)).then(ct=>{ const out=new Uint8Array(34+ct.byteLength); out.set(v80Utf8("JZENC1"),0); out.set(salt,6); out.set(iv,22); out.set(new Uint8Array(ct),34); return out; }); }
function v80Dec(u8,pass){ return v80Key(pass,u8.slice(6,22),"decrypt").then(key=>crypto.subtle.decrypt({name:"AES-GCM",iv:u8.slice(22,34)},key,u8.slice(34))).then(b=>new Uint8Array(b),()=>{ throw new Error("密碼不正確，或檔案已損毀"); }); }
function v80IsZip(u8){ return u8.length>4&&u8[0]===0x50&&u8[1]===0x4b&&u8[2]===3&&u8[3]===4; }
function v80IsEnc(u8){ return u8.length>34&&String.fromCharCode.apply(null,u8.subarray(0,6))==="JZENC1"; }
function v80ExportZip(){
  const inc=!!(document.getElementById("v80ZipSens")||{}).checked; const pass=String((document.getElementById("v80ZipPass")||{}).value||"");
  if(pass&&pass.length<6){ showError("備份密碼至少 6 個字。"); return Promise.resolve(false); }
  v80Busy("正在製作完整備份 ZIP…");
  const need=[]; if(!mediaReady) need.push(mediaLoad()); if(!docsReady) need.push(docsLoad());
  return Promise.all(need).then(()=>v80BuildZip(inc)).then(u8=>pass?v80Enc(u8,pass).then(e=>({u8:e,enc:true})):{u8:u8,enc:false})
   .then(o=>v80Out(v80Fname("full",o.enc?"zip.enc":"zip"),o.u8,o.enc?"application/octet-stream":"application/zip").then(r=>v80AfterBackup(r,o.enc?"完整備份 ZIP（加密）":"完整備份 ZIP")))
   .catch(e=>{ showError("完整備份失敗："+(e&&e.message||"未知錯誤")+"。請先下載輕量備份。"); return false; }).then(x=>{ v80Busy(""); return x; });
}
/* ---------- 匯入：JSON、ZIP、加密 ZIP、貼上的文字 ---------- */
function v80ReadBytes(file){ return new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(new Uint8Array(fr.result)); fr.onerror=()=>rej(fr.error||new Error("無法讀取")); fr.readAsArrayBuffer(file); }); }
function v80ImportObj(obj){ const r=validateBackup(obj); if(r.errs){ showError("匯入失敗："+r.errs.join("；")+"。資料未變動。"); return false; } if(obj&&obj.zipMissing) r.zipMissing=obj.zipMissing; pendingImport=r; showPreview(r); return true; }
function v80ImportBytes(u8,name){
  if(v80IsEnc(u8)){ v80PendEnc={u8:u8,name:name||""}; v80AskPass(); return Promise.resolve(); }
  if(v80IsZip(u8)) return v80ZipRead(u8).then(m=>v80ImportObj(v80FromZip(m)));
  let txt=new TextDecoder("utf-8").decode(u8); if(txt.charCodeAt(0)===0xFEFF) txt=txt.slice(1);
  importBackupText(txt.trim()); return Promise.resolve();
}
function v80ImportFile(file){ if(!file) return Promise.resolve(); v80Busy("正在讀取 "+file.name+"…");
  return v80ReadBytes(file).then(u8=>v80ImportBytes(u8,file.name)).catch(e=>{ showError("匯入失敗："+(e&&e.message||"無法讀取檔案")+"。資料未變動。"); }).then(()=>v80Busy("")); }
function v80AskPass(){ const old=document.getElementById("v80PassCard"); if(old) old.remove(); if(!$("#v-sub").classList.contains("active")) setTab("sub",{sub:"datasafety"});
  $("#v-sub").insertAdjacentHTML("afterbegin",'<div class="card" id="v80PassCard"><h3>這是加密的備份</h3><p class="muted" style="font-size:13px">'+esc(v80PendEnc?v80PendEnc.name:"")+'</p><label class="j-field"><span>輸入建立備份時設定的密碼</span><input type="password" id="v80DecPass" autocomplete="current-password"></label><div class="row"><button class="primary" data-v80p0="decrypt">解密並預覽</button><button class="ghost" data-v80p0="decryptcancel">取消</button></div></div>');
  const c=document.getElementById("v80PassCard"); if(c&&c.scrollIntoView) c.scrollIntoView({behavior:"smooth"}); }
/* ---------- 救援副本與清除前保護 ---------- */
function v80RescueKeys(){ const out=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.indexOf(STORE_KEY+"-")===0&&/-(rescue|restore)/.test(k.slice(STORE_KEY.length))) out.push(k); } }catch(e){} return out.sort(); }
function v80RescueCopy(tag){ try{ const raw=localStorage.getItem(STORE_KEY); if(!raw) return ""; const k=STORE_KEY+"-rescue-"+tag+"-"+new Date().toISOString().replace(/[:.]/g,"-"); localStorage.setItem(k,raw); return localStorage.getItem(k)===raw?k:""; }catch(e){ return ""; } }
document.addEventListener("click",function(ev){ const t=ev.target.closest&&ev.target.closest("#btnClear"); if(!t) return; if(pendingDelete==="clearAll"){ const k=v80RescueCopy("beforeclear"); if(!k){ ev.stopImmediatePropagation(); showError("無法在清除前建立救援副本，為保護資料已取消清除。請先下載備份。"); } } },true);
/* ---------- 多個視窗：舊版本覆寫時補回 ---------- */
function v80Fill(inc,cur){ if(isPlainObj(inc)&&isPlainObj(cur)){ const o=Object.assign({},inc); Object.keys(cur).forEach(k=>{ o[k]=(k in inc)?v80Fill(inc[k],cur[k]):cur[k]; }); return o; } return inc===undefined?cur:inc; }
function v80OnForeignWrite(nv){
  let inc; try{ inc=JSON.parse(nv); }catch(e){ return; } if(!isPlainObj(inc)) return;
  let meta=null; try{ meta=JSON.parse(localStorage.getItem(V80_META_KEY)||"null"); }catch(e){}
  const modern=!!(meta&&meta.tab&&meta.tab!==V80_TAB&&meta.len===nv.length);
  const cur=STATE; let back=0; const next=Object.assign({},cur,inc);
  if(!modern){
    LIST_KEYS.forEach(k=>{ const ids=new Set((inc[k]||[]).map(v80KeyOf)); (cur[k]||[]).forEach(x=>{ if(!ids.has(v80KeyOf(x))){ next[k]=(next[k]||[]).concat([x]); back++; } }); });
    Object.keys(cur).forEach(k=>{ if(isPlainObj(cur[k])&&isPlainObj(inc[k])&&!V80_LOCAL_ONLY.includes(k)){ const before=JSON.stringify(inc[k]); next[k]=v80Fill(inc[k],cur[k]); if(JSON.stringify(next[k])!==before) back++; } });
  }
  STATE=next; v80Hash=v80HashAll();
  if(back){ saveState(); showError("偵測到另一個視窗（很可能是舊版本）用較舊的資料覆寫了儲存空間。已把這個視窗的 "+back+" 處紀錄補回。請關閉舊版本的視窗或分頁，只保留一個。"); }
  else toast("已載入另一個視窗的最新資料");
  try{ rerenderCurrent(); }catch(e){}
}
window.addEventListener("storage",function(e){ if(e.key!==STORE_KEY||e.newValue==null) return; const nv=e.newValue; setTimeout(()=>v80OnForeignWrite(nv),60); });
/* ---------- 雲端保存（Claude Artifact 的私人資料空間；需同意才開啟） ---------- */
function v80CloudCfg(){ try{ const o=JSON.parse(localStorage.getItem(V80_CLOUD_KEY)||"{}"); return isPlainObj(o)?o:{}; }catch(e){ return {}; } }
function v80CloudCfgSet(o){ try{ localStorage.setItem(V80_CLOUD_KEY,JSON.stringify(o)); return true; }catch(e){ return false; } }
function v80Fnv(s){ let h=0x811c9dc5; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,0x01000193); } return (h>>>0).toString(36)+"."+s.length; }
function v80CloudKeys(){ return Object.keys(STATE).filter(k=>!V80_LOCAL_ONLY.includes(k)&&k!=="lastBackupKind"&&k!=="medCard"&&/^[A-Za-z0-9_]+$/.test(k)); }
function v80Col(){ return v80Cloud.db.collection("data/users/"+v80Cloud.uid); }
function v80CloudShort(){ const c=v80CloudCfg(); if(!c.on) return v80Cloud.remote&&!v80HasUserData()?"☁ 有資料":""; return ({ok:"☁ 已同步",syncing:"☁ 同步中",checking:"☁ 檢查中",error:"☁ 待同步",conflict:"☁ 需合併",unavailable:"☁ 無法使用",slow:"☁ 等網路"})[v80Cloud.status]||"☁"; }
function v80CloudLong(){ const c=v80CloudCfg();
  if(v80Cloud.avail===false) return c.on?"已開啟，但這個開啟方式無法連線（請用 Artifact 連結並登入 Claude）":"這個開啟方式無法使用（需用 Artifact 連結並登入 Claude）";
  if(!c.on) return v80Cloud.avail?"未開啟（資料只在這台裝置）":"檢查中…";
  const t=c.lastPushAt?"，最後同步 "+v80DT(c.lastPushAt):"";
  return ({ok:"已同步"+t,syncing:"同步中…",checking:"檢查雲端中…",error:"尚未同步（"+(v80Cloud.msg||"等待連線")+"）"+t,conflict:"需要先合併另一台裝置的變更",unavailable:"無法連線",slow:"等待網路中…"+t})[v80Cloud.status]||("已開啟"+t); }
function v80CloudErr(e){ const c=e&&e.code; return ({quota_exceeded:"雲端空間已滿",resource_exhausted:"操作太頻繁，稍後重試",unavailable:"暫時無法連線",revoked:"雲端連線已中斷",not_granted:"這個開啟方式沒有雲端權限",invalid_argument:"資料格式不被接受"})[c]||(e&&e.message)||"未知錯誤"; }
function v80CloudUi(){ try{ v80Badge(); v80RefreshSafe(); const el=document.getElementById("v80CloudCard"); if(el){ const d=document.createElement("div"); d.innerHTML=v80CloudCard(); el.replaceWith(d.firstElementChild); } }catch(e){} }
function v80CloudInit(){
  if(!(window.claude&&typeof window.claude.use==="function")){ v80Cloud.avail=false; v80CloudUi(); return; }
  const late=setTimeout(()=>{ if(v80Cloud.avail===null){ v80Cloud.avail=false; v80CloudUi(); } },15000);
  Promise.all([window.claude.use("db"),window.claude.use("user")]).then(a=>{ const db=a[0], user=a[1];
    if(!db||!user){ clearTimeout(late); v80Cloud.avail=false; v80CloudUi(); return; }
    return user.id().then(id=>{ clearTimeout(late); if(!id){ v80Cloud.avail=false; v80CloudUi(); return; }
      v80Cloud.db=db; v80Cloud.uid=id; v80Cloud.avail=true; v80CloudUi();
      if(v80CloudCfg().on) return v80CloudCheck(); if(!v80HasUserData()) return v80CloudPeek(); });
  }).catch(()=>{ clearTimeout(late); v80Cloud.avail=false; v80CloudUi(); });
}
function v80CloudPeek(){ return v80Col().doc("meta").get().then(s=>{ if(s.exists){ v80Cloud.remote=s.data(); v80CloudUi(); } }).catch(()=>{}); }
function v80CloudFetch(){
  return v80Col().get().then(snap=>{ const docs={}; snap.docs.forEach(d=>{ docs[d.id]=d.data(); }); const m=docs.meta; if(!m) return null;
    const data={}, times={}; Object.keys(m.keys||{}).forEach(k=>{ const d0=docs["s."+k]; if(!d0) return; let j=String(d0.j||""); for(let i=1;i<(d0.n||1);i++){ const di=docs["s."+k+"."+i]; if(!di) throw new Error("雲端資料不完整："+k); j+=String(di.j||""); } try{ data[k]=JSON.parse(j); }catch(e){ throw new Error("雲端資料無法讀取："+k); } if(d0.t) times[k]=d0.t; });
    data.keyTimes=times; return {meta:m,data:data,fromCache:!!(snap.metadata&&snap.metadata.fromCache)}; });
}
function v80CloudCheck(){
  if(!v80Cloud.avail) return Promise.resolve();
  v80Cloud.status="checking"; v80CloudUi(); const cfg=v80CloudCfg();
  return v80Col().doc("meta").get().then(s=>{
    if(!s.exists){ if(s.metadata&&s.metadata.fromCache){ v80Cloud.status="error"; v80Cloud.msg="暫時無法確認雲端內容"; v80CloudUi(); return; } cfg.rev=""; cfg.pushed={}; v80CloudCfgSet(cfg); return v80CloudPush(false); }
    const m=s.data(); v80Cloud.remote=m;
    if(m.rev&&m.rev===cfg.rev) return v80CloudPush(false);
    const same=Object.keys(m.keys||{}).every(k=>(m.keys[k]||{}).h===v80Fnv(JSON.stringify(STATE[k]===undefined?null:STATE[k])));
    if(same){ cfg.rev=m.rev; v80CloudCfgSet(cfg); return v80CloudPush(false); }
    v80Cloud.status="conflict"; v80CloudUi();
  }).catch(e=>{ v80Cloud.status="error"; v80Cloud.msg=v80CloudErr(e); v80CloudUi(); });
}
function v80CloudSchedule(){ const c=v80CloudCfg(); if(!c.on||!v80Cloud.avail||v80Cloud.status==="conflict") return; clearTimeout(v80Cloud.timer); v80Cloud.timer=setTimeout(()=>v80CloudPush(false),2500); }
function v80CloudPush(force){
  if(!v80Cloud.avail||!v80CloudCfg().on) return Promise.resolve(false);
  if(v80Cloud.busy){ v80Cloud.again=true; return Promise.resolve(false); }
  v80Cloud.busy=true; v80Cloud.status="syncing"; v80CloudUi();
  clearTimeout(v80Cloud.slow); v80Cloud.slow=setTimeout(()=>{ if(v80Cloud.busy){ v80Cloud.status="slow"; v80CloudUi(); } },15000);
  const cfg=v80CloudCfg(); if(!cfg.device){ cfg.device="dev-"+Math.random().toString(36).slice(2,10); }
  const metaRef=v80Col().doc("meta"); const now=new Date().toISOString();
  return metaRef.get().then(ms=>{
    const m=ms.exists?ms.data():null;
    if(m&&m.rev&&m.rev!==cfg.rev){ v80Cloud.remote=m; v80Cloud.status="conflict"; return false; }
    const prevKeys=(m&&m.keys)||{}, keys=v80CloudKeys(), pushed=Object.assign({},cfg.pushed||{}), outKeys=Object.assign({},prevKeys); const jobs=[];
    keys.forEach(k=>{ const j=JSON.stringify(STATE[k]===undefined?null:STATE[k]); const h=v80Fnv(j); if((prevKeys[k]||{}).h===h){ pushed[k]=h; return; }
      const parts=[]; for(let i=0;i<j.length;i+=50000) parts.push(j.slice(i,i+50000)); if(!parts.length) parts.push("");
      jobs.push({k:k,h:h,parts:parts,t:(STATE.keyTimes||{})[k]||""}); });
    let chain=Promise.resolve();
    jobs.forEach(x=>{ chain=chain.then(()=>v80Col().doc("s."+x.k).set({k:x.k,t:x.t,h:x.h,n:x.parts.length,j:x.parts[0],at:now,dev:cfg.device}))
      .then(()=>{ let c=Promise.resolve(); for(let i=1;i<x.parts.length;i++){ const i2=i; c=c.then(()=>v80Col().doc("s."+x.k+"."+i2).set({j:x.parts[i2]})); } return c; })
      .then(()=>{ pushed[x.k]=x.h; outKeys[x.k]={t:x.t,h:x.h,n:x.parts.length}; }); });
    return chain.then(()=>{ if(!jobs.length&&m){ const c3=v80CloudCfg(); c3.rev=m.rev; c3.lastPushAt=c3.lastPushAt||m.at; v80CloudCfgSet(c3); return true; }
      const rev=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
      return metaRef.set({app:"均大♾️姿大 INDIA 2027",schema:APP_SCHEMA,ver:APP_VERSION,rev:rev,at:now,dev:cfg.device,devName:String(STATE.deviceName||""),keys:outKeys,expUser:v80UserExp().length,exp:(STATE.expenses||[]).length})
        .then(()=>{ const c2=v80CloudCfg(); c2.rev=rev; c2.pushed=pushed; c2.lastPushAt=now; c2.device=cfg.device; v80CloudCfgSet(c2); v80Cloud.remote={rev:rev,at:now,expUser:v80UserExp().length}; return true; }); });
  }).then(ok=>{ if(v80Cloud.status!=="conflict") v80Cloud.status="ok"; v80Cloud.msg=""; return ok; },e=>{ v80Cloud.status="error"; v80Cloud.msg=v80CloudErr(e); if(e&&(e.code==="revoked"||e.code==="not_granted"||e.code==="capability_disabled")) v80Cloud.avail=false; else { clearTimeout(v80Cloud.timer); v80Cloud.timer=setTimeout(()=>v80CloudPush(false),30000); } return false; })
   .then(ok=>{ v80Cloud.busy=false; clearTimeout(v80Cloud.slow); v80CloudUi(); if(v80Cloud.again){ v80Cloud.again=false; v80CloudSchedule(); } return ok; });
}
window.addEventListener("online",()=>{ if(v80CloudCfg().on&&v80Cloud.status==="error") v80CloudPush(false); });
function v80CloudToImport(){
  if(!v80Cloud.avail){ showError("目前無法連線雲端保存。"); return Promise.resolve(false); }
  v80Busy("正在讀取雲端保存的資料…");
  return v80CloudFetch().then(r=>{ v80Busy(""); if(!r){ showError("雲端沒有可取回的資料。"); return false; }
    const env={app:"均大♾️姿大 INDIA 2027",version:2,kind:"cloud",schema:"V8.0",exportedAt:r.meta.at||"",device:r.meta.devName||"雲端保存",data:r.data};
    const res=validateBackup(env); if(res.errs){ showError("雲端資料檢查失敗："+res.errs.join("；")); return false; }
    res.cloudRev=r.meta.rev; pendingImport=res; showPreview(res); return true; })
   .catch(e=>{ v80Busy(""); showError("讀取雲端失敗："+v80CloudErr(e)); return false; });
}
(function(){ const fA=applyImport; applyImport=function(mode){ const r=pendingImport; const out=fA(mode);
  if(r&&r.cloudRev&&pendingImport!==r){ const c=v80CloudCfg(); if(!c.on){ c.on=true; c.consentAt=c.consentAt||new Date().toISOString(); } c.rev=r.cloudRev; c.pushed={}; v80CloudCfgSet(c); v80Cloud.status="ok"; v80CloudPush(true); toast("已套用雲端資料；這台裝置之後的變更也會保存到雲端"); }
  setTimeout(v80RefreshSafe,30); return out; }; })();
function v80CloudEnable(){ const ok=document.getElementById("v80CloudOk"); if(!ok||!ok.checked){ showError("請先勾選同意，才會開啟雲端保存。"); return; }
  const c=v80CloudCfg(); c.on=true; c.consentAt=new Date().toISOString(); c.rev=c.rev||""; v80CloudCfgSet(c); toast("已開啟雲端保存"); v80CloudCheck(); }
function v80CloudPause(){ const c=v80CloudCfg(); c.on=false; v80CloudCfgSet(c); v80Cloud.status="off"; clearTimeout(v80Cloud.timer); v80CloudUi(); toast("已暫停雲端保存；雲端上的資料保留不變"); }
function v80CloudDelete(){ if(!v80Cloud.avail) return Promise.resolve(false); v80Busy("正在刪除雲端資料…");
  return v80Col().get().then(s=>{ let ch=Promise.resolve(); s.docs.forEach(d=>{ ch=ch.then(()=>v80Col().doc(d.id).delete()); }); return ch; })
   .then(()=>{ const c=v80CloudCfg(); c.on=false; c.rev=""; c.pushed={}; v80CloudCfgSet(c); v80Cloud.status="off"; v80Cloud.remote=null; v80Busy(""); toast("雲端資料已刪除；這台裝置的資料不受影響"); v80CloudUi(); return true; })
   .catch(e=>{ v80Busy(""); showError("刪除雲端資料失敗："+v80CloudErr(e)); return false; }); }
function v80CloudCard(){ const c=v80CloudCfg(); const av=v80Cloud.avail;
  return '<div class="card" id="v80CloudCard"><h3>雲端保存（選用，需你同意）</h3>'
   +'<p style="font-size:14px;line-height:1.8">狀態：<strong>'+esc(v80CloudLong())+'</strong></p>'
   +'<p class="muted" style="font-size:13px;line-height:1.8">這是 Claude 為這個 Artifact 提供的資料空間，存在你目前登入的 Claude 帳號底下的<strong>私人區域</strong>：其他人（包括日後拿到分享連結的人）都讀不到。不是第三方服務，不需要另外註冊或付費。<br>會保存：所有文字資料（花費、付款人與分攤、幣別與匯率、預訂、行前任務、司機導遊聯絡資料、日誌、靈魂覺察與星盤閱讀筆記、學習進度、收藏與設定）。<br>不會保存：照片、收據圖片、電子票券與證件檔案（請用「完整備份 ZIP」），以及個人醫療資訊卡。<br>雲端保存只屬於一個 Claude 帳號；均大與姿大若用不同帳號，仍各自保存，兩人之間請用備份檔合併。它可以讓同一個帳號在換手機、換開啟方式或瀏覽器資料被清除後取回資料，但不能取代定期下載備份。</p>'
   +(av===false?'<p class="muted" style="font-size:13px">這個開啟方式沒有雲端保存功能。請用 Artifact 連結開啟並登入 Claude 後再設定。</p>':'')
   +(av&&!c.on?'<label class="v80-chk"><input type="checkbox" class="check" id="v80CloudOk"><span>我同意把上述文字資料保存到我 Claude 帳號的私人雲端空間，並了解可以隨時暫停或刪除。</span></label><div class="row"><button class="primary" data-v80p0="cloudon">開啟雲端保存</button>'+(v80Cloud.remote?'<button data-v80p0="cloudrestore">從雲端取回（先預覽）</button>':'')+'</div>':'')
   +(av&&c.on?'<div class="row"><button class="primary" data-v80p0="cloudsync">立即同步</button><button data-v80p0="cloudrestore">比較雲端資料</button><button class="ghost" data-v80p0="cloudoff">暫停雲端保存</button><button class="ghost" data-v80p0="clouddel" style="color:#9a2d1b;border-color:#d9a08f">刪除雲端資料</button></div>'+(c.consentAt?'<p class="muted" style="font-size:12px">同意時間：'+esc(v80DT(c.consentAt))+'</p>':''):'')
   +'</div>'; }
/* ---------- 資料安全中心 ---------- */
function v80DiagRows(){ const R=[]; let ls="可用", size=0; try{ const raw=localStorage.getItem(STORE_KEY); size=raw?raw.length:0; }catch(e){ ls="不可用"; }
  R.push(["程式版本",APP_VERSION+"（資料結構 "+APP_SCHEMA+"）"]); R.push(["固定儲存位置",STORE_KEY+"（每個版本都相同，更新不會換位置）"]);
  R.push(["開啟方式",v73InFrame()?"Claude 內的頁面（Artifact 或檔案預覽）":"獨立網頁或檔案"]);
  R.push(["本機儲存",ls+"・文字資料約 "+Math.max(1,Math.round(size/1024))+" KB"]); R.push(["照片",(mediaReady?(mediaCache||[]).length+" 張":"尚未載入")+(typeof mediaMemOnly!=="undefined"&&mediaMemOnly?"（只在記憶體，關閉後不會保留）":"")]);
  R.push(["文件與收據",(docsReady?docsCache.length+" 份":"尚未載入")+(docsMem?"（只在記憶體，關閉後不會保留）":"")]);
  R.push(["本機救援副本",v80RescueKeys().length+" 份"]); R.push(["長期保存",'<span id="v80Persist">檢查中…</span>']); return R; }
function v80PersistCheck(){ const el=document.getElementById("v80Persist"); if(!el) return; try{ if(!(navigator.storage&&navigator.storage.persisted)){ el.textContent="這個瀏覽器不支援查詢"; return; } Promise.all([navigator.storage.persisted(),navigator.storage.estimate?navigator.storage.estimate():Promise.resolve(null)]).then(a=>{ const e=a[1]; el.textContent=(a[0]?"已取得（瀏覽器不會自動清除）":"尚未取得（空間不足時瀏覽器可能清除）")+(e&&e.quota?"・已用 "+v80Size(e.usage)+" / 可用約 "+v80Size(e.quota):""); }).catch(()=>{ el.textContent="無法查詢"; }); }catch(e){ el.textContent="無法查詢"; } }
function v80SafetyPage(){
  if(!mediaReady) mediaLoad().then(()=>{ if(currentSub==="datasafety") v80RefreshDiag(); }); if(!docsReady) docsLoad().then(()=>{ if(currentSub==="datasafety") v80RefreshDiag(); });
  setTimeout(v80PersistCheck,0);
  const rk=v80RescueKeys(); const rp=v80RestoreInfo();
  return backBar()+'<h2>資料安全中心</h2>'+v80SafeCard("center")
   +'<div class="card"><h3>下載備份</h3><p class="muted" style="font-size:13px">檔名包含日期、時間與版本，例如 '+esc(v80Fname("backup","json"))+'。備份檔含私人花費與日誌，請只存在自己的手機或私人雲端，不要上傳到公開網站。</p>'
   +'<div class="v80-bk"><button class="primary" data-v80p0="backup">輕量備份 JSON</button><p>所有文字紀錄：花費（含付款人、兩人分攤、原始幣別與匯率、收據備註）、住宿與預訂、航班火車紀錄、行前任務、司機導遊資料、景點完成、個人與共同日誌、靈魂覺察與星盤閱讀筆記、學習進度、收藏與設定。不含照片與檔案。檔案小，適合每天備份。</p></div>'
   +'<div class="v80-bk"><button class="primary" data-v80p0="zip">完整備份 ZIP</button><p>輕量備份的全部內容，加上照片、收據圖片、電子票券與文件，以及一份花費 CSV。</p>'
   +'<label class="v80-chk"><input type="checkbox" class="check" id="v80ZipSens"><span>也包含護照、簽證、入境文件與保險（預設不包含；含這些文件時建議設定密碼）</span></label>'
   +(v80CanEnc()?'<label class="j-field" style="margin:0"><span>備份密碼（選填，至少 6 個字；設定後整個檔案加密，忘記密碼就無法還原，含證件時建議設定）</span><input type="password" id="v80ZipPass" autocomplete="new-password" maxlength="64"></label>':'')+'</div>'
   +'<div class="v80-bk"><button data-v80p0="csv">花費 CSV（Excel 可開）</button><p>每筆花費一列，含編號、幣別、匯率、付款人與分攤。</p></div>'
   +'<div class="v80-bk"><button class="ghost" data-v80p0="fulljson">完整備份 JSON（照片轉成文字）</button><p>無法下載 ZIP 時使用；畫面無法下載時會出現「複製全部」。</p></div></div>'
   +'<div class="card"><h3>匯入舊版資料</h3><p style="font-size:14px;line-height:1.8">可以選擇任何版本下載的備份：V1–V7 的「JSON 備份」、V8 的輕量或完整備份、完整備份 ZIP（含加密）。匯入前一定先顯示比較：新增幾筆、哪些相同、哪些同一筆內容不同；同一筆花費不會重複計算，無法判斷的差異會讓你選擇「保留本機／採用備份／兩者都保留」。</p>'
   +'<div class="row"><label class="v80-a v80-file primary" tabindex="0">選擇備份檔<input type="file" class="v80-hide" accept="'+V80_ACCEPT+'" data-v80p0file="1" aria-label="選擇備份檔"></label></div>'
   +'<label class="j-field"><span>或貼上備份文字（舊版「複製全部」存在備忘錄的內容）</span><textarea id="v80Paste" rows="4" placeholder="{ &quot;app&quot;: &quot;均大♾️姿大 INDIA 2027&quot;, … }"></textarea></label><div class="row"><button data-v80p0="paste">預覽貼上的資料</button></div>'
   +(rp?'<div class="row"><button class="ghost" data-v80restore="1">還原到最近一次匯入前（'+esc(v80DT(rp.at))+'）</button></div>':'')+'</div>'
   +'<div class="card" id="v80Rescue"><h3>救回舊版資料</h3><p style="font-size:14px;line-height:1.8">每個版本都使用同一個儲存位置，所以用<strong>同一個 Artifact 連結</strong>在同一個 App 或瀏覽器打開新版本時，舊資料會直接出現。資料「不見」通常是因為開啟方式不同：瀏覽器依網址分開保存，打開另一個 HTML 檔、在對話裡預覽檔案、換手機或換瀏覽器，看到的都是另一個空白的儲存空間——舊資料仍在原來的地方。</p>'
   +'<ol class="v80-steps"><li>不要在空白的版本重新輸入，也先不要刪除任何舊版本、舊對話或舊檔案。</li><li>用<strong>當初記帳的同一種方式</strong>打開舊版本：同一台手機、同一個 App 或瀏覽器、同一個連結或同一個檔案。</li><li>在舊版本按「設定」→「資料備份與還原」→「匯出 JSON 備份」或「下載輕量備份」。如果出現「複製全部」視窗，按複製，貼到備忘錄保存。</li><li>回到這個版本，按「選擇備份檔」或「貼上備份文字」。</li><li>確認比較結果後按「合併」。合併前會自動建立還原點。</li><li>核對花費筆數與合計，再下載一份完整備份。確認新版本資料正確、而且備份已存好之前，不要刪除舊版本。</li></ol>'
   +(rk.length?'<h4>這台裝置上的救援副本</h4>'+rk.map(k=>{ let sz=0; try{ sz=(localStorage.getItem(k)||"").length; }catch(e){} return '<div class="row" style="align-items:center"><span class="muted" style="font-size:12px;flex:1 1 100%">'+esc(k.slice(STORE_KEY.length+1))+'・約 '+Math.max(1,Math.round(sz/1024))+' KB</span><button class="ghost" data-v80p0="rkdl|'+esc(k)+'">下載</button><button class="ghost" data-v80p0="rkimp|'+esc(k)+'">預覽匯入</button></div>'; }).join(""):'<p class="muted" style="font-size:13px">這台裝置上沒有救援副本（資料讀取正常時不會產生）。</p>')+'</div>'
   +v80CloudCard()
   +'<div class="card"><h3>更新版本前</h3><ol class="v80-steps"><li>按「更新前備份」下載完整備份（無法下載 ZIP 時會改為輕量備份）。</li><li>在「檔案」App 確認備份檔已經存在。</li><li>用<strong>同一個 Artifact 連結</strong>打開新版本，不要改用新的 HTML 檔記帳。</li><li>新版本打開後，看首頁「資料安全」的花費筆數與合計是否一致。</li><li>一致才繼續使用；不一致就用「匯入舊版資料」匯入剛才的備份。</li></ol><div class="row"><button class="primary" data-v80p0="preupdate">更新前備份</button></div></div>'
   +'<div class="card" id="v80Diag"><h3>儲存狀態檢查</h3><table class="v80-diag">'+v80DiagRows().map(r=>'<tr><td class="muted">'+esc(r[0])+'</td><td>'+(r[0]==="長期保存"?r[1]:esc(r[1]))+'</td></tr>').join("")+'</table><div class="row"><button data-v80p0="persist">要求瀏覽器長期保存</button></div><p class="muted" style="font-size:12px">LocalStorage 與 IndexedDB 只存在這台裝置的這個瀏覽器，不是跨裝置的雲端同步。</p></div>';
}
function v80RefreshDiag(){ const el=document.getElementById("v80Diag"); if(!el) return; const t=el.querySelector("table"); if(t) t.innerHTML=v80DiagRows().map(r=>'<tr><td class="muted">'+esc(r[0])+'</td><td>'+(r[0]==="長期保存"?r[1]:esc(r[1]))+'</td></tr>').join(""); v80PersistCheck(); }
(function(){ SUBS.push(["datasafety","資料安全中心"]); const fRS=renderSub; renderSub=function(key){ if(key==="datasafety"){ currentSub2=key; return safe(()=>v80SafetyPage(),"資料安全中心"); } return fRS(key); }; })();
/* ---------- 首頁、花費頁、設定頁的入口 ---------- */
(function(){ const fH=v80Home; v80Home=function(l){ const h=fH(l); let hero=""; try{ hero=v80Hero(); }catch(e){} const card=safe(()=>v80SafeCard("home"),"資料安全"); return hero&&h.indexOf(hero)===0?hero+card+h.slice(hero.length):card+h; }; })();
(function(){ const fB=renderBudget; renderBudget=function(){ return safe(()=>v80SafeCard("exp"),"資料安全")+fB(); }; })();
(function(){ const fS=subSettings; subSettings=function(){ let h=fS(); h=h.split('accept="application/json,.json"').join('accept="'+V80_ACCEPT+'"');
  const card='<div class="card" style="border:2px solid var(--line)"><strong>資料安全中心</strong><p class="muted" style="font-size:13px;margin:4px 0">儲存狀態、完整備份 ZIP、匯入舊版資料、救回舊資料、雲端保存。</p><button class="primary" data-go="sub" data-sub="datasafety">開啟資料安全中心</button></div>';
  const i=h.indexOf("</h2>"); return i<0?card+h:h.slice(0,i+5)+card+h.slice(i+5); }; })();
(function(){ const fB=v80BackupCard; v80BackupCard=function(){ return fB().replace(/<p class="muted" style="font-size:13px">目前所有資料只存在這台裝置的瀏覽器[\s\S]*?<\/p>/,'<p class="muted" style="font-size:13px">文字資料存在這台裝置的瀏覽器（LocalStorage），照片與文件在 IndexedDB；這兩者都不是跨裝置同步。若在「資料安全中心」開啟雲端保存，文字資料會另外存一份到你 Claude 帳號的私人空間。兩人的手機之間仍用備份檔合併。</p>')
  .replace(/<details style="margin-top:6px"><summary>換版本或改檔名時[\s\S]*?<\/details>/,'<details style="margin-top:6px"><summary>換版本或改檔名時，資料會不會不見？</summary><p class="muted" style="font-size:13px;line-height:1.8">每個版本都用同一個儲存位置；用同一個 Artifact 連結打開新版本，資料會直接保留並自動遷移。但瀏覽器依「網址」分開保存：打開另一個 HTML 檔、在對話裡預覽檔案、換手機或換瀏覽器，會看到另一個空白的儲存空間。換開啟方式前，請先下載備份，再到新的地方匯入；或使用雲端保存。</p><button class="ghost" data-go="sub" data-sub="datasafety">資料安全中心</button></details>'); }; })();
(function(){ const fP=v80PreviewHtml; v80PreviewHtml=function(r){ let h=fP(r); if(r.zipMissing) h=h.replace('<p class="muted" style="font-size:13px">「合併」','<p class="muted">ZIP 中有 '+r.zipMissing+' 個檔案找不到，已略過。</p><p class="muted" style="font-size:13px">「合併」'); return h; }; })();
/* ---------- 事件 ---------- */
document.addEventListener("change",function(ev){ const el=ev.target; if(!el||!(el.matches&&(el.matches("[data-v80p0file]")||el.id==="btnImport"))) return; ev.stopImmediatePropagation(); const f=el.files&&el.files[0]; if(f) v80ImportFile(f); try{ el.value=""; }catch(e){} },true);
document.addEventListener("keydown",function(ev){ const l=ev.target&&ev.target.closest&&ev.target.closest("label.v80-file"); if(l&&(ev.key==="Enter"||ev.key===" ")){ ev.preventDefault(); const i=l.querySelector("input[type=file]"); if(i) i.click(); } });
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v80p0]"); if(!b) return; const v=b.getAttribute("data-v80p0");
  safe(()=>{
    if(v==="backup") return exportBackup();
    if(v==="zip") return v80ExportZip();
    if(v==="csv") return exportExpensesCsv();
    if(v==="fulljson") return exportFullBackup();
    if(v==="preupdate"){ const go=()=>v80ExportZip().then(ok=>{ if(!ok) return exportBackup(); }); return (v73InFrame()&&!v73Dl)?exportBackup():go(); }
    if(v==="ack"){ try{ localStorage.setItem(V80_ACK_KEY,APP_VERSION); }catch(e){} v80RefreshSafe(); return; }
    if(v==="paste"){ const t=String(($("#v80Paste")||{}).value||"").trim(); if(!t){ toast("請先貼上備份文字"); return; } importBackupText(t); return; }
    if(v==="rescueraw"){ const raw=v80RescueRaw||(v80Load.rescueKey?(localStorage.getItem(v80Load.rescueKey)||""):""); if(!raw){ showError("找不到救援內容。"); return; } return v80Out(v80Fname("rescue","txt"),raw,"text/plain;charset=utf-8").then(r=>{ if(!r.ok) showError("救援檔未下載："+r.reason); }); }
    if(v.indexOf("rkdl|")===0){ const k=v.slice(5); let raw=""; try{ raw=localStorage.getItem(k)||""; }catch(e){} if(!raw){ showError("副本是空的。"); return; } return v80Out(v80Fname("rescue","txt"),raw,"text/plain;charset=utf-8"); }
    if(v.indexOf("rkimp|")===0){ const k=v.slice(6); let raw=""; try{ raw=localStorage.getItem(k)||""; }catch(e){} let o=null; try{ o=JSON.parse(raw); }catch(e){ showError("這份副本無法解析成資料（可能損毀），請下載後交給我協助修復。"); return; } if(o&&o.state&&!o.data) o={app:"均大♾️姿大 INDIA 2027",version:1,exportedAt:o.at||"",data:o.state}; v80ImportObj(o); return; }
    if(v==="decrypt"){ const p=String(($("#v80DecPass")||{}).value||""); if(!v80PendEnc){ showError("沒有待解密的檔案。"); return; } if(!p){ toast("請輸入密碼"); return; } v80Busy("正在解密…"); return v80Dec(v80PendEnc.u8,p).then(u8=>{ const name=v80PendEnc.name; v80PendEnc=null; const c=$("#v80PassCard"); if(c) c.remove(); return v80ImportBytes(u8,name); }).catch(e=>showError(e.message)).then(()=>v80Busy("")); }
    if(v==="decryptcancel"){ v80PendEnc=null; const c=$("#v80PassCard"); if(c) c.remove(); return; }
    if(v==="persist"){ if(!(navigator.storage&&navigator.storage.persist)){ toast("這個瀏覽器不支援"); return; } return navigator.storage.persist().then(g=>{ toast(g?"已取得長期保存":"瀏覽器沒有同意長期保存（仍會正常儲存）"); v80PersistCheck(); }); }
    if(v==="cloudon") return v80CloudEnable();
    if(v==="cloudoff") return v80CloudPause();
    if(v==="cloudsync"){ if(v80Cloud.status==="conflict") return v80CloudToImport(); return v80CloudPush(true); }
    if(v==="cloudrestore"||v==="cloudmerge") return v80CloudToImport();
    if(v==="clouddel"){ twoStepConfirm(b,"clouddel",()=>v80CloudDelete()); return; }
  },"資料安全");
});
/* ---------- 啟動（在 init 的遷移之後、第一次畫面之前） ---------- */
function v80P0Boot(){
  const p=v80Load.prevMeta; const nu=v80UserExp().length;
  if(p&&typeof p.expUser==="number"&&p.expUser>nu) v80Load.integrity.push({lvl:"bad",html:'上次儲存時有 '+p.expUser+' 筆花費，這次只讀到 '+nu+' 筆。請先不要新增資料：到「資料安全中心」查看救援副本，或匯入最近的備份。'});
  try{ const row=document.querySelector("header.top .row"); if(row&&!document.getElementById("v80SaveBadge")) row.insertAdjacentHTML("afterbegin",'<button id="v80SaveBadge" type="button" class="v80-sb" data-go="sub" data-sub="datasafety"></button>'); }catch(e){}
  v80Badge();
  setTimeout(v80CloudInit,0);
}
