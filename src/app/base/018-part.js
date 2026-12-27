/* =========================================================
   路由與事件
   ========================================================= */
let currentTab = "home";
function setTab(tab, opts){
  currentTab = tab;
  if(tab==="sub" && opts && opts.sub) currentSub = opts.sub;
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  document.querySelectorAll("nav.bottom button").forEach(b=>b.classList.toggle("on", b.dataset.sub ? (tab==="sub" && currentSub===b.dataset.sub) : (b.dataset.go===tab || (b.dataset.go==="more" && tab==="sub" && !["learn","flow"].includes(currentSub)))));
  const id = {home:"v-home",itin:"v-itin",map:"v-map",budget:"v-budget",more:"v-more",sub:"v-sub"}[tab] || "v-home";
  const el=document.getElementById(id); if(el) el.classList.add("active");
  render(tab, opts||{});
  window.scrollTo({top:0,behavior:"instant"});
}
function render(tab, opts){
  if(tab==="home") $("#v-home").innerHTML = renderHome();
  else if(tab==="itin") $("#v-itin").innerHTML = renderItinerary();
  else if(tab==="map"){ $("#v-map").innerHTML = renderMap(); fillMapDay(); }
  else if(tab==="budget") $("#v-budget").innerHTML = renderBudget();
  else if(tab==="more") $("#v-more").innerHTML = renderMore();
  else if(tab==="sub") $("#v-sub").innerHTML = renderSub(opts.sub);
  if(tab==="sub") {
    const s=$("#v-sub"); if(s && opts.sub==="settings") updateStorageInfo();
  }
  applyPrefs();
}
function applyPrefs(){
  document.body.classList.toggle("dark", STATE.theme==="dark");
  document.body.classList.toggle("big", !!STATE.big);
  const b=$("#btnTheme"); if(b) b.textContent = STATE.theme==="dark" ? "☀" : "🌙";
}
function updateStorageInfo(){
  const el=$("#storageInfo"); if(!el) return;
  try{ const size=(localStorage.getItem(STORE_KEY)||"").length; el.textContent="目前已儲存約 "+(size/1024).toFixed(1)+" KB。"; }
  catch(e){ el.textContent="無法讀取本機儲存狀態，請直接匯出備份。"; }
}

document.addEventListener("click", function(ev){
  const t = ev.target.closest("button, [data-go], [data-sub], [data-day], [data-copy], [data-inquiry], [data-fav-slot]");
  if(!t) return;
  safe(()=>handleClick(t, ev), "操作");
});

