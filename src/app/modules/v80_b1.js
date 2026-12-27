/* ===== V8.0 第一批｜住宿 21 晚、資料一致性檢查、備份 2.0（含照片的完整備份、衝突比較、還原點） ===== */
/* 1. 住宿：移除重複的德里過渡住宿 h9，統一使用行程 3/7 已在用的 h7 */
(function(){ const i=DATA.hotels.findIndex(h=>h.id==="h9"); if(i>-1) DATA.hotels.splice(i,1);
  const h7=DATA.hotels.find(h=>h.id==="h7"); if(h7){ h7.city="新德里（過渡）"; h7.zh="德里過渡住宿（待確認）"; h7.note="3/7 從伽耶飛抵新德里後的過渡住宿（1 晚）。名稱、訂位與付款都尚未確認，請勿當作已購買。"; } })();
const LODGING_GROUPS=[["北印度",["h1","h2","h3","h4","h5"]],["德里過渡",["h7"]],["果阿度假村",["h6"]]];
function lodgingSummary(){ const n=id=>{ const h=DATA.hotels.find(x=>x.id===id); return h?h.nights:0; }; const g=LODGING_GROUPS.map(([l,ids])=>[l,ids.reduce((a,id)=>a+n(id),0)]); return {total:DATA.hotels.reduce((a,h)=>a+h.nights,0),groups:g}; }
function lodgingMigrateV80(){
  const HS=STATE.hotelStatus||(STATE.hotelStatus={}); const log=[];
  if(HS.h9){ const a=HS.h7||{}, b=HS.h9, out=Object.assign({},a), kept=[];
    Object.keys(b).forEach(k=>{ const av=a[k], bv=b[k];
      if(typeof bv==="boolean"){ out[k]=!!(av||bv); return; }
      if(av===undefined||av===null||av===""){ out[k]=bv; return; }
      if(JSON.stringify(av)!==JSON.stringify(bv)) kept.push(k+"："+String(bv)); });
    if(kept.length) out.mergeNote=((a.mergeNote?a.mergeNote+"；":"")+"合併自舊的重複住宿紀錄（h9）："+kept.join("；"));
    out._fromH9=b; HS.h7=out; delete HS.h9; log.push("德里過渡住宿：h9 的狀態已合併到 h7"+(kept.length?"（有 "+kept.length+" 個不同欄位，已保留在備註）":""));
  }
  (STATE.prepTasks||[]).forEach(t=>{ if(t&&t.link&&t.link.kind==="hotel"&&t.link.id==="h9"){ t.link.id="h7"; log.push("行前任務 "+t.id+" 的住宿連結改為 h7"); } });
  if(log.length){ STATE.migrationLog=(STATE.migrationLog||[]).concat(log.map(x=>({at:new Date().toISOString(),v:"V8.0",msg:x}))).slice(-200); }
  if(!STATE.lodgingV80){ STATE.lodgingV80=true; saveState(); }
}
/* 2. 資料一致性檢查 */
function v80Audit(){
  const R=[]; const add=(ok,label,detail,level)=>R.push({ok,label,detail:detail||"",level:level||(ok?"ok":"warn")});
  const L=lodgingSummary(); const g=Object.fromEntries(L.groups);
  add(L.total===21&&g["北印度"]===12&&g["德里過渡"]===1&&g["果阿度假村"]===8,"住宿總數 21 晚","目前 "+L.total+" 晚：北印度 "+g["北印度"]+" 晚、德里過渡 "+g["德里過渡"]+" 晚、果阿度假村 "+g["果阿度假村"]+" 晚","err");
  const dd=s=>new Date(s+"T00:00:00Z"); const miss=[], dup=[];
  for(let t=dd("2027-02-23"); t<dd("2027-03-16"); t=new Date(t.getTime()+864e5)){ const s=t.toISOString().slice(0,10); const c=DATA.hotels.filter(h=>h.in<=s&&s<h.out).length; if(c===0) miss.push(s.slice(5)); if(c>1) dup.push(s.slice(5)); }
  add(!miss.length&&!dup.length,"每一晚剛好一處住宿（2/23–3/15）",(miss.length?"沒有住宿："+miss.join("、")+"　":"")+(dup.length?"重複："+dup.join("、"):"")||"21 晚都有對應的住宿，沒有重疊","err");
  const badH=DATA.itinerary.filter(d=>d.hotel&&!DATA.hotels.some(h=>h.id===d.hotel)).map(d=>d.id);
  add(!badH.length,"每日行程的住宿都存在",badH.length?"找不到："+badH.join("、"):"","err");
  const F=(typeof FLIGHTS_V72!=="undefined")?FLIGHTS_V72:[]; const fx=[["@@TOKEN:t3@@","11:00","15:35"],["@@TOKEN:t1@@","11:30","13:20"],["@@TOKEN:t4@@","19:55","04:20"]];
  const fOk=fx.every(([no,a,b])=>{ const f=F.find(x=>x.no===no); return f&&f.dep.time.indexOf(a)===0&&f.arr.time.indexOf(b)===0; });
  add(fOk,"三段已購買航班為固定行程","@@TOKEN:t3@@ 2/23 11:00→15:35、@@TOKEN:t1@@ 3/7 11:30→13:20、@@TOKEN:t4@@ 3/16 19:55→3/17 04:20","err");
  let dupId=[], lenBad=[]; DATA.itinerary.forEach(d=>{ if(typeof assignSlotIds==="function") assignSlotIds(d); const ids=d.slotIds||[]; if(ids.length!==d.slots.length) lenBad.push(d.id); if(new Set(ids).size!==ids.length) dupId.push(d.id); });
  add(!dupId.length&&!lenBad.length,"每個活動都有唯一、固定的 ID",dupId.length?"重複："+dupId.join("、"):(lenBad.length?"數目不符："+lenBad.join("、"):"共 "+DATA.itinerary.reduce((a,d)=>a+d.slots.length,0)+" 個活動"),"err");
  const allIds=new Set(); DATA.itinerary.forEach(d=>(d.slotIds||[]).forEach(x=>allIds.add(x)));
  const orphan=["done","fav"].reduce((a,st)=>a+Object.keys(STATE[st]||{}).filter(k=>/^a:/.test(k)&&!allIds.has(k)).length,0);
  add(true,"勾選與收藏對應到目前的活動",orphan?orphan+" 筆屬於另一個行程版本或已調整的活動，資料保留不刪除":"全部對應","info");
  const badLink=(STATE.prepTasks||[]).filter(t=>t&&t.link&&t.link.kind==="hotel"&&!DATA.hotels.some(h=>h.id===t.link.id)).map(t=>t.id);
  add(!badLink.length,"行前任務連結的住宿都存在",badLink.length?"找不到："+badLink.join("、"):"","err");
  const seeds=(STATE.expenses||[]).filter(x=>x.id==="seed-flight-eva-2027");
  add(seeds.length<=1&&seeds.every(x=>Number(x.amount)===@@TOKEN:t5@@),"長榮機票 NT$@@TOKEN:t2@@ 只計入一次、未乘以二",seeds.length?"單人或雙人總價仍待確認":"目前沒有這筆紀錄","err");
  const goa=(STATE.prepTasks||[]).filter(t=>["T04","T05"].includes(t.id));
  add(goa.every(t=>t.status==="不適用"||t.statusBeforeV73!==undefined),"果阿交通由你們自行安排",goa.map(t=>t.id+"："+t.status).join("、"),"warn");
  let bytes=0; try{ bytes=(localStorage.getItem(STORE_KEY)||"").length*2; }catch(e){}
  add(true,"本機儲存空間","文字資料約 "+(bytes/1048576).toFixed(2)+" MB；照片 "+(typeof mediaCache!=="undefined"?mediaCache.length:0)+" 張（另存在 IndexedDB）","info");
  const lb=STATE.lastBackupAt; const days=lb?Math.floor((Date.now()-new Date(lb).getTime())/864e5):null;
  add(!!lb&&days<=7,"最近一次備份",lb?lb.slice(0,16).replace("T"," ")+"（"+days+" 天前）":"這台裝置還沒有下載過備份","warn");
  return R;
}
function v80AuditCard(){ const R=v80Audit(); const bad=R.filter(r=>!r.ok&&r.level==="err").length, warn=R.filter(r=>!r.ok&&r.level!=="err").length;
  const ic=r=>r.ok?(r.level==="info"?"ⓘ":"✓"):(r.level==="err"?"✕":"！");
  return '<div class="card" id="v80Audit"><h3>資料一致性檢查</h3><p class="muted" style="font-size:13px">'+(bad?bad+' 項需要修正':'沒有需要修正的錯誤')+(warn?'，'+warn+' 項提醒':'')+'。每次開啟本頁都會重新檢查。</p><ul style="list-style:none;padding:0;margin:0">'+R.map(r=>'<li style="display:flex;gap:8px;padding:6px 0;border-top:1px solid var(--line)"><span aria-hidden="true" style="min-width:1.2em;font-weight:700">'+ic(r)+'</span><span><strong>'+esc(r.label)+'</strong>'+(r.detail?'<br><span class="muted" style="font-size:13px">'+esc(r.detail)+'</span>':'')+'</span></li>').join("")+'</ul></div>'; }
