/* ===== V8.1 第三批｜三本靈魂使用說明書（均大、姿大、共同）
   三本獨立專書封面；目錄、搜尋、閱讀進度、收藏、上一章、下一章、繼續閱讀。一次只打開一章。
   章節內容沿用既有資料（不另外生成）。深化目標：均大 36 章、姿大 36 章、共同 18 章，目前章數照實標示。
   所有章節都連到每日流日、宗教哲學、內在煉金術與生命紀錄。內容是象徵性的自我探索，不是預測。 */
document.head.insertAdjacentHTML("beforeend",'<style>'
 +'.v81k-shelf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 14px}'
 +'.v81k-cov{display:flex;flex-direction:column;padding:0;border-radius:14px;overflow:hidden;border:2px solid transparent;background:#fff;text-align:left;color:#262626;box-shadow:0 1px 0 #EFE4D2;min-height:0}.v81k-cov[aria-current="true"]{border-color:#B54708}.v81k-cov svg{display:block;width:100%;height:auto;aspect-ratio:3/4}.v81k-cov b{padding:6px 8px 0;font-size:13.5px;line-height:1.3}.v81k-cov small{padding:0 8px 8px;font-size:11.5px;color:#6B5F52}'
 +'.v81k-head{padding:14px}.v81k-head h2{margin:0;font-family:"Noto Serif TC",serif}.v81k-head .sub{font-size:13px;color:#6B5F52;margin:2px 0 8px}.v81k-prog{display:flex;align-items:center;gap:10px;margin:8px 0}.v81k-prog .bar{flex:1;margin:0}.v81k-prog span{font-size:13px;color:#6B5F52;white-space:nowrap}'
 +'.v81k-q{display:flex;gap:8px;margin:10px 0 2px}.v81k-q input{flex:1;min-width:0;min-height:44px;border-radius:12px}'
 +'.v81k-toc{list-style:none;margin:0;padding:0}.v81k-toc li{border-top:1px solid #EFE4D2}.v81k-toc li:first-child{border-top:0}.v81k-toc button{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:6px 2px;border:0;background:none;box-shadow:none;text-align:left;color:#262626;border-radius:0}'
 +'.v81k-toc .n{flex:none;width:30px;height:30px;border-radius:15px;display:flex;align-items:center;justify-content:center;font-size:13px;background:#FFF8EF;border:1px solid #EFE4D2;color:#165B45}.v81k-toc .n.rd{background:#165B45;color:#fff;border-color:#165B45}.v81k-toc .t{flex:1;min-width:0;font-size:15px;line-height:1.45}.v81k-toc .t small{display:block;font-size:12px;color:#6B5F52}.v81k-toc .f{flex:none;color:#B54708}'
 +'.v81k-part{font-size:13px;color:#B54708;font-weight:700;margin:14px 0 4px}'
 +'.v81k-ch{padding:16px}.v81k-ch .no{font-size:12px;color:#B54708;font-weight:700}.v81k-ch h2{margin:4px 0 10px;font-family:"Noto Serif TC",serif;line-height:1.4}.v81k-ch .basis{font-size:13px;color:#6B5F52;line-height:1.7;background:#FFF8EF;border-radius:12px;padding:8px 12px}.v81k-ch .tx p{font-size:16px;line-height:1.95;margin:12px 0}.v81k-ch .ask{border-left:3px solid #E7AB45;padding:4px 0 4px 12px;margin:14px 0;font-size:15px;line-height:1.8}'
 +'body.big .v81k-ch .tx p{font-size:18px}'
 +'.v81k-links{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.v81k-links button{min-height:40px;border-radius:20px;font-size:13.5px}'
 +'body.dark .v81k-cov{background:var(--card);color:var(--text);box-shadow:none}body.dark .v81k-cov small,body.dark .v81k-head .sub,body.dark .v81k-prog span,body.dark .v81k-toc .t small{color:#BFB2A0}body.dark .v81k-toc li{border-color:var(--line)}body.dark .v81k-toc button{color:var(--text)}body.dark .v81k-toc .n{background:#22352f;border-color:var(--line);color:var(--text)}body.dark .v81k-toc .n.rd{background:var(--amber);color:#1b1b1b}body.dark .v81k-ch .basis{background:#22352f;color:#D9CDBB}'
 +'</style>');

