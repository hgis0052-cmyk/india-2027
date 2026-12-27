/* ===== V7.3 第六批｜靈性閱讀介面、靈魂覺察日誌、圖像素材匯入 ===== */
/* --- 三種閱讀模式（保留原有午間內容於晨間模式中） --- */
/* --- 靈魂覺察日誌欄位（規格第 17 節）；V6.2 原有欄位完整保留 --- */
const J_FIELDS_V73=[["intent","晨間意圖"],["dream","夢境與象徵"],["body","當日身體感受"],["emotion","當日情緒"],["site","宗教場所感悟"],["synchron","偶然事件的個人詮釋"],["askq","想詢問導師或導遊的問題"],["insight","深層覺察"],["lightshadow","光明與陰影"],["attach","個人執著"],["wisdom","神聖智慧"],["alchemy","內在煉金術"],["dialogue","雙人靈魂對話"],["gratitude","今日感恩"],["action","回到生活的具體行動"]];
const J_GROUPS=[["晨間",["intent","dream"]],["白天",["body","emotion","site","synchron","askq"]],["夜間",["insight","lightshadow","attach","wisdom","alchemy","gratitude","action"]],["兩個人",["dialogue"]]];
function jLabel(k){ const a=J_FIELDS_V73.find(x=>x[0]===k)||J_FIELDS.find(x=>x[0]===k); return a?a[1]:k; }
function jAllFields(){ return J_FIELDS_V73.concat(J_FIELDS); }
function jFieldHtml(who,date,e,k){ return '<label class="j-field"><span>'+esc(jLabel(k))+'</span><textarea rows="2" data-jw="'+who+'" data-jd="'+date+'" data-jk="'+k+'">'+esc(e[k]||"")+'</textarea></label>'; }
/* --- 夜間覺察紀錄模式 --- */
let jq="", jqWho="all", jqDate="";
function journalSearch(){
  const J=jStore(); const q=jq.trim().toLowerCase(); const out=[];
  const name={jun:"均大",zi:"姿大",shared:"共同"};
  ["jun","zi","shared"].forEach(w=>{
    if(jqWho!=="all"&&jqWho!==w) return;
    Object.keys(J[w]||{}).sort().forEach(dt=>{
      if(jqDate&&dt!==jqDate) return;
      const e=J[w][dt]||{}; const f=FLOW_DAYS.find(x=>x.date===dt); const theme=f?f.theme:"";
      jAllFields().forEach(([k,l])=>{ const v=String(e[k]||"").trim(); if(!v) return;
        const hay=(v+" "+l+" "+theme).toLowerCase();
        if(!q||hay.indexOf(q)>-1) out.push({w,who:name[w],dt,day:f?f.day:"",theme,label:l,v}); });
    });
  });
  return out;
}
function journalTools(){
  const opts='<option value="">全部日期</option>'+FLOW_DAYS.map(f=>'<option value="'+f.date+'"'+(jqDate===f.date?' selected':'')+'>'+f.date.slice(5)+'（第 '+f.day+' 天）'+esc(f.theme)+'</option>').join('');
  const whoOpt=[["all","全部"],["jun","均大"],["zi","姿大"],["shared","共同"]].map(([k,l])=>'<option value="'+k+'"'+(jqWho===k?' selected':'')+'>'+l+'</option>').join('');
  let res='';
  if(jq||jqDate||jqWho!=="all"){
    const r=journalSearch();
    res='<p class="muted">找到 '+r.length+' 筆</p>'+r.slice(0,80).map(x=>{ const i=x.v.toLowerCase().indexOf(jq.trim().toLowerCase()); const sn=(jq&&i>-1)?x.v.slice(Math.max(0,i-30),i+60):x.v.slice(0,90);
      return '<div class="card" style="padding:10px"><strong>'+esc(x.dt.slice(5))+'（第 '+esc(x.day)+' 天）｜'+esc(x.who)+'｜'+esc(x.label)+'</strong><p style="margin:4px 0">'+esc(sn)+(x.v.length>sn.length?'…':'')+'</p><button class="ghost" style="min-height:30px;font-size:12px" data-jopen="'+x.dt+'">打開這一天的紀錄</button></div>'; }).join('');
  }
  return '<div class="card"><h3>日誌搜尋、匯出與備份</h3><p class="muted" style="font-size:13px">均大、姿大與共同日誌分開儲存在這台裝置的瀏覽器中，也會一起寫進「設定與資料備份」的 JSON 備份。本日誌不做任何評分，不計算靈魂等級、覺醒指數或脈輪健康。</p>'
    +'<div class="row" style="gap:6px;align-items:flex-end"><label style="flex:1 1 160px">關鍵字或主題<input id="jq" type="search" value="'+esc(jq)+'" placeholder="例如：恆河、感恩、新月"></label><label>誰的日誌<select id="jqWho">'+whoOpt+'</select></label><label style="flex:1 1 200px">日期<select id="jqDate">'+opts+'</select></label><button data-jsearch="1">搜尋</button>'+((jq||jqDate||jqWho!=="all")?'<button class="ghost" data-jsearch="clear">清空條件</button>':'')+'</div>'
    +res
    +'<h4>匯出</h4><div class="row" style="gap:6px">'+[["jun","均大"],["zi","姿大"],["shared","共同"],["all","全部"]].map(([k,l])=>'<button class="ghost" data-jexp="'+k+'|md">'+l+'（Markdown）</button>').join('')+'<button class="ghost" data-jexp="all|json">全部（JSON）</button></div>'
    +'<p class="muted" style="font-size:12px">匯出的檔案含私人日誌，只存到你的裝置，請勿公開張貼。也可以在下方匯出 HTML 紀念冊。</p></div>'+v64ExportCard();
}
function journalMarkdown(which){
  const J=jStore(); const keys=which==="all"?["jun","zi","shared"]:[which]; const name={jun:"均大",zi:"姿大",shared:"共同"};
  let md="# 均大♾️姿大 INDIA 2027｜靈魂覺察日誌（私人）\n\n> 本檔案含私人日誌，請勿公開張貼。\n";
  keys.forEach(k=>{ md+="\n## "+name[k]+"\n";
    FLOW_DAYS.forEach(f=>{ const e=(J[k]||{})[f.date]; if(!e) return;
      const rows=jAllFields().filter(([x])=>e[x]&&String(e[x]).trim());
      if(!rows.length) return;
      md+="\n### "+f.date+"｜第 "+f.day+" 天｜"+f.theme+"\n";
      rows.forEach(([x,l])=>{ md+="\n**"+l+"**\n\n"+String(e[x]).trim()+"\n"; });
    }); });
  return md;
}
function journalModeHtml(d, people){
  const forms=people.map(w=>v62JournalForm(w==="均大"?"jun":"zi", d.date, w+"的夜間覺察紀錄")).join('');
  return forms+v62JournalForm("shared", d.date, "共同的夜間覺察紀錄")+journalTools();
}
/* --- 六個核心閱讀入口 --- */
function hubIcon(kind){
  const P={astro:'<circle cx="24" cy="24" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
   jun:'<circle cx="24" cy="24" r="10" fill="currentColor" opacity=".18"/><circle cx="24" cy="24" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 38h20M17 42h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
   zi:'<path d="M30 10a14 14 0 1 0 0 28a11 11 0 1 1 0-28z" fill="currentColor" opacity=".2" stroke="currentColor" stroke-width="2"/>',
   shared:'<circle cx="18" cy="24" r="10" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="30" cy="24" r="10" fill="none" stroke="currentColor" stroke-width="2"/>',
   wisdom:'<path d="M24 8l13 22H11z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 40L11 18h26z" fill="none" stroke="currentColor" stroke-width="2" opacity=".7"/><circle cx="24" cy="24" r="2" fill="currentColor"/>',
   journey:'<path d="M8 36c8-14 16 6 24-8s8-10 8-10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="36" r="3" fill="currentColor"/><circle cx="40" cy="18" r="3" fill="currentColor"/>'};
  return '<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true" style="color:var(--saffron)">'+(P[kind]||'')+'</svg>';
}
function readingHubHtml(d){
  const T=[["astro","今日宇宙星象","月亮、相位與 Panchanga"],["jun","均大靈魂之書","十二層深度文章"],["zi","姿大靈魂之書","十二層深度文章"],["shared","雙人共同探索","對話與共同任務"],["wisdom","神聖智慧與內在煉金術","今日象徵與學習專區"],["journey","22天覺醒旅程","五個階段的地圖"]];
  return '<div class="card"><strong>第 '+d.day+' 天的六個閱讀入口</strong><div class="hub-grid" style="margin-top:8px">'
    +T.map(([k,l,s])=>'<button class="hub-tile" data-hub="'+k+'">'+hubIcon(k)+'<b>'+l+'</b><span class="muted" style="font-size:12px">'+s+'</span></button>').join('')+'</div></div>';
}
function wisdomHub(){
  const d=FLOW_DAYS[flowDayIdx];
  const al=alchemyDayHtml(d.day).replace('<details>','<details open>');
  const links=[["soul","靈魂覺醒之書","十二個學習系統"],["cross","跨文化比較","十二個比較主題"],["alchemy","煉金專區","十一個核心象徵"],["sites","神聖場域","十二處深度導覽"],["scripture","經典導讀","經文與章節定位"]];
  return '<div class="row" style="margin:8px 0"><button data-flow-tab="today">‹ 回到第 '+d.day+' 天的今日能量</button></div>'
    +'<div class="card"><h2>神聖智慧與內在煉金術</h2><p class="muted">第 '+d.day+' 天（'+esc(d.date.slice(5))+'）｜'+esc(d.theme)+'</p>'+al+sitesDayHtml(d.date)+'</div>'
    +'<div class="hub-grid">'+links.map(([k,l,s])=>'<button class="hub-tile" data-flow-tab="'+k+'"><b>'+l+'</b><span class="muted" style="font-size:12px">'+s+'</span></button>').join('')+'</div>';
}
/* --- 閱讀進度與閱讀位置 --- */
const readPos={};
function flowKey(){ return [flowTab,flowDayIdx,flowWho,v62Mode,v62Tab,crossSel||"",siteSel||"",(typeof soulSys!=="undefined"&&soulSys)||""].join("|"); }
function onFlow(){ return currentTab==="sub"&&currentSub==="flow"; }
function readProgUpdate(){
  let bar=document.getElementById("readProg");
  if(!bar){ bar=document.createElement("div"); bar.id="readProg"; bar.setAttribute("role","progressbar"); bar.setAttribute("aria-label","閱讀進度"); bar.setAttribute("aria-valuemin","0"); bar.setAttribute("aria-valuemax","100"); document.body.appendChild(bar); }
  if(!onFlow()){ bar.style.width="0"; bar.setAttribute("aria-valuenow","0"); return; }
  const h=document.documentElement.scrollHeight-window.innerHeight;
  const p=h>0?Math.min(100,Math.max(0,Math.round(window.scrollY/h*100))):0;
  bar.style.width=p+"%"; bar.setAttribute("aria-valuenow",String(p));
}
let readPosTimer=null;
window.addEventListener("scroll",()=>{ readProgUpdate(); if(!onFlow()) return; if(readPosTimer) clearTimeout(readPosTimer); readPosTimer=setTimeout(()=>{ readPos[flowKey()]=window.scrollY; try{ sessionStorage.setItem("jzReadPos",JSON.stringify(readPos)); }catch(e){} },150); },{passive:true});
try{ Object.assign(readPos, JSON.parse(sessionStorage.getItem("jzReadPos")||"{}")); }catch(e){}
function afterFlowRender(){
  const bar=document.querySelector("#v-sub .flow-tabs"); const on=bar&&bar.querySelector("button.primary");
  if(bar&&on){ const x=on.offsetLeft-(bar.clientWidth-on.offsetWidth)/2; bar.scrollLeft=Math.max(0,x); }
  readProgUpdate();
}
const _setTabV73=setTab;
setTab=function(tab,opts){
  const was=onFlow(); if(was) readPos[flowKey()]=window.scrollY;
  _setTabV73(tab,opts);
  if(!was&&onFlow()){ const y=readPos[flowKey()]; if(y>0) setTimeout(()=>{ window.scrollTo(0,y); readProgUpdate(); },0); }
  readProgUpdate();
};
const _renderV73=render;
render=function(tab,opts){ _renderV73(tab,opts); if(tab==="sub"&&opts&&opts.sub==="flow") afterFlowRender(); };
/* --- 事件 --- */
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("[data-hub],[data-jsearch],[data-jopen],[data-jexp]"):null;
  if(!t) return;
  safe(()=>{
    const d=FLOW_DAYS[flowDayIdx];
    if(t.dataset.hub){
      const h=t.dataset.hub; let anchor=null;
      if(h==="astro"){ flowTab="today"; anchor="hubAstro"; }
      if(h==="jun"||h==="zi"){ flowTab="today"; flowWho=h; v62Mode="night"; v62Tab=v73Has(d,"jun")?"deep73":"summary"; anchor="hubCards"; }
      if(h==="shared"){ flowTab="today"; v62Mode="night"; v62Tab="shared"; anchor="hubShared"; }
      if(h==="wisdom") flowTab="wisdom";
      if(h==="journey") flowTab="journey";
      render("sub",{sub:"flow"});
      const el=anchor&&document.getElementById(anchor);
      if(el){ const r=el.getBoundingClientRect(); window.scrollTo(0,Math.max(0,r.top+window.scrollY-70)); } else window.scrollTo(0,0);
      return;
    }
    if(t.dataset.jsearch){
      if(t.dataset.jsearch==="clear"){ jq=""; jqWho="all"; jqDate=""; }
      else { const a=document.getElementById("jq"), b=document.getElementById("jqWho"), c=document.getElementById("jqDate"); jq=a?String(a.value).slice(0,80):""; jqWho=b?b.value:"all"; jqDate=c?c.value:""; }
      const y=window.scrollY; render("sub",{sub:"flow"}); window.scrollTo(0,y); return;
    }
    if(t.dataset.jopen){ const i=FLOW_DAYS.findIndex(f=>f.date===t.dataset.jopen); if(i>=0){ flowDayIdx=i; flowTab="today"; v62Mode="journal"; } render("sub",{sub:"flow"}); window.scrollTo(0,0); return; }
    if(t.dataset.jexp){ const [w,fmt]=t.dataset.jexp.split("|");
      if(fmt==="json"){ v73FileOut("JunDa_ZiDa_soul_journal.json", JSON.stringify({app:"JunDa_ZiDa_INDIA_2027",kind:"flowJournal",exported:new Date().toISOString(),data:jStore()},null,1), "application/json"); }
      else { v73FileOut("JunDa_ZiDa_soul_journal_"+w+".md", journalMarkdown(w), "text/markdown;charset=utf-8"); }
      return; }
  },"閱讀介面");
});
document.addEventListener("keydown", function(ev){ if(ev.key==="Enter"&&ev.target&&ev.target.id==="jq"){ ev.preventDefault(); const b=document.querySelector('[data-jsearch="1"]'); if(b) b.click(); } });
/* --- 圖像素材匯入（真實照片：作者、來源頁、授權） --- */
const MEDIA_LICENSES=["自己拍攝（自有著作權）","CC0／公眾領域","CC BY","CC BY-SA","其他（請在備註寫明）"];
let mediaCache=[], mediaReady=false, mediaMemOnly=false, mediaMsg="", mediaDel=null;
function mediaDB(){ return new Promise((res,rej)=>{ try{ if(!window.indexedDB) return rej(new Error("no idb")); const r=indexedDB.open("jzMedia",1); r.onupgradeneeded=()=>{ r.result.createObjectStore("photos",{keyPath:"id"}); }; r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error||new Error("idb")); }catch(e){ rej(e); } }); }
function mediaTx(mode,fn){ return mediaDB().then(db=>new Promise((res,rej)=>{ const tx=db.transaction("photos",mode); const st=tx.objectStore("photos"); const out=fn(st); tx.oncomplete=()=>res(out&&out.result!==undefined?out.result:out); tx.onerror=()=>rej(tx.error); })); }
function mediaLoad(){ return mediaTx("readonly",st=>st.getAll()).then(r=>{ mediaCache=(r||[]).sort((a,b)=>String(a.created).localeCompare(String(b.created))); mediaReady=true; }).catch(()=>{ mediaMemOnly=true; mediaReady=true; }); }
function mediaSave(rec){ if(mediaMemOnly) { mediaCache.push(rec); return Promise.resolve(); } return mediaTx("readwrite",st=>st.put(rec)).then(()=>{ mediaCache.push(rec); }).catch(()=>{ mediaMemOnly=true; mediaCache.push(rec); }); }
function mediaRemove(id){ mediaCache=mediaCache.filter(x=>x.id!==id); if(mediaMemOnly) return Promise.resolve(); return mediaTx("readwrite",st=>st.delete(id)).catch(()=>{}); }
function mediaRead(file){ return new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(String(fr.result)); fr.onerror=()=>rej(fr.error); fr.readAsDataURL(file); }); }
function mediaShrink(dataUrl){ return new Promise(res=>{ try{ const img=new Image(); img.onload=()=>{ try{ const M=1600; let w=img.naturalWidth||img.width, h=img.naturalHeight||img.height; const k=Math.min(1,M/Math.max(w,h)); w=Math.round(w*k); h=Math.round(h*k); const c=document.createElement("canvas"); c.width=w; c.height=h; const g=c.getContext&&c.getContext("2d"); if(!g) return res({data:dataUrl,w,h}); g.drawImage(img,0,0,w,h); res({data:c.toDataURL("image/jpeg",0.85),w,h}); }catch(e){ res({data:dataUrl,w:0,h:0}); } }; img.onerror=()=>res({data:dataUrl,w:0,h:0}); img.src=dataUrl; setTimeout(()=>res({data:dataUrl,w:0,h:0}),4000); }catch(e){ res({data:dataUrl,w:0,h:0}); } }); }
function mediaFigure(x){
  const src=/^https:\/\//.test(x.src||"")?'<a href="'+esc(x.src)+'" target="_blank" rel="noopener">來源頁</a>':(x.src?esc(x.src):'未填來源');
  return '<figure class="card" style="margin:0 0 8px"><img src="'+esc(x.data)+'" alt="'+esc(x.title||"旅行照片")+'" loading="lazy" style="width:100%;height:auto;border-radius:10px;display:block"><figcaption class="muted" style="font-size:12px;margin-top:6px">'+esc(x.title||"未命名")+'｜作者：'+esc(x.author||"未填")+'｜授權：'+esc(x.license)+'｜'+src+(x.note?'｜'+esc(x.note):'')+'</figcaption></figure>';
}
function mediaFor(kind,val){ return mediaCache.filter(x=>x[kind]===val); }
function mediaDayHtml(date){ const xs=mediaFor("date",date); return xs.length?'<div class="card"><strong>這一天的照片</strong>'+xs.map(mediaFigure).join('')+'</div>':''; }
function mediaSiteHtml(id){ const xs=mediaFor("site",id); return xs.length?'<div class="card"><strong>這個場域的照片</strong>'+xs.map(mediaFigure).join('')+'</div>':''; }
function subMedia(){
  if(!mediaReady){ mediaLoad().then(()=>{ if(currentTab==="sub"&&currentSub==="media") render("sub",{sub:"media"}); }); }
  const dOpt='<option value="">不指定日期</option>'+FLOW_DAYS.map(f=>'<option value="'+f.date+'">'+f.date.slice(5)+'（第 '+f.day+' 天）</option>').join('');
  const sOpt='<option value="">不指定場域</option>'+((typeof SACRED_SITES!=="undefined")?SACRED_SITES.map(x=>'<option value="'+x.id+'">'+esc(x.zh)+'</option>').join(''):'');
  const lOpt='<option value="">請選擇授權</option>'+MEDIA_LICENSES.map(l=>'<option>'+esc(l)+'</option>').join('');
  const list=mediaCache.map(x=>'<div>'+mediaFigure(x)+'<div class="row" style="margin:-4px 0 12px">'+(mediaDel===x.id?'<button class="primary" data-media-del="'+x.id+'|yes">確定刪除</button><button class="ghost" data-media-del="cancel">取消</button>':'<button class="ghost" data-media-del="'+x.id+'">移除這張</button>')+'</div></div>').join('');
  return '<div class="card"><h2>圖像與照片素材</h2>'
    +'<p>本版沒有內嵌真實照片：建置時的網路環境無法連到授權圖庫下載圖片，所以先提供原創插畫，以及這個照片匯入功能。你可以匯入自己拍攝或有明確授權的照片，並記錄作者、來源頁與授權；照片會出現在對應日期的「今日能量」與神聖場域導覽中。</p>'
    +'<p class="muted" style="font-size:12px">照片只保存在這台裝置的瀏覽器（IndexedDB），不會上傳，也不會寫進 JSON 備份；換裝置前請另外保存原始照片。'+(mediaMemOnly?'<b>此瀏覽器目前無法長期保存圖片，重新整理後會消失。</b>':'')+'</p></div>'
    +'<div class="card"><h3>匯入一張照片</h3>'
    +'<label class="j-field"><span>照片檔案</span><input id="mFile" type="file" accept="image/jpeg,image/png,image/webp"></label>'
    +'<label class="j-field"><span>標題</span><input id="mTitle" maxlength="80" placeholder="例如：Assi Ghat 清晨"></label>'
    +'<label class="j-field"><span>作者</span><input id="mAuthor" maxlength="80" placeholder="例如：姿大，或原作者姓名"></label>'
    +'<label class="j-field"><span>來源頁網址（若非自己拍攝）</span><input id="mSrc" maxlength="300" placeholder="https://"></label>'
    +'<label class="j-field"><span>授權（必填）</span><select id="mLic">'+lOpt+'</select></label>'
    +'<label class="j-field"><span>關聯日期</span><select id="mDate">'+dOpt+'</select></label>'
    +'<label class="j-field"><span>關聯場域</span><select id="mSite">'+sOpt+'</select></label>'
    +'<label class="j-field"><span>備註</span><input id="mNote" maxlength="160"></label>'
    +'<div class="row"><button class="primary" data-media-add="1">加入素材庫</button></div><p class="muted" aria-live="polite" id="mMsg">'+esc(mediaMsg)+'</p></div>'
    +'<h3>素材庫（'+mediaCache.length+'）</h3>'+(list||'<p class="muted">尚未匯入任何照片。</p>');
}
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("[data-media-add],[data-media-del]"):null;
  if(!t) return;
  safe(()=>{
    if(t.dataset.mediaDel){ const v=t.dataset.mediaDel; if(v==="cancel"){ mediaDel=null; } else if(v.endsWith("|yes")){ const id=v.slice(0,-4); mediaDel=null; mediaRemove(id).then(()=>render("sub",{sub:"media"})); return; } else mediaDel=v; render("sub",{sub:"media"}); return; }
    const f=document.getElementById("mFile"); const file=f&&f.files&&f.files[0];
    const lic=(document.getElementById("mLic")||{}).value||"";
    const msg=m=>{ mediaMsg=m; const e=document.getElementById("mMsg"); if(e) e.textContent=m; };
    if(!file){ msg("請先選擇一張照片。"); return; }
    if(!/^image\/(jpeg|png|webp)$/.test(file.type)){ msg("只接受 JPEG、PNG 或 WebP 圖片。"); return; }
    if(file.size>15*1024*1024){ msg("檔案太大（超過 15 MB），請先縮小。"); return; }
    if(!lic){ msg("請選擇授權；沒有明確授權的照片，請不要匯入。"); return; }
    const g=id=>String((document.getElementById(id)||{}).value||"").trim();
    const author=g("mAuthor")||(lic.indexOf("自己拍攝")===0?"均大／姿大":"");
    if(!author){ msg("請填寫作者。"); return; }
    if(lic.indexOf("自己拍攝")!==0&&!/^https:\/\//.test(g("mSrc"))){ msg("非自己拍攝的照片，請填寫以 https:// 開頭的來源頁網址。"); return; }
    msg("處理中…");
    mediaRead(file).then(mediaShrink).then(r=>{
      const rec={id:"m"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),title:g("mTitle"),author,src:g("mSrc"),license:lic,date:g("mDate"),site:g("mSite"),note:g("mNote"),data:r.data,w:r.w,h:r.h,created:new Date().toISOString()};
      return mediaSave(rec);
    }).then(()=>{ mediaMsg="已加入素材庫。"; render("sub",{sub:"media"}); }).catch(()=>msg("無法讀取這張照片，請換一張再試。"));
  },"圖像素材");
});
setTimeout(()=>{ try{ mediaLoad(); }catch(e){} },0);

