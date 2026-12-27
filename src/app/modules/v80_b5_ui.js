/* ===== V8.0 第五批｜介面：圖鑑與專題頁、法器圖像式解剖、全站知識搜尋、學院整合、神祇導遊提問、神廟延伸學習 ===== */
document.head.insertAdjacentHTML("beforeend",'<style>'
 +'.v85-tag{display:inline-block;font-size:11px;padding:1px 7px;border-radius:9px;margin-right:4px;background:#EFE4D2;color:#5B4636}'
 +'.v85-tag.k-歷史{background:#E3ECF0;color:#2E5266}.v85-tag.k-宗教傳統{background:#FBE3D6;color:#8A3A14}.v85-tag.k-經典{background:#F3E2C4;color:#6B4A12}.v85-tag.k-現代詮釋{background:#E9E3F3;color:#4E3A73}.v85-tag.k-學術{background:#E2EFE6;color:#1F5A3A}.v85-tag.k-比較,.v85-tag.k-方法{background:#F0E9DC;color:#5B4636}.v85-tag.k-神話{background:#FDE7E7;color:#8A2B2B}'
 +'.v85-it{border-top:1px solid var(--line,#E6DCCB);padding:10px 0}.v85-it:first-child{border-top:0}.v85-it h3{margin:0 0 2px;font-size:16px}.v85-it p{margin:4px 0;line-height:1.75;font-size:14px}'
 +'.v85-dl{display:grid;grid-template-columns:5.5em minmax(0,1fr);gap:4px 10px;font-size:14px;line-height:1.7;margin:6px 0}.v85-dl dt{font-weight:700;color:var(--muted,#6B5F52)}.v85-dl dd{margin:0}'
 +'.v85-ana{width:100%;max-width:440px;height:auto;display:block;margin:6px auto;background:#FFF8EF;border-radius:12px}'
 +'.v85-tb{width:100%;border-collapse:collapse;font-size:13px}.v85-tb th,.v85-tb td{border:1px solid var(--line,#E6DCCB);padding:5px 6px;text-align:left;vertical-align:top}.v85-tb th{background:#F7EFE2}'
 +'#v85SearchIn{width:100%;font-size:16px;padding:10px 12px;border-radius:12px;border:1px solid var(--line,#D9CBB4)}#v85SearchOut .kn-link{margin:3px 4px 3px 0}'
 +'.v85-qs li{margin:6px 0;line-height:1.6}.v85-qs .en{display:block;color:var(--muted,#6B5F52);font-size:13px}'
 +'body.dark .v85-tag{background:#3A3328;color:#F3E2C4}body.dark .v85-tb th{background:#2E2820}'
 +'</style>');
const V85_KIND={plant:"神聖植物",imp:"宗教法器",art:"文物",topic:"專題"};
Object.assign(KDB_TYPES,{plt:"神聖植物",imp:"宗教法器",art:"文物",tpc:"專題"});
function v85Coll(kind){ return kind==="plant"?V85_PLANTS:kind==="imp"?V85_IMPS:kind==="art"?V85_ARTS:V85_TOPICS; }
function v85Find(kind,id){ return v85Coll(kind).find(x=>x.id===id)||null; }
const V85_PFX={plant:"plt",imp:"imp",art:"art",topic:"tpc"};
function v85Tag(k){ return '<span class="v85-tag k-'+esc(k)+'">'+esc(k)+'</span>'; }

