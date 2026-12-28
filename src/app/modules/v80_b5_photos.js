/* ===== V8.0 第五批｜照片介面：首頁輪播、每日照片、景點、神廟、學習館、神祇與神話頁、圖片來源頁 ===== */
document.head.insertAdjacentHTML("beforeend",'<style>'
 +'.v85-fig{margin:0 0 10px}.v85-fig img{width:100%;height:auto;max-height:420px;object-fit:cover;border-radius:12px;display:block;background:#EFE4D2}'
 +'.v85-fig figcaption{font-size:12px;line-height:1.6;color:var(--muted,#6B5F52);margin-top:4px}.v85-fig figcaption strong{color:var(--text,#262626);font-size:13px}'
 +'.v85-fig figcaption a{color:inherit;text-decoration:underline}.v85-note{display:inline-block;margin-left:6px;padding:0 6px;border-radius:8px;background:#FBF0D9;color:#7A4E10;font-size:11px}'
 +'.v85-off img{display:none}.v85-off::before{content:"照片沒有載入（可能沒有網路）";display:block;padding:18px 10px;border-radius:12px;background:#F3EADB;color:#6B5F52;font-size:13px;text-align:center}'
 +'.v85-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.v85-grid .v85-fig img{aspect-ratio:4/3;max-height:none}'
 +'.v85-grid .v85-fig figcaption{font-size:11px}.v85-grid .v85-fig figcaption strong{font-size:12px}'
 +'.v85-ps img{width:100%;height:auto;aspect-ratio:600/260;object-fit:cover;display:block}.v85-slcr{position:absolute;right:8px;bottom:8px;background:rgba(38,38,38,.62);color:#fff;border-radius:8px;padding:1px 7px;font-size:10px;max-width:55%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
 +'.v85-pl{display:grid;grid-template-columns:64px minmax(0,1fr);column-gap:10px;align-items:start}.v85-pl>.v85-th{grid-row:span 2;width:64px;height:64px;object-fit:cover;border-radius:10px;background:#EFE4D2}'
 +'.v85-cl{display:grid;grid-template-columns:72px minmax(0,1fr);gap:10px;align-items:start;padding:8px 0;border-top:1px solid var(--line,#E6DCCB)}.v85-cl img{width:72px;height:54px;object-fit:cover;border-radius:8px;background:#EFE4D2}.v85-cl p{margin:0;font-size:13px;line-height:1.6}'
 +'body.dark .v85-note{background:#4A3A1E;color:#F3E2C4}'
 +'</style>');
function v85Src(f){ return (typeof V85_EMB!=="undefined"&&V85_EMB&&V85_EMB[f])?V85_EMB[f]:"photos/"+f+".webp"; }
function v85Lic(p){ return p[4]?'<a href="'+esc(p[4])+'" target="_blank" rel="noopener">'+esc(p[3])+'</a>':esc(p[3]); }
function v85Credit(f){ const p=V85_PH[f]; if(!p) return ""; return '攝影：'+esc(p[2])+'｜'+v85Lic(p)+'｜<a href="'+esc(p[5])+'" target="_blank" rel="noopener">Wikimedia Commons 來源</a>'; }
function v85Img(f,cls,eager){ const p=V85_PH[f]; if(!p) return ""; return '<img'+(cls?' class="'+cls+'"':'')+' src="'+v85Src(f)+'" alt="'+esc(p[0])+'" '+(eager?'':'loading="lazy" ')+'decoding="async" width="'+p[7]+'" height="'+p[8]+'" data-v85img="'+f+'">'; }
function v85Fig(f,o){ o=o||{}; const p=V85_PH[f]; if(!p) return ""; const note=o.note!==undefined?o.note:p[1];
  return '<figure class="v85-fig'+(o.cls?' '+o.cls:'')+'">'+v85Img(f,"",o.eager)+'<figcaption><strong>'+esc(o.cap||p[0])+'</strong>'+(note?'<span class="v85-note">'+esc(note)+'</span>':'')+'<br>'+v85Credit(f)+'</figcaption></figure>'; }
/* 依景點代碼取得照片 */
function v85Attr(k){ const v=V85_MAP.attr[k]; if(!v) return null; return Array.isArray(v)?{f:v[0],note:v[1]}:{f:v,note:undefined}; }
function v85AttrFig(k,o){ const a=v85Attr(k); if(!a) return ""; return v85Fig(a.f,Object.assign({note:a.note},o||{})); }
function v85AttrByEn(en){ return Object.keys(DATA.attractions).find(k=>DATA.attractions[k].en===en)||null; }
/* 照片沒有載入時（例如離線），改顯示說明文字 */
document.addEventListener("error",e=>{ const t=e.target; if(t&&t.tagName==="IMG"&&t.dataset&&t.dataset.v85img){ const f=t.closest("figure"); if(f) f.classList.add("v85-off"); else t.style.visibility="hidden"; } },true);

