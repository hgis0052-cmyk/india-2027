/* =========================================================
   畫面：地圖 Map（示意圖 + Google Maps 搜尋連結，非精確導航）
   ========================================================= */
function renderMap(){
  return safe(()=>{
    const cities=[
      {zh:"台灣（桃園國際機場）",q:"Taoyuan International Airport",x:600,y:60},
      {zh:"新德里 Delhi",q:"New Delhi",x:330,y:150},
      {zh:"齋浦爾 Jaipur",q:"Jaipur",x:240,y:200},
      {zh:"阿格拉 Agra",q:"Agra",x:330,y:215},
      {zh:"瓦拉納西 Varanasi",q:"Varanasi",x:470,y:230},
      {zh:"鹿野苑 Sarnath",q:"Sarnath",x:460,y:215},
      {zh:"菩提伽耶 Bodh Gaya",q:"Bodh Gaya",x:500,y:330},
      {zh:"伽耶機場 Gaya Airport",q:"Gaya Airport",x:495,y:345}
    ];
    const svgLines = '<polyline points="600,60 330,150 240,200 330,215 470,230 500,330 495,345 330,150" fill="none" stroke="#C6A15B" stroke-width="2" stroke-dasharray="6 4"/>';
    const dots = cities.map(c=>'<circle cx="'+c.x+'" cy="'+c.y+'" r="6" fill="#21594B"/><text x="'+(c.x+10)+'" y="'+(c.y+4)+'" font-size="13" fill="currentColor">'+esc(c.zh)+'</text>').join("");
    const svg='<svg viewBox="0 0 700 380" role="img" aria-label="印度旅行路線示意圖（非精確地圖）" style="width:100%;height:auto;color:var(--text)"><rect width="700" height="380" rx="16" fill="rgba(198,161,91,.10)"/>'+svgLines+dots+'</svg>';
    const list = cities.map(c=>'<div class="row" style="justify-content:space-between;border-bottom:1px dashed var(--line);padding:6px 0"><strong>'+esc(c.zh)+'</strong><span><a class="tag" href="'+gmapsUrl(c.q)+'" target="_blank" rel="noopener">查看 Google Maps</a> <a class="tag" href="'+navUrl(c.q)+'" target="_blank" rel="noopener">從目前位置導航</a></span></div>').join("");
    const dayPick = DATA.itinerary.map(d=>'<option value="'+d.id+'">'+fmtDate(d.date)+' '+esc(d.city)+'</option>').join("");
    return '<div class="card"><h2>旅行地圖</h2><p class="muted">下方為<strong>示意圖</strong>，只表示大致相對位置，不是精確導航地圖。距離與車程未經即時查詢，實際路線請以 Google Maps 為準。</p>'+svg+'</div>'
      +flightLegsHtml()+'<div class="card"><h3>城市與機場</h3>'+list+'</div>'
      +'<div class="card"><h3>當日景點地圖</h3><label for="mapDay">選擇日期</label><select id="mapDay">'+dayPick+'</select><div id="mapDayList" style="margin-top:10px"></div></div>';
  }, "地圖");
}
function fillMapDay(){
  const sel=$("#mapDay"); const box=$("#mapDayList"); if(!sel||!box) return;
  const d=DATA.itinerary.find(x=>x.id===sel.value);
  if(!d){ box.innerHTML='<div class="empty">無資料</div>'; return; }
  const items=(d.places||[]).map(pid=>DATA.attractions[pid]).filter(Boolean);
  box.innerHTML = items.length ? items.map(a=>'<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--line)"><span>'+esc(a.zh)+' <span class="muted">'+esc(a.en)+'</span></span><span><a class="tag" href="'+gmapsUrl(a.mq)+'" target="_blank" rel="noopener">Google Maps</a> <a class="tag" href="'+navUrl(a.mq)+'" target="_blank" rel="noopener">導航</a></span></div>').join("")
    : '<div class="empty">當日無景點卡片。</div>';
}

