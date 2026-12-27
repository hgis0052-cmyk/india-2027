/* ===== V8.1 第二批｜預訂資料：一頁看清楚哪些已確認、哪些還沒
   第一層：一行總覽。第二層：航班、住宿、包車導遊與門票、你新增的預訂，各一列一項。第三層：點開才是完整卡片與編輯欄位。
   狀態只顯示真實資料：已購買的航班維持已購買；沒有確認的住宿、接送、門票與服務，一律顯示待確認。 */
document.head.insertAdjacentHTML("beforeend",'<style>'
 +'.v81b-sum{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}.v81b-sum span{font-size:13px;padding:4px 10px;border-radius:12px;background:#fff;border:1px solid #EFE4D2}.v81b-sum b{color:#165B45}'
 +'.v81b-sec{padding:4px 14px 8px}.v81b-sec>h3{margin:10px 0 2px;display:flex;align-items:center;gap:8px}.v81b-sec>h3 small{font-weight:400;font-size:12px;color:#6B5F52;margin-left:auto}'
 +'.v81b-it{border-top:1px solid #EFE4D2}.v81b-it:first-of-type{border-top:0}.v81b-it>summary,.v81b-row{display:flex;align-items:center;gap:10px;min-height:56px;padding:6px 0;cursor:pointer;list-style:none}.v81b-it>summary::-webkit-details-marker{display:none}'
 +'.v81b-it>summary .tx,.v81b-row .tx{flex:1;min-width:0}.v81b-nm{font-size:15px;font-weight:600;line-height:1.4}.v81b-sub{font-size:12.5px;color:#6B5F52;line-height:1.4;margin-top:1px}'
 +'.v81b-st{flex:none;font-size:12px;font-weight:600;padding:2px 9px;border-radius:10px;white-space:nowrap}.v81b-st.ok{background:#E8F0EC;color:#165B45}.v81b-st.wait{background:#FDEBD3;color:#8A3A0B}.v81b-st.no{background:#F3EEE6;color:#6B5F52}'
 +'.v81b-it>summary::after{content:"›";flex:none;color:#B8AA96;font-size:20px;transition:transform .15s}.v81b-it[open]>summary::after{transform:rotate(90deg)}'
 +'.v81b-body{padding:0 0 12px}.v81b-body .eticket{margin:4px 0}.v81b-body label{display:block;margin:6px 0}.v81b-ck{display:flex;align-items:center;gap:8px;min-height:44px}'
 +'.v81b-add>summary{min-height:48px;display:flex;align-items:center;font-weight:600;color:#165B45;cursor:pointer}'
 +'body.dark .v81b-sum span{background:var(--card);border-color:var(--line)}body.dark .v81b-it{border-color:var(--line)}body.dark .v81b-sub,body.dark .v81b-sec>h3 small{color:#BFB2A0}'
 +'</style>');

