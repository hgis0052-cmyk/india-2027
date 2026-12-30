/* ===== V8.0 第三批｜花費記帳、匯率、雙人分帳、文件中心、司機導遊聯絡中心 ===== */
const V80_CATS=["國際機票","國內機票","火車","住宿","交通","導遊","門票","餐飲","購物","宗教供養","小費","簽證","保險","其他"];
const V80_CAT_MAP={"飯店":"住宿","包車":"交通","嘟嘟車":"交通","景點門票":"門票","遊船":"交通","網路":"其他"};
const V80_KIND=[["spend","支出"],["refund","退款"],["atm","ATM 提款"],["exchange","換匯"]];
const V80_PAYERS=["均大","姿大","共同資金"];
const V80_OWNERS=[["shared","兩人平分"],["jun","均大的"],["zi","姿大的"],["custom","其他比例"]];
const V80_METHODS=["現金","信用卡","金融卡","UPI／行動支付","其他"];
document.head.insertAdjacentHTML("beforeend",'<style id="v80css3">'
+'.v80-chips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.v80-chips button{min-height:36px;font-size:14px;padding:4px 12px}'
+'.v80-sum4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 10px}.v80-sum4 .card{margin:0;padding:10px 12px}.v80-sum4 strong{font-size:20px;display:block}'
+'.v80-exp{display:flex;gap:10px;justify-content:space-between;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line)}.v80-exp .amt{text-align:right;white-space:nowrap;font-weight:700}'
+'.v80-thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}.v80-thumbs button{padding:0;border-radius:10px;overflow:hidden;min-height:0;aspect-ratio:1/1;background:#fff;border:1px solid var(--line)}.v80-thumbs img{width:100%;height:100%;object-fit:cover;display:block}'
+'.v80-doc{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}.v80-doc .th{flex:0 0 56px;height:56px;border-radius:8px;overflow:hidden;background:#fff;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#B54708}.v80-doc .th img{width:100%;height:100%;object-fit:cover}'
+'#v80Viewer{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.88);display:flex;flex-direction:column}#v80Viewer .bar{display:flex;gap:8px;align-items:center;padding:10px;padding-top:max(10px,env(safe-area-inset-top));color:#fff}#v80Viewer .bar strong{flex:1;font-size:15px}#v80Viewer .body{flex:1;overflow:auto;background:#fff;-webkit-overflow-scrolling:touch}#v80Viewer img{display:block;margin:0 auto;max-width:100%;height:auto}#v80Viewer.orig img{max-width:none}#v80Viewer iframe{width:100%;height:100%;border:0}'
+'.v80-ct summary{list-style:none;cursor:pointer}.v80-ct summary::-webkit-details-marker{display:none}'
+'</style>');
/* ---------- 文件中心：IndexedDB（只存在這台裝置） ---------- */
const V80_DOC_CATS=["護照","印度電子簽證","入境文件","電子機票","火車票","飯店訂房確認","景點門票","導遊預約","司機預約","旅遊保險","重要預訂截圖","收據"];
const V80_SENS=["護照","印度電子簽證","入境文件","旅遊保險"];
let docsCache=[], docsReady=false, docsMem=false, v80DocQ="", v80DocCat="", v80DocMsg="";
function docsDB(){ return new Promise((res,rej)=>{ try{ if(!window.indexedDB) return rej(new Error("no idb")); const r=indexedDB.open("jzDocs",1); r.onupgradeneeded=()=>{ r.result.createObjectStore("docs",{keyPath:"id"}); }; r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error||new Error("idb")); }catch(e){ rej(e); } }); }
function docsTx(mode,fn){ return docsDB().then(db=>new Promise((res,rej)=>{ const tx=db.transaction("docs",mode); const out=fn(tx.objectStore("docs")); tx.oncomplete=()=>res(out&&out.result!==undefined?out.result:out); tx.onerror=()=>rej(tx.error); })); }
function docsLoad(){ if(docsMem){ docsReady=true; return Promise.resolve(); } return docsTx("readonly",st=>st.getAll()).then(r=>{ docsCache=(r||[]).sort((a,b)=>String(b.created).localeCompare(String(a.created))); docsReady=true; }).catch(()=>{ docsMem=true; docsReady=true; }); }
function docsPut(rec){ const up=()=>{ const i=docsCache.findIndex(x=>x.id===rec.id); if(i>-1) docsCache[i]=rec; else docsCache.unshift(rec); }; if(docsMem){ up(); return Promise.resolve(); } return docsTx("readwrite",st=>st.put(rec)).then(up).catch(()=>{ docsMem=true; up(); }); }
function docsRemove(id){ docsCache=docsCache.filter(x=>x.id!==id); if(docsMem) return Promise.resolve(); return docsTx("readwrite",st=>st.delete(id)).catch(()=>{}); }
function docsEnsure(cb){ if(docsReady) return; docsLoad().then(()=>{ if(cb) cb(); }); }
function v80Size(n){ n=Number(n)||0; return n>1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB"; }
function v80BlobToDataUrl(b){ return new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(String(fr.result)); fr.onerror=()=>rej(fr.error); fr.readAsDataURL(b); }); }
function v80DataUrlToBlob(u){ const m=/^data:([^;,]*)(;base64)?,(.*)$/.exec(String(u)); if(!m) return null; const raw=m[2]?atob(m[3]):decodeURIComponent(m[3]); const arr=new Uint8Array(raw.length); for(let i=0;i<raw.length;i++) arr[i]=raw.charCodeAt(i); return new Blob([arr],{type:m[1]||"application/octet-stream"}); }
let v80Urls=[]; function v80Url(b){ try{ const u=URL.createObjectURL(b); v80Urls.push(u); return u; }catch(e){ return ""; } }
function v80FreeUrls(){ v80Urls.forEach(u=>{ try{ URL.revokeObjectURL(u); }catch(e){} }); v80Urls=[]; }
function v80IsImg(d){ return /^image\//.test(d.type||""); }
function v80DocThumb(d){ return v80IsImg(d)&&d.blob?'<img src="'+v80Url(d.blob)+'" alt="">':(/pdf/.test(d.type||"")?"PDF":"檔案"); }
function v80DocRow(d){ const who={jun:"均大",zi:"姿大",both:"兩人"}[d.who]||""; return '<div class="v80-doc"><div class="th" aria-hidden="true">'+v80DocThumb(d)+'</div><div style="flex:1;min-width:0"><strong>'+esc(d.title||d.name||"未命名")+'</strong><br><span class="muted" style="font-size:12px">'+esc(d.cat)+(who?"・"+who:"")+(d.date?"・"+esc(d.date.slice(5).replace("-","/")):"")+"・"+v80Size(d.size)+(V80_SENS.includes(d.cat)?"・敏感文件":"")+'</span>'+(d.note?'<br><span class="muted" style="font-size:12px">'+esc(d.note)+'</span>':'')+'</div><div class="row" style="flex-direction:column;gap:4px"><button data-v80doc="view|'+esc(d.id)+'">檢視</button><button class="ghost" data-v80doc="del|'+esc(d.id)+'" style="color:#9a2d1b">刪除</button></div></div>'; }
function v80DocListHtml(){ const q=v80DocQ.trim().toLowerCase(); const L=docsCache.filter(d=>(!v80DocCat||d.cat===v80DocCat)&&(!q||[d.title,d.name,d.note,d.cat].join(" ").toLowerCase().indexOf(q)>-1));
  return L.length?L.map(v80DocRow).join(""):'<p class="muted">'+(docsCache.length?'沒有符合的文件。':'還沒有加入任何文件。')+'</p>'; }
function v80DocsPage(){
  docsEnsure(()=>{ if(currentTab==="sub"&&currentSub==="documents") render("sub",{sub:"documents"}); });
  v80FreeUrls();
  const counts={}; docsCache.forEach(d=>counts[d.cat]=(counts[d.cat]||0)+1);
  const dOpt='<option value="">不指定日期</option>'+FLOW_DAYS.map((x,i)=>'<option value="'+x.date+'">'+x.date.slice(5).replace("-","/")+'・第 '+(i+1)+' 天</option>').join("");
  return backBar()+'<h2>電子票券與私人文件中心</h2>'
   +'<div class="card"><p style="margin:0 0 6px;line-height:1.8"><strong>文件只存在這台裝置的瀏覽器（IndexedDB）</strong>，不會寫進 HTML、不會上傳，也不會出現在已發布的網頁裡。瀏覽器儲存<strong>沒有加密</strong>，安全性取決於這支手機本身的鎖定；本 App 不以前端密碼或隱藏網址宣稱有安全保護。請不要在共用的裝置上存放護照與簽證。</p><p class="muted" style="font-size:13px;margin:0">檔案以原始格式保存，不壓縮，電子票的 QR Code 能維持原本的清晰度。App 不會產生任何票券或訂位代號。'+(docsMem?'<b>這個瀏覽器目前無法長期保存文件，重新整理後會消失；請改用 Safari 或 Chrome 開啟。</b>':'')+'</p></div>'
   +'<div class="card"><h3>加入文件</h3><label class="j-field"><span>檔案（PDF、PNG、JPEG、WebP）</span><input id="v80DocFile" type="file" accept="application/pdf,image/png,image/jpeg,image/webp"></label>'
   +'<div class="grid cols2"><div><label>分類</label><select id="v80DocCatIn">'+V80_DOC_CATS.map(c=>'<option>'+c+'</option>').join("")+'</select></div><div><label>屬於</label><select id="v80DocWho"><option value="both">兩人</option><option value="jun">均大</option><option value="zi">姿大</option></select></div>'
   +'<div><label>標題</label><input id="v80DocTitle" maxlength="80" placeholder="例如：3/7 @@TOKEN:t1@@ 電子機票"></div><div><label>相關日期</label><select id="v80DocDate">'+dOpt+'</select></div></div>'
   +'<label class="j-field"><span>備註</span><input id="v80DocNote" maxlength="160"></label><div class="row"><button class="primary" data-v80doc="add|1">加入文件</button></div><p class="muted" aria-live="polite">'+esc(v80DocMsg)+'</p></div>'
   +'<div class="card"><h3>我的文件（'+docsCache.length+'）</h3><input id="v80DocQ" type="search" placeholder="搜尋標題、檔名或備註" value="'+esc(v80DocQ)+'" aria-label="搜尋文件"><div class="v80-chips" role="group" aria-label="依分類篩選"><button class="'+(v80DocCat?"":"primary")+'" data-v80doccat="">全部</button>'+V80_DOC_CATS.map(c=>'<button class="'+(v80DocCat===c?"primary":"")+'" data-v80doccat="'+c+'">'+c+(counts[c]?"（"+counts[c]+"）":"")+'</button>').join("")+'</div>'
   +'<div id="v80DocList" aria-live="polite">'+v80DocListHtml()+'</div></div>';
}
function v80OpenDoc(id){ const d=docsCache.find(x=>x.id===id); if(!d||!d.blob){ showError("找不到這份文件。"); return; } v80CloseDoc(); const u=URL.createObjectURL(d.blob);
  const body=v80IsImg(d)?'<img src="'+u+'" alt="'+esc(d.title||"")+'">':'<iframe src="'+u+'" title="'+esc(d.title||"文件")+'"></iframe>';
  document.body.insertAdjacentHTML("beforeend",'<div id="v80Viewer" role="dialog" aria-modal="true" aria-label="'+esc(d.title||"文件")+'" data-url="'+u+'"><div class="bar"><strong>'+esc(d.title||d.name||"文件")+'</strong>'+(v80IsImg(d)?'<button data-v80view="orig">原始大小</button>':'')+'<button data-v80view="save">另存</button><button class="primary" data-v80view="close">關閉</button></div><div class="body">'+body+'</div></div>'); }
function v80CloseDoc(){ const v=document.getElementById("v80Viewer"); if(v){ try{ URL.revokeObjectURL(v.getAttribute("data-url")); }catch(e){} v.remove(); } }
function v80SaveBlob(name,blob){ if(!v73InFrame()){ try{ const u=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),2000); return; }catch(e){} } v73DlInit(); if(v73Dl&&typeof v73Dl.save==="function") v73Dl.save({filename:name,data:blob}).catch(()=>toast("無法另存，請在檢視畫面長按圖片儲存")); else toast("這個環境無法另存檔案"); }
function v80AddDoc(file,meta){ const rec=Object.assign({id:"doc"+Date.now()+Math.random().toString(36).slice(2,6),name:file.name||"",type:file.type||"application/octet-stream",size:file.size||0,blob:file,created:new Date().toISOString()},meta); return docsPut(rec).then(()=>rec); }
/* ---------- 花費：資料遷移與計算 ---------- */
function expMigrateV80(){ const log=[];
  (STATE.expenses||[]).forEach(x=>{ if(!x||x.kind) return; x.kind="spend";
    x.owner=x.shared?"shared":(x.payer==="均大"?"jun":(x.payer==="姿大"?"zi":"pending")); x.ratioJun=x.owner==="jun"?100:(x.owner==="zi"?0:50);
    const a=Number(x.amount)||0; x.rate=x.cur==="TWD"?1:(a>0&&Number(x.twd)>0?+(Number(x.twd)/a).toFixed(6):(STATE.rates[x.cur]||0));
    if(x.time===undefined) x.time=""; if(x.cardTwd===undefined) x.cardTwd=""; log.push(x.id); });
  if(log.length){ STATE.migrationLog=(STATE.migrationLog||[]).concat([{at:new Date().toISOString(),v:"V8.0",msg:"花費紀錄升級為 V8.0 格式（保留原本的換算金額與交易匯率）："+log.length+" 筆"}]).slice(-200); saveState(); }
}
function v80Cat(x){ return V80_CAT_MAP[x.cat]||x.cat||"其他"; }
function v80Val(x){ const v=Number(x.cardTwd)>0?Number(x.cardTwd):(Number(x.twd)||0); return x.kind==="refund"?-v:v; }
function v80Share(x){ return x.owner==="jun"?1:(x.owner==="zi"?0:(x.owner==="custom"?Math.max(0,Math.min(100,Number(x.ratioJun)||0))/100:(x.owner==="shared"?0.5:null))); }
function v80ExpTotals(pred){
  const T={total:0,byCat:{},byCity:{},byDate:{},jun:0,zi:0,fund:0,unknown:0,bJun:0,bZi:0,shared:0,pend:0,n:0,atm:[]};
  (STATE.expenses||[]).forEach(x=>{ if(!x) return; if(x.kind==="atm"||x.kind==="exchange"){ T.atm.push(x); return; } if(!x.paid) return; if(pred&&!pred(x)) return;
    const v=v80Val(x); T.n++; T.total+=v; T.byCat[v80Cat(x)]=(T.byCat[v80Cat(x)]||0)+v; T.byCity[x.city||"未填"]=(T.byCity[x.city||"未填"]||0)+v; T.byDate[x.date]=(T.byDate[x.date]||0)+v;
    const known=V80_PAYERS.includes(x.payer), s=v80Share(x);
    if(!known||s===null){ T.pend+=v; return; }
    if(x.payer==="均大") T.jun+=v; else if(x.payer==="姿大") T.zi+=v; else T.fund+=v;
    T.bJun+=v*s; T.bZi+=v*(1-s); if(x.owner==="shared"||x.owner==="custom") T.shared+=v; });
  T.netJun=(T.jun+T.fund/2)-T.bJun; return T; }
