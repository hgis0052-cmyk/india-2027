/* ===== V8.1 第二批｜今日探險：圖文時間軸
   第一層：當日照片、日期、城市、主題、前後日、現在與下一站。
   第二層：時間軸，每個活動只有時間、照片、名稱、簡短介紹、完成勾選、導航與詳細介紹。
   第三層：點開才看歷史、神祇、神話、建築、參拜規則、宗教哲學、導遊提問、現場學習與照片。
   原本的控制中心與行程時間表合併；延誤調整、固定航班、交通、票券、住宿資訊全部保留。 */
document.head.insertAdjacentHTML("beforeend",'<style>'
 +'.v81x-hero{border-radius:20px;overflow:hidden;background:#fff;border:1px solid #EFE4D2;margin:0 0 12px}'
 +'.v81x-ph{position:relative;aspect-ratio:16/9;max-height:300px;overflow:hidden;background:#F3E2C4}.v81x-ph img{display:block;width:100%;height:100%;object-fit:cover}.v81x-ph svg{display:block;width:100%;height:100%}'
 +'.v81x-ph::after{content:"";position:absolute;inset:auto 0 0 0;height:60%;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.55));pointer-events:none}'
 +'.v81x-cap{position:absolute;left:14px;right:14px;bottom:10px;z-index:1;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.45)}.v81x-cap .dn{font-size:13px;opacity:.95}.v81x-cap h2{margin:2px 0 0;font-size:24px;line-height:1.2;color:#fff}'
 +'.v81x-today{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:10px;background:#B54708;color:#fff;font-size:12px;text-shadow:none}'
 +'.v81x-nav{display:flex;align-items:center;gap:8px;padding:10px 12px 0}.v81x-nav .th{flex:1;min-width:0;font-size:15px;line-height:1.5;color:#3a3a3a}'
 +'.v81x-arr{flex:none;width:44px;height:44px;min-height:44px;padding:0;border-radius:22px;border:1px solid #EFE4D2;background:#FFF8EF;color:#165B45;font-size:22px;line-height:1}.v81x-arr[disabled]{opacity:.35}'
 +'.v81x-hero .daychips{margin:8px 0 0;padding:0 12px 2px;scroll-padding:0 12px;scrollbar-width:none}.v81x-hero .daychips::-webkit-scrollbar{display:none}.v81x-hero .daychips button{min-width:66px;min-height:48px;padding:4px 8px;font-size:13px;line-height:1.3;border-radius:14px}.v81x-hero .daychips button small{font-size:12px}'
 +'.v81x-credit{font-size:11px;color:#6B5F52;padding:4px 12px 0;line-height:1.5}.v81x-credit a{color:inherit}'
 +'.v81x-prog{display:flex;align-items:center;gap:10px;padding:10px 12px 0;flex-wrap:wrap}.v81x-prog .bar{flex:1 1 120px;margin:0}.v81x-prog .n{font-size:13px;color:#6B5F52}'
 +'.v81x-dd{display:flex;align-items:center;gap:6px;min-height:44px;font-size:14px;color:#262626;cursor:pointer}'
 +'.v81x-nn{margin:10px 12px 0;border-radius:14px;overflow:hidden;border:1px solid #EFE4D2}.v81x-nn>div{display:flex;gap:8px;align-items:flex-start;padding:8px 12px;font-size:14px;line-height:1.5}.v81x-nn .k{flex:none;font-weight:700;width:3em}.v81x-nn .now{background:rgba(231,171,69,.16)}.v81x-nn .now .k{color:#B54708}.v81x-nn .nx .k{color:#165B45}.v81x-nn a{margin-left:auto;flex:none;font-size:13px}'
 +'.v81x-acts{display:flex;gap:6px;overflow-x:auto;padding:10px 12px 12px;scrollbar-width:none}.v81x-acts::-webkit-scrollbar{display:none}.v81x-acts button{flex:none;min-height:40px;padding:6px 12px;border-radius:20px;font-size:14px;white-space:nowrap}'
 +'.v81x-sec{display:flex;align-items:center;gap:10px;margin:18px 2px 8px}.v81x-sec h3{margin:0;font-size:18px}.v81x-sec span{flex:1;height:1px;background:#EFE4D2}.v81x-sec small{color:#6B5F52;font-size:12px}'
 +'.v81x-tl{list-style:none;margin:0;padding:0;position:relative}'
 +'.v81x-it.slot{display:grid;grid-template-columns:54px 14px minmax(0,1fr);gap:0 6px;padding:0;border:0;margin:0 0 10px;background:none}'
 +'.v81x-it .time{font-size:12px;line-height:1.35;color:#6B5F52;text-align:right;padding-top:12px;font-variant-numeric:tabular-nums;word-break:break-word}'
 +'.v81x-ln{position:relative}.v81x-ln::before{content:"";position:absolute;left:6px;top:0;bottom:-10px;width:2px;background:#EFE4D2}.v81x-it:last-child .v81x-ln::before{bottom:auto;height:20px}.v81x-ln i{position:absolute;left:1px;top:16px;width:12px;height:12px;border-radius:6px;background:#fff;border:2px solid #165B45}'
 +'.v81x-it.now .v81x-ln i{background:#B54708;border-color:#B54708;box-shadow:0 0 0 4px rgba(181,71,8,.18)}.v81x-it.done .v81x-ln i{background:#165B45}'
 +'.v81x-cd{background:#fff;border:1px solid #EFE4D2;border-radius:16px;padding:8px 10px 8px 6px;min-width:0}.v81x-it.now .v81x-cd{border-color:#E7AB45;box-shadow:0 0 0 2px rgba(231,171,69,.25)}.v81x-it.past:not(.now) .v81x-cd{opacity:.78}'
 +'.v81x-top{display:flex;gap:6px;align-items:flex-start}'
 +'.v81x-ck{flex:none;display:flex;align-items:center;justify-content:center;width:44px;height:44px;margin:-4px 0 -4px -2px;cursor:pointer}.v81x-ck input{width:24px;height:24px;margin:0;accent-color:#165B45}'
 +'.v81x-bd{flex:1;min-width:0;padding-top:4px}.v81x-nm{font-size:16px;font-weight:600;line-height:1.45;color:#262626}.v81x-it.done .v81x-nm{color:#8A8378;text-decoration:line-through;text-decoration-color:rgba(0,0,0,.25)}'
 +'.v81x-nt{font-size:13px;color:#6B5F52;line-height:1.5;margin-top:2px}.v81x-in{font-size:13px;color:#3a3a3a;line-height:1.6;margin-top:4px}.v81x-warn{font-size:12.5px;color:#8A3A0B;background:rgba(231,171,69,.14);border-radius:8px;padding:3px 8px;margin-top:6px;line-height:1.5}'
 +'.v81x-tb{flex:none;width:68px;height:68px;border-radius:12px;overflow:hidden;background:#F3E2C4}.v81x-tb img{width:100%;height:100%;object-fit:cover;display:block}'
 +'.v81x-ic{flex:none;width:40px;height:40px;border-radius:12px;background:#FFF8EF;border:1px solid #EFE4D2;display:flex;align-items:center;justify-content:center;color:#165B45;margin-top:2px}.v81x-ic svg{width:22px;height:22px}'
 +'.v81x-pill{display:inline-block;font-size:11.5px;font-weight:600;border-radius:8px;padding:1px 7px;margin-left:4px;vertical-align:2px;white-space:nowrap}.v81x-pill.now{background:#B54708;color:#fff}.v81x-pill.nx{background:#165B45;color:#fff}.v81x-pill.fix{background:#E8F0EC;color:#165B45}.v81x-pill.pend{background:#FDEBD3;color:#8A3A0B}.v81x-pill.flex{background:#F3EEE6;color:#6B5F52}'
 +'.v81x-row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 2px 40px}.v81x-row a,.v81x-row button{display:inline-flex;align-items:center;min-height:36px;padding:4px 12px;border-radius:18px;font-size:13px;border:1px solid #EFE4D2;background:#FFF8EF;color:#165B45;text-decoration:none;font-weight:600}.v81x-row button.fav{color:#B54708}.v81x-star{flex:none;width:40px;height:40px;min-height:40px;padding:0;border:0;background:none;color:#B54708;font-size:20px;line-height:1;margin:-2px -4px 0 0}'
 +'.v81x-dt{margin:8px 0 2px 4px;border-top:1px dashed #EFE4D2;padding-top:8px}.v81x-dt .v85-fig img{max-height:260px;width:100%;object-fit:cover}.v81x-dt h4{margin:10px 0 2px;font-size:14px;color:#165B45}.v81x-dt p,.v81x-dt li{font-size:14px;line-height:1.75;margin:0}.v81x-dt ul{margin:2px 0;padding-left:18px}.v81x-dt .row{margin-top:10px}'
 +'.v81x-info{padding:4px 14px}.v81x-info>h3{margin:10px 0 4px}.v81x-info>details,.v81x-info>.v81x-li{border-top:1px solid #EFE4D2;padding:2px 0}.v81x-info summary{min-height:44px;display:flex;align-items:center;cursor:pointer}.v81x-li{display:flex;gap:10px;align-items:flex-start;min-height:44px;padding:10px 0!important;font-size:14px;line-height:1.6}.v81x-li b{flex:none;width:4em;color:#6B5F52;font-weight:600}'
 +'.v81x-fold{margin:0 0 8px;border-radius:14px}.v81x-fold>summary{min-height:48px;display:flex;align-items:center;cursor:pointer;font-weight:600}.v81x-fold>.card{margin:6px 0 4px;box-shadow:none}'
 +'.v81x-goa .v81x-cd{background:#FFFDF8}'
 +'@media(max-width:360px){.v81x-it.slot{grid-template-columns:44px 12px minmax(0,1fr);gap:0 4px}.v81x-tb{width:52px;height:52px}.v81x-ic{display:none}.v81x-cd{padding:6px 8px 6px 2px}.v81x-row{margin-left:0}.v81x-cap h2{font-size:21px}}'
 +'body.dark .v81x-hero,body.dark .v81x-cd{background:var(--card);border-color:var(--line)}body.dark .v81x-nm{color:var(--text)}body.dark .v81x-nav .th,body.dark .v81x-in,body.dark .v81x-dd{color:var(--text)}body.dark .v81x-nt,body.dark .v81x-credit,body.dark .v81x-prog .n,body.dark .v81x-it .time,body.dark .v81x-sec small{color:#BFB2A0}'
 +'body.dark .v81x-arr,body.dark .v81x-row a,body.dark .v81x-row button,body.dark .v81x-ic{background:#22352f;border-color:var(--line);color:var(--text)}body.dark .v81x-ln::before,body.dark .v81x-sec span{background:var(--line)}body.dark .v81x-ln i{background:var(--card)}body.dark .v81x-nn{border-color:var(--line)}body.dark .v81x-warn{color:#F3C98B}body.dark .v81x-goa .v81x-cd{background:var(--card)}body.dark .v81x-it.done .v81x-nm{color:#8f877b}'
 +'</style>');

