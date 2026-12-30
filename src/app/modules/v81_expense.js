/* ===== V8.1 第二批｜10 秒快速記帳
   預設只填：金額與幣別、分類、付款人、名稱。日期、城市、時間自動帶入（可改）。
   匯率、分攤、信用卡結算、付款方式、收據、備註收在「更多欄位」。
   沒有設定分攤方式的紀錄，不自動判定雙人結算金額。原有記帳、退款、分帳功能全部保留；不新增預算。 */
document.head.insertAdjacentHTML("beforeend",'<style>'
 +'.v81e{padding:14px}.v81e-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}.v81e-h h3{margin:0}.v81e-ctx{font-size:13px;color:#6B5F52}'
 +'.v81e-seg{display:flex;border:1px solid #EFE4D2;border-radius:12px;overflow:hidden;margin:10px 0 0;background:#FFF8EF}.v81e-seg label{flex:1 1 0;position:relative;margin:0;min-width:0}.v81e-seg label+label{border-left:1px solid #EFE4D2}'
 +'.v81e-seg input,.v81e-chip input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}.v81e-seg span{display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 4px;font-size:14px;color:#3a3a3a;text-align:center;line-height:1.2}'
 +'.v81e-seg input:checked+span{background:#165B45;color:#fff;font-weight:600}.v81e-seg input:focus-visible+span,.v81e-chip input:focus-visible+span{outline:3px solid #E7AB45;outline-offset:-3px}'
 +'.v81e-amt{display:flex;gap:8px;align-items:stretch;margin:12px 0 0}.v81e-amt input{flex:1;min-width:0;font-size:28px;font-weight:700;min-height:56px;padding:4px 12px;border-radius:14px;font-variant-numeric:tabular-nums}.v81e-amt .v81e-seg{margin:0;flex:none;width:150px}'
 +'.v81e-lb{display:block;font-size:13px;color:#6B5F52;margin:12px 0 4px}.v81e input[name="name"]{min-height:48px;font-size:16px;border-radius:12px}'
 +'.v81e-chips{display:flex;flex-wrap:wrap;gap:6px}.v81e-chip{position:relative;margin:0}.v81e-chip span{display:inline-flex;align-items:center;min-height:40px;padding:4px 12px;border-radius:20px;border:1px solid #EFE4D2;background:#fff;font-size:14px;color:#3a3a3a}.v81e-chip input:checked+span{background:#B54708;border-color:#B54708;color:#fff;font-weight:600}'
 +'.v81e-morecat{margin-top:6px}.v81e-morecat>summary{min-height:36px;display:inline-flex;align-items:center;font-size:13px;color:#165B45;cursor:pointer}.v81e-morecat .v81e-chips{margin-top:6px}'
 +'.v81e-go{width:100%;min-height:52px;font-size:17px;border-radius:14px;margin-top:12px}.v81e-adv{margin-top:12px;border-top:1px solid #EFE4D2;padding-top:4px}.v81e-adv>summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:#165B45;font-weight:600;font-size:14px}'
 +'.v81e-kindnote{font-size:13px;color:#8A3A0B;margin:6px 0 0}'
 +'.v81e-own{border-top:1px dashed #EFE4D2;margin-top:10px;padding-top:8px}.v81e-own .it{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:6px 0}.v81e-own .it .nm{flex:1 1 140px;font-size:14px}.v81e-own button{min-height:40px;padding:4px 12px;border-radius:20px;font-size:13px}'
 +'@media(max-width:360px){.v81e-amt{flex-wrap:wrap}.v81e-amt .v81e-seg{width:100%}}'
 +'body.dark .v81e-seg{background:#22352f;border-color:var(--line)}body.dark .v81e-seg label+label{border-color:var(--line)}body.dark .v81e-seg span,body.dark .v81e-chip span{color:var(--text)}body.dark .v81e-chip span{background:var(--card);border-color:var(--line)}body.dark .v81e-ctx,body.dark .v81e-lb{color:#BFB2A0}body.dark .v81e-kindnote{color:#F3C98B}'
 +'</style>');