/* ---- 法器的圖像式解剖（原創示意，不是任何寺院法器的複製） ---- */
const V85_ANA={
 trishula:{d:'<path d="M120 200 V44" stroke="#8A6E4B" stroke-width="6" stroke-linecap="round"/><path d="M120 64 V20 M120 64 q-32 0 -32 -32 M120 64 q32 0 32 -32" stroke="#8A6E4B" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M112 24 l8 -14 l8 14z M80 34 l8 -14 l8 14z M144 34 l8 -14 l8 14z" fill="#8A6E4B"/><path d="M108 78 h24 l-12 12z M108 100 h24 l-12 -12z" fill="#C98E5C" stroke="#7A4E2D"/>',pts:[[120,14],[86,40],[134,90],[120,170]]},
 vajra:{d:'<circle cx="120" cy="105" r="11" fill="#E7AB45" stroke="#8A6E4B"/>'+[-1,1].map(s=>'<ellipse cx="'+(120+s*18)+'" cy="105" rx="7" ry="13" fill="#F3E2C4" stroke="#8A6E4B"/><path d="M'+(120+s*26)+' 105 H'+(120+s*78)+' M'+(120+s*26)+' 95 q'+(s*30)+' -24 '+(s*52)+' 10 M'+(120+s*26)+' 115 q'+(s*30)+' 24 '+(s*52)+' -10 M'+(120+s*26)+' 100 q'+(s*26)+' -12 '+(s*52)+' 5 M'+(120+s*26)+' 110 q'+(s*26)+' 12 '+(s*52)+' -5" stroke="#C9A06B" stroke-width="3" fill="none"/><circle cx="'+(120+s*30)+'" cy="105" r="5" fill="#B5642A"/>').join(""),pts:[[120,105],[102,86],[150,92],[196,105]]},
 ghanta:{d:'<path d="M80 188 q0 -72 40 -92 q40 20 40 92z" fill="#C9A06B" stroke="#8A6E4B" stroke-width="2"/><rect x="114" y="46" width="12" height="52" rx="4" fill="#B5642A"/><circle cx="120" cy="86" r="7" fill="#F3E2C4" stroke="#8A6E4B"/><path d="M120 46 V22 M120 46 q-12 -4 -10 -20 M120 46 q12 -4 10 -20" stroke="#8A6E4B" stroke-width="3" fill="none"/><path d="M84 176 h72" stroke="#8A6E4B" stroke-width="2"/><circle cx="120" cy="194" r="6" fill="#7A4E2D"/>',pts:[[120,24],[120,86],[96,150],[120,194]]},
 padma:{d:'<path d="M120 182 V112" stroke="#2E7D5B" stroke-width="5"/>'+[-60,-30,0,30,60].map(a=>'<ellipse cx="120" cy="80" rx="13" ry="34" transform="rotate('+a+' 120 108)" fill="#F7B6C8" stroke="#C0607A" stroke-width="1.5"/>').join("")+'<ellipse cx="120" cy="74" rx="14" ry="7" fill="#E7AB45"/><path d="M60 196 q60 -22 120 0 q-60 10 -120 0z" fill="#F2A7B8" stroke="#C0607A"/>',pts:[[82,86],[120,70],[120,150],[120,196]]},
 shankha:{d:'<path d="M58 84 q8 -26 44 -14 q62 12 82 42 q-12 42 -64 42 q-52 0 -62 -42z" fill="#F3E2C4" stroke="#8A6E4B" stroke-width="2"/><path d="M58 84 q-10 -6 -6 -16 q10 -8 18 2" stroke="#8A6E4B" stroke-width="2" fill="#F3E2C4"/><path d="M80 98 q30 -10 60 6 M86 118 q30 -6 58 4" stroke="#C9A06B" stroke-width="2" fill="none"/><path d="M182 112 q-8 24 -44 34" stroke="#C98E5C" stroke-width="7" fill="none" stroke-linecap="round"/>',pts:[[176,128],[56,70],[112,104]]},
 damaru:{d:'<path d="M78 50 h84 l-42 56z M78 162 h84 l-42 -56z" fill="#C98E5C" stroke="#7A4E2D" stroke-width="2"/><path d="M78 50 h84 M78 162 h84" stroke="#F3E2C4" stroke-width="4"/><path d="M120 106 q30 -6 52 -12 M120 106 q-30 6 -52 12" stroke="#7A4E2D" stroke-width="2" fill="none"/><circle cx="174" cy="94" r="5" fill="#B5302A"/><circle cx="66" cy="118" r="5" fill="#B5302A"/>',pts:[[120,46],[120,106],[176,94]]}
};
function v85AnaSvg(it){ const A=V85_ANA[it.svg]; if(!A) return "";
  return '<svg class="v85-ana" viewBox="0 0 340 210" role="img" aria-label="'+esc(it.zh)+'的圖像式解剖（原創示意）">'+A.d
   +A.pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="10" fill="#B54708" opacity=".92"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">'+(i+1)+'</text>').join("")
   +it.parts.map((p,i)=>'<text x="222" y="'+(40+i*34)+'" font-size="14" font-weight="700" fill="#262626">'+(i+1)+'．'+esc(p[0])+'</text>').join("")+'</svg>'
   +'<ol class="bv-mini" style="font-size:14px;line-height:1.7">'+it.parts.map(p=>'<li><strong>'+esc(p[0])+'</strong>：'+esc(p[1])+'</li>').join("")+'</ol><p class="muted" style="font-size:12px">原創示意圖解｜以簡單圖形標出各部位，不是任何寺院法器的複製；各部位的意義依傳統而異。</p>'; }