/* ---- 小圖示（原創，線條） ---- */
const V81X_IC={
 flight:'<path d="M2 16l20-6-2-2-7 1-5-6H6l3 7-5 1-2-2H1l1 5z" fill="currentColor" stroke="none"/>',
 train:'<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/><circle cx="9" cy="14" r=".8" fill="currentColor"/><circle cx="15" cy="14" r=".8" fill="currentColor"/>',
 car:'<path d="M3 16v-4l2-5h14l2 5v4z"/><path d="M3 12h18"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
 bed:'<path d="M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="10.5" r="1.8"/>',
 food:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2 1-3 4-3 8h3"/>',
 boat:'<path d="M3 15h18l-2 4H5z"/><path d="M12 3v12M12 4l6 9h-6"/>',
 walk:'<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M9 11l3-3 3 2 2 3M12 8l-1 6"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
 moon:'<path d="M20 14a8 8 0 1 1-10-10 7 7 0 0 0 10 10z"/>',
 pin:'<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>'};
function v81xIcon(t){ t=String(t||""); const k=/航班|BR\d|AI\d|機場|報到|托運|安檢|入境|領取行李|抵達台灣/.test(t)?"flight":/火車|列車|Vande|車站/.test(t)?"train":/遊船|船/.test(t)?"boat":/早餐|午餐|晚餐|用餐|餐廳|晚餐/.test(t)?"food":/專車|接機|送機|嘟嘟|包車|前往|車程|出發/.test(t)?"car":/入住|退房|飯店|休息|度假村|返回飯店/.test(t)?"bed":/晨間|星象|流日|覺察|冥想|靜心|夜間/.test(t)?(/夜/.test(t)?"moon":"spark"):/步行|散步|市集|巷/.test(t)?"walk":"pin";
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+V81X_IC[k]+'</svg>'; }

