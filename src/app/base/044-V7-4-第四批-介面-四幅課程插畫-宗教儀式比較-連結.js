/* ===== V7.4 第四批｜介面：四幅課程插畫、宗教儀式比較、連結 ===== */
(function(){ const fT=tlIllus; tlIllus=function(k){
  const W='<svg viewBox="0 0 600 300" role="img" style="width:100%;height:auto;display:block;border-radius:12px;background:#FFF8EF" aria-label="';
  if(k==="revival") return W+'原創示意：佛塔、菩提葉與傳向各地的佛教">'+'<rect width="600" height="300" fill="#FFF8EF"/><rect y="250" width="600" height="50" fill="#F3E2C4"/><rect x="230" y="215" width="140" height="35" fill="#E2C08D" stroke="#8A6E4B" stroke-width="3"/><path d="M240 215 A60 60 0 0 1 360 215Z" fill="#F5EFE6" stroke="#8A6E4B" stroke-width="3"/><rect x="288" y="140" width="24" height="16" fill="#E2C08D" stroke="#8A6E4B" stroke-width="2"/><path d="M300 140 V96" stroke="#8A6E4B" stroke-width="3"/>'+[0,1,2].map(i=>'<ellipse cx="300" cy="'+(126-i*12)+'" rx="'+(20-i*5)+'" ry="3" fill="#C9A06B"/>').join("")+'<path d="M40 70 Q300 20 560 70" fill="none" stroke="#8A6E4B" stroke-width="1.5"/>'+["#3E6E9E","#F5EFE6","#B54708","#1F7A5A","#E7AB45"].map((c,i)=>[0,1,2,3].map(j=>{ const x=60+(i+j*5)*24; const y=63-Math.sin((x-40)/520*Math.PI)*36; return '<rect x="'+x+'" y="'+y.toFixed(1)+'" width="16" height="20" fill="'+c+'" stroke="#8A6E4B" stroke-width=".6"/>'; }).join("")).join("")+'<g transform="translate(110 200)"><circle r="30" fill="none" stroke="#B54708" stroke-width="4"/>'+[0,1,2,3,4,5,6,7].map(i=>{ const a=i*Math.PI/4; return '<line x1="0" y1="0" x2="'+(30*Math.cos(a)).toFixed(1)+'" y2="'+(30*Math.sin(a)).toFixed(1)+'" stroke="#B54708" stroke-width="3"/>'; }).join("")+'</g><path d="M470 230 C460 200 470 170 500 150 C530 170 540 200 530 230 C515 222 500 238 500 260 C500 238 485 222 470 230Z" fill="#1F7A5A"/><path d="M500 260 V160" stroke="#165B45" stroke-width="2"/></svg>';
  if(k==="mosque") return W+'原創示意：印度－伊斯蘭建築的圓頂、拱門與宣禮塔">'+'<rect width="600" height="300" fill="#FFF8EF"/><rect y="255" width="600" height="45" fill="#F3E2C4"/><rect x="150" y="150" width="300" height="105" fill="#B8563A"/>'+[0,1,2,3,4].map(i=>'<path d="M'+(170+i*56)+' 255 V200 Q'+(190+i*56)+' 170 '+(210+i*56)+' 200 V255Z" fill="#5B3A2E"/>').join("")+'<path d="M236 150 A44 44 0 0 1 324 150Z" fill="#F5EFE6" stroke="#8A6E4B" stroke-width="2"/><path d="M175 150 A28 28 0 0 1 231 150Z M329 150 A28 28 0 0 1 385 150Z" fill="#F5EFE6" stroke="#8A6E4B" stroke-width="2"/><path d="M280 106 V92 M203 122 V112 M357 122 V112" stroke="#C9A06B" stroke-width="3"/>'+[0,1,2,3,4,5,6,7].map(i=>'<rect x="'+(153+i*37)+'" y="150" width="20" height="4" fill="#F5EFE6"/>').join("")+[110,490].map(x=>'<rect x="'+(x-10)+'" y="80" width="20" height="175" fill="#B8563A"/>'+[0,1,2].map(j=>'<rect x="'+(x-10)+'" y="'+(110+j*45)+'" width="20" height="4" fill="#F5EFE6"/>').join("")+'<path d="M'+(x-14)+' 80 h28 l-4 -8 h-20z" fill="#F5EFE6"/><path d="M'+(x-10)+' 72 A10 10 0 0 1 '+(x+10)+' 72Z" fill="#F5EFE6" stroke="#8A6E4B"/>').join("")+'</svg>';
  if(k==="dargah") return W+'原創示意：蘇菲聖人陵墓、大理石格窗與祈願的紅線">'+'<rect width="600" height="300" fill="#FFF8EF"/><rect y="255" width="600" height="45" fill="#F3E2C4"/><rect x="190" y="140" width="220" height="115" fill="#F5EFE6" stroke="#8A6E4B" stroke-width="3"/><path d="M230 140 A70 70 0 0 1 370 140Z" fill="#F5EFE6" stroke="#8A6E4B" stroke-width="3"/><path d="M300 70 V56" stroke="#C9A06B" stroke-width="3"/>'+[0,1,2,3,4,5,6].map(i=>'<path d="M'+(205+i*28)+' 160 V240" stroke="#C9B79E" stroke-width="2"/>').join("")+[0,1,2,3].map(j=>'<path d="M200 '+(170+j*20)+' H400" stroke="#C9B79E" stroke-width="2"/>').join("")+[[218,176],[246,198],[274,182],[302,216],[330,176],[358,204],[386,188],[232,228],[316,232],[372,226]].map(([x,y])=>'<path d="M'+x+' '+y+' q4 10 -2 18" stroke="#C0392B" stroke-width="2.5" fill="none"/>').join("")+'<path d="M190 140 l-18 12 M410 140 l18 12" stroke="#8A6E4B" stroke-width="3"/><g transform="translate(95 225)"><rect x="-26" y="-14" width="52" height="28" rx="4" fill="#8A6E4B"/>'+[0,1,2,3,4].map(i=>'<rect x="'+(-22+i*9)+'" y="-10" width="6" height="12" fill="#F5EFE6"/>').join("")+'</g><g transform="translate(505 226)"><ellipse rx="16" ry="20" fill="#6B4E2E"/><ellipse cy="-18" rx="13" ry="4" fill="#C9A06B"/></g></svg>';
  if(k==="gurdwara") return W+'原創示意：錫克廟、橙色旗幟與公共廚房">'+'<rect width="600" height="300" fill="#FFF8EF"/><rect y="250" width="600" height="50" fill="#F3E2C4"/><rect x="170" y="140" width="220" height="110" fill="#F5EFE6" stroke="#8A6E4B" stroke-width="3"/><path d="M230 140 Q280 60 330 140Z" fill="#F5EFE6" stroke="#8A6E4B" stroke-width="3"/><path d="M280 80 V64" stroke="#C9A06B" stroke-width="3"/><path d="M180 140 Q195 112 210 140Z M350 140 Q365 112 380 140Z" fill="#F5EFE6" stroke="#8A6E4B" stroke-width="2"/><path d="M265 250 V200 Q280 182 295 200 V250Z" fill="#5B4636" opacity=".8"/><path d="M460 250 V60" stroke="#8A6E4B" stroke-width="4"/><path d="M462 62 L520 80 L462 98Z" fill="#E07A2E"/><rect x="430" y="240" width="60" height="10" fill="#C9A06B"/>'+[0,1,2,3,4].map(i=>'<g transform="translate('+(60+i*30)+' 270)"><ellipse rx="12" ry="4" fill="#C9C9C9" stroke="#8A8A8A"/><circle cx="-4" cy="-2" r="3" fill="#E7AB45"/><circle cx="4" cy="-2" r="3" fill="#1F7A5A"/></g>').join("")+'<g transform="translate(540 240)"><path d="M-18 -10 h36 l-4 20 h-28z" fill="#8A8A8A"/><path d="M-10 -16 q4 -10 0 -18 M2 -16 q4 -10 0 -18" stroke="#C9B79E" stroke-width="2" fill="none"/></g></svg>';
  return fT(k); }; })();