function v80Ntd(n){ return "NT$"+Math.round(n).toLocaleString(); }
/* ---------- 花費頁 ---------- */
function v80ExpDate(){ return viewDate||todayIndia(); }
let v80ExpEdit=null, v80ExpQ="", v80ExpKindF="", v80ExpRefund=null;
function v80ExpForm(){
  const e=v80ExpEdit?(STATE.expenses||[]).find(x=>x.id===v80ExpEdit):null; const rf=v80ExpRefund?(STATE.expenses||[]).find(x=>x.id===v80ExpRefund):null;
  const date=e?e.date:v80ExpDate(); const o=v80DayOf(date); const city=e?e.city:(rf?rf.city:(o.d?o.d.city.split(/[→]/).pop().trim():(o.fd&&o.fd.goa_candidate?"果阿":"")));
  const kind=e?e.kind:(rf?"refund":"spend"); const cur=e?e.cur:(rf?rf.cur:"INR"); const rate=e?e.rate:(cur==="TWD"?1:(STATE.rates[cur]||""));
  const sel=(n,opts,v)=>'<select name="'+n+'">'+opts.map(op=>{ const [k,l]=Array.isArray(op)?op:[op,op]; return '<option value="'+esc(k)+'"'+(String(v)===String(k)?' selected':'')+'>'+esc(l)+'</option>'; }).join("")+'</select>';
  const now=p0Now();
  return '<div class="card" id="v80ExpCard"><h3>'+(e?'編輯這筆紀錄':(rf?'退款：'+esc(rf.name):'快速記帳'))+'</h3><form id="v80ExpForm" novalidate><input type="hidden" name="id" value="'+esc(e?e.id:"")+'"><input type="hidden" name="refundOf" value="'+esc(rf?rf.id:(e&&e.refundOf)||"")+'">'
   +'<div class="v80-chips" role="group" aria-label="類型">'+V80_KIND.map(([k,l])=>'<label class="tag" style="cursor:pointer"><input type="radio" name="kind" value="'+k+'"'+(kind===k?' checked':'')+'> '+l+'</label>').join("")+'</div>'
   +'<div class="grid cols3"><div><label>金額</label><input name="amount" type="number" inputmode="decimal" min="0" step="0.01" value="'+esc(e?e.amount:"")+'" required></div><div><label>幣別</label>'+sel("cur",DATA.currencies,cur)+'</div><div><label>名稱</label><input name="name" maxlength="80" value="'+esc(e?e.name:(rf?"退款："+rf.name:""))+'" placeholder="例如：Amber Fort 門票"></div></div>'
   +'<div class="grid cols3"><div><label>分類</label>'+sel("cat",V80_CATS,e?v80Cat(e):(rf?v80Cat(rf):"餐飲"))+'</div><div><label>付款人</label>'+sel("payer",V80_PAYERS.concat(e&&!V80_PAYERS.includes(e.payer)?[e.payer]:[]),e?e.payer:(rf?rf.payer:"共同資金"))+'</div><div><label>消費歸屬</label>'+sel("owner",V80_OWNERS.concat(e&&e.owner==="pending"?[["pending","待確認"]]:[]),e?e.owner:(rf?rf.owner:"shared"))+'</div></div>'
   +'<p class="muted" id="v80ExpCalc" style="margin:6px 0">'+esc(v80CalcText(e?e.amount:0,cur,rate))+'</p>'
   +'<details'+(e||rf?' open':'')+'><summary>更多欄位：日期時間、城市、匯率、信用卡結算、付款方式、收據</summary>'
   +'<div class="grid cols3"><div><label>日期</label><input type="date" name="date" value="'+esc(date)+'"></div><div><label>時間（印度）</label><input type="time" name="time" value="'+esc(e?e.time:now.hm)+'"></div><div><label>城市</label><input name="city" value="'+esc(city)+'"></div></div>'
   +'<div class="grid cols3"><div><label>交易匯率（1 單位＝新台幣）</label><input name="rate" type="number" step="0.0001" min="0" value="'+esc(rate)+'"></div><div><label>信用卡實際結算（新台幣，選填）</label><input name="cardTwd" type="number" step="1" min="0" value="'+esc(e?e.cardTwd:"")+'" placeholder="帳單出來後填"></div><div><label>付款方式</label>'+sel("method",V80_METHODS.concat(e&&e.method&&!V80_METHODS.includes(e.method)?[e.method]:[]),e?e.method:"現金")+'</div></div>'
   +'<div class="grid cols2"><div><label>均大分攤比例（%，自訂時使用）</label><input name="ratioJun" type="number" min="0" max="100" step="1" value="'+esc(e?e.ratioJun:50)+'"></div><div><label>收據照片或 PDF（選填，存在這台裝置）</label><input name="receiptFile" type="file" accept="image/*,application/pdf"></div></div>'
   +'<label class="j-field"><span>備註</span><input name="note" maxlength="200" value="'+esc(e?e.note:"")+'"></label>'
   +'<label class="row" style="color:var(--text)"><input type="checkbox" class="check" name="paid"'+(!e||e.paid?' checked':'')+'> 已實際付款（未勾選的紀錄不計入統計）</label></details>'
   +'<div class="row" style="margin-top:8px"><button class="primary" type="submit">'+(e?'儲存修改':'記一筆')+'</button>'+(e||rf?'<button type="button" data-v80exp="cancel|1">取消</button>':'')+'</div><p class="muted" id="v80ExpHint" aria-live="polite"></p></form></div>'; }