/* 取代空白照片框：每日照片與果阿背景資料 */
photoSlots=function(city,name){
  const n=String(name||""); const add='<div class="row" style="margin:4px 0 0"><button class="ghost" data-go="sub" data-sub="album">加入自己拍的照片</button><button class="ghost" data-go="sub" data-sub="phcredits">圖片來源與授權</button></div>';
  const d=DATA.itinerary.find(x=>x.id===n);
  if(d){
    const ks=(d.places||[]).filter(k=>v85Attr(k));
    if(ks.length) return '<p class="muted" style="font-size:13px;margin:0 0 6px">今天景點的代表照片（Wikimedia Commons 自由授權，不是你們自己拍的）。</p><div class="v85-grid">'+ks.map(k=>v85AttrFig(k)).join("")+'</div>'+add;
    if(d.goa){ const gi=DATA.itinerary.filter(x=>x.goa).indexOf(d); const f=V85_MAP.goa[(gi<0?0:gi)%V85_MAP.goa.length]; return v85Fig(f,{note:"果阿海岸代表照片，不是你們度假村的實景"})+add; }
    return '<p class="muted" style="font-size:13px;margin:0">這一天以移動為主，沒有代表照片。</p>'+add;
  }
  const k=v85AttrByEn(n); if(k&&v85Attr(k)) return v85AttrFig(k);
  return '<div class="row" style="margin:6px 0;align-items:center;gap:8px"><span class="muted" style="font-size:13px;flex:1 1 200px">「'+esc(n||city||"這裡")+'」還沒有代表照片。</span><button class="ghost" data-go="sub" data-sub="album">加入自己拍的照片</button></div>';
};

/* 首頁封面：真實照片與原創插畫交錯 */
function v85Slides(){ const out=[]; const P=V85_MAP.hero;
  for(let i=0;i<Math.max(P.length,V80_SLIDES.length);i++){ if(P[i]) out.push({ph:P[i][0],cap:P[i][1]}); if(V80_SLIDES[i]) out.push({svg:V80_SLIDES[i][1],cap:V80_SLIDES[i][0]}); }
  return out; }
v80Hero=function(){ const S=v85Slides();
  const slide=(s,i)=>s.ph?'<figure class="v80-slide v85-ps" aria-label="'+esc(s.cap)+'">'+v85Img(s.ph,"",i===0)+'<figcaption class="v80-cap">'+esc(s.cap)+'</figcaption><span class="v85-slcr">攝影 '+esc(V85_PH[s.ph][2])+'｜'+esc(V85_PH[s.ph][3])+'</span></figure>'
    :'<figure class="v80-slide" aria-label="'+esc(s.cap)+'"><svg viewBox="0 0 600 260" role="img" aria-label="原創插畫：'+esc(s.cap)+'">'+s.svg+'</svg><figcaption class="v80-cap">'+esc(s.cap)+'（原創插畫）</figcaption></figure>';
  return '<section class="v80-hero" aria-label="封面"><div class="v80-head"><svg class="v80-arch" viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34 C60 34 70 4 120 4 H280 C330 4 340 34 400 34" fill="none" stroke="#E7AB45" stroke-width="2"/><path d="M190 22 q10 -18 20 0 q-10 -6 -20 0z" fill="#E7AB45"/></svg>'
  +'<p class="v80-brand1">均大♾️姿大</p><p class="v80-brand2">INDIA 2027 瘋狂探險之旅</p><p class="v80-en">— THE GREAT INDIAN ADVENTURE —</p><p class="v80-tag">在世界的盡頭，探索生命的無限可能</p><span class="v80-pill">2027/2/23～3/16｜22天21晚</span><p class="v80-arrive">3/17 清晨抵達台灣（@@TOKEN:t4@@ 04:20 桃園 T2）</p></div>'
  +'<div class="v80-car" id="v80Car" role="region" aria-label="封面照片與插畫輪播，可左右滑動">'+S.map(slide).join("")+'</div>'
  +'<div class="v80-dots" role="group" aria-label="切換封面">'+S.map((s,i)=>'<button data-v80slide="'+i+'" aria-label="第 '+(i+1)+' 張：'+esc(s.cap)+'" aria-current="'+(i===v80Slide)+'"></button>').join("")+'</div></section>'; };
(function(){ const fH=v80Home; v80Home=function(legacy){ return fH(legacy).replace('首頁插畫皆為原創；真實照片需取得授權後，可在「圖像與照片素材」匯入。','插畫皆為原創；照片來自 Wikimedia Commons 自由授權，攝影者與授權寫在每張照片下方，完整清單見「更多 → 圖片來源與授權」。'); }; })();

/* 今日探險控制中心：景點列加上小照片 */
(function(){ const fC=v80ControlCenter; v80ControlCenter=function(d){ let h=fC(d); if(!d) return h;
  (d.places||[]).forEach(k=>{ const a=DATA.attractions[k], p=v85Attr(k); if(!a||!p) return; const mk='<div class="kn-item"><div><strong>'+esc(a.zh)+'</strong>'; h=h.replace(mk,'<div class="kn-item v85-pl">'+v85Img(p.f,"v85-th")+'<div><strong>'+esc(a.zh)+'</strong>'); });
  return h; }; })();