let v74RtF="all";
function rtCards(f){ const L=RITUALS.filter(r=>f==="all"||r.rel===f); const rl=k=>(RT_REL.find(x=>x[0]===k)||[k,k])[1];
  return '<p class="muted" style="margin:0 0 6px">共 '+L.length+' 種</p>'+L.map(r=>'<details class="kn-item"><summary><strong>'+esc(r.zh)+'</strong> <span class="muted" style="font-size:12px">'+esc(r.en)+'・'+esc(rl(r.rel))+'</span></summary><p style="line-height:1.8;margin:6px 0"><strong>是什麼：</strong>'+esc(r.what)+'</p><p style="line-height:1.8;margin:6px 0"><strong>意義：</strong>'+esc(r.meaning)+'</p><p style="line-height:1.8;margin:6px 0"><strong>怎麼觀察：</strong>'+esc(r.how)+'</p><p style="line-height:1.8;margin:6px 0"><strong>本次行程：</strong>'+esc(r.trip)+'</p>'+(r.kn?'<div class="row">'+v74EntBtn(r.kn)+'</div>':'')+'</details>').join(""); }
function rtBar(){ return '<div class="row" role="group" aria-label="依宗教篩選">'+RT_REL.map(([k,l])=>'<button class="'+(v74RtF===k?"primary":"")+'" data-rtf="'+k+'" aria-pressed="'+(v74RtF===k)+'">'+esc(l)+'</button>').join("")+'</div>'; }
function v74RitualPage(){
  const T=RT_TOPIC;
  const head='<div class="card"><p class="muted" style="margin:0">'+v74Tag("rit")+' 神廟與神聖儀式</p><h2 style="margin:6px 0 2px">宗教儀式比較：本次行程會遇到的儀式</h2><p class="muted" style="margin:0 0 8px">'+RITUALS.length+' 種儀式，'+(RT_REL.length-1)+' 個宗教</p><p style="line-height:1.9;margin:0 0 8px">'+esc(T.core)+'</p>'+knBtns("rt-all")+'</div>';
  const prin='<div class="card"><h3>尊重的七個原則</h3><ol>'+T.principles.map(x=>'<li style="line-height:1.8">'+esc(x)+'</li>').join("")+'</ol></div>';
  const list='<div class="card"><h3>儀式辭典</h3>'+rtBar()+'<div id="rt-list" role="region" aria-live="polite" style="margin-top:8px">'+rtCards(v74RtF)+'</div></div>';
  let body="";
  if(v74Mode==="30") body='<div class="card"><h3>30 秒核心理解</h3><p style="line-height:1.9">'+esc(T.core)+'</p></div>';
  else if(v74Mode==="3") body=prin+'<div class="card"><h3>3 分鐘導讀</h3>'+RITUALS.map(r=>'<p style="line-height:1.8;margin:6px 0"><strong>'+esc(r.zh)+'</strong>：'+esc(r.what)+'</p>').join("")+'</div>';
  else if(v74Mode==="field") body=prin+list+v74Pts("rtp",T.points)+v74Notes("rituals");
  else body=prin+list+v74Pts("rtp",T.points)+v74Refs(T.refs)+v74Notes("rituals");
  const jump='<div class="card"><h3>相關導覽</h3><div class="row">'+["tg:kalkaji","tg:ganga-aarti","tg:vishnupad","tg:jama","tg:fatehpur","tg:lotus","hall:h08"].map(v74ItemBtn).join("")+'</div></div>';
  return v74Back()+head+v74ModeBar()+body+jump;
}
(function(){
  const ac=id=>ACADEMIES.find(a=>a.id===id);
  ac("ac06").next="後續：各國佛寺導覽與佛教儀式深化";
  ac("ac09").items.unshift("rt:all");
  ac("ac10").items.unshift("rt:all","tg:jama","tg:fatehpur","tg:lotus"); ac("ac10").next="後續：耆那教、基督宗教（果阿背景閱讀）與巴哈伊信仰的完整課程";
  const fI=v74ItemBtn; v74ItemBtn=function(ref){ if(ref==="rt:all") return '<button class="kn-link" data-v74go="rituals">宗教儀式比較（'+RITUALS.length+' 種儀式）</button>'; return fI(ref); };
  const fR=v74Render; v74Render=function(){ if((v74View||"")==="rituals") return v74RitualPage(); return fR(); };
  const fTP=v74TimelinePage; v74TimelinePage=function(){ return fTP().replace("（本批 6 個）","（目前 "+Object.keys(TL_FULL).length+" 個）"); };
  const STG={"rel:buddhism":"st07","rel:islam":"st19","kn:islam":"st19","kn:mughal":"st19","kn:sufi":"st20","trad:chishti":"st20","kn:dargah":"st20","per:salim-chishti":"st20","rel:sikh":"st21","kn:sikh":"st21","per:nanak":"st21"};
  const RIT=["kn:puja","kn:darshan","kn:aarti","kn:cremation","kn:tirtha","kn:pilgrim_ethics","kn:dargah","kn:bahai"];
  const fE=v74EntityPage; v74EntityPage=function(id){ const h=fE(id); const extra=[];
    if(STG[id]){ const s=TL_STAGES.find(x=>x[0]===STG[id]); if(s) extra.push('<button class="primary" data-v74go="stage:'+s[0]+'">完整課程：'+esc(s[1])+'</button>'); }
    if(RIT.indexOf(id)>-1) extra.push('<button class="primary" data-v74go="rituals">宗教儀式比較</button>');
    if(!extra.length) return h; const mk='<div class="row">'; const i=h.indexOf(mk); return i<0?h:h.slice(0,i)+'<div class="row" style="margin-bottom:6px">'+extra.join("")+'</div>'+h.slice(i); };
  const fH=v74Home; v74Home=function(){ const h=fH(); const add='<div class="card" style="margin:10px 0 0;border-color:#1F7A5A"><strong>第四批新增：佛教的興衰、伊斯蘭、蘇菲、錫克與宗教儀式</strong><div class="row" style="margin-top:6px"><button class="kn-link" data-v74go="stage:st07">佛教在印度</button><button class="kn-link" data-v74go="stage:st19">伊斯蘭教在南亞</button><button class="kn-link" data-v74go="stage:st20">蘇菲主義</button><button class="kn-link" data-v74go="stage:st21">錫克教</button><button class="kn-link" data-v74go="rituals">宗教儀式比較</button><button class="kn-link" data-v74go="temple:lotus">蓮花寺</button><button class="kn-link" data-v74go="temple:jama">賈瑪清真寺</button><button class="kn-link" data-v74go="temple:fatehpur">薩利姆・契斯提陵墓</button></div></div>'; const i=h.lastIndexOf('</section>'); return i<0?h+add:h.slice(0,i)+add+h.slice(i); };
  const fK=knOwn; knOwn=function(id){ let m=/^rtp-(\d+)$/.exec(id); if(m){ const p=RT_TOPIC.points[Number(m[1])-1]; return p?{t:p,d:"",k:"宗教",src:null}:null; } if(id==="rt-all") return {t:"課程：宗教儀式比較",d:"",k:"宗教",src:null}; return fK(id); };
  const fA=knAllIds; knAllIds=function(){ const out=fA(); RT_TOPIC.points.forEach((_,i)=>out.push("rtp-"+(i+1))); return out; };
})();
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("[data-rtf]"):null; if(!t) return;
  safe(()=>{ v74RtF=t.getAttribute("data-rtf"); const box=document.getElementById("rt-list"); if(box) box.innerHTML=rtCards(v74RtF);
    document.querySelectorAll("[data-rtf]").forEach(b=>{ const on=b.getAttribute("data-rtf")===v74RtF; b.className=on?"primary":""; b.setAttribute("aria-pressed",String(on)); }); },"儀式比較");
});
function subFlow(){
  const tabs=[["today","今日能量"],["journey","22天覺醒旅程"],["practice","每日實踐"],["soul","靈魂覺醒之書"],["cross","跨文化比較"],["alchemy","煉金專區"],["sites","神聖場域"],["scripture","經典導讀"],["natal","個人星盤"],["syn","雙人合盤"],["overview","22天流日總覽"]];
  const tabHtml='<div class="flow-tabs" role="tablist" aria-label="流日能量分頁">'+tabs.map(([k,l])=>'<button role="tab" aria-selected="'+(flowTab===k)+'" class="'+(flowTab===k?'primary':'')+'" data-flow-tab="'+k+'">'+l+'</button>').join("")+'</div>';
  let body;
  if(flowTab==="natal") body=natalPage("jun")+natalPage("zi");
  else if(flowTab==="syn") body=synPage();
  else if(flowTab==="overview") body=flowOverviewPage();
  else if(flowTab==="soul") body=soulSys?soulSystemPage(soulSys):soulBookHome();
  else if(flowTab==="scripture") body=scripturePage();
  else if(flowTab==="journey") body=journeyPage();
  else if(flowTab==="cross") body=crossSel?crossTopicPage(crossSel):crossHome();
  else if(flowTab==="alchemy") body=alchemyZonePage();
  else if(flowTab==="practice") body=practicePage();
  else if(flowTab==="wisdom") body=wisdomHub();
  else if(flowTab==="sites") body=siteSel?siteDetail(siteSel):sitesHome();
  else body=subFlowToday();
  return '<h2>流日能量</h2><p class="muted">'+esc(FLOW_META.method_note)+'</p>'+tabHtml+body
    +'<p class="muted">'+esc(FLOW_META.disclaimer)+'</p>';
}
function flowOverviewPage(){
  const rows=FLOW_DAYS.map((x,i)=>{
    const it=DATA.itinerary.find(d=>d.date===x.date);
    const city=it?it.city:(x.goa_candidate?"果阿度假村":"");
    return '<tr><td>第 '+x.day+' 天</td><td>'+esc(x.date.slice(5))+'</td><td>'+esc(city)+'</td><td>'+esc(x.theme)+'</td><td>'+esc(x.moon.sign)+'</td><td>'+x.profiles["均大"].personal_day+'</td><td>'+x.profiles["姿大"].personal_day+'</td><td><button class="ghost" data-flow-open="'+i+'">查看</button></td></tr>';
  }).join("");
  return '<div class="card" style="overflow-x:auto"><p class="muted">點選「查看」可跳至當日的今日能量。個人日數依出生日期與日期計算，只作為文化與自我反思的參考。</p>'
    +'<table><thead><tr><th>天數</th><th>日期</th><th>城市</th><th>主題</th><th>月亮</th><th>均大日數</th><th>姿大日數</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
document.addEventListener("click", function(ev){
  const t=ev.target.closest ? ev.target.closest("[data-flow-tab],[data-flow-open]") : null;
  if(!t) return;
  safe(()=>{
    if(t.dataset.flowTab) flowTab=t.dataset.flowTab;
    if(t.dataset.flowOpen!==undefined){ flowDayIdx=Number(t.dataset.flowOpen)||0; flowTab="today"; }
    render("sub",{sub:"flow"});
  },"流日");
});