function v80CalcText(amount,cur,rate){ const a=Number(amount)||0, r=cur==="TWD"?1:(Number(rate)||0); return a?('換算約 '+v80Ntd(a*r)+'（交易匯率 '+(cur==="TWD"?"1":r)+'；儲存後不會因之後更新匯率而改變）'):'輸入金額後會依交易匯率換算新台幣。'; }
function v80ExpRow(x){
  const kl=(V80_KIND.find(k=>k[0]===x.kind)||["",""])[1]; const ol=(V80_OWNERS.find(o=>o[0]===x.owner)||[0,x.owner==="pending"||!x.owner?"還沒選算誰的":""])[1];
  const pend=!V80_PAYERS.includes(x.payer)||x.owner==="pending"; const v=x.kind==="atm"||x.kind==="exchange"?(Number(x.twd)||0):v80Val(x);
  return '<div class="v80-exp"><div style="min-width:0"><strong>'+esc(x.name||kl)+'</strong>'+(x.kind!=="spend"?' <span class="tag">'+kl+'</span>':'')+(!x.paid?' <span class="pending">未付款，不計入</span>':'')+(pend&&x.kind==="spend"?' <span class="pending">還沒選誰付或算誰的</span>':'')
   +'<br><span class="muted" style="font-size:12px">'+esc((x.date||"").slice(5).replace("-","/"))+(x.time?' '+esc(x.time):'')+'・'+esc(v80Cat(x))+'・'+esc(x.city||"")+'・'+esc(x.payer||"")+' 付'+(ol?'・'+esc(ol)+(x.owner==="custom"?'（均大 '+esc(x.ratioJun)+'%）':''):'')+'・'+esc(x.method||"")+'</span>'+(x.note?'<br><span class="muted" style="font-size:12px">'+esc(x.note)+'</span>':'')
   +'<div class="row" style="margin-top:4px"><button class="ghost" data-v80exp="edit|'+esc(x.id)+'">編輯</button>'+(x.kind==="spend"?'<button class="ghost" data-v80exp="refund|'+esc(x.id)+'">退款</button>':'')+(x.receiptDoc?'<button class="ghost" data-v80doc="view|'+esc(x.receiptDoc)+'">收據</button>':'')+'<button class="ghost" data-v80exp="del|'+esc(x.id)+'" style="color:#9a2d1b">刪除</button></div></div>'
   +'<div class="amt">'+esc(x.cur)+' '+Number(x.amount||0).toLocaleString()+'<br><span class="muted" style="font-weight:400;font-size:13px">'+v80Ntd(v)+(Number(x.cardTwd)>0?'（卡帳）':'')+'</span></div></div>'; }
