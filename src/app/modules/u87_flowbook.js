/* ===== V8.3 第五批｜每日流日四種閱讀模式＋三本靈魂使用說明書電子書
   流日：30 秒摘要、3 分鐘簡讀、15 分鐘深讀、占星研究，均大／姿大／共同三種人物照舊。每種模式都依當天實際內容估算閱讀時間。
   說明書：專屬封面、章節目錄（讀完／閱讀中／翻閱過）、書籤（記住章節裡的位置）、畫重點、上次閱讀位置、章節筆記。
   打開章節不再算「已讀」：讀到章節最後並停留 30 秒，或自己按「我讀完這章」，才算讀完。
   舊版本把「打開過」記成「已讀」，這些紀錄保留下來，改標為「翻閱過」，不刪除。
   內容都是依星盤寫成的象徵性自我探索，不是預測。 */
document.head.insertAdjacentHTML("beforeend",'<style id="u87Css">'
 +'.u87-seg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;border:1px solid var(--ds-line);border-radius:12px;overflow:hidden;background:var(--ds-surface2);flex:1 1 100%}'
 +'.u87-seg button{min-height:48px;border:0;border-radius:0;background:none;color:var(--ds-ink);font-size:14px;line-height:1.2;padding:4px 2px;display:flex;flex-direction:column;align-items:center;justify-content:center}.u87-seg button small{font-size:11px;color:var(--ds-ink2)}'
 +'.u87-seg button+button{border-left:1px solid var(--ds-line)}.u87-seg button[aria-pressed="true"]{background:#165B45;color:#fff;font-weight:700}.u87-seg button[aria-pressed="true"] small{color:#D8EFE4}'
 +'.u87-est{flex:1 1 100%;margin:0;font-size:12px;color:var(--ds-ink2)}'
 +'.u87-30{padding:16px}.u87-30 .k{display:inline-block;font-size:12px;font-weight:700;color:#9A3C06;letter-spacing:.04em}.u87-30 h3{margin:4px 0 8px;font-size:20px;line-height:1.35}.u87-30 p{margin:8px 0;line-height:1.75}.u87-30 .q{padding:10px 12px;border-radius:12px;background:var(--ds-surface2)}'
 +'.u87-30 .mini{display:grid;gap:8px;margin-top:10px}@media(min-width:620px){.u87-30 .mini{grid-template-columns:1fr 1fr}}.u87-30 .mini div{border:1px solid var(--ds-line);border-radius:12px;padding:10px}.u87-30 .mini b{display:block;font-size:14px}.u87-30 .mini span{font-size:14px;line-height:1.6}'
 +'.u87-moon{font-size:13px;color:var(--ds-ink2)}'
 +'body.dark .u87-seg button[aria-pressed="true"]{background:#2C5446}body.dark .u87-30 .k{color:#F0B37A}'
 /* 電子書 */
 +'.u87-bk{display:grid;grid-template-columns:132px minmax(0,1fr);gap:14px;padding:14px;align-items:start}@media(max-width:359px){.u87-bk{grid-template-columns:104px minmax(0,1fr)}}'
 +'.u87-bk .cv{border-radius:6px 12px 12px 6px;overflow:hidden;box-shadow:-4px 0 0 #9A3C06 inset,0 8px 18px rgba(0,0,0,.18)}.u87-bk .cv svg{display:block;width:100%;height:auto;aspect-ratio:3/4}'
 +'.u87-bk h2{margin:0;font-family:"Noto Serif TC",serif;font-size:20px;line-height:1.3}.u87-bk .en{margin:2px 0 6px;font-size:11px;letter-spacing:.08em;color:var(--ds-ink2);font-family:Georgia,serif}.u87-bk .au{margin:0 0 8px;font-size:12px;color:var(--ds-ink2)}'
 +'.u87-st{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:12px;color:var(--ds-ink2)}.u87-st b{color:var(--ds-ink);font-size:14px}'
 +'.u87-go{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px}.u87-go button{flex:1 1 200px;min-height:48px}'
 +'.u87-tabs{display:flex;gap:6px;overflow-x:auto;margin:0 0 10px}.u87-tabs button{flex:none;min-height:44px;border-radius:22px;padding:0 14px}.u87-tabs button[aria-selected="true"]{background:#165B45;border-color:#165B45;color:#fff}'
 +'.u87-toc{list-style:none;margin:0;padding:0}.u87-toc li{border-top:1px solid var(--ds-line)}.u87-toc li:first-child{border-top:0}'
 +'.u87-toc button{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;padding:6px 2px;border:0;background:none;text-align:left;color:var(--ds-ink);border-radius:0}'
 +'.u87-toc .n{flex:none;width:34px;height:34px;border-radius:17px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;border:1.5px solid var(--ds-line);color:var(--ds-ink2)}'
 +'.u87-toc .n.done{background:#165B45;border-color:#165B45;color:#fff}.u87-toc .n.prog{border-color:#E7AB45;color:#9A3C06}.u87-toc .n.seen{border-style:dashed}'
 +'.u87-toc .t{flex:1;min-width:0;line-height:1.45}.u87-toc .t small{display:block;font-size:12px;color:var(--ds-ink2)}.u87-toc .fl{flex:none;font-size:13px;color:var(--ds-ink2);white-space:nowrap}'
 +'.u87-part{margin:12px 0 2px;font-size:12px;font-weight:700;color:#9A3C06;letter-spacing:.06em}body.dark .u87-part{color:#F0B37A}'
 +'.u87-ch .cn{display:block;font-size:12px;letter-spacing:.1em;color:#9A3C06;font-weight:700}.u87-ch h2{font-family:"Noto Serif TC",serif;font-size:22px;line-height:1.4;margin:4px 0 10px}.u87-ch .tx p{font-size:17px;line-height:1.95;margin:0 0 1em}'
 +'body.dark .u87-ch .cn{color:#F0B37A}'
 +'.u87-mk[aria-pressed="true"]{background:#FFF1E6;border-color:#E7AB45;color:#9A3C06}body.dark .u87-mk[aria-pressed="true"]{background:#33261C;color:#F0B37A}'
 +'.u87-nt details{border-top:1px solid var(--ds-line)}.u87-nt details:first-of-type{border-top:0}.u87-nt summary{font-weight:600}.u87-nt textarea{width:100%;min-height:110px;line-height:1.7;margin:0 0 8px}'
 +'.u87-end{text-align:center}.u87-end p{margin:0 0 8px;font-size:14px;color:var(--ds-ink2)}'
 +'.u87-it{padding:10px 0;border-top:1px solid var(--ds-line)}.u87-it:first-child{border-top:0}.u87-it b{font-size:15px}.u87-it small{display:block;font-size:12px;color:var(--ds-ink2)}.u87-it blockquote{margin:6px 0;padding:6px 10px;border-left:4px solid #E7AB45;background:var(--ds-surface2);border-radius:0 10px 10px 0;line-height:1.7}.u87-it p{white-space:pre-wrap;line-height:1.7;margin:6px 0}'
 +'</style>');