/* ---- 景點連結與資料庫 ---- */
function v85SiteBtns(keys){ return (keys||[]).filter(k=>DATA.attractions[k]).map(k=>{ const st=kdbPlaceStatus(k); return '<button class="kn-link" data-v74ent="pla:'+k+'">'+esc(DATA.attractions[k].zh)+(st.dates.length?'（'+st.dates.map(kdbMd).join("、")+'）':'')+'</button>'; }).join(""); }
(function(){ const fB=kdbBuild; kdbBuild=function(){ if(KDB) return KDB; const E=fB();
  const add=(id,o)=>{ E[id]=Object.assign({id,type:id.split(":")[0],links:new Set()},o); };
  const link=(a,b)=>{ if(E[a]&&E[b]&&a!==b){ E[a].links.add(b); E[b].links.add(a); } };
  const kid=c=>KDB_KN2SCR[c]?"scr:"+KDB_KN2SCR[c]:"kn:"+c;
  V85_PLANTS.forEach(x=>{ add("plt:"+x.id,{zh:x.zh,o:x.en+"・"+x.la,d:x.rel,b5:"plant:"+x.id}); x.kn.forEach(c=>link("plt:"+x.id,kid(c))); x.sites.forEach(s=>link("plt:"+x.id,"pla:"+s)); });
  V85_IMPS.forEach(x=>{ add("imp:"+x.id,{zh:x.zh,o:x.en+"・"+x.sa,d:x.mean,b5:"imp:"+x.id}); x.kn.forEach(c=>link("imp:"+x.id,kid(c))); x.sites.forEach(s=>link("imp:"+x.id,"pla:"+s)); });
  V85_ARTS.forEach(x=>{ add("art:"+x.id,{zh:x.zh,o:x.en+"・"+x.date,d:x.what,b5:"art:"+x.id}); x.kn.forEach(c=>link("art:"+x.id,kid(c))); link("art:"+x.id,"pla:"+x.site); });
  V85_TOPICS.forEach(x=>{ add("tpc:"+x.id,{zh:x.zh,o:x.en,d:x.secs[0][1],b5:"topic:"+x.id}); x.kn.forEach(c=>link("tpc:"+x.id,kid(c))); x.sites.forEach(s=>link("tpc:"+x.id,"pla:"+s)); link("tpc:"+x.id,"ac:"+x.acad); });
  return E; }; })();

/* ---- 圖鑑與專題頁 ---- */
let v85Kind="plant";
function v85PlantCard(x,full){ return '<div class="v85-it" id="v85-plant-'+x.id+'"><h3>'+esc(x.zh)+' <span class="muted" style="font-size:13px;font-weight:400">'+esc(x.en)+'・'+esc(x.sa)+'・<i>'+esc(x.la)+'</i></span></h3>'
  +'<dl class="v85-dl"><dt>怎麼認</dt><dd>'+esc(x.look)+'</dd>'+(x.hist?'<dt>歷史</dt><dd>'+v85Tag("歷史")+esc(x.hist)+'</dd>':'')+'<dt>宗教故事</dt><dd>'+v85Tag("宗教傳統")+esc(x.rel)+'</dd><dt>哪裡看</dt><dd>'+esc(x.where)+'</dd>'+(x.care?'<dt>提醒</dt><dd>'+esc(x.care)+'</dd>':'')+'</dl>'
  +(full?'<div class="row">'+v85SiteBtns(x.sites)+'<button class="ghost kn-link" data-v74ent="plt:'+x.id+'">知識關聯</button></div>'+knBtns("b5-plant-"+x.id):'<div class="row"><button class="ghost kn-link" data-v74go="b5:plant:'+x.id+'">完整頁與景點</button></div>')+'</div>'; }
function v85ImpCard(x,full){ return '<div class="v85-it" id="v85-imp-'+x.id+'"><h3>'+esc(x.zh)+' <span class="muted" style="font-size:13px;font-weight:400">'+esc(x.en)+'・'+esc(x.sa)+'</span></h3>'+(full&&x.parts?v85AnaSvg(x):'')
  +'<dl class="v85-dl"><dt>誰持有</dt><dd>'+esc(x.who)+'</dd><dt>意義</dt><dd>'+v85Tag("宗教傳統")+esc(x.mean)+'</dd><dt>哪裡看</dt><dd>'+esc(x.where)+'</dd></dl>'
  +(full?'<div class="row">'+v85SiteBtns(x.sites)+'<button class="ghost kn-link" data-v74ent="imp:'+x.id+'">知識關聯</button></div>'+knBtns("b5-imp-"+x.id):'<div class="row"><button class="ghost kn-link" data-v74go="b5:imp:'+x.id+'">'+(x.parts?'圖像式解剖與景點':'完整頁與景點')+'</button></div>')+'</div>'; }