/* ---- 活動與景點、神聖場域、參拜規則的對應 ---- */
function v81xPlace(d,text){ const t=String(text||""), tl=t.toLowerCase(); const ok=k=>{ const a=DATA.attractions[k]; if(!a) return false; if(a.zh&&a.zh.length>=2&&t.indexOf(a.zh)>-1) return true; const en=String(a.en||"").toLowerCase(); return en.length>=6&&tl.indexOf(en)>-1; };
  const own=(d.places||[]).find(ok); if(own) return own;
  return Object.keys(DATA.attractions).find(k=>{ const a=DATA.attractions[k]; return a.zh&&a.zh.length>=3&&t.indexOf(a.zh)>-1; })||null; }
function v81xSite(k,text){ const a=k?DATA.attractions[k]:null; const g=k&&typeof TEMPLE_GUIDES!=="undefined"?TEMPLE_GUIDES[k]:null; if(typeof SACRED_SITES==="undefined") return null;
  if(g&&g.site){ const s=SACRED_SITES.find(x=>x.id===g.site); if(s) return s; }
  if(a){ const s=SACRED_SITES.find(x=>x.zh===a.zh||String(x.en).split(",")[0].trim()===a.en); if(s) return s; }
  const t=String(text||""); return SACRED_SITES.find(x=>{ const en=String(x.en).split(/[,:]/)[0].trim(); return en.length>=6&&t.indexOf(en.replace(/ Temple$/,""))>-1; })||null; }