/* =========================== 流日：四種閱讀模式 =========================== */
const U87_MODES=[["s30","30 秒","摘要"],["brief","3 分鐘","簡讀"],["deep","15 分鐘","深讀"],["astro","占星","研究"]];
function u87Mode(){ const m=STATE.flowReadV81; return ["s30","brief","deep","astro"].indexOf(m)>-1?m:"brief"; }
function u87Seg(){ const m=u87Mode(); return '<div class="u87-seg" role="group" aria-label="閱讀模式">'+U87_MODES.map(([k,a,b])=>'<button type="button" data-v81fmode="'+k+'" aria-pressed="'+(m===k)+'">'+a+'<small>'+b+'</small></button>').join("")+'</div>'; }
function u87Min(html){ const n=String(html||"").replace(/<(script|style|svg)[\s\S]*?<\/\1>/g,"").replace(/<details[\s\S]*?<\/details>/g,"").replace(/<[^>]+>/g,"").replace(/\s+/g,"").length; return n; }
function u87Est(m,html){ const n=u87Min(html); const mins=n/420; const t=mins<1?"約 "+Math.max(10,Math.round(mins*60/10)*10)+" 秒":"約 "+Math.max(1,Math.round(mins))+" 分鐘";
  return '<p class="u87-est" aria-live="polite">'+(m==="astro"?'占星研究：只列資料與計算依據，不含解讀文章。':'')+'讀完今天這個模式的主要內容：'+t+'（依今天實際的字數估算）。</p>'; }
