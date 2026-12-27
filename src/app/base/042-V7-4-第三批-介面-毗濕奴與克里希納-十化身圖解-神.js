/* ===== V7.4 第三批｜介面：毗濕奴與克里希納、十化身圖解、神話館完整故事、印度哲學地圖 ===== */
const AVATAR_VARIANTS=["最常見的名單（多數往世書）：第八位克里希納、第九位佛陀","斯瑪爾塔傳統、濕婆悉檀多與吉祥毗濕奴派：第八位大力羅摩、第九位克里希納","高迪亞毗濕奴派與國際奎師那知覺協會：大力羅摩與佛陀（克里希納被視為一切化身的源頭）","部分傳統以札格納特（奧里薩）或維托巴（馬哈拉施特拉與果阿部分地區）取代佛陀","《迦樓羅往世書》有兩份不同的名單；五夜派提到 39 位化身","最早的化身圖像：印度－希臘君主阿加托克利斯的錢幣（約前 185–170 年）上的大力羅摩與婆藪提婆－克里希納","最早與化身相關的碑文：馬馬拉普拉姆的阿迪瓦拉哈石窟（七世紀）","【現代詮釋】把十化身讀成「從魚到人的進化」是十九世紀才出現的說法（1873 年起），奧羅賓多稱之為「進化的寓言」；也有學者指出，十化身並沒有明確教導物種演化"];
/* 知識熱點：新增毗濕奴、十化身與克里希納的中心圖形 */
const HS_CENTER={
 vishnu:'<circle cx="200" cy="200" r="58" fill="#3E6E9E"/><circle cx="182" cy="196" r="17" fill="none" stroke="#F3E2C4" stroke-width="3"/>'+[0,1,2,3,4,5,6,7].map(i=>{ const a=i*Math.PI/4; return '<line x1="182" y1="196" x2="'+(182+17*Math.cos(a)).toFixed(1)+'" y2="'+(196+17*Math.sin(a)).toFixed(1)+'" stroke="#F3E2C4" stroke-width="2"/>'; }).join("")+'<path d="M214 180 q16 8 10 26 q-4 12 -14 10 q8 -6 4 -16 q-3 -8 -12 -6z" fill="#F3E2C4"/><path d="M176 232 h48" stroke="#E7AB45" stroke-width="4"/>',
 avatar:'<circle cx="200" cy="200" r="58" fill="#3E6E9E"/><circle cx="200" cy="200" r="40" fill="none" stroke="#F3E2C4" stroke-width="2" stroke-dasharray="4 4"/><text x="200" y="196" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">十化身</text><text x="200" y="218" text-anchor="middle" font-size="12" fill="#F3E2C4">Daśāvatāra</text>',
 krishna:'<circle cx="200" cy="200" r="58" fill="#22304F"/><path d="M200 150 q22 24 0 52 q-22 -28 0 -52z" fill="#1F7A5A"/><ellipse cx="200" cy="178" rx="8" ry="11" fill="#2E6DB4"/><circle cx="200" cy="178" r="4" fill="#E7AB45"/><line x1="160" y1="228" x2="240" y2="214" stroke="#E7AB45" stroke-width="6" stroke-linecap="round"/>'+[0,1,2,3].map(i=>'<circle cx="'+(176+i*14)+'" cy="'+(224-i*2.5).toFixed(1)+'" r="1.8" fill="#22304F"/>').join("")
};
(function(){ const fHs=hsSvg; hsSvg=function(key){ if(!HS_CENTER[key]) return fHs(key);
  const H=HOTSPOTS[key], n=H.items.length, cx=200, cy=200, R=112;
  let s='<svg viewBox="0 0 400 400" role="img" aria-label="'+esc(H.title)+'（原創知識圖解）" style="width:100%;max-width:440px;height:auto;display:block;margin:0 auto;background:#FFF8EF;border-radius:12px"><circle cx="200" cy="200" r="'+R+'" fill="none" stroke="#E7AB45" stroke-width="1.5" stroke-dasharray="3 6"/>'+HS_CENTER[key];
  H.items.forEach((it,i)=>{ const a=-Math.PI/2+i*2*Math.PI/n, c=Math.cos(a), sn=Math.sin(a); const x=cx+R*c, y=cy+R*sn;
    const anc=c>0.3?"start":(c<-0.3?"end":"middle"); const lx=x+(anc==="start"?20:anc==="end"?-20:0), ly=y+(anc==="middle"?(sn<0?-22:30):5);
    s+='<line x1="'+(cx+60*c).toFixed(1)+'" y1="'+(cy+60*sn).toFixed(1)+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="#C9A06B" stroke-width="1.2"/>'
     +'<g data-hs="'+key+'|'+i+'" style="cursor:pointer"><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="15" fill="#B54708"/><text x="'+x.toFixed(1)+'" y="'+(y+5).toFixed(1)+'" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">'+(i+1)+'</text>'
     +'<text x="'+lx.toFixed(1)+'" y="'+ly.toFixed(1)+'" text-anchor="'+anc+'" font-size="15" font-weight="700" fill="#262626">'+esc(H.short[i])+'</text></g>'; });
  return s+'</svg>'; }; })();