function v81xTemple(text){ if(typeof V80_TEMPLES==="undefined") return null; const t=String(text||""); return V80_TEMPLES.find(x=>x.match&&x.match.test(t))||null; }
function v81xSplit(text){ let parts=String(text||"").split("｜").map(s=>s.trim()).filter(Boolean); const bought=parts.includes("已購買"), fixed=parts.some(p=>/^固定行程/.test(p));
  parts=parts.filter(p=>p!=="已購買"&&!/^固定行程/.test(p)); let s=parts.join("｜")||String(text||""); s=s.replace(/（固定行程）$/,""); const m=s.match(/^(.*?)（(.*)）$/);
  return {name:m?m[1].trim():s, note:m?m[2].trim():"", bought, fixed:fixed||/固定行程/.test(String(text||""))}; }

/* ---- 第三層：點開才顯示的詳細介紹 ---- */
function v81xDetail(k,text){ const a=k?DATA.attractions[k]:null, g=k&&typeof TEMPLE_GUIDES!=="undefined"?TEMPLE_GUIDES[k]:null, s=v81xSite(k,text), tp=v81xTemple(text);
  const P=(t,v)=>v?'<h4>'+t+'</h4><p>'+esc(v)+'</p>':'';
  const ask=String((s&&s.ask)||(g&&g.ask)||"").split(/(?<=[？?])\s*[,，；;]?\s*/).map(x=>x.trim()).filter(Boolean);
  const obs=[(s&&s.observe)||(g&&g.observe),s&&s.senses].filter(Boolean).map(x=>String(x).split(/,(?=\S)/).join("；"));
  const rules=(tp?tp.quick:[]).slice(0,4); const et=(s&&s.etiquette)||(g&&g.etiquette)||"";
  let h=(k&&typeof v85AttrFig==="function"?v85AttrFig(k):"")
   +P("簡介",a&&a.intro)+P("歷史",(s&&s.hist)||(g&&g.hist))+P("神祇",(s&&s.deity)||(g&&g.deity))+P("神話",s&&s.myth)+P("建築",(s&&s.arch)||(g&&g.arch))
   +((rules.length||et)?'<h4>參拜規則</h4>'+(rules.length?'<ul>'+rules.map(r=>'<li>'+esc(r)+'</li>').join("")+'</ul>':'')+(et?'<p>'+esc(et)+'</p>':''):'')
   +P("宗教哲學",s&&s.phil)
   +(ask.length?'<h4>可以問導遊</h4><ul>'+ask.map(q=>'<li>'+esc(q)+'</li>').join("")+'</ul>':'')
   +(obs.length||(s&&s.reflect)?'<h4>現場學習</h4>'+obs.map(o=>'<p>'+esc(o)+'</p>').join("")+(s&&s.reflect?'<p><b>反思：</b>'+esc(s.reflect)+'</p>':''):'');
  const btn=[k?'<button class="ghost" data-v74ent="pla:'+esc(k)+'">歷史與知識</button>':'',g?'<button class="ghost" data-v74go="temple:'+esc(k)+'">參拜導覽</button>':'',tp?'<button class="ghost" data-v80tp="go|'+esc(tp.id)+'">完整規則與來源</button>':'',s?'<button class="ghost" data-v81xsite="'+esc(s.id)+'">神聖場域導覽</button>':''].join("");
  return h+(btn?'<div class="row">'+btn+'</div>':''); }
function v81xHasDetail(k,text){ return !!(k||v81xSite(k,text)||v81xTemple(text)); }

