/* ===== V8.3 第一批｜首頁
   1. 雜誌封面保留，但把品牌、倒數與系統資訊合併成一張矮卡片。
   2. 資料安全改成一行狀態列；有提醒時才展開說明（嚴重或可救回資料的提醒一律直接展開）。
   3. 四大入口（2×2）緊接在封面之後，下面是八個隨身工具。
   4. 依出發前、旅行中、果阿假期、旅行結束後，自動切換「現在的重點」。
   5. 每分鐘的更新只改有時間性的小區塊，不再整頁重畫（不會打斷正在看的內容）。 */
document.head.insertAdjacentHTML("beforeend",'<style id="u83Home">'
 +'.u83-cover{text-align:left;margin:0 0 12px;border-radius:var(--ds-r-l)}'
 +'.u83-top{display:flex;align-items:flex-start;gap:10px;padding:10px 12px 6px 14px}.u83-top .bt{flex:1;min-width:0}'
 +'.u83-b1{font-family:"Noto Serif TC","Songti TC",serif;font-weight:900;font-size:clamp(21px,6.2vw,28px);line-height:1.15;color:#165B45;margin:0;letter-spacing:.02em}'
 +'.u83-b2{font-family:"Noto Serif TC","Songti TC",serif;font-weight:900;font-size:clamp(14px,4vw,18px);line-height:1.3;color:#9A3C06;margin:2px 0 0}'
 +'.u83-b3{font-size:12px;line-height:1.5;color:#5E5347;margin:2px 0 0;letter-spacing:.04em}.u83-ph{display:inline-block}'
 +'.u83-en{font-family:Georgia,"Times New Roman",serif;font-size:10px;letter-spacing:.12em;white-space:nowrap;color:#165B45;margin:0 0 2px}.u83-b4{font-size:12px;line-height:1.5;color:#5E5347;margin:-4px 14px 8px}body.dark .u83-en{color:#9FD8BC}body.dark .u83-b4{color:#E2D8C6}'
 +'.u83-mode{flex:none;width:auto;max-width:50%;min-height:44px;padding:4px 6px;border-radius:22px;background:#FFF8EF;border:1px solid #EAD3AE;color:#6B5F52}'
 +'.u83-cover .v80-slide svg{aspect-ratio:600/220}.u83-cover .v85-ps img{aspect-ratio:600/220}'
 +'.u83-cover .v80-dots{padding:0;gap:0;flex-wrap:wrap}@media(max-width:419px){.u83-en{display:none}}@media(max-width:359px){.u83-b2{font-size:14px}}@media(min-width:600px){.u83-cover .v80-slide svg,.u83-cover .v85-ps img{aspect-ratio:600/180}}'
 +'.u83-stat{display:flex;align-items:center;gap:12px;padding:6px 14px 12px}.u83-num{flex:none;display:flex;align-items:baseline;gap:4px}'
 +'.u83-num b{font-family:"Noto Serif TC",serif;font-size:40px;line-height:1;color:#165B45}.u83-num span{font-size:15px;color:#262626}'
 +'.u83-st{flex:1;min-width:0}.u83-st h3{margin:0;font-size:15px;font-family:inherit;font-weight:700;color:#6B5F52}.u83-st p{margin:2px 0 0;font-size:14px;line-height:1.5;color:#262626}'
 +'.u83-date{width:auto;max-width:100%;min-height:44px;margin:0 14px 12px;padding:4px 10px;border-radius:12px}'
 +'.u83-cover.goa{background:linear-gradient(180deg,#E3F1F2 0%,#FFF8EF 70%);border-color:#BFDCDD}.u83-cover.goa .u83-num b{color:#1F6F78}'
 +'body.dark .u83-b1{color:#9FD8BC}body.dark .u83-b2{color:#F0B37A}body.dark .u83-b3,body.dark .u83-st h3{color:#E2D8C6}body.dark .u83-st p,body.dark .u83-num span{color:var(--text)}body.dark .u83-num b{color:var(--amber)}'
 +'body.dark .u83-mode{background:#22352f;border-color:var(--line);color:var(--text)}body.dark .u83-cover.goa{background:linear-gradient(180deg,#1E3236 0%,var(--card) 70%)}'
 /* 資料安全狀態列 */
 +'.u83-safe{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;padding:6px 8px 6px 12px;margin:0 0 14px;border-radius:var(--ds-r-m);background:var(--ds-surface);border:1px solid var(--ds-line);font-size:14px}'
 +'.u83-safe .lb{flex:1 1 150px;min-width:0;color:var(--ds-ink2);font-size:13px;line-height:1.4}.u83-safe .lb b{color:var(--ds-ink);font-size:14px}.u83-safe>button{min-height:40px;padding:6px 14px;border-radius:12px;font-size:14px}'
 +'.u83-safe details{flex:1 1 100%;font-size:14px}.u83-safe summary{display:flex;align-items:flex-start;gap:8px;cursor:pointer;padding:6px 0;line-height:1.5;list-style:none}.u83-safe summary::-webkit-details-marker{display:none}'
 +'.u83-safe summary .n{flex:none;min-width:22px;height:22px;border-radius:11px;background:var(--ds-warn);color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-top:1px}'
 +'.u83-safe.bad summary .n{background:var(--ds-bad)}.u83-safe summary .t{flex:1;min-width:0}.u83-safe summary .t span{display:block}.u83-safe summary .m{flex:none;color:var(--ds-accent);font-size:13px;white-space:nowrap}'
 +'.u83-safe details[open] summary .m::after{content:"收起"}.u83-safe details:not([open]) summary .m::after{content:"展開"}'
 +'.u83-safe.warn{border-color:rgba(178,106,0,.45);background:#FFF6E8}.u83-safe.bad{border-color:var(--ds-bad);background:#FDECEA}'
 +'body.dark .u83-safe.warn{background:#2E2A1E}body.dark .u83-safe.bad{background:#3A1F1D}'
 /* 四大入口：插畫改成 16:9，四張卡在手機第一屏就看得到 */
 +'.u83-m4 .v81h-card .art svg{aspect-ratio:16/9}.u83-m4{margin-bottom:16px}'
 +'.u83-focus{margin:0 0 16px}.u83-focus .note{font-size:13px;color:var(--ds-ink2);margin:0 2px 8px;line-height:1.6}'
 +'.u83-goaban svg{display:block;width:100%;height:auto;border-radius:var(--ds-r-l) var(--ds-r-l) 0 0;border:1px solid var(--ds-line);border-bottom:0}.u83-goaban+.ds-list{border-top-left-radius:0;border-top-right-radius:0}body.dark .u83-goaban svg{opacity:.85}'
 +'.u83-goa .ds-row .ic{background:#E3F1F2;color:#1F6F78}body.dark .u83-goa .ds-row .ic{background:#1E3236;color:#9FD8D0}'
 +'</style>');