function v80RatesCard(){ const log=(STATE.rateLog||[]).slice(-5).reverse();
  return '<div class="card" id="v80Rates"><h3>匯率與快速換算</h3><p class="muted" style="font-size:13px;line-height:1.8">以下是你們<strong>手動輸入</strong>的參考匯率，不是即時匯率；沒有網路時仍會使用上次儲存的數字。每筆花費都會保存當時的交易匯率，之後更新這裡的匯率，不會改動已經記下的金額。信用卡的實際結算金額（含海外手續費與銀行匯率）常與參考匯率不同，帳單出來後可以在該筆紀錄填入「信用卡實際結算」；現金換匯的匯率則依換匯地點而定。</p>'
   +'<div class="grid cols3"><div><label>1 INR ＝ 新台幣</label><input type="number" id="rateINR" step="0.0001" value="'+esc(STATE.rates.INR)+'"></div><div><label>1 USD ＝ 新台幣</label><input type="number" id="rateUSD" step="0.01" value="'+esc(STATE.rates.USD)+'"></div><div><label>匯率日期</label><input type="date" id="rateDate" value="'+esc(STATE.ratesDate||"")+'"></div></div>'
   +'<div class="row"><button data-v80exp="ratelog|1">記錄這組匯率</button><a class="v80-a" href="https://rate.bot.com.tw/xrt?Lang=zh-TW" target="_blank" rel="noopener">臺灣銀行牌告匯率（需網路）</a><a class="v80-a" href="https://www.google.com/search?q=INR+to+TWD" target="_blank" rel="noopener">INR 對台幣（需網路）</a></div>'
   +(log.length?'<p class="muted" style="font-size:12px">匯率紀錄：'+log.map(r=>esc((r.date||r.at.slice(0,10))+"：INR "+r.INR+"、USD "+r.USD)).join("；")+'</p>':'')
   +'<div class="grid cols2" style="margin-top:6px"><div><label>換算金額</label><input id="v80Fx" type="number" inputmode="decimal" placeholder="例如：500"></div><div><label>幣別</label><select id="v80FxCur"><option>INR</option><option>TWD</option><option>USD</option></select></div></div><p id="v80FxOut" style="font-weight:700" aria-live="polite">輸入金額即可換算。</p></div>'; }
function v80FxText(a,cur){ a=Number(a)||0; if(!a) return "輸入金額即可換算。"; const r=STATE.rates||{}; const twd=cur==="TWD"?a:a*(Number(r[cur])||0); if(!twd) return "請先輸入匯率。"; const inr=Number(r.INR)?twd/Number(r.INR):0, usd=Number(r.USD)?twd/Number(r.USD):0;
  return (cur!=="TWD"?"新台幣 "+Math.round(twd).toLocaleString():"")+(cur!=="INR"&&inr?"　INR "+Math.round(inr).toLocaleString():"")+(cur!=="USD"&&usd?"　USD "+usd.toFixed(2):"")+"（參考匯率 "+(STATE.ratesDate||"未填日期")+"）"; }
function v80ExpListHtml(){ const q=v80ExpQ.trim().toLowerCase();
  const L=(STATE.expenses||[]).filter(x=>x&&(!v80ExpKindF||x.kind===v80ExpKindF)&&(!q||[x.name,x.city,x.note,x.cat,x.payer].join(" ").toLowerCase().indexOf(q)>-1)).sort((a,b)=>(String(b.date)+String(b.time||"")).localeCompare(String(a.date)+String(a.time||"")));
  return '<p class="muted" style="font-size:13px;margin:4px 0">'+L.length+' 筆</p>'+(L.map(v80ExpRow).join("")||'<p class="muted">沒有紀錄。</p>'); }