function u87Hero(full){ try{ const t=document.createElement("template"); t.innerHTML=full; const h=t.content.querySelector(".v81f-hero"); if(!h) return ""; const seg=h.querySelector(".v81f-seg.md"); if(seg) seg.outerHTML=u87Seg(); else { const c=h.querySelector(".v81f-ctl"); if(c) c.insertAdjacentHTML("beforeend",u87Seg()); } return h.outerHTML; }catch(e){ return ""; } }
function u87Core30(d){ const E=V62_ESSAYS[d.date]||{}, D=(typeof V73_DEEP!=="undefined"&&V73_DEEP[d.date])||{};
  const one=k=>{ const e=E[k]||{}, x=D[k]||{}; const sum=k==="shared"?((e.sec&&e.sec[0]&&e.sec[0][1]&&e.sec[0][1][0])||""):((e.sum&&e.sum[0])||""); const s1=(String(sum).match(/^[^。！？]*[。！？]/)||[sum])[0];
    return {title:x.title||e.title||"",kw:(x.kw||e.kw||[]).slice(0,3),sum:s1,q:(x.questions&&x.questions[0])||(e.questions&&e.questions[0])||"",af:e.affirm||""}; };
  const card=(lab,o,main)=>'<section class="card u87-30" aria-label="30 秒摘要：'+lab+'"><span class="k">30 秒・'+lab+'</span><h3>'+esc(o.title)+'</h3>'+(o.kw.length?'<div class="row">'+o.kw.map(w=>'<span class="tag">'+esc(w)+'</span>').join("")+'</div>':'')
    +(o.sum?'<p>'+esc(o.sum)+'</p>':'')+(o.q?'<p class="q"><b>今天問自己：</b>'+esc(o.q)+'</p>':'')+(o.af?'<p><b>一句話帶著走：</b>'+esc(o.af)+'</p>':'')+(main||"")+'</section>';
  const moon='<p class="u87-moon">月亮在 '+esc(d.moon.sign)+'・'+esc(d.moon_phase_approx)+'（印度時間 08:00 快照）</p>';
  const more='<div class="row"><button class="primary" data-v81fmode="brief">多讀一點（3 分鐘）</button><button class="ghost" data-u87jr="1">寫一句今天的覺察</button></div>';
  if(flowWho==="jun") return card("均大",one("jun"),moon+more); if(flowWho==="zi") return card("姿大",one("zi"),moon+more);
  const j=one("jun"), z=one("zi");
  return card("共同",one("shared"),'<div class="mini"><div><b>均大：'+esc(j.title)+'</b><span>'+esc(j.q)+'</span></div><div><b>姿大：'+esc(z.title)+'</b><span>'+esc(z.q)+'</span></div></div>'+moon+more); }
function u87Astro(d){ const P=v81fPeople();
  return '<section class="card"><h3 style="margin:0 0 4px">占星研究模式</h3><p class="muted" style="font-size:13px;margin:0">只看星盤資料：行運、相位、月相、月宿與 Panchanga，以及每個人的占星依據。所有解析都是象徵性的自我探索，不是預測。</p></section>'
   +'<section class="card"><h3 style="margin:0 0 8px">今日完整星盤（印度時間 08:00）</h3><div id="hubAstro">'+astroLayerDayHtml(d.date,flowWho)+'</div></section>'
   +P.map(w=>'<details class="card" open><summary>'+w+'：今日相位與占星依據</summary>'+v81fBody(d,w,"night","astro")+'</details>').join("")
   +'<section class="card"><h3 style="margin:0 0 8px">完整資料頁</h3><div class="row"><button class="ghost" data-v81astro="natal_jun">均大本命盤</button><button class="ghost" data-v81astro="natal_zi">姿大本命盤</button><button class="ghost" data-v81astro="syn">雙人合盤</button><button class="ghost" data-v81astro="vedic">吠陀盤與曆法</button><button class="ghost" data-v81astro="nakshatra">二十七宿</button><button class="ghost" data-v81astro="navagraha">九曜</button><button class="ghost" data-go="sub" data-sub="astroverify">星盤資料驗證中心</button><button class="ghost" data-v81astro="longterm">長期行運與大運</button></div></section>'
   +'<div class="card"><p class="muted" style="margin:0;font-size:13px">計算依據：月亮 '+esc(d.moon.sign)+' '+Number(d.moon.degree_in_sign).toFixed(2)+'°｜'+esc(d.moon_phase_approx)+'｜快照 '+esc(d.reference_time)+'。西洋占星用熱帶黃道；吠陀（Lahiri 恆星黃道）位置、月宿與 Vimshottari 大運另計；凱龍星只計算本命位置（用於靈魂使用說明書），每日行運未計算；生命靈數的個人年、月、日依出生日期公式計算。</p></div>'; }