const V81E_MAINCAT=["餐飲","交通","門票","購物","小費","宗教供養","住宿","導遊"];
v80ExpForm=function(){
  const e=v80ExpEdit?(STATE.expenses||[]).find(x=>x.id===v80ExpEdit):null; const rf=v80ExpRefund?(STATE.expenses||[]).find(x=>x.id===v80ExpRefund):null;
  const date=e?e.date:v80ExpDate(); const o=v80DayOf(date); const autoCity=(o.d?o.d.city.split(/[→]/).pop().trim():(o.fd&&o.fd.goa_candidate?"果阿":"")); const city=e?e.city:(rf?rf.city:autoCity);
  const kind=e?e.kind:(rf?"refund":"spend"); const cur=e?e.cur:(rf?rf.cur:"INR"); const rate=e?e.rate:(cur==="TWD"?1:(STATE.rates[cur]||""));
  const cat=e?v80Cat(e):(rf?v80Cat(rf):"餐飲"); const payer=e?e.payer:(rf?rf.payer:"共同資金");
  /* V10.6 新紀錄預設「兩人平分」，選項就在「誰付的錢」下面，看得到、一按就能改 */
  const owner=e?(e.owner||"pending"):(rf?(rf.owner||"pending"):"shared");
  const now=p0Now(); const time=e?e.time:now.hm;
  const seg=(name,opts,v,lab)=>'<div class="v81e-seg" role="radiogroup" aria-label="'+lab+'">'+opts.map(([k,l,al])=>'<label><input type="radio" name="'+name+'" value="'+esc(k)+'"'+(String(v)===String(k)?' checked':'')+(al?' aria-label="'+esc(al)+'"':'')+'><span>'+esc(l)+'</span></label>').join("")+'</div>';
  const chip=(k)=>'<label class="v81e-chip"><input type="radio" name="cat" value="'+esc(k)+'"'+(cat===k?' checked':'')+'><span>'+esc(k)+'</span></label>';
  const rest=V80_CATS.filter(c=>!V81E_MAINCAT.includes(c)).concat(V80_CATS.includes(cat)?[]:[cat]);
  const payers=V80_PAYERS.concat(!V80_PAYERS.includes(payer)?[payer]:[]);
  const sel=(n,opts,v)=>'<select name="'+n+'">'+opts.map(op=>{ const [k,l]=Array.isArray(op)?op:[op,op]; return '<option value="'+esc(k)+'"'+(String(v)===String(k)?' selected':'')+'>'+esc(l)+'</option>'; }).join("")+'</select>';
  const ctx=(e?'':'自動帶入：')+esc(date.slice(5).replace("-","/"))+(city?'・'+esc(city):'')+(time?'・'+esc(time):'');
  const kn={atm:"ATM 提款不算花費，只記錄領了多少現金。",exchange:"換匯不算花費，只記錄換了多少錢。",refund:"退款會從原本的花費中扣回。"}[kind]||"";
  return '<div class="card v81e" id="v80ExpCard"><div class="v81e-h"><h3>'+(e?'編輯這筆紀錄':(rf?'退款：'+esc(rf.name):'快速記帳'))+'</h3><span class="v81e-ctx">'+ctx+'</span></div>'
   +'<form id="v80ExpForm" novalidate><input type="hidden" name="id" value="'+esc(e?e.id:"")+'"><input type="hidden" name="refundOf" value="'+esc(rf?rf.id:(e&&e.refundOf)||"")+'">'
   +seg("kind",[["spend","支出","支出"],["refund","退款","退款"],["atm","提款","ATM 提款"],["exchange","換匯","換匯"]],kind,"類型")
   +'<p class="v81e-kindnote" id="v81eKindNote"'+(kn?'':' hidden')+'>'+esc(kn)+'</p>'
   +'<div class="v81e-amt"><input name="amount" type="number" inputmode="decimal" min="0" step="0.01" value="'+esc(e?e.amount:"")+'" placeholder="0" aria-label="金額" required>'+seg("cur",DATA.currencies.map(c=>[c,c,{TWD:"新台幣",INR:"印度盧比",USD:"美元"}[c]||c]),cur,"幣別")+'</div>'
   +'<p class="muted" id="v80ExpCalc" style="margin:6px 0 0;font-size:13px">'+esc(v80CalcText(e?e.amount:0,cur,rate))+'</p>'
   +'<label class="v81e-lb" for="v81eName">名稱</label><input id="v81eName" name="name" maxlength="80" value="'+esc(e?e.name:(rf?"退款："+rf.name:""))+'" placeholder="買了什麼？例如：午餐、嘟嘟車、Amber Fort 門票" autocomplete="off">'
   +'<span class="v81e-lb">分類</span><div class="v81e-chips" role="radiogroup" aria-label="分類">'+V81E_MAINCAT.map(chip).join("")+'</div>'
   +'<details class="v81e-morecat"'+(rest.includes(cat)?' open':'')+'><summary>更多分類（機票、火車、簽證、保險…）</summary><div class="v81e-chips" role="radiogroup" aria-label="更多分類">'+rest.map(chip).join("")+'</div></details>'
   +'<span class="v81e-lb">誰付的錢</span>'+seg("payer",payers.map(p=>[p,p]),payer,"誰付的錢")
   +'<div id="v106Own"'+(kind==="atm"||kind==="exchange"?' hidden':'')+'><span class="v81e-lb">這筆算誰的</span>'+seg("owner",[["shared","兩人平分"],["jun","均大的"],["zi","姿大的"]],owner,"這筆算誰的")
   +'<p class="v106-who" id="v106Who" aria-live="polite">'+esc(v106WhoText(e?Math.abs(v80Val(e)):0,payer,owner,e?e.ratioJun:50))+'</p></div>'
   +'<button class="primary v81e-go" type="submit">'+(e?'儲存修改':'記一筆')+'</button>'+(e||rf?'<button type="button" class="v81e-go" data-v80exp="cancel|1" style="margin-top:8px">取消</button>':'')
   +'<p class="muted" id="v80ExpHint" aria-live="polite"></p>'
   +'<details class="v81e-adv"'+(e||rf?' open':'')+'><summary>更多欄位：日期時間、城市、其他分帳比例、匯率、信用卡結算、收據、備註</summary>'
   +'<div class="v106-cus"><label><input type="radio" name="owner" value="custom"'+(owner==="custom"?' checked':'')+'> 不是平分，用其他比例</label><span>均大出 <input name="ratioJun" type="number" inputmode="numeric" min="0" max="100" step="1" value="'+esc(e&&e.owner==="custom"?e.ratioJun:50)+'" aria-label="均大出幾 %"> %，其餘姿大出</span></div>'
   +'<div class="grid cols3"><div><label>日期</label><input type="date" name="date" value="'+esc(date)+'"></div><div><label>時間（印度）</label><input type="time" name="time" value="'+esc(time)+'"></div><div><label>城市</label><input name="city" value="'+esc(city)+'"></div></div>'
   +'<div class="grid cols3"><div><label>交易匯率（1 單位＝新台幣）</label><input name="rate" type="number" step="0.0001" min="0" value="'+esc(rate)+'"></div><div><label>信用卡實際結算（新台幣，選填）</label><input name="cardTwd" type="number" step="1" min="0" value="'+esc(e?e.cardTwd:"")+'" placeholder="帳單出來後填"></div><div><label>付款方式</label>'+sel("method",V80_METHODS.concat(e&&e.method&&!V80_METHODS.includes(e.method)?[e.method]:[]),e?e.method:"現金")+'</div></div>'
   +'<div><label>收據照片或 PDF（選填，存在這台裝置）</label><input name="receiptFile" type="file" accept="image/*,application/pdf"></div>'
   +'<label class="j-field"><span>備註</span><input name="note" maxlength="200" value="'+esc(e?e.note:"")+'"></label>'
   +'<label class="row" style="color:var(--text)"><input type="checkbox" class="check" name="paid"'+(!e||e.paid?' checked':'')+'> 已實際付款（未勾選的紀錄不計入統計）</label></details>'
   +'</form></div>'; };

