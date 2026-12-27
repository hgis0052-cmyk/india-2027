/* ===== V7.3 第五批｜神聖場域導覽介面 ===== */
let siteSel = null;
function sitesHome(){
  const byDay={}; SACRED_SITES.forEach(x=>{ (byDay[x.date]=byDay[x.date]||[]).push(x); });
  const groups=Object.keys(byDay).sort().map(d=>{ const f=FLOW_DAYS.find(z=>z.date===d);
    return '<div class="card"><strong>Day '+String(f?f.day:'').padStart(2,'0')+'（'+esc(d.slice(5))+'）</strong>'
      +byDay[d].map(x=>{ const st=(STATE.knowledge&&STATE.knowledge[x.id]&&STATE.knowledge[x.id][soulWho])||{};
        return '<button class="ghost" style="display:block;width:100%;text-align:left;margin-top:6px" data-site="'+x.id+'">'+esc(x.zh)+' <span class="muted" style="font-size:12px">'+esc(x.en)+(st.understood?'・已理解':'')+(st.ask?'・要問導遊':'')+'</span></button>'; }).join('')+'</div>'; }).join('');
  return '<div class="card"><h2>神聖場域探索</h2><p class="muted">Sacred Sites・'+SACRED_SITES.length+' 處</p><p>每一處重要的神廟與宗教場所，都整理了歷史、神祇、神話、經典、哲學、建築與空間、神聖幾何、神像、儀式、感官細節、參拜禮儀、可以觀察的文化細節、值得詢問導遊的問題與個人反思。</p><p class="muted" style="font-size:12px">'+esc(SITE_NOTE)+'</p></div>'+soulWhoBar()+groups;
}
function siteDetail(id){
  const i=SACRED_SITES.findIndex(x=>x.id===id); const x=SACRED_SITES[i]; if(!x) return sitesHome();
  const prev=SACRED_SITES[i-1], next=SACRED_SITES[i+1];
  const nav='<div class="row" style="margin:8px 0"><button data-site="home">‹ 全部場域</button>'+(prev?'<button class="ghost" data-site="'+prev.id+'">‹ '+esc(prev.zh)+'</button>':'')+(next?'<button class="ghost" data-site="'+next.id+'">'+esc(next.zh)+' ›</button>':'')+'</div>';
  const secs=SITE_FIELDS.map(([k,l,kind],j)=>'<section class="card"><h3>'+(j+1)+'．'+esc(l)+' '+kindTag(kind)+'</h3><p>'+esc(x[k])+'</p></section>').join('');
  const ask='<section class="card"><h3>'+(SITE_FIELDS.length+1)+'．值得詢問導遊的問題</h3><ol class="bv-mini">'+x.ask.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ol></section>';
  return nav+'<div class="card"><h2>'+esc(x.zh)+'</h2><p class="muted">'+esc(x.en)+'</p><p class="muted" style="font-size:12px">'+esc(SITE_NOTE)+'</p>'+soulWhoBar()+knButtons(x.id)
    +'<div class="row" style="margin-top:6px"><button class="ghost" data-journey-day="'+x.date+'">前往當天的今日能量（'+esc(x.date.slice(5))+'）</button></div></div>'+mediaSiteHtml(x.id)+secs+ask+nav;
}
function sitesDayHtml(date){
  const xs=(typeof SACRED_SITES!=="undefined")?SACRED_SITES.filter(x=>x.date===date):[]; if(!xs.length) return '';
  return '<div class="card"><strong>今日神聖場域導覽</strong><div class="row" style="gap:6px;margin-top:6px">'+xs.map(x=>'<button class="ghost" data-site="'+x.id+'">'+esc(x.zh)+'</button>').join('')+'</div></div>';
}
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("[data-site]"):null;
  if(!t) return;
  safe(()=>{ siteSel=(t.dataset.site==="home")?null:t.dataset.site; flowTab="sites"; render("sub",{sub:"flow"}); window.scrollTo(0,0); },"神聖場域");
});

