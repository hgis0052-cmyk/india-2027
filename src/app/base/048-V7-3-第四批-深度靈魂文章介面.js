/* ===== V7.3 第四批｜深度靈魂文章介面 ===== */
function v73Has(d,k){ return !!(typeof V73_DEEP!=="undefined" && V73_DEEP[d.date] && (!k || V73_DEEP[d.date][k])); }
function v73Len(t){ return [...String(t).replace(/\s/g,"")].length; }
function v73PersonDeep(d, who){
  const k=who==="均大"?"jun":"zi"; const e=V73_DEEP[d.date][k];
  const total=e.layers.reduce((a,x)=>a+v73Len(x.p),0);
  const toc='<ol class="bv-mini">'+e.layers.map((x,i)=>'<li><a href="#v73-'+k+'-'+d.date+'-'+i+'">'+esc(x.h)+'</a></li>').join("")+'</ol>';
  const layers=e.layers.map((x,i)=>'<details class="v73-layer" id="v73-'+k+'-'+d.date+'-'+i+'"'+(i<2?' open':'')+'><summary><strong>'+(i+1)+'．'+esc(x.h)+'</strong></summary><p style="line-height:1.95">'+esc(x.p)+'</p></details>').join("");
  return '<div class="card flow-card"><p class="muted">深度版（V7.3）・十二層次・約 '+total.toLocaleString()+' 字</p><h3>'+esc(who)+'｜'+esc(e.title)+'</h3><div class="row">'+v62Kw(e.kw)+'</div>'
   +'<details><summary><strong>星盤依據（選定重點）</strong></summary><ul class="bv-mini">'+e.basis.map(b=>'<li>'+esc(b)+'</li>').join("")+'</ul><p class="muted" style="font-size:12px">行運對本命容許度一律 2.5°；以上為選定重點，完整相位見本頁「本日星盤資料」。原始 V6.2 文章保留在「今日摘要」等分頁。</p></details>'
   +'<details><summary>目錄</summary>'+toc+'</details>'+layers
   +v62JournalForm(k, d.date, who+"的靈魂日誌")+'</div>';
}
function v73SharedDeep(d){
  const s=V73_DEEP[d.date].shared;
  const total=s.layers.reduce((a,x)=>a+v73Len(x.p),0);
  return '<div class="card flow-card"><p class="muted">共同探索深度版（V7.3）・約 '+total.toLocaleString()+' 字</p><h3>共同探索｜'+esc(s.title)+'</h3><div class="row">'+v62Kw(s.kw)+'</div>'
   +'<details><summary><strong>盤面依據</strong></summary><ul class="bv-mini">'+s.basis.map(b=>'<li>'+esc(b)+'</li>').join("")+'</ul><p class="muted" style="font-size:12px">合盤與行運只是對話的材料，不代表兩人的關係是前世、命定或雙生火焰。</p></details>'
   +s.layers.map(x=>'<h4>'+esc(x.h)+'</h4><p style="line-height:1.95">'+esc(x.p)+'</p>').join("")
   +'<p><strong>五個深度靈魂對話問題</strong></p><ol>'+s.questions.map(q=>'<li>'+esc(q)+'</li>').join("")+'</ol>'
   +'<p><strong>共同探索任務</strong><br>'+esc(s.task)+'</p></div>';
}
function v62PersonBody(d, who){
  const e=V62_ESSAYS[d.date][who==="均大"?"jun":"zi"];
  const p=d.profiles[who];
  const head='<h3>'+esc(who)+'｜個人日數 '+p.personal_day+'</h3><p><strong>'+esc(e.title)+'</strong></p><div class="row">'+v62Kw(e.kw)+'</div>'
    +'<p class="muted">數字象徵：'+esc(p.personal_day_symbolism)+'（文化象徵，非吉凶）</p>';
  if(v62Mode==="morning"){
    const first=(p.selected_aspects||[])[0];
    const star=first?esc(planetZh(first.transit))+' '+esc(first.aspect)+' 本命'+esc(planetZh(first.natal))+'（偏差 '+Number(first.orb).toFixed(2)+'°）':'今日無符合容許度的主要相位，如實保留';
    return '<div class="card flow-card">'+head
      +'<p><strong>今日靈魂主題</strong></p>'+v62Ps([e.sum[0]])
      +'<p><strong>主要星象</strong><br>'+star+'</p>'
      +'<p><strong>三個提醒</strong></p><ul>'+e.morning.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'
      +'<p><strong>今日肯定語</strong><br>'+esc(e.affirm)+'</p>'
      +'<p><strong>今日探索方向</strong><br>'+esc(e.questions[0])+'</p>'
      +'<details><summary>午間覺察</summary><p><strong>情緒與身體覺察</strong></p>'+v62Ps([e.noon])+'<p><strong>午間練習</strong></p>'+v62Ps([e.practice[0]])+'</details></div>';
  }
  if(v62Mode==="noon"){
    return '<div class="card flow-card">'+head
      +'<p><strong>情緒與身體覺察</strong></p>'+v62Ps([e.noon])
      +'<p><strong>午間練習</strong></p>'+v62Ps([e.practice[0]])+'</div>';
  }
  if(v62Tab==="deep73" && v73Has(d,"jun")) return v73PersonDeep(d, who);
  let body="";
  if(v62Tab==="summary"||(v62Tab==="deep73")){
    body='<p><strong>今日靈魂主題</strong></p>'+v62Ps(e.sum);
  } else if(v62Tab==="astro"){
    body='<p><strong>A 天文位置與幾何（西洋占星，沿用既有星曆）</strong></p>'+v62Geo(d,who)
      +'<p><strong>B 占星象徵解讀（本文）</strong></p>'+v62Ps(e.astro)
      +'<p><strong>當日月亮與個人日數</strong></p>'+v62Ps(e.moon);
  } else if(v62Tab==="deep"){
    body='<p><strong>深層靈魂探索</strong></p>'+v62Ps(e.deep);
  } else if(v62Tab==="india"){
    body='<p><strong>印度宗教與神話智慧</strong></p>'+v62Ps(e.india)
      +'<p><strong>身心靈練習與文化探索</strong></p>'+v62Ps(e.practice);
  } else if(v62Tab==="journal"){
    body='<p><strong>深層自我探索問題（可選擇不回答）</strong></p><ol>'+e.questions.map(q=>'<li>'+esc(q)+'</li>').join("")+'</ol>'
      +'<p><strong>今日肯定語</strong><br>'+esc(e.affirm)+'</p>'
      +'<p><strong>個人日誌提示</strong><br>'+esc(e.diary)+'</p>'
      +v62JournalForm(who==="均大"?"jun":"zi", d.date, who+"的靈魂日誌");
  }
  return '<div class="card flow-card">'+head+body+'</div>';
}
function v62Shared(d){
  if(v73Has(d,"shared")) return v73SharedDeep(d)+'<details class="card"><summary>原始版共同探索（V6.2）</summary>'+v62SharedOrig(d)+'</details>';
  return v62SharedOrig(d);
}
function v62SharedOrig(d){
  const s=V62_ESSAYS[d.date].shared;
  const secs=s.sec.map(([h,ps])=>'<h4>'+esc(h)+'</h4>'+v62Ps(ps)).join("");
  return '<div class="card flow-card"><h3>共同探索</h3><p><strong>'+esc(s.title)+'</strong></p><div class="row">'+v62Kw(s.kw)+'</div>'+secs
    +'<p><strong>五個深度對話問題</strong></p><ol>'+s.questions.map(q=>'<li>'+esc(q)+'</li>').join("")+'</ol>'
    +'<p><strong>共同肯定語</strong><br>'+esc(s.affirm)+'</p>'
    +'<p><strong>共同日誌提示</strong><br>'+esc(s.diary)+'</p></div>';
}
function subFlowToday(){
  const d=FLOW_DAYS[flowDayIdx];
  if(!v62Has(d)) return subFlowTodayLegacy();
  const opts=FLOW_DAYS.map((x,i)=>'<option value="'+i+'" '+(i===flowDayIdx?'selected':'')+'>'+x.date.slice(5)+'（第 '+x.day+' 天）'+esc(x.theme)+'</option>').join("");
  const whoBtns=[["jun","均大"],["zi","姿大"],["both","並排"]].map(([k,l])=>'<button class="'+(flowWho===k?'primary':'')+'" data-flow-who="'+k+'">'+l+'</button>').join("");
  const people=(flowWho==="both")?["均大","姿大"]:[flowWho==="jun"?"均大":"姿大"];
  const cards=(v62Mode==="journal")?journalModeHtml(d,people):people.map(w=>v62PersonBody(d,w)).join("");
  const sharedBlock=(v62Mode==="night"&&v62Tab==="shared")?v62Shared(d):((v62Mode==="night"&&v62Tab==="journal")?v62JournalForm("shared",d.date,"共同靈魂日誌")+v64ExportCard():"");
  const goaCard=d.goa_candidate?'<div class="card"><strong>果阿度假村日｜不安排景點</strong><p class="muted">這幾天住在果阿度假村，以星盤與流日能量為主；文中提到的果阿地點只作背景閱讀。</p></div>':'';
  const note=goaCard+'<div class="card"><strong>'+esc(d.date)+'（第 '+d.day+' / 22 天）</strong> <span class="tag">'+esc(d.theme)+'</span>'
    +'<p class="muted">月亮 '+esc(d.moon.sign)+' '+Number(d.moon.degree_in_sign).toFixed(2)+'°｜'+esc(d.moon_phase_approx)+'｜快照 '+esc(d.reference_time)+'</p>'
    +'<p class="muted">第一、二、三批文章已完成（2/23–3/16）。V6.2 摘要文章只引用西洋占星（熱帶黃道）相位；V7.3 深度版另依星盤資料層（Swiss Ephemeris）引用行運、月相與 Panchanga。吠陀（Lahiri 恆星黃道）行星位置、月宿與 Vimshottari 大運已計算，可於「星盤」頁查看；凱龍星與生命靈數本版未計算。</p></div>';
  return '<div class="row"><button data-flow-nav="-1">‹ 前一天</button><select id="flowDay" aria-label="選擇日期">'+opts+'</select><button data-flow-nav="1">後一天 ›</button></div>'
    +'<div class="row" style="margin:8px 0">'+whoBtns+'</div>'
    +readingHubHtml(d)
    +v64Cover(d,flowWho)+journeyDayHtml(d.date)+practiceDayHtml(d.day,d.date)+sitesDayHtml(d.date)+mediaDayHtml(d.date)+note+'<div id="hubAstro">'+astroLayerDayHtml(d.date,flowWho)+'</div>'+v62Modes()
    +(v62Mode==="night"?v62Tabs(d):"")
    +'<div id="hubCards">'+cards+'</div><div id="hubShared">'+sharedBlock+'</div>';
}
document.addEventListener("click", function(ev){
  const t=ev.target.closest ? ev.target.closest("[data-v62-tab],[data-v62-mode]") : null;
  if(!t) return;
  safe(()=>{
    if(t.dataset.v62Tab) v62Tab=t.dataset.v62Tab;
    if(t.dataset.v62Mode) v62Mode=t.dataset.v62Mode;
    render("sub",{sub:"flow"});
  },"流日");
});