function v85ArtCard(x,full){ return '<div class="v85-it" id="v85-art-'+x.id+'"><h3>'+esc(x.zh)+' <span class="muted" style="font-size:13px;font-weight:400">'+esc(x.en)+'</span></h3>'+(full?v85AttrFig(x.site):'')
  +'<dl class="v85-dl"><dt>年代</dt><dd>'+v85Tag("歷史")+esc(x.date)+'</dd><dt>所在</dt><dd>'+esc(x.loc)+'</dd><dt>是什麼</dt><dd>'+esc(x.what)+'</dd><dt>為什麼重要</dt><dd>'+esc(x.why)+'</dd><dt>現場觀察</dt><dd>'+esc(x.look)+'</dd></dl>'
  +(full?'<div class="row">'+v85SiteBtns([x.site])+'<button class="ghost kn-link" data-v74ent="art:'+x.id+'">知識關聯</button></div>'+knBtns("b5-art-"+x.id):'<div class="row">'+v85SiteBtns([x.site])+'<button class="ghost kn-link" data-v74go="b5:art:'+x.id+'">完整頁</button></div>')+'</div>'; }
function v85TopicPage(x){ const ac=ACADEMIES.find(a=>a.id===x.acad);
  return v74Back()+'<div class="card"><p class="muted" style="margin:0">'+v74Tag("tpc")+' 專題・'+esc(ac?ac.zh:"")+'</p><h2 style="margin:6px 0 2px">'+esc(x.zh)+'</h2><p class="muted" style="margin:0 0 8px">'+esc(x.en)+'</p>'+knBtns("b5-topic-"+x.id)+'</div>'
   +x.secs.map(s=>'<div class="card"><h3 style="margin:0 0 4px">'+esc(s[0])+'</h3><p style="line-height:1.9;margin:0">'+v85Tag(s[2])+esc(s[1])+'</p></div>').join("")
   +(x.table?'<div class="card"><h3>比較表（只作入門對照，細節請回到各傳統）</h3><div class="scroll"><table class="v85-tb"><thead><tr>'+x.table[0].map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+x.table.slice(1).map(r=>'<tr>'+r.map((c,i)=>i?'<td>'+esc(c)+'</td>':'<th>'+esc(c)+'</th>').join("")+'</tr>').join("")+'</tbody></table></div></div>':'')
   +(x.sites.length?'<div class="card"><h3>相關景點</h3><div class="row">'+v85SiteBtns(x.sites)+'</div></div>':'<div class="card"><p class="muted" style="margin:0">本專題不在本次行程中，作為背景閱讀。</p></div>')
   +'<div class="card"><h3>延伸閱讀</h3><div class="row"><button class="kn-link" data-v74go="academy:'+x.acad+'">'+esc(ac?ac.zh:"學院")+'</button>'+V85_TOPICS.filter(t=>t.acad===x.acad&&t.id!==x.id).map(t=>'<button class="kn-link" data-v74go="b5:topic:'+t.id+'">'+esc(t.zh)+'</button>').join("")+'<button class="ghost kn-link" data-v74ent="tpc:'+x.id+'">知識關聯</button></div></div>'+v74Notes("b5topic-"+x.id); }