/* 神廟參拜助手、神聖場域、學習館、景點知識頁：加上代表照片 */
(function(){
  const fT=v80TempleCard; v80TempleCard=function(t,open){ const h=fT(t,open); const f=V85_MAP.temple[t.id]; if(!f) return h; const i=h.indexOf('</summary>'); return i<0?h:h.slice(0,i+10)+v85Fig(f)+h.slice(i+10); };
  const fS=siteDetail; siteDetail=function(id){ const h=fS(id); const f=V85_MAP.site[id]; if(!f) return h; const i=h.indexOf('<div class="card"><h2>'); return i<0?h:h.slice(0,i)+'<div class="card">'+v85Fig(f)+'</div>'+h.slice(i); };
  const fH=hallDetail; hallDetail=function(h){ const out=fH(h); if(!h) return out; const f=V85_MAP.hall[h.id]; if(!f) return out; const m='<div class="card" id="hallCard">'; const i=out.indexOf(m); return i<0?out:out.slice(0,i+m.length)+v85Fig(f,{note:(V85_PH[f][1]||"本館代表圖")})+out.slice(i+m.length); };
  const fE=v74EntityPage; v74EntityPage=function(id){ const h=fE(id); if(String(id).indexOf("pla:")!==0) return h; const k=id.slice(4); if(!v85Attr(k)) return h; const i=h.indexOf('<div class="card"'); return i<0?h:h.slice(0,i)+'<div class="card">'+v85AttrFig(k)+'</div>'+h.slice(i); };
  const fD=v74DeityPage; v74DeityPage=function(id){ const h=fD(id); const f=V85_MAP.deity[id]; if(!f) return h; const m='<div class="row" role="group" aria-label="閱讀模式">'; const i=h.indexOf(m); return i<0?h:h.slice(0,i)+'<div class="card"><p class="muted" style="font-size:12px;margin:0 0 6px">相關場所照片</p>'+v85Fig(f)+'</div>'+h.slice(i); };
  const fM=v74MythPage; v74MythPage=function(k){ const h=fM(k); const f=V85_MAP.myth[k]; if(!f) return h; const i=h.indexOf('<div class="row" role="group" aria-label="閱讀模式">'); return i<0?h:h.slice(0,i)+'<div class="card"><p class="muted" style="font-size:12px;margin:0 0 6px">故事相關的地方</p>'+v85Fig(f)+'</div>'+h.slice(i); };
})();

/* 圖片來源與授權（全部照片） */
function v85CreditsPage(){
  const groups={}; Object.keys(V85_PH).forEach(f=>{ const g=V85_PH[f][6]||"其他"; (groups[g]=groups[g]||[]).push(f); });
  const n=Object.keys(V85_PH).length;
  const lic={}; Object.values(V85_PH).forEach(p=>{ lic[p[3]]=(lic[p[3]]||0)+1; });
  return backBar()+'<h2>圖片來源與授權</h2><div class="card"><p>App 裡的 '+n+' 張照片都來自 Wikimedia Commons，採自由授權（CC BY、CC BY-SA、CC0、公有領域、GFDL）。每張照片下方寫著攝影者、授權與來源連結。</p>'
   +'<p class="muted" style="font-size:13px">修改說明：照片已縮小並轉為 WebP 格式，沒有裁切內容或加上其他修改（版面上的裁切是顯示方式，原檔不變）。標示「示意」的照片，不是該景點或活動本身的實景。插畫都是原創，不是神像或文物照片的複製。</p>'
   +'<p class="muted" style="font-size:13px">授權資訊沿用你提供的照片清單（credits）；我這邊無法連上 Wikimedia Commons 逐張重新核對。若要公開分享網站，建議先逐張打開來源頁確認。GFDL 授權的照片（'+(lic["GFDL 1.2"]||0)+' 張）要求附上授權全文連結，已在圖說中提供。</p>'
   +'<p style="font-size:13px">授權分布：'+Object.keys(lic).sort((a,b)=>lic[b]-lic[a]).map(k=>esc(k)+' '+lic[k]+' 張').join("、")+'</p></div>'
   +Object.keys(groups).map(g=>'<details class="card"'+(g==="景點"?' open':'')+'><summary><strong>'+esc(g)+'（'+groups[g].length+' 張）</strong></summary>'+groups[g].map(f=>{ const p=V85_PH[f]; return '<div class="v85-cl">'+v85Img(f)+'<p><strong>'+esc(p[0])+'</strong>'+(p[1]?'<span class="v85-note">'+esc(p[1])+'</span>':'')+'<br>'+v85Credit(f)+'</p></div>'; }).join("")+'</details>').join("");
}
(function(){ SUBS.push(["phcredits","圖片來源與授權"]);
  const fRS=renderSub; renderSub=function(key){ if(key==="phcredits"){ currentSub2=key; return safe(()=>v85CreditsPage(),"圖片來源與授權"); } return fRS(key); }; })();