/* 3. 備份 2.0：記錄各區塊最後修改時間，供跨裝置比較 */
let v80Hash=null;
function v80HashAll(){ const h={}; Object.keys(STATE).forEach(k=>{ if(k==="keyTimes"||k==="lastBackupAt"||k==="lastBackupKind") return; try{ h[k]=JSON.stringify(STATE[k]); }catch(e){} }); return h; }
(function(){ const fSave=saveState; saveState=function(msg){ try{ const h=v80HashAll(); if(v80Hash){ const now=new Date().toISOString(); STATE.keyTimes=STATE.keyTimes||{}; Object.keys(h).forEach(k=>{ if(h[k]!==v80Hash[k]) STATE.keyTimes[k]=now; }); } v80Hash=h; }catch(e){} return fSave(msg); }; })();
const V80_SECTION_ZH={expenses:"花費",albumNotes:"旅行日誌",prepTasks:"行前任務",prepContacts:"行前聯絡人",bookings:"預訂",customPack:"自訂行李",customPlaces:"自訂景點",flowJournal:"流日日誌",knowledge:"知識收藏與進度",done:"行程完成",fav:"收藏",notes:"每日筆記",journal:"日誌",hotelStatus:"住宿狀態",ticketStatus:"票券狀態",transportStatus:"交通狀態",tourStatus:"導覽狀態",packed:"行李勾選",v74Notes:"博物館筆記",dailyNotesV73:"每日課程筆記",dailyNotes:"每日課程筆記（舊）",buddhaStudy:"佛陀學習",learnDone:"章節已讀",learnNotes:"章節筆記",attractionStatus:"景點狀態",shifts:"延誤調整",practiceDone:"練習完成",dayPlaces:"自行加入的景點",custom:"自訂內容",prepFinal:"行前最後確認",tripStatus:"旅程狀態",priority:"優先順序",marketsDone:"市集打卡",marketNotes:"市集筆記",rates:"匯率",ratesDate:"匯率日期",itinVersion:"行程版本",travelers:"人數"};
const V80_LOCAL_ONLY=["keyTimes","lastBackupAt","deviceName","theme","big","importConflicts","migrationLog"];
function v80Counts(){ const c={}; ["expenses","albumNotes","prepTasks","bookings"].forEach(k=>c[k]=(STATE[k]||[]).length); c.knowledge=Object.keys(STATE.knowledge||{}).length; return c; }
function v80Envelope(kind){ return {app:"均大♾️姿大 INDIA 2027",version:2,kind:kind,schema:"V8.0",exportedAt:new Date().toISOString(),device:STATE.deviceName||"",counts:v80Counts(),data:STATE}; }
exportBackup=function(){
  try{ STATE.lastBackupAt=new Date().toISOString(); saveState();
    const text=JSON.stringify(v80Envelope("light"),null,2); const stamp=new Date().toISOString().slice(0,10);
    const how=v73FileOut("JunDa_ZiDa_backup_"+stamp+".json", text, "application/json"); if(how==="download") toast("已下載輕量備份（文字資料，不含照片）");
  }catch(e){ try{ showBox("無法直接下載，請全部複製並自行存成 .json 檔", JSON.stringify(v80Envelope("light"))); }catch(e2){ showError("匯出失敗，請稍後再試。"); } }
};
function exportFullBackup(){
  const go=()=>{ try{ STATE.lastBackupAt=new Date().toISOString(); saveState();
    const env=v80Envelope("full"); env.media=(mediaCache||[]).map(x=>Object.assign({},x)); const text=JSON.stringify(env);
    const stamp=new Date().toISOString().slice(0,10); const how=v73FileOut("JunDa_ZiDa_full_backup_"+stamp+".json", text, "application/json");
    if(how==="download") toast("已下載完整備份（含 "+env.media.length+" 張照片）"); }catch(e){ showError("完整備份失敗：檔案可能太大，請先下載輕量備份，照片另外保存。"); } };
  if(!mediaReady) mediaLoad().then(go); else go();
}
(function(){ const fV=validateBackup; validateBackup=function(obj){
  if(obj&&typeof obj==="object"&&!Array.isArray(obj)&&obj.data&&Number(obj.version)>2) return {errs:["備份版本較新（"+obj.version+"），請更新本 App 後再匯入"]};
  const isV2=obj&&Number(obj.version)===2; const r=fV(isV2?Object.assign({},obj,{version:1}):obj); if(r.errs) return r;
  r.meta={version:isV2?2:(obj&&obj.data?1:0),kind:(obj&&obj.kind)||"light",exportedAt:(obj&&obj.exportedAt)||"",device:(obj&&obj.device)||"",schema:(obj&&obj.schema)||""};
  r.media=Array.isArray(obj&&obj.media)?obj.media.filter(m=>m&&typeof m.id==="string"&&/^data:image\//.test(String(m.data||""))):[];
  r.mediaBad=Array.isArray(obj&&obj.media)?obj.media.length-r.media.length:0;
  return r; }; })();
/* 差異分析：新增、相同、衝突（同 ID 但內容不同） */
function v80KeyOf(x){ return (x&&x.id)||JSON.stringify(x); }
function v80Fp(x){ return x?[x.date,x.cur,Number(x.amount),String(x.name||"").trim(),x.kind||"spend"].join("|"):""; }
function v80Newer(k,incTimes){ const a=(STATE.keyTimes||{})[k]||"", b=(incTimes||{})[k]||""; return b&&b>a?"incoming":"local"; }
function v80Analyze(r){
  const d=r.data, incTimes=d.keyTimes||{}; const rows=[], conflicts=[];
  Object.keys(d).forEach(k=>{ if(V80_LOCAL_ONLY.includes(k)) return; const loc=STATE[k], inc=d[k]; const def=v80Newer(k,incTimes);
    if(LIST_KEYS.includes(k)&&Array.isArray(inc)){ const L=loc||[]; const m=new Map(L.map(x=>[v80KeyOf(x),x])); let nw=0, same=0, cf=0; const fpm=k==="expenses"?new Map(L.map(x=>[v80Fp(x),x])):null;
      inc.forEach(x=>{ const key=v80KeyOf(x); if(!m.has(key)){ if(fpm&&fpm.has(v80Fp(x))){ cf++; conflicts.push({cid:"D|"+k+"|"+key,kind:"dup",k,key,path:k+"/"+key,local:fpm.get(v80Fp(x)),incoming:x,def:"skip"}); return; } nw++; return; } if(JSON.stringify(m.get(key))===JSON.stringify(x)){ same++; return; } cf++; conflicts.push({cid:"L|"+k+"|"+key,kind:"list",k,key,path:k+"/"+key,local:m.get(key),incoming:x,def}); });
      rows.push([k,L.length,inc.length,nw,same,cf]); return; }
    if(isPlainObj(loc)&&isPlainObj(inc)){ const tmp=[]; mergeNoLoss(loc,inc,[k],tmp); const n0=conflicts.length; tmp.forEach(c=>conflicts.push({cid:"O|"+c.path,kind:"obj",k,path:c.path,local:c.local,incoming:c.incoming,def}));
      rows.push([k,Object.keys(loc).length,Object.keys(inc).length,Object.keys(inc).filter(x=>loc[x]===undefined).length,"",conflicts.length-n0]); return; }
    if(loc===undefined||loc===null||loc===""||JSON.stringify(loc)===JSON.stringify(inc)) return;
    conflicts.push({cid:"P|"+k,kind:"prim",k,path:k,local:loc,incoming:inc,def}); rows.push([k,"","","","",1]); });
  const have=new Set((mediaCache||[]).map(x=>x.id)); const mNew=(r.media||[]).filter(m=>!have.has(m.id)).length;
  return {rows,conflicts,mediaNew:mNew,mediaSame:(r.media||[]).length-mNew};
}
function v80Short(v){ let s; try{ s=typeof v==="string"?v:JSON.stringify(v); }catch(e){ s=String(v); } s=String(s); return s.length>90?s.slice(0,90)+"…":s; }
function v80PreviewHtml(r){
  const A=r.analysis, C=A.conflicts, ch=r.choices; const nm=k=>V80_SECTION_ZH[k]||k;
  const meta=r.meta||{}; const metaLine=(meta.kind==="cloud"?"Claude 雲端保存的資料":meta.version===2?(meta.kind==="full"||meta.kind==="zip"?"完整備份":"輕量備份")+"（V8.0 格式）":(meta.version===1?"舊版備份（V7 以前的格式）":"純資料檔"))+(meta.exportedAt?"・匯出時間 "+meta.exportedAt.slice(0,16).replace("T"," "):"")+(meta.device?"・來自「"+meta.device+"」":"");
  const rows=A.rows.filter(x=>x[3]||x[5]||LIST_KEYS.includes(x[0]));
  const tbl='<div style="overflow-x:auto"><table class="kn-stats"><tr><th>資料</th><th>本機</th><th>備份</th><th>新增</th><th>衝突</th></tr>'+rows.map(x=>'<tr><td>'+esc(nm(x[0]))+'</td><td>'+x[1]+'</td><td>'+x[2]+'</td><td>'+x[3]+'</td><td>'+(x[5]?'<strong>'+x[5]+'</strong>':'0')+'</td></tr>').join("")+'</table></div>';
  const opt=(c,v,l)=>'<option value="'+v+'"'+(ch[c.cid]===v?' selected':'')+'>'+l+'</option>';
  const list=C.slice(0,60).map(c=>'<div class="kn-item"><div><strong>'+esc(nm(c.k))+'</strong> <span class="muted" style="font-size:12px">'+esc(c.path)+'</span></div><p style="margin:4px 0;font-size:13px;line-height:1.6"><span class="muted">本機：</span>'+esc(v80Short(c.local))+'<br><span class="muted">備份：</span>'+esc(v80Short(c.incoming))+'</p><label class="j-field" style="margin:0"><span class="muted" style="font-size:12px">處理方式（建議：'+(c.kind==="dup"?"略過：日期、幣別、金額與名稱都和這台裝置的一筆相同，避免重複記帳":(c.def==="incoming"?"採用備份，因為備份中的這個區塊較新":"保留本機"))+'）</span><select data-v80c="'+esc(c.cid)+'">'+(c.kind==="dup"?opt(c,"skip","略過（看起來是同一筆）")+opt(c,"add","仍然加入"):opt(c,"local","保留本機")+opt(c,"incoming","採用備份")+(c.kind==="list"?opt(c,"both","兩者都保留"):""))+'</select></label></div>').join("");
  return '<div class="card" id="importPreview"><h3>匯入預覽（尚未套用）</h3><p class="muted" style="font-size:13px">'+esc(metaLine)+'</p>'+tbl
   +(r.media&&r.media.length?'<p>照片：備份中有 '+r.media.length+' 張，其中 '+A.mediaNew+' 張是這台裝置沒有的'+(r.mediaBad?'；'+r.mediaBad+' 筆格式不正確，已略過':'')+'。</p>':'')
   +(r.stripped.length?'<p class="muted">已忽略預算欄位：'+esc(r.stripped.join("、"))+'。</p>':'')+(r.unknown.length?'<p class="muted">已忽略未知欄位：'+esc(r.unknown.join("、"))+'。</p>':'')
   +(C.length?'<h4>同一筆資料在兩台裝置上不同（'+C.length+' 處）</h4><p class="muted" style="font-size:13px">預設依「各區塊最後修改時間」建議：備份中較新的採用備份，其餘保留本機。舊版備份沒有修改時間，預設保留本機。你可以逐項或一次改變。</p><div class="row"><button data-v80bulk="newer">全部依較新者</button><button data-v80bulk="local">全部保留本機</button><button data-v80bulk="incoming">全部採用備份</button></div>'+list+(C.length>60?'<p class="muted">其餘 '+(C.length-60)+' 處依上方的整批選擇處理。</p>':''):'<p>兩台裝置的同一筆資料沒有衝突。</p>')
   +'<p class="muted" style="font-size:13px">「合併」：加入新資料，衝突依你的選擇處理，並在套用前建立還原點。「覆蓋」：以備份內容取代同名欄位（這台裝置的名稱除外），需再按一次確認。</p><div class="row"><button class="primary" data-import="merge">合併</button><button data-import="replace">覆蓋</button><button data-import="cancel">取消</button></div></div>';
}
showPreview=function(r){
  r.analysis=v80Analyze(r); r.choices={}; r.analysis.conflicts.forEach(c=>r.choices[c.cid]=c.def);
  const old=$("#importPreview"); if(old) old.remove();
  if(!$("#v-sub").classList.contains("active")) setTab("sub",{sub:"settings"});
  $("#v-sub").insertAdjacentHTML("afterbegin",v80PreviewHtml(r)); $("#importPreview").scrollIntoView({behavior:"smooth"});
};
function v80MergeObj(loc,inc,path,ch,log){
  if(inc===undefined) return loc;
  if(loc===undefined||loc===null||loc==="") return inc;
  if(isPlainObj(loc)&&isPlainObj(inc)){ const out=Object.assign({},loc); Object.keys(inc).forEach(k=>{ out[k]=v80MergeObj(loc[k],inc[k],path.concat(k),ch,log); }); return out; }
  if(JSON.stringify(loc)===JSON.stringify(inc)) return loc;
  const p=path.join("/"), c=ch["O|"+p]||"local"; log.push({path:p,local:loc,incoming:inc,chosen:c,at:new Date().toISOString()}); return c==="incoming"?inc:loc;
}
function v80RestorePoint(snap){ try{ localStorage.setItem(STORE_KEY+"-restore",JSON.stringify({at:new Date().toISOString(),state:snap})); return true; }catch(e){ return false; } }
function v80PostImport(){ prepEnsure(); try{ applyItineraryVersion(); flightMigrateV72(); slotIdMigrateV73(true); knMigrateV73(); goaResortMigrateV73(); lodgingMigrateV80(); }catch(e){ console.warn("post-import migration",e); } }
(function(){ const fA=applyImport; applyImport=function(mode){
  if(!pendingImport){ showError("沒有待匯入的備份。"); return; }
  const r=pendingImport; if(!r.analysis){ r.analysis=v80Analyze(r); r.choices={}; r.analysis.conflicts.forEach(c=>r.choices[c.cid]=c.def); }
  const snapshot=JSON.parse(JSON.stringify(STATE)); const rp=v80RestorePoint(snapshot); const keepLocal={}; V80_LOCAL_ONLY.forEach(k=>keepLocal[k]=STATE[k]);
  const d=r.data, ch=r.choices, log=[];
  let next;
  if(mode==="replace"){ next=Object.assign({},STATE,d); ["deviceName","lastBackupAt"].forEach(k=>next[k]=keepLocal[k]); }
  else{ next=Object.assign({},STATE);
    Object.keys(d).forEach(k=>{ if(V80_LOCAL_ONLY.includes(k)) return; const loc=STATE[k], inc=d[k];
      if(LIST_KEYS.includes(k)&&Array.isArray(inc)){ const out=(loc||[]).slice(); const stamp=new Date().toISOString().slice(0,10);
        inc.forEach(x=>{ const key=v80KeyOf(x); const i=out.findIndex(y=>v80KeyOf(y)===key); if(i<0){ const dc=ch["D|"+k+"|"+key]; if(dc==="skip"){ log.push({path:k+"/"+key,local:null,incoming:x,chosen:"skip-duplicate",at:new Date().toISOString()}); return; } out.push(x); return; } if(JSON.stringify(out[i])===JSON.stringify(x)) return;
          const c=ch["L|"+k+"|"+key]||"local"; log.push({path:k+"/"+key,local:out[i],incoming:x,chosen:c,at:new Date().toISOString()});
          if(c==="incoming") out[i]=x; else if(c==="both") out.push(Object.assign({},x,{id:(x.id||"item")+"-copy-"+stamp+"-"+Math.random().toString(36).slice(2,6)})); });
        next[k]=out; return; }
      if(isPlainObj(loc)&&isPlainObj(inc)){ next[k]=v80MergeObj(loc,inc,[k],ch,log); return; }
      if(loc===undefined||loc===null||loc===""||JSON.stringify(loc)===JSON.stringify(inc)){ next[k]=inc; return; }
      const c=ch["P|"+k]||"local"; log.push({path:k,local:loc,incoming:inc,chosen:c,at:new Date().toISOString()}); next[k]=c==="incoming"?inc:loc; });
    const incT=d.keyTimes||{}; next.keyTimes=Object.assign({},STATE.keyTimes||{}); Object.keys(incT).forEach(k=>{ if(incT[k]>(next.keyTimes[k]||"")) next.keyTimes[k]=incT[k]; });
    if(log.length) next.importConflicts=((STATE.importConflicts||[]).concat(log)).slice(-200);
  }
  STATE=next; v80Hash=null; v80PostImport();
  if(!saveState("已匯入備份")){ STATE=snapshot; showError("儲存失敗，已還原為匯入前的資料。"); return; }
  const media=(r.media||[]); const have=new Set((mediaCache||[]).map(x=>x.id)); const add=media.filter(m=>!have.has(m.id));
  const after=()=>{ pendingImport=null; const p=$("#importPreview"); if(p) p.remove();
    const kept=log.filter(x=>x.chosen!=="incoming").length;
    toast("已套用備份（"+(mode==="replace"?"覆蓋":"合併")+"）"+(add.length?"，加入 "+add.length+" 張照片":"")+(log.length?"；"+log.length+" 處衝突已依選擇處理"+(kept?"（"+kept+" 處保留本機）":""):"")+(rp?"；已建立還原點":"；還原點未建立（儲存空間不足）"));
    rerenderCurrent(); };
  if(add.length){ Promise.all(add.map(m=>mediaSave(m))).then(after,after); } else after();
}; })();
function v80RestoreInfo(){ try{ const raw=localStorage.getItem(STORE_KEY+"-restore"); if(!raw) return null; const o=JSON.parse(raw); return o&&o.state?o:null; }catch(e){ return null; } }
function v80DoRestore(){ const o=v80RestoreInfo(); if(!o){ showError("沒有可用的還原點。"); return; } const cur=JSON.parse(JSON.stringify(STATE)); STATE=Object.assign({},STATE,o.state); ["deviceName","theme","big"].forEach(k=>STATE[k]=cur[k]); v80Hash=null; v80PostImport(); if(!saveState("已還原到匯入前的資料")){ STATE=cur; showError("還原失敗，資料未變動。"); return; } rerenderCurrent(); }
function v80BackupCard(){ const rp=v80RestoreInfo();
  return '<div class="card" id="v80Backup"><h3>備份 2.0：完整備份、比較與還原</h3>'
   +'<p class="muted" style="font-size:13px">目前所有資料只存在這台裝置的瀏覽器：文字資料在 LocalStorage，照片在 IndexedDB。<strong>沒有雲端同步</strong>，兩人的手機之間要用備份檔手動合併；未經你們同意，App 不會上傳任何資料。</p>'
   +'<label class="j-field"><span>這台裝置的名稱（會寫進備份，方便合併時辨認）</span><input id="v80Dev" maxlength="40" placeholder="例如：均大的 iPhone" value="'+esc(STATE.deviceName||"")+'"></label>'
   +'<div class="row"><button class="primary" id="btnExport">下載輕量備份（文字資料）</button><button id="btnExportFull">下載完整備份（含照片）</button></div>'
   +'<p class="muted" style="font-size:13px">匯入：用上方「資料備份與還原」的選擇檔案按鈕。匯入前會先顯示比較：新增幾筆、哪些同一筆資料在兩台裝置上內容不同，並讓你逐項決定。</p>'
   +'<p class="muted" style="font-size:13px">上次備份：'+(STATE.lastBackupAt?esc(STATE.lastBackupAt.slice(0,16).replace("T"," ")):"尚未備份")+'。完整備份會把照片轉成文字一起存進檔案，照片多時檔案會很大。電子票券與文件中心完成後，文件也會納入完整備份。</p>'
   +(rp?'<div class="row"><button class="ghost" data-v80restore="1">還原到最近一次匯入前（'+esc(rp.at.slice(0,16).replace("T"," "))+'）</button></div>':'')
   +'<details style="margin-top:6px"><summary>換版本或改檔名時，資料會不會不見？</summary><p class="muted" style="font-size:13px;line-height:1.8">更新到新版本時，App 使用同一個儲存位置，資料會保留，並在開啟時自動遷移。但瀏覽器是依「網址」區分儲存空間：如果改用不同的網址或改了檔名再用檔案方式開啟，有些瀏覽器會把它當成另一個網站，看不到原本的資料。所以換檔案、換網址或換手機前，請先下載備份，再到新的地方匯入。</p></details></div>';
}
(function(){ const fS=subSettings; subSettings=function(){ let h=fS(); h=h.replace('<div class="row"><button class="primary" id="btnExport">下載 JSON 備份</button>','<div class="row">');
  const mk='<div class="card"><h3>版本與資料保留</h3>'; const i=h.indexOf(mk); const add=v80BackupCard()+v80AuditCard(); return i<0?h+add:h.slice(0,i)+add+h.slice(i); }; })();
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("#btnExportFull,[data-v80bulk],[data-v80restore]"):null; if(!t) return;
  safe(()=>{
    if(t.id==="btnExportFull"){ exportFullBackup(); return; }
    if(t.dataset.v80restore){ twoStepConfirm(t,"v80-restore",()=>v80DoRestore()); return; }
    if(t.dataset.v80bulk&&pendingImport&&pendingImport.analysis){ const m=t.dataset.v80bulk; pendingImport.analysis.conflicts.forEach(c=>pendingImport.choices[c.cid]=c.kind==="dup"?(m==="incoming"?"add":"skip"):(m==="newer"?c.def:m));
      document.querySelectorAll("[data-v80c]").forEach(s=>{ s.value=pendingImport.choices[s.getAttribute("data-v80c")]; }); toast(m==="newer"?"已依較新者設定":(m==="local"?"已設定全部保留本機":"已設定全部採用備份")); }
  },"備份");
});
document.addEventListener("change", function(ev){ const t=ev.target; if(!t) return;
  if(t.matches&&t.matches("[data-v80c]")&&pendingImport&&pendingImport.choices){ pendingImport.choices[t.getAttribute("data-v80c")]=t.value; return; }
  if(t.id==="v80Dev"){ STATE.deviceName=String(t.value||"").trim().slice(0,40); saveState("已儲存裝置名稱"); }
});