function v85AromaHtml(){ return '<div class="card"><h3>芳香比較：香在不同宗教中的意義</h3><table class="v85-tb"><tbody>'+V85_AROMA.map(r=>'<tr><th style="width:6.5em">'+esc(r[0])+'</th><td>'+esc(r[1])+'</td></tr>').join("")+'</tbody></table><p class="muted" style="font-size:12px;margin:6px 0 0">'+v85Tag("比較")+'只比較宗教與文化中的用法，不涉及任何療效。</p></div>'; }
function v85CollPage(view){ const p=view.split(":"); const kind=p[1], id=p[2];
  if(kind==="search") return v85SearchPage();
  if(kind==="aroma") return v74Back()+v85AromaHtml()+'<div class="card"><div class="row"><button class="kn-link" data-v74go="b5:plant">神聖植物圖鑑</button><button class="kn-link" data-v74go="academy:ac11">神聖植物與芳香智慧學院</button></div></div>';
  if(kind==="topic"){ const x=id&&v85Find("topic",id); if(x) return v85TopicPage(x);
    const g=p[2]||""; const list=V85_TOPICS.filter(t=>!g||t.grp===g); const gt={ac08:"密續、神聖幾何與手印專題",ac12:"世界神秘學比較專題"}[g]||"專題文章";
    return v74Back()+'<div class="card"><h2>'+esc(gt)+'（'+list.length+'）</h2>'+list.map(t=>'<div class="v85-it"><h3>'+esc(t.zh)+'</h3><p class="muted">'+esc(t.secs[0][1])+'</p><button class="kn-link" data-v74go="b5:topic:'+t.id+'">閱讀專題</button></div>').join("")+'</div>'; }
  const L=v85Coll(kind); if(!L) return v74Home();
  if(id){ const x=v85Find(kind,id); if(!x) return v74Back()+'<div class="card"><p>找不到這一筆。</p></div>';
    const card=kind==="plant"?v85PlantCard(x,true):kind==="imp"?v85ImpCard(x,true):v85ArtCard(x,true);
    return v74Back()+'<div class="card"><p class="muted" style="margin:0">'+v74Tag(V85_PFX[kind])+' '+esc(V85_KIND[kind])+'圖鑑</p>'+card+'</div>'+(kind==="plant"?v85AromaHtml():'')+v74Notes("b5"+kind+"-"+x.id); }
  const intro={plant:"十五種在神廟、供品與佛教聖地中常見的植物：怎麼認、歷史、宗教故事，以及這次旅行在哪裡看得到。只作文化學習，不宣稱任何療效。",imp:"十五種宗教法器與持物，其中三叉戟、金剛杵、金剛鈴、蓮花、法螺與手鼓附圖像式解剖。看懂神像手中拿的東西，就讀懂了一半的故事。",art:"十一件與本次行程直接相關的文物與建築細節：年代、所在、為什麼重要，以及到現場時可以觀察什麼。"}[kind];
  const card=kind==="plant"?v85PlantCard:kind==="imp"?v85ImpCard:v85ArtCard;
  return v74Back()+'<div class="card"><h2 style="margin:0 0 4px">'+esc(V85_KIND[kind])+'圖鑑（'+L.length+'）</h2><p class="muted" style="margin:0">'+esc(intro)+'</p>'+(kind==="plant"?'<div class="row" style="margin-top:6px"><button class="kn-link" data-v74go="b5:aroma">芳香比較</button></div>':'')+'</div>'
   +'<div class="card">'+L.map(x=>card(x,false)).join("")+'</div>'; }

/* ---- 全站知識搜尋 ---- */
let v85Q="", v85Idx=null;
function v85Index(){ if(v85Idx) return v85Idx; const out=[]; const E=kdbBuild();
  Object.keys(E).forEach(id=>{ const e=E[id]; if(e.type==="ac") return; const go=e.b5?"b5:"+e.b5:null; out.push({t:e.zh,o:e.o||"",d:e.d||"",k:KDB_TYPES[e.type]||e.type,go:go,ent:go?null:id}); });
  Object.keys(DEITY_PAGES).forEach(k=>{ const D=DEITY_PAGES[k]; out.push({t:D.zh+"（深度頁）",o:D.en+" "+D.sa,d:D.core,k:"神祇深度頁",go:"deity:"+k}); });
  Object.keys(MYTHS).forEach(k=>{ const M=MYTHS[k]; out.push({t:M.zh+"（完整故事）",o:M.en,d:M.core,k:"神話館",go:"myth:"+k}); });
  TL_STAGES.forEach(s=>{ if(s[6]==="full") out.push({t:s[1]+"（完整課程）",o:"",d:(TL_FULL[s[0]]||{}).core||s[5],k:"歷史課程",go:"stage:"+s[0]}); });
  ACADEMIES.forEach(a=>out.push({t:a.zh,o:a.en,d:a.intro,k:"智慧學院",go:"academy:"+a.id}));
  (DATA.halls||[]).forEach(h=>out.push({t:"第 "+h.no+" 館・"+h.zh,o:h.en||"",d:h.intro||h.summary||"",k:"學習館",nav:"hall:"+h.id}));
  return v85Idx=out; }