function v80ExpPage(){
  docsEnsure(()=>{ if((currentTab==="budget")||(currentTab==="sub"&&currentSub==="expenses")) rerenderCurrent(); });
  v80FreeUrls();
  const today=v80ExpDate(); const T=v80ExpTotals(), D=v80ExpTotals(x=>x.date===today);
  const net=T.netJun; const settle=Math.abs(net)<1?"目前兩人已平均分擔，不需要互相付款":(net>0?"姿大應付給均大 "+v80Ntd(net):"均大應付給姿大 "+v80Ntd(-net));
  const tbl=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<tr><td>'+esc(k)+'</td><td style="text-align:right">'+v80Ntd(v)+'</td></tr>').join("")||'<tr><td class="muted">尚無紀錄</td></tr>';
  const seed=(STATE.expenses||[]).find(x=>x.id==="seed-flight-eva-2027");
  const rcp=docsCache.filter(d=>d.cat==="收據");
  return '<h2>花費與記帳</h2><p class="muted" style="font-size:13px">只記錄實際花費，不做預算。ATM 提款與換匯另外列出，不算進花費，避免重複記帳。</p>'
   +'<div class="v80-sum4"><div class="card"><span class="muted">'+esc(today.slice(5).replace("-","/"))+' 支出</span><strong>'+v80Ntd(D.total)+'</strong><span class="muted" style="font-size:12px">'+D.n+' 筆</span></div><div class="card"><span class="muted">旅程總支出</span><strong>'+v80Ntd(T.total)+'</strong><span class="muted" style="font-size:12px">'+T.n+' 筆</span></div>'
   +'<div class="card"><span class="muted">均大該出</span><strong>'+v80Ntd(T.bJun)+'</strong><span class="muted" style="font-size:12px">付了 '+v80Ntd(T.jun+T.fund/2)+'</span></div><div class="card"><span class="muted">姿大該出</span><strong>'+v80Ntd(T.bZi)+'</strong><span class="muted" style="font-size:12px">付了 '+v80Ntd(T.zi+T.fund/2)+'</span></div></div>'
   +v80ExpForm()
   +'<div class="card v106-split"><h3>雙人分帳</h3><p class="v106-big">'+esc(settle)+'</p>'
   +'<div class="v106-two"><div><span>均大</span><p>付了 <b>'+v80Ntd(T.jun+T.fund/2)+'</b></p><p>該出 <b>'+v80Ntd(T.bJun)+'</b></p></div><div><span>姿大</span><p>付了 <b>'+v80Ntd(T.zi+T.fund/2)+'</b></p><p>該出 <b>'+v80Ntd(T.bZi)+'</b></p></div></div>'
   +'<p class="v106-s">付了比該出多的人，另一個人要把差額給他。'+(T.fund?'共同資金付的 '+v80Ntd(T.fund)+' 算兩人各出一半，已經加在「付了」裡。':'')+'</p>'
   +(T.pend?'<p class="pending">有 '+v80Ntd(T.pend)+' 還沒選「誰付的」或「算誰的」，先不算進分帳（總支出有算）。</p>':'')
   +(seed?'<p class="muted" style="font-size:13px">長榮來回機票 NT$@@TOKEN:t2@@：尚未確認是單人或雙人總價，只計入一次、沒有乘以二；確認後請編輯這筆，選「誰付的」和「算誰的」。</p>':'')
   +'</div>'
   +'<div class="grid cols2"><div class="card"><h3>各類別</h3><table>'+tbl(T.byCat)+'</table></div><div class="card"><h3>各城市</h3><table>'+tbl(T.byCity)+'</table></div></div>'
   +'<div class="card"><h3>全部紀錄</h3><input id="v80ExpQ" type="search" placeholder="搜尋名稱、城市、分類、付款人或備註" value="'+esc(v80ExpQ)+'" aria-label="搜尋花費"><div class="v80-chips"><button class="'+(v80ExpKindF?"":"primary")+'" data-v80expf="">全部</button>'+V80_KIND.map(([k,l])=>'<button class="'+(v80ExpKindF===k?"primary":"")+'" data-v80expf="'+k+'">'+l+'</button>').join("")+'</div><div id="v80ExpList" aria-live="polite">'+v80ExpListHtml()+'</div>'
   +'<div class="row" style="margin-top:10px"><button id="expCsv">下載 CSV（可用 Excel 開啟）</button><button id="expJsonBtn">匯出 JSON（花費）</button></div></div>'
   +(T.atm.length?'<div class="card"><h3>換匯與提款（不計入花費）</h3>'+T.atm.map(v80ExpRow).join("")+'</div>':'')
   +'<div class="card"><h3>收據相簿（'+rcp.length+'）</h3>'+(rcp.length?'<div class="v80-thumbs">'+rcp.map(d=>'<button data-v80doc="view|'+esc(d.id)+'" aria-label="收據：'+esc(d.title||"")+'">'+(v80IsImg(d)&&d.blob?'<img src="'+v80Url(d.blob)+'" alt="">':'<span style="font-weight:700;color:#B54708">PDF</span>')+'</button>').join("")+'</div>':'<p class="muted">記帳時可以附上收據照片或 PDF，會集中顯示在這裡。</p>')+'</div>'
   +v80RatesCard();
}
renderBudget=function(){ return safe(()=>v80ExpPage(),"花費"); };
exportExpensesCsv=function(){
  const head=["日期","時間","城市","名稱","類型","分類","幣別","原始金額","交易匯率","換算台幣","信用卡實際結算","計入金額","付款方式","誰付的錢","算誰的","均大出%","已付款","備註"];
  const kl=k=>(V80_KIND.find(x=>x[0]===k)||[k,k])[1], cl=x=>v80Cat(x), ol=o=>(V80_OWNERS.find(x=>x[0]===o)||[o,o==="pending"?"待確認":o])[1];
  const rows=(STATE.expenses||[]).map(x=>[x.date,x.time,x.city,x.name,kl(x.kind),cl(x),x.cur,x.amount,x.rate,Math.round(Number(x.twd)||0),x.cardTwd,(x.kind==="atm"||x.kind==="exchange")?0:Math.round(v80Val(x)),x.method,x.payer,ol(x.owner),x.ratioJun,x.paid?"是":"否",x.note].map(csvCell).join(","));
  const text="﻿"+[head.join(",")].concat(rows).join("\r\n"); const how=v73FileOut("JunDa_ZiDa_expenses_"+new Date().toISOString().slice(0,10)+".csv",text,"text/csv;charset=utf-8"); if(how==="download") toast("已下載 CSV");
};
function v80SubmitExpense(f){
  const g=n=>{ const el=f.elements.namedItem(n); return el?el.value:""; };
  const kindEl=f.querySelector('input[name="kind"]:checked'); const kind=kindEl?kindEl.value:"spend";
  const amount=Number(g("amount")); const cur=g("cur"); const rate=cur==="TWD"?1:Number(g("rate"));
  const hint=f.querySelector("#v80ExpHint");
  if(!(amount>0)){ hint.textContent="請輸入大於 0 的金額。"; return; }
  if(cur!=="TWD"&&!(rate>0)){ hint.textContent="請輸入交易匯率（可在下方的匯率卡片設定預設值）。"; return; }
  let name=String(g("name")||"").trim(); if(!name){ if(kind==="atm") name="ATM 提款"; else if(kind==="exchange") name="換匯"; else { hint.textContent="請輸入名稱。"; return; } }
  const id=g("id"), old=id?(STATE.expenses||[]).find(x=>x.id===id):null;
  const owner=(kind==="atm"||kind==="exchange")?(g("owner")||(old&&old.owner)||"pending"):(g("owner")||"pending"); const paidEl=f.elements.namedItem("paid");
  const rec=Object.assign({},old||{},{id:id||("e"+Date.now()+Math.floor(Math.random()*1000)),kind,date:g("date")||v80ExpDate(),time:g("time"),city:String(g("city")||"").trim(),name,cat:g("cat"),cur,amount,rate,twd:Math.round(amount*rate*100)/100,cardTwd:g("cardTwd")?Number(g("cardTwd")):"",method:g("method"),payer:g("payer"),owner,ratioJun:owner==="jun"?100:(owner==="zi"?0:(owner==="shared"?50:Math.max(0,Math.min(100,Number(g("ratioJun"))||0)))),shared:owner==="shared",paid:paidEl?paidEl.checked:true,note:String(g("note")||"").trim(),refundOf:g("refundOf")||(old&&old.refundOf)||"",updatedAt:new Date().toISOString()});
  /* V10.4 住宿：付款紀錄連到哪一間飯店（只有分類是「住宿」時才記，換成別的分類就取消連結） */
  { const sEl=f.elements.namedItem("stayId"); if(sEl){ const sv=g("cat")==="住宿"?String(sEl.value||""):""; rec.stayId=sv; rec.stayPay=sv?String(g("stayPay")||""):""; } }
  if(old&&old.id==="seed-flight-eva-2027"&&Number(old.amount)===@@TOKEN:t5@@&&amount!==@@TOKEN:t5@@) rec.note=(rec.note?rec.note+"；":"")+"（已由使用者修改金額）";
  const fileEl=f.elements.namedItem("receiptFile"); const file=fileEl&&fileEl.files&&fileEl.files[0];
  const done=()=>{ const i=(STATE.expenses||[]).findIndex(x=>x.id===rec.id); if(i>-1) STATE.expenses[i]=rec; else STATE.expenses.push(rec); v80ExpEdit=null; v80ExpRefund=null; saveState(old?"已儲存修改":"已記一筆"); rerenderCurrent(); };
  if(file){ v80AddDoc(file,{cat:"收據",title:"收據："+name,who:rec.payer==="均大"?"jun":(rec.payer==="姿大"?"zi":"both"),date:rec.date,note:"花費紀錄 "+rec.id,expenseId:rec.id}).then(d=>{ rec.receiptDoc=d.id; done(); }); } else done();
}
/* ---------- 聯絡中心 ---------- */
const V80_CT_CATS=["私人司機","當地導遊","機場接送","飯店","火車站","旅遊業者","保險公司","緊急聯絡人","駐外代表處","其他"];
const V80_CT_MAP={"司機":"私人司機","導遊":"當地導遊","旅行社":"旅遊業者"};
const V80_CT_F=[["company","公司"],["phone","電話（含國碼，例如 +91…）"],["wa","WhatsApp（含國碼）"],["svc","服務日期"],["meetTime","集合時間"],["meetPlace","集合地點"],["addr","英文地址"],["plate","車牌"],["book","預訂狀態"],["pay","付款狀態"],["needs","特殊需求"],["note","備註"]];
let v80CtF="";
function contactsMigrateV80(){ /* 舊類別（司機、導遊、旅行社）不改寫，只在畫面上對應到新類別 */ }
function v80CtCat(c){ return V80_CT_MAP[c.cat]||c.cat||"其他"; }
function v80Digits(s){ return String(s||"").replace(/[^0-9]/g,""); }
function v80CtActions(phone,wa,addr){ const p=v80Digits(phone), w=v80Digits(wa), plus=/^\s*\+/.test(String(phone||""))?"+":"";
  return (p?'<a class="v80-a" href="tel:'+plus+p+'">撥打 '+esc(String(phone).trim())+'</a>':'<span class="muted" style="font-size:13px">電話待填寫</span>')+(w?'<a class="v80-a" href="https://wa.me/'+w+'" target="_blank" rel="noopener">WhatsApp</a>':'')+(addr?'<button class="ghost" data-v80copy="'+esc(addr)+'">複製地址</button><a class="v80-a" href="'+esc(gmapsUrl(addr))+'" target="_blank" rel="noopener">地圖</a>':''); }