/* 三張不同的原創封面（不共用同一張插畫） */
const V81K_COVER={
 jun:'<svg viewBox="0 0 120 160" aria-hidden="true"><rect width="120" height="160" fill="#165B45"/><circle cx="60" cy="62" r="26" fill="none" stroke="#E7AB45" stroke-width="2"/><circle cx="60" cy="62" r="9" fill="#E7AB45"/>'+Array.from({length:12},(_,i)=>{ const a=i*Math.PI/6; return '<line x1="'+(60+Math.cos(a)*32).toFixed(1)+'" y1="'+(62+Math.sin(a)*32).toFixed(1)+'" x2="'+(60+Math.cos(a)*40).toFixed(1)+'" y2="'+(62+Math.sin(a)*40).toFixed(1)+'" stroke="#E7AB45" stroke-width="1.5"/>'; }).join("")+'<path d="M30 112h60M60 104v16M38 112l-6 10h12zM82 112l-6 10h12z" stroke="#FFF8EF" stroke-width="1.4" fill="none"/><text x="60" y="146" text-anchor="middle" font-size="11" fill="#FFF8EF" font-family="serif">均大</text></svg>',
 zi:'<svg viewBox="0 0 120 160" aria-hidden="true"><rect width="120" height="160" fill="#7A2E1F"/><circle cx="60" cy="64" r="30" fill="#F3D6A4"/><circle cx="72" cy="56" r="28" fill="#7A2E1F"/>'+[[24,30],[94,40],[30,100],[90,104],[60,22]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="1.6" fill="#F3D6A4"/>').join("")+'<path d="M36 120q24-14 48 0" stroke="#E7AB45" stroke-width="1.6" fill="none"/><path d="M42 128q18-10 36 0" stroke="#E7AB45" stroke-width="1.2" fill="none"/><text x="60" y="148" text-anchor="middle" font-size="11" fill="#FFF8EF" font-family="serif">姿大</text></svg>',
 syn:'<svg viewBox="0 0 120 160" aria-hidden="true"><rect width="120" height="160" fill="#2E3F5C"/><circle cx="48" cy="68" r="26" fill="none" stroke="#E7AB45" stroke-width="2"/><circle cx="72" cy="68" r="26" fill="none" stroke="#F3D6A4" stroke-width="2"/><path d="M60 46a26 26 0 0 1 0 44a26 26 0 0 1 0-44z" fill="#E7AB45" opacity=".35"/><path d="M34 118h52" stroke="#F3D6A4" stroke-width="1.2"/><text x="60" y="146" text-anchor="middle" font-size="11" fill="#FFF8EF" font-family="serif">共同</text></svg>'};
const V81K_NAME={jun:"均大的靈魂使用說明書",zi:"姿大的靈魂使用說明書",syn:"共同的靈魂使用說明書"};
const V81K_GOAL={jun:36,zi:36,syn:18};
let v81BookW=null, v81BookCh=null, v81BookQ="";
function v81BState(w){ STATE.bookV81=(STATE.bookV81&&typeof STATE.bookV81==="object")?STATE.bookV81:{}; const b=STATE.bookV81[w]=STATE.bookV81[w]||{}; if(!b.read||typeof b.read!=="object") b.read={}; return b; }
/* 章節：均大與姿大來自本命靈魂藍圖；共同來自雙人合盤與「雙人靈魂與神聖關係」既有文章；22 天的每日共同探索以連結呈現 */
function v81BChapters(w){
  if(w==="jun"||w==="zi"){ const B=SOUL_BLUEPRINT[w]; return B.sections.map((s,i)=>({id:String(i),part:"本命靈魂藍圖",t:s.q,basis:s.basis,paras:[s.text],ask:s.ask})); }
  const out=[]; try{ const t=document.createElement("template"); t.innerHTML=synPage(); [...t.content.querySelectorAll(".card")].forEach((c,i)=>{ const h=c.querySelector("h3,h2"); out.push({id:"syn"+i,part:"雙人星盤（資料章）",t:h?h.textContent.trim():"雙人合盤",html:(h?c.innerHTML.replace(h.outerHTML,""):c.innerHTML)}); }); }catch(e){}
  const S=(typeof SOUL_SYSTEMS!=="undefined")?SOUL_SYSTEMS.find(s=>s.id==="s11"):null; if(S) S.articles.forEach(a=>out.push({id:a.id,part:"雙人靈魂與神聖關係",t:a.title,secs:a.sections}));
  return out; }
function v81BookKey(){ return (currentSub2==="astro"&&v81BookW&&v81BookCh!=null)?"book:"+v81BookW+":"+v81BookCh:null; }
function v81BookOpen(a){ const [w,ch]=String(a).split(":"); if(!V81K_NAME[w]) return; v81BookW=w; v81BookCh=(ch==null||ch==="")?null:ch; v81BookQ=""; astroSub="book"; if(currentTab==="sub"&&currentSub2==="astro"){ render("sub",{sub:"astro"}); window.scrollTo(0,0); } else setTab("sub",{sub:"astro"}); }
function v81BShelf(){ return '<nav class="v81k-shelf" aria-label="三本靈魂使用說明書">'+["jun","zi","syn"].map(w=>{ const C=v81BChapters(w), b=v81BState(w); const rd=C.filter(c=>b.read[c.id]).length;
  return '<button class="v81k-cov" data-v81book="'+w+'" aria-current="'+(v81BookW===w)+'">'+V81K_COVER[w]+'<b>'+esc(V81K_NAME[w].replace("的靈魂使用說明書",""))+'</b><small>已讀 '+rd+' / '+C.length+' 章</small></button>'; }).join("")+'</nav>'; }
function v81BCover(w){ const C=v81BChapters(w), b=v81BState(w); const rd=C.filter(c=>b.read[c.id]).length; const pct=C.length?Math.round(rd/C.length*100):0; const q=v81BookQ.trim().toLowerCase();
  const last=b.last!=null?C.find(c=>c.id===String(b.last)):null; const F=(typeof v81R==="function")?v81R().fav:{};
  const match=c=>!q||[c.t,(c.basis||[]).join(" "),(c.paras||[]).join(" "),c.ask||"",(c.secs||[]).map(s=>s.h+s.p).join(" "),String(c.html||"").replace(/<[^>]+>/g," ")].join(" ").toLowerCase().indexOf(q)>-1;
  let part="", toc=""; C.forEach((c,i)=>{ if(!match(c)) return; if(c.part!==part){ part=c.part; toc+='</ol><div class="v81k-part">'+esc(part)+'</div><ol class="v81k-toc">'; }
    toc+='<li><button data-v81book="'+w+':'+esc(c.id)+'"><span class="n'+(b.read[c.id]?' rd':'')+'" aria-label="'+(b.read[c.id]?'已讀':'未讀')+'">'+(b.read[c.id]?'✓':(i+1))+'</span><span class="t">'+esc(c.t)+'</span>'+(F["book:"+w+":"+c.id]?'<span class="f" aria-label="已收藏">★</span>':'')+'</button></li>'; });
  toc=(toc?('<ol class="v81k-toc">'+toc+'</ol>').replace('<ol class="v81k-toc"></ol>',''):'<p class="muted">找不到符合「'+esc(v81BookQ)+'」的章節。</p>');
  const goal=V81K_GOAL[w]; const N=w==="syn"?"":(SOUL_BLUEPRINT[w]&&SOUL_BLUEPRINT[w].summary)||"";
  return '<section class="card v81k-head"><h2>'+esc(V81K_NAME[w])+'</h2><p class="sub">The Journey of Soul & Consciousness・目前 '+C.length+' 章（深化目標 '+goal+' 章，之後分批補上）</p>'
   +(N?'<p style="font-size:15px;line-height:1.8">'+esc(N)+'</p>':'')
   +'<div class="v81k-prog"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-label="閱讀進度"><i style="width:'+pct+'%"></i></div><span>已讀 '+rd+' / '+C.length+' 章</span></div>'
   +'<div class="row">'+(last?'<button class="primary" data-v81book="'+w+':'+esc(last.id)+'">繼續閱讀：'+esc(last.t)+'</button>':(C[0]?'<button class="primary" data-v81book="'+w+':'+esc(C[0].id)+'">從第一章開始</button>':''))+'</div>'
   +'<form class="v81k-q" id="v81kSearch" role="search"><input id="v81kQ" type="search" value="'+esc(v81BookQ)+'" placeholder="搜尋這本書的章節" aria-label="搜尋章節"><button type="submit">搜尋</button>'+(v81BookQ?'<button type="button" class="ghost" data-v81kq="clear">清除</button>':'')+'</form></section>'
   +'<section class="card" style="padding:6px 14px 10px"><h3 style="margin:8px 0 0">目錄</h3>'+toc+'</section>'
   +(w==="syn"?'<details class="card v81l-fold"><summary>旅途共同篇章（22 天每日共同探索）</summary><p class="muted" style="font-size:13px">每一天的雙人共同探索文章，放在流日能量頁；點日期直接打開那一天的「共同」。</p><div class="row">'+FLOW_DAYS.map((d,i)=>'<button class="ghost" data-v81bkday="'+i+'">'+esc(d.date.slice(5).replace("-","/"))+'</button>').join("")+'</div></details>':'')
   +(w!=="syn"?'<details class="card v81l-fold" id="v81kChart"><summary>附錄：盤面資料（行星、宮位、相位、交點）</summary><div id="v81kChartBody"></div></details>':'')
   +'<p class="muted" style="font-size:12px">'+esc((typeof SOUL_BLUEPRINT!=="undefined"&&SOUL_BLUEPRINT.note)||"")+'</p>'; }
function v81BChapter(w,id){ const C=v81BChapters(w); const i=C.findIndex(c=>c.id===String(id)); if(i<0){ v81BookCh=null; return v81BCover(w); } const c=C[i], p=C[i-1], n=C[i+1]; const k="book:"+w+":"+c.id; const on=(typeof v81R==="function")&&v81R().fav[k];
  const body=c.paras?c.paras.map(x=>'<p>'+esc(x)+'</p>').join(""):c.secs?c.secs.map(s=>'<h3 style="margin:18px 0 0">'+esc(s.h)+'</h3><p>'+esc(s.p)+'</p>').join(""):(c.html||"");
  const who=w==="syn"?"both":w;
  return '<div class="v81r-bar" role="toolbar" aria-label="閱讀工具"><button data-v81book="'+w+'">‹ 目錄</button><span class="muted" style="font-size:13px">第 '+(i+1)+' / '+C.length+' 章</span><button class="ghost fav" data-v81fav="'+esc(k)+'" data-v81fav-t="'+esc(V81K_NAME[w].replace("的靈魂使用說明書","")+"・"+c.t)+'" aria-pressed="'+!!on+'">'+(on?'★ 已收藏此章':'☆ 收藏此章')+'</button></div>'
   +'<article class="card v81k-ch"><span class="no">'+esc(V81K_NAME[w])+'・'+esc(c.part)+'</span><h2>'+esc(c.t)+'</h2>'
   +(c.basis?'<p class="basis"><strong>盤面依據：</strong>'+c.basis.map(esc).join("；")+'</p>':'')
   +'<div class="tx">'+body+'</div>'+(c.ask?'<p class="ask"><strong>探索提問：</strong>'+esc(c.ask)+'</p>':'')
   +'<p class="muted" style="font-size:12px">本章是依星盤資料寫成的象徵性自我探索，不是預測，也不代表對個人的必然描述。</p></article>'
   +'<section class="card" style="padding:10px 14px"><h3 style="margin:4px 0">與每天的旅程連結</h3><div class="v81k-links"><button class="ghost" data-v81bkflow="'+who+'">今日流日能量</button><button class="ghost" data-v74go="idx:phil">宗教哲學</button><button class="ghost" data-flow-tab="alchemy">內在煉金術</button><button class="ghost" data-v80go="sub:journal">生命紀錄（雙人日誌）</button><button class="ghost" data-go="sub" data-sub="memorial">旅行生命紀念冊</button></div></section>'
   +'<nav class="v81r-pn" aria-label="上一章與下一章">'+(p?'<button data-v81book="'+w+':'+esc(p.id)+'"><small>‹ 上一章</small>'+esc(p.t)+'</button>':'<span></span>')+(n?'<button class="nx" data-v81book="'+w+':'+esc(n.id)+'"><small>下一章 ›</small>'+esc(n.t)+'</button>':'<button class="nx" data-v81book="'+w+'"><small>讀完了</small>回到目錄</button>')+'</nav>'; }
function v81BookPage(){ const w=v81BookW||"jun"; let main;
  if(v81BookCh!=null){ const b=v81BState(w); const C=v81BChapters(w); if(C.some(c=>c.id===String(v81BookCh))){ if(!b.read[v81BookCh]||b.last!==v81BookCh){ b.read[v81BookCh]=true; b.last=v81BookCh; saveState(""); } } main=v81BChapter(w,v81BookCh); }
  else main=v81BCover(w);
  return backBar()+'<h2 class="v81-skip" style="margin:0 0 10px">靈魂使用說明書</h2>'+v81BShelf()+main
   +'<p class="muted" style="font-size:12px">本命星盤、行運與吠陀盤等完整資料仍在「占星學習」：<button class="ghost" data-v81astro="jun" style="min-height:36px">均大星盤</button><button class="ghost" data-v81astro="zi" style="min-height:36px">姿大星盤</button><button class="ghost" data-v81astro="syn" style="min-height:36px">雙人合盤</button></p>'; }
/* 舊入口（均大／姿大靈魂藍圖）直接打開新的專書；占星學習的其他分頁不變 */
(function(){ const fA=renderSub; renderSub=function(key){ if(key==="astro"){ if(astroSub==="bp_jun"||astroSub==="bp_zi"){ v81BookW=astroSub==="bp_jun"?"jun":"zi"; v81BookCh=null; astroSub="book"; } if(astroSub==="book"){ currentSub2=key; return safe(()=>v81BookPage(),"靈魂使用說明書"); } } return fA(key); }; })();
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81book],[data-v81bkday],[data-v81bkflow],[data-v81kq]"); if(!b) return; ev.preventDefault();
  safe(()=>{ if(b.dataset.v81book){ v81BookOpen(b.dataset.v81book); return; }
    if(b.dataset.v81bkday!==undefined){ flowDayIdx=Number(b.dataset.v81bkday)||0; flowWho="both"; flowTab="today"; const d=FLOW_DAYS[flowDayIdx]; if(d) v80SetDate(d.date); if(typeof v81fOpen!=="undefined") v81fOpen.add("soul"); setTab("sub",{sub:"flow"}); return; }
    if(b.dataset.v81bkflow){ flowWho=b.dataset.v81bkflow; flowTab="today"; if(typeof v81fOpen!=="undefined") v81fOpen.add("soul"); setTab("sub",{sub:"flow"}); return; }
    if(b.dataset.v81kq==="clear"){ v81BookQ=""; render("sub",{sub:"astro"}); } },"靈魂使用說明書"); });
document.addEventListener("submit",function(ev){ const f=ev.target; if(!f||f.id!=="v81kSearch") return; ev.preventDefault(); v81BookQ=((document.getElementById("v81kQ")||{}).value||"").trim(); render("sub",{sub:"astro"}); const i=document.getElementById("v81kQ"); if(i) i.focus(); });
/* 附錄的盤面資料：點開時才產生 */
document.addEventListener("toggle",function(ev){ const t=ev.target; if(!t||t.id!=="v81kChart"||!t.open) return; const box=document.getElementById("v81kChartBody"); if(!box||box.innerHTML) return;
  try{ const tp=document.createElement("template"); tp.innerHTML=blueprintPage(v81BookW||"jun"); const det=[...tp.content.children].find(x=>x.tagName==="DETAILS"); box.innerHTML=det?det.innerHTML.replace(/<summary>[\s\S]*?<\/summary>/,""):""; }catch(e){ box.textContent="盤面資料暫時無法顯示。"; } },true);