function v85Norm(s){ s=String(s||"").toLowerCase(); try{ s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,""); }catch(e){} return s.replace(/sh/g,"s").replace(/ri/g,"r").replace(/aa/g,"a").replace(/ee/g,"i"); }
function v85Search(q){ q=v85Norm(String(q||"").trim()); if(!q) return []; const terms=q.split(/\s+/);
  return v85Index().map(x=>{ const t=v85Norm(x.t), o=v85Norm(x.o), d=v85Norm(x.d); let sc=0; for(const w of terms){ if(t.indexOf(w)>-1) sc+=5; else if(o.indexOf(w)>-1) sc+=3; else if(d.indexOf(w)>-1) sc+=1; else return null; } return {x,sc}; }).filter(Boolean).sort((a,b)=>b.sc-a.sc).slice(0,40).map(r=>r.x); }
function v85ResHtml(q){ const R=v85Search(q); if(!String(q||"").trim()) return '<p class="muted" style="font-size:13px">可以輸入中文、英文或梵文拼音，例如：濕婆、Ganesha、蓮花、菩提伽耶、mudra。</p>';
  if(!R.length) return '<p class="muted">找不到「'+esc(q)+'」。試試別的寫法，例如英文名稱。</p>';
  return '<p class="muted" style="font-size:13px">找到 '+R.length+' 筆'+(R.length>=40?'（只顯示前 40 筆）':'')+'</p>'+R.map(x=>'<div class="kn-item"><div><span class="v85-tag">'+esc(x.k)+'</span><strong>'+esc(x.t)+'</strong> <span class="muted" style="font-size:12px">'+esc(x.o)+'</span></div><p class="muted" style="font-size:13px;margin:2px 0 4px">'+esc(String(x.d).slice(0,80))+(String(x.d).length>80?'…':'')+'</p><button class="kn-link" '+(x.go?'data-v74go="'+esc(x.go)+'"':x.nav?'data-v74nav="'+esc(x.nav)+'"':'data-v74ent="'+esc(x.ent)+'"')+'>打開</button></div>').join(""); }
function v85SearchPage(){ return v74Back()+'<div class="card"><h2 style="margin:0 0 6px">全站知識搜尋</h2><label for="v85SearchIn" class="muted" style="font-size:13px">搜尋神祇、神話、經典、歷史課程、景點、植物、法器、文物與學習館</label><input id="v85SearchIn" type="search" value="'+esc(v85Q)+'" placeholder="例如：迦梨、Bodh Gaya、三叉戟" autocomplete="off"><div id="v85SearchOut" style="margin-top:8px">'+v85ResHtml(v85Q)+'</div></div>'; }
document.addEventListener("input",e=>{ const t=e.target; if(t&&t.id==="v85SearchIn"){ v85Q=t.value; const o=document.getElementById("v85SearchOut"); if(o) o.innerHTML=v85ResHtml(v85Q); } });