/* ---- 旅程階段：出發前、旅行中、果阿假期、旅行結束後 ---- */
const U83_GOA0="2027-03-08";
function u83Phase(date){ const m=v80Mode(); if(m==="goa") return "goa"; if(m==="before"||m==="after") return m; return v81IsGoa(date)?"goa":"during"; }
function u83Date(){ const d=v80SelDate(); return (v80Mode()==="goa"&&!v81IsGoa(d))?U83_GOA0:d; }
const U83_PH={before:"出發前",during:"旅行中",goa:"果阿假期",after:"旅行結束後"};
function u83ModeSel(){ const m=STATE.homeModeV80||"auto"; const ad=v80AutoMode(); const auto=ad==="during"&&v81IsGoa(v80SelDate())?"goa":ad;
  return '<select class="u83-mode" id="v81Mode" aria-label="首頁顯示模式">'+[["auto","自動："+U83_PH[auto]],["before","出發前"],["during","旅行中"],["goa","果阿假期"],["after","旅行結束後"]].map(([k,l])=>'<option value="'+k+'"'+(m===k?' selected':'')+'>'+l+'</option>').join("")+'</select>'; }
function u83DateSel(date){ return '<select class="u83-date" id="v80Date" aria-label="選擇日期（行程、流日與首頁會一起切換）">'+FLOW_DAYS.map((x,i)=>'<option value="'+x.date+'"'+(x.date===date?' selected':'')+'>'+x.date.slice(5).replace("-","/")+'・第 '+(i+1)+' 天'+(x.date>=U83_GOA0&&x.date<="2027-03-16"?'・果阿':'')+'</option>').join("")+'</select>'; }