function handleClick(t, ev){
  if(t.dataset.sub && t.tagName==="BUTTON" && t.closest("nav.bottom")){ setTab("sub",{sub:t.dataset.sub}); return; }
  if(t.dataset.go && t.tagName==="BUTTON" && t.closest("nav.bottom")){ setTab(t.dataset.go); return; }
  if(t.dataset.go && !t.closest("nav.bottom")){ if(t.dataset.sub){ setTab("sub",{sub:t.dataset.sub}); return; } setTab(t.dataset.go); return; }
  if(t.dataset.subBack){ setTab("more"); return; }
  if(t.dataset.sub){ setTab("sub",{sub:t.dataset.sub}); return; }
  if(t.dataset.day){ activeDay=t.dataset.day; $("#v-itin").innerHTML=renderItinerary(); return; }
  if(t.dataset.copy!==undefined){ copyText(t.dataset.copy); return; }
  if(t.dataset.inquiry){ copyText(inquiryText(t.dataset.inquiry)); return; }
  if(t.dataset.favSlot){ STATE.fav[t.dataset.favSlot]=!STATE.fav[t.dataset.favSlot]; saveState("已收藏更新"); rerenderCurrent(); return; }
  if(t.dataset.copyDay){ const d=DATA.itinerary.find(x=>x.id===t.dataset.copyDay); copyText(d.places.map(p=>DATA.attractions[p]&&DATA.attractions[p].en).filter(Boolean).join("\n")||"無景點"); return; }
  if(t.dataset.printDay){ printPage(); return; }
  if(t.dataset.engDay!==undefined){ setTab("sub",{sub:"english"}); return; }
  if(t.dataset.expEdit){ editExpense(t.dataset.expEdit); return; }
  if(t.dataset.expDel){ twoStepConfirm(t,"exp"+t.dataset.expDel,()=>{ STATE.expenses=STATE.expenses.filter(x=>x.id!==t.dataset.expDel); saveState("已刪除"); rerenderCurrent(); }); return; }
  if(t.dataset.packDel!==undefined){ STATE.customPack.splice(Number(t.dataset.packDel),1); saveState("已刪除"); rerenderCurrent(); return; }
  if(t.dataset.albumDel!==undefined){ STATE.albumNotes.splice(Number(t.dataset.albumDel),1); saveState("已刪除"); rerenderCurrent(); return; }
  if(t.id==="btnTheme"){ STATE.theme = STATE.theme==="dark"?"light":"dark"; saveState("已切換模式"); applyPrefs(); return; }
  if(t.id==="btnSize"||t.id==="setSize"){ STATE.big=!STATE.big; saveState("已調整字體"); applyPrefs(); return; }
  if(t.id==="setTheme"){ STATE.theme = STATE.theme==="dark"?"light":"dark"; saveState("已切換模式"); applyPrefs(); rerenderCurrent(); return; }
  if(t.id==="setPrint"){ printPage(); return; }
  if(t.id==="btnExport"){ exportBackup(); return; }
  if(t.id==="btnClear"){ twoStepConfirm(t,"clearAll",()=>{ STATE=Object.assign({},STATE,{done:{},dayDone:{},fav:{},notes:{},expenses:[],hotelStatus:{},ticketStatus:{},transportStatus:{},tourStatus:{},packed:{},customPack:[],learnDone:{},learnNotes:{},buddhaStudy:{},attractionStatus:{},marketsDone:{},marketNotes:{},albumNotes:[],prepTasks:[],prepContacts:[],prepFinal:{},prepSeeded:false}); prepEnsure(); saveState("已清除"); rerenderCurrent(); }); return; }
  if(t.id==="expReset"){ const f=$("#expForm"); if(f){ f.reset(); f.elements.namedItem("eid").value=""; } return; }
  if(t.id==="expCsv"){ exportExpensesCsv(); return; }
  if(t.id==="addPack"){ const v=($("#newPack").value||"").trim(); if(!v){ toast("請先輸入項目名稱"); return; } STATE.customPack.push(v); saveState("已新增"); rerenderCurrent(); return; }
  if(t.id==="albSave"){ saveAlbum(); return; }
  if(t.dataset.copyBox){ copyText(($("#outText")||{}).value||""); return; }
  if(t.id==="outClose"){ const b=$("#outBox"); if(b) b.remove(); return; }
  if(t.id==="albExport"){ copyText(STATE.albumNotes.map(n=>n.date+" "+n.city+"\n"+n.text+"\n心情："+(n.mood||"")+" 感謝："+(n.thanks||"")).join("\n\n")); return; }
  if(t.id==="engCopy"){ copyText(englishItinerary($("#engDay").value)); return; }
  if(t.id==="engPrint"){ printPage(); return; }
}
function rerenderCurrent(){
  const active=document.querySelector(".view.active");
  if(!active) return;
  if(active.id==="v-home") render("home");
  else if(active.id==="v-itin") render("itin");
  else if(active.id==="v-budget") render("budget");
  else if(active.id==="v-sub") render("sub",{sub:currentSub});
  else if(active.id==="v-more") render("more");
  else if(active.id==="v-map") render("map");
}
let currentSub="settings";

/* 頁內二次確認（瀏覽器的 confirm 在本頁面環境中無法使用） */
let pendingDelete=null;
function twoStepConfirm(btn, key, action){
  if(pendingDelete===key){ pendingDelete=null; action(); }
  else { pendingDelete=key; btn.textContent="再按一次確認"; toast("再按一次確認，此動作無法復原"); setTimeout(()=>{ if(pendingDelete===key){ pendingDelete=null; btn.textContent="刪除"; } },4000); }
}
function printPage(){ toast("請使用瀏覽器的列印功能（Ctrl/⌘ + P），可選「另存為 PDF」"); }

/* 記帳：新增與編輯 */

