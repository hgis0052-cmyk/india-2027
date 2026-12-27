/* ===== V7.4 第二批｜介面：神祇深度頁、知識熱點、夏克提聖地地圖、女神關係圖、神廟導覽 ===== */
const SATI_TOPIC={
 story:"達剎（Dakṣa）是梵天之子，他的女兒薩蒂違背父親的意思，嫁給了住在火葬場、身塗聖灰的濕婆。達剎舉行盛大的祭典，邀請了所有的神，唯獨不請濕婆。薩蒂不顧丈夫的勸阻回到娘家，卻聽見父親當眾羞辱濕婆。她無法承受，在祭場上投身於火（有些版本說她以瑜伽之火讓身體燃燒）。濕婆得知後震怒，派出由自己的怒氣化成的雄賢（Vīrabhadra），摧毀了祭典，達剎被斬首；後來濕婆息怒，讓達剎復活，給他換上山羊的頭。悲痛的濕婆抱著薩蒂的身體在宇宙中遊走、狂舞，世界因此動盪。在流傳最廣的版本中，毗濕奴以法輪把薩蒂的身體分成許多部分，落在大地上的地方，就成為夏克提聖地；其他版本中，分割身體的方式並不相同。薩蒂後來轉生為喜馬拉雅山王的女兒帕爾瓦蒂，再次成為濕婆的妻子。",
 versions:"達剎祭典被毀的故事很早就出現在《摩訶婆羅多》與多部往世書中；薩蒂的身體被分割、落地成為聖地的情節，則見於較晚的往世書與密續文獻，各書的細節不同（例如是誰分割了身體、落下了幾處、哪個部位落在哪裡）。學者 D. C. Sircar 的研究整理了這些聖地名錄的演變。本頁的清單與部位依維基百科「Shakti Peetha」條目整理（2026-12-10 查閱），只作為入門，不代表唯一正確的版本。",
 caution:"要分清楚兩件事：女神薩蒂的神話，與歷史上被稱為「sati」的寡婦殉葬習俗。後者是一種社會習俗，1829 年的孟加拉禁令與 1987 年的《防止殉夫法》都明令禁止；把它浪漫化為「女神的榜樣」是錯誤的。",
 points:["薩蒂是達剎的女兒、濕婆的第一任妻子","達剎的祭典不邀請濕婆，薩蒂受辱而投火","雄賢（Vīrabhadra）摧毀祭典，達剎後來被換上山羊頭","身體被分割、落地成為聖地的情節見於較晚的文獻，版本不一","聖地的數量各書不同：7、18、42、51、52、64、108 等","〈十八大夏克提聖地頌〉傳為商羯羅所作（作者歸屬是傳統說法）","依該清單，伽耶是胸部，瓦拉納西的廣目女神是耳環","依維基百科條目，四處主要聖地是卡馬基亞、普里的 Vimala、迦梨格特與 Tara Tarini","薩蒂轉生為帕爾瓦蒂","女神薩蒂與寡婦殉葬習俗是兩回事，後者已被法律禁止"],
 refs:[["維基百科","Shakti Peetha（條目；本頁的清單與部位依此整理）","https://en.wikipedia.org/wiki/Shakti_Peetha","百科條目（引用其中的原始文獻名錄）","2026-12-10"],["D. C. Sircar","The Śākta Pīṭhas（1948；修訂版 1973）","","學術專書",""],["David Kinsley","Hindu Goddesses（1986），帕爾瓦蒂相關章節","","學術專書",""]]
};
HOTSPOTS.shiva.short=["新月","恆河","第三眼","青頸","蛇","聖灰","三叉戟","手鼓","南迪","林伽"];
HOTSPOTS.kali.short=["膚色","三眼","舌頭","頭串","臂裙","劍","斷首","手印","長髮","濕婆"];
function v74Pts(prefix, pts){
  const ids=pts.map((_,j)=>prefix+"-"+(j+1));
  return '<div class="card"><h3>重點學習（'+pts.length+' 項）</h3>'+knWhoBar()+'<p class="muted" data-knprog="'+ids.join(",")+'">'+esc(knProgText(ids))+'</p>'+pts.map((p,j)=>'<div class="kn-item"><div>'+(j+1)+'．'+esc(p)+'</div>'+knBtns(ids[j])+'</div>').join("")+'</div>';
}
function v74Refs(refs){ return '<details class="card"><summary><strong>可靠參考資料</strong></summary><ul class="bv-mini">'+refs.map(r=>'<li>'+esc(r[0])+'，'+esc(r[1])+'；類型：'+esc(r[3])+(r[2]?'；網址：'+esc(r[2]):'')+(r[4]?'；查閱日期：'+esc(r[4]):'')+'</li>').join("")+'</ul></details>'; }
function v74Notes(sid){ const N=STATE.v74Notes||{}; return '<div class="card"><h3>個人心得與導遊回答</h3>'+KN_WHO.map(([w,l])=>'<label class="j-field"><span>'+l+'</span><textarea data-v74note="'+w+'|'+sid+'" placeholder="'+l+'：心得、導遊回答或想查證的事">'+esc(((N[w]||{})[sid])||"")+'</textarea></label>').join("")+'</div>'; }
function v74ModeBar(){ const modes=[["30","30 秒核心理解"],["3","3 分鐘故事導讀"],["full","完整深度研究"],["field","現場探索與重點筆記"]]; return '<div class="row" role="group" aria-label="閱讀模式">'+modes.map(([k,l])=>'<button class="'+(v74Mode===k?"primary":"")+'" data-v74mode="'+k+'" aria-pressed="'+(v74Mode===k)+'">'+l+'</button>').join("")+'</div>'; }
function v74Scroll(svg,note,sx){ return '<div'+(sx?' data-scrollx="'+sx+'"':'')+' style="overflow-x:auto;-webkit-overflow-scrolling:touch;border-radius:12px">'+svg+'</div>'+(note?'<p class="muted" style="font-size:12px;margin:4px 0 0">'+note+'</p>':''); }
/* 知識熱點圖（400×400，手機上字仍可讀） */
function hsSvg(key){
  const H=HOTSPOTS[key], n=H.items.length, cx=200, cy=200, R=112;
  let s='<svg viewBox="0 0 400 400" role="img" aria-label="'+esc(H.title)+'（原創知識圖解）" style="width:100%;max-width:440px;height:auto;display:block;margin:0 auto;background:#FFF8EF;border-radius:12px">';
  s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="none" stroke="#E7AB45" stroke-width="1.5" stroke-dasharray="3 6"/>';
  if(key==="shiva") s+='<circle cx="200" cy="200" r="58" fill="#5B6C8F"/><path d="M182 166 a20 20 0 1 0 36 0 a15 15 0 1 1 -36 0" fill="#F3E2C4"/><path d="M186 192 h28 M186 199 h28 M186 206 h28" stroke="#F3E2C4" stroke-width="2.5"/><ellipse cx="200" cy="184" rx="4" ry="7" fill="#B54708"/><path d="M172 228 C190 242 210 242 228 228" stroke="#1F7A5A" stroke-width="4" fill="none"/>';
  else s+='<circle cx="200" cy="200" r="58" fill="#22304F"/><ellipse cx="185" cy="192" rx="7" ry="4" fill="#F3E2C4"/><ellipse cx="215" cy="192" rx="7" ry="4" fill="#F3E2C4"/><ellipse cx="200" cy="176" rx="4" ry="7" fill="#E7AB45"/><path d="M194 214 h12 v16 a6 6 0 0 1 -12 0z" fill="#C0392B"/>'+[...Array(9)].map((_,i)=>{ const a=Math.PI*(0.15+0.7*i/8); return '<circle cx="'+(200+46*Math.cos(a)).toFixed(1)+'" cy="'+(200+46*Math.sin(a)).toFixed(1)+'" r="5" fill="#F3E2C4" stroke="#22304F"/>'; }).join("");
  H.items.forEach((it,i)=>{ const a=-Math.PI/2+i*2*Math.PI/n, c=Math.cos(a), sn=Math.sin(a); const x=cx+R*c, y=cy+R*sn;
    const anc=c>0.3?"start":(c<-0.3?"end":"middle"); const lx=x+(anc==="start"?20:anc==="end"?-20:0), ly=y+(anc==="middle"?(sn<0?-22:30):5);
    s+='<line x1="'+(cx+60*c).toFixed(1)+'" y1="'+(cy+60*sn).toFixed(1)+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="#C9A06B" stroke-width="1.2"/>'
     +'<g data-hs="'+key+'|'+i+'" style="cursor:pointer"><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="15" fill="#B54708"/><text x="'+x.toFixed(1)+'" y="'+(y+5).toFixed(1)+'" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">'+(i+1)+'</text>'
     +'<text x="'+lx.toFixed(1)+'" y="'+ly.toFixed(1)+'" text-anchor="'+anc+'" font-size="15" font-weight="700" fill="#262626">'+esc(H.short[i])+'</text></g>'; });
  return s+'</svg>';
}
function hsBlock(key){ const H=HOTSPOTS[key]; return '<figure class="card illus" style="margin:0 0 10px"><h3 style="margin:0 0 6px">'+esc(H.title)+'</h3>'+hsSvg(key)+'<div class="hs-info" id="hs-'+key+'" role="status" style="margin-top:8px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;line-height:1.8"><strong>點選圖上的數字</strong>，看每一個象徵的意思。</div><figcaption class="muted" style="font-size:12px;margin-top:6px">原創知識圖解｜以符號排列呈現，不是神像的複製；每項詮釋依不同傳統而異。</figcaption><details style="margin-top:6px"><summary>文字版（'+H.items.length+' 項）</summary><ol class="bv-mini">'+H.items.map(it=>'<li><strong>'+esc(it[0])+'</strong>：'+esc(it[1])+'</li>').join("")+'</ol></details></figure>'; }
/* 夏克提聖地經緯度示意圖：原寸 600×600，可左右滑動；相近的點以引線錯開 */
function peethaLayout(){
  const X=lon=>40+(lon-64)*18, Y=lat=>570-(lat-6)*18.4;
  const pts=PEETHA18.map(p=>({id:"a"+p[0],lab:String(p[0]),ax:X(p[4]),ay:Y(p[3]),kind:(p[0]===16||p[0]===17)?"trip":"list"}))
   .concat(PEETHA_OTHER.filter(p=>p[0].indexOf("卡馬基亞")<0).map((p,i)=>({id:"b"+PEETHA_OTHER.indexOf(p),lab:"",ax:X(p[3]),ay:Y(p[2]),kind:"other"})))
   .concat([{id:"k",lab:"",ax:X(77.26),ay:Y(28.55),kind:"kalkaji"}]);
  pts.forEach(p=>{ p.x=p.ax; p.y=p.ay; });
  for(let it=0;it<120;it++){ for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){ const a=pts[i], b=pts[j]; let dx=b.x-a.x, dy=b.y-a.y; let d=Math.hypot(dx,dy); if(d<26){ if(d<0.01){ dx=1; dy=0.5; d=1.1; } const m=(26-d)/2; a.x-=dx/d*m; a.y-=dy/d*m; b.x+=dx/d*m; b.y+=dy/d*m; } }
    pts.forEach(p=>{ p.x+=(p.ax-p.x)*0.04; p.y+=(p.ay-p.y)*0.04; }); }
  return {pts,X,Y};
}
function peethaMap(){
  const {pts,X,Y}=peethaLayout();
  let s='<svg viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="夏克提聖地經緯度示意圖" style="display:block;background:#FFF8EF;border-radius:12px;max-width:none">';
  for(let lo=65;lo<=90;lo+=5) s+='<line x1="'+X(lo)+'" y1="20" x2="'+X(lo)+'" y2="572" stroke="#E7DACC"/><text x="'+X(lo)+'" y="590" text-anchor="middle" font-size="12" fill="#6B5F52">'+lo+'°E</text>';
  for(let la=10;la<=35;la+=5) s+='<line x1="34" y1="'+Y(la)+'" x2="590" y2="'+Y(la)+'" stroke="#E7DACC"/><text x="30" y="'+(Y(la)+4)+'" text-anchor="end" font-size="12" fill="#6B5F52">'+la+'°N</text>';
  [["德里",28.61,77.21],["孟買",19.08,72.88]].forEach(([n,la,lo])=>{ s+='<rect x="'+(X(lo)-3)+'" y="'+(Y(la)-3)+'" width="6" height="6" fill="#6B5F52"/><text x="'+(X(lo)-6)+'" y="'+(Y(la)+16)+'" text-anchor="end" font-size="12" fill="#6B5F52">'+n+'</text>'; });
  pts.forEach(p=>{ if(Math.hypot(p.x-p.ax,p.y-p.ay)>4) s+='<line x1="'+p.ax.toFixed(1)+'" y1="'+p.ay.toFixed(1)+'" x2="'+p.x.toFixed(1)+'" y2="'+p.y.toFixed(1)+'" stroke="#8A5D00" stroke-width="1"/>'; s+='<circle cx="'+p.ax.toFixed(1)+'" cy="'+p.ay.toFixed(1)+'" r="2.5" fill="#8A5D00"/>'; });
  pts.forEach(p=>{ const x=p.x.toFixed(1), y=p.y.toFixed(1);
    if(p.kind==="list"||p.kind==="trip") s+='<g data-pp="'+p.id+'" style="cursor:pointer"><circle cx="'+x+'" cy="'+y+'" r="11" fill="'+(p.kind==="trip"?"#1F7A5A":"#E7AB45")+'" stroke="#B54708" stroke-width="1.5"/><text x="'+x+'" y="'+(p.y+4).toFixed(1)+'" text-anchor="middle" font-size="11" font-weight="700" fill="'+(p.kind==="trip"?"#fff":"#262626")+'">'+p.lab+'</text></g>';
    else if(p.kind==="other") s+='<g data-pp="'+p.id+'" style="cursor:pointer"><rect x="'+(p.x-8).toFixed(1)+'" y="'+(p.y-8).toFixed(1)+'" width="16" height="16" fill="#C0392B" transform="rotate(45 '+x+' '+y+')"/></g>';
    else s+='<g data-pp="k" style="cursor:pointer"><circle cx="'+x+'" cy="'+y+'" r="10" fill="#fff" stroke="#1F7A5A" stroke-width="3" stroke-dasharray="3 2"/></g>'; });
  s+='<rect x="392" y="24" width="196" height="108" rx="8" fill="#FFF8EF" stroke="#E7DACC"/><circle cx="408" cy="42" r="8" fill="#E7AB45" stroke="#B54708"/><text x="422" y="46" font-size="12" fill="#262626">〈十八大聖地頌〉清單</text><circle cx="408" cy="66" r="8" fill="#1F7A5A" stroke="#B54708"/><text x="422" y="70" font-size="12" fill="#262626">本次行程（16、17）</text><rect x="402" y="84" width="12" height="12" fill="#C0392B" transform="rotate(45 408 90)"/><text x="422" y="94" font-size="12" fill="#262626">四處主要聖地等</text><circle cx="408" cy="114" r="8" fill="#fff" stroke="#1F7A5A" stroke-width="3" stroke-dasharray="3 2"/><text x="422" y="118" font-size="12" fill="#262626">迦梨女神廟（2/24）</text>';
  return s+'</svg>';
}
/* 女神關係圖：直式排列，手機不必左右滑動 */
const GD_NODES=[["shakti",185,36,"大女神／夏克提","kn:shakti"],["sati",55,120,"薩蒂","topic:sati"],["parvati",180,120,"帕爾瓦蒂","kn:parvati"],["lakshmi",318,120,"吉祥天女","kn:lakshmi"],["durga",80,200,"杜爾迦","kn:durga"],["kali",215,200,"迦梨","deity:kali"],["saraswati",318,200,"辯才天女","kn:saraswati"],["navadurga",70,290,"九女神","gd:navadurga"],["matrika",195,290,"七母神","gd:matrika"],["mahavidya",308,290,"十大智慧女神","kn:mahavidya"],["tripura",268,380,"三城之美・吉祥輪","gd:srividya"],["local",112,460,"本次行程的地方女神","gd:local"]];
const GD_EDGES=[["shakti","sati"],["shakti","parvati"],["sati","parvati"],["parvati","durga"],["parvati","kali"],["durga","kali"],["durga","navadurga"],["kali","matrika"],["kali","mahavidya"],["mahavidya","tripura"],["shakti","lakshmi"],["shakti","saraswati"],["parvati","local"]];
function gdAttr(ref){ if(ref.indexOf("gd:")===0) return 'data-gd="'+ref.slice(3)+'"'; if(ref.indexOf("kn:")===0) return 'data-v74ent="'+ref+'"'; return 'data-v74go="'+ref+'"'; }
function goddessDiagram(){
  const P={}; GD_NODES.forEach(n=>P[n[0]]=n);
  let s='<svg viewBox="0 0 370 540" role="img" aria-label="女神關係圖（常見的一種整理）" style="width:100%;max-width:480px;height:auto;display:block;margin:0 auto;background:#FFF8EF;border-radius:12px">';
  GD_EDGES.forEach(([a,b])=>{ s+='<line x1="'+P[a][1]+'" y1="'+P[a][2]+'" x2="'+P[b][1]+'" y2="'+P[b][2]+'" stroke="#C9A06B" stroke-width="1.6"/>'; });
  GD_NODES.forEach(n=>{ const w=Math.max(74,n[3].length*15+22), top=n[0]==="shakti";
    s+='<g '+gdAttr(n[4])+' style="cursor:pointer"><rect x="'+(n[1]-w/2)+'" y="'+(n[2]-17)+'" width="'+w+'" height="34" rx="17" fill="'+(top?"#B54708":"#F3E2C4")+'" stroke="#B54708" stroke-width="1.5"/><text x="'+n[1]+'" y="'+(n[2]+5)+'" text-anchor="middle" font-size="14" font-weight="700" fill="'+(top?"#fff":"#262626")+'">'+esc(n[3])+'</text></g>'; });
  s+='<text x="185" y="508" text-anchor="middle" font-size="12" fill="#6B5F52">連線表示常見的關係（轉世、形態、所屬群組）</text><text x="185" y="526" text-anchor="middle" font-size="12" fill="#6B5F52">不同傳統的說法並不一致</text>';
  return s+'</svg>';
}
const DEITY_FACETS=[["etym","名稱與語源"],["origin","起源及歷史沿革"],["tradition","所屬宗教與教派"],["texts","經典記載"],["myths","主要神話故事"],["family","神祇關係及家族"],["forms","不同化身與形象"],["appearance","外貌及顏色象徵"],["attributes","手印、姿勢、武器與法器"],["vahana","坐騎"],["thought","宗教思想"],["worship","祭祀、節日與奉獻"],["art","代表性藝術作品"],["temples","主要神廟及朝聖地"],["trip","與此次印度旅行的關聯"],["reflection","現代生命哲學反思"]];
function v74DeityPage(id){
  const D=DEITY_PAGES[id]; if(!D) return v74Back()+'<div class="card"><p>找不到這位神祇。</p></div>';
  const head='<div class="card"><p class="muted" style="margin:0">'+v74Tag("dei")+' 神祇深度頁・'+esc((ACADEMIES.find(a=>a.id===D.acad)||{}).zh||"")+'</p><h2 style="margin:6px 0 2px">'+esc(D.zh)+'</h2><p class="muted" style="margin:0 0 8px">'+esc(D.en)+'・'+esc(D.sa)+'</p><p style="line-height:1.9;margin:0 0 8px">'+esc(D.core)+'</p>'+knBtns("dp-"+id)+'</div>';
  let body="";
  if(v74Mode==="30") body='<div class="card"><h3>30 秒核心理解</h3><p style="line-height:1.9">'+esc(D.core)+'</p><p class="muted" style="font-size:13px">想看更多：切換到「3 分鐘故事導讀」或「完整深度研究」。</p></div>';
  else if(v74Mode==="3") body='<div class="card"><h3>3 分鐘故事導讀</h3><p style="line-height:1.9">'+esc(D.myths)+'</p><p style="line-height:1.9">'+esc(D.thought)+'</p></div>'+hsBlock(D.hs);
  else if(v74Mode==="field") body='<div class="card"><h3>現場探索</h3><p style="line-height:1.9">'+esc(D.trip)+'</p><h4>辨識神像的線索</h4><p style="line-height:1.9">'+esc(D.appearance)+'</p><p style="line-height:1.9">'+esc(D.attributes)+'</p></div>'+hsBlock(D.hs)+v74Pts("dpp-"+id,D.points)+v74Notes("deity-"+id);
  else {
    const toc='<details class="card"><summary><strong>目錄</strong></summary><ol class="bv-mini">'+DEITY_FACETS.map(([k,l])=>'<li><a href="#dpf-'+k+'">'+l+'</a></li>').join("")+(id==="shiva"?'<li><a href="#dpf-jl">十二光明林伽</a></li>':'')+'<li><a href="#dpf-pts">重點學習</a></li></ol></details>';
    body=toc+hsBlock(D.hs)+DEITY_FACETS.map(([k,l])=>'<details class="card" id="dpf-'+k+'" open><summary><strong>'+l+'</strong></summary><p style="line-height:1.9">'+esc(D[k])+'</p></details>').join("")
      +(id==="shiva"?'<details class="card" id="dpf-jl" open><summary><strong>十二光明林伽（Jyotirliṅga）</strong></summary><p class="muted" style="font-size:13px">依常見的〈十二光明林伽頌〉清單；有幾處的位置在不同傳統中有爭議，已標示。</p><ol class="bv-mini">'+JYOTIRLINGA.map(j=>'<li><strong>'+esc(j[1])+'</strong>（'+esc(j[0])+'）・'+esc(j[2])+(j[3]?'　<span class="muted">'+esc(j[3])+'</span>':'')+'</li>').join("")+'</ol></details>':'')
      +'<div id="dpf-pts">'+v74Pts("dpp-"+id,D.points)+'</div>'+v74Refs(D.refs)+v74Notes("deity-"+id);
  }
  const rel=[...((kdbBuild()["kn:"+D.kn]||{}).links||[])];
  const more=D.more?'<div class="row">'+D.more.map(v74ItemBtn).join("")+'</div>':id==="kali"?'<div class="row"><button class="kn-link" data-v74go="topic:goddess">女神與夏克提總覽</button><button class="kn-link" data-v74go="topic:sati">薩蒂與夏克提聖地</button><button class="kn-link" data-v74go="temple:kalkaji">迦梨女神廟導覽（2/24）</button></div>'
    :'<div class="row"><button class="kn-link" data-v74go="topic:sati">薩蒂與夏克提聖地</button><button class="kn-link" data-v74go="academy:ac03">濕婆宇宙智慧學院</button>'+v74ItemBtn("site:t02")+'</div>';
  return v74Back()+head+v74ModeBar()+body+'<div class="card"><h3>延伸閱讀</h3>'+more+'</div>'+(rel.length?'<div class="card"><h3>知識關聯</h3><div class="row">'+rel.map(v74EntBtn).join("")+'</div></div>':'');
}
function v74SatiPage(){
  const t=SATI_TOPIC;
  return v74Back()+'<div class="card"><p class="muted" style="margin:0">'+v74Tag("myth")+' 女神與夏克提專題</p><h2 style="margin:6px 0">薩蒂與夏克提聖地</h2>'+knBtns("tp-sati")+'</div>'
   +'<div class="card"><h3>故事</h3><p style="line-height:1.9">'+esc(t.story)+'</p><p class="muted" style="font-size:13px">'+kindTag("神話")+' 以上為神話敘事，不是歷史事件。</p></div>'
   +'<div class="card"><h3>不同的版本與學術整理</h3><p style="line-height:1.9">'+esc(t.versions)+'</p></div>'
   +'<figure class="card illus" style="margin:0 0 10px"><h3 style="margin:0 0 6px">夏克提聖地經緯度示意圖</h3>'+v74Scroll(peethaMap(),"可左右滑動（一開始置中在本次行程的伽耶與瓦拉納西）。點圓點或菱形，看聖地名稱與傳統說法；細線把位置相近的點錯開，小點才是實際位置。",418)+'<div class="hs-info" id="pp-info" role="status" style="margin-top:8px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;line-height:1.8"><strong>點選地圖上的點</strong>，看聖地名稱與傳統說法。</div><figcaption class="muted" style="font-size:12px;margin-top:6px">原創示意圖｜依經緯度排列，不是比例地圖，也沒有畫國界；部分聖地位於今天的巴基斯坦、孟加拉、斯里蘭卡等地。</figcaption></figure>'
   +'<details class="card" open><summary><strong>聖地數量：各經典說法不同</strong></summary><ul class="bv-mini">'+PEETHA_LISTS.map(x=>'<li><strong>'+esc(x[0])+'</strong>：'+esc(x[1])+'</li>').join("")+'</ul></details>'
   +'<details class="card"><summary><strong>〈十八大夏克提聖地頌〉的清單與部位（依維基百科整理）</strong></summary><ol class="bv-mini">'+PEETHA18.map(p=>'<li>'+esc(p[1])+'：'+esc(p[2])+((p[0]===16||p[0]===17)?'　<span class="tag v74-st-trip">本次行程</span>':'')+'</li>').join("")+'</ol></details>'
   +'<details class="card"><summary><strong>四處主要聖地與其他著名聖地</strong></summary><ul class="bv-mini">'+PEETHA_OTHER.map(p=>'<li><strong>'+esc(p[0])+'</strong>：'+esc(p[1])+'</li>').join("")+'</ul><p class="muted" style="font-size:13px">四處主要聖地依維基百科條目，出自《女神薄伽梵往世書》與《迦梨迦往世書》的說法。</p></details>'
   +'<div class="card"><h3>與本次旅行的關聯</h3><div class="row"><button class="kn-link" data-v74go="temple:vishalakshi">廣目女神廟導覽（3/2）</button><button class="kn-link" data-v74go="temple:mangala-gauri">吉祥高麗女神廟導覽（3/6）</button><button class="kn-link" data-v74go="temple:kalkaji">迦梨女神廟導覽（2/24）</button>'+v74EntBtn("pla:manikarnika")+'</div><p class="muted" style="font-size:13px">德里的迦梨女神廟不在上述的十八處清單中，地方傳統的說法待核實；阿巴內里的歡喜女神廟不是夏克提聖地；伽耶的 Dakshina Kali 神像位於 Mangala Gauri 神廟群內，是迦梨的一種形象，不是另一處夏克提聖地。</p></div>'
   +'<div class="card"><h3>需要分清楚的事</h3><p style="line-height:1.9">'+esc(t.caution)+'</p></div>'
   +v74Pts("tpp-sati",t.points)+v74Refs(t.refs)+v74Notes("topic-sati");
}
function v74GoddessPage(){
  const g=GODDESS_TOPIC;
  return v74Back()+'<div class="card"><p class="muted" style="margin:0">'+v74Tag("trad")+' 女神與夏克提專題</p><h2 style="margin:6px 0">女神與夏克提：總覽與關係圖</h2>'+knBtns("tp-goddess")+'</div>'
   +'<figure class="card illus" style="margin:0 0 10px"><h3 style="margin:0 0 6px">女神關係圖</h3>'+goddessDiagram()+'<p class="muted" style="font-size:12px;margin:4px 0 0">點名稱跳到相關知識或下方段落；下方按鈕的內容相同。</p><div class="row" style="margin-top:8px">'+GD_NODES.map(n=>'<button class="ghost kn-link" '+gdAttr(n[4])+'>'+esc(n[3])+'</button>').join("")+'</div><figcaption class="muted" style="font-size:12px;margin-top:6px">原創關係圖｜學術整理與宗教傳統的常見說法。</figcaption></figure>'
   +'<div class="row" style="margin:0 0 10px"><button class="kn-link" data-v74go="deity:kali">迦梨深度頁</button><button class="kn-link" data-v74go="topic:sati">薩蒂與夏克提聖地</button><button class="kn-link" data-v74go="deity:shiva">濕婆深度頁</button></div>'
   +'<details class="card" open><summary><strong>《女神頌》的結構</strong></summary><p style="line-height:1.9">'+esc(g.dm)+'</p><p class="muted" style="font-size:13px">'+kindTag("經典")+'</p></details>'
   +'<details class="card" open><summary><strong>夏克提哲學</strong></summary><p style="line-height:1.9">'+esc(g.shakta)+'</p></details>'
   +'<details class="card" id="gd-navadurga"><summary><strong>九女神（Navadurgā）</strong></summary><p class="muted" style="font-size:13px">九夜節每晚敬拜其中一位（名單依常見的傳統）。</p><ol class="bv-mini">'+g.navadurga.map(x=>'<li><strong>'+esc(x[0])+'</strong>：'+esc(x[1])+'</li>').join("")+'</ol></details>'
   +'<details class="card" id="gd-matrika"><summary><strong>七母神（Saptamātṛkā）</strong></summary><p class="muted" style="font-size:13px">各大神的女性力量；另有八母神的說法，加入 Nārasiṃhī 等，各地不同。</p><ol class="bv-mini">'+g.matrika.map(x=>'<li><strong>'+esc(x[0])+'</strong>：'+esc(x[1])+'</li>').join("")+'</ol></details>'
   +'<details class="card" id="gd-srividya"><summary><strong>吉祥明、三城之美與吉祥輪</strong></summary><p style="line-height:1.9">'+esc(g.srividya)+'</p></details>'
   +'<details class="card"><summary><strong>女神祭典</strong></summary><p style="line-height:1.9">'+esc(g.festivals)+'</p></details>'
   +'<details class="card" id="gd-local"><summary><strong>地方女神信仰</strong></summary><p style="line-height:1.9">'+esc(g.local)+'</p></details>'
   +'<div class="card"><h3>本次行程的四座女神廟</h3><div class="row">'+Object.keys(TEMPLE_GUIDES).map(k=>'<button class="kn-link" data-v74go="temple:'+k+'">'+esc(TEMPLE_GUIDES[k].name)+'（'+kdbMd(TEMPLE_GUIDES[k].date)+'）</button>').join("")+'</div></div>'
   +v74Refs([["David Kinsley","Hindu Goddesses（1986）","","學術專書",""],["Thomas Coburn","Encountering the Goddess: A Translation of the Devī-Māhātmya and a Study of Its Interpretation（1991）","","學術譯本",""],["UNESCO 非物質文化遺產","Durga Puja in Kolkata（2021 年列入）","","官方資料",""]]);
}
function v74TemplePage(k){
  const g=TEMPLE_GUIDES[k], a=DATA.attractions[k]; if(!g||!a) return v74Back()+'<div class="card"><p>找不到導覽。</p></div>';
  const sec=(l,v)=>'<details class="card" open><summary><strong>'+l+'</strong></summary><p style="line-height:1.9">'+esc(v)+'</p></details>';
  const L=Object.assign({rel:"這座神廟屬於什麼宗教？",deity:"供奉哪一尊神？",why:"神廟為什麼建立於此？",hist:"歷史及神話",texts:"相關經典",arch:"建築與宗教符號",icon:"神像與法器辨識",ritual:"祭祀及節慶",etiquette:"參拜資格及文化禮儀"},g.labels||{});
  return v74Back()+'<div class="card"><p class="muted" style="margin:0">'+v74Tag("pla")+' 宗教智慧導覽</p><h2 style="margin:6px 0 2px">'+esc(g.name)+'</h2><p class="muted" style="margin:0 0 6px">'+esc(g.loc)+'</p><p><span class="tag v74-st-trip">本次行程</span>　造訪日期：'+kdbMd(g.date)+'</p>'+knBtns("tg-"+k)+'</div>'
   +sec(L.rel,g.rel)+sec(L.deity,g.deity)+sec(L.why,g.why)+sec(L.hist,g.hist)+sec(L.texts,g.texts)+sec(L.arch,g.arch)
   +'<div class="card"><h3>現場值得觀察的 '+g.observe.length+' 個細節</h3><ol>'+g.observe.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ol></div>'
   +sec(L.icon,g.icon)+sec(L.ritual,g.ritual)+sec(L.etiquette,g.etiquette)
   +'<details class="card" open><summary><strong>'+g.ask.length+' 個中英文導遊提問</strong></summary><ol class="bv-mini">'+g.ask.map(q=>'<li>'+esc(q[0])+'<br><span class="muted">'+esc(q[1])+'</span></li>').join("")+'</ol></details>'
   +'<div class="card"><h3>相關學習與其他景點</h3><div class="row">'+g.related.map(r=>/^(hall|dp|tp|tg|my|ph|rt):/.test(r)?v74ItemBtn(r):v74EntBtn(r)).join("")+(g.site?'<button class="kn-link" data-v74nav="site:'+g.site+'">神聖場域深度導覽</button>':'')+v74EntBtn("pla:"+k)+'<button class="kn-link" data-v74go="topic:goddess">女神與夏克提總覽</button></div></div>'
   +'<p class="muted" style="font-size:12px">參拜規則、節慶日期與開放時間須以寺方或官方公告為準；標「待核實」的內容尚未找到可靠來源。</p>'
   +v74Notes("temple-"+k);
}
const V74B2_OWN={"dp-shiva":"神祇深度頁：濕婆","dp-kali":"神祇深度頁：迦梨","tp-sati":"專題：薩蒂與夏克提聖地","tp-goddess":"專題：女神與夏克提總覽"};
(function(){
  /* 學院與資料庫的串聯 */
  const ac=id=>ACADEMIES.find(a=>a.id===id);
  ac("ac03").items.unshift("dp:shiva"); ac("ac03").next="後續：怖畏、南面相等形象的獨立頁面";
  ac("ac04").items.unshift("dp:kali","tp:goddess","tp:sati","tg:kalkaji","tg:abhaneri","tg:vishalakshi","tg:mangala-gauri"); ac("ac04").next="後續：杜爾迦、帕爾瓦蒂、吉祥天女、辯才天女等神祇深度頁";
  ac("ac09").items.unshift("tg:kalkaji","tg:abhaneri","tg:vishalakshi","tg:mangala-gauri");
  const fI=v74ItemBtn; v74ItemBtn=function(ref){
    if(ref.indexOf("dp:")===0){ const d=DEITY_PAGES[ref.slice(3)]; return d?'<button class="kn-link" data-v74go="deity:'+ref.slice(3)+'">神祇深度頁・'+esc(d.zh)+'</button>':''; }
    if(ref==="tp:sati") return '<button class="kn-link" data-v74go="topic:sati">專題・薩蒂與夏克提聖地</button>';
    if(ref==="tp:goddess") return '<button class="kn-link" data-v74go="topic:goddess">專題・女神與夏克提總覽</button>';
    if(ref.indexOf("tg:")===0){ const g=TEMPLE_GUIDES[ref.slice(3)]; return g?'<button class="kn-link" data-v74go="temple:'+ref.slice(3)+'">神廟導覽・'+esc(g.name)+'</button>':''; }
    return fI(ref);
  };
  const fC=v74Count; v74Count=function(a){ const own=a.items.filter(r=>/^(dp|tp|tg):/.test(r)); return fC({items:a.items.filter(r=>!/^(dp|tp|tg):/.test(r))})+own.length; };
  const fR=v74Render; v74Render=function(){ const v=v74View||"";
    if(v.indexOf("deity:")===0) return v74DeityPage(v.slice(6));
    if(v==="topic:sati") return v74SatiPage();
    if(v==="topic:goddess") return v74GoddessPage();
    if(v.indexOf("temple:")===0) return v74TemplePage(v.slice(7));
    return fR(); };
  const fE=v74EntityPage; v74EntityPage=function(id){ const h=fE(id); const extra=[];
    Object.keys(DEITY_PAGES).forEach(d=>{ if(id==="kn:"+DEITY_PAGES[d].kn) extra.push('<button class="primary" data-v74go="deity:'+d+'">閱讀神祇深度頁</button>'); });
    if(id==="kn:sati"||id==="myth:sati-daksha") extra.push('<button class="primary" data-v74go="topic:sati">薩蒂與夏克提聖地專題</button>');
    if(id==="trad:shakta"||id==="kn:shakti"||id==="kn:durga"||id==="kn:mahavidya") extra.push('<button class="primary" data-v74go="topic:goddess">女神與夏克提總覽</button>');
    if(id.indexOf("pla:")===0&&TEMPLE_GUIDES[id.slice(4)]) extra.push('<button class="primary" data-v74go="temple:'+id.slice(4)+'">宗教智慧導覽</button>');
    if(!extra.length) return h; const mk='<div class="row">'; const i=h.indexOf(mk); return i<0?h:h.slice(0,i)+'<div class="row" style="margin-bottom:6px">'+extra.join("")+'</div>'+h.slice(i); };
  const fX=v74Index; v74Index=function(kind){ let h=fX(kind); if(kind==="dei"){ const E=kdbBuild(); Object.keys(DEITY_PAGES).forEach(d=>{ const e=E["kn:"+DEITY_PAGES[d].kn]; if(!e) return; const mk='data-v74ent="kn:'+DEITY_PAGES[d].kn+'"><span><strong>'+esc(e.zh)+'</strong>'; h=h.replace(mk,mk.replace('</strong>',' ★ 深度頁</strong>')); }); h=h.replace('從第二批（濕婆、女神、夏克提）開始逐一完成。','第二批已完成濕婆與迦梨（標 ★），其餘逐批完成。'); } return h; };
  const fH=v74Home; v74Home=function(){ const h=fH(); const add='<div class="card" style="margin:10px 0 0;border-color:#E7AB45"><strong>第二批新增：濕婆、女神與夏克提</strong><div class="row" style="margin-top:6px"><button class="kn-link" data-v74go="deity:shiva">濕婆深度頁</button><button class="kn-link" data-v74go="deity:kali">迦梨深度頁</button><button class="kn-link" data-v74go="topic:sati">薩蒂與夏克提聖地</button><button class="kn-link" data-v74go="topic:goddess">女神總覽與關係圖</button>'+Object.keys(TEMPLE_GUIDES).map(k=>'<button class="kn-link" data-v74go="temple:'+k+'">'+esc(TEMPLE_GUIDES[k].name)+'</button>').join("")+'</div></div>'; const i=h.lastIndexOf('</section>'); return i<0?h+add:h.slice(0,i)+add+h.slice(i); };
  const fD=dayLinksHtml; dayLinksHtml=function(d){ const h=fD(d); const ks=(d.places||[]).filter(k=>TEMPLE_GUIDES[k]); return h+(ks.length?'<div class="card"><h3>宗教智慧導覽</h3><div class="row">'+ks.map(k=>'<button class="kn-link" data-v74go="temple:'+k+'">'+esc(TEMPLE_GUIDES[k].name)+'</button>').join("")+'</div></div>':''); };
  const fS=siteDetail; siteDetail=function(id){ const h=fS(id); const ks=Object.keys(TEMPLE_GUIDES).filter(k=>TEMPLE_GUIDES[k].site===id); return h+(ks.length?'<div class="card"><h3>V7.4 宗教智慧導覽</h3><div class="row">'+ks.map(k=>'<button class="kn-link" data-v74go="temple:'+k+'">'+esc(TEMPLE_GUIDES[k].name)+'：觀察細節與 10 個導遊提問</button>').join("")+'</div></div>':''); };
  const fK=knOwn; knOwn=function(id){
    let m=/^dpp-(\w+)-(\d+)$/.exec(id); if(m&&DEITY_PAGES[m[1]]){ const p=DEITY_PAGES[m[1]].points[Number(m[2])-1]; return p?{t:p,d:"",k:"宗教",src:null}:null; }
    m=/^tpp-sati-(\d+)$/.exec(id); if(m){ const p=SATI_TOPIC.points[Number(m[1])-1]; return p?{t:p,d:"",k:"神話",src:null}:null; }
    if(V74B2_OWN[id]) return {t:V74B2_OWN[id],d:"",k:"宗教",src:null};
    m=/^tg-(.+)$/.exec(id); if(m&&TEMPLE_GUIDES[m[1]]) return {t:"神廟導覽："+TEMPLE_GUIDES[m[1]].name,d:"",k:"宗教",src:null};
    return fK(id); };
  const fA=knAllIds; knAllIds=function(){ const out=fA(); Object.keys(DEITY_PAGES).forEach(d=>DEITY_PAGES[d].points.forEach((_,i)=>out.push("dpp-"+d+"-"+(i+1)))); SATI_TOPIC.points.forEach((_,i)=>out.push("tpp-sati-"+(i+1))); return out; };
})();
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("[data-hs],[data-pp],[data-gd]"):null; if(!t) return;
  safe(()=>{
    const hs=t.getAttribute("data-hs"), pp=t.getAttribute("data-pp"), gd=t.getAttribute("data-gd");
    if(hs){ const [k,i]=hs.split("|"); const it=HOTSPOTS[k].items[Number(i)]; const box=document.getElementById("hs-"+k); if(box) box.innerHTML='<strong>'+(Number(i)+1)+'．'+esc(it[0])+'</strong>：'+esc(it[1]); return; }
    if(gd){ const d=document.getElementById("gd-"+gd); if(d){ d.open=true; d.scrollIntoView({block:"start",behavior:"smooth"}); } return; }
    if(pp){ const box=document.getElementById("pp-info"); if(!box) return; let html="";
      if(pp==="k") html='<strong>德里・迦梨女神廟（Kalkaji）</strong>：本次行程 2/24。不在〈十八大夏克提聖地頌〉的清單中，地方傳統的說法待核實。';
      else if(pp[0]==="a"){ const p=PEETHA18.find(x=>x[0]===Number(pp.slice(1))); html='<strong>'+p[0]+'．'+esc(p[1])+'</strong>：傳統說薩蒂的「'+esc(p[2])+'」落在此地（依〈十八大夏克提聖地頌〉的清單整理；其他經典的說法可能不同）。'+(p[0]===16?'本次行程 3/6。':(p[0]===17?'本次行程 3/2。':'')); }
      else { const p=PEETHA_OTHER[Number(pp.slice(1))]; html='<strong>'+esc(p[0])+'</strong>：'+esc(p[1])+'（依維基百科條目所列的傳統說法）。'; }
      box.innerHTML=html; return; }
  },"知識圖解");
});
(function(){ const fRd=render; render=function(tab,opts){ const r=fRd(tab,opts); try{ document.querySelectorAll("[data-scrollx]").forEach(el=>{ if(el.dataset.sxDone) return; el.dataset.sxDone="1"; el.scrollLeft=Math.max(0,Number(el.dataset.scrollx)-el.clientWidth/2); }); }catch(e){} return r; }; })();