/* ---- 時間軸 ---- */
let v81xOpen=new Set();
function v81xTimeline(d,isToday,cn){
  const custom=(STATE.custom&&STATE.custom[d.id])||[];
  const all=d.slots.map((s,i)=>({t:s[0],text:s[1],mark:s[2],key:slotKey(d,i),builtin:true,i}))
   .concat(custom.map((c,i)=>({t:c.t,text:c.text,mark:"",key:d.id+"-c"+i,builtin:false,ci:i})));
  if(!all.length) return '<div class="empty">本日尚未安排時段，可在下方「調整行程」新增。</div>';
  const disp=(typeof p0Display==="function")?p0Display(d):[]; const nowMin=isToday?p0Now().min:null;
  return '<ol class="v81x-tl'+(d.goa?' v81x-goa':'')+'" aria-label="今日時間軸">'+all.map(s=>{
    const done=!!STATE.done[s.key], sp=v81xSplit(s.text), k=v81xPlace(d,s.text), a=k?DATA.attractions[k]:null, ph=k&&typeof v85Attr==="function"?v85Attr(k):null, tp=v81xTemple(s.text);
    const dx=s.builtin?disp.find(x=>x.i===s.i):null; const isNow=!!(cn&&cn.cur&&s.builtin&&cn.cur.i===s.i), isNext=!!(cn&&cn.nxt&&s.builtin&&cn.nxt.i===s.i);
    const past=nowMin!=null&&dx&&dx.to2!=null&&dx.to2<nowMin;
    const locked=s.builtin&&(sp.bought||sp.fixed||(typeof P0_LOCK_RE!=="undefined"&&/BR\d|AI\d/.test(s.text)));
    const pills=(isNow?'<span class="v81x-pill now">現在</span>':'')+(isNext?'<span class="v81x-pill nx">下一站</span>':'')+(sp.bought?'<span class="v81x-pill fix">已購買</span>':'')+(locked?'<span class="v81x-pill fix">固定</span>':'')+(s.mark==="~"?'<span class="v81x-pill flex">彈性</span>':'')+(s.mark==="!"?'<span class="v81x-pill pend">待確認</span>':'');
    const open=v81xOpen.has(s.key), hasD=v81xHasDetail(k,s.text);
    const visual=ph?'<div class="v81x-tb">'+v85Img(ph.f,"")+'</div>':'';
    const rowHas=!!((a&&(a.mq||a.en))||hasD||!s.builtin||(locked&&/BR\d|AI\d|航班/.test(s.text)));
    return '<li class="slot v81x-it'+(done?' done':'')+(isNow?' now':'')+(past?' past':'')+'" id="v81x-'+esc(s.key)+'">'
     +'<div class="time">'+esc(s.t)+v55ShiftNote(d,s)+'</div><div class="v81x-ln" aria-hidden="true"><i></i></div>'
     +'<div class="v81x-cd"><div class="v81x-top"><label class="v81x-ck"><input type="checkbox" class="check" data-slot="'+esc(s.key)+'"'+(done?' checked':'')+' aria-label="完成：'+esc(s.text)+'"></label>'
     +(visual?'':'<span class="v81x-ic">'+v81xIcon(s.text)+'</span>')
     +'<div class="v81x-bd"><div class="v81x-nm">'+(s.mark==="*"?'<span class="star" aria-label="必去">★</span> ':'')+esc(sp.name)+pills+'</div>'
     +(sp.note?'<div class="v81x-nt">'+esc(sp.note)+'</div>':'')+(a&&a.intro?'<div class="v81x-in">'+esc(a.intro)+'</div>':'')
     +(tp&&tp.quick&&tp.quick[0]?'<div class="v81x-warn">參拜須知：'+esc(tp.quick[0])+'</div>':'')+'</div>'+visual
     +(rowHas?'':'<button type="button" class="v81x-star" data-fav-slot="'+esc(s.key)+'" aria-pressed="'+!!STATE.fav[s.key]+'" aria-label="'+(STATE.fav[s.key]?'取消收藏':'收藏')+'：'+esc(sp.name)+'">'+(STATE.fav[s.key]?'★':'☆')+'</button>')+'</div>'
     +(rowHas?'<div class="v81x-row">':'')+(a&&(a.mq||a.en)?'<a href="'+esc(navUrl(a.mq||a.en))+'" target="_blank" rel="noopener">導航</a>':'')
     +(hasD?'<button type="button" data-v81xd="'+esc(s.key)+'" aria-expanded="'+open+'" aria-controls="v81xd-'+esc(s.key)+'">'+(open?'收起介紹':'詳細介紹')+'</button>':'')
     +(locked&&/BR\d|AI\d|航班/.test(s.text)?'<button type="button" data-go="sub" data-sub="booking">航班資訊</button>':'')
     +(rowHas?'<button type="button" class="fav" data-fav-slot="'+esc(s.key)+'" aria-pressed="'+!!STATE.fav[s.key]+'">'+(STATE.fav[s.key]?'★ 已收藏':'☆ 收藏')+'</button>':'')
     +(s.builtin?'':'<button type="button" data-custom-del="'+s.ci+'" data-day-id="'+esc(d.id)+'">刪除</button>')+(rowHas?'</div>':'')
     +(hasD?'<div class="v81x-dt" id="v81xd-'+esc(s.key)+'"'+(open?'':' hidden')+'>'+(open?v81xDetail(k,s.text):'')+'</div>':'')
     +'</div></li>'; }).join("")+'</ol>'; }

