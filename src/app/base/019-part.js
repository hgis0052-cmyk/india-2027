/* =========================================================
   V3 新增事件處理
   ========================================================= */
function ensureJournal(id){
  STATE.journal = STATE.journal || {};
  STATE.journal[id] = STATE.journal[id] || {jun:{},zi:{},joint:{}};
  return STATE.journal[id];
}
function readExpenseForm(f){
  const amount=Number(f.elements.namedItem("amount").value)||0;
  const cur=f.elements.namedItem("cur").value;
  return {
    id: f.elements.namedItem("eid").value || ("e"+Date.now()+Math.floor(Math.random()*1000)),
    date:f.elements.namedItem("date").value,
    city:f.elements.namedItem("city").value.trim(),
    name:f.elements.namedItem("name").value.trim(),
    cat:f.elements.namedItem("cat").value,
    cur, amount, twd: toTWD(amount,cur),
    payer:f.elements.namedItem("payer").value,
    method:(f.elements.namedItem("method").value||"").trim(),
    paid: f.elements.namedItem("paid").value==="1",
    shared: f.elements.namedItem("shared").checked,
    receipt:(f.elements.namedItem("receipt").value||"").trim(),
    note:(f.elements.namedItem("note").value||"").trim()
  };
}
function editExpense(id){
  const x=STATE.expenses.find(e=>e.id===id); if(!x) return;
  const f=$("#expForm"); if(!f) return;
  const el=(n)=>f.elements.namedItem(n);
  el("eid").value=x.id; el("date").value=x.date; el("city").value=x.city; el("name").value=x.name; el("cat").value=x.cat; el("cur").value=x.cur;
  el("amount").value=x.amount; el("payer").value=x.payer||"均大"; el("method").value=x.method||""; el("paid").value=x.paid?"1":"0";
  el("shared").checked=!!x.shared; el("receipt").value=x.receipt||""; el("note").value=x.note||"";
  $("#expHint").textContent="正在編輯此筆支出，儲存後會覆蓋原資料。";
  f.scrollIntoView({behavior:"smooth",block:"start"});
}
function csvCell(v){
  let s=String(v==null?"":v);
  if(/^[=+\-@\t\r]/.test(s)) s="'"+s;
  return '"'+s.replace(/"/g,'""')+'"';
}
function exportExpensesCsv(){
  const head="日期,城市,支出名稱,類別,幣別,金額,換算新台幣,付款人,共同支出,已付款,收據,備註";
  const rows=STATE.expenses.map(x=>[x.date,x.city,x.name,x.cat,x.cur,x.amount,Math.round(x.twd||0),x.payer,x.shared?"是":"否",x.paid?"是":"否",x.receipt,x.note].map(csvCell).join(","));
  showBox("花費 CSV（UTF-8 含 BOM；複製後存成 .csv，編碼選 UTF-8）", "﻿"+[head].concat(rows).join("\r\n"));
}
function buildShareText(){
  const lines=["均大♾️姿大 INDIA 2027｜瘋狂探險之旅（行程分享版，不含個人資料）",""];
  DATA.itinerary.forEach((d,i)=>{ lines.push("Day "+String(i+1).padStart(2,"0")+"　"+fmtDate(d.date)+"　"+d.city+"　"+d.theme);
    d.slots.forEach(s=>lines.push("  "+s[0]+"　"+s[1])); });
  return lines.join("\n");
}
document.addEventListener("click", function(ev){
  const t = ev.target.closest("button, [data-hall], [data-astro], [data-astro-sys], [data-custom-add], [data-custom-del], [data-place-add], [data-added-del], [data-goa-add], [data-quiz-show], [data-share], [data-print-page], [data-hall-close], #expJsonBtn");
  if(!t) return;
  safe(()=>{
    if(t.dataset.hall){ hallOpen=t.dataset.hall; setTab("sub",{sub:"learn"}); const c=$("#hallCard"); if(c) c.scrollIntoView({behavior:"smooth"}); return; }
    if(t.dataset.hallClose){ hallOpen=null; render("sub",{sub:"learn"}); return; }
    if(t.dataset.quizShow){ const [id,i]=t.dataset.quizShow.split("|"); const el=document.getElementById("quiz-"+id+"-"+i); if(el) el.style.display = el.style.display==="none"?"block":"none"; return; }
    if(t.dataset.astro){ astroSub=t.dataset.astro; render("sub",{sub:"astro"}); return; }
    if(t.dataset.astroSys){ astroSys=t.dataset.astroSys; render("sub",{sub:"astro"}); return; }
    if(t.dataset.customAdd){
      const id=t.dataset.customAdd; const tm=($("#cTime").value||"").trim(), tx=($("#cText").value||"").trim();
      if(!tx){ toast("請輸入時段內容"); return; }
      STATE.custom=STATE.custom||{}; STATE.custom[id]=(STATE.custom[id]||[]).concat([{t:tm||"待設定",text:tx}]);
      saveState("已加入時段"); rerenderCurrent(); return;
    }
    if(t.dataset.customDel!==undefined){
      const id=t.dataset.dayId; STATE.custom[id].splice(Number(t.dataset.customDel),1); saveState("已刪除"); rerenderCurrent(); return;
    }
    if(t.dataset.placeAdd){
      const id=t.dataset.placeAdd; const pid=($("#placePick")||{}).value;
      if(!pid){ toast("請先選擇候選景點"); return; }
      STATE.dayPlaces=STATE.dayPlaces||{}; STATE.dayPlaces[id]=(STATE.dayPlaces[id]||[]).concat([{pid,time:"",transport:""}]);
      saveState("已加入候選景點"); rerenderCurrent(); return;
    }
    if(t.dataset.addedDel){
      const [id,i]=t.dataset.addedDel.split("|"); STATE.dayPlaces[id].splice(Number(i),1); saveState("已移除"); rerenderCurrent(); return;
    }
    if(t.dataset.goaAdd){
      const gid=t.dataset.goaAdd; const sel=document.querySelector('[data-goa-day="'+gid+'"]'); const id=sel?sel.value:"d14";
      STATE.dayPlaces=STATE.dayPlaces||{}; STATE.dayPlaces[id]=(STATE.dayPlaces[id]||[]).concat([{pid:gid,time:"",transport:""}]);
      saveState("已加入候選（非已確定行程）"); return;
    }
    if(t.dataset.share!==undefined || t.dataset.share===""){ showBox("分享文字（不含個人資料）", buildShareText()); return; }
    if(t.dataset.printPage){ printPage(); return; }
    if(t.id==="expJsonBtn"){ const s=spendTotals(); showBox("花費 JSON（可複製）", JSON.stringify({app:"均大♾️姿大 INDIA 2027",expenses:STATE.expenses,totals:s},null,0)); return; }
  }, "操作");
});
document.addEventListener("input", function(ev){
  const el=ev.target;
  safe(()=>{
    if(el.dataset.jr!==undefined){
      const [id,who,field]=el.dataset.jr.split("|"); const j=ensureJournal(id); j[who]=j[who]||{}; j[who][field]=el.value; saveState(); return;
    }
    if(el.dataset.addedTime!==undefined){ const [id,i]=el.dataset.addedTime.split("|"); STATE.dayPlaces[id][i].time=el.value; saveState(); return; }
    if(el.dataset.addedTrans!==undefined){ const [id,i]=el.dataset.addedTrans.split("|"); STATE.dayPlaces[id][i].transport=el.value; saveState(); return; }
    if(el.dataset.mem==="final"){ STATE.memFinal=el.value; saveState(); return; }
  }, "儲存");
});
document.addEventListener("change", function(ev){
  const el=ev.target;
  safe(()=>{
    if(el.id==="transitDay"){ astroDayIdx=Number(el.value)||0; render("sub",{sub:"astro"}); return; }
    if(el.id==="journalDay"){ STATE.journalDay=el.value; saveState(); render("sub",{sub:"journal"}); return; }
    if(el.id==="memAstro"){ STATE.memorialAstro=el.checked; saveState(); render("sub",{sub:"memorial"}); return; }
    if(el.id==="memSpend"){ STATE.memorialSpend=el.checked; saveState(); render("sub",{sub:"memorial"}); return; }
    if(el.id==="mapDay"){ fillMapDay(); return; }
  }, "操作");
});

/* V5：流日能量手冊（22 天 × 均大／姿大 + 共同卡，種子資料來自 India_2027_daily_reflections_V5.json） */
const FLOW_META = {"title": "均大♾️姿大 INDIA 2027｜22天流日能量與旅行反思 V5", "source": "India_2027_astrology_data.json；沿用原始天文快照，未獨立重算或驗證星曆。", "method_note": "星曆取自 India_2027_astrology_data.json（熱帶黃道、印度時間 08:00 快照）；相位已逐筆核對。以下為文化學習與自我反思，不是預測。", "disclaimer": "占星與生命靈數不能預測事故、疾病、財運或必然衝突，不作為交通、健康、海況或宗教參拜安全的依據。"};
/*@@PRIVATE:FLOW_DAYS.006@@*/
let flowDayIdx=0, flowWho="both";
function planetZh(x){ return (typeof PLANET_CH!=="undefined" && PLANET_CH[x]) || x; }
function flowPersonCard(d, who){
  const p=d.profiles[who];
  const asp=(p.selected_aspects||[]).map(a=>'<li>'+esc(planetZh(a.transit))+' '+esc(a.aspect)+' 本命'+esc(planetZh(a.natal))+'：實際角距 '+Number(a.actual_angle).toFixed(2)+'°，偏差 '+Number(a.orb).toFixed(2)+'°（'+(Number(a.orb)>2.5?'08:00 時超過本站行運相位 2.5° 的標準，月亮移動快，當天另一個時間較精確':'在本站行運相位 2.5° 的標準內')+'）</li>').join("")
    || '<li class="muted">今日無符合容許度的主要相位，如實保留。</li>';
  const kw=(p.keywords||[]).map(k=>'<span class="tag">'+esc(k)+'</span>').join(" ");
  const row=(label,val)=> val ? '<p><strong>'+label+'</strong><br>'+esc(val)+'</p>' : '';
  return '<div class="card flow-card"><h3>'+esc(who)+'｜個人日數 '+p.personal_day+'</h3>'
    +(p.title?'<p><strong>'+esc(p.title)+'</strong></p>':'')
    +'<div class="row">'+kw+'</div>'
    +'<p class="muted">數字象徵：'+esc(p.personal_day_symbolism)+'（與占星分開，屬於文化象徵，非吉凶）</p>'
    +'<p><strong>A 天文位置與幾何</strong></p><ul>'+asp+'</ul>'
    +(p.moon_aspect_note?'<p class="muted">'+esc(p.moon_aspect_note)+'</p>':'')
    +'<p><strong>B 占星傳統象徵解讀</strong></p><p>'+esc(p.symbolic_interpretation)+'</p>'
    +'<p><strong>C 今日反思與行動</strong></p>'
    +row('內在探索方向',p.inner)+row('情緒與思考',p.emotion)+row('適合探索的文化內容',p.culture)
    +row('今日行動',p.action)+row('今日值得留意',p.watch)+row('與旅伴相處',p.companion)
    +row('晨間反思問題',p.morning_q)+row('夜間回顧問題',p.evening_question)+row('個人日誌提示',p.diary)
    +'</div>';
}
let flowTab="today";
function subFlowTodayLegacy(){
  const d=FLOW_DAYS[flowDayIdx];
  const opts=FLOW_DAYS.map((x,i)=>'<option value="'+i+'" '+(i===flowDayIdx?'selected':'')+'>'+x.date.slice(5)+'（第 '+x.day+' 天）'+esc(x.theme)+'</option>').join("");
  const whoBtns=[["jun","均大"],["zi","姿大"],["both","並排"]].map(([k,l])=>'<button class="'+(flowWho===k?'primary':'')+'" data-flow-who="'+k+'">'+l+'</button>').join("");
  const people = flowWho==="both" ? '<div class="grid cols2">'+flowPersonCard(d,"均大")+flowPersonCard(d,"姿大")+'</div>'
    : flowPersonCard(d, flowWho==="jun"?"均大":"姿大");
  const goa = d.goa_candidate ? '<div class="card"><strong>果阿候選日｜尚未安排</strong><p class="muted">以下只是可更換的探索主題，未選定景點前不得視為已排定或已預訂。</p></div>' : '';
  return '<div class="row"><button data-flow-nav="-1">‹ 前一天</button><select id="flowDay" aria-label="選擇日期">'+opts+'</select><button data-flow-nav="1">後一天 ›</button></div>'
    +'<div class="row" style="margin:8px 0">'+whoBtns+'</div>'
    +'<div class="card"><strong>'+esc(d.date)+'（第 '+d.day+' / 22 天）</strong> <span class="tag">'+esc(d.theme)+'</span>'
    +'<p class="muted">月亮 '+esc(d.moon.sign)+' '+Number(d.moon.degree_in_sign).toFixed(2)+'°｜'+esc(d.moon_phase_approx)+'｜快照 '+esc(d.reference_time)+'</p></div>'
    +goa+journeyDayHtml(d.date)+astroLayerDayHtml(d.date,flowWho)+people
    +'<div class="card"><h3>共同探索</h3><p>'+esc(d.shared_reflection)+'</p></div>'
    ;
}
document.addEventListener("click", function(ev){
  const t=ev.target.closest ? ev.target.closest("[data-flow-who],[data-flow-nav]") : null;
  if(!t) return;
  safe(()=>{
    if(t.dataset.flowWho) flowWho=t.dataset.flowWho;
    if(t.dataset.flowNav) flowDayIdx=Math.min(FLOW_DAYS.length-1, Math.max(0, flowDayIdx+Number(t.dataset.flowNav)));
    render("sub",{sub:"flow"});
  },"流日");
});
document.addEventListener("change", function(ev){
  if(ev.target.id!=="flowDay") return;
  safe(()=>{ flowDayIdx=Number(ev.target.value)||0; render("sub",{sub:"flow"}); },"流日");
});


