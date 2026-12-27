/* =========================================================
   畫面：首頁 Dashboard（V3：22 天，不顯示任何預算資訊）
   ========================================================= */
let viewDate = null;
const SIGN_LIST=["牡羊","金牛","雙子","巨蟹","獅子","處女","天秤","天蠍","射手","摩羯","水瓶","雙魚"];
function astroForDate(dateStr){ return (typeof ASTRO!=="undefined" && ASTRO.days) ? ASTRO.days.find(x=>x.date===dateStr) : null; }
function progressStats(){
  const total = DATA.itinerary.length;
  const dayDone = Object.values(STATE.dayDone).filter(Boolean).length;
  const attrDone = Object.values(STATE.attractionStatus).filter(v=>v==="done").length;
  const learnDone = Object.keys(STATE.learnDone).filter(k=>STATE.learnDone[k]).length;
  const packAll = DATA.packingList.reduce((a,c)=>a+c.items.length,0)+STATE.customPack.length;
  const packDone = Object.keys(STATE.packed).filter(k=>STATE.packed[k]).length;
  const bookedTotal = Object.values(STATE.hotelStatus).filter(h=>h&&h.confirmed).length
    + Object.values(STATE.ticketStatus).filter(s=>s==="已預訂"||s==="已付款").length;
  const halls = DATA.halls.length;
  const overall = Math.round(((dayDone + learnDone + packDone) / (total + halls + packAll))*100);
  return {total,dayDone,attrDone,learnDone,learnTotal:halls,packAll,packDone,bookedTotal,overall};
}
function renderHomeBase(){
  return safe(()=>{
    const start=new Date("2027-02-23T00:00:00+05:30");
    const end=new Date("2027-03-16T23:59:59+05:30");
    const nowIndia=todayIndia();
    const selected = viewDate || nowIndia;
    const di = dayIndexFor(selected);
    const now=new Date();
    const daysToStart=Math.ceil((start-now)/86400000);
    let phase="before";
    if(now>end) phase="after";
    else if(selected>="2027-02-23" && selected<="2027-03-16") phase="during";
    const india=new Date().toLocaleTimeString("zh-TW",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit"});
    const taiwan=new Date().toLocaleTimeString("zh-TW",{timeZone:"Asia/Taipei",hour:"2-digit",minute:"2-digit"});
    const st=progressStats();
    let countdown="";
    if(phase==="before") countdown='<div class="countdown">倒數 '+Math.max(daysToStart,0)+' 天</div><p class="sub">22 天旅程即將開始</p>';
    else if(phase==="during") countdown='<div class="countdown">旅行第 '+(di+1)+' 天</div>';
    else countdown='<div class="countdown">印度旅程已結束</div><p class="sub">3/16 離開印度；3/17 凌晨預定返抵台灣</p>';
    let body="";
    if(di>=0){
      const d=DATA.itinerary[di];
      const city=d.city;
      const slots=d.slots.slice(0,3).map(s=>'<li>'+esc(s[0])+'　'+esc(s[1])+'</li>').join("")||'<li class="muted">尚未安排，可在行程頁加入候選景點</li>';
      const hallList=(d.halls||[]).map(id=>DATA.halls.find(h=>h.id===id)).filter(Boolean);
      const learn=hallList.length?hallList.map(h=>'<button data-hall="'+h.id+'">第 '+h.no+' 館・'+esc(h.zh)+'</button>').join(" "):'<span class="muted">本日無指定學習館</span>';
      const gods=(d.gods&&d.gods.length)?d.gods.map(g=>'<span class="tag">'+esc(g)+'</span>').join(""):'<span class="muted">本日無特定神祇</span>';
      const a=astroForDate(selected);
      let sky='<p class="muted">星象資料僅於 2/23–3/16 可用。</p>';
      if(a){
        const sun=a.pos["太陽"], moon=a.pos["月亮"];
        sky='<p>太陽 '+esc(sun)+'　月亮 '+esc(moon)+'　'+esc(a.phase)+'</p>'
          +'<p class="muted">快照時間：印度時間 08:00（Asia/Kolkata）</p>';
      }
      const pj = a ? a.pers.jun.day : "—", pz = a ? a.pers.zi.day : "—";
      const theme = a ? (DATA.moonThemes[a.phase]||"") : "";
      body='<div class="grid cols2">'
        +'<div class="card"><div class="muted">今日日期（印度）</div><strong style="font-size:20px">'+fmtDate(d.date)+'</strong>'
        +'<p>目前旅行城市：<strong>'+esc(city)+'</strong></p>'
        +'<p class="muted">'+esc(d.theme)+'</p></div>'
        +'<div class="card"><div class="muted">今日行程</div><ul>'+slots+'</ul><button data-go="itin" data-day="'+d.id+'">查看完整行程</button></div>'
        +'</div>'
        +'<div class="grid cols2">'
        +'<div class="card"><h3>今日文明學習</h3><div class="row">'+learn+'</div></div>'
        +'<div class="card"><h3>今日神祇</h3><div>'+gods+'</div></div>'
        +'</div>'
        +'<div class="card"><h3>今日天文星象</h3>'+sky
        +(a?'<div class="grid cols2"><div><strong>均大今日個人日數：'+pj+'</strong></div><div><strong>姿大今日個人日數：'+pz+'</strong></div></div>':'')
        +(a?'<p><strong>兩人今日共同探索主題：</strong>'+esc(theme)+'</p>':'')
        +'<p class="muted">以上為計算出的天文位置、占星傳統說明與旅程設計的反思文字，三者分開理解，不作預測。</p></div>'
        +'<div class="card"><h3>今日旅行照片</h3>'+photoSlots(city,d.id)+'<p class="muted">照片可於行程頁或旅行相簿中新增。</p></div>';
    } else {
      body='<div class="card empty">所選日期不在行程內（2/23～3/16）。</div>';
    }
    return '<div class="hero v52-legacy"><svg class="mandala" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="#C6A15B"/><circle cx="50" cy="50" r="30" fill="none" stroke="#C6A15B"/><path d="M50 4 L96 50 L50 96 L4 50Z" fill="none" stroke="#C6A15B"/></svg>'
      +'<div class="sub">'+esc(DATA.tripInfo.brand)+'</div><h2>'+esc(DATA.tripInfo.zhName)+'</h2><div class="sub">'+esc(DATA.tripInfo.enName)+'</div><div class="sub" style="letter-spacing:.08em">TWO SOULS · ONE GREAT ADVENTURE</div>'
      +'<p style="color:var(--cream)">22 天／24 館／∞ ・ 2027.02.23 — 2027.03.16（22 天，含首尾）</p>'+countdown+tripSummaryLine()+flightStripHtml(phase)+'</div>'
      +'<div class="grid cols3" style="margin-top:14px">'
      +'<div class="card"><div class="muted">印度時間（Asia/Kolkata）</div><strong style="font-size:22px">'+india+'</strong></div>'
      +'<div class="card"><div class="muted">台灣時間（Asia/Taipei）</div><strong style="font-size:22px">'+taiwan+'</strong><div class="muted">台灣比印度快 2 小時 30 分鐘</div></div>'
      +'<div class="card"><div class="muted">旅行完成進度</div><div class="bar" aria-label="總進度"><i style="width:'+Math.min(st.overall,100)+'%"></i></div><strong>'+st.overall+'%</strong></div></div>'
      +'<div class="grid cols2"><div class="card"><label for="datePick">選擇日期預覽（2/23～3/16）</label><input type="date" id="datePick" min="2027-02-23" max="2027-03-16" value="'+selected+'"></div>'
      +'<div class="card"><div class="muted">進度</div><p>已完成天數：'+st.dayDone+' / '+st.total+'　已完成景點：'+st.attrDone+'</p>'
      +'<p>已完成學習館：'+st.learnDone+' / '+st.learnTotal+'</p>'
      +'<p>行前準備：'+st.packDone+' / '+st.packAll+'　已確認訂票：'+st.bookedTotal+' 項</p></div></div>'
      +body
      +'<div class="card"><h3>今日待完成事項</h3>'+todayTodos(selected)+'</div>';
  }, "首頁");
}
function todayTodos(dateStr){
  const d=DATA.itinerary.find(x=>x.date===dateStr); if(!d) return '<p class="muted">所選日期無行程。</p>';
  const left=d.slots.map((s,i)=>[s,i]).filter(([s,i])=>!STATE.done[slotKey(d,i)]).slice(0,5);
  const items=left.map(([s])=>'<li>'+esc(s[1])+'</li>').join("");
  const j=STATE.journal&&STATE.journal[d.id]||{};
  const jt=(j.jun&&j.jun.mood?0:1)+(j.zi&&j.zi.mood?0:1)+(j.joint&&j.joint.did?0:1);
  return (items?'<ul>'+items+'</ul>':'<p class="muted">本日時段已全部完成或尚未安排。</p>')
    +'<p class="muted">日誌待填寫：'+jt+' 項（均大、姿大、共同各一）</p>';
}