function v80CtCard(c){
  const inp=(k,l)=>{ const v=c[k]||""; if(k==="book") return '<div><label>'+l+'</label><select data-v80ct="'+esc(c.id)+'|book">'+["待確認","已預訂","已確認","已取消","不適用"].map(s=>'<option'+((v||"待確認")===s?' selected':'')+'>'+s+'</option>').join("")+'</select></div>'; if(k==="pay") return '<div><label>'+l+'</label><select data-v80ct="'+esc(c.id)+'|pay">'+["未付款","部分付款","已付款","不適用"].map(s=>'<option'+((v||"未付款")===s?' selected':'')+'>'+s+'</option>').join("")+'</select></div>';
    return '<div><label>'+l+'</label><input data-v80ct="'+esc(c.id)+'|'+k+'" value="'+esc(v)+'" placeholder="待填寫"'+(k==="svc"?' type="date"':(k==="meetTime"?' type="time"':''))+'></div>'; };
  const docs=(c.docIds||[]).map(id=>docsCache.find(d=>d.id===id)).filter(Boolean);
  return '<details class="card v80-ct"><summary><div class="row" style="justify-content:space-between;align-items:center"><strong>'+esc(c.name||"未命名")+'</strong><span class="tag">'+esc(v80CtCat(c))+'</span></div><div class="row" style="margin-top:4px">'+v80CtActions(c.phone,c.wa,c.addr)+'</div></summary>'
   +'<div class="grid cols2" style="margin-top:8px"><div><label>姓名或名稱</label><input data-v80ct="'+esc(c.id)+'|name" value="'+esc(c.name||"")+'"></div><div><label>類別</label><select data-v80ct="'+esc(c.id)+'|cat">'+V80_CT_CATS.concat(V80_CT_CATS.includes(v80CtCat(c))?[]:[v80CtCat(c)]).map(x=>'<option'+(v80CtCat(c)===x?' selected':'')+'>'+esc(x)+'</option>').join("")+'</select></div>'+V80_CT_F.map(([k,l])=>inp(k,l)).join("")+'</div>'
   +'<div style="margin-top:6px"><label>相關文件</label>'+(docs.length?docs.map(d=>'<div class="row" style="align-items:center"><button class="ghost" data-v80doc="view|'+esc(d.id)+'">'+esc(d.title||d.name)+'</button><button class="ghost" data-v80ctdoc="del|'+esc(c.id)+'|'+esc(d.id)+'">移除連結</button></div>').join(""):'<p class="muted" style="font-size:13px;margin:2px 0">尚未連結文件。</p>')
   +(docsCache.length?'<select data-v80ctdoc-add="'+esc(c.id)+'"><option value="">連結一份文件…</option>'+docsCache.filter(d=>!(c.docIds||[]).includes(d.id)).map(d=>'<option value="'+esc(d.id)+'">'+esc(d.cat+"｜"+(d.title||d.name))+'</option>').join("")+'</select>':'')+'</div>'
   +'<div class="row" style="margin-top:8px"><button class="ghost" data-v80ctdel="'+esc(c.id)+'" style="color:#9a2d1b">刪除這位聯絡人</button></div></details>'; }
