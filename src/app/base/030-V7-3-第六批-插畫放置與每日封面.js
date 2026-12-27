/* ===== V7.3 第六批｜插畫放置與每日封面 ===== */
const ILLUS_MAP={
 soul:{s01:"origin",s02:"nakshatra",s03:"buddha",s04:"nataraja",s05:"kali",s06:"ouroboros",s07:"shriyantra",s08:"origin",s09:"fourcolor",s10:"plants",s11:"shriyantra",s12:"ocean"},
 soul2:{s05:"mahavidya",s07:"mandala",s08:"elements",s09:"ouroboros",s12:"temple"},
 cross:{x01:"origin",x02:"origin",x03:"mandala",x04:"nataraja",x05:"kali",x06:"elements",x07:"shriyantra",x08:"fourcolor",x09:"origin",x10:"ocean",x11:"temple",x12:"origin"},
 site:{t01:"kali",t02:"nataraja",t03:"mahavidya",t04:"nataraja",t05:"cover:9",t06:"buddha",t07:"kali",t08:"temple",t09:"mandala",t10:"cover:16",t11:"temple",t12:"temple"}
};
function coverFigure(n){ const f=FLOW_DAYS.find(x=>Number(x.day)===n); const c=COVER[n]; if(!f||!c) return ''; return '<figure class="card illus" style="margin:0 0 10px">'+coverDaySvg(f,"both")+'<figcaption class="muted" style="font-size:13px;line-height:1.7;margin-top:8px">'+esc(c.cap)+'</figcaption></figure>'; }
function illusPick(key){ if(!key) return ''; if(String(key).indexOf("cover:")===0) return coverFigure(Number(key.slice(6))); return illusFigure(key,true); }
(function(){
  const ins=(html,marker,fig)=>{ const i=html.indexOf(marker); return i<0?fig+html:html.slice(0,i)+fig+html.slice(i); };
  const fSoul=soulSystemPage; soulSystemPage=function(id){ const h=fSoul(id); const fig=illusPick(ILLUS_MAP.soul[id])+illusPick(ILLUS_MAP.soul2[id]); return fig?ins(h,'<details class="card"',fig):h; };
  const fCross=crossTopicPage; crossTopicPage=function(id){ const h=fCross(id); const fig=illusPick(ILLUS_MAP.cross[id]); return fig?ins(h,'<section class="card">',fig):h; };
  const fSite=siteDetail; siteDetail=function(id){ const h=fSite(id); const fig=illusPick(ILLUS_MAP.site[id]); return fig?ins(h,'<section class="card">',fig):h; };
  const fAl=alchemyZonePage; alchemyZonePage=function(){ const h=fAl(); return ins(h,'<div class="card"><h3>階段分類的差異',illusFigure("fourcolor",true)+illusFigure("ouroboros",true)); };
  const fNav=navagrahaPage; navagrahaPage=function(){ return illusFigure("navagraha",true)+fNav(); };
  const fNak=nakshatraPage; nakshatraPage=function(){ return illusFigure("nakshatra",true)+fNak(); };
  const fMedia=subMedia; subMedia=function(){ return fMedia()+'<details class="card" open><summary><strong>原創插畫集（'+Object.keys(ILLUS).length+'）</strong></summary><p class="muted" style="font-size:13px">每一幅都是為這本旅行手帳原創的 SVG 插畫，附上具體的知識圖說；不是照片，也不是神像的複製。</p>'+Object.keys(ILLUS).map(k=>illusFigure(k)).join('')+'</details>'; };
  const fWis=wisdomHub; wisdomHub=function(){ const d=FLOW_DAYS[flowDayIdx]; const al=(typeof DAILY_ALCHEMY!=="undefined")&&DAILY_ALCHEMY.find(x=>x.n===Number(d.day)); const key=al&&/黑化|白化|黃化|紅化/.test(al.sym)?"fourcolor":(al&&/自吞蛇/.test(al.sym)?"ouroboros":null); return fWis()+(key?illusFigure(key,true):''); };
  const fCov=v64Cover; v64Cover=function(d,who){
    const c=COVER[Number(d.day)]; if(!c) return fCov(d,who);
    const label=who==="jun"?"均大：太陽在左":(who==="zi"?"姿大：月亮在左":"雙人：太陽與月亮");
    return '<div class="card j-cover"><figure style="margin:0">'+coverDaySvg(d,who)+'<figcaption class="muted" style="font-size:13px;line-height:1.7;margin-top:6px"><strong>第 '+esc(d.day)+' 天主題封面</strong>｜'+esc(c.cap.replace(/^第 \d+ 天｜/,""))+'<br><span style="font-size:11px">原創插畫｜'+esc(label)+'；月相依當日快照示意。</span></figcaption></figure></div>';
  };
})();
const DEEP_ILLUS={1:"origin",2:"kali",3:"mandala",4:"navagraha",5:"elements",6:"ouroboros",7:"plants",8:"nataraja",9:"buddha",10:"fourcolor",11:"buddha",12:"mahavidya",13:"nakshatra",14:"ocean",15:"elements",16:"temple",17:"shriyantra",18:"plants",19:"nataraja",20:"fourcolor",21:"mandala",22:"ouroboros"};
(function(){
  const fP=v73PersonDeep; v73PersonDeep=function(d,who){ const h=fP(d,who); const k=DEEP_ILLUS[Number(d.day)]; if(!k||!ILLUS[k]) return h; const fig='<details class="v73-layer" open><summary><strong>相關插圖：'+esc(ILLUS[k].zh)+'</strong></summary>'+illusFigure(k,true)+'</details>'; const i=h.indexOf('<details class="v73-layer"'); return i<0?h:h.slice(0,i)+fig+h.slice(i); };
  const fS=v73SharedDeep; v73SharedDeep=function(d){ const h=fS(d); const c=COVER[Number(d.day)]; if(!c) return h; const i=h.indexOf('<h4>'); const fig='<details><summary><strong>今日主題封面圖說</strong></summary><p class="muted" style="font-size:13px;line-height:1.7">'+esc(c.cap)+'</p></details>'; return i<0?h:h.slice(0,i)+fig+h.slice(i); };
})();

