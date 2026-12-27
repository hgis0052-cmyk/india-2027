/* ===== V7.3 第二批｜統一星盤資料層介面 ===== */
/* 行運月亮與本命點的相合時刻（Swiss Ephemeris Moshier，印度時間；不在 2.5° 相位事件之內，另外列出） */
const ASTRO_MOON_CONTACTS=[{"time": "2027-02-23 06:08", "who": "jun", "point": "金星", "text": "行運月亮合本命金星"}, {"time": "2027-02-23 13:01", "who": "zi", "point": "太陽", "text": "行運月亮合本命太陽"}, {"time": "2027-02-24 15:25", "who": "zi", "point": "木星", "text": "行運月亮合本命木星"}, {"time": "2027-02-24 21:06", "who": "jun", "point": "太陽", "text": "行運月亮合本命太陽"}, {"time": "2027-02-24 22:34", "who": "jun", "point": "木星", "text": "行運月亮合本命木星"}, {"time": "2027-02-25 02:19", "who": "zi", "point": "水星", "text": "行運月亮合本命水星"}, {"time": "2027-02-25 10:04", "who": "zi", "point": "火星", "text": "行運月亮合本命火星"}, {"time": "2027-02-26 09:33", "who": "jun", "point": "火星", "text": "行運月亮合本命火星"}, {"time": "2027-02-26 18:25", "who": "jun", "point": "水星", "text": "行運月亮合本命水星"}, {"time": "2027-02-26 22:29", "who": "jun", "point": "月亮", "text": "行運月亮回到本命月亮（月亮回歸）"}, {"time": "2027-02-27 04:01", "who": "zi", "point": "冥王星", "text": "行運月亮合本命冥王星"}, {"time": "2027-02-27 05:12", "who": "jun", "point": "冥王星", "text": "行運月亮合本命冥王星"}, {"time": "2027-02-27 23:19", "who": "jun", "point": "北交點", "text": "行運月亮合本命北交點"}, {"time": "2027-02-28 01:56", "who": "zi", "point": "北交點", "text": "行運月亮合本命北交點"}, {"time": "2027-03-03 07:56", "who": "jun", "point": "天頂", "text": "行運月亮合本命天頂"}, {"time": "2027-03-03 17:08", "who": "zi", "point": "天王星", "text": "行運月亮合本命天王星"}, {"time": "2027-03-03 17:26", "who": "zi", "point": "海王星", "text": "行運月亮合本命海王星"}, {"time": "2027-03-03 17:28", "who": "jun", "point": "天王星", "text": "行運月亮合本命天王星"}, {"time": "2027-03-03 17:36", "who": "jun", "point": "海王星", "text": "行運月亮合本命海王星"}, {"time": "2027-03-06 16:35", "who": "jun", "point": "土星", "text": "行運月亮合本命土星"}, {"time": "2027-03-06 17:47", "who": "zi", "point": "土星", "text": "行運月亮合本命土星"}, {"time": "2027-03-08 09:19", "who": "zi", "point": "月亮", "text": "行運月亮回到本命月亮（月亮回歸）"}, {"time": "2027-03-11 03:51", "who": "jun", "point": "上升", "text": "行運月亮合本命上升"}, {"time": "2027-03-15 08:51", "who": "zi", "point": "天頂", "text": "行運月亮合本命天頂"}];
/*@@PRIVATE:x.005@@*/
ASTRO_MOON_CONTACTS.forEach(c=>ASTRO_LAYER.events.push({time:c.time,kind:"月亮接觸",who:c.who,text:c.text}));
ASTRO_LAYER.events.sort((x,y)=>x.time<y.time?-1:x.time>y.time?1:0);
let alWho="jun", alKind="all", alLtWho="jun";
const AL_NAME={jun:"均大",zi:"姿大"};
function alDay(date){ return (ASTRO_LAYER.days||[]).find(d=>d.date===date)||null; }
/* 月相圖：依實際照明比例與盈虧繪製（北半球視角示意，未依當地月面傾角旋轉） */
function moonPhaseSvg(k, waxing, size){
  size=size||64; const r=size/2-2, cx=size/2, cy=size/2;
  k=Math.max(0,Math.min(1,Number(k)||0));
  const rx=Math.abs(1-2*k)*r;
  const outerSweep = waxing?1:0;
  const termSweep = waxing ? (k>0.5?1:0) : (k>0.5?0:1);
  const lit = k<0.005 ? '' : (k>0.995 ? '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#F4E3B5"/>'
    : '<path d="M'+cx+' '+(cy-r)+' A'+r+' '+r+' 0 0 '+outerSweep+' '+cx+' '+(cy+r)+' A'+rx.toFixed(2)+' '+r+' 0 0 '+termSweep+' '+cx+' '+(cy-r)+' Z" fill="#F4E3B5"/>');
  return '<svg viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'" role="img" aria-label="月相：照明 '+Math.round(k*100)+'%，'+(waxing?'漸盈':'漸虧')+'">'
    +'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#2B2A33"/>'+lit
    +'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="#C9A24B" stroke-width="1.2"/></svg>';
}
function alAspRow(a,D){
  /* V9.3：行運點在快照時幾乎停滯（每日移動 < 0.005°，例如交點轉向），入相出相不明確，改標「停滯」 */
  const sp=D&&D.positions&&D.positions[a.t]?Math.abs(Number(D.positions[a.t].speed)):1;
  const ex=(a.exact&&a.exact.length)?a.exact.map(x=>esc(x.time.slice(5))+(Number(x.orb)>0.01?'（最接近 '+Number(x.orb).toFixed(2)+'°，未精確）':'')).join("、"):(a.closest?'最接近 '+esc(a.closest.time.slice(5))+'（'+a.closest.orb+'°）':'—');
  return '<tr><td>行運'+esc(a.t)+'</td><td>'+esc(a.a)+'</td><td>本命'+esc(a.n)+'</td><td>'+Number(a.o).toFixed(2)+'°</td><td>'+(a.applying?'入相':'出相')+'</td><td>'+esc(a.term)+'</td><td>'+ex+'</td></tr>';
}
function alHousesHtml(h){
  const order=["太陽","月亮","水星","金星","火星","木星","土星","天王星","海王星","冥王星","北交點"];
  return '<div class="row" style="flex-wrap:wrap;gap:6px">'+order.map(p=>'<span class="tag">'+esc(p)+' 第 '+h[p]+' 宮</span>').join("")+'</div>';
}
function alDayEvents(date){
  return (ASTRO_LAYER.events||[]).filter(e=>e.time.slice(0,10)===date && e.phase!=="已在容許度內");
}
function astroLayerDayHtml(date, who){
  const D=alDay(date); if(!D) return '';
  const m=D.moon, v=D.vedic, p=D.panchanga;
  const people=(who==="both")?["jun","zi"]:[who==="均大"||who==="jun"?"jun":"zi"];
  const ev=alDayEvents(date);
  const evHtml=ev.length?'<ul class="bv-mini">'+ev.map(e=>'<li>'+esc(e.time.slice(11))+'　<span class="tag">'+esc(e.kind)+(e.who?'・'+AL_NAME[e.who]:'')+'</span> '+esc(e.text)+'</li>').join("")+'</ul>':'<p class="muted">本日沒有月相、換座、停滯或相位進出事件。</p>';
  const personHtml=people.map(k=>{
    const P=D.persons[k];
    return '<details class="card" open><summary><strong>'+AL_NAME[k]+'：行運落宮與相位</strong>（'+P.aspects.length+' 個相位在 2.5° 內）</summary>'
      +'<h4>B. 行運行星落入本命宮位（Placidus）</h4>'+alHousesHtml(P.houses)
      +'<h4>C／D. 行運對本命相位（完整列表）</h4><div style="overflow-x:auto"><table><tr><th>行運</th><th>相位</th><th>本命</th><th>角距</th><th>入／出相</th><th>期間（在 2.5° 內）</th><th>精確時刻（印度時間）</th></tr>'
      +P.aspects.map(a=>alAspRow(a,D)).join("")+'</table></div>'
      +'<p class="muted" style="font-size:12px">「期間」是此相位在 2.5° 容許度內的實際持續時間，用來區分短期、中期、長期；個人文章只挑其中數個作為選定重點。本命點包含上升、天頂與北交點。</p></details>';
  }).join("");
  return '<section class="card" aria-label="本日星盤資料"><h3>本日星盤資料（統一資料層）</h3>'
    +'<p class="muted">'+esc(D.snapshot)+' 快照；精確事件見下方「本日事件」。計算：Swiss Ephemeris Moshier。</p>'
    +'<div class="row" style="align-items:center;gap:12px">'+moonPhaseSvg(m.illumination,m.waxing,64)
    +'<div><strong>F. 月亮</strong> '+esc(m.sign)+' '+Number(m.deg).toFixed(2)+'°｜照明 '+(m.illumination*100).toFixed(1)+'%｜'+(m.waxing?'漸盈':'漸虧')+'｜日月角距 '+m.elongation+'°'
    +(m.ingress_today?'<br>本日 '+esc(m.ingress_today.time.slice(11))+' 進入'+esc(m.ingress_today.to):'')+'</div></div>'
    +'<p><strong>H. 吠陀月宿</strong>（08:00，Lahiri）：月亮在'+esc(v.moon_sign)+'，'+esc(v.nak)+' 第 '+v.pada+' Pada，月宿守護 '+esc(v.nak_lord)+'</p>'
    +'<details><summary><strong>Panchanga</strong>（'+esc(p.place)+'，日出 '+esc(p.sunrise)+'）</summary><ul class="bv-mini">'
    +'<li>Vara：'+esc(p.vara)+'</li><li>Tithi：'+esc(p.tithi.paksha)+' '+esc(p.tithi.name)+'（第 '+p.tithi.num+' 日），至 '+esc(p.tithi.ends.slice(5))+'</li>'
    +'<li>Nakshatra：'+esc(p.nakshatra.name)+'（守護 '+esc(p.nakshatra.lord)+'），至 '+esc(p.nakshatra.ends.slice(5))+'</li>'
    +'<li>Yoga：'+esc(p.yoga.name)+'，至 '+esc(p.yoga.ends.slice(5))+'</li><li>Karana：'+esc(p.karana.name)+'，至 '+esc(p.karana.ends.slice(5))+'</li></ul>'
    +'<p class="muted" style="font-size:12px">'+esc(ASTRO_LAYER.method.panchanga)+'</p></details>'
    +'<h4>本日事件（全天精確時刻，印度時間）</h4>'+evHtml
    +personHtml+'</section>';
}
function alOrbHtml(){
  const o=ASTRO_LAYER.orb;
  return '<div class="card"><h3>容許度規則</h3><ul class="bv-mini"><li>'+esc(o.natal)+'</li><li>'+esc(o.transit)+'</li><li>'+esc(o.long_term)+'</li><li>'+esc(o.essays)+'</li></ul></div>';
}
function alWhoBtns(cur, attr){
  return '<div class="row" style="margin:6px 0">'+["jun","zi"].map(k=>'<button class="'+(cur===k?'primary':'')+'" '+attr+'="'+k+'">'+AL_NAME[k]+'</button>').join("")+'</div>';
}
/* ---- 本命靈魂藍圖 ---- */
function blueprintPage(who){
  const N=ASTRO_LAYER.natal[who], B=SOUL_BLUEPRINT[who];
  const pts=Object.entries(N.points).map(([p,x])=>'<tr><td>'+esc(p)+'</td><td>'+esc(x.sign)+' '+Number(x.deg).toFixed(2)+'°'+(x.retro?' R':'')+'</td><td>'+x.house+'</td><td>'+esc(x.element)+'／'+esc(x.mode)+'</td><td>'+esc(x.dignity||"")+'</td></tr>').join("");
  const ang=Object.entries(N.angles).map(([a,x])=>'<span class="tag">'+esc(a)+' '+esc(x.sign)+' '+Number(x.deg).toFixed(2)+'°</span>').join("");
  const houses=N.houses.map(h=>'<tr><td>第 '+h.n+' 宮</td><td>'+esc(h.sign)+' '+Number(h.deg).toFixed(2)+'°</td><td>'+esc(h.ruler)+(h.modern_ruler!==h.ruler?'（現代 '+esc(h.modern_ruler)+'）':'')+'</td><td>'+(h.planets.length?h.planets.map(esc).join("、"):'—')+'</td></tr>').join("");
  const cnt=o=>Object.entries(o).map(([k,v])=>'<span class="tag">'+esc(k)+' '+v.length+(v.length?'：'+v.map(esc).join("、"):'')+'</span>').join("");
  const asp=N.aspects.map(a=>'<tr><td>'+esc(a.a)+'</td><td>'+esc(a.aspect)+'</td><td>'+esc(a.b)+'</td><td>'+Number(a.orb).toFixed(2)+'°</td><td>'+a.allowed+'°</td></tr>').join("");
  const cr=N.chart_ruler.traditional, nr=N.node_rulers;
  const sat=N.points["土星"], plu=N.points["冥王星"];
  const toc='<ol class="bv-mini">'+B.sections.map((s,i)=>'<li><a href="#bp-'+who+'-'+i+'">'+esc(s.q)+'</a></li>').join("")+'</ol>';
  const secs=B.sections.map((s,i)=>'<details class="card" id="bp-'+who+'-'+i+'"'+(i===0?' open':'')+'><summary><strong>'+(i+1)+'．'+esc(s.q)+'</strong></summary>'
    +'<p class="muted" style="font-size:13px"><strong>盤面依據：</strong>'+s.basis.map(esc).join("；")+'</p>'
    +'<p style="line-height:1.9">'+esc(s.text)+'</p><p><strong>探索提問：</strong>'+esc(s.ask)+'</p></details>').join("");
  return '<div class="card"><h2>'+esc(B.title)+'</h2><p class="muted">The Journey of Soul & Consciousness・本命靈魂藍圖</p>'
    +'<p class="muted">出生資料：'+esc(N.birth)+'（私人資料，分享版本不包含）</p><p>'+esc(B.summary)+'</p>'
    +'<p class="muted">'+esc(SOUL_BLUEPRINT.note)+'</p><p class="muted">'+esc(SOUL_BLUEPRINT.shared)+'</p><h4>目錄</h4>'+toc+'</div>'
    +'<details class="card"><summary><strong>盤面資料（太陽、月亮、上升、命主星、天頂、十二宮、分布、相位、交點、土星與冥王星）</strong></summary>'
    +'<p>'+ang+'</p>'
    +'<p><strong>命主星</strong>（上升'+esc(N.angles["上升"].sign)+'的守護星）：'+esc(cr.planet)+' 在'+esc(cr.sign)+' '+cr.deg+'°，第 '+cr.house+' 宮</p>'
    +'<p><strong>南北交點</strong>：北交點 '+esc(N.points["北交點"].sign)+' 第 '+N.points["北交點"].house+' 宮，守護星 '+esc(nr["北交點守護星"].planet)+'（'+esc(nr["北交點守護星"].sign)+' 第 '+nr["北交點守護星"].house+' 宮）；南交點 '+esc(N.points["南交點"].sign)+' 第 '+N.points["南交點"].house+' 宮，守護星 '+esc(nr["南交點守護星"].planet)+'（'+esc(nr["南交點守護星"].sign)+' 第 '+nr["南交點守護星"].house+' 宮）</p>'
    +'<p><strong>土星</strong> '+esc(sat.sign)+' '+sat.deg+'° 第 '+sat.house+' 宮'+(sat.retro?'（逆行）':'')+'；<strong>冥王星</strong> '+esc(plu.sign)+' '+plu.deg+'° 第 '+plu.house+' 宮</p>'
    +'<h4>行星</h4><div style="overflow-x:auto"><table><tr><th>行星</th><th>位置</th><th>宮</th><th>元素／模式</th><th>傳統尊貴</th></tr>'+pts+'</table></div>'
    +'<h4>十二宮（Placidus）</h4><div style="overflow-x:auto"><table><tr><th>宮位</th><th>宮頭</th><th>守護星</th><th>宮內行星</th></tr>'+houses+'</table></div>'
    +'<h4>元素分布（十顆行星）</h4><p>'+cnt(N.elements)+'</p><h4>模式分布</h4><p>'+cnt(N.modes)+'</p><h4>半球分布</h4><p>'+cnt(N.hemispheres)+'</p>'
    +'<h4>本命相位（完整，依角距排序）</h4><div style="overflow-x:auto"><table><tr><th>A</th><th>相位</th><th>B</th><th>角距</th><th>容許度</th></tr>'+asp+'</table></div>'
    +'<p class="muted" style="font-size:12px">'+esc(ASTRO_LAYER.method.dignity)+'</p></details>'
    +secs;
}
/* ---- 吠陀盤與曆法 ---- */
function vedicPage(who){
  const V=ASTRO_LAYER.natal[who].vedic, L=V.lagna, d=V.dasha, n=V.navamsa;
  const rows=Object.entries(V.planets).map(([p,x])=>'<tr><td>'+esc(p)+'</td><td>'+esc(x.sign)+' '+Number(x.deg).toFixed(2)+'°'+(x.retro?' R':'')+'</td><td>'+x.whole_house+'</td><td>'+esc(x.nak)+' '+x.pada+'</td><td>'+esc(x.nak_lord)+'</td><td>'+esc(x.dignity||"")+'</td><td>'+esc(n.planets[p]||"")+'</td></tr>').join("");
  const dr=V.drishti.map(x=>'<tr><td>'+esc(x.from)+'（第 '+x.from_house+' 宮）</td><td>第 '+x.nth+' 宮方向</td><td>第 '+x.to_house+' 宮（'+esc(x.to_sign)+'）</td><td>'+(x.planets.length?x.planets.map(esc).join("、"):'—')+'</td></tr>').join("");
  const md=d.maha.filter(x=>x.end>="1993-01-01"&&x.start<="2050-12-31").map(x=>'<tr'+(x.lord===d.trip.maha&&x.start===d.trip.maha_range[0]?' style="font-weight:700"':'')+'><td>'+esc(x.lord)+'</td><td>'+x.years+' 年</td><td>'+x.start+'</td><td>'+x.end+'</td></tr>').join("");
  const ad=d.antar_near.map(x=>'<tr'+(x.lord===d.trip.antar?' style="font-weight:700"':'')+'><td>'+esc(x.maha)+'－'+esc(x.lord)+'</td><td>'+x.start+'</td><td>'+x.end+'</td></tr>').join("");
  const pan=ASTRO_LAYER.days.map(D=>{const p=D.panchanga; return '<tr><td>'+D.date.slice(5)+'</td><td>'+esc(p.place.split("（")[0])+' '+esc(p.sunrise)+'</td><td>'+esc(p.vara.split(" ")[0])+'</td><td>'+esc(p.tithi.paksha.slice(0,2))+' '+esc(p.tithi.name)+'<br><span class="muted">至 '+esc(p.tithi.ends.slice(5))+'</span></td><td>'+esc(p.nakshatra.name)+'<br><span class="muted">至 '+esc(p.nakshatra.ends.slice(5))+'</span></td><td>'+esc(p.yoga.name)+'</td><td>'+esc(p.karana.name)+'</td><td>'+esc(D.vedic.nak)+' '+D.vedic.pada+'</td></tr>';}).join("");
  return alWhoBtns(who,"data-al-who")
    +'<div class="card"><h3>'+AL_NAME[who]+'：吠陀本命盤（Lahiri 恆星黃道・整宮制）</h3>'
    +'<p>Ayanamsa '+V.ayanamsa+'°｜上升（Lagna）'+esc(L.sign)+' '+L.deg+'°，'+esc(L.nak)+' 第 '+L.pada+' Pada｜上升主（命主星）'+esc(L.lord)+'</p>'
    +'<div style="overflow-x:auto"><table><tr><th>行星</th><th>恆星黃道位置</th><th>整宮</th><th>月宿・Pada</th><th>月宿守護</th><th>尊貴（文化分類）</th><th>D9</th></tr>'+rows+'</table></div>'
    +'<p class="muted" style="font-size:12px">'+esc(ASTRO_LAYER.method.vedic)+' 西洋與印度上升星座不同，是因為兩套黃道座標相差約 '+Math.round(V.ayanamsa)+'°，不是計算錯誤。</p></div>'
    +'<details class="card"><summary><strong>傳統行星相位（Graha Drishti，整宮）</strong></summary><p class="muted">所有行星看向第 7 宮；火星另看第 4、8 宮，木星另看第 5、9 宮，土星另看第 3、10 宮。羅喉與計都的相位各派說法不同，此處不列。</p><div style="overflow-x:auto"><table><tr><th>行星</th><th>方向</th><th>落點</th><th>該宮行星</th></tr>'+dr+'</table></div></details>'
    +'<details class="card"><summary><strong>Vimshottari Dasha（大運）</strong>：旅程期間 '+esc(d.trip.maha)+'－'+esc(d.trip.antar)+'</summary><p class="muted">'+esc(d.method)+'出生月宿 '+esc(d.birth_nak)+'（守護 '+esc(d.birth_lord)+'），出生時已走過 '+(d.elapsed_fraction*100).toFixed(1)+'%，剩餘 '+d.balance_years+' 年。大運只作為傳統的時間框架參照，不作預測。</p>'
    +'<h4>大運</h4><div style="overflow-x:auto"><table><tr><th>大運</th><th>長度</th><th>開始</th><th>結束</th></tr>'+md+'</table></div>'
    +'<h4>目前大運的分運</h4><div style="overflow-x:auto"><table><tr><th>分運</th><th>開始</th><th>結束</th></tr>'+ad+'</table></div></details>'
    +'<details class="card"><summary><strong>Navamsa D9</strong>：D9 上升 '+esc(n.lagna)+'</summary><p class="muted">'+esc(n.method)+'</p><p><strong>出生時間敏感度：</strong>'+esc(n.sensitivity)+'</p></details>'
    +'<details class="card"><summary><strong>22 天 Panchanga 印度傳統曆法</strong></summary><p class="muted">'+esc(ASTRO_LAYER.method.panchanga)+' 3/6 白天起進入黑分 Chaturdashi，延續到 3/7 白天，3/6 夜間的午夜時段在 Chaturdashi 之內，這是 3/6 Maha Shivaratri 的曆法依據；儀式時間仍以當地寺廟公告為準。</p>'
    +'<div style="overflow-x:auto"><table><tr><th>日期</th><th>地點・日出</th><th>Vara</th><th>Tithi</th><th>Nakshatra</th><th>Yoga</th><th>Karana</th><th>08:00 月宿</th></tr>'+pan+'</table></div></details>';
}
/* ---- 宇宙時間軸 ---- */
function timelinePage(){
  const kinds=[["all","全部"],["月相","月相"],["月亮換座","月亮換座"],["月亮接觸","月亮接觸本命"],["行星換座","行星換座"],["停滯轉向","順逆轉折"],["月宿","月宿"],["jun","均大相位"],["zi","姿大相位"]];
  const ev=(ASTRO_LAYER.events||[]).filter(e=>alKind==="all"?true:(alKind==="jun"||alKind==="zi")?e.who===alKind:e.kind===alKind);
  const byDate={}; ev.forEach(e=>{ (byDate[e.time.slice(0,10)]=byDate[e.time.slice(0,10)]||[]).push(e); });
  const body=Object.keys(byDate).sort().map(dt=>'<details class="card"'+(Object.keys(byDate).length<8?' open':'')+'><summary><strong>'+dt.slice(5)+'</strong>（'+byDate[dt].length+' 項）</summary><ul class="bv-mini">'
    +byDate[dt].map(e=>'<li>'+esc(e.time.slice(11))+'　<span class="tag">'+esc(e.kind)+(e.who?'・'+AL_NAME[e.who]:'')+'</span> '+esc(e.text)+'</li>').join("")+'</ul></details>').join("");
  return '<div class="card"><h3>22 天宇宙事件時間軸（2/23 00:00 – 3/17 00:00，印度時間）</h3>'
    +'<p class="muted">這裡是全天的精確事件；每日 08:00 的行星位置是另一種資料（快照）。「新月（朔）」指日月黃經相同的精確時刻，前後一兩天常被稱為「新月附近」。旅程期間有下弦（2/28）、新月（3/8）與上弦（3/15），沒有滿月（前一次滿月在 2/21，下一次在 3/22）。行運對本命相位只列太陽至冥王星與北交點；月亮對本命的相位每天都有許多，見各日的「本日星盤資料」。</p>'
    +'<p class="muted">'+ASTRO_LAYER.eclipses.map(esc).join("；")+'。旅程期間沒有日月食。</p>'
    +'<div class="row" style="flex-wrap:wrap">'+kinds.map(([k,l])=>'<button class="'+(alKind===k?'primary':'')+'" data-al-kind="'+k+'">'+l+'</button>').join("")+'</div></div>'
    +(body||'<p class="muted">此分類沒有事件。</p>');
}
/* ---- 長期行運 ---- */
function longTermPage(who){
  const rows=(ASTRO_LAYER.long_term[who]||[]).map(r=>'<tr'+(r.during_trip?' style="background:rgba(31,122,90,.08)"':'')+'><td>'+esc(r.t)+'</td><td>'+esc(r.a)+'</td><td>本命'+esc(r.n)+'</td><td>'+r.exact.map(esc).join("<br>")+'</td><td>'+(r.within1?esc(r.within1[0])+' 至 '+esc(r.within1[1]):'—')+(r.within1_note?'<br><span class="muted">'+esc(r.within1_note)+'</span>':'')+'</td><td>'+(r.during_trip?'是':'')+'</td></tr>').join("");
  return alWhoBtns(who,"data-al-ltwho")
    +'<div class="card"><h3>'+AL_NAME[who]+'：長期行運時間軸（2026–2028）</h3><p class="muted">'+esc(ASTRO_LAYER.orb.long_term)+' 行運行星：木星、土星、天王星、海王星、冥王星、北交點。綠色列表示旅程期間在 2.5° 以內。外行星因逆行，同一相位常有 2–3 次精確。</p>'
    +'<div style="overflow-x:auto"><table><tr><th>行運</th><th>相位</th><th>本命點</th><th>精確日期</th><th>1° 期間</th><th>旅程期間</th></tr>'+rows+'</table></div></div>';
}
function layerInfoPage(){
  const M=ASTRO_LAYER.method;
  return '<div class="card"><h3>統一星盤資料層說明</h3><ul class="bv-mini">'+Object.values(M).map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'
    +'<p class="muted">資料層版本：'+esc(ASTRO_LAYER.version)+'。每日資料 '+ASTRO_LAYER.days.length+' 天、事件 '+ASTRO_LAYER.events.length+' 項、長期行運 均大 '+ASTRO_LAYER.long_term.jun.length+' 組・姿大 '+ASTRO_LAYER.long_term.zi.length+' 組。</p></div>'+alOrbHtml();
}
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("[data-al-who],[data-al-kind],[data-al-ltwho]"):null;
  if(!t) return;
  safe(()=>{
    if(t.dataset.alWho) alWho=t.dataset.alWho;
    if(t.dataset.alKind) alKind=t.dataset.alKind;
    if(t.dataset.alLtwho) alLtWho=t.dataset.alLtwho;
    render("sub",{sub:"astro"});
  },"占星資料層");
});