function showBox(title, text){
  const el=$("#v-sub"); const box=$("#outBox");
  const html='<div class="card" id="outBox"><h3>'+esc(title)+'</h3><textarea id="outText" style="min-height:160px;font-family:monospace;font-size:13px" readonly>'+esc(text)+'</textarea><div class="row" style="margin-top:8px"><button class="primary" data-copy-box="1">複製全部</button><button id="outClose">關閉</button></div></div>';
  if(!el || !el.classList.contains("active")){ setTab("sub",{sub:"settings"}); }
  const target=$("#v-sub")||$("#v-budget");
  target.insertAdjacentHTML("afterbegin", html);
  $("#outBox").scrollIntoView({behavior:"smooth"});
}
function exportBackup(){
  try{
    const payload={app:"均大♾️姿大 INDIA 2027",version:1,exportedAt:new Date().toISOString(),data:STATE};
    const text=JSON.stringify(payload,null,2);
    const stamp=new Date().toISOString().slice(0,10);
    const how=v73FileOut("JunDa_ZiDa_backup_"+stamp+".json", text, "application/json");
    if(how==="download") toast("已下載 JSON 備份");
  }catch(e){
    try{ showBox("無法直接下載，請全部複製並自行存成 .json 檔", JSON.stringify({app:"均大♾️姿大 INDIA 2027",version:1,exportedAt:new Date().toISOString(),data:STATE})); }
    catch(e2){ showError("匯出失敗，請稍後再試。"); }
  }
}
// 2. no-loss merge: keep local value on conflict, record the incoming value for review
function isPlainObj(x){ return x&&typeof x==="object"&&!Array.isArray(x); }
function mergeNoLoss(local, incoming, path, conflicts){
  if(incoming===undefined) return local;
  if(local===undefined || local===null || local==="") return incoming;
  if(isPlainObj(local)&&isPlainObj(incoming)){
    const out=Object.assign({},local);
    Object.keys(incoming).forEach(k=>{ out[k]=mergeNoLoss(local[k], incoming[k], path.concat(k), conflicts); });
    return out;
  }
  if(JSON.stringify(local)===JSON.stringify(incoming)) return local;
  conflicts.push({path:path.join("/"), local:local, incoming:incoming, at:new Date().toISOString()});
  return local;
}
const BACKUP_APPS=["ELLA INDIA 2027","均大♾️姿大 INDIA 2027"];
const BUDGET_KEY_RE=/budget|預算/i;
const LIST_KEYS=["expenses","albumNotes","customPack","customPlaces","bookings","prepTasks","prepContacts"];
let pendingImport=null;
function validateBackup(obj){
  const errs=[];
  if(!obj||typeof obj!=="object"||Array.isArray(obj)) return {errs:["檔案不是 JSON 物件"]};
  const hasEnvelope = obj.data && typeof obj.data==="object" && !Array.isArray(obj.data);
  const data = hasEnvelope ? obj.data : obj;
  if(hasEnvelope && !BACKUP_APPS.includes(obj.app)) errs.push("備份的 app 名稱不符，可能不是本 App 的備份");
  if(hasEnvelope && Number(obj.version)>1) errs.push("備份版本較新，請更新本檔後再匯入");
  LIST_KEYS.forEach(k=>{ if(data[k]!==undefined && !Array.isArray(data[k])) errs.push(k+" 應為陣列"); });
  if(Array.isArray(data.expenses)) data.expenses.forEach((x,i)=>{ if(!x||typeof x!=="object"||!isFinite(Number(x.amount))||!x.date) errs.push("第 "+(i+1)+" 筆支出缺少日期或金額"); });
  if(errs.length) return {errs};
  const clean={}, stripped=[], unknown=[];
  Object.keys(data).forEach(k=>{
    if(BUDGET_KEY_RE.test(k)) stripped.push(k);
    else if(k in STATE) clean[k]=data[k];
    else unknown.push(k);
  });
  return {data:clean, stripped, unknown};
}
function showPreview(r){
  const d=r.data;
  const exp=(d.expenses||[]).length, alb=(d.albumNotes||[]).length;
  const other=Object.keys(d).filter(k=>!LIST_KEYS.includes(k)).length;
  let text="花費 "+exp+" 筆、日誌 "+alb+" 則、其他設定 "+other+" 項。";
  if(r.stripped.length) text+=" 已忽略預算欄位："+r.stripped.join("、")+"。";
  if(r.unknown.length) text+=" 已忽略未知欄位："+r.unknown.join("、")+"。";
  const old=$("#importPreview"); if(old) old.remove();
  if(!$("#v-sub").classList.contains("active")) setTab("sub",{sub:"settings"});
  $("#v-sub").insertAdjacentHTML("afterbegin",'<div class="card" id="importPreview"><h3>匯入預覽（尚未套用）</h3><p>'+esc(text)+'</p><p class="muted">「合併」保留現有花費與日誌，依編號去重後加入，其他設定以備份為準。「覆蓋」會以備份內容取代同名欄位，需再按一次確認。</p><div class="row"><button class="primary" data-import="merge">合併</button><button data-import="replace">覆蓋</button><button data-import="cancel">取消</button></div></div>');
  $("#importPreview").scrollIntoView({behavior:"smooth"});
}
function importBackupText(txt){
  let obj;
  try{ obj=JSON.parse(txt); }catch(e){ showError("匯入失敗：不是有效的 JSON 檔，資料未變動。"); return; }
  const r=validateBackup(obj);
  if(r.errs){ showError("匯入失敗："+r.errs.join("；")+"。資料未變動。"); return; }
  pendingImport=r;
  showPreview(r);
}
function applyImport(mode){
  if(!pendingImport){ showError("沒有待匯入的備份。"); return; }
  const d=pendingImport.data;
  const snapshot=JSON.parse(JSON.stringify(STATE));
  let next;
  if(mode==="replace"){ next=Object.assign({}, STATE, d); }
  else{
    next=Object.assign({}, STATE);
    const conflicts=[];
    Object.keys(d).forEach(k=>{
      if(k==="flowJournal"){ next[k]=mergeNoLoss(STATE[k]||{}, d[k], [k], conflicts); } else if(LIST_KEYS.includes(k)){
        const keyOf=x=>(x&&x.id)||JSON.stringify(x);
        const seen=new Set((STATE[k]||[]).map(keyOf));
        next[k]=(STATE[k]||[]).concat((d[k]||[]).filter(x=>!seen.has(keyOf(x))));
      } else if(STATE[k] && typeof STATE[k]==="object" && !Array.isArray(STATE[k]) && d[k] && typeof d[k]==="object" && !Array.isArray(d[k])){
        next[k]=mergeNoLoss(STATE[k], d[k], [k], conflicts);
      } else next[k]=d[k];
    });
    if(conflicts.length){ next.importConflicts=((STATE.importConflicts||[]).concat(conflicts)).slice(-200); }
  }
  STATE=next;
  prepEnsure();
  try{ applyItineraryVersion(); flightMigrateV72(); slotIdMigrateV73(true); knMigrateV73(); goaResortMigrateV73(); }catch(e){ console.warn("post-import migration",e); }
  if(!saveState("已匯入備份")){ STATE=snapshot; showError("儲存失敗，已還原為匯入前的資料。"); return; }
  pendingImport=null;
  const p=$("#importPreview"); if(p) p.remove();
  const addedConf=((STATE.importConflicts||[]).length)-((snapshot.importConflicts||[]).length);
  toast("已套用備份（"+(mode==="replace"?"覆蓋":"合併")+"）"+(addedConf>0?"；有 "+addedConf+" 處內容不同，已保留本機版本並記錄衝突":""));
  rerenderCurrent();
}
document.addEventListener("click", function(ev){
  const b=ev.target.closest ? ev.target.closest("[data-import]") : null;
  if(!b) return;
  safe(()=>{
    const mode=b.dataset.import;
    if(mode==="cancel"){ pendingImport=null; const p=$("#importPreview"); if(p) p.remove(); toast("已取消匯入，資料未變動"); return; }
    if(mode==="replace"){ twoStepConfirm(b,"import-replace",()=>applyImport("replace")); return; }
    applyImport("merge");
  },"匯入");
});