function v80ContactsPage(){
  docsEnsure(()=>{ if(currentTab==="sub"&&currentSub==="contacts") render("sub",{sub:"contacts"}); });
  const C=(STATE.prepContacts||[]).filter(c=>c&&(!v80CtF||v80CtCat(c)===v80CtF));
  const G=(STATE.prepTasks||[]).filter(t=>t&&t.cat==="包車與導遊"&&t.status!=="不適用");
  const gRows=G.map(t=>{ const I=t.info||{}; return '<div class="v80-exp"><div><strong>'+esc(t.title)+'</strong><br><span class="muted" style="font-size:12px">'+esc(I.guide||"姓名待填寫")+'・車牌 '+esc(I.plate||"待填寫")+'・'+esc(t.status||"")+'・'+esc(I.pay||"未付款")+'</span><div class="row" style="margin-top:4px">'+v80CtActions(I.phone,I.whatsapp,"")+'</div></div></div>'; }).join("");
  const hRows=DATA.hotels.map(h=>{ const s=STATE.hotelStatus[h.id]||{}; return '<div class="v80-exp"><div><strong>'+esc(h.zh)+'</strong><br><span class="muted" style="font-size:12px">'+esc(h.in.slice(5).replace("-","/"))+'–'+esc(h.out.slice(5).replace("-","/"))+'・'+(s.confirmed?'已確認':'待確認')+'</span><div class="row" style="margin-top:4px">'+v80CtActions(s.phone,s.phone,"")+'</div></div></div>'; }).join("");
  const add='<div class="card"><h3>新增聯絡人</h3><div class="grid cols2"><div><label>姓名或名稱</label><input id="v80CtName"></div><div><label>類別</label><select id="v80CtCat">'+V80_CT_CATS.map(x=>'<option>'+x+'</option>').join("")+'</select></div><div><label>電話（含國碼）</label><input id="v80CtPhone" inputmode="tel"></div><div><label>WhatsApp</label><input id="v80CtWa" inputmode="tel"></div></div><div class="row" style="margin-top:8px"><button class="primary" data-v80ctadd="1">加入</button></div><p class="muted" id="v80CtMsg" aria-live="polite"></p></div>';
  return backBar()+'<h2>司機、導遊與旅行聯絡簿</h2><div class="card"><p class="muted" style="font-size:13px;margin:0;line-height:1.8">沒有實際資料的欄位一律保持「待填寫」，App 不會自行產生電話或聯絡人。撥打與 WhatsApp 需要手機網路或通話功能；印度電話請包含國碼 +91。緊急電話請在出發前再次核對官方資訊。</p></div>'
   +'<div class="v80-chips" role="group" aria-label="依類別篩選"><button class="'+(v80CtF?"":"primary")+'" data-v80ctf="">全部（'+(STATE.prepContacts||[]).length+'）</button>'+V80_CT_CATS.map(x=>{ const n=(STATE.prepContacts||[]).filter(c=>c&&v80CtCat(c)===x).length; return n?'<button class="'+(v80CtF===x?"primary":"")+'" data-v80ctf="'+x+'">'+x+'（'+n+'）</button>':''; }).join("")+'</div>'
   +(C.map(v80CtCard).join("")||'<p class="muted">這個類別還沒有聯絡人。</p>')+add
   +'<details class="card"><summary><strong>行前任務中的司機與導遊（'+G.length+'）</strong></summary><p class="muted" style="font-size:12px">這些資料在「行前準備中心 → 包車與導遊」編輯。</p>'+gRows+'<button class="ghost" data-pcenter-tab="tours">前往編輯</button></details>'
   +'<details class="card"><summary><strong>住宿電話（'+DATA.hotels.length+'）</strong></summary><p class="muted" style="font-size:12px">電話在「飯店住宿」頁填寫。</p>'+hRows+'<button class="ghost" data-go="sub" data-sub="hotels">前往住宿頁</button></details>';
}
/* ---------- 掛上頁面、入口與遷移 ---------- */
(function(){ SUBS.push(["documents","電子票券與私人文件"],["contacts","司機導遊聯絡簿"]);
  const fRS=renderSub; renderSub=function(key){ if(key==="documents"){ currentSub2=key; return safe(()=>v80DocsPage()); } if(key==="contacts"){ currentSub2=key; return safe(()=>v80ContactsPage()); } return fRS(key); };
  const fD=pDocsTab; pDocsTab=function(){ return '<div class="card"><strong>電子票券與文件檔案</strong><p class="muted" style="font-size:13px;margin:4px 0">這裡記錄每份文件是否準備好；PDF 與圖片檔案請存到「電子票券與私人文件中心」。</p><button class="primary" data-go="sub" data-sub="documents">開啟文件中心</button></div>'+fD(); };
  const fC=pContactsTab; pContactsTab=function(){ return '<div class="card"><strong>完整聯絡簿</strong><p class="muted" style="font-size:13px;margin:4px 0">集合時間、地點、車牌、預訂與付款狀態、相關文件，請到「司機導遊聯絡簿」。</p><button class="primary" data-go="sub" data-sub="contacts">開啟聯絡簿</button></div>'+fC(); };
  const fCC=v80ControlCenter; v80ControlCenter=function(d){ const h=fCC(d); if(!d) return h; const ds=docsCache.filter(x=>x.date===d.date&&x.cat!=="收據"); const add='<details'+(ds.length?' open':'')+'><summary><strong>今日文件與電子票（'+ds.length+'）</strong></summary>'+(ds.length?ds.map(x=>'<div class="row" style="align-items:center"><button class="ghost" data-v80doc="view|'+esc(x.id)+'">'+esc(x.cat+"｜"+(x.title||x.name))+'</button></div>').join(""):'<p class="muted" style="font-size:13px">還沒有與這天相關的文件。</p>')+'<button class="ghost" data-go="sub" data-sub="documents">文件中心</button></details>'; const i=h.lastIndexOf('<div class="row" style="margin-top:8px">'); return i<0?h:h.slice(0,i)+add+h.slice(i); };
})();
(function(){ const fT=v80Tools; v80Tools=function(){ let h=fT(); h=h.replace('data-pcenter-tab="docs">','data-go="sub" data-sub="documents">').replace('data-pcenter-tab="contacts">','data-go="sub" data-sub="contacts">'); return h; }; })();
/* 完整備份：加入文件（敏感文件需勾選才包含） */
exportFullBackup=function(){
  const inc=!!(document.getElementById("v80IncSens")||{}).checked;
  const go=()=>{ const ds=docsCache.filter(d=>d.blob&&(inc||!V80_SENS.includes(d.cat)));
    Promise.all(ds.map(d=>v80BlobToDataUrl(d.blob).then(u=>{ const o=Object.assign({},d); delete o.blob; o.data=u; return o; }))).then(docs=>{ try{ STATE.lastBackupAt=new Date().toISOString(); saveState();
      const env=v80Envelope("full"); env.media=(mediaCache||[]).map(x=>Object.assign({},x)); env.docs=docs; env.docsSensitive=inc; const text=JSON.stringify(env);
      const how=v73FileOut("JunDa_ZiDa_full_backup_"+new Date().toISOString().slice(0,10)+".json",text,"application/json");
      if(how==="download") toast("已下載完整備份（照片 "+env.media.length+" 張、文件 "+docs.length+" 份"+(inc?"，含敏感文件":"")+"）"); }catch(e){ showError("完整備份失敗：檔案可能太大，請先下載輕量備份。"); } }); };
  const need=[]; if(!mediaReady) need.push(mediaLoad()); if(!docsReady) need.push(docsLoad()); Promise.all(need).then(go);
};
(function(){ const fV=validateBackup; validateBackup=function(obj){ const r=fV(obj); if(r.errs) return r; r.docs=Array.isArray(obj&&obj.docs)?obj.docs.filter(d=>d&&typeof d.id==="string"&&/^data:/.test(String(d.data||""))):[]; return r; };
  const fPH=v80PreviewHtml; v80PreviewHtml=function(r){ let h=fPH(r); if(r.docs&&r.docs.length){ const have=new Set(docsCache.map(d=>d.id)); const n=r.docs.filter(d=>!have.has(d.id)).length; h=h.replace('<p class="muted" style="font-size:13px">「合併」','<p>文件：備份中有 '+r.docs.length+' 份，其中 '+n+' 份是這台裝置沒有的。</p><p class="muted" style="font-size:13px">「合併」'); } return h; };
  const fA=applyImport; applyImport=function(mode){ const r=pendingImport; const docs=(r&&r.docs)||[]; fA(mode); if(!docs.length) return; const go=()=>{ const have=new Set(docsCache.map(d=>d.id)); const add=docs.filter(d=>!have.has(d.id)); Promise.all(add.map(d=>{ const o=Object.assign({},d); o.blob=v80DataUrlToBlob(d.data); delete o.data; return o.blob?docsPut(o):null; })).then(()=>{ if(add.length) toast("已加入 "+add.length+" 份文件"); }); }; if(docsReady) go(); else docsLoad().then(go); };
  const fB=v80BackupCard; v80BackupCard=function(){ return fB().replace('<button id="btnExportFull">下載完整備份（含照片）</button>','<button id="btnExportFull">下載完整備份（含照片與文件）</button></div><label class="row" style="color:var(--text);margin:4px 0"><input type="checkbox" class="check" id="v80IncSens"> 完整備份也包含護照、簽證、入境文件與保險（預設不包含；備份檔請妥善保管）</label><div class="row" style="display:none">').replace("電子票券與文件中心完成後，文件也會納入完整備份。","文件中心的檔案也會一起放進完整備份。"); };
})();
/* 事件 */
document.addEventListener("submit", function(ev){ if(!ev.target||!ev.target.getAttribute||ev.target.getAttribute("id")!=="v80ExpForm") return; /* 表單內有 name="id" 欄位，form.id 會指向該欄位，必須用 getAttribute */ ev.preventDefault(); safe(()=>v80SubmitExpense(ev.target),"記帳"); });
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("[data-v80exp],[data-v80expf],[data-v80doc],[data-v80doccat],[data-v80view],[data-v80ctf],[data-v80ctadd],[data-v80ctdel],[data-v80ctdoc],[data-v80copy]"):null; if(!t) return;
  safe(()=>{
    if(t.dataset.v80view){ const v=t.dataset.v80view; if(v==="close") v80CloseDoc(); else if(v==="orig"){ const el=document.getElementById("v80Viewer"); if(el){ el.classList.toggle("orig"); t.textContent=el.classList.contains("orig")?"符合畫面":"原始大小"; } } else if(v==="save"){ const el=document.getElementById("v80Viewer"); const id=(el&&el.getAttribute("data-id"))||""; const doc=docsCache.find(x=>x.id===id); if(doc) v80SaveBlob(doc.name||((doc.title||"document")+(v80IsImg(doc)?".jpg":".pdf")),doc.blob); } return; }
    if(t.dataset.v80copy!==undefined){ copyText(t.dataset.v80copy); return; }
    if(t.dataset.v80expf!==undefined){ v80ExpKindF=t.dataset.v80expf; rerenderCurrent(); return; }
    if(t.dataset.v80doccat!==undefined){ v80DocCat=t.dataset.v80doccat; render("sub",{sub:"documents"}); return; }
    if(t.dataset.v80ctf!==undefined){ v80CtF=t.dataset.v80ctf; render("sub",{sub:"contacts"}); return; }
    if(t.dataset.v80exp){ const [a,id]=t.dataset.v80exp.split("|");
      if(a==="cancel"){ v80ExpEdit=null; v80ExpRefund=null; rerenderCurrent(); return; }
      if(a==="edit"){ v80ExpEdit=id; v80ExpRefund=null; rerenderCurrent(); setTimeout(()=>{ const c=document.getElementById("v80ExpCard"); if(c) c.scrollIntoView({block:"start"}); },30); return; }
      if(a==="refund"){ v80ExpRefund=id; v80ExpEdit=null; rerenderCurrent(); setTimeout(()=>{ const c=document.getElementById("v80ExpCard"); if(c) c.scrollIntoView({block:"start"}); },30); return; }
      if(a==="del"){ twoStepConfirm(t,"v80-exp-del-"+id,()=>{ STATE.expenses=(STATE.expenses||[]).filter(x=>x.id!==id); saveState("已刪除"); rerenderCurrent(); }); return; }
      if(a==="ratelog"){ STATE.rateLog=(STATE.rateLog||[]).concat([{at:new Date().toISOString(),date:STATE.ratesDate||"",INR:STATE.rates.INR,USD:STATE.rates.USD}]).slice(-50); saveState("已記錄這組匯率"); rerenderCurrent(); return; } }
    if(t.dataset.v80doc){ const [a,id]=t.dataset.v80doc.split("|");
      if(a==="view"){ const open=()=>{ v80OpenDoc(id); const el=document.getElementById("v80Viewer"); if(el) el.setAttribute("data-id",id); }; if(docsReady) open(); else docsLoad().then(open); return; }
      if(a==="del"){ twoStepConfirm(t,"v80-doc-del-"+id,()=>{ docsRemove(id).then(()=>{ (STATE.expenses||[]).forEach(x=>{ if(x.receiptDoc===id) delete x.receiptDoc; }); (STATE.prepContacts||[]).forEach(c=>{ if(c.docIds) c.docIds=c.docIds.filter(z=>z!==id); }); saveState("已刪除文件"); render("sub",{sub:"documents"}); }); }); return; }
      if(a==="add"){ const fe=document.getElementById("v80DocFile"); const file=fe&&fe.files&&fe.files[0]; if(!file){ v80DocMsg="請先選擇檔案。"; render("sub",{sub:"documents"}); return; }
        if(!/^(application\/pdf|image\/(png|jpeg|webp))$/.test(file.type||"")){ v80DocMsg="只支援 PDF、PNG、JPEG 與 WebP。"; render("sub",{sub:"documents"}); return; }
        const val=i=>(document.getElementById(i)||{}).value||"";
        v80AddDoc(file,{cat:val("v80DocCatIn")||"重要預訂截圖",who:val("v80DocWho")||"both",title:val("v80DocTitle").trim()||file.name,date:val("v80DocDate"),note:val("v80DocNote").trim()}).then(()=>{ v80DocMsg="已加入："+(val("v80DocTitle").trim()||file.name)+(file.size>20971520?"（檔案很大，可能占用較多空間）":""); render("sub",{sub:"documents"}); }); return; } }
    if(t.dataset.v80ctadd){ const val=i=>((document.getElementById(i)||{}).value||"").trim(); const name=val("v80CtName"); if(!name){ const m=document.getElementById("v80CtMsg"); if(m) m.textContent="請輸入姓名或名稱。"; return; }
      STATE.prepContacts=(STATE.prepContacts||[]).concat([{id:"C"+Date.now(),name,cat:val("v80CtCat")||"其他",phone:val("v80CtPhone"),wa:val("v80CtWa"),addr:"",svc:"",note:""}]); saveState("已加入聯絡人"); render("sub",{sub:"contacts"}); return; }
    if(t.dataset.v80ctdel){ const id=t.dataset.v80ctdel; twoStepConfirm(t,"v80-ct-del-"+id,()=>{ STATE.prepContacts=(STATE.prepContacts||[]).filter(c=>c.id!==id); saveState("已刪除聯絡人"); render("sub",{sub:"contacts"}); }); return; }
    if(t.dataset.v80ctdoc){ const [a,cid,did]=t.dataset.v80ctdoc.split("|"); const c=(STATE.prepContacts||[]).find(x=>x.id===cid); if(c&&a==="del"){ c.docIds=(c.docIds||[]).filter(z=>z!==did); saveState(); render("sub",{sub:"contacts"}); } return; }
  },"記帳與文件");
});
document.addEventListener("input", function(ev){ const t=ev.target; if(!t) return;
  if(t.id==="v80ExpQ"){ v80ExpQ=t.value; const b=document.getElementById("v80ExpList"); if(b) b.innerHTML=v80ExpListHtml(); return; }
  if(t.id==="v80DocQ"){ v80DocQ=t.value; const b=document.getElementById("v80DocList"); if(b) b.innerHTML=v80DocListHtml(); return; }
  if(t.id==="v80Fx"||t.id==="v80FxCur"){ const o=document.getElementById("v80FxOut"); if(o) o.textContent=v80FxText((document.getElementById("v80Fx")||{}).value,(document.getElementById("v80FxCur")||{}).value); return; }
  if(t.dataset&&t.dataset.v80ct&&t.tagName!=="SELECT"){ const [id,k]=t.dataset.v80ct.split("|"); const c=(STATE.prepContacts||[]).find(x=>x.id===id); if(c){ c[k]=t.value; c.updatedAt=new Date().toISOString(); saveState(); } return; }
  const f=t.form; if(f&&f.id==="v80ExpForm"&&["amount","rate","cur"].includes(t.name)){ const g=n=>(f.elements.namedItem(n)||{}).value; const p=document.getElementById("v80ExpCalc"); if(p) p.textContent=v80CalcText(g("amount"),g("cur"),g("rate")); }
});
document.addEventListener("change", function(ev){ const t=ev.target; if(!t) return;
  if(t.id==="v80FxCur"){ const o=document.getElementById("v80FxOut"); if(o) o.textContent=v80FxText((document.getElementById("v80Fx")||{}).value,t.value); return; }
  if(t.dataset&&t.dataset.v80ct&&t.tagName==="SELECT"){ const [id,k]=t.dataset.v80ct.split("|"); const c=(STATE.prepContacts||[]).find(x=>x.id===id); if(c){ c[k]=t.value; c.updatedAt=new Date().toISOString(); saveState("已更新"); } return; }
  if(t.dataset&&t.dataset.v80ctdocAdd!==undefined&&t.value){ const c=(STATE.prepContacts||[]).find(x=>x.id===t.dataset.v80ctdocAdd); if(c){ c.docIds=(c.docIds||[]).concat([t.value]); saveState("已連結文件"); render("sub",{sub:"contacts"}); } return; }
  const f=t.form; if(f&&f.id==="v80ExpForm"&&t.name==="cur"){ const r=f.elements.namedItem("rate"); if(r) r.value=t.value==="TWD"?1:(STATE.rates[t.value]||""); const g=n=>(f.elements.namedItem(n)||{}).value; const p=document.getElementById("v80ExpCalc"); if(p) p.textContent=v80CalcText(g("amount"),g("cur"),g("rate")); }
});
document.addEventListener("keydown", function(ev){ if(ev.key==="Escape"&&document.getElementById("v80Viewer")) v80CloseDoc(); });
(function(){ const fPI=v80PostImport; v80PostImport=function(){ fPI(); try{ expMigrateV80(); contactsMigrateV80(); }catch(e){ console.warn("V8.0 migration",e); } }; })();