/* ---- 封面：品牌＋照片輪播＋這個階段最重要的一個數字 ---- */
function u83Stat(ph,date){ const o=v80DayOf(date), d=o.d, fd=o.fd;
  const box=(num,unit,h,p)=>'<div class="u83-num"><b>'+num+'</b><span>'+unit+'</span></div><div class="u83-st"><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div>';
  if(ph==="before"){ const days=Math.max(0,pDays(todayIndia(),"2027-02-23")); return box(days,"天","出發倒數",'2/23（二）11:00　@@TOKEN:t3@@　桃園 T2'); }
  if(ph==="after"){ const days=Math.max(0,pDays("2027-03-17",todayIndia())); const dd=Object.values(STATE.dayDone||{}).filter(Boolean).length; return box(dd,"/ 22 天","旅程回顧・打卡",'回到台灣 '+(days>0?days+' 天':'今天')+'（@@TOKEN:t4@@ 3/17 04:20 桃園 T2）'); }
  const md=esc(date.slice(5).replace("-","/"));
  if(ph==="goa") return box(o.i+1,"/ 22 天","果阿靈魂假期・"+md,'住在度假村休息，不安排觀光與交通。');
  return box(o.i+1,"/ 22 天",md+"　"+esc(d?d.city:(fd&&fd.city)||""),d&&d.theme?esc(String(d.theme).split("｜")[0]):""); }
function u83Cover(ph,date){ let car=""; try{ const h=v80Hero(); const i=h.indexOf('<div class="v80-car"'); const j=h.lastIndexOf('</section>'); if(i>-1&&j>i) car=h.slice(i,j); }catch(e){}
  car=car.split('<svg viewBox="0 0 600 260"').join('<svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice"');
  return '<section class="v80-hero u83-cover'+(ph==="goa"?' goa':'')+'" aria-label="封面"><div class="u83-top"><div class="bt"><p class="u83-en">THE GREAT INDIAN ADVENTURE</p><p class="u83-b1">均大♾️姿大</p><p class="u83-b2">INDIA 2027 瘋狂探險之旅</p><p class="u83-b3"><span class="u83-ph">在世界的盡頭，</span><span class="u83-ph">探索生命的無限可能</span></p></div>'+u83ModeSel()+'</div><p class="u83-b4">2/23–3/16・22天21晚・3/17 清晨抵達台灣</p>'
   +car+'<div class="u83-stat" data-u83tick="stat" aria-live="off">'+u83Stat(ph,date)+'</div>'+((ph==="during"||ph==="goa")?u83DateSel(date):'')+'</section>'; }