/* 記帳頁：快速記帳放最上面；雙人分帳加上「一鍵設定分攤」 */
(function(){ const fP=v80ExpPage; v80ExpPage=function(){ const h=fP();
  try{ const t=document.createElement("template"); t.innerHTML=h; const R=t.content; const card=R.querySelector("#v80ExpCard"), h2=[...R.children].find(x=>x.tagName==="H2");
    if(card&&h2){ h2.after(card); }
    const st=[...R.children].filter(x=>x.classList&&x.classList.contains("card")).find(x=>{ const z=x.querySelector(":scope > h3"); return z&&z.textContent.trim()==="雙人分帳"; });
    const L=(STATE.expenses||[]).filter(x=>x&&x.paid&&(x.kind==="spend"||x.kind==="refund")&&V80_PAYERS.includes(x.payer)&&(x.owner==="pending"||!x.owner));
    if(st&&L.length){ st.insertAdjacentHTML("beforeend",'<div class="v81e-own" id="v81eOwn"><strong style="font-size:14px">還沒選「算誰的」（'+L.length+' 筆）</strong><p class="muted" style="font-size:12px;margin:2px 0 4px">按一下就選好；選好以前不算進誰要給誰。</p>'+(L.length>1?'<p><button class="'+(v106AllAsk?'danger':'primary')+'" data-v106all="1" style="width:100%">'+(v106AllAsk?'確定把這 '+L.length+' 筆都設成兩人平分（再按一次）':'全部設成兩人平分')+'</button></p>':'')
      +L.slice(0,12).map(x=>'<div class="it"><span class="nm">'+esc(x.name||"")+'<br><span class="muted" style="font-size:12px">'+esc((x.date||"").slice(5).replace("-","/"))+'・'+esc(x.payer)+' 付・'+v80Ntd(Math.abs(v80Val(x)))+'</span></span><button data-v81own="'+esc(x.id)+'|shared">兩人平分</button><button data-v81own="'+esc(x.id)+'|jun">均大的</button><button data-v81own="'+esc(x.id)+'|zi">姿大的</button></div>').join("")
      +(L.length>12?'<p class="muted" style="font-size:12px">還有 '+(L.length-12)+' 筆，請在「全部紀錄」逐筆編輯。</p>':'')+'</div>'); }
    const d=document.createElement("div"); d.appendChild(R.cloneNode(true)); return d.innerHTML; }catch(e){ return h; } }; })();

document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81own]"); if(!b) return; ev.preventDefault();
  safe(()=>{ const [id,o]=b.dataset.v81own.split("|"); const x=(STATE.expenses||[]).find(y=>y.id===id); if(!x||!["shared","jun","zi"].includes(o)) return;
    const prev={owner:x.owner,ratioJun:x.ratioJun,shared:x.shared}; x.owner=o; x.ratioJun=o==="jun"?100:(o==="zi"?0:50); x.shared=o==="shared"; x.updatedAt=new Date().toISOString();
    if(saveState("已選好")===false){ Object.assign(x,prev); }
    rerenderCurrent(); },"設定分攤"); });
document.addEventListener("change",function(ev){ const t=ev.target; if(!t||!t.form||t.form.getAttribute("id")!=="v80ExpForm"||t.name!=="kind") return; const n=document.getElementById("v81eKindNote"); if(!n) return;
  const kn={atm:"ATM 提款不算花費，只記錄領了多少現金。",exchange:"換匯不算花費，只記錄換了多少錢。",refund:"退款會從原本的花費中扣回。"}[t.value]||""; n.textContent=kn; if(kn) n.removeAttribute("hidden"); else n.setAttribute("hidden",""); });