(function(){ const fT=v81fToday; v81fToday=function(){ const m=u87Mode(); const d=FLOW_DAYS[flowDayIdx];
  if(m==="brief"||m==="deep"){ if(m==="deep") v81fOpen.add("soul"); const h=fT(); const t=document.createElement("template"); t.innerHTML=h; const R=t.content; const seg=R.querySelector(".v81f-hero .v81f-seg.md"); if(seg) seg.outerHTML=u87Seg();
    const soul=R.querySelector("#hubCards"); const ctl=R.querySelector(".v81f-hero .v81f-ctl"); if(ctl) ctl.insertAdjacentHTML("beforeend",u87Est(m,(R.querySelector(".v81f-core")||{}).outerHTML+(soul?soul.innerHTML:"")));
    return [...R.childNodes].map(n=>n.nodeType===1?n.outerHTML:(n.nodeType===3?esc(n.textContent):"")).join(""); }
  const full=fT(); const hero=u87Hero(full); const body=m==="s30"?u87Core30(d):u87Astro(d);
  return hero.replace(/(<div class="v81f-ctl">[\s\S]*?)(<\/div><\/section>)$/,(a,b,c)=>b+u87Est(m,m==="s30"?body:"")+c)+(d.goa_candidate?'<div class="card"><strong>果阿度假村日｜不安排景點</strong></div>':'')+body; }; })();
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81fmode],[data-u87jr]"); if(!b) return; ev.preventDefault(); ev.stopImmediatePropagation();
  safe(()=>{ if(b.dataset.u87jr!==undefined){ STATE.flowReadV81="brief"; v81fOpen.add("jr"); saveState(""); render("sub",{sub:"flow"}); setTimeout(()=>{ const x=document.getElementById("v81f-jr"); if(x) x.scrollIntoView({block:"start"}); },30); return; }
    const m=b.dataset.v81fmode; STATE.flowReadV81=["s30","brief","deep","astro"].indexOf(m)>-1?m:"brief"; if(m==="deep") v81fOpen.add("soul"); saveState(""); const y=window.scrollY; render("sub",{sub:"flow"}); const top=document.querySelector(".v81f-ctl"); window.scrollTo(0,top&&m==="s30"?Math.min(y,top.getBoundingClientRect().top+window.scrollY-80):y); },"閱讀模式"); },true);

/* =========================== 三本靈魂使用說明書：電子書 =========================== */
let u87BookTab="toc";
function u87B(w){ const b=v81BState(w); if(!b.v83){ b.opened=Object.assign({},b.opened||{},b.read||{}); b.done=b.done||{}; b.marks=b.marks||{}; b.v83=1; } b.opened=b.opened||{}; b.done=b.done||{}; b.marks=b.marks||{}; return b; }
function u87K(w,id){ return "book:"+w+":"+id; }
function u87Done(w,id){ const b=u87B(w); const r=(STATE.readProg||{})[u87K(w,id)]; return !!(b.done[id]||(r&&r.done)); }
function u87Pct(w,id){ const r=(STATE.readProg||{})[u87K(w,id)]; return r?Math.round((r.p||0)*100):0; }
function u87Who(w){ return w==="syn"?"shared":w; }
function u87NoteSid(w,id){ return "page:"+u87K(w,id); }
function u87Notes(w){ const N=STATE.v74Notes||{}; const out=[]; v81BChapters(w).forEach((c,i)=>KN_WHO.forEach(([k,l])=>{ const v=(N[k]||{})[u87NoteSid(w,c.id)]; if(v&&String(v).trim()) out.push({c,i,who:l,text:String(v)}); })); return out; }
function u87Hls(w){ return (Array.isArray(STATE.highlights)?STATE.highlights:[]).filter(h=>String(h.k).indexOf("book:"+w+":")===0); }
v81BShelf=function(){ return '<nav class="v81k-shelf" aria-label="三本靈魂使用說明書">'+["jun","zi","syn"].map(w=>{ const C=v81BChapters(w); const dn=C.filter(c=>u87Done(w,c.id)).length;
  return '<button class="v81k-cov" data-v81book="'+w+'" aria-current="'+(v81BookW===w)+'">'+V81K_COVER[w]+'<b>'+esc(V81K_NAME[w].replace("的靈魂使用說明書",""))+'</b><small>讀完 '+dn+' / '+C.length+' 章</small></button>'; }).join("")+'</nav>'; };