/* ---- 資料安全：一行狀態列 ---- */
function u83Plain(h){ const t=String(h||"").replace(/<div class="row">[\s\S]*$/,"").replace(/<br>/g," ").replace(/<[^>]+>/g,"").trim(); const i=t.search(/[。！？]/); return i>-1&&i<70?t.slice(0,i+1):(t.length>70?t.slice(0,68)+"…":t); }
function u83Safe(where){ where=where||"home"; const W=v80Warnings(); const st=v80StatusLine();
  const sd=x=>String(x||"").replace(/^\d{4}-(\d\d)-(\d\d)/,(m,a,b)=>(+a)+"/"+(+b)); const lb=STATE.lastBackupAt?sd(v80DT(STATE.lastBackupAt)):"尚未備份";
  const n=(STATE.expenses||[]).length, nu=v80UserExp().length;
  const lastOk=v80Save.okAt?v80DT(v80Save.okAt):((v80Load.prevMeta&&v80Load.prevMeta.at)?v80DT(v80Load.prevMeta.at)+"（上次開啟時）":"這次開啟後尚未儲存");
  const kv='<div class="v80-kv"><span>花費紀錄</span><b>'+n+' 筆'+(n!==nu?'（含 '+(n-nu)+' 筆預設機票，待確認）':'')+'・已付合計 NT$ '+v80ExpSum().toLocaleString("en-US")+'</b><span>最後成功儲存</span><b>'+esc(lastOk)+'</b><span>最後備份</span><b>'+esc(lb)+(STATE.lastBackupAt&&v80ChangedSinceBackup()?'，之後有新變更':'')+'</b><span>雲端保存</span><b>'+esc(v80CloudLong())+'</b></div>';
  const bad=W.some(w=>w.lvl==="bad"), urgent=bad||W.some(w=>/data-v80p0="(cloudrestore|cloudmerge|rescueraw)"/.test(w.html));
  const cls=bad?" bad":(W.some(w=>w.lvl==="warn")?" warn":"");
  let more;
  if(W.length) more='<details'+(urgent?' open':'')+'><summary><span class="n" aria-hidden="true">'+W.length+'</span><span class="t"><b>'+W.length+' 則資料提醒</b>'+W.slice(0,3).map(w=>'<span>'+esc(u83Plain(w.html))+'</span>').join("")+'</span><span class="m" aria-hidden="true"></span></summary>'
     +W.map(w=>'<div class="v80-warn '+w.lvl+'">'+w.html+'</div>').join("")+kv
     +'<div class="row"><label class="v80-a v80-file" tabindex="0">匯入舊版資料<input type="file" class="v80-hide" accept="'+V80_ACCEPT+'" data-v80p0file="1" aria-label="選擇要匯入的備份檔（JSON 或 ZIP）"></label><button class="ghost" data-go="sub" data-sub="datasafety">資料安全中心</button></div></details>';
  else more='<details><summary><span class="t">資料細節</span><span class="m" aria-hidden="true"></span></summary>'+kv+'<div class="row"><button class="ghost" data-go="sub" data-sub="datasafety">資料安全中心</button></div></details>';
  return '<div class="u83-safe'+cls+'" id="v80Safe_'+where+'" data-v80safe="'+where+'">'+(st.cls==="bad"?'<span class="v80-pill bad" role="alert">'+esc(st.text)+'</span>':'')+'<span class="lb"><b>資料安全</b>　最後備份 '+esc(lb)+(STATE.lastBackupAt&&v80ChangedSinceBackup()?'・之後有新變更':'')+'</span><button class="primary" data-v80p0="backup">備份</button>'+more
   +(v80BusyText?'<p class="muted" style="font-size:13px;flex-basis:100%;margin:0" data-v80busy="1">'+esc(v80BusyText)+'</p>':'')+'</div>'; }
(function(){ const fS=v80SafeCard; v80SafeCard=function(where){ return where==="home"?u83Safe():fS(where); }; })();
v81SafeHome=function(){ return u83Safe(); };

/* ---- 四大入口：依階段調整卡片上的狀態文字 ---- */
function u83Main4(ph,date){ let h=v81Main4(date).replace('class="v81h-m4"','class="v81h-m4 u83-m4"').split('<svg class="v80-art"').join('<svg class="v80-art" preserveAspectRatio="xMidYMid slice"');
  const md=esc(date.slice(5).replace("-","/"));
  const swap=(t,st,act)=>{ const i=h.indexOf('<h3>'+t+'</h3>'); if(i<0) return; const a=h.indexOf('<span class="st"><span>',i); const b=h.indexOf('</span><i aria-hidden="true">',a); const c=h.indexOf(' ›</i>',b); if(a<0||b<0||c<0) return;
    h=h.slice(0,a)+'<span class="st"><span>'+st+'</span><i aria-hidden="true">'+act+h.slice(c); const L=h.lastIndexOf('aria-label="'+t+'：',a); if(L>-1){ const e=h.indexOf('"',L+12+t.length); h=h.slice(0,L)+'aria-label="'+t+'：'+st.replace(/<[^>]+>/g,"")+h.slice(e); } };
  if(ph==="goa") swap("今日探險",md+" 果阿・自由日","看看");
  if(ph==="after") swap("今日探險","22 天行程回顧","回顧");
  if(ph==="before") swap("今日探險","2/23 從桃園出發","預覽");
  return h; }

/* ---- 現在的重點：每個階段只放最需要的三到五件事 ---- */
function u83Due(t){ const due=pDue(t); if(!due) return '<span class="due">未定期限</span>'; const n=pDays(pToday(),due);
  if(n<0) return '<span class="due late">逾期 '+(-n)+' 天</span>'; if(n===0) return '<span class="due late">今天</span>'; if(n<=14) return '<span class="due soon">'+n+' 天後</span>'; return '<span class="due">'+v81Md(due)+'</span>'; }