function saveAlbum(){
  const text=($("#albText").value||"").trim();
  if(!text){ toast("請先輸入內容"); return; }
  STATE.albumNotes.unshift({date:$("#albDate").value, city:$("#albCity").value.trim(), text, mood:$("#albMood").value.trim(), thanks:$("#albThanks").value.trim()});
  saveState("日誌已儲存"); rerenderCurrent();
}

/* 表單與輸入事件（自動儲存） */
document.addEventListener("submit", function(ev){
  if(!ev.target||!ev.target.getAttribute||ev.target.getAttribute("id")!=="expForm") return;
  ev.preventDefault();
  safe(()=>{
    const f=ev.target;
    if(!f.elements.namedItem("date").value||!f.elements.namedItem("city").value.trim()||!f.elements.namedItem("name").value.trim()||!(Number(f.elements.namedItem("amount").value)>=0)){ $("#expHint").textContent="請填寫日期、城市、支出名稱與金額。"; return; }
    const rec=readExpenseForm(f);
    const i=STATE.expenses.findIndex(e=>e.id===rec.id);
    if(i>=0) STATE.expenses[i]=rec; else STATE.expenses.push(rec);
    saveState("已儲存支出"); rerenderCurrent();
  }, "記帳");
});

document.addEventListener("input", function(ev){
  const el=ev.target;
  safe(()=>{
    if(el.dataset.note!==undefined){ STATE.notes[el.dataset.note]=el.value; saveState(); }
    else if(el.dataset.learnnote!==undefined){ STATE.learnNotes[el.dataset.learnnote]=el.value; saveState(); }
    else if(el.dataset.marketnote!==undefined){ STATE.marketNotes[el.dataset.marketnote]=el.value; saveState(); }
    else if(el.dataset.hotelField!==undefined){ const [id,f]=el.dataset.hotelField.split("|"); STATE.hotelStatus[id]=Object.assign({},STATE.hotelStatus[id],{[f]:el.value}); saveState(); }
    else if(el.dataset.tour!==undefined){ const [i,f]=el.dataset.tour.split("|"); STATE.tourStatus[i]=Object.assign({},STATE.tourStatus[i],{[f]:el.value}); saveState(); }
    else if(el.dataset.trans!==undefined){ STATE.transportStatus[el.dataset.trans]=el.value; saveState(); }
    else if(el.id==="learnSearch"){ filterLearn(el.value); }
    else if(el.id==="rateINR"||el.id==="rateUSD"){ STATE.rates.INR=Number($("#rateINR").value)||0; STATE.rates.USD=Number($("#rateUSD").value)||0; saveState(); }
    else if(el.id==="rateDate"){ STATE.ratesDate=el.value; saveState(); }
  }, "儲存");
});