v81BCover=function(w){ const C=v81BChapters(w), b=u87B(w); const q=v81BookQ.trim().toLowerCase();
  const dn=C.filter(c=>u87Done(w,c.id)).length, seen=C.filter(c=>!u87Done(w,c.id)&&(b.opened[c.id]||u87Pct(w,c.id)>0)).length; const pct=C.length?Math.round(dn/C.length*100):0;
  const last=b.last!=null?C.find(c=>c.id===String(b.last)):null; const lastK=last?u87K(w,last.id):null; const lastPos=last?u87Pct(w,last.id):0;
  const F=(typeof v81R==="function")?v81R().fav:{}; const M=Object.keys(b.marks).filter(id=>C.some(c=>c.id===id)); const H=u87Hls(w), N=u87Notes(w);
  const match=c=>!q||[c.t,(c.basis||[]).join(" "),(c.paras||[]).join(" "),c.ask||"",(c.secs||[]).map(s=>s.h+s.p).join(" "),String(c.html||"").replace(/<[^>]+>/g," ")].join(" ").toLowerCase().indexOf(q)>-1;
  const nm=V81K_NAME[w].replace("的靈魂使用說明書","");
  const head='<section class="card u87-bk" aria-label="封面"><div class="cv" aria-hidden="true">'+V81K_COVER[w]+'</div><div><h2>'+esc(V81K_NAME[w])+'</h2><p class="en">THE JOURNEY OF SOUL & CONSCIOUSNESS</p>'
    +'<p class="au">'+(w==="syn"?'依兩人的合盤與「雙人靈魂與神聖關係」寫成':'依'+esc(nm)+'的本命星盤寫成')+'・象徵性的自我探索，不是預測</p>'
    +'<div class="u87-st"><span><b>'+C.length+'</b> 章'+(V81K_GOAL[w]>C.length?'（深化目標 '+V81K_GOAL[w]+' 章，之後分批補上）':'')+'</span><span>讀完 <b>'+dn+'</b></span><span>閱讀中・翻閱過 <b>'+seen+'</b></span><span>書籤 <b>'+M.length+'</b></span><span>重點 <b>'+H.length+'</b></span><span>筆記 <b>'+N.length+'</b></span></div>'
    +'<div class="v81k-prog"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-label="讀完的章節"><i style="width:'+pct+'%"></i></div><span>讀完 '+dn+' / '+C.length+' 章</span></div></div>'
    +'<div class="u87-go">'+(last?'<button class="primary" data-v81read="'+esc(lastK)+'">繼續閱讀：第 '+(C.indexOf(last)+1)+' 章'+(lastPos?'（讀到 '+lastPos+'%）':'')+'</button>':'')+(C[0]?'<button class="'+(last?'ghost':'primary')+'" data-v81book="'+w+':'+esc(C[0].id)+'">從第一章開始</button>':'')+'</div></section>';
  const tab=(k,l)=>'<button role="tab" aria-selected="'+(u87BookTab===k)+'" data-u87tab="'+k+'">'+l+'</button>';
  let body="";
  if(u87BookTab==="marks") body=M.length?M.map(id=>{ const c=C.find(x=>x.id===id); const i=C.indexOf(c); const m=b.marks[id]; return '<div class="u87-it"><b>第 '+(i+1)+' 章・'+esc(c.t)+'</b><small>書籤位置約 '+Math.round((m.y||0)*100)+'%・'+esc(v80DT(m.at))+'</small><div class="row"><button class="primary" data-u87jump="'+w+':'+esc(id)+'">跳到書籤</button><button class="ghost" data-u87unmark="'+w+':'+esc(id)+'">移除書籤</button></div></div>'; }).join(""):'<p class="muted">還沒有書籤。在章節裡按上方的「🔖 書籤」，會記住你讀到的位置。</p>';
  else if(u87BookTab==="hl") body=H.length?H.map(h=>{ const id=String(h.k).split(":")[2]; const c=C.find(x=>x.id===id); return '<div class="u87-it"><b>'+(c?'第 '+(C.indexOf(c)+1)+' 章・'+esc(c.t):esc(h.t))+'</b><blockquote>'+esc(h.text)+'</blockquote><div class="row"><button class="ghost" data-v81read="'+esc(h.k)+'">打開這一章</button></div></div>'; }).join(""):'<p class="muted">還沒有重點。在章節裡長按選取一段文字，下方會出現「畫重點」。</p>';
  else if(u87BookTab==="notes") body=N.length?N.map(x=>'<div class="u87-it"><b>第 '+(x.i+1)+' 章・'+esc(x.c.t)+'</b><small>'+esc(x.who)+'的筆記</small><p>'+esc(x.text)+'</p><div class="row"><button class="ghost" data-u87note="'+w+':'+esc(x.c.id)+'">打開章節筆記</button></div></div>').join(""):'<p class="muted">還沒有章節筆記。每一章最後都有筆記欄。</p>';
  else { let part="", toc=""; C.forEach((c,i)=>{ if(!match(c)) return; if(c.part!==part){ part=c.part; toc+='</ol><p class="u87-part">'+esc(part)+'</p><ol class="u87-toc">'; }
      const D=u87Done(w,c.id), p=u87Pct(w,c.id), op=b.opened[c.id];
      const st=D?['done','✓','讀完']:p>0?['prog',String(i+1),'讀到 '+p+'%']:op?['seen',String(i+1),'翻閱過']:['',String(i+1),'未讀'];
      const fl=(b.marks[c.id]?'🔖':'')+(u87Hls(w).some(h=>h.k===u87K(w,c.id))?'✎':'')+(F[u87K(w,c.id)]?'★':'');
      toc+='<li><button data-v81book="'+w+':'+esc(c.id)+'"><span class="n '+st[0]+'" aria-hidden="true">'+st[1]+'</span><span class="t">'+esc(c.t)+'<small>第 '+(i+1)+' 章・'+st[2]+'</small></span>'+(fl?'<span class="fl" aria-label="有書籤、重點或收藏">'+fl+'</span>':'')+'</button></li>'; });
    body=(toc?('<ol class="u87-toc">'+toc+'</ol>').replace('<ol class="u87-toc"></ol>',''):'<p class="muted">找不到符合「'+esc(v81BookQ)+'」的章節。</p>')
     +'<form class="v81k-q" id="v81kSearch" role="search"><input id="v81kQ" type="search" value="'+esc(v81BookQ)+'" placeholder="搜尋這本書的章節" aria-label="搜尋章節"><button type="submit">搜尋</button>'+(v81BookQ?'<button type="button" class="ghost" data-v81kq="clear">清除</button>':'')+'</form>'; }
  const legacy=b.read&&Object.keys(b.read).length?'<p class="muted" style="font-size:12px;margin:8px 0 0">舊版本把「打開過」記成「已讀」；這些章節現在標為「翻閱過」，資料都保留。讀到章節最後並停留 30 秒，或按「我讀完這章」，才算讀完。</p>':'';
  return head+'<section class="card" style="padding:12px 14px"><div class="u87-tabs" role="tablist" aria-label="這本書">'+tab("toc","目錄")+tab("marks","書籤（"+M.length+"）")+tab("hl","重點（"+H.length+"）")+tab("notes","筆記（"+N.length+"）")+'</div>'+body+legacy+'</section>'
   +(w==="syn"?'<details class="card v81l-fold"><summary>旅途共同篇章（22 天每日共同探索）</summary><p class="muted" style="font-size:13px">每一天的雙人共同探索文章，放在流日能量頁；點日期直接打開那一天的「共同」。</p><div class="row">'+FLOW_DAYS.map((d,i)=>'<button class="ghost" data-v81bkday="'+i+'">'+esc(d.date.slice(5).replace("-","/"))+'</button>').join("")+'</div></details>':'')
   +(w!=="syn"?'<details class="card v81l-fold" id="v81kChart"><summary>附錄：盤面資料（行星、宮位、相位、交點）</summary><div id="v81kChartBody"></div></details>':'')
   +'<p class="muted" style="font-size:12px">'+esc((typeof SOUL_BLUEPRINT!=="undefined"&&SOUL_BLUEPRINT.note)||"")+'</p>'; };
