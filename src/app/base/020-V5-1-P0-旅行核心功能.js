/* ===== V5.1 · P0 旅行核心功能 ===== */
const P0_TRIP_STATUS=["候選","已排定","延後","已完成","已取消"];
const P0_BOOK_STATUS=["未詢價","已詢價","待確認","已預訂","已付款","已使用","已取消"];
const P0_PAY=["未付款","已付款"];
const P0_PRIORITY=["必去","推薦","彈性"];
const P0_BOOK_CATS=["國際機票","印度國內機票","火車票","飯店","包車","接機及送機","火車站接送","私人導遊","景點門票","恆河遊船","宗教及文化體驗"];
const P0_LOCK_RE=/機票|航班|班次|火車|列車|Vande|門票|導遊|接機|送機|專車|司機|BR\d|AI\d|已購買|固定行程/;
const P0_SOS=[
 {zh:"我們需要醫療協助。",en:"We need medical help."},
 {zh:"請帶我們去醫院。",en:"Please take us to the hospital."},
 {zh:"我們需要聯絡台灣駐印度代表處。",en:"We need to contact the Taipei Economic and Cultural Office in India."},
 {zh:"我們迷路了。",en:"We are lost."},
 {zh:"請帶我們回飯店。",en:"Please take us back to the hotel."},
 {zh:"我們需要兩個人的計程車。",en:"We need a taxi for two people."},
 {zh:"這是兩個人的總價嗎？",en:"Is this the total price for two people?"},
 {zh:"我們不需要購物行程。",en:"We do not want a shopping stop."},
 {zh:"我們需要瓶裝飲用水。",en:"We need bottled drinking water."},
 {zh:"我們有食物過敏。",en:"We have food allergies."},
 {zh:"請幫我們聯絡警察。",en:"Please help us contact the police."},
 {zh:"請幫我們聯絡導遊。",en:"Please help us contact our guide."}
];
let p0Pending=null;