/* 神話連續插畫：每則四格，原創的簡單符號圖 */
const GLYPH={
 figure:(x,y,s,c)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><circle cx="0" cy="-24" r="9" fill="'+c+'"/><path d="M-11 -12 h22 l6 30 h-34z" fill="'+c+'"/><path d="M-11 -8 l-10 14 M11 -8 l10 14" stroke="'+c+'" stroke-width="4" stroke-linecap="round"/></g>',
 figureLying:(x,y,s,c)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><ellipse cx="6" cy="0" rx="52" ry="10" fill="'+c+'"/><circle cx="-54" cy="-4" r="10" fill="'+c+'"/></g>',
 wave:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+[0,8].map(d=>'<path d="M-70 '+d+' q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#3E8FB0" stroke-width="3"/>').join("")+'</g>',
 mountain:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-30 32 L0 -30 L30 32z" fill="#8A7F72"/><path d="M-8 -14 L0 -30 L8 -14z" fill="#F3E2C4"/></g>',
 snake:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-44 -6 q12 -10 24 0 t24 0 t24 0 t20 -2" fill="none" stroke="#2F7A3E" stroke-width="5" stroke-linecap="round"/><circle cx="48" cy="-8" r="5" fill="#2F7A3E"/></g>',
 tortoise:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><ellipse cx="0" cy="0" rx="36" ry="12" fill="#4E7A5A"/><circle cx="40" cy="2" r="6" fill="#4E7A5A"/><path d="M-20 10 v6 M20 10 v6" stroke="#4E7A5A" stroke-width="5"/></g>',
 poison:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><circle cx="-12" cy="0" r="14" fill="#4B2E5C"/><circle cx="8" cy="-6" r="16" fill="#5E3A73"/><circle cx="20" cy="8" r="11" fill="#4B2E5C"/></g>',
 throat:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><ellipse cx="0" cy="0" rx="7" ry="4" fill="#2E6DB4" stroke="#fff" stroke-width="1"/></g>',
 lotus:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+[-50,-25,0,25,50].map(r=>'<ellipse cx="0" cy="-12" rx="6" ry="14" fill="#E58FA6" transform="rotate('+r+')"/>').join("")+'</g>',
 pot:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><circle cx="0" cy="4" r="13" fill="#C9A06B"/><rect x="-6" y="-14" width="12" height="9" fill="#C9A06B"/><path d="M-4 -18 q4 -8 8 0" fill="none" stroke="#E7AB45" stroke-width="2"/></g>',
 moon:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M6 -14 a14 14 0 1 0 0 28 a11 11 0 1 1 0 -28z" fill="#E7C46A"/></g>',
 sun:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><circle r="10" fill="#E7AB45"/>'+[0,1,2,3,4,5,6,7].map(i=>{ const a=i*Math.PI/4; return '<line x1="'+(14*Math.cos(a)).toFixed(1)+'" y1="'+(14*Math.sin(a)).toFixed(1)+'" x2="'+(19*Math.cos(a)).toFixed(1)+'" y2="'+(19*Math.sin(a)).toFixed(1)+'" stroke="#E7AB45" stroke-width="2.5"/>'; }).join("")+'</g>',
 flame:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 -26 q18 22 10 34 q-10 12 -20 0 q-8 -12 10 -34z" fill="#E06A2C"/><path d="M0 -6 q7 9 3 14 q-3 4 -6 0 q-3 -5 3 -14z" fill="#F3D27A"/></g>',
 ash:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+[[-30,0],[-18,4],[-6,-2],[6,3],[18,-1],[30,4],[-24,10],[-10,9],[4,11],[16,9],[28,12]].map(([a,b])=>'<circle cx="'+a+'" cy="'+b+'" r="3.5" fill="#8C8C8C"/>').join("")+'</g>',
 river:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-6 -34 q-10 12 0 24 t0 24 t0 24 h12 q-10 -12 0 -24 t0 -24 t0 -24z" fill="#5BA7C9"/></g>',
 hair:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><circle cx="0" cy="16" r="16" fill="#5B6C8F"/>'+[-26,-14,0,14,26].map(d=>'<path d="M'+(d*0.5)+' 2 q'+(d)+' -14 '+(d*0.6)+' -30" fill="none" stroke="#5A3A22" stroke-width="4" stroke-linecap="round"/>').join("")+'</g>',
 stone:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><rect x="-40" y="-12" width="80" height="26" rx="8" fill="#6F6A63"/></g>',
 foot:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><ellipse cx="0" cy="6" rx="9" ry="16" fill="#C9A06B"/>'+[-8,-3,2,6,9].map((d,i)=>'<circle cx="'+d+'" cy="'+(-14+Math.abs(i-1)*1.5)+'" r="'+(i===0?3.2:2.4)+'" fill="#C9A06B"/>').join("")+'</g>',
 pinda:(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-30 8 q30 -18 60 0 q-30 14 -60 0z" fill="#4E7A5A"/><circle cx="-12" cy="0" r="7" fill="#F3E2C4"/><circle cx="2" cy="-2" r="7" fill="#F3E2C4"/><circle cx="16" cy="0" r="7" fill="#F3E2C4"/></g>'
};
function mythPanels(k){ const M=MYTHS[k];
  return '<figure class="card illus" style="margin:0 0 10px"><h3 style="margin:0 0 6px">連續插畫（四格）</h3><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">'+M.panels.map((p,i)=>'<div><svg viewBox="0 0 160 120" role="img" aria-label="第 '+(i+1)+' 格：'+esc(M.captions[i])+'" style="width:100%;height:auto;display:block;background:#FFF8EF;border-radius:10px">'+p.map(g=>GLYPH[g[0]](g[1],g[2],g[3]||1,g[4]||"#3E6E9E")).join("")+'<text x="8" y="16" font-size="12" font-weight="700" fill="#6B5F52">'+(i+1)+'</text></svg><p style="font-size:13px;line-height:1.6;margin:4px 0 0">'+esc(M.captions[i])+'</p></div>').join("")+'</div><figcaption class="muted" style="font-size:12px;margin-top:6px">原創示意插畫｜以簡單符號表現故事的順序，不是傳統圖像的複製。</figcaption></figure>'; }
function v74Paras(t){ return String(t).split("\n").map(x=>'<p style="line-height:1.9">'+esc(x)+'</p>').join(""); }
function v74MythPage(k){
  const M=MYTHS[k]; if(!M) return v74Back()+'<div class="card"><p>找不到這則故事。</p></div>';
  const head='<div class="card"><p class="muted" style="margin:0">'+v74Tag("myth")+' 神話館・完整故事</p><h2 style="margin:6px 0 2px">'+esc(M.zh)+'</h2><p class="muted" style="margin:0 0 8px">'+esc(M.en)+'</p><p style="line-height:1.9;margin:0 0 8px">'+esc(M.core)+'</p>'+knBtns("my-"+k)+'</div>';
  const sec=(id,l,v)=>'<details class="card" id="myf-'+id+'" open><summary><strong>'+l+'</strong></summary>'+v74Paras(v)+'</details>';
  let body="";
  if(v74Mode==="30") body='<div class="card"><h3>30 秒核心理解</h3><p style="line-height:1.9">'+esc(M.core)+'</p></div>'+mythPanels(k);
  else if(v74Mode==="3") body=mythPanels(k)+'<div class="card"><h3>故事</h3>'+v74Paras(M.story)+'</div>';
  else if(v74Mode==="field") body='<div class="card"><h3>與本次旅行的關聯</h3><p style="line-height:1.9">'+esc(M.trip)+'</p><h4>反思</h4><p style="line-height:1.9">'+esc(M.reflect)+'</p></div>'+mythPanels(k)+v74Pts("myp-"+k,M.points)+v74Notes("myth-"+k);
  else {
    const toc=[["story","故事"],["sources","出處"],["versions","不同的版本"],["interp","詮釋（分開標示傳統、學術與現代）"],["art","藝術中的這個故事"],["trip","與本次旅行的關聯"],["reflect","現代生命反思"]];
    body='<details class="card"><summary><strong>目錄</strong></summary><ol class="bv-mini">'+toc.map(([a,l])=>'<li><a href="#myf-'+a+'">'+l+'</a></li>').join("")+'<li><a href="#myf-pts">重點學習</a></li></ol></details>'+mythPanels(k)
     +sec("story","故事",M.story)+sec("sources","出處",M.sources)+sec("versions","不同的版本",M.versions)+sec("interp","詮釋",M.interp)+sec("art","藝術中的這個故事",M.art)+sec("trip","與本次旅行的關聯",M.trip)+sec("reflect","現代生命反思",M.reflect)
     +'<div id="myf-pts">'+v74Pts("myp-"+k,M.points)+'</div>'+v74Refs(M.refs)+v74Notes("myth-"+k);
  }
  const rel=[...((kdbBuild()[M.ent]||{}).links||[])];
  const others=Object.keys(MYTHS).filter(x=>x!==k).map(x=>'<button class="kn-link" data-v74go="myth:'+x+'">'+esc(MYTHS[x].zh)+'</button>').join("")+'<button class="kn-link" data-v74go="topic:sati">薩蒂與夏克提聖地</button><button class="ghost kn-link" data-v74go="idx:myth">神話館目錄</button>';
  return v74Back()+head+v74ModeBar()+body+'<div class="card"><h3>其他完整故事</h3><div class="row">'+others+'</div></div>'+(rel.length?'<div class="card"><h3>知識關聯</h3><div class="row">'+rel.map(v74EntBtn).join("")+'</div></div>':'');
}
/* 印度哲學地圖 */
let v74PhilQ="self";
function philAns(q){ const ql=(PHIL_Q.find(x=>x[0]===q)||PHIL_Q[0])[1];
  return '<p class="muted" style="margin:0 0 6px">「'+esc(ql)+'」各派的回答：</p>'+PHIL_SCHOOLS.map(s=>'<div class="kn-item"><div><strong>'+esc(s.zh)+'</strong> <span class="muted" style="font-size:12px">'+esc(s.en)+'・'+esc(s.grp)+'</span></div><p style="margin:4px 0 0;line-height:1.8">'+esc(s[q])+'</p></div>').join(""); }
function philQBar(){ return '<div class="row" role="group" aria-label="選擇問題">'+PHIL_Q.map(([k,l])=>'<button class="'+(v74PhilQ===k?"primary":"")+'" data-phq="'+k+'" aria-pressed="'+(v74PhilQ===k)+'">'+esc(l)+'</button>').join("")+'</div>'; }
function philPramana(){ const g={}; PHIL_SCHOOLS.forEach(s=>(g[s.pr]=g[s.pr]||[]).push(s.zh));
  return '<div class="card"><h3>各派承認幾種「正確認知的方法」（pramāṇa）？</h3><p class="muted" style="font-size:13px">從只承認知覺，到承認六種；數目依各派的代表論師，傳統內部也有分歧。</p>'+[1,2,3,4,5,6].filter(n=>g[n]).map(n=>'<div class="kn-item" style="display:flex;gap:10px;align-items:center"><span aria-hidden="true" class="ink-c" style="letter-spacing:2px;--c:#B54708;min-width:6.5em">'+"●".repeat(n)+"○".repeat(6-n)+'</span><span><strong>'+n+' 種</strong>：'+esc(g[n].join("、"))+'</span></div>').join("")+'<p class="muted" style="font-size:12px;margin-top:6px">六種分別是：知覺、推論、比較、可信的言說、假設（義準）、非存在的認知（無體量）。彌曼差的兩支：鳩摩利羅一系六種、普拉帕卡拉一系五種。</p></div>'; }
function v74PhilPage(){
  const P=PHIL_TOPIC;
  const head='<div class="card"><p class="muted" style="margin:0">'+v74Tag("kp")+' 經典與生命哲學</p><h2 style="margin:6px 0 2px">印度哲學地圖</h2><p class="muted" style="margin:0 0 8px">'+PHIL_SCHOOLS.length+' 個學派，五個大問題</p><p style="line-height:1.9;margin:0 0 8px">'+esc(P.core)+'</p>'+knBtns("ph-map")+'</div>';
  const qa='<div class="card"><h3>同一個問題，不同的答案</h3>'+philQBar()+'<div id="phil-ans" role="region" aria-live="polite" style="margin-top:8px">'+philAns(v74PhilQ)+'</div></div>';
  const cards='<div class="card"><h3>'+PHIL_SCHOOLS.length+' 個學派</h3>'+PHIL_SCHOOLS.map(s=>'<details class="kn-item"><summary><strong>'+esc(s.zh)+'</strong> <span class="muted" style="font-size:12px">'+esc(s.en)+'・'+esc(s.grp)+'</span></summary><p style="line-height:1.8;margin:6px 0"><span class="muted">代表人物與文獻：</span>'+esc(s.who)+'</p>'+PHIL_Q.map(([k,l])=>'<p style="line-height:1.8;margin:4px 0"><strong>'+esc(l)+'</strong>'+esc(s[k])+'</p>').join("")+'</details>').join("")+'</div>';
  const myths='<div class="card"><h3>常見的誤解</h3><ul>'+P.myths.map(x=>'<li style="line-height:1.8">'+esc(x)+'</li>').join("")+'</ul></div>';
  let body="";
  if(v74Mode==="30") body='<div class="card"><h3>30 秒核心理解</h3><p style="line-height:1.9">'+esc(P.core)+'</p></div>';
  else if(v74Mode==="3") body='<div class="card"><h3>3 分鐘導讀</h3><p style="line-height:1.9">'+esc(P.overview)+'</p>'+PHIL_SCHOOLS.map(s=>'<p style="line-height:1.8;margin:6px 0"><strong>'+esc(s.zh)+'</strong>：'+esc(s.self)+'</p>').join("")+'</div>';
  else if(v74Mode==="field") body='<div class="card"><h3>在旅途中遇見這些想法</h3><ol>'+P.field.map(x=>'<li style="line-height:1.8">'+esc(x)+'</li>').join("")+'</ol></div>'+qa+v74Pts("php",P.points)+v74Notes("phil-map");
  else body='<div class="card"><h3>總覽</h3><p style="line-height:1.9">'+esc(P.overview)+'</p></div>'+qa+philPramana()+cards+myths+'<div class="card"><h3>在旅途中遇見這些想法</h3><ol>'+P.field.map(x=>'<li style="line-height:1.8">'+esc(x)+'</li>').join("")+'</ol></div>'+v74Pts("php",P.points)+v74Refs(P.refs)+v74Notes("phil-map");
  const jump='<div class="card"><h3>延伸閱讀</h3><div class="row">'+["soul:s06","scr:upanishads","scr:gita","scr:yogasutra","scr:anatta","scr:mmk","hall:h02","hall:h06","tl:st11"].map(v74ItemBtn).join("")+'</div></div>';
  return v74Back()+head+v74ModeBar()+body+jump;
}
const V74B3_OWN={"ph-map":"課程：印度哲學地圖"};
const STAGE_B3={st11:["ph:map"],st12:["my:churning","my:ganga","my:gayasura"],st15:["dp:vishnu","dp:krishna","tg:akshardham"],st18:["dp:krishna"]};
(function(){
  const ac=id=>ACADEMIES.find(a=>a.id===id);
  ac("ac05").items.unshift("dp:vishnu","dp:krishna","my:churning","my:gayasura","tg:akshardham","tg:vishnupad"); ac("ac05").next="後續：羅摩與《羅摩衍那》、哈奴曼等深度頁";
  ac("ac02").items.unshift("my:churning","my:ganga");
  ac("ac03").items.splice(1,0,"my:ganga");
  ac("ac07").items.unshift("ph:map"); ac("ac07").next="後續：經典圖書館擴充、哲學百科條目深化";
  ac("ac09").items.unshift("tg:akshardham","tg:ganga-aarti","tg:vishnupad");
  const fI=v74ItemBtn; v74ItemBtn=function(ref){
    if(ref.indexOf("my:")===0){ const M=MYTHS[ref.slice(3)]; return M?'<button class="kn-link" data-v74go="myth:'+ref.slice(3)+'">神話館・'+esc(M.zh)+'（完整故事）</button>':''; }
    if(ref==="ph:map") return '<button class="kn-link" data-v74go="phil:map">哲學・印度哲學地圖（'+PHIL_SCHOOLS.length+' 個學派比較）</button>';
    return fI(ref); };
  const fR=v74Render; v74Render=function(){ const v=v74View||"";
    if(v.indexOf("myth:")===0) return v74MythPage(v.slice(5));
    if(v==="phil:map") return v74PhilPage();
    return fR(); };
  const fE=v74EntityPage; v74EntityPage=function(id){ const h=fE(id); const extra=[];
    Object.keys(MYTHS).forEach(k=>{ if(MYTHS[k].ent===id) extra.push('<button class="primary" data-v74go="myth:'+k+'">閱讀完整故事</button>'); });
    if(["kn:advaita","kn:samkhya","kn:atman","kn:anatta","kn:brahman","kn:moksha","kn:jain","scr:yogasutra"].indexOf(id)>-1) extra.push('<button class="primary" data-v74go="phil:map">印度哲學地圖</button>');
    if(!extra.length) return h; const mk='<div class="row">'; const i=h.indexOf(mk); return i<0?h:h.slice(0,i)+'<div class="row" style="margin-bottom:6px">'+extra.join("")+'</div>'+h.slice(i); };
  const fX=v74Index; v74Index=function(kind){ let h=fX(kind); if(kind!=="myth") return h;
    Object.keys(MYTHS).forEach(k=>{ const e=kdbBuild()[MYTHS[k].ent]; if(!e) return; const mk='data-v74ent="'+MYTHS[k].ent+'"><span><strong>'+esc(e.zh)+'</strong>'; h=h.replace(mk,mk.replace('</strong>',' ★ 完整故事</strong>')); });
    h=h.replace(/目前是 \d+ 則故事摘要；800–1,500 字的完整故事、連續插畫與不同版本比較，從第三批開始。/,'長期目標 30 則。第三批完成 '+Object.keys(MYTHS).length+' 則完整故事（標 ★，附四格插畫與版本比較），薩蒂的故事在專題頁；其餘目前是摘要，後續批次逐一完成。');
    const top='<div class="card"><h3>完整故事</h3><div class="row">'+Object.keys(MYTHS).map(k=>'<button class="kn-link" data-v74go="myth:'+k+'">'+esc(MYTHS[k].zh)+'</button>').join("")+'<button class="kn-link" data-v74go="topic:sati">薩蒂與夏克提聖地（專題）</button></div></div>';
    const i=h.indexOf('</div>', h.indexOf('<div class="card"><h2')); return i<0?h:h.slice(0,i+6)+top+h.slice(i+6); };
  const fSP=v74StagePage; v74StagePage=function(sid){ const h=fSP(sid); const L=STAGE_B3[sid]; if(!L) return h; return h+'<div class="card"><h3>第三批相關課程</h3><div class="row">'+L.map(v74ItemBtn).join("")+'</div></div>'; };
  const fH=v74Home; v74Home=function(){ const h=fH(); const add='<div class="card" style="margin:10px 0 0;border-color:#3E6E9E"><strong>第三批新增：毗濕奴、克里希納、神話與哲學</strong><div class="row" style="margin-top:6px"><button class="kn-link" data-v74go="deity:vishnu">毗濕奴深度頁</button><button class="kn-link" data-v74go="deity:krishna">克里希納深度頁</button>'+Object.keys(MYTHS).map(k=>'<button class="kn-link" data-v74go="myth:'+k+'">'+esc(MYTHS[k].zh)+'</button>').join("")+'<button class="kn-link" data-v74go="phil:map">印度哲學地圖</button><button class="kn-link" data-v74go="temple:akshardham">阿克薩達姆</button><button class="kn-link" data-v74go="temple:ganga-aarti">恆河夜祭</button><button class="kn-link" data-v74go="temple:vishnupad">毗濕奴足印神廟</button></div></div>'; const i=h.lastIndexOf('</section>'); return i<0?h+add:h.slice(0,i)+add+h.slice(i); };
  const fDP=v74DeityPage; v74DeityPage=function(id){ let h=fDP(id); if(id!=="vishnu"||v74Mode==="30") return h;
    const blk=hsBlock("avatar")+'<details class="card" id="dpf-avatar"'+(v74Mode==="full"?' open':'')+'><summary><strong>十化身的不同名單</strong></summary><ul class="bv-mini">'+AVATAR_VARIANTS.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><p class="muted" style="font-size:12px">依維基百科「Dashavatara」條目整理（2026-12-10 查閱）。</p></details>';
    const mk='<div class="card"><h3>延伸閱讀</h3>'; const i=h.indexOf(mk); return i<0?h+blk:h.slice(0,i)+blk+h.slice(i); };
  const fK=knOwn; knOwn=function(id){
    let m=/^myp-(\w+)-(\d+)$/.exec(id); if(m&&MYTHS[m[1]]){ const p=MYTHS[m[1]].points[Number(m[2])-1]; return p?{t:p,d:"",k:"神話",src:null}:null; }
    m=/^php-(\d+)$/.exec(id); if(m){ const p=PHIL_TOPIC.points[Number(m[1])-1]; return p?{t:p,d:"",k:"哲學",src:null}:null; }
    m=/^my-(\w+)$/.exec(id); if(m&&MYTHS[m[1]]) return {t:"神話館："+MYTHS[m[1]].zh,d:"",k:"神話",src:null};
    if(V74B3_OWN[id]) return {t:V74B3_OWN[id],d:"",k:"哲學",src:null};
    if(/^dp-(vishnu|krishna)$/.test(id)) return {t:"神祇深度頁："+DEITY_PAGES[id.slice(3)].zh,d:"",k:"宗教",src:null};
    return fK(id); };
  const fA=knAllIds; knAllIds=function(){ const out=fA(); Object.keys(MYTHS).forEach(k=>MYTHS[k].points.forEach((_,i)=>out.push("myp-"+k+"-"+(i+1)))); PHIL_TOPIC.points.forEach((_,i)=>out.push("php-"+(i+1))); return out; };
})();
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("[data-phq]"):null; if(!t) return;
  safe(()=>{ v74PhilQ=t.getAttribute("data-phq"); const box=document.getElementById("phil-ans"); if(box) box.innerHTML=philAns(v74PhilQ);
    document.querySelectorAll("[data-phq]").forEach(b=>{ const on=b.getAttribute("data-phq")===v74PhilQ; b.className=on?"primary":""; b.setAttribute("aria-pressed",String(on)); }); },"哲學地圖");
});
