/* ===== V8.3 第二批｜花費記帳：全站統一的統計口徑
   以前首頁卡片、每日行程卡、紀念冊各用自己的算法（有的把 ATM 提款、未付款也加進去，有的漏算分攤未設定的紀錄），
   和記帳頁、共用帳本的數字對不起來。現在全部改用同一個算法：
     總支出 ＝ 已付款的支出 － 已付款的退款
     未付款、ATM 提款、換匯：另外列出，不算支出
   計入金額一律優先用「信用卡實際結算」，沒有才用記帳當時的換算金額。資料本身不改動。 */
const U84_RULE="總支出＝已付款的支出－退款；未付款、ATM 提款、換匯另外列出，不算支出。";
function u84Money(pred){ const M={spend:0,spendN:0,refund:0,refundN:0,net:0,n:0,unpaid:0,unpaidN:0,refundWait:0,refundWaitN:0,atm:0,atmN:0,exch:0,exchN:0};
  (STATE.expenses||[]).forEach(x=>{ if(!x) return; if(pred&&!pred(x)) return; const v=Math.abs(v80Val(x));
    if(x.kind==="atm"){ M.atm+=v; M.atmN++; return; } if(x.kind==="exchange"){ M.exch+=v; M.exchN++; return; }
    if(!x.paid){ if(x.kind==="refund"){ M.refundWait+=v; M.refundWaitN++; } else { M.unpaid+=v; M.unpaidN++; } return; }
    if(x.kind==="refund"){ M.refund+=v; M.refundN++; } else { M.spend+=v; M.spendN++; } });
  M.net=M.spend-M.refund; M.n=M.spendN+M.refundN; return M; }

/* 首頁卡片、每日卡片、旅程結束摘要都用這個：筆數＝計入總支出的筆數，金額＝總支出 */
v80Expenses=function(date){ const M=u84Money(date?(x=>x&&x.date===date):null); return {n:M.n,twd:M.net,unpaid:M.unpaid,unpaidN:M.unpaidN,atm:M.atm,exch:M.exch}; };

/* 紀念冊與匯出用：依「消費歸屬」分成均大個人、姿大個人、共同、分攤未設定，四項加起來＝總支出 */
spendTotals=function(){ const R={jun:0,zi:0,joint:0,pending:0,jointPaidByJun:0,jointPaidByZi:0,unpaid:0,refund:0,atm:0,exchange:0,grand:0};
  (STATE.expenses||[]).forEach(x=>{ if(!x||x.kind==="atm"||x.kind==="exchange"||!x.paid) return; const v=v80Val(x);
    if(x.owner==="jun") R.jun+=v; else if(x.owner==="zi") R.zi+=v; else if(x.owner==="shared"||x.owner==="custom"){ R.joint+=v; if(x.payer==="均大") R.jointPaidByJun+=v; else if(x.payer==="姿大") R.jointPaidByZi+=v; } else R.pending+=v; });
  const M=u84Money(); R.unpaid=M.unpaid; R.refund=M.refund; R.atm=M.atm; R.exchange=M.exch; R.grand=M.net; R.rule=U84_RULE; return R; };
function u84SpendLine(){ const t=spendTotals(), f=v=>"NT$"+Math.round(v).toLocaleString();
  return '<p>總支出 '+f(t.grand)+'：均大的 '+f(t.jun)+'　姿大的 '+f(t.zi)+'　兩人平分 '+f(t.joint)+(t.pending?'　還沒選算誰的 '+f(t.pending):'')+'</p><p class="muted" style="font-size:13px">'+U84_RULE+(t.unpaid?' 未付款 '+f(t.unpaid)+'。':'')+'</p>'; }

/* ---- 記帳頁 ---- */
document.head.insertAdjacentHTML("beforeend",'<style id="u84Exp">'
 +'.u84-money{padding:14px}.u84-money h3{margin:0 0 6px}.u84-dl{display:grid;grid-template-columns:minmax(0,1fr) auto;margin:0;font-size:15px}'
 +'.u84-dl dt,.u84-dl dd{margin:0;padding:7px 0;border-top:1px solid var(--ds-line)}.u84-dl dd{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}.u84-dl small{font-weight:400;color:var(--ds-ink2);font-size:12px}'
 +'.u84-dl .tot{font-weight:800;color:#165B45;font-size:17px;border-top:2px solid #165B45}.u84-dl .hd{font-size:12px;color:var(--ds-ink2);padding-top:12px;border-top:0}.u84-dl .out{color:var(--ds-ink2);font-weight:500}'
 +'body.dark .u84-dl .tot{color:#9FD8BC;border-top-color:#9FD8BC}'
 +'.u84-money p{font-size:13px;color:var(--ds-ink2);margin:8px 0 0;line-height:1.6}.u84-who{font-size:12px;color:var(--ds-ink2);margin:-2px 0 4px}'
 +'</style>');