function v81bSt(s){ s=String(s||"待確認"); const ok=/^(已購買|已預訂|已付款|已使用|已確認)/.test(s), no=/^(已取消|不適用)/.test(s); return '<span class="v81b-st '+(ok?'ok':(no?'no':'wait'))+'">'+esc(s)+'</span>'; }
function v81bMd(d){ return /^\d{4}-\d\d-\d\d$/.test(String(d||""))?(+d.slice(5,7))+"/"+(+d.slice(8,10)):String(d||""); }
const v81bBase=subBooking;
subBooking=function(){ return safe(()=>{
  const F=(typeof FLIGHTS_V72!=="undefined")?FLIGHTS_V72:[]; const H=DATA.hotels||[]; const HS=STATE.hotelStatus||{}; const hOk=H.filter(h=>HS[h.id]&&HS[h.id].confirmed).length;
  const S=[].concat((DATA.tours||[]).map(t=>({kind:"導遊・包車",name:t.need,date:t.date,city:t.city,status:t.status,note:t.note||""})),(DATA.tickets||[]).map(t=>({kind:"門票",name:t.name,date:t.date,city:t.city,status:t.status,note:t.note||""})));
  const B=STATE.bookings||[]; const bWait=B.filter(b=>!["已預訂","已付款","已使用","已取消"].includes(b.status)).length; const tot=p0BookTotals();
  /* 原頁面：取用航班卡、新增表單與景點狀態表，功能與欄位 ID 不變 */
  const t=document.createElement("template"); t.innerHTML=v81bBase(); const R=t.content;
  const cards=[...R.children].filter(x=>x.classList&&x.classList.contains("card"));
  const bkCard=cards.find(x=>/預訂項目/.test((x.querySelector("h3")||{}).textContent||""));
  const atCard=cards.find(x=>/景點行程狀態/.test((x.querySelector("h3")||{}).textContent||""));
  let addForm=""; if(bkCard){ const hs=[...bkCard.querySelectorAll("h3")]; const h=hs.find(x=>/新增預訂/.test(x.textContent)); if(h){ const parts=[]; let n=h.nextSibling; while(n){ parts.push(n.nodeType===1?n.outerHTML:(n.textContent||"")); n=n.nextSibling; } addForm=parts.join(""); } }
  const note=(R.querySelector(".tk-note")||{}).outerHTML||"";
  const fRow=f=>'<details class="v81b-it"><summary><span class="tx"><span class="v81b-nm">'+esc(f.no)+'　'+esc(f.dep.code)+' → '+esc(f.arr.code)+'</span><span class="v81b-sub" style="display:block">'+esc(String(f.dateLabel).split("·")[0].trim())+'・'+esc(f.dep.time)+' 起飛・'+esc(f.airline)+'</span></span>'+v81bSt("已購買")+'</summary><div class="v81b-body">'+flightTicketHtml(f)+'</div></details>';
  const hRow=h=>{ const s=HS[h.id]||{}; return '<details class="v81b-it"><summary><span class="tx"><span class="v81b-nm">'+esc(h.city)+'・'+v81bMd(h.in)+'–'+v81bMd(h.out)+'（'+esc(h.nights)+' 晚）</span><span class="v81b-sub" style="display:block">'+esc(h.zh)+'</span></span>'+v81bSt(s.confirmed?"已確認":"待確認")+'</summary><div class="v81b-body">'
     +(h.en?'<p class="muted" style="font-size:13px;margin:0">'+esc(h.en)+'</p>':'')+(h.note?'<p style="font-size:14px;line-height:1.7;margin:6px 0">'+esc(h.note)+'</p>':'')
     +'<label class="v81b-ck"><input type="checkbox" class="check" data-hotel-confirm="'+esc(h.id)+'"'+(s.confirmed?' checked':'')+'> 訂房已確認（勾選後，行前準備的對應待辦也會一起完成）</label>'
     +'<button class="ghost" data-go="sub" data-sub="hotels">住宿詳細資料與確認信</button></div></details>'; };
  const sRow=x=>'<div class="v81b-row" style="cursor:default"><span class="tx"><span class="v81b-nm" style="font-weight:500">'+esc(x.name)+'</span><span class="v81b-sub" style="display:block">'+esc(x.kind)+'・'+esc(x.city||"")+(x.date?'・'+esc(x.date):'')+(x.note?'・'+esc(x.note):'')+'</span></span>'+v81bSt(x.status)+'</div>';
  const bRow=b=>'<details class="v81b-it"><summary><span class="tx"><span class="v81b-nm">'+esc(b.title||b.cat)+'</span><span class="v81b-sub" style="display:block">'+esc(b.cat)+(b.date?'・'+esc(b.date):'')+'・NT$ '+(Number(b.amount)||0).toLocaleString()+'・'+esc(b.pay||"")+'</span></span>'+v81bSt(b.status)+'</summary><div class="v81b-body">'
     +(b.bookNo||b.cancelBy||b.contact||b.web||b.attach?'<p class="muted" style="font-size:13px;line-height:1.7">'+[b.bookNo?'預訂編號 '+esc(b.bookNo):'',b.cancelBy?'取消期限 '+esc(b.cancelBy):'',b.contact?'聯絡人 '+esc(b.contact):'',b.web?'網站 '+esc(b.web):'',b.attach?'附件 '+esc(b.attach):''].filter(Boolean).join("｜")+'</p>':'')
     +'<div class="grid cols2"><label>付款狀態<select data-book-field="pay" data-book-id="'+esc(b.id)+'">'+P0_PAY.map(x=>'<option'+(x===b.pay?' selected':'')+'>'+x+'</option>').join("")+'</select></label>'
     +'<label>預訂狀態<select data-book-field="status" data-book-id="'+esc(b.id)+'">'+P0_BOOK_STATUS.map(x=>'<option'+(x===b.status?' selected':'')+'>'+x+'</option>').join("")+'</select></label></div>'
     +'<div class="row"><button data-book-del="'+esc(b.id)+'">刪除這筆預訂</button></div></div></details>';
  return backBar()+'<h2>預訂資料</h2>'
   +'<div class="v81b-sum" aria-label="預訂總覽"><span>航班 <b>'+F.length+' 段已購買</b></span><span>住宿 <b>'+hOk+' / '+H.length+'</b> 已確認</span><span>包車・導遊・門票 '+S.length+' 項</span><span>你新增的預訂 '+B.length+' 項'+(bWait?'（'+bWait+' 項未完成）':'')+'</span></div>'
   +'<section class="card v81b-sec"><h3>航班<small>已購買・固定行程，延誤調整不會改動</small></h3>'+F.map(fRow).join("")+'</section>'
   +(note?'<details class="card v81x-fold"><summary>自行安排的交通與待確認事項</summary>'+note+'</details>':'')
   +'<section class="card v81b-sec"><h3>住宿<small>勾選「訂房已確認」才算確認</small></h3>'+H.map(hRow).join("")+'</section>'
   +'<section class="card v81b-sec"><h3>包車・導遊・門票<small>目前的真實狀態</small></h3>'+(S.length?S.map(sRow).join(""):'<p class="muted">沒有資料。</p>')+'<div class="row"><button class="ghost" data-go="sub" data-sub="contacts">司機導遊聯絡簿</button><button class="ghost" data-go="sub" data-sub="tickets">門票詳情</button></div></section>'
   +'<section class="card v81b-sec"><h3>你新增的預訂<small>已付款 NT$ '+tot.paid+'・未付款 NT$ '+tot.unpaid+'</small></h3>'+(B.length?B.map(bRow).join(""):'<p class="muted" style="margin:8px 0">還沒有新增任何預訂。</p>')
   +'<p class="muted" style="font-size:12px;margin:6px 0">未付款金額不計入實際花費，也不會自動加入花費紀錄。預訂狀態改成「已預訂、已付款、已使用」時，行前準備中對應的待辦會一起完成。</p>'
   +(addForm?'<details class="v81b-add"><summary>＋ 新增預訂</summary>'+addForm+'</details>':'')+'</section>'
   +(atCard?'<details class="card v81x-fold"><summary>景點行程狀態與優先級（'+Object.keys(DATA.attractions).length+'）</summary>'+atCard.outerHTML+'</details>':''); },"預訂資料"); };
(function(){ const x=SUBS.find(s=>s[0]==="booking"); if(x) x[1]="預訂資料"; })();