let astroSub="jun", astroSys="tropical", astroDayIdx=0;
const ASTRO_NOTE_METHOD='計算方法：標準星曆（Swiss Ephemeris 計算核心，Moshier 星曆）；西洋占星為 Tropical Zodiac、Placidus 宮位、True Node、Geocentric；印度占星為 Sidereal Zodiac、Lahiri Ayanamsa，宮位採整宮制（以恆星黃道上升星座推導）。出生城市未確認，座標依需求設定為東經 121°30′、北緯 25°03′。V7.3 星盤資料層另以同一星曆計算月宿、Panchanga 與 Vimshottari 大運；凱龍星與組合中點盤本版未計算。';
function natalOf(who){ return ASTRO.natal[who]; }
function renderAstro(sub){
  return safe(()=>{
    const tabs=[["jun","均大星盤"],["zi","姿大星盤"],["bp_jun","均大靈魂藍圖"],["bp_zi","姿大靈魂藍圖"],["syn","雙人合盤"],["transit","22 天行運"],["vedic","吠陀盤與曆法"],["timeline","宇宙時間軸"],["longterm","長期行運"],["navagraha","九曜"],["nakshatra","二十七宿"],["lifenum","生命靈數"],["layer","資料層說明"]];
    const tabHtml='<div class="row" style="margin-bottom:10px">'+tabs.map(([k,l])=>'<button class="'+(sub===k?'primary':'')+'" data-astro="'+k+'">'+l+'</button>').join("")+'</div>';
    let body="";
    if(sub==="jun"||sub==="zi") body=natalPage(sub);
    else if(sub==="syn") body=synPage();
    else if(sub==="transit") body=transitPage();
    else if(sub==="navagraha") body=navagrahaPage();
    else if(sub==="nakshatra") body=nakshatraPage();
    else if(sub==="lifenum") body=lifenumPage();
    else if(sub==="bp_jun") body=blueprintPage("jun");
    else if(sub==="bp_zi") body=blueprintPage("zi");
    else if(sub==="vedic") body=vedicPage(alWho);
    else if(sub==="timeline") body=timelinePage();
    else if(sub==="longterm") body=longTermPage(alLtWho);
    else if(sub==="layer") body=layerInfoPage();
    return backBar()+'<h2>占星學習</h2><p class="muted">'+esc(ASTRO_NOTE_METHOD)+'</p>'+tabHtml+body;
  }, "占星");
}
function systemToggle(){
  return '<div class="row" style="margin-bottom:8px"><button class="'+(astroSys==='tropical'?'primary':'')+'" data-astro-sys="tropical">西洋（Tropical）</button><button class="'+(astroSys==='sidereal'?'primary':'')+'" data-astro-sys="sidereal">印度吠陀（Sidereal・Lahiri）</button></div>';
}
/* ---- V9.3 星盤圖共用正式資料：本命與行運相位線都從 ASTRO_LAYER 取，不在畫圖時另外計算 ---- */
function alLon(N,k){ const x=(N.points&&N.points[k])||(N.angles&&N.angles[k]); return x?Number(x.lon):null; }
function alNatalAspects(who, shift){
  const N=ASTRO_LAYER.natal[who]; const sh=v=>((v-(shift||0))%360+360)%360;
  return N.aspects.map(a=>{ const x=alLon(N,a.a), y=alLon(N,a.b); return (x===null||y===null)?null:{t:a.aspect,a:sh(x),b:sh(y),ka:a.a,kb:a.b,o:Number(a.orb)}; }).filter(Boolean);
}
function alDayOf(date){ return ASTRO_LAYER.days.find(d=>d.date===date)||null; }
function alTransitAspects(date, who){
  const D=alDayOf(date), N=ASTRO_LAYER.natal[who]; if(!D) return [];
  return D.persons[who].aspects.map(a=>{ const t=D.positions[a.t], y=alLon(N,a.n); return (!t||y===null)?null:{t:a.a,a:Number(t.lon),b:y,ka:"行運"+a.t,kb:"本命"+a.n,o:Number(a.o)}; }).filter(Boolean);
}
function natalPage(who){
  const n=natalOf(who);
  const tr=n.tropical, sid=n.sid;
  const trPl={}; Object.keys(tr).forEach(k=>{ if(k!=="南交點") trPl[k]=tr[k].lon; });
  const sidPl={}; Object.keys(sid.lon).forEach(k=>{ sidPl[k]=sid.lon[k]; });
  const sidSignIdx={}; Object.keys(sid.sign).forEach(k=>sidSignIdx[k]=signIdx(sid.sign[k]));
  const ascIdxSid=signIdx(sid.asc.sign);
  let rows;
  if(astroSys==="tropical"){
    rows=Object.keys(tr).map(k=>'<tr><td>'+k+'</td><td>'+tr[k].sign+'</td><td>'+tr[k].deg.toFixed(2)+'°</td><td>'+(tr[k].retro?'逆行':'')+'</td></tr>').join("")
      +'<tr><td>上升 ASC</td><td>'+n.asc.sign+'</td><td>'+n.asc.deg.toFixed(2)+'°</td><td></td></tr>'
      +'<tr><td>中天 MC</td><td>'+n.mc.sign+'</td><td>'+n.mc.deg.toFixed(2)+'°</td><td></td></tr>';
  } else {
    rows=Object.keys(sid.sign).map(k=>'<tr><td>'+k+'</td><td>'+sid.sign[k]+'</td><td>'+(sid.lon[k]%30).toFixed(2)+'°</td><td></td></tr>').join("")
      +'<tr><td>上升（恆星）</td><td>'+sid.asc.sign+'</td><td>'+sid.asc.deg.toFixed(2)+'°</td><td></td></tr>'
      +'<tr><td>月宿</td><td colspan="3">'+esc(sid.moonNak)+'（Lahiri Ayanamsa '+sid.ayanamsa.toFixed(2)+'°）</td></tr>';
  }
  const aspPl = astroSys==="tropical" ? trPl : sidPl;
  /* V9.3：相位線直接用正式計算資料（ASTRO_LAYER）的相位清單，與相位表、靈魂文章同一份；以前一律用 6°，會多畫出超過容許度的線 */
  const natalAsp = alNatalAspects(who, astroSys==="tropical"?0:sid.ayanamsa);
  const wheel = astroSys==="tropical"
    ? wheelSvg({ascLon:n.asc.lon, cusps:n.cusps, planets:trPl, aspects:natalAsp, label:n.name+" 西洋星盤"})
    : wheelSvg({ascLon:sid.asc.lon!==undefined?sid.asc.lon:((n.asc.lon-sid.ayanamsa)%360+360)%360, planets:sidPl, aspects:natalAsp, label:n.name+" 恆星黃道盤"});
  const extra = astroSys==="sidereal"
    ? '<div class="grid cols2"><div class="card"><h3>北印度菱形盤</h3>'+northIndianSvg(ascIdxSid, sidSignIdx)+'</div><div class="card"><h3>南印度方格盤</h3>'+southIndianSvg(ascIdxSid, sidSignIdx)+'</div></div>'
      +'<p class="muted">印度命盤依上升星座（Lagna）直接推導整宮，不是把 Placidus 宮位直接當成 Rashi 盤。</p>'
    : '<p class="muted">西洋圓形星盤採 Placidus 宮位，宮位線為虛線，1 與 7 宮為實線。</p>';
  return systemToggle()
    +'<div class="card"><h2>'+esc(n.name)+' 的星盤</h2><p class="muted">出生 '+(who==="jun"?"@@TOKEN:t6@@ 17:10":"@@TOKEN:t7@@ 04:28")+'（GMT+8）・東經 121°30′、北緯 25°03′</p>'
    +wheel+aspectLegendHtml()+'<p class="muted" style="font-size:12px">本命相位容許度：合 6°、六分 4°、四分 5°、三分 5°、對分 5°；行運對本命一律 2.5°。完整規則見「資料層說明」。</p></div>'
    +'<div class="card"><h3>行星位置（計算結果）</h3><div style="overflow-x:auto"><table><tr><th>天體</th><th>星座</th><th>度數</th><th>狀態</th></tr>'+rows+'</table></div></div>'
    +extra
    +'<div class="card"><h3>傳統解讀（學習用途）</h3><p class="muted">以下為占星傳統對太陽與上升的一般說明，不代表對個人的必然描述。</p>'
    +'<p>太陽：'+esc(sid.sign?("太陽位於"+tr["太陽"].sign+"，"+(ZODIAC_NOTE_SAFE(tr["太陽"].sign))):"")+'</p>'
    +'<p>上升：'+esc(ZODIAC_NOTE_SAFE(n.asc.sign))+'</p>'
    +'<p class="muted">注意：兩人的解讀應各自深入，但不應推論任何未來事件、健康、財運或衝突。</p></div>';
}
function ZODIAC_NOTE_SAFE(sign){ return DATA.zodiacNotes[sign]? "傳統上常與「"+DATA.zodiacNotes[sign]+"」相連結" : ""; }
function synPage(){
  const rows=ASTRO.synastry.map(s=>'<tr><td>均大 '+s.jun+'</td><td>姿大 '+s.zi+'</td><td>'+s.aspect+'</td><td>'+s.orb.toFixed(2)+'°</td></tr>').join("");
  const c=ASTRO.composite;
  const cRows=Object.keys(c.planets).map(k=>'<tr><td>'+k+'</td><td>'+c.planets[k].sign+'</td><td>'+c.planets[k].deg.toFixed(2)+'°</td></tr>').join("")
    +'<tr><td>上升（中點）</td><td>'+c.asc.sign+'</td><td>'+c.asc.deg.toFixed(2)+'°</td></tr>';
  const topics=["太陽與月亮的象徵性互動","水星與溝通","金星與藝術、喜好及情感","火星與行動","木星與共同學習","土星與責任、界線","兩人的共同探索方式","兩人不同的旅行觀察角度","旅行期間的相互支持","共同成長與反思"];
  return '<div class="card"><h3>雙人合盤（Synastry）</h3><p class="muted">以下為兩人本命行星之間的幾何關係，容許度內最接近者優先。僅作為對話素材，不作為相處結果的判定。</p>'
    +'<div style="overflow-x:auto"><table><tr><th>均大</th><th>姿大</th><th>相位</th><th>容許度</th></tr>'+rows+'</table></div></div>'
    +'<div class="card"><h3>組合盤（Composite）</h3><p class="muted">計算方式：各天體取兩人本命黃道經度的中點（最短弧），上升點取兩人上升點的中點。</p>'
    +'<div style="overflow-x:auto"><table><tr><th>天體</th><th>星座</th><th>度數</th></tr>'+cRows+'</table></div></div>'
    +'<div class="card"><h3>研究方向</h3><ul>'+topics.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul><p class="muted">本站不將占星解讀視為經科學證實的性格測驗或預測工具。</p></div>';
}
function transitPage(){
  const opts=ASTRO.days.map((d,i)=>'<option value="'+i+'" '+(i===astroDayIdx?'selected':'')+'>'+d.date.slice(5)+'（'+d.wd+'）</option>').join("");
  const d=ASTRO.days[astroDayIdx];
  const pl={}; Object.keys(d.lon).forEach(k=>pl[k]=d.lon[k]);
  const natalJ={}; Object.keys(ASTRO.natal.jun.tropical).forEach(k=>natalJ[k]=ASTRO.natal.jun.tropical[k].lon);
  const natalZ={}; Object.keys(ASTRO.natal.zi.tropical).forEach(k=>natalZ[k]=ASTRO.natal.zi.tropical[k].lon);
  const plT={}; Object.keys(pl).forEach(k=>{ if(k!=="南交點") plT[k]=pl[k]; });
  const wheel=wheelSvg({ascLon:ASTRO.natal.jun.asc.lon, cusps:ASTRO.natal.jun.cusps, planets:natalJ, outer:pl, aspects:alTransitAspects(d.date,"jun"), label:"均大行運雙環盤"});
  const wheelZ=wheelSvg({ascLon:ASTRO.natal.zi.asc.lon, cusps:ASTRO.natal.zi.cusps, planets:natalZ, outer:pl, aspects:alTransitAspects(d.date,"zi"), label:"姿大行運雙環盤"});
  const table=ASTRO.days.map(x=>{
    const rt=Object.keys(x.pos).filter(k=>x.pos[k].indexOf("R")>-1).map(k=>PLANET_CH[k]||k).join(" ")||"—";
    const LD=alDayOf(x.date), top=w=>LD?LD.persons[w].aspects.slice().sort((p,q)=>p.o-q.o).slice(0,2):x.asp[w].slice(0,2);
    const aj=top("jun").map(a=>a.t+" 與本命"+a.n+" "+a.a+"（"+Number(a.o).toFixed(2)+"°）").join("；")||"—";
    const az=top("zi").map(a=>a.t+" 與本命"+a.n+" "+a.a+"（"+Number(a.o).toFixed(2)+"°）").join("；")||"—";
    return '<tr><td>'+x.date.slice(5)+'<br><span class="muted">'+x.wd+'・第'+x.n+'天</span></td><td>'+esc(x.pos["太陽"])+'</td><td>'+esc(x.pos["月亮"])+'<br><span class="muted">'+esc(x.phase)+'</span></td><td>'+esc(rt)+'</td><td>均 '+x.pers.jun.day+'　姿 '+x.pers.zi.day+'</td><td class="muted" style="font-size:12px">均：'+esc(aj)+'<br>姿：'+esc(az)+'</td></tr>';
  }).join("");
  return '<div class="card"><h3>22 天行運（印度 08:00 快照）</h3><p class="muted">快照時間為印度當地時間 08:00（Asia/Kolkata，UTC+5:30）。全天內行星位置會持續移動，本表不代表整日完全不變。相位容許度上限約 2.5°。</p>'
    +'<label for="transitDay">選擇日期</label><select id="transitDay">'+opts+'</select>'
    +'<div style="margin-top:10px">'+wheel+'</div>'
    +'<p class="muted">均大：內環為本命行星，外環為當日行運；線條為行運與本命（含上升、天頂）之間的相位，容許度 2.5°，與下表及每日文章同一份正式計算資料。</p>'
    +'<div style="margin-top:10px">'+wheelZ+'</div>'
    +'<p class="muted">姿大：內環為本命行星，外環為當日行運（同一日期）。</p>'+aspectLegendHtml()+'</div>'
    +'<div class="card"><div style="overflow-x:auto"><table><tr><th>日期</th><th>太陽</th><th>月亮</th><th>逆行</th><th>個人日數</th><th>重要相位（計算）</th></tr>'+table+'</table></div>'
    +'<p class="muted">標示說明：天文位置為計算結果；相位為幾何關係；「傳統解讀」與旅程反思文字另行標示，不作判斷。</p></div>';
}
function navagrahaPage(){
  return '<div class="grid cols3">'+DATA.navagraha.map(n=>'<div class="card"><h3 style="margin:0">'+esc(n.zh)+'</h3><div class="muted">'+esc(n.sa)+'</div><p>'+esc(n.note)+'</p></div>').join("")+'</div>';
}
function nakshatraPage(){
  const size=360/27;
  const rows=DATA.nakshatras.map((n,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(n)+'</td><td>'+(i*size).toFixed(2)+'° – '+((i+1)*size).toFixed(2)+'°（恆星黃道）</td></tr>').join("");
  const mine='<p>均大月宿：'+esc(ASTRO.natal.jun.sid.moonNak)+'　姿大月宿：'+esc(ASTRO.natal.zi.sid.moonNak)+'</p>';
  return '<div class="card"><h3>二十七宿（Nakshatra）</h3><p class="muted">每宿約 13°20′。月宿由月亮的恆星黃道經度計算。</p>'+mine+'<div style="overflow-x:auto"><table><tr><th>序</th><th>名稱</th><th>黃道範圍</th></tr>'+rows+'</table></div></div>';
}
function lifenumPage(){
  const enc=Object.keys(DATA.lifeNumbers).map(k=>'<div class="card"><h3 style="margin:0">'+k+'　'+esc(DATA.lifeNumbers[k].key)+'</h3><p class="muted">今日反思：'+esc(DATA.lifeNumbers[k].prompt)+'</p></div>').join("");
  return '<div class="card"><h3>曆年制生命靈數</h3><p>算法：個人年＝出生月＋出生日＋當年度各位數和，化簡至 1～9。個人月＝個人年＋月份；個人日＝個人月＋日期（均化簡至 1～9）。</p>'
    +'<p>均大 2027 個人年：<strong>'+ASTRO.personalYear.jun+'</strong>　姿大 2027 個人年：<strong>'+ASTRO.personalYear.zi+'</strong></p>'
    +'<p class="muted">個人日數於每日行程與星象頁面中直接讀取計算結果。以下為學習用的象徵說明，不作吉凶、事故或命定結果的判斷。</p></div>'
    +'<div class="grid cols2">'+enc+'</div>';
}