v81BChapter=function(w,id){ const C=v81BChapters(w); const i=C.findIndex(c=>c.id===String(id)); if(i<0){ v81BookCh=null; return v81BCover(w); } const c=C[i], p=C[i-1], n=C[i+1]; const k=u87K(w,c.id); const on=(typeof v81R==="function")&&v81R().fav[k]; const b=u87B(w);
  const body=c.paras?c.paras.map(x=>'<p>'+esc(x)+'</p>').join(""):c.secs?c.secs.map(s=>'<h3 style="margin:18px 0 0">'+esc(s.h)+'</h3><p>'+esc(s.p)+'</p>').join(""):(c.html||"");
  const who=w==="syn"?"both":w; const nH=u87Hls(w).filter(h=>h.k===k).length; const D=u87Done(w,c.id); const mk=!!b.marks[c.id];
  const N=STATE.v74Notes||{}; const own=u87Who(w);
  const notes='<section class="card u87-nt" id="u87Notes" aria-label="章節筆記"><h3 style="margin:4px 0 8px">章節筆記</h3>'+KN_WHO.map(([kw,l])=>'<details'+(kw===own?' open':'')+'><summary>'+l+'的筆記'+(((N[kw]||{})[u87NoteSid(w,c.id)])?'（已寫）':'')+'</summary><textarea data-v74note="'+kw+'|'+esc(u87NoteSid(w,c.id))+'" aria-label="'+l+'的章節筆記" placeholder="讀到這一章，'+l+'想到什麼？">'+esc(((N[kw]||{})[u87NoteSid(w,c.id)])||"")+'</textarea></details>').join("")+'<p class="muted" style="font-size:12px;margin:4px 0 0">自動儲存；也會出現在學習專區的「我的研究室」。</p></section>';
  return '<div class="v81r-bar" role="toolbar" aria-label="閱讀工具"><button data-v81book="'+w+'">‹ 目錄</button><span class="u86-pg'+(D?' done':'')+'" data-u86pg="1" role="status">'+(D?'✓ 已讀完':'已讀 '+u87Pct(w,c.id)+'%')+'</span>'
   +'<button class="ghost u87-mk" data-u87mark="'+w+':'+esc(c.id)+'" aria-pressed="'+mk+'">'+(mk?'🔖 已加書籤':'🔖 書籤')+'</button><button class="ghost" data-u86hls="1">重點（'+nH+'）</button>'
   +'<button class="ghost fav" data-v81fav="'+esc(k)+'" data-v81fav-t="'+esc(V81K_NAME[w].replace("的靈魂使用說明書","")+"・"+c.t)+'" aria-pressed="'+!!on+'">'+(on?'★ 已收藏此章':'☆ 收藏此章')+'</button></div>'
   +'<article class="card v81k-ch u87-ch"><span class="cn">第 '+(i+1)+' 章 / 共 '+C.length+' 章・'+esc(c.part)+'</span><span class="no" hidden>'+esc(V81K_NAME[w])+'</span><h2>'+esc(c.t)+'</h2>'
   +(c.basis?'<p class="basis"><strong>盤面依據：</strong>'+c.basis.map(esc).join("；")+'</p>':'')
   +'<div class="tx">'+body+'</div>'+(c.ask?'<p class="ask"><strong>探索提問：</strong>'+esc(c.ask)+'</p>':'')
   +'<p class="muted" style="font-size:12px">本章是依星盤資料寫成的象徵性自我探索，不是預測，也不代表對個人的必然描述。</p></article>'
   +notes
   +'<section class="card u87-end u86-no" aria-label="讀完這一章"><p>'+(D?'這一章已讀完。':'讀到這裡了嗎？讀完會記在目錄裡。')+'</p>'+(D?'<button class="ghost" data-u87done="'+w+':'+esc(c.id)+'|0">改回未讀完</button>':'<button class="primary" data-u87done="'+w+':'+esc(c.id)+'|1">我讀完這章</button>')+'</section>'
   +'<section class="card" style="padding:10px 14px"><h3 style="margin:4px 0">與每天的旅程連結</h3><div class="v81k-links"><button class="ghost" data-v81bkflow="'+who+'">今日流日能量</button><button class="ghost" data-v74go="idx:phil">宗教哲學</button><button class="ghost" data-flow-tab="alchemy">內在煉金術</button><button class="ghost" data-v80go="sub:journal">生命紀錄（雙人日誌）</button><button class="ghost" data-go="sub" data-sub="memorial">旅行生命紀念冊</button></div></section>'
   +'<nav class="v81r-pn" aria-label="上一章與下一章">'+(p?'<button data-v81book="'+w+':'+esc(p.id)+'"><small>‹ 上一章</small>'+esc(p.t)+'</button>':'<span></span>')+(n?'<button class="nx" data-v81book="'+w+':'+esc(n.id)+'"><small>下一章 ›</small>'+esc(n.t)+'</button>':'<button class="nx" data-v81book="'+w+'"><small>最後一章</small>回到目錄</button>')+'</nav>'; };