function u84MoneyCard(){ const M=u84Money(), f=v=>v80Ntd(v);
  const row=(l,v,n,c)=>'<dt'+(c?' class="'+c+'"':'')+'>'+l+'</dt><dd'+(c?' class="'+c+'"':'')+'>'+f(v)+' <small>'+n+' 筆</small></dd>';
  return '<section class="card u84-money" id="u84Money" aria-label="總支出怎麼算"><h3>總支出怎麼算</h3><dl class="u84-dl">'
   +row('已付款的支出',M.spend,M.spendN)+row('－ 退款',M.refund,M.refundN)+row('＝ 總支出',M.net,M.n,'tot')
   +'<dt class="hd">另外列出，不算支出</dt><dd class="hd"></dd>'+row('未付款',M.unpaid,M.unpaidN,'out')+(M.refundWaitN?row('退款待入帳',M.refundWait,M.refundWaitN,'out'):'')+row('ATM 提款',M.atm,M.atmN,'out')+row('換匯',M.exch,M.exchN,'out')
   +'</dl><p>首頁、每日行程、紀念冊與共用帳本都用這個算法。付款後在紀錄裡勾「已實際付款」，才會算進總支出；信用卡有實際結算金額時，以實際結算為準。</p></section>'; }

(function(){ const fP=v80ExpPage; v80ExpPage=function(){ let h=fP();
  try{ const t=document.createElement("template"); t.innerHTML=h; const R=t.content;
    /* 統計卡放在快速記帳與共用帳本之後 */
    const after=R.querySelector(".v80-sum4")||R.querySelector("#v82Ledger")||R.querySelector("#v80ExpCard"); const d=document.createElement("template"); d.innerHTML=u84MoneyCard();
    if(after) after.after(d.content); else R.prepend(d.content);
    const rp=[...R.children].find(x=>x.tagName==="P"&&/只記錄實際花費，不做預算/.test(x.textContent)); if(rp) rp.textContent="只記錄實際花費，不做預算。"+U84_RULE;
    /* 「誰付的錢」只是紀錄，不是登入 */
    const lb=[...R.querySelectorAll(".v81e-lb")].find(x=>x.textContent==="誰付的錢"); if(lb){ const p=document.createElement("p"); p.className="u84-who"; p.textContent="只記錄誰付的錢，不是登入，也不代表身分。"; lb.after(p); }
    /* 總支出卡片寫清楚口徑 */
    const sum=[...R.querySelectorAll(".v80-sum4 .card")].find(c=>/旅程總支出/.test(c.textContent)); if(sum){ const s=sum.querySelector("span.muted:last-child"); if(s) s.textContent=s.textContent+"・已扣退款"; }
    /* 篩選多一個「未付款」 */
    const ch=R.querySelector('.v80-chips [data-v80expf="exchange"]'); if(ch){ const b=document.createElement("button"); b.dataset.v80expf="unpaid"; b.textContent="未付款"; if(v80ExpKindF==="unpaid"){ b.className="primary"; } ch.after(b); }
    h=[...R.childNodes].map(n=>n.nodeType===1?n.outerHTML:(n.nodeType===3?esc(n.textContent):"")).join(""); }catch(e){}
  return h; }; })();
(function(){ const fL=v80ExpListHtml; v80ExpListHtml=function(){ if(v80ExpKindF!=="unpaid") return fL();
  const q=v80ExpQ.trim().toLowerCase(); const L=(STATE.expenses||[]).filter(x=>x&&!x.paid&&x.kind!=="atm"&&x.kind!=="exchange"&&(!q||[x.name,x.city,x.note,x.cat,x.payer].join(" ").toLowerCase().indexOf(q)>-1)).sort((a,b)=>(String(b.date)+String(b.time||"")).localeCompare(String(a.date)+String(a.time||"")));
  return '<p class="muted" style="font-size:13px;margin:4px 0">'+L.length+' 筆未付款（不算進總支出）</p>'+(L.map(v80ExpRow).join("")||'<p class="muted">沒有未付款的紀錄。</p>'); }; })();

/* ---- 資料安全：記帳頁也改成一行狀態列（失敗時一定看得到） ---- */
(function(){ const fS=v80SafeCard; v80SafeCard=function(where){ return where==="exp"?u83Safe("exp"):fS(where); }; })();

/* ---- 共用帳本：寫清楚統計口徑與身分 ---- */
(function(){ const fL=v82LList; v82LList=function(live,small){ return fL(live,small).replace("總支出（不含 ATM 與換匯）","總支出（已付款、已扣退款；不含未付款、ATM、換匯）"); };
  const fC=v82LCard; v82LCard=function(){ const h=fC(); const note='<p class="muted" style="font-size:12px;margin:6px 0 0">誰能看、誰能改，以開啟網址的 Claude 帳號為準；App 裡選「均大／姿大」或付款人只是記錄，不是登入，也不會改變權限。</p>';
    const i=h.lastIndexOf("</details>"); return i>-1?h.slice(0,i)+note+h.slice(i):h+note; }; })();
