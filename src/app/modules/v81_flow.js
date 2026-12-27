/* ===== V8.1 第三批｜流日能量（今日能量頁）
   上方：日期、當日宇宙插畫、人物切換（均大／姿大／共同）、簡讀／深讀。
   先看今日核心靈魂主題與簡短反思；下方六個分類點開才看：今日完整星盤、靈魂深度解析、印度占星智慧、今日內在煉金術、靈魂使用說明書、今日覺察日誌。
   原有西洋占星、吠陀占星、本命、行運、月宿、大運與所有深度文章完整保留；占星表格不再同時展開。所有解析都是象徵性的自我探索，不是預測。 */
document.head.insertAdjacentHTML("beforeend",'<style>'
 +'.v81f-hero{border-radius:20px;overflow:hidden;background:#fff;border:1px solid #EFE4D2;margin:0 0 12px}.v81f-cv .j-cover{margin:0;border:0;border-radius:0;box-shadow:none;padding:0;background:none}.v81f-cv svg{display:block;width:100%;height:auto;max-height:260px}.v81f-cv .j-cover>*:not(svg):not(figure){font-size:12px;color:#6B5F52;margin:6px 12px 0;line-height:1.5}.v81f-cv figure{margin:0}.v81f-cv figcaption{font-size:12px;color:#6B5F52;padding:6px 12px 0;line-height:1.5}'
 +'.v81f-dn{display:flex;align-items:center;gap:8px;padding:10px 12px 0}.v81f-dn select{flex:1;min-width:0;min-height:44px;border-radius:12px;font-size:15px}.v81f-dn button{flex:none;width:44px;height:44px;min-height:44px;padding:0;border-radius:22px;font-size:22px;line-height:1;border:1px solid #EFE4D2;background:#FFF8EF;color:#165B45}'
 +'.v81f-ctl{display:flex;gap:8px;flex-wrap:wrap;padding:10px 12px 12px}.v81f-seg{display:flex;border:1px solid #EFE4D2;border-radius:12px;overflow:hidden;background:#FFF8EF;flex:1 1 200px}.v81f-seg button{flex:1;min-height:44px;border:0;border-radius:0;background:none;color:#3a3a3a;font-size:14px;padding:0 6px;box-shadow:none}.v81f-seg button+button{border-left:1px solid #EFE4D2}.v81f-seg button[aria-pressed="true"]{background:#165B45;color:#fff;font-weight:600}.v81f-seg.md{flex:0 1 160px}.v81f-seg.md button[aria-pressed="true"]{background:#B54708}'
 +'.v81f-core{padding:16px}.v81f-core .k{font-size:12px;color:#B54708;font-weight:700;letter-spacing:.04em}.v81f-core h3{margin:4px 0 6px;font-size:20px;line-height:1.4;font-family:"Noto Serif TC",serif;color:#165B45}.v81f-core p{font-size:15px;line-height:1.85;margin:6px 0}.v81f-core .q{border-left:3px solid #E7AB45;padding:4px 0 4px 12px;margin:10px 0;color:#3a3a3a}.v81f-core .af{font-size:14px;color:#6B5F52}.v81f-core .who{font-size:12px;color:#6B5F52;margin-top:10px}'
 +'.v81f-two{display:grid;gap:10px}@media(min-width:760px){.v81f-two{grid-template-columns:1fr 1fr}}'
 +'.v81f-cat{margin:0 0 10px;padding:0 14px}.v81f-cat>summary{display:flex;align-items:center;gap:10px;min-height:60px;cursor:pointer;list-style:none}.v81f-cat>summary::-webkit-details-marker{display:none}.v81f-cat>summary .ic{flex:none;width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#FFF8EF;border:1px solid #EFE4D2;color:#165B45}.v81f-cat>summary .ic svg{width:22px;height:22px}'
 +'.v81f-cat>summary .tx{flex:1;min-width:0}.v81f-cat>summary b{display:block;font-size:16px}.v81f-cat>summary small{display:block;font-size:12.5px;color:#6B5F52;line-height:1.4}.v81f-cat>summary::after{content:"›";flex:none;color:#B8AA96;font-size:22px;transition:transform .15s}.v81f-cat[open]>summary::after{transform:rotate(90deg)}'
 +'.v81f-cat>.bd{padding:0 0 12px}.v81f-cat>.bd>.card{box-shadow:none;margin:8px 0}'
 +'.v81f-more{margin:6px 0 10px}.v81f-more>summary{min-height:48px;display:flex;align-items:center;font-weight:600;cursor:pointer}'
 +'body.dark .v81f-hero{background:var(--card);border-color:var(--line)}body.dark .v81f-seg,body.dark .v81f-dn button,body.dark .v81f-cat>summary .ic{background:#22352f;border-color:var(--line);color:var(--text)}body.dark .v81f-seg button{color:var(--text)}body.dark .v81f-seg button+button{border-color:var(--line)}body.dark .v81f-core h3{color:var(--amber)}body.dark .v81f-core .q{color:var(--text)}body.dark .v81f-core .af,body.dark .v81f-core .who,body.dark .v81f-cat>summary small{color:#BFB2A0}'
 +'</style>');

