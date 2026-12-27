/* ===== V5.3 · 學習館三種閱讀模式 ===== */
function hallModes(h){
  const terms=(h.terms||[]).slice(0,2).map(t=>'<li><strong>'+esc(t[0])+'</strong>：'+esc(t[1])+'</li>').join("")||'<li class="muted">本館無關鍵詞</li>';
  const mid=['基礎背景',h.background,'歷史故事',h.story,'宗教與傳統',h.religion,'藝術特色',h.art].reduce((a,x,i,arr)=>i%2?a:a+'<h4>'+esc(x)+'</h4><p>'+esc(arr[i+1])+'</p>','');
  const deep=(HALL_DEEP[h.id]||'').split(/\n\n+/).map(p=>'<p>'+esc(p)+'</p>').join("");
  const hasV7=(typeof HALL_V7!=="undefined")&&!!HALL_V7[h.id];
  return '<div class="hall-modes" data-hall-id="'+h.id+'">'
   +'<div class="row"><button class="ghost on" data-hall-mode="30">30 秒</button><button class="ghost" data-hall-mode="3">3 分鐘</button><button class="ghost" data-hall-mode="deep">深入閱讀</button>'+(hasV7?'<button class="ghost" data-hall-mode="v7">完整學習</button>':'')+'</div>'
   +'<div class="hm-panel" data-hm="30"><h3>關鍵詞</h3><ul>'+terms+'</ul></div>'
   +'<div class="hm-panel" data-hm="3" style="display:none">'+mid+'</div>'
   +'<div class="hm-panel" data-hm="deep" style="display:none">'+deep+'</div>'
   +(hasV7?'<div class="hm-panel" data-hm="v7" style="display:none">'+hallV7Html(h.id)+'</div>':'')
   +'</div>';
}
document.addEventListener("click", function(ev){
  const b=ev.target.closest ? ev.target.closest("[data-hall-mode]") : null;
  if(!b) return;
  const box=b.closest(".hall-modes"); if(!box) return;
  const m=b.dataset.hallMode;
  box.querySelectorAll("[data-hall-mode]").forEach(x=>x.classList.toggle("on",x===b));
  box.querySelectorAll(".hm-panel").forEach(p=>p.style.display=(p.dataset.hm===m?"":"none"));
});
/* ===== V5.4 · 學習館補充圖解（示意，不按比例） ===== */
function v53DiagStepwell(){
  let g='<rect x="0" y="0" width="600" height="300" fill="#FFF8EF"/><rect x="0" y="40" width="600" height="16" fill="#E7AB45"/>'
   +'<text x="12" y="34" font-size="12" fill="#74695D">地面</text>';
  for(let i=0;i<7;i++){ const y=58+i*30, x=170+i*14, w=260-28*i;
    g+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="30" fill="'+(i%2?'#D9B98B':'#C9A36B')+'" stroke="#B54708" stroke-width="1"/>'; }
  g+='<rect x="'+(170+7*14)+'" y="268" width="'+(260-28*7)+'" height="22" fill="#165B45" opacity=".45"/>';
  g+='<text x="470" y="80" font-size="12" fill="#262626">上層階梯</text><text x="470" y="200" font-size="12" fill="#262626">中段階梯</text><text x="470" y="282" font-size="12" fill="#262626">井底（水面）</text>';
  return '<svg viewBox="0 0 600 310" role="img" aria-label="階梯井剖面示意">'+g
   +'<text x="300" y="306" text-anchor="middle" font-size="11" fill="#74695D">示意剖面，不按比例。階梯層數與建造年代依文獻常見描述，細節請以現場或官方資料為準。</text></svg>';
}
function v53DiagJantar(){
  const I=[['薩姆拉特日晷','Samrat Yantra','以影子報時，常被稱為大型日晷之一。'],['賈伊・普拉卡什儀','Jai Prakash Yantra','以半球形凹面測量天體位置與時間。'],['拉姆儀','Ram Yantra','以圓柱形結構測量天體的高度與方位。'],['米什拉儀','Misra Yantra','綜合多種功能，用於天文觀測與時間計算。']];
  let g='';
  I.forEach((it,i)=>{ const x=10+(i%2)*300, y=10+Math.floor(i/2)*120;
    g+='<rect x="'+x+'" y="'+y+'" width="285" height="106" rx="12" fill="#FFF8EF" stroke="#E7DACC"/>'
     +'<circle cx="'+(x+42)+'" cy="'+(y+52)+'" r="26" fill="#E7AB45"/><text x="'+(x+42)+'" y="'+(y+57)+'" text-anchor="middle" font-size="15" font-weight="700" fill="#262626">'+(i+1)+'</text>'
     +'<text x="'+(x+82)+'" y="'+(y+36)+'" font-size="14" font-weight="700" fill="#262626">'+it[0]+'</text>'
     +'<text x="'+(x+82)+'" y="'+(y+56)+'" font-size="11" fill="#74695D">'+it[1]+'</text>'
     +'<text x="'+(x+82)+'" y="'+(y+80)+'" font-size="12" fill="#262626">'+it[2]+'</text>'; });
  return '<svg viewBox="0 0 600 260" role="img" aria-label="齋浦爾天文台主要儀器示意">'+g
   +'<text x="300" y="252" text-anchor="middle" font-size="11" fill="#74695D">儀器功能為簡要說明，實際用途與精度請參考現場導覽資料。</text></svg>';
}
function v53DiagNatal(){
  const S=['白羊','金牛','雙子','巨蟹','獅子','處女','天秤','天蠍','射手','摩羯','水瓶','雙魚'];
  const cx=300, cy=160, R=125; let g='<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="#FFF8EF" stroke="#B54708" stroke-width="2"/><circle cx="'+cx+'" cy="'+cy+'" r="48" fill="#165B45" opacity=".12"/>';
  for(let i=0;i<12;i++){ const a=-Math.PI/2+i*Math.PI/6, a2=a+Math.PI/12;
    const x1=cx+R*Math.cos(a), y1=cy+R*Math.sin(a);
    g+='<line x1="'+cx+'" y1="'+cy+'" x2="'+x1.toFixed(1)+'" y2="'+y1.toFixed(1)+'" stroke="#E7DACC" stroke-width="1"/>';
    const tx=cx+(R-22)*Math.cos(a2), ty=cy+(R-22)*Math.sin(a2);
    g+='<text x="'+tx.toFixed(1)+'" y="'+(ty+4).toFixed(1)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#262626">'+S[i]+'</text>'; }
  g+='<text x="'+cx+'" y="'+(cy-4)+'" text-anchor="middle" font-size="12" fill="#165B45" font-weight="700">十二宮</text><text x="'+cx+'" y="'+(cy+14)+'" text-anchor="middle" font-size="11" fill="#74695D">示意</text>';
  return '<svg viewBox="0 0 600 330" role="img" aria-label="十二宮與十二星座結構示意">'+g
   +'<text x="300" y="322" text-anchor="middle" font-size="11" fill="#74695D">此圖只展示十二星座的環狀結構，不是命盤計算。恆星黃道與回歸黃道的起算點不同，同一人的位置在兩種系統中可能不一樣。</text></svg>';
}
function v53DiagGhats(){
  const G=['阿西沐浴台','達薩稍馬梅達','曼迦尼卡尼卡','潘查甘加'];
  let g='<rect x="0" y="0" width="600" height="230" fill="#FFF8EF"/><rect x="0" y="150" width="600" height="80" fill="#165B45" opacity=".25"/><text x="500" y="200" font-size="12" fill="#165B45">恆星河（恆河）</text>';
  G.forEach((n,i)=>{ const x=50+i*140; g+='<rect x="'+x+'" y="90" width="110" height="60" rx="6" fill="#E7AB45" stroke="#B54708"/><text x="'+(x+55)+'" y="126" text-anchor="middle" font-size="12" font-weight="700" fill="#262626">'+n+'</text>'; });
  g+='<text x="20" y="60" font-size="12" fill="#74695D">南 ←→ 北（沿河岸排列，示意）</text><text x="50" y="180" font-size="11" fill="#165B45">沿河岸的沐浴台（依序排列，非按比例）</text>';
  return '<svg viewBox="0 0 600 230" role="img" aria-label="瓦拉納西主要沐浴台排列示意">'+g
   +'<text x="300" y="222" text-anchor="middle" font-size="11" fill="#74695D">僅示意排列順序，並非實際距離。其他沐浴台省略。</text></svg>';
}
function v53DiagRitual(){
  const R=[['油燈','diya'],['鈴','ghanta'],['海螺','shankha'],['香','dhupa'],['花','pushpa'],['聖水瓶','kalasha']];
  let g='';
  R.forEach((r,i)=>{ const x=50+(i%3)*190, y=60+Math.floor(i/3)*120;
    g+='<circle cx="'+x+'" cy="'+y+'" r="40" fill="#E7AB45"/><text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-size="16" font-weight="700" fill="#262626">'+r[0]+'</text><text x="'+x+'" y="'+(y+60)+'" text-anchor="middle" font-size="12" fill="#74695D">'+r[1]+'</text>'; });
  return '<svg viewBox="0 0 600 330" role="img" aria-label="印度教供養常見器物示意">'+g
   +'<text x="300" y="320" text-anchor="middle" font-size="11" fill="#74695D">示意圖：常見器物之一，用途與擺放因宗派、地區與儀式而異。請在儀式中依現場指示參與。</text></svg>';
}
function v53DiagMarket(){
  const P=['原布準備','木版設計與雕刻','染料調配','手工蓋印','晾乾固色','水洗整理'];
  let g='';
  P.forEach((p,i)=>{ const x=10+(i%3)*200, y=40+Math.floor(i/3)*120;
    g+='<rect x="'+x+'" y="'+y+'" width="170" height="64" rx="10" fill="#FFF8EF" stroke="#B54708" stroke-width="1.5"/><text x="'+(x+85)+'" y="'+(y+38)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#262626">'+(i+1)+'．'+p+'</text>';
    if(i<2) g+='<line x1="'+(x+170)+'" y1="'+(y+32)+'" x2="'+(x+196)+'" y2="'+(y+32)+'" stroke="#165B45" stroke-width="2" marker-end="url(#arrowV54)"/>'; });
  g+='<line x1="95" y1="104" x2="95" y2="160" stroke="#165B45" stroke-width="2" marker-end="url(#arrowV54)"/><line x1="295" y1="224" x2="295" y2="160" stroke="#165B45" stroke-width="2"/>';
  return '<svg viewBox="0 0 600 300" role="img" aria-label="木版印染製作流程示意">'
   +'<defs><marker id="arrowV54" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#165B45"/></marker></defs>'+g
   +'<text x="300" y="290" text-anchor="middle" font-size="11" fill="#74695D">以木版印染為例，流程因地區與工坊而異，此圖為簡化示意。</text></svg>';
}
function v53DiagGoa(){
  let g='<rect x="0" y="0" width="600" height="280" fill="#FFF8EF"/>'
   +'<path d="M430 0 Q400 80 430 140 Q460 200 420 280 L600 280 L600 0 Z" fill="#165B45" opacity=".18"/>'
   +'<path d="M430 0 Q400 80 430 140 Q460 200 420 280" fill="none" stroke="#165B45" stroke-width="3"/>'
   +'<path d="M120 90 Q220 110 300 160" fill="none" stroke="#2E7CA8" stroke-width="4"/><text x="150" y="82" font-size="11" fill="#2E7CA8">曼多維河（示意）</text>'
   +'<path d="M150 230 Q230 200 300 230" fill="none" stroke="#2E7CA8" stroke-width="4"/><text x="160" y="250" font-size="11" fill="#2E7CA8">祖瓦里河（示意）</text>'
   +'<circle cx="300" cy="150" r="9" fill="#B54708"/><text x="318" y="146" font-size="12" font-weight="700" fill="#262626">舊果阿（示意位置）</text>'
   +'<text x="60" y="40" font-size="14" font-weight="700" fill="#262626">北果阿</text><text x="60" y="262" font-size="14" font-weight="700" fill="#262626">南果阿</text>';
  return '<svg viewBox="0 0 600 280" role="img" aria-label="果阿地理區域概念示意">'+g
   +'<text x="300" y="274" text-anchor="middle" font-size="11" fill="#74695D">概念示意，非地圖。位置與比例請以導航地圖為準。</text></svg>';
}
function v53DiagNumbers(){
  const N=[[1,'開創'],[2,'合作'],[3,'表達'],[4,'穩定'],[5,'變化'],[6,'關懷'],[7,'探索'],[8,'力量'],[9,'完成']];
  let g='';
  N.forEach((n,i)=>{ const x=60+(i%3)*240, y=70+Math.floor(i/3)*100;
    g+='<circle cx="'+x+'" cy="'+y+'" r="32" fill="'+(i%2?'#165B45':'#E7AB45')+'"/><text x="'+x+'" y="'+(y+8)+'" text-anchor="middle" font-size="20" font-weight="700" fill="'+(i%2?'#FFF8EF':'#262626')+'">'+n[0]+'</text><text x="'+(x+44)+'" y="'+(y+6)+'" font-size="14" fill="#262626">'+n[1]+'</text>'; });
  return '<svg viewBox="0 0 600 380" role="img" aria-label="數字 1 至 9 的象徵關鍵詞示意">'+g
   +'<text x="300" y="366" text-anchor="middle" font-size="11" fill="#74695D">數字學在不同流派有不同詮釋，此處僅作文化與象徵閱讀，不作為預測或決策依據。</text></svg>';
}
V52_DIAG.h08=function(){ return v53DiagRitual(); };
V52_DIAG.h09=function(){ return v53DiagStepwell(); };
V52_DIAG.h14=function(){ return v53DiagJantar()+v53DiagNatal(); };
V52_DIAG.h15=function(){ return v53DiagGhats(); };
V52_DIAG.h16=function(){ return v53DiagMarket(); };
V52_DIAG.h19=function(){ return v53DiagGoa(); };
V52_DIAG.h24=function(){ return v53DiagNumbers(); };