function u83Top(n){ const s=pStats(); return pSortTasks((s.openList||[]).filter(t=>t&&v81InMain(t)),"due").slice(0,n||3); }
function u83Row(ic,title,sub,attrs,right){ return '<button class="ds-row" '+attrs+'><span class="ic" aria-hidden="true">'+ic+'</span><span class="tx">'+title+(sub?'<small>'+sub+'</small>':'')+'</span>'+(right||'<span class="ar" aria-hidden="true">›</span>')+'</button>'; }
function u83FocusBody(ph,date){
  if(ph==="before"){ const L=u83Top(3); const s=pStats();
    if(!L.length) return {h:"出發前重點",more:'data-go="sub" data-sub="pcenter"',note:"",rows:u83Row("✓","行前待辦都完成了","可以到行前準備中心再看一次文件與行李",'data-go="sub" data-sub="pcenter"')};
    return {h:"出發前最重要的 "+L.length+" 件事",more:'data-go="sub" data-sub="pcenter"',note:"依期限排序；還有 "+Math.max(0,(s.openList||[]).filter(v81InMain).length-L.length)+" 件在行前準備中心。",
      rows:L.map(t=>u83Row(esc((P_OWN[t.owner]||"共同").slice(0,1)),esc(v81Short(t)),esc((t.cat||"")+"・"+(P_OWN[t.owner]||"共同")),'data-pcenter-tab="tasks" aria-label="'+esc(v81Short(t))+'"',u83Due(t))).join("")}; }
  if(ph==="goa") return {h:"果阿假期",cls:" u83-goa",note:"沒有固定行程，也沒有學習任務；想做哪一件都可以，也可以什麼都不做。",
      rows:u83Row("書","自由閱讀","兩本靈魂使用說明書與共同的一本",'data-v80go="astro:bp_jun"')+u83Row("談","雙人對話","今天的生命提問",'data-v80go="flow:syn"')+u83Row("香","芳香智慧","神聖植物與香氣的故事",'data-v74go="academy:ac11"')
       +u83Row("照","照片整理","把這趟旅程的照片放進相簿",'data-go="sub" data-sub="album"')+u83Row("謝","感謝與生命日誌","寫下今天值得感謝的事",'data-go="sub" data-sub="journal"')};
  if(ph==="after") return {h:"旅程結束後",note:"",
      rows:u83Row("相","旅行相簿","",'data-go="sub" data-sub="album"')+u83Row("學","學習成果","讀過的神祇、故事與課程",'data-go="sub" data-sub="learn"')+u83Row("記","雙人紀錄","兩個人的日誌",'data-go="sub" data-sub="journal"')
       +u83Row("帳","實際花費","",'data-v80go="sub:expenses"')+u83Row("冊","旅行生命紀念冊","",'data-go="sub" data-sub="memorial"')};
  const o=v80DayOf(date), d=o.d; const cn=v80CurNext(d,date); let rows="";
  if(cn.today){ if(cn.cur) rows+=u83Row("現",esc(cn.cur.text),"現在　"+esc(p0TimeLabel(cn.cur)),'data-v80go="itin"');
    rows+=cn.nxt?u83Row("下",esc(cn.nxt.text),"下一站　"+esc(p0TimeLabel(cn.nxt)),'data-v80go="itin"'):u83Row("✓","今天的行程都結束了","好好休息",'data-v80go="itin"'); }
  else if(d&&d.slots&&d.slots.length) rows+=u83Row("首",esc(d.slots[0][1]),"第一個活動　"+esc(d.slots[0][0]),'data-v80go="itin"');
  if(d&&(d.places||[]).length) rows+=u83Row("學","今天會遇到的神祇與故事","出發前花三分鐘看一下",'data-v74go="today"');
  rows+=u83Row("記","今日日誌與感謝","",'data-go="sub" data-sub="journal"');
  return {h:"今天",more:'data-v80go="itin"',note:"",rows}; }