/* 打開章節：只記「閱讀位置」與「翻閱過」，不算讀完 */
v81BookPage=function(){ const w=v81BookW||"jun"; let main;
  if(v81BookCh!=null){ const b=u87B(w); const C=v81BChapters(w); if(C.some(c=>c.id===String(v81BookCh))&&(b.last!==v81BookCh||!b.opened[v81BookCh])){ b.last=v81BookCh; b.opened[v81BookCh]=true; saveState(""); } main=v81BChapter(w,v81BookCh); }
  else main=v81BCover(w);
  return backBar()+'<h2 class="v81-skip" style="margin:0 0 10px">靈魂使用說明書</h2>'+v81BShelf()+main
   +'<p class="muted" style="font-size:12px">本命星盤、行運與吠陀盤等完整資料仍在「占星學習」：<button class="ghost" data-v81astro="jun" style="min-height:36px">均大星盤</button><button class="ghost" data-v81astro="zi" style="min-height:36px">姿大星盤</button><button class="ghost" data-v81astro="syn" style="min-height:36px">雙人合盤</button></p>'; };
/* 讀到最後並停留 30 秒：同步成「讀完」 */
(function(){ const fM=u86Measure; u86Measure=function(){ fM(); const k=u86Trk.k; if(!k||k.indexOf("book:")!==0) return; const r=(STATE.readProg||{})[k]; if(!r||!r.done) return; const [,w,id]=k.split(":"); const b=u87B(w); if(!b.done[id]){ b.done[id]=r.doneAt||new Date().toISOString(); saveState("");
    const e=document.querySelector(".u87-end"); if(e) e.innerHTML='<p>這一章已讀完。</p><button class="ghost" data-u87done="'+w+':'+esc(id)+'|0">改回未讀完</button>'; } }; })();
