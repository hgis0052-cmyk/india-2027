/* =========================================================
   畫面：花費紀錄（V3：完全不含預算，只統計實際輸入的支出）
   ========================================================= */
function toTWD(amount, cur){
  amount=Number(amount)||0;
  if(cur==="TWD") return amount;
  const r = STATE.rates[cur]||0;
  return Math.round(amount*r*100)/100;
}
function spendTotals(){
  const paid=STATE.expenses.filter(x=>x.paid);
  const jun=paid.filter(x=>!x.shared && x.payer==="均大").reduce((a,x)=>a+(x.twd||0),0);
  const zi=paid.filter(x=>!x.shared && x.payer==="姿大").reduce((a,x)=>a+(x.twd||0),0);
  const joint=paid.filter(x=>x.shared).reduce((a,x)=>a+(x.twd||0),0);
  const jointPaidByJun=paid.filter(x=>x.shared && x.payer==="均大").reduce((a,x)=>a+(x.twd||0),0);
  const jointPaidByZi=paid.filter(x=>x.shared && x.payer==="姿大").reduce((a,x)=>a+(x.twd||0),0);
  const unpaid=STATE.expenses.filter(x=>!x.paid).reduce((a,x)=>a+(x.twd||0),0);
  return {jun,zi,joint,jointPaidByJun,jointPaidByZi,unpaid,grand:jun+zi+joint};
}
function renderBudget(){
  return safe(()=>{
    const t=spendTotals();
    const half=t.joint/2;
    const settle = t.jointPaidByJun - half;  // 正數：均大多付，姿大應補
    const settleText = Math.abs(settle)<1 ? "共同支出已平均分擔" : (settle>0 ? "姿大應支付給均大 NT$"+Math.round(settle).toLocaleString() : "均大應支付給姿大 NT$"+Math.round(-settle).toLocaleString());
    const byCat={}; STATE.expenses.filter(x=>x.paid).forEach(x=>{byCat[x.cat]=(byCat[x.cat]||0)+(x.twd||0)});
    const byCity={}; STATE.expenses.filter(x=>x.paid).forEach(x=>{byCity[x.city]=(byCity[x.city]||0)+(x.twd||0)});
    const catRows=Object.entries(byCat).sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<tr><td>'+esc(k)+'</td><td style="text-align:right">NT$'+Math.round(v).toLocaleString()+'</td></tr>').join("")||'<tr><td colspan="2" class="muted">尚無已付款紀錄</td></tr>';
    const cityRows=Object.entries(byCity).map(([k,v])=>'<tr><td>'+esc(k)+'</td><td style="text-align:right">NT$'+Math.round(v).toLocaleString()+'</td></tr>').join("")||'<tr><td colspan="2" class="muted">尚無已付款紀錄</td></tr>';
    const list = STATE.expenses.slice().sort((a,b)=>a.date<b.date?1:-1).map(x=>'<tr><td>'+esc(x.date)+'</td><td>'+esc(x.name)+'<br><span class="muted">'+esc(x.cat)+' · '+esc(x.city)+' · '+esc(x.payer||"")+(x.shared?' · 共同':'')+(x.paid?'':' · 未付款（不計入）')+'</span>'+(x.receipt?'<br><span class="muted">收據：'+esc(x.receipt)+'</span>':'')+'</td><td style="text-align:right">'+esc(x.cur)+' '+Number(x.amount).toLocaleString()+'<br><span class="muted">≈ NT$'+Math.round(x.twd).toLocaleString()+'</span></td><td><button class="ghost" style="min-height:32px" data-exp-edit="'+x.id+'">編輯</button> <button class="ghost" style="min-height:32px" data-exp-del="'+x.id+'">刪除</button></td></tr>').join("")||'<tr><td colspan="4" class="muted">尚無支出紀錄</td></tr>';
    const catOpts = DATA.expenseCategories.map(c=>'<option>'+esc(c)+'</option>').join("");
    const curOpts = DATA.currencies.map(c=>'<option>'+c+'</option>').join("");
    return '<div class="grid cols3">'
      +'<div class="card"><div class="muted">均大實際花費</div><strong style="font-size:22px">NT$'+Math.round(t.jun).toLocaleString()+'</strong></div>'
      +'<div class="card"><div class="muted">姿大實際花費</div><strong style="font-size:22px">NT$'+Math.round(t.zi).toLocaleString()+'</strong></div>'
      +'<div class="card"><div class="muted">共同實際花費</div><strong style="font-size:22px">NT$'+Math.round(t.joint).toLocaleString()+'</strong><div class="muted">每人分擔 NT$'+Math.round(half).toLocaleString()+'</div></div>'
      +'</div>'
      +'<div class="card"><h3>雙人分帳</h3><p>共同支出中，均大已付 NT$'+Math.round(t.jointPaidByJun).toLocaleString()+'，姿大已付 NT$'+Math.round(t.jointPaidByZi).toLocaleString()+'。</p><p><strong>'+settleText+'</strong></p>'
      +'<p class="muted">未付款的預估金額 NT$'+Math.round(t.unpaid).toLocaleString()+' 不計入以上統計，避免把尚未付款的預訂當成已花費。</p></div>'
      +'<div class="card"><h3>新增／編輯支出</h3><form id="expForm" novalidate>'
      +'<input type="hidden" name="eid" value="">'
      +'<div class="grid cols2"><div><label>日期</label><input type="date" name="date" value="'+DATA.itinerary[0].date+'" required></div>'
      +'<div><label>城市</label><input name="city" placeholder="例：齋浦爾" required></div></div>'
      +'<label>支出名稱</label><input name="name" placeholder="例：Amber Fort 門票" required>'
      +'<div class="grid cols3"><div><label>類別</label><select name="cat">'+catOpts+'</select></div>'
      +'<div><label>幣別</label><select name="cur">'+curOpts+'</select></div>'
      +'<div><label>金額</label><input type="number" name="amount" min="0" step="0.01" required></div></div>'
      +'<div class="grid cols3"><div><label>付款人</label><select name="payer"><option>均大</option><option>姿大</option></select></div>'
      +'<div><label>付款方式</label><input name="method" placeholder="現金／信用卡"></div>'
      +'<div><label>付款狀態</label><select name="paid"><option value="1">已付款</option><option value="0">未付款（預估）</option></select></div></div>'
      +'<label class="row" style="color:var(--text);margin-top:8px"><input type="checkbox" class="check" name="shared"> 共同支出（計入雙人分帳）</label>'
      +'<label>收據編號或備註</label><input name="receipt" placeholder="可填收據編號，不必上傳照片">'
      +'<label>花費筆記</label><input name="note">'
      +'<div class="row" style="margin-top:10px"><button class="primary" type="submit">儲存支出</button><button type="button" id="expReset">清除表單</button></div>'
      +'<p class="muted" id="expHint"></p></form></div>'
      +'<div class="grid cols2"><div class="card"><h3>各類別費用（已付款）</h3><table>'+catRows+'</table></div>'
      +'<div class="card"><h3>各城市費用（已付款）</h3><table>'+cityRows+'</table></div></div>'
      +'<div class="card"><h3>手動匯率換算</h3><p class="muted">此為手動輸入的匯率，並非即時匯率。</p>'
      +'<div class="grid cols2"><div><label>1 INR ＝ 新台幣</label><input type="number" id="rateINR" step="0.0001" value="'+STATE.rates.INR+'"></div>'
      +'<div><label>1 USD ＝ 新台幣</label><input type="number" id="rateUSD" step="0.01" value="'+STATE.rates.USD+'"></div></div>'
      +'<label>匯率設定日期</label><input type="date" id="rateDate" value="'+(STATE.ratesDate||"")+'"></div>'
      +'<div class="card"><h3>支出明細</h3><div style="overflow-x:auto"><table><tr><th>日期</th><th>項目</th><th style="text-align:right">金額</th><th></th></tr>'+list+'</table></div>'
      +'<div class="row" style="margin-top:10px"><button id="expCsv">匯出 CSV</button><button id="expJsonBtn">匯出 JSON（花費）</button></div></div>';
  }, "花費");
}