/* ---- 路由、學習首頁、學院與索引 ---- */
(function(){
  const fR=v74Render; v74Render=function(){ const v=v74View||""; if(v.indexOf("b5:")===0) return v85CollPage(v); return fR(); };
  const fI=v74ItemBtn; v74ItemBtn=function(ref){
    if(ref.indexOf("go:")===0){ const [g,l]=ref.slice(3).split("|"); return '<button class="kn-link" data-v74go="'+esc(g)+'">'+esc(l||g)+'</button>'; }
    if(ref.indexOf("b5:")===0){ const p=ref.split(":"); const k=p[1], id=p[2];
      if(k==="topic"&&id){ const x=v85Find("topic",id); return x?'<button class="kn-link" data-v74go="'+ref+'">專題・'+esc(x.zh)+'</button>':''; }
      if(k==="aroma") return '<button class="kn-link" data-v74go="b5:aroma">芳香比較</button>';
      if(id){ const x=v85Find(k,id); return x?'<button class="kn-link" data-v74go="'+ref+'">'+esc(V85_KIND[k])+'・'+esc(x.zh)+'</button>':''; }
      return V85_KIND[k]?'<button class="kn-link" data-v74go="'+ref+'">'+esc(V85_KIND[k])+'圖鑑（'+v85Coll(k).length+'）</button>':''; }
    return fI(ref); };
  const fC=v74Count; v74Count=function(a){ let n=fC({items:a.items.filter(r=>r.indexOf("b5:")!==0&&r.indexOf("go:")!==0),kn:a.kn}); a.items.forEach(r=>{ if(r.indexOf("b5:")!==0) return; const p=r.split(":"); if(p[1]==="topic"||p[2]||p[1]==="aroma") n++; else n+=v85Coll(p[1]).length; }); return n; };
  const fH=v74Home; v74Home=function(){ const h=fH(); const add=[["b5:search","全站知識搜尋"],["b5:plant","神聖植物圖鑑（15）"],["b5:imp","宗教法器圖解（15）"],["b5:art","文物圖鑑（11）"],["b5:topic:ac08","密續、神聖幾何與手印專題（4）"],["b5:topic:ac12","世界神秘學比較專題（4）"]];
    const m='<div class="v74-entries">'; const i=h.indexOf(m); if(i<0) return h;
    return h.slice(0,i+m.length)+add.map(([k,l])=>'<button class="more-row" data-v74go="'+k+'"><span>'+esc(l)+'</span><span class="more-arrow" aria-hidden="true">›</span></button>').join("")+h.slice(i+m.length).replace('<button class="more-row" data-v74go="idx:plant"><span>神聖植物</span><span class="more-arrow" aria-hidden="true">›</span></button>',''); };
  const fX=v74Index; v74Index=function(kind){ if(kind==="plant") return v85CollPage("b5:plant"); let h=fX(kind);
    if(kind==="sym") h=h.replace("三叉戟、金剛杵、金剛鈴、蓮花等圖像式解剖在第五批加入。",'三叉戟、金剛杵、金剛鈴、蓮花、法螺與手鼓的圖像式解剖，見「宗教法器圖解」。').replace(/(<\/h2>)/,'$1<div class="row"><button class="kn-link" data-v74go="b5:imp">宗教法器圖解（15）</button><button class="kn-link" data-v74go="b5:topic:yantra">室利輪專題</button></div>');
    return h; };
  const fE=v74EntityPage; v74EntityPage=function(id){ const h=fE(id); const e=kdbBuild()[id]; if(!e||!e.b5) return h; const m='<div class="card"'; const i=h.indexOf(m); const btn='<div class="card"><button class="primary" data-v74go="b5:'+e.b5+'">打開完整'+esc(KDB_TYPES[e.type]||"")+'頁</button></div>'; return i<0?h+btn:h.slice(0,i)+btn+h.slice(i); };
})();
/* 學院：加入本批內容，更新「下一步」 */
(function(){ const A=id=>ACADEMIES.find(a=>a.id===id); const push=(id,arr)=>{ const a=A(id); if(a) arr.forEach(r=>{ if(a.items.indexOf(r)<0) a.items.push(r); }); }; const nx=(id,t)=>{ const a=A(id); if(a) a.next=t; };
  push("ac01",["tl:st13","tl:st16","tl:st17","tl:st25"]); nx("ac01","其餘 11 個階段（梵書、耆那教、史詩、往世書、濕婆派、毗濕奴派、奉愛運動等）逐一深化");
  push("ac02",["dp:ganesha","my:ganesha-head"]); nx("ac02","梵天、太陽神等其餘神祇深度頁（目前 12 位，長期目標 60 位）");
  push("ac03",["dp:bhairava","my:lingodbhava","my:kapalamochana"]); nx("ac03","舞王、南面相等形象的獨立頁");
  push("ac04",["dp:durga","dp:parvati","dp:lakshmi","dp:saraswati","my:durga-mahisha","my:raktabija","tl:st16"]); nx("ac04","十大智慧女神逐一深度頁");
  push("ac05",["dp:hanuman","dp:rama"]); nx("ac05","《羅摩衍那》完整導讀與毗濕奴派完整課程");
  push("ac06",["b5:topic:mudra","b5:art:lioncap","b5:art:sarnathbuddha","b5:art:vajrasana"]);
  push("ac08",["tl:st17","b5:topic:yantra","b5:topic:chakra","b5:topic:vastu","b5:imp"]); nx("ac08","真言與十大智慧女神的深化");
  push("ac09",["tl:st13","my:manikarnika","b5:imp","b5:art"]); nx("ac09","景點語音導覽稿（第七批）");
  push("ac11",["b5:plant","b5:aroma"]); nx("ac11","植物觀察紀錄與照片連結（第七批相簿）");
  push("ac12",["b5:topic:egypt","b5:topic:alchemy","b5:topic:dao","b5:topic:compare","tl:st25"]); nx("ac12","卡巴拉、新柏拉圖主義等專題深化");
})();
/* 收藏、複習與知識卡：本批的圖鑑與專題也能標記 */
(function(){ const fK=knOwn; knOwn=function(id){ const m=/^b5-(plant|imp|art|topic)-(.+)$/.exec(id); if(m){ const x=v85Find(m[1],m[2]); return x?{t:x.zh,d:m[1]==="plant"?x.rel:m[1]==="imp"?x.mean:m[1]==="art"?x.why:x.secs[0][1],k:m[1]==="topic"?"專題":V85_KIND[m[1]],src:null}:null; } return fK(id); };
  const fA=knAllIds; knAllIds=function(){ const out=fA(); ["plant","imp","art","topic"].forEach(k=>v85Coll(k).forEach(x=>out.push("b5-"+k+"-"+x.id))); return out; }; })();