document.addEventListener("change", function(ev){
  const el=ev.target;
  safe(()=>{
    if(el.id==="datePick"){ viewDate=el.value; render("home"); return; }
    if(el.id==="mapDay"){ fillMapDay(); return; }
    if(el.id==="engDay"){ $("#engOut").innerHTML='<pre style="white-space:pre-wrap;font-family:inherit;font-size:14px">'+esc(englishItinerary(el.value))+'</pre>'; return; }
    if(el.id==="btnImport"){ const f=el.files&&el.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>importBackupText(String(r.result)); r.onerror=()=>showError("無法讀取檔案。"); r.readAsText(f); return; }
    if(el.dataset.slot!==undefined){ STATE.done[el.dataset.slot]=el.checked; saveState(); rerenderCurrent(); return; }
    if(el.dataset.dayDone!==undefined){ STATE.dayDone[el.dataset.dayDone]=el.checked; saveState(el.checked?"今日已打卡":""); rerenderCurrent(); return; }
    if(el.dataset.att!==undefined){ STATE.attractionStatus[el.dataset.att]=el.value; saveState("已更新打卡狀態"); return; }
    if(el.dataset.pack!==undefined){ STATE.packed[el.dataset.pack]=el.checked; saveState(); rerenderCurrent(); return; }
    if(el.dataset.status!==undefined){ if(el.dataset.status==="ticket"){ STATE.ticketStatus[el.dataset.id]=el.value; } saveState("已更新狀態"); return; }
    if(el.dataset.hotelConfirm!==undefined){ const id=el.dataset.hotelConfirm; STATE.hotelStatus[id]=Object.assign({},STATE.hotelStatus[id],{confirmed:el.checked}); saveState(); rerenderCurrent(); return; }
    if(el.dataset.hotelPaid!==undefined){ const id=el.dataset.hotelPaid; STATE.hotelStatus[id]=Object.assign({},STATE.hotelStatus[id],{paid:el.checked}); saveState(); return; }
    if(el.dataset.tourOk!==undefined){ const i=el.dataset.tourOk; STATE.tourStatus[i]=Object.assign({},STATE.tourStatus[i],{ok:el.checked}); saveState(); return; }
    if(el.dataset.market!==undefined){ STATE.marketsDone[el.dataset.market]=el.checked; saveState(el.checked?"市集已打卡":""); rerenderCurrent(); return; }
    if(el.dataset.learndone!==undefined){ STATE.learnDone[el.dataset.learndone]=el.checked; saveState(); rerenderCurrent(); return; }
    if(el.dataset.hotelField!==undefined){ return; }
    if(el.dataset.att!==undefined){ return; }
  }, "操作");
});

function filterLearn(q){
  const s=(q||"").trim().toLowerCase();
  document.querySelectorAll("#learnList details").forEach(d=>{
    const t=d.textContent.toLowerCase();
    d.style.display = !s || t.includes(s) ? "" : "none";
  });
}

/* 錯誤保護：未預期錯誤只提示，不讓頁面失效 */
window.addEventListener("error", function(e){ showError("發生未預期錯誤，其他功能仍可使用。"); });
window.addEventListener("unhandledrejection", function(){ showError("發生未預期錯誤，其他功能仍可使用。"); });