function u87Scroll(y){ const h=document.documentElement; window.scrollTo(0,Math.max(0,y*(h.scrollHeight-window.innerHeight))); }
document.addEventListener("click",function(ev){ const t=ev.target.closest&&ev.target.closest("[data-u87tab],[data-u87mark],[data-u87unmark],[data-u87jump],[data-u87done],[data-u87note]"); if(!t) return; ev.preventDefault();
  safe(()=>{
    if(t.dataset.u87tab){ u87BookTab=t.dataset.u87tab; render("sub",{sub:"astro"}); return; }
    if(t.dataset.u87mark){ const [w,id]=t.dataset.u87mark.split(":"); const b=u87B(w); const prev=b.marks[id];
      if(prev) delete b.marks[id]; else { const h=document.documentElement; b.marks[id]={y:Math.round(Math.min(1,window.scrollY/Math.max(1,h.scrollHeight-window.innerHeight))*100)/100,at:new Date().toISOString()}; }
      if(saveState(prev?"已移除書籤":"已加書籤，記住這個位置")===false){ if(prev) b.marks[id]=prev; else delete b.marks[id]; return; }
      t.setAttribute("aria-pressed",String(!prev)); t.textContent=prev?"🔖 書籤":"🔖 已加書籤"; return; }
    if(t.dataset.u87unmark){ const [w,id]=t.dataset.u87unmark.split(":"); const b=u87B(w); const prev=b.marks[id]; delete b.marks[id]; if(saveState("已移除書籤")===false){ b.marks[id]=prev; return; } render("sub",{sub:"astro"}); return; }
    if(t.dataset.u87jump){ const [w,id]=t.dataset.u87jump.split(":"); const m=u87B(w).marks[id]; v81BookOpen(w+":"+id); setTimeout(()=>u87Scroll(m?m.y:0),40); return; }
    if(t.dataset.u87note){ const [w,id]=t.dataset.u87note.split(":"); v81BookOpen(w+":"+id); setTimeout(()=>{ const n=document.getElementById("u87Notes"); if(n){ n.scrollIntoView({block:"start"}); const ta=n.querySelector("details[open] textarea")||n.querySelector("textarea"); if(ta) try{ ta.focus({preventScroll:true}); }catch(e){} } },40); return; }
    if(t.dataset.u87done){ const [wi,on]=t.dataset.u87done.split("|"); const [w,id]=wi.split(":"); const b=u87B(w); const k=u87K(w,id); STATE.readProg=STATE.readProg||{}; const R=STATE.readProg; const pv=[b.done[id],R[k]?JSON.stringify(R[k]):null];
      if(on==="1"){ b.done[id]=new Date().toISOString(); const r=R[k]||(R[k]={p:0,t:V81K_NAME[w].replace("的靈魂使用說明書","")+"・"+((v81BChapters(w).find(c=>c.id===id)||{}).t||"")}); r.done=true; r.doneAt=b.done[id]; r.manual=true; r.p=Math.max(r.p||0,1); }
      else { delete b.done[id]; if(R[k]){ delete R[k].done; delete R[k].doneAt; delete R[k].manual; } }
      if(saveState(on==="1"?"這一章已讀完":"已改回未讀完")===false){ if(pv[0]) b.done[id]=pv[0]; else delete b.done[id]; if(pv[1]) R[k]=JSON.parse(pv[1]); else delete R[k]; return; }
      const y=window.scrollY; render("sub",{sub:"astro"}); window.scrollTo(0,y); return; }
  },"靈魂使用說明書"); });