function u83Focus(ph,date){ const F=u83FocusBody(ph,date);
  return '<section class="u83-focus'+(F.cls||"")+'" aria-label="現在的重點"><div class="ds-sec"><h2>'+F.h+'</h2><span></span>'+(F.more?'<button class="link" '+F.more+'>全部 ›</button>':'')+'</div>'
   +(F.note?'<p class="note">'+F.note+'</p>':'')+(ph==="goa"&&typeof V82_GOA_BANNER==="string"?'<div class="u83-goaban">'+V82_GOA_BANNER+'</div>':'')+'<div class="ds-list" data-u83tick="focus">'+F.rows+'</div></section>'; }

/* ---- 首頁組合 ---- */
let u83HomeKey="";
/* 封面先顯示跟這個階段有關的照片：果阿期間是海，瓦拉納西是恆河，菩提伽耶是摩訶菩提寺 */
function u83SlideFor(ph,date){ let S=[]; try{ S=v85Slides(); }catch(e){ return 0; } const f=k=>{ const i=S.findIndex(s=>String(s.cap).indexOf(k)>-1); return i<0?0:i; };
  if(ph==="goa") return f("果阿"); if(ph!=="during") return 0; if(date>="2027-03-01"&&date<="2027-03-03") return f("瓦拉納西"); if(date>="2027-03-04"&&date<="2027-03-07") return f("菩提伽耶"); return 0; }
function u83Key(){ const date=u83Date(); return [STATE.homeModeV80||"auto",v80Mode(),date,u83Phase(date),todayIndia(),viewDate||""].join("|"); }
v80Home=function(legacy){ if(v81WantLegacy) return legacy;
  const date=u83Date(), ph=u83Phase(date); const k=u83Key(); if(k!==u83HomeKey) v80Slide=u83SlideFor(ph,date); u83HomeKey=k;
  return safe(()=>u83Cover(ph,date),"封面")+safe(()=>u83Safe(),"資料安全")+safe(()=>u83Main4(ph,date),"四大入口")
   +v81Tools().replace('<div class="v81h-sec"><h2>隨身工具</h2><span></span></div>','<div class="ds-sec"><h2>隨身工具</h2><span></span></div>')
   +safe(()=>u83Focus(ph,date),"現在的重點")
   +'<p class="v81h-foot"><button class="ghost" data-go="sub" data-sub="overview">原首頁的完整旅程總覽</button></p>'
   +'<p class="v81h-foot">插畫皆為原創；照片來自 Wikimedia Commons 自由授權，攝影者與授權寫在每張照片下方，完整清單見「更多 → 圖片來源與授權」。</p>'; };

/* ---- 每分鐘更新：只換有時間性的小區塊；日期或階段改變時才整頁重畫，而且不在使用者操作中途重畫 ---- */
function u83Busy(){ const v=document.getElementById("v-home"); if(!v) return true; const a=document.activeElement;
  if(a&&v.contains(a)&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)) return true;
  return [...v.querySelectorAll("details[open]")].some(d=>!d.closest(".u83-safe")); }
function homeTick(){ if(currentTab!=="home"||viewDate) return "skip";
  if(u83Key()!==u83HomeKey){ if(u83Busy()) return "wait"; render("home"); return "render"; }
  const date=u83Date(), ph=u83Phase(date); let n=0;
  document.querySelectorAll("#v-home [data-u83tick]").forEach(el=>{ const k=el.dataset.u83tick; const a=document.activeElement; if(a&&el.contains(a)) return;
    const h=k==="stat"?u83Stat(ph,date):k==="focus"?u83FocusBody(ph,date).rows:null; if(h!=null&&el.innerHTML!==h){ el.innerHTML=h; n++; } });
  return "patch:"+n; }

/* ---- 「更多」：首頁拿掉的入口在這裡都找得到 ---- */
(function(){ const fM=renderMore; renderMore=function(){ const h=fM(); if(h.indexOf('data-v80go="astro:bp_jun"')>-1) return h;
  const row='<button class="more-row" data-v80go="astro:bp_jun"><span>靈魂使用說明書</span><span class="more-arrow" aria-hidden="true">›</span></button><button class="more-row" data-go="sub" data-sub="learn"><span>文明智慧圖書館</span><span class="more-arrow" aria-hidden="true">›</span></button>';
  const k='<button class="more-row" data-sub="notes">'; return h.indexOf(k)>-1?h.replace(k,row+k):h; }; })();