/* ---- 神祇頁：中英對照的導遊提問 ---- */
function v85QsHtml(id){ const D=DEITY_PAGES[id]; if(!D||!D.qs) return ""; return '<div class="card" id="dpf-qs"><h3>可以問導遊的問題（中英對照）</h3><p class="muted" style="font-size:12px;margin:0 0 4px">導遊的說法是寶貴的地方觀點，但不等於歷史事實；記下時請註明「導遊說」。</p><ol class="v85-qs">'+D.qs.map(q=>'<li>'+esc(q[0])+'<span class="en">'+esc(q[1])+'</span></li>').join("")+'</ol><div class="row"><button class="ghost" data-v85copyq="'+esc(id)+'">複製問題清單</button></div></div>'; }
(function(){ const fD=v74DeityPage; v74DeityPage=function(id){ const h=fD(id); if(v74Mode!=="full"&&v74Mode!=="field") return h; const q=v85QsHtml(id); if(!q) return h; const m=v74Mode==="full"?'<div id="dpf-pts">':'<div class="card"><h3>重點學習'; const i=h.indexOf(m); return i<0?h+q:h.slice(0,i)+q+h.slice(i); }; })();
document.addEventListener("click",e=>{ const t=e.target.closest&&e.target.closest("[data-v85copyq]"); if(!t) return; const D=DEITY_PAGES[t.dataset.v85copyq]; if(!D||!D.qs) return; copyText(D.zh+"｜可以問導遊的問題\n"+D.qs.map((q,i)=>(i+1)+". "+q[0]+"\n   "+q[1]).join("\n")); });

/* ---- 神廟參拜助手：延伸學習（神祇、故事、文物、歷史課程） ---- */
const V85_TEMPLE_LEARN={kalkaji:["dp:kali","dp:durga","my:raktabija","my:durga-mahisha","tl:st16"],kashi:["dp:shiva","my:lingodbhava","dp:bhairava","b5:plant:bilva"],vishalakshi:["dp:parvati","go:topic:sati|薩蒂與夏克提聖地","tl:st16"],kaalbhairav:["dp:bhairava","my:kapalamochana","tl:st17"],manikarnika:["my:manikarnika","dp:shiva"],aarti:["my:ganga","b5:imp:arati","b5:imp:shankha","b5:plant:marigold"],mangalagauri:["dp:parvati","go:topic:sati|薩蒂與夏克提聖地","tl:st16"],vishnupad:["dp:vishnu","my:gayasura","b5:art:vishnupad","b5:plant:kusha"],mahabodhi:["b5:topic:mudra","b5:art:vajrasana","b5:plant:bodhi"],mulagandha:["b5:plant:bodhi","b5:art:sarnathbuddha"],govinddevji:["dp:krishna","b5:plant:tulsi"],akshardham:["tl:st13","b5:imp:kalasha"],taj:["b5:art:pietra"],jama:["tl:st19"],chishti:["tl:st20"],bangla:["tl:st21","b5:imp:chamara"],lotus:["b5:plant:lotus"],lalmandir:[]};
(function(){ const fT=v80TempleCard; v80TempleCard=function(t,open){ const h=fT(t,open); const L=(V85_TEMPLE_LEARN[t.id]||[]).map(v74ItemBtn).filter(Boolean); if(!L.length) return h; const m='<div class="row"><button'; const i=h.lastIndexOf(m); const blk='<p style="font-size:14px;margin:8px 0 2px"><strong>延伸學習</strong></p><div class="row">'+L.join("")+'</div>'; return i<0?h.replace(/<\/details>$/,blk+'</details>'):h.slice(0,i)+blk+h.slice(i); }; })();
KDB=null; v85Idx=null;