/* ---- 第一層：當日照片、日期、城市、主題、前後日、現在與下一站 ---- */
function v81xHeroPhoto(d,idx){ if(typeof v85Attr!=="function") return null;
  const must=(d.slots||[]).filter(s=>s[2]==="*").map(s=>v81xPlace(d,s[1])).find(k=>k&&v85Attr(k));
  const k=must||(d.places||[]).find(k=>v85Attr(k)); if(k) return v85Attr(k).f;
  if(d.goa||(d.date>="2027-03-08"&&d.date<="2027-03-15")){ const G=V85_MAP.goa||[]; return G.length?G[idx%G.length]:null; }
  return null; }
function v81xHero(d,idx,cn){ const N=DATA.itinerary.length, prev=DATA.itinerary[idx-1], next=DATA.itinerary[idx+1]; const today=todayIndia(); const isToday=d.date===today; const tDay=DATA.itinerary.find(x=>x.date===today);
  const f=v81xHeroPhoto(d,idx); const all=d.slots.map((s,i)=>slotKey(d,i)).concat(((STATE.custom&&STATE.custom[d.id])||[]).map((c,i)=>d.id+"-c"+i)); const doneN=all.filter(k=>STATE.done[k]).length, pct=all.length?Math.round(doneN/all.length*100):0;
  const wk="日一二三四五六"[new Date(d.date+"T12:00:00").getDay()];
  let nn="";
  if(cn&&cn.today){ const nk=cn.nxt?v81xPlace(d,cn.nxt.text):null, na=nk?DATA.attractions[nk]:null;
    nn='<div class="v81x-nn" aria-label="現在與下一站"><div class="now"><span class="k">現在</span><span>'+(cn.cur?esc(p0TimeLabel(cn.cur))+'　'+esc(v81xSplit(cn.cur.text).name):'沒有進行中的行程')+'</span></div>'
     +(cn.nxt?'<div class="nx"><span class="k">下一站</span><span>'+esc(p0TimeLabel(cn.nxt))+'　'+esc(v81xSplit(cn.nxt.text).name)+'</span>'+(na?'<a class="v80-a" href="'+esc(navUrl(na.mq||na.en))+'" target="_blank" rel="noopener">導航</a>':'')+'</div>':'<div class="nx"><span class="k">下一站</span><span>今天的行程都結束了</span></div>')+'</div>'; }
  return '<section class="v81x-hero" aria-label="今日探險">'
   +'<div class="v81x-ph">'+(f?v85Img(f,"",true):V80_ART.explore)+'<div class="v81x-cap"><div class="dn">Day '+String(idx+1).padStart(2,"0")+' / '+N+'・'+esc(d.date.slice(5).replace("-","/"))+'（'+wk+'）'+(isToday?'<span class="v81x-today">今天</span>':'')+'</div><h2>'+esc(d.city)+'</h2></div></div>'
   +(f&&typeof v85Credit==="function"?'<div class="v81x-credit">照片：'+esc((V85_PH[f]||[])[0]||"")+'｜'+v85Credit(f)+'</div>':'')
   +'<div class="v81x-nav"><button class="v81x-arr" type="button" '+(prev?'data-day="'+prev.id+'"':'disabled')+' aria-label="前一天">‹</button><div class="th">'+esc(d.theme||"")+'</div><button class="v81x-arr" type="button" '+(next?'data-day="'+next.id+'"':'disabled')+' aria-label="後一天">›</button></div>'
   +'<!--v81x-chips-->'
   +'<div class="v81x-prog"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-label="今日完成進度"><i style="width:'+pct+'%"></i></div><span class="n">完成 '+doneN+' / '+all.length+'</span>'
   +'<label class="v81x-dd"><input type="checkbox" class="check" data-day-done="'+esc(d.id)+'"'+(STATE.dayDone[d.id]?' checked':'')+'> 今日完成</label>'
   +(tDay&&!isToday&&!viewDate?'<button class="ghost" type="button" data-day="'+tDay.id+'" style="min-height:40px">回到今天</button>':'')+'</div>'
   +nn
   +'<div class="v81x-acts" role="group" aria-label="今日快速功能"><button data-v80go="flow:today">今日流日能量</button><button data-v74go="today">今日學習</button><button data-v81quick="expense">記一筆</button><button data-v80go="sub:journal">今日日誌</button><button data-go="map">地圖</button></div>'
   +'</section>'; }