const V81F_IC={astro:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>',soul:'<path d="M12 21c-5-3-8-6.5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 3.5C20 14.5 17 18 12 21z"/>',
 india:'<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8z"/>',alch:'<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5-10V3"/><path d="M7.5 14h9"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',jr:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h8M8 18h5"/>'};
function v81fIc(k){ return '<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+V81F_IC[k]+'</svg></span>'; }
let v81fOpen=new Set();
function v81fMode(){ return STATE.flowReadV81==="deep"?"deep":"brief"; }
/* 以暫時的閱讀模式取出原本的文章內容，不改動原本的狀態 */
function v81fBody(d,who,mode,tab){ const s=[v62Mode,v62Tab]; v62Mode=mode; v62Tab=tab; try{ return v62PersonBody(d,who); } finally { v62Mode=s[0]; v62Tab=s[1]; } }
function v81fPeople(){ return flowWho==="jun"?["均大"]:flowWho==="zi"?["姿大"]:["均大","姿大"]; }
function v81fCore(d){ const E=V62_ESSAYS[d.date]||{}, D=(typeof V73_DEEP!=="undefined"&&V73_DEEP[d.date])||{};
  const one=(k,label)=>{ const e=E[k]||{}, x=D[k]||{}; const title=x.title||e.title||""; const sum=k==="shared"?((e.sec&&e.sec[0]&&e.sec[0][1]&&e.sec[0][1][0])||""):((e.sum&&e.sum[0])||""); const q=(x.questions&&x.questions[0])||(e.questions&&e.questions[0])||""; const kw=(x.kw||e.kw||[]).slice(0,4);
    return '<section class="card v81f-core" aria-label="今日核心靈魂主題"><span class="k">今日核心靈魂主題・'+esc(label)+'</span><h3>'+esc(title)+'</h3>'+(kw.length?'<div class="row">'+kw.map(w=>'<span class="tag">'+esc(w)+'</span>').join("")+'</div>':'')
     +(sum?'<p>'+esc(sum)+'</p>':'')+(q?'<p class="q"><b>今天的反思：</b>'+esc(q)+'</p>':'')+(e.affirm?'<p class="af">肯定語：'+esc(e.affirm)+'</p>':'')+'</section>'; };
  if(flowWho==="jun") return one("jun","均大"); if(flowWho==="zi") return one("zi","姿大");
  return one("shared","共同")+'<div class="v81f-two">'+one("jun","均大")+one("zi","姿大")+'</div>'; }
function v81fBookLinks(d){ const ws=flowWho==="jun"?["jun"]:flowWho==="zi"?["zi"]:["jun","zi","syn"]; const city=String((DATA.itinerary.find(x=>x.date===d.date)||{}).city||"").split(/[ →]/)[0];
  const dayTag="Day "+String(d.day).padStart(2,"0");
  return ws.map(w=>{ const nm={jun:"均大",zi:"姿大",syn:"共同"}[w]; let pick=null;
    if(w!=="syn"&&typeof SOUL_BLUEPRINT!=="undefined"){ const S=SOUL_BLUEPRINT[w].sections; const i=S.findIndex(s=>{ const t=s.basis.join(" ")+s.text; return (city&&t.indexOf(city)>-1)||t.indexOf(dayTag)>-1; }); if(i>=0) pick={i,t:S[i].q}; }
    return '<div class="row" style="align-items:center"><button class="ghost" data-v81book="'+w+'">'+nm+'的靈魂使用說明書</button>'+(pick?'<button class="ghost kn-link" data-v81book="'+w+':'+pick.i+'">與今天相關：'+esc(pick.t)+'</button>':'')+'</div>'; }).join(""); }
function v81fToday(){ const d=FLOW_DAYS[flowDayIdx]; const md=v81fMode(); const P=v81fPeople();
  const opts=FLOW_DAYS.map((x,i)=>'<option value="'+i+'" '+(i===flowDayIdx?'selected':'')+'>'+x.date.slice(5).replace("-","/")+'・Day '+String(x.day).padStart(2,"0")+'・'+esc(String(x.theme).split("｜")[0])+'</option>').join("");
  const cover=v64Cover(d,flowWho);
  const seg=(attr,opts2,cur,lab,cls)=>'<div class="v81f-seg '+(cls||"")+'" role="group" aria-label="'+lab+'">'+opts2.map(([k,l])=>'<button type="button" '+attr+'="'+k+'" aria-pressed="'+(cur===k)+'">'+l+'</button>').join("")+'</div>';
  const hero='<section class="v81f-hero" aria-label="日期與人物"><div class="v81f-cv">'+cover+'</div>'
   +'<div class="v81f-dn"><button type="button" data-flow-nav="-1" aria-label="前一天">‹</button><select id="flowDay" aria-label="選擇日期（全站同步）">'+opts+'</select><button type="button" data-flow-nav="1" aria-label="後一天">›</button></div>'
   +'<div class="v81f-ctl">'+seg("data-flow-who",[["jun","均大"],["zi","姿大"],["both","共同"]],flowWho,"人物")+seg("data-v81fmode",[["brief","簡讀"],["deep","深讀"]],md,"閱讀深度","md")+'</div></section>';
  const cat=(id,ic,title,sub,body)=>'<details class="card v81f-cat" id="v81f-'+id+'"'+(v81fOpen.has(id)?' open':'')+'><summary>'+v81fIc(ic)+'<span class="tx"><b>'+title+'</b><small>'+sub+'</small></span></summary><div class="bd">'+body+'</div></details>';
  const soul=md==="deep"
    ? P.map(w=>v73Has(d,"jun")?v81fBody(d,w,"night","deep73"):v81fBody(d,w,"night","deep")).join("")+P.map(w=>'<details class="card"><summary>'+w+'：占星依據與靈魂深讀（V6.2）</summary>'+v81fBody(d,w,"night","astro")+v81fBody(d,w,"night","deep")+'</details>').join("")+(flowWho==="both"?v62Shared(d):"")
    : P.map(w=>v81fBody(d,w,"morning","summary")).join("")+(flowWho==="both"?'<details class="card"><summary>雙人共同探索</summary>'+v62Shared(d)+'</details>':'')+'<p class="muted" style="font-size:13px">想看完整十二層深度文章，切換到上方「深讀」。</p>';
  const india=P.map(w=>v81fBody(d,w,"night","india")).join("")+'<div class="row"><button class="ghost" data-v81astro="vedic">吠陀盤與曆法</button><button class="ghost" data-v81astro="nakshatra">二十七宿</button><button class="ghost" data-v81astro="navagraha">九曜</button><button class="ghost" data-v81astro="longterm">長期行運與大運</button></div>';
  const alch=journeyDayHtml(d.date)+practiceDayHtml(d.day,d.date)+'<div class="row"><button class="ghost" data-flow-tab="wisdom">神聖智慧與內在煉金術</button><button class="ghost" data-flow-tab="alchemy">煉金專區</button><button class="ghost" data-flow-tab="practice">每日實踐</button><button class="ghost" data-flow-tab="journey">22 天覺醒旅程</button></div>';
  const E2=V62_ESSAYS[d.date]||{}; const prompt=w=>{ const e=E2[w==="均大"?"jun":"zi"]||{}; return '<div class="card"><h3 style="margin:4px 0">'+w+'：深層自我探索問題（可選擇不回答）</h3><ol>'+(e.questions||[]).map(q=>'<li>'+esc(q)+'</li>').join("")+'</ol>'+(e.affirm?'<p><strong>今日肯定語</strong><br>'+esc(e.affirm)+'</p>':'')+(e.diary?'<p><strong>個人日誌提示</strong><br>'+esc(e.diary)+'</p>':'')+'</div>'; };
  const sh=E2.shared; const jr=P.map(prompt).join("")+(flowWho==="both"&&sh?'<div class="card"><h3 style="margin:4px 0">共同：今晚的對話</h3><ol>'+(sh.questions||[]).map(q=>'<li>'+esc(q)+'</li>').join("")+'</ol>'+(sh.diary?'<p><strong>共同日誌提示</strong><br>'+esc(sh.diary)+'</p>':'')+'</div>':'')+((md==="deep"&&v73Has(d,"jun"))?'<p class="muted" style="font-size:13px">'+P.join("、")+'的覺察紀錄欄位在「靈魂深度解析」每篇深度文章的最後，寫在那裡即可（同一份資料）。</p>'+v62JournalForm("shared",d.date,"共同的夜間覺察紀錄")+journalTools():journalModeHtml(d,P))+(typeof v64ExportCard==="function"?v64ExportCard():"");
  const goa=d.goa_candidate?'<div class="card"><strong>果阿度假村日｜不安排景點</strong><p class="muted" style="margin:4px 0 0">以星盤與流日能量為主；文中提到的果阿地點只作背景閱讀。</p></div>':'';
  const note='<div class="card"><p class="muted" style="margin:0;font-size:13px">月亮 '+esc(d.moon.sign)+' '+Number(d.moon.degree_in_sign).toFixed(2)+'°｜'+esc(d.moon_phase_approx)+'｜快照 '+esc(d.reference_time)+'。V6.2 摘要只引用西洋占星（熱帶黃道）相位；V7.3 深度版另依星盤資料層（Swiss Ephemeris）引用行運、月相與 Panchanga。吠陀（Lahiri 恆星黃道）行星位置、月宿與 Vimshottari 大運已計算，可在「印度占星智慧」查看；凱龍星與生命靈數本版未計算。</p></div>';
  return hero+goa+v81fCore(d)
   +cat("astro","astro","今日完整星盤","月亮、相位、行運、月宿與 Panchanga（印度時間 08:00 快照）",'<div id="hubAstro">'+astroLayerDayHtml(d.date,flowWho)+'</div>')
   +cat("soul","soul","靈魂深度解析",md==="deep"?"深讀：十二層深度文章與占星依據":"簡讀：三分鐘的主題、星象與提醒",'<div id="hubCards">'+soul+'</div>')
   +cat("india","india","印度占星智慧","印度宗教、神話與修行；吠陀盤、月宿與九曜",india)
   +cat("alch","alch","今日內在煉金術","今天的煉金階段與靈性實踐",alch)
   +cat("book","book","靈魂使用說明書","依本命盤寫成的自我探索章節",v81fBookLinks(d))
   +cat("jr","jr","今日覺察日誌","提問、肯定語與你們的紀錄",'<div id="hubShared">'+jr+'</div>')
   +'<details class="card v81f-more"><summary>今日神聖場域、照片與資料說明</summary>'+sitesDayHtml(d.date)+mediaDayHtml(d.date)+note+'</details>'; }
(function(){ const fT=subFlowToday; subFlowToday=function(){ const d=FLOW_DAYS[flowDayIdx]; if(!d||!v62Has(d)) return fT(); return safe(()=>v81fToday(),"流日能量")||fT(); }; })();

document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81fmode]"); if(!b) return; ev.preventDefault(); safe(()=>{ STATE.flowReadV81=b.dataset.v81fmode==="deep"?"deep":"brief"; v81fOpen.add("soul"); saveState(""); const y=window.scrollY; render("sub",{sub:"flow"}); window.scrollTo(0,y); },"閱讀深度"); });
document.addEventListener("toggle",function(ev){ const t=ev.target; if(!t||!t.classList||!t.classList.contains("v81f-cat")) return; const id=t.id.replace(/^v81f-/,""); if(t.open) v81fOpen.add(id); else v81fOpen.delete(id); },true);
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81astro]"); if(!b) return; ev.preventDefault(); safe(()=>{ astroSub=b.dataset.v81astro; setTab("sub",{sub:"astro"}); },"占星"); });
/* 在流日頁換日期，首頁、探險、記帳也一起換到同一天 */
document.addEventListener("change",function(ev){ const t=ev.target; if(!t||t.id!=="flowDay") return; setTimeout(()=>{ const d=FLOW_DAYS[flowDayIdx]; if(d&&typeof v80SetDate==="function"&&(viewDate||todayIndia())!==d.date){ v80SetDate(d.date); if(d.date===todayIndia()) viewDate=null; } },0); });
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-flow-nav]"); if(!b) return; setTimeout(()=>{ const d=FLOW_DAYS[flowDayIdx]; if(d&&typeof v80SetDate==="function"&&(viewDate||todayIndia())!==d.date){ v80SetDate(d.date); if(d.date===todayIndia()) viewDate=null; } },0); });
/* 從其他頁面按流日分頁連結（例如靈魂使用說明書的「內在煉金術」），正確切換到流日頁並記錄返回位置 */
document.addEventListener("click",function(ev){ const t=ev.target.closest&&ev.target.closest("[data-flow-tab],[data-flow-open]"); if(!t) return; if(currentTab==="sub"&&currentSub2==="flow") return;
  ev.stopImmediatePropagation(); ev.preventDefault(); safe(()=>{ if(t.dataset.flowTab) flowTab=t.dataset.flowTab; if(t.dataset.flowOpen!==undefined){ flowDayIdx=Number(t.dataset.flowOpen)||0; flowTab="today"; const d=FLOW_DAYS[flowDayIdx]; if(d) v80SetDate(d.date); } setTab("sub",{sub:"flow"}); },"流日"); },true);