function p0Now(){
  const f=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  const parts=f.formatToParts(new Date());
  const h=+parts.find(x=>x.type==="hour").value, m=+parts.find(x=>x.type==="minute").value;
  return {date:todayIndia(), min:h*60+m, hm:String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")};
}
function p0Min(s){ const m=/^(\d{1,2}):(\d{2})$/.exec(String(s||"").trim()); return m?(+m[1])*60+(+m[2]):null; }
function p0Hm(n){ n=((Math.round(n)%1440)+1440)%1440; return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0"); }
function p0Range(time){
  const parts=String(time||"").split(/[–-]/);
  const a=p0Min(parts[0]); if(a==null) return null;
  const b=parts[1]!=null?p0Min(parts[1]):null;
  return [a, b==null?a:b];
}
/* 計算延後預覽（不寫入資料）：鎖定項目永不移動；今日只移動尚未開始的時段 */
function p0Rows(d, minutes, locks, nowMin){
  const rows=d.slots.map((s,i)=>{
    const r=p0Range(s[0]);
    const locked=!!(locks&&locks[i])||P0_LOCK_RE.test(s[1]);
    const row={i,label:s[0],text:s[1],timed:!!r,locked,from:r?r[0]:null,to:r?r[1]:null,newFrom:null,newTo:null,shifted:false};
    if(r){
      const future=nowMin==null || r[0]>=nowMin;
      const sh=(!locked && future)?minutes:0;
      row.newFrom=r[0]+sh; row.newTo=r[1]+sh; row.shifted=sh!==0;
    }
    return row;
  });
  const conflicts=[];
  rows.forEach(R=>{
    if(!R.timed || !R.shifted) return;
    if(R.newTo>=1440) conflicts.push("「"+R.text+"」延後後會超過當天 24:00，請自行確認是否改期。");
    rows.forEach(L=>{
      if(L===R || !L.timed || !L.locked) return;
      if(L.from>=R.from && R.newTo>L.from) conflicts.push("「"+R.text+"」延後後可能與固定項目「"+L.text+"」（"+L.label+"）重疊，請自行決定取捨。");
    });
  });
  return {rows, conflicts};
}
/* 已套用的調整：顯示用 */
function p0Display(d){
  const sh=STATE.shifts&&STATE.shifts[d.id];
  return d.slots.map((s,i)=>{
    const r=p0Range(s[0]); const ch=sh&&sh.changes&&sh.changes[shiftKey(sh,d,i)];
    return {i,label:s[0],text:s[1],flag:s[2]||"",timed:!!r,
      from2:r?(ch?ch[0]:r[0]):null, to2:r?(ch?ch[1]:r[1]):null,
      changed:!!ch, locked:(sh&&sh.locks)?(!!sh.locks[shiftKey(sh,d,i)]||P0_LOCK_RE.test(s[1])):P0_LOCK_RE.test(s[1])};
  });
}
function p0TimeLabel(x){ return x.from2==null ? x.label : p0Hm(x.from2)+"–"+p0Hm(x.to2); }
function p0ShortDate(dateStr){ const [,mo,dy]=dateStr.split("-"); return (+mo)+"/"+(+dy); }

function p0QuickPage(dateStr){
  const now=p0Now();
  const isToday=dateStr===now.date;
  const fdIdx=FLOW_DAYS.findIndex(x=>x.date===dateStr);
  const fd=fdIdx>=0?FLOW_DAYS[fdIdx]:null;
  const opts=FLOW_DAYS.map((x,i)=>'<option value="'+x.date+'"'+(x.date===dateStr?' selected':'')+'>'+x.date.slice(5)+'（第 '+(i+1)+' 天）'+(x.goa_candidate?' 果阿度假村':'')+'</option>').join("");
  const head='<div class="card"><div class="row"><label for="p0Date"><strong>選擇日期</strong></label> <select id="p0Date">'+opts+'</select> <button data-p0-today="1">回到今天</button></div>'
    +'<p class="muted">'+(isToday?'今天（印度時間 '+now.hm+'）':'預覽日期：'+esc(fmtDate(dateStr))+'（非今日，顯示靜態內容）')+(fdIdx<0?'｜不在 22 天旅程內':'')+'</p></div>';
  const d0=DATA.itinerary.find(x=>x.date===dateStr);
  const d=(d0&&d0.slots&&d0.slots.length)?d0:null;
  if(!d){
    const goa=(fd&&fd.goa_candidate)||(d0&&d0.goa);
    return '<section class="p0-quick">'+head
      +'<div class="card"><strong>'+(goa?'果阿度假村日｜不安排景點':'尚未排定')+'</strong><p class="muted">'+(goa?'這天住在果阿度假村，以星盤與流日能量為主。':'此日沒有已排定的行程。')+'</p>'
      +(fd?'<button data-p0-flow="'+fdIdx+'">查看今日流日能量</button>':'')+'</div></section>';
  }
  const nowMin=isToday?now.min:null;
  const disp=p0Display(d);
  const cur=nowMin==null?null:disp.find(x=>x.from2!=null&&x.from2<=nowMin&&nowMin<=x.to2);
  const nxt=nowMin==null?null:disp.find(x=>x.from2!=null&&x.from2>nowMin);
  const hotel=d.hotel?DATA.hotels.find(h=>h.id===d.hotel):null;
  const short=p0ShortDate(dateStr);
  const tickets=DATA.tickets.filter(t=>t.date===short);
  const tours=DATA.tours.filter(t=>t.date===short);
  const places=(d.places||[]).map(k=>DATA.attractions[k]).filter(Boolean);
  const halls=(d.halls||[]).map(id=>DATA.halls.find(h=>h.id===id)).filter(Boolean);

  const nowBlock=isToday?'<div class="card"><h3>現在與下一步</h3><p>現在進行中：'+(cur?esc(p0TimeLabel(cur)+"　"+cur.text):'目前沒有進行中的時段')+'</p><p>下一個時段：'+(nxt?esc(p0TimeLabel(nxt)+"　"+nxt.text):'今日已無下一個時段')+'</p>'
    +(nxt?'<p class="muted">建議出發：'+esc(p0Hm(nxt.from2-30))+'（下一時段前 30 分鐘，為一般建議，請依路況調整）</p>':'')+'</div>':'';
  const slotHtml=disp.map(x=>'<li'+(cur===x?' class="p0-now"':'')+'>'+esc(p0TimeLabel(x))+'　'+esc(x.text)+(x.changed?' <span class="tag">已調整</span>':'')+(x.locked?' <span class="tag">固定</span>':'')+'</li>').join("")||'<li class="muted">尚未排定時段</li>';
  const hotelLine=hotel
    ?esc(hotel.zh)+'<div class="muted">英文：'+esc(hotel.en)+'（完整英文地址請以飯店確認信為準）</div><div class="row"><a class="tag" href="'+gmapsUrl(hotel.en+" "+d.city)+'" target="_blank" rel="noopener">Google Maps 位置</a> <a class="tag" href="'+navUrl(hotel.en)+'" target="_blank" rel="noopener">導航到飯店</a></div>'
    :'<span class="muted">今日未安排住宿</span>';
  const placeLinks=places.map(a=>'<a class="tag" href="'+navUrl(a.mq)+'" target="_blank" rel="noopener">'+esc(a.zh)+' 導航</a>').join(" ")||'<span class="muted">今日無景點</span>';
  const ticketHtml=tickets.map(t=>'<li>'+esc(t.name)+'｜'+esc(t.status)+(t.note?'｜'+esc(t.note):'')+'</li>').join("")||'<li class="muted">今日無已記錄票券</li>';
  const tourHtml=tours.map(t=>'<li>'+esc(t.need)+'｜'+esc(t.status)+'</li>').join("")||'<li class="muted">今日無已記錄導遊安排</li>';
  const noteHtml=(d.notes||[]).map(n=>'<li>'+esc(n)+'</li>').join("")||'<li class="muted">無</li>';
  const hallHtml=halls.map(h=>'<button data-hall="'+h.id+'">第 '+h.no+' 館・'+esc(h.zh)+'</button>').join(" ")||'<span class="muted">今日無指定學習館</span>';

  const pend=(p0Pending&&p0Pending.dayId===d.id)?p0Pending:null;
  const applied=STATE.shifts&&STATE.shifts[d.id];
  let delay='<div class="row">'+[15,30,60,90].map(m=>'<button data-p0-delay="'+m+'">延後 '+m+' 分</button>').join("")+'</div>'
    +'<div class="row" style="margin-top:8px"><input id="p0Custom" type="number" step="5" placeholder="自訂分鐘（負數為提前）" aria-label="自訂分鐘"> <button data-p0-delay="custom">預覽自訂時間</button></div>';
  if(pend){
    const pv=p0Rows(d,pend.minutes,pend.locks,pend.nowMin);
    const trs=pv.rows.map(r=>'<tr><td><input type="checkbox" data-p0-lock="'+r.i+'" aria-label="固定此項"'+(r.locked?' checked':'')+(r.timed?'':' disabled')+'></td><td>'+esc(r.text)+'</td><td>'+esc(r.timed?p0Hm(r.from)+"–"+p0Hm(r.to):r.label)+'</td><td>'+(!r.timed?'<span class="muted">時間不固定</span>':(r.shifted?'<strong>'+esc(p0Hm(r.newFrom)+"–"+p0Hm(r.newTo))+'</strong>':'<span class="muted">不變</span>'))+'</td></tr>').join("");
    const conf=pv.conflicts.length?'<div class="card" role="alert"><strong>衝突提醒（由您自行取捨；固定項目不會被改動）</strong><ul>'+pv.conflicts.map(c=>'<li>'+esc(c)+'</li>').join("")+'</ul></div>':'<p class="muted">目前預覽沒有時間衝突。</p>';
    delay+='<div class="card"><strong>變更預覽：延後 '+pend.minutes+' 分鐘</strong>'
      +(pend.nowMin==null?'<p class="muted">非今日，套用於當日所有有時段的項目。</p>':'<p class="muted">今日只調整尚未開始的時段，進行中與已過去的時段不變。</p>')
      +'<div style="overflow-x:auto"><table class="p0-tbl"><tr><th>固定</th><th>項目</th><th>原時段</th><th>調整後</th></tr>'+trs+'</table></div>'+conf
      +'<div class="row"><button class="primary" data-p0-apply="1">確認套用</button> <button data-p0-cancel="1">取消預覽</button></div></div>';
  }
  if(applied){
    const when=applied.appliedAt?new Date(applied.appliedAt).toLocaleString("zh-TW",{timeZone:"Asia/Taipei"}):"";
    delay+='<div class="card"><strong>已套用調整：延後 '+esc(applied.minutes)+' 分鐘</strong><p class="muted">套用時間：'+esc(when)+'（台北時間）。原始行程資料不會被改寫。</p><button data-p0-clear="1">取消這天的調整</button></div>';
  }

  return '<section class="p0-quick">'+head
    +'<div class="card"><div class="muted">旅行第 '+(fdIdx+1)+' 天｜'+esc(fmtDate(d.date))+'</div><h2 style="margin:6px 0">'+esc(d.city)+'</h2><p class="muted">'+esc(d.theme)+'</p></div>'
    +nowBlock
    +'<div class="grid cols2"><div class="card"><h3>今日行程</h3><ul class="p0-slots">'+slotHtml+'</ul></div>'
    +'<div class="card"><h3>交通與住宿</h3><p>交通方式：'+esc(d.transport)+'</p><p>今日住宿：'+hotelLine+'</p></div></div>'
    +'<div class="grid cols2"><div class="card"><h3>景點導航</h3><div class="row">'+placeLinks+'</div></div>'
    +'<div class="card"><h3>今日票券</h3><ul>'+ticketHtml+'</ul></div></div>'
    +'<div class="grid cols2"><div class="card"><h3>導遊與司機</h3><ul>'+tourHtml+'</ul></div>'
    +'<div class="card"><h3>今日注意事項</h3><ul>'+noteHtml+'</ul></div></div>'
    +'<div class="card"><h3>今日學習與流日</h3><div class="row">'+hallHtml+'</div>'
    +'<p class="muted">照片：本版尚未放入已核實授權的照片，此處暫不顯示圖片。</p>'
    +(fdIdx>=0?'<button data-p0-flow="'+fdIdx+'">查看今日流日能量（均大・姿大）</button>':'')+'</div>'
    +'<div class="card"><h3>行程延誤與調整</h3>'+delay+'</div>'
    +'</section>';
}
function renderHome(){ return v52Home() + '<div id="p0Quick">'+p0QuickPage(v52Date())+'</div>' + renderHomeBase(); }

/* 行程狀態、景點優先級、預訂狀態分開儲存；預訂金額不會自動進入花費紀錄 */
function p0BookTotals(){
  const live=(STATE.bookings||[]).filter(b=>b.status!=="已取消");
  const sum=arr=>arr.reduce((s,b)=>s+(Number(b.amount)||0),0);
  return {paid:sum(live.filter(b=>b.pay==="已付款")), unpaid:sum(live.filter(b=>b.pay!=="已付款"))};
}
function subBooking(){
  const tot=p0BookTotals();
  const used=new Set(); DATA.itinerary.forEach(d=>(d.places||[]).forEach(p=>used.add(p)));
  const atRows=Object.keys(DATA.attractions).map(k=>{
    const a=DATA.attractions[k];
    const ts=STATE.tripStatus[k]||(used.has(k)?"已排定":"候選");
    const pr=STATE.priority[k]||"";
    return '<tr><td>'+esc(a.zh)+'</td><td><select data-trip-key="'+k+'" aria-label="'+esc(a.zh)+' 行程狀態">'+P0_TRIP_STATUS.map(x=>'<option'+(x===ts?' selected':'')+'>'+x+'</option>').join("")+'</select></td>'
      +'<td><select data-prio-key="'+k+'" aria-label="'+esc(a.zh)+' 優先級"><option value="">未設定</option>'+P0_PRIORITY.map(x=>'<option'+(x===pr?' selected':'')+'>'+x+'</option>').join("")+'</select></td></tr>';
  }).join("");
  const bkRows=STATE.bookings.map(b=>'<tr><td>'+esc(b.cat)+'</td><td>'+esc(b.title)+'<div class="muted">'+esc(b.date||"")+(b.bookNo?'｜編號 '+esc(b.bookNo):'')+(b.cancelBy?'｜取消期限 '+esc(b.cancelBy):'')+'</div></td>'
    +'<td>NT$ '+(Number(b.amount)||0)+'</td>'
    +'<td><select data-book-field="pay" data-book-id="'+esc(b.id)+'" aria-label="付款狀態">'+P0_PAY.map(x=>'<option'+(x===b.pay?' selected':'')+'>'+x+'</option>').join("")+'</select></td>'
    +'<td><select data-book-field="status" data-book-id="'+esc(b.id)+'" aria-label="預訂狀態">'+P0_BOOK_STATUS.map(x=>'<option'+(x===b.status?' selected':'')+'>'+x+'</option>').join("")+'</select></td>'
    +'<td><button data-book-del="'+esc(b.id)+'">刪除</button></td></tr>').join("")||'<tr><td colspan="6" class="muted">尚無預訂項目</td></tr>';
  const sel=(id,arr)=>'<select id="'+id+'">'+arr.map(x=>'<option>'+x+'</option>').join("")+'</select>';
  return backBar()+'<h2>預訂中心與行程狀態</h2>'+flightCardsHtml()
    +'<div class="card"><h3>預訂金額</h3><p>已付款（計入）：NT$ '+tot.paid+'</p><p class="muted">未付款金額 NT$ '+tot.unpaid+' 不計入實際花費，也不會自動加入花費紀錄。</p></div>'
    +'<div class="card"><h3>預訂項目</h3><div style="overflow-x:auto"><table class="p0-tbl"><tr><th>類別</th><th>項目</th><th>金額</th><th>付款</th><th>預訂狀態</th><th></th></tr>'+bkRows+'</table></div>'
    +'<h3 style="margin-top:14px">新增預訂</h3><div class="grid cols2">'
    +'<label>類別'+sel("bkCat",P0_BOOK_CATS)+'</label>'
    +'<label>名稱<input id="bkTitle" type="text" placeholder="例如：Dev Mahal 兩晚"></label>'
    +'<label>日期<input id="bkDate" type="text" placeholder="例如：2027-02-25"></label>'
    +'<label>金額（新台幣）<input id="bkAmount" type="number" min="0" step="1"></label>'
    +'<label>付款狀態'+sel("bkPay",P0_PAY)+'</label>'
    +'<label>預訂狀態'+sel("bkStatus",P0_BOOK_STATUS)+'</label>'
    +'<label>預訂編號<input id="bkNo" type="text"></label>'
    +'<label>聯絡人<input id="bkContact" type="text"></label>'
    +'<label>取消期限<input id="bkCancel" type="text"></label>'
    +'<label>官方網站<input id="bkWeb" type="text"></label>'
    +'<label>附件說明（檔名或存放位置）<input id="bkAttach" type="text"></label>'
    +'<label>個人備註<input id="bkNote" type="text"></label>'
    +'</div><div class="row" style="margin-top:10px"><button class="primary" data-book-add="1">新增預訂</button></div>'
    +'<p class="muted">本版不會上傳檔案，附件只記錄檔名或存放位置。</p></div>'
    +'<div class="card"><h3>景點行程狀態與優先級</h3><p class="muted">行程狀態、優先級與預訂狀態各自獨立，互不影響。果阿候選地點預設為「候選」。</p>'
    +'<div style="overflow-x:auto"><table class="p0-tbl"><tr><th>景點</th><th>行程狀態</th><th>優先級</th></tr>'+atRows+'</table></div></div>';
}

function subSos(){
  const cards=P0_SOS.map((x,i)=>'<div class="card"><div class="sos-en">'+esc(x.en)+'</div><div class="muted sos-zh">'+esc(x.zh)+'</div>'
    +'<div class="row"><button data-sos-copy="'+i+'">一鍵複製英文</button> <button data-sos-full="'+i+'">全螢幕大字</button></div></div>').join("");
  return backBar()+'<h2>英文 SOS 與離線求助</h2>'
    +'<div class="card"><strong>緊急電話</strong><p>112 為印度統一緊急電話，出發前請於官方來源再次核對。</p>'
    +'<p class="muted">台北經濟文化代表處（新德里）的地址與電話未填入本 App，請於外交部官方資訊核對後自行記錄。</p></div>'
    +cards+'<p class="muted">本頁內容已內建於 App，斷網時仍可閱讀。</p>';
}
function p0Overlay(i){
  const x=P0_SOS[i];
  let o=document.getElementById("sosFull");
  if(!o){ o=document.createElement("div"); o.id="sosFull"; document.body.appendChild(o); }
  o.setAttribute("style","position:fixed;inset:0;z-index:100;background:#FFF8EF;color:#262626;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:24px;text-align:center");
  o.innerHTML='<div style="font-size:clamp(28px,9vw,64px);font-weight:800;line-height:1.25">'+esc(x.en)+'</div><div style="font-size:clamp(18px,5vw,30px);margin-top:20px">'+esc(x.zh)+'</div><button data-sos-close="1" style="margin-top:28px;font-size:18px">關閉</button>';
}

function p0Click(t){
  if(t.dataset.p0Today!==undefined){ viewDate=null; p0Pending=null; rerenderCurrent(); return; }
  if(t.dataset.p0Delay!==undefined){
    const d=DATA.itinerary.find(x=>x.date===(viewDate||todayIndia()));
    if(!d){ toast("此日沒有已排定行程，無法延後"); return; }
    let minutes=Number(t.dataset.p0Delay);
    if(t.dataset.p0Delay==="custom"){ minutes=Number((document.getElementById("p0Custom")||{}).value); }
    if(!Number.isFinite(minutes) || minutes===0){ toast("請輸入非零的分鐘數"); return; }
    const now=p0Now(); const isToday=(viewDate||now.date)===now.date;
    const locks={}; d.slots.forEach((s,i)=>{ if(P0_LOCK_RE.test(s[1])||P0_LOCK_RE.test(s[0])) locks[i]=true; });
    p0Pending={dayId:d.id, minutes:Math.round(minutes), locks, nowMin:isToday?now.min:null};
    rerenderCurrent(); return;
  }
  if(t.dataset.p0Cancel!==undefined){ p0Pending=null; rerenderCurrent(); return; }
  if(t.dataset.p0Apply!==undefined){
    if(!p0Pending) return;
    const d=DATA.itinerary.find(x=>x.id===p0Pending.dayId);
    const pv=p0Rows(d,p0Pending.minutes,p0Pending.locks,p0Pending.nowMin);
    const changes={}; pv.rows.forEach(r=>{ if(r.shifted) changes[slotKey(d,r.i)]=[r.newFrom,r.newTo]; });
    const locksU={}; Object.keys(p0Pending.locks||{}).forEach(i=>{ if(p0Pending.locks[i]) locksU[slotKey(d,+i)]=true; });
    if(!Object.keys(changes).length){ toast("沒有可調整的時段（全部已固定或已開始）"); return; }
    STATE.shifts[d.id]={minutes:p0Pending.minutes, locks:locksU, changes, keyed:"uid", appliedAt:new Date().toISOString()};
    p0Pending=null;
    if(saveState("已套用行程調整")) rerenderCurrent();
    return;
  }
  if(t.dataset.p0Clear!==undefined){
    const d=DATA.itinerary.find(x=>x.date===(viewDate||todayIndia()));
    if(!d) return;
    twoStepConfirm(t,"p0clear"+d.id,()=>{ delete STATE.shifts[d.id]; saveState("已取消調整"); rerenderCurrent(); });
    return;
  }
  if(t.dataset.p0Flow!==undefined){ flowDayIdx=Number(t.dataset.p0Flow)||0; setTab("sub",{sub:"flow"}); return; }
  if(t.dataset.bookAdd!==undefined){
    const g=id=>((document.getElementById(id)||{}).value||"").trim();
    const title=g("bkTitle");
    if(!title){ toast("請填寫預訂名稱"); return; }
    const amount=Number(g("bkAmount"))||0;
    STATE.bookings.push({id:"b"+Date.now().toString(36)+Math.random().toString(36).slice(2,6), cat:g("bkCat"), title, date:g("bkDate"), amount,
      pay:g("bkPay")||"未付款", status:g("bkStatus")||"未詢價", bookNo:g("bkNo"), contact:g("bkContact"), cancelBy:g("bkCancel"), website:g("bkWeb"), attach:g("bkAttach"), note:g("bkNote")});
    if(saveState("已新增預訂")) rerenderCurrent();
    return;
  }
  if(t.dataset.bookDel!==undefined){
    twoStepConfirm(t,"bk"+t.dataset.bookDel,()=>{ STATE.bookings=STATE.bookings.filter(b=>b.id!==t.dataset.bookDel); saveState("已刪除預訂"); rerenderCurrent(); });
    return;
  }
  if(t.dataset.sosCopy!==undefined){ copyText(P0_SOS[Number(t.dataset.sosCopy)].en); return; }
  if(t.dataset.sosFull!==undefined){ p0Overlay(Number(t.dataset.sosFull)); return; }
  if(t.dataset.sosClose!==undefined){ const o=document.getElementById("sosFull"); if(o) o.remove(); return; }
}
document.addEventListener("click", function(ev){
  const t=ev.target.closest ? ev.target.closest("[data-p0-today],[data-p0-delay],[data-p0-apply],[data-p0-cancel],[data-p0-clear],[data-p0-flow],[data-book-add],[data-book-del],[data-sos-copy],[data-sos-full],[data-sos-close]") : null;
  if(!t) return;
  safe(()=>p0Click(t), "操作");
});
document.addEventListener("change", function(ev){
  const el=ev.target; if(!el || !el.dataset) return;
  safe(()=>{
    if(el.id==="p0Date"){ viewDate=el.value; p0Pending=null; rerenderCurrent(); return; }
    if(el.dataset.p0Lock!==undefined){ if(p0Pending){ p0Pending.locks[el.dataset.p0Lock]=el.checked; rerenderCurrent(); } return; }
    if(el.dataset.tripKey!==undefined){ STATE.tripStatus[el.dataset.tripKey]=el.value; saveState("已更新行程狀態"); return; }
    if(el.dataset.prioKey!==undefined){ if(el.value) STATE.priority[el.dataset.prioKey]=el.value; else delete STATE.priority[el.dataset.prioKey]; saveState("已更新優先級"); return; }
    if(el.dataset.bookField!==undefined){ const b=STATE.bookings.find(x=>x.id===el.dataset.bookId); if(b){ b[el.dataset.bookField]=el.value; saveState("已更新預訂"); rerenderCurrent(); } return; }
  },"更新");
});