/* ---- 今日資訊：住宿、交通、司機導遊、票券、文件、參拜規則（原控制中心的資料全部保留） ---- */
function v81xInfo(d,ccEl){ const hotel=d.hotel?DATA.hotels.find(h=>h.id===d.hotel):null; const hs=hotel&&STATE.hotelStatus?STATE.hotelStatus[hotel.id]:null;
  const ex=v80Expenses(d.date); const phN=(typeof mediaFor==="function")?mediaFor("date",d.date).length:0;
  let h='<section class="card v81x-info v80-cc" aria-label="今日資訊"><h3>今日資訊</h3>'
   +(hotel?'<div class="v81x-li"><b>住宿</b><span>'+esc(hotel.zh)+(hotel.en&&hotel.en!==hotel.zh?'<br><span class="muted" style="font-size:13px">'+esc(hotel.en)+'</span>':'')+'<br><span class="'+(hs&&hs.confirmed?'':'pending')+'" style="font-size:13px">'+(hs&&hs.confirmed?'已確認':'待確認')+'</span>　<a class="v80-a" href="'+esc(gmapsUrl(hotel.en+" "+d.city))+'" target="_blank" rel="noopener">地圖</a></span></div>':'')
   +(d.transport?'<div class="v81x-li"><b>交通</b><span>'+esc(d.transport)+'</span></div>':'')
   +'<div class="v81x-li"><b>今日紀錄</b><span>花費 '+ex.n+' 筆・NT$'+Math.round(ex.twd).toLocaleString()+'　照片 '+phN+' 張</span></div>';
  if(ccEl){ [...ccEl.querySelectorAll(":scope > details")].forEach(x=>{ const s=(x.querySelector("summary")||{}).textContent||""; if(/^今日必去|^彈性與備用|^今日景點/.test(s.trim())) return; x.removeAttribute("open"); h+=x.outerHTML; }); }
  return h+'</section>'; }

/* ---- 延誤調整（沿用原本的預覽、固定項目與套用流程） ---- */
function v81xDelay(d){ if(typeof p0QuickPage!=="function") return ""; let inner="";
  try{ const t=document.createElement("template"); t.innerHTML=p0QuickPage(d.date); const c=[...t.content.querySelectorAll(".card")].find(x=>{ const h=x.querySelector("h3"); return h&&h.textContent.trim()==="行程延誤與調整"; }); if(!c) return ""; c.querySelector("h3").remove(); inner=c.innerHTML; }catch(e){ return ""; }
  const pend=typeof p0Pending!=="undefined"&&p0Pending&&p0Pending.dayId===d.id, applied=STATE.shifts&&STATE.shifts[d.id];
  return '<details class="card v81x-fold v81x-delay"'+(pend||applied?' open':'')+'><summary>行程延誤了？調整後面的時間'+(applied?'（已調整 '+esc(applied.minutes)+' 分）':'')+'</summary><p class="muted" style="font-size:13px;margin:4px 0 8px">先預覽、再確認。已購買的航班、火車與固定預約不會被改動；原始行程資料也不會被改寫。</p>'+inner+'</details>'; }

/* ---- 組合頁面 ---- */
(function(){ const fI=renderItinerary; renderItinerary=function(){ const h0=fI();
  return safe(()=>{ const d=DATA.itinerary.find(x=>x.id===activeDay)||DATA.itinerary[0]; const idx=DATA.itinerary.indexOf(d);
    const t=document.createElement("template"); t.innerHTML=h0; const R=t.content;
    const chips=R.querySelector(".daychips"), cc=R.querySelector(".v80-cc");
    const head=[...R.children].find(x=>x.querySelector&&x.querySelector("[data-daydone],[data-daydone]")&&/Day \d+/.test(x.textContent));
    const tl=[...R.children].find(x=>{ const h=x.querySelector&&x.querySelector(":scope > h3"); return h&&h.textContent.trim()==="時間軸"; });
    const rest=[...R.children].filter(x=>x!==chips&&x!==cc&&x!==head&&x!==tl);
    const cn=v80CurNext(d,d.date); const isToday=!!cn.today;
    let hero=v81xHero(d,idx,cn); if(chips){ chips.setAttribute("aria-label","選擇日期（行程、流日與首頁會一起切換）"); hero=hero.replace('<!--v81x-chips-->',chips.outerHTML); }
    const fold=rest.map(x=>{ if(x.tagName==="DETAILS"){ x.classList.add("v81x-fold"); x.removeAttribute("open"); return x.outerHTML; }
      const ti=((x.querySelector("h3,h2")||{}).textContent||"").trim()||"其他"; const n=x.id==="dayNote"||x.querySelector("#dayNote");
      const label=n?('個人筆記'+((STATE.notes[d.id]||"").trim()?'（已寫 '+String(STATE.notes[d.id]).trim().length+' 字）':'')):ti;
      const hh=x.querySelector(":scope > h3, :scope > h2"); if(hh&&hh.textContent.trim()===ti&&!n) hh.remove(); else if(hh&&n) hh.remove();
      return '<details class="card v81x-fold"><summary>'+esc(label)+'</summary>'+x.outerHTML+'</details>'; }).join("");
    return hero
     +'<div class="v81x-sec"><h3>'+(d.goa?'今天的節奏':'今日時間軸')+'</h3><span></span><small>印度當地時間</small></div>'
     +v81xTimeline(d,isToday,cn)
     +v81xInfo(d,cc)
     +(d.slots.some(s=>/\d{1,2}:\d{2}/.test(s[0]))?v81xDelay(d):'')
     +'<div class="v81x-sec"><h3>更多今日內容</h3><span></span></div>'+fold; },"今日探險")||h0; }; })();

/* ---- 事件 ---- */
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81xd]"); if(!b) return; ev.preventDefault();
  safe(()=>{ const key=b.dataset.v81xd, box=document.getElementById("v81xd-"+key); if(!box) return; const open=box.hasAttribute("hidden");
    if(open){ if(!box.innerHTML.trim()){ const d=DATA.itinerary.find(x=>x.id===activeDay)||DATA.itinerary[0]; const li=b.closest("li"); const inp=li&&li.querySelector("[data-slot]"); const text=inp?String(inp.getAttribute("aria-label")||"").replace(/^完成：/,""):""; box.innerHTML=v81xDetail(v81xPlace(d,text),text); }
      box.removeAttribute("hidden"); v81xOpen.add(key); } else { box.setAttribute("hidden",""); v81xOpen.delete(key); }
    b.setAttribute("aria-expanded",String(open)); b.textContent=open?"收起介紹":"詳細介紹"; },"詳細介紹"); });
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v81xsite]"); if(!b) return; ev.preventDefault(); safe(()=>{ siteSel=b.dataset.v81xsite; flowTab="sites"; setTab("sub",{sub:"flow"}); },"神聖場域"); });
/* 在探險頁換日期時，首頁、流日、記帳也一起換到同一天 */
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("#v-itin [data-day]"); if(!b) return; const d=DATA.itinerary.find(x=>x.id===b.dataset.day); if(d){ v80SetDate(d.date); if(d.date===todayIndia()) viewDate=null; v81xOpen.clear(); setTimeout(v81xAfter,0); } },true);
/* 延誤調整永遠作用在探險頁正在看的那一天 */
document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("#v-itin [data-p0-delay],#v-itin [data-p0-clear]"); if(!b) return; const d=DATA.itinerary.find(x=>x.id===activeDay); if(d&&(viewDate||todayIndia())!==d.date) v80SetDate(d.date); },true);
/* 「今日完成」打卡（原本的勾選框屬性名稱大小寫不符，勾了不會存；這裡修正並保存） */
document.addEventListener("change",function(ev){ const t=ev.target; if(!t||!t.dataset||t.dataset.dayDone===undefined||!t.matches("[data-day-done]")) return; ev.stopImmediatePropagation(); STATE.dayDone[t.dataset.dayDone]=t.checked; if(saveState(t.checked?"今日已打卡":"")!==false) rerenderCurrent(); },true);
function v81xAfter(){ const c=document.querySelector("#v-itin .daychips"), on=c&&c.querySelector(".on"); if(c&&on) c.scrollLeft=Math.max(0,on.offsetLeft-c.clientWidth/2+on.offsetWidth/2); }
(function(){ const fS=setTab; setTab=function(t,o){ const r=fS(t,o); if(t==="itin") setTimeout(v81xAfter,0); return r; }; })();
