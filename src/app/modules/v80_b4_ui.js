/* ===== V8.0 第四批：介面 ===== */
LIST_KEYS.push("phraseMine");
document.head.insertAdjacentHTML("beforeend",'<style id="v80b4css">'
+'.v80-ph{border-top:1px solid var(--line);padding:10px 0}.v80-ph:first-child{border-top:0}'
+'.v80-ph .zh{font-size:13px;color:var(--muted)}.v80-ph .en{font-size:17px;font-weight:700;margin:2px 0}.v80-ph .hi{font-size:20px;line-height:1.5;font-family:"Noto Sans Devanagari","Kohinoor Devanagari",sans-serif}.v80-ph .ro{font-size:13px;color:var(--muted);font-style:italic}'
+'.v80-ph .row button{min-height:36px;padding:4px 10px;font-size:13px}'
+'.v80-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.v80-chips button{min-height:34px;padding:4px 10px;font-size:13px;border-radius:999px}.v80-chips button.on{background:var(--forest);color:var(--cream);border-color:var(--forest)}'
+'#v80Big{position:fixed;inset:0;z-index:120;background:#FFF8EF;color:#1d1d1d;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:24px;text-align:center;overflow:auto}'
+'#v80Big .b-en{font-size:clamp(26px,8vw,56px);font-weight:800;line-height:1.25}#v80Big .b-hi{font-size:clamp(28px,9vw,60px);line-height:1.35;margin-top:18px;font-family:"Noto Sans Devanagari","Kohinoor Devanagari",sans-serif}#v80Big .b-zh{font-size:clamp(16px,4.5vw,26px);margin-top:16px;color:#555}#v80Big .b-ro{font-size:clamp(14px,4vw,22px);margin-top:8px;color:#666;font-style:italic}'
+'.v80-tc dl{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;margin:8px 0;font-size:14px;line-height:1.6}.v80-tc dt{color:var(--muted);white-space:nowrap}.v80-tc dd{margin:0}.v80-tc sup a{font-size:11px;text-decoration:none}'
+'.v80-chk-ok{color:#2e7d32}.v80-chk-warn{color:#b26a00;font-weight:700}.v80-chk-bad{color:#b3261e;font-weight:700}.v80-chk-unk{color:var(--muted)}'
+'.v80-q30{background:rgba(231,171,69,.15);border-radius:12px;padding:8px 12px;margin:8px 0}.v80-q30 li{margin:2px 0}'
+'#v80SosFab{position:fixed;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:40;background:#b3261e!important;color:#fff!important;border:0!important;border-radius:999px;min-width:52px;min-height:44px;font-weight:800;letter-spacing:.04em;box-shadow:0 4px 12px rgba(0,0,0,.25)}#v80SosFab.hide{display:none}'
+'@media print{#v80SosFab{display:none!important}}'
+'.v80-mc{background:#fff;color:#111;border:2px solid #b3261e;border-radius:14px;padding:12px;margin:8px 0}.v80-mc h4{margin:0 0 6px;color:#b3261e}'
+'.v80-wx-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.v80-wx-grid input{min-width:0}'
+'.v80-net{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;border:1px solid var(--line)}.v80-net.on{background:rgba(46,125,50,.12)}.v80-net.off{background:#b3261e;color:#fff}'
+'</style>');
/* ---------- 小工具 ---------- */
const V80_DOW=["週日","週一","週二","週三","週四","週五","週六"];
function v80Dow(date){ const p=String(date).split("-").map(Number); return new Date(Date.UTC(p[0],p[1]-1,p[2])).getUTCDay(); }
function v80T2M(s){ const m=/^(\d{1,2}):(\d{2})$/.exec(String(s).trim()); return m?(+m[1])*60+(+m[2]):null; }
function v80M2T(n){ n=Math.round(n); n=((n%1440)+1440)%1440; return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0"); }
function v80SlotRange(t){ const m=/^(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/.exec(String(t||"")); return m?[(+m[1])*60+(+m[2]),(+m[3])*60+(+m[4])]:null; }
function v80Src(keys,map){ return (keys||[]).map(k=>{ if(!V80_SRC[k]) return ""; if(map){ if(!map.includes(k)) map.push(k); return '<sup><a href="#v80s-'+k+'">['+(map.indexOf(k)+1)+']</a></sup>'; } return ""; }).join(""); }
/* 日出日落（天文計算，誤差約 ±2 分鐘；印度標準時間 UTC+5:30） */
function v80Sun(date,lat,lon){ const p=String(date).split("-").map(Number); const rad=Math.PI/180; const N=Math.round((Date.UTC(p[0],p[1]-1,p[2])-Date.UTC(p[0],0,0))/864e5);
  const calc=rise=>{ const lh=lon/15, t=N+((rise?6:18)-lh)/24, M=0.9856*t-3.289; let L=M+1.916*Math.sin(M*rad)+0.020*Math.sin(2*M*rad)+282.634; L=((L%360)+360)%360;
    let RA=Math.atan(0.91764*Math.tan(L*rad))/rad; RA=((RA%360)+360)%360; RA=(RA+(Math.floor(L/90)*90-Math.floor(RA/90)*90))/15;
    const sd=0.39782*Math.sin(L*rad), cd=Math.cos(Math.asin(sd)); const ch=(Math.cos(90.833*rad)-sd*Math.sin(lat*rad))/(cd*Math.cos(lat*rad)); if(ch>1||ch<-1) return null;
    const H=(rise?360-Math.acos(ch)/rad:Math.acos(ch)/rad)/15; const T=H+RA-0.06571*t-6.622; const UT=((T-lh)%24+24)%24; return ((UT+5.5)%24)*60; };
  return {rise:calc(true),set:calc(false)}; }
function v80SunCity(date,city){ const ll=V80_CITY_LL[city]; return ll?v80Sun(date,ll[0],ll[1]):null; }
/* ---------- 神廟：依行程日期自動檢查休館與午休 ---------- */
function v80TempleOpen(t,date){ if(t.open==="taj"){ const s=v80SunCity(date,"Agra"); return s&&s.rise!=null?[[s.rise-30,s.set-30]]:null; } if(!t.open) return null; return t.open.map(w=>[v80T2M(w[0]),v80T2M(w[1])]); }
function v80Gaps(W){ const s=W.slice().sort((a,b)=>a[0]-b[0]); const g=[]; let c=0; s.forEach(w=>{ if(w[0]>c) g.push([c,w[0]]); c=Math.max(c,w[1]); }); if(c<1440) g.push([c,1440]); return g; }
function v80TempleChecks(t){ const out=[];
  DATA.itinerary.forEach(d=>(d.slots||[]).forEach(s=>{ if(!t.match.test(String(s[1]||""))) return; const r=v80SlotRange(s[0]), dow=v80Dow(d.date), W=v80TempleOpen(t,d.date); let level="ok", msg="";
    if(t.dow&&t.dow.indexOf(dow)>-1){ level="bad"; msg=V80_DOW[dow]+"休館"; }
    else if(t.chk==="allday"){ msg="全天進行，沒有休息時段"; }
    else if(t.chk==="sunset"){ const sn=v80SunCity(d.date,t.sunCity); msg="在日落後開始；當天日落約 "+(sn&&sn.set!=null?v80M2T(sn.set):"—")+"（天文計算值）"+(r&&sn&&sn.set!=null&&r[0]>sn.set-30?"，建議提早到":""); }
    else if(W&&W.length===1&&W[0][0]<=0&&W[0][1]>=1440){ msg="24 小時開放"; }
    else if(!r){ level="unk"; msg="行程沒有明確時間，無法自動檢查"; }
    else if(!W){ level="unk"; msg="開放時間待核實，無法自動檢查"; }
    else if(W.some(w=>r[0]>=w[0]&&r[1]<=w[1])){ msg=V80_DOW[dow]+"，行程時間在開放時段內"; }
    else { const g=v80Gaps(W).filter(x=>x[0]<r[1]&&x[1]>r[0]); level="warn"; msg="行程 "+s[0]+" 會遇到"+(g.length?"休息時段 "+g.map(x=>v80M2T(x[0])+"–"+(x[1]>=1440?"24:00":v80M2T(x[1]))).join("、"):"非開放時間")+"；建議現場確認或調整時間（不會自動改行程）"; }
    out.push({day:d.id,date:d.date,time:s[0],title:s[1],level:level,msg:msg}); }));
  return out; }
function v80TempleCard(t,open){ const map=[]; const ch=v80TempleChecks(t);
  const rows=V80_TF.map(([k,l])=>{ const v=t.f[k]; if(!v) return ""; return '<dt>'+esc(l)+'</dt><dd>'+esc(v[0])+v80Src(v[1],map)+'</dd>'; }).join("");
  return '<details class="card v80-tc" id="v80tc-'+t.id+'"'+(open?' open':'')+'><summary><strong>'+esc(t.zh)+'</strong><br><span class="muted" style="font-size:13px">'+esc(t.city)+'・'+esc(t.rel)+'</span>'+ch.map(c=>' <span class="v80-chk-'+c.level+'" style="font-size:12px">'+(c.level==="ok"?"✓":c.level==="unk"?"？":"⚠")+' '+esc(c.date.slice(5).replace("-","/"))+'</span>').join("")+'</summary>'
   +'<div class="v80-q30"><strong>參拜前 30 秒</strong><ul style="margin:4px 0;padding-left:18px">'+t.quick.map(q=>'<li>'+esc(q)+'</li>').join("")+'</ul></div>'
   +(ch.length?'<p style="font-size:14px;margin:6px 0"><strong>依行程自動檢查</strong></p><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.7">'+ch.map(c=>'<li class="v80-chk-'+c.level+'">'+esc(c.date.slice(5).replace("-","/"))+'（'+esc(V80_DOW[v80Dow(c.date)])+'）'+esc(c.msg)+'</li>').join("")+'</ul>':'')
   +'<p style="font-size:14px;margin:8px 0 0"><strong>供奉</strong>：'+esc(t.deity)+'</p><dl>'+rows+'</dl>'
   +'<p class="muted" style="font-size:12px;line-height:1.7">資料確認日：'+V80_CHECKED+'。沒有標號的項目是一般參拜禮儀或尚待現場核實，不代表官方規定。寺方規定可能隨時調整，請以現場公告為準。</p>'
   +(map.length?'<ol style="font-size:12px;line-height:1.7;padding-left:18px">'+map.map(k=>'<li id="v80s-'+k+'"><a href="'+esc(V80_SRC[k][1])+'" target="_blank" rel="noopener">'+esc(V80_SRC[k][0])+'</a></li>').join("")+'</ol>':'')
   +'<div class="row"><button class="ghost" data-v80tp="card|'+t.id+'">下載這張離線小卡</button></div></details>'; }
function v80TemplePage(){ const all=V80_TEMPLES.map(t=>({t,ch:v80TempleChecks(t)})); const warn=[]; all.forEach(x=>x.ch.forEach(c=>{ if(c.level==="warn"||c.level==="bad") warn.push([x.t,c]); }));
  return backBar()+'<h2>神廟參拜助手</h2><div class="card"><p style="font-size:14px;line-height:1.8">行程中 '+V80_TEMPLES.length+' 處宗教場所，各自整理開放時間、休息日、外國旅客、服裝、頭部覆蓋、脫鞋、電子用品、攝影、寄物、供養與排隊注意事項。每項標註來源與確認日（'+V80_CHECKED+'）；查不到的寫「待核實」，不使用一套通用規則代替。內容已內建，離線可讀。</p>'
   +(warn.length?'<div class="v80-warn warn"><strong>依行程日期自動檢查到 '+warn.length+' 處需要注意</strong><ul style="margin:4px 0;padding-left:18px">'+warn.map(([t,c])=>'<li><a href="#v80tc-'+t.id+'" data-v80tp="open|'+t.id+'">'+esc(t.zh.split(" ")[0])+'</a>：'+esc(c.date.slice(5).replace("-","/"))+' '+esc(c.msg)+'</li>').join("")+'</ul><p class="muted" style="font-size:12px;margin:4px 0 0">只提醒，不會自動修改行程。</p></div>':'<p>依行程日期檢查，沒有遇到休館或午休。</p>')
   +'<div class="row"><button data-v80tp="all|">下載全部參拜小卡（離線閱讀）</button></div></div>'+V80_TEMPLES.map(t=>v80TempleCard(t,false)).join(""); }
function v80TempleHtml(list){ const card=t=>{ const ch=v80TempleChecks(t); return '<section><h2>'+esc(t.zh)+'</h2><p>'+esc(t.city)+'・'+esc(t.rel)+'</p><div class="q"><b>參拜前 30 秒</b><ul>'+t.quick.map(q=>'<li>'+esc(q)+'</li>').join("")+'</ul></div>'+(ch.length?'<ul>'+ch.map(c=>'<li>'+esc(c.date)+' '+esc(c.msg)+'</li>').join("")+'</ul>':'')+'<table>'+V80_TF.map(([k,l])=>t.f[k]?'<tr><th>'+esc(l)+'</th><td>'+esc(t.f[k][0])+'</td></tr>':'').join("")+'</table><p class="s">來源：'+Array.from(new Set(V80_TF.reduce((a,[k])=>a.concat((t.f[k]||["",[]])[1]),[]))).map(k=>esc(V80_SRC[k][0])+' '+esc(V80_SRC[k][1])).join("；")+'。確認日 '+V80_CHECKED+'</p></section>'; };
  return list.map(card).join(""); }
/* ---------- 旅行翻譯 ---------- */
let v80PhCat="basic", v80PhQ="";
function v80PhAll(){ return V80_PH.concat((STATE.phraseMine||[]).map(p=>Object.assign({mine:true},p))); }
function v80PhGet(id){ return v80PhAll().find(p=>p.id===id); }
function v80PhRow(p){ const fav=!!(STATE.phraseFav||{})[p.id];
  return '<div class="v80-ph"><div class="zh">'+esc(p.zh)+(p.mine?' <span class="tag">我的</span>':'')+'</div><div class="en">'+esc(p.en)+'</div>'+(p.hi?'<div class="hi" lang="hi">'+esc(p.hi)+'</div>':'')+(p.ro?'<div class="ro">'+esc(p.ro)+'</div>':'')
   +'<div class="row"><button data-v80ph="big|'+esc(p.id)+'">大字</button><button class="ghost" data-v80ph="cen|'+esc(p.id)+'">複製英文</button>'+(p.hi?'<button class="ghost" data-v80ph="chi|'+esc(p.id)+'">複製印地語</button>':'')+'<button class="ghost" data-v80ph="sen|'+esc(p.id)+'" aria-label="朗讀英文">🔊 英</button>'+(p.hi?'<button class="ghost" data-v80ph="shi|'+esc(p.id)+'" aria-label="朗讀印地語">🔊 印</button>':'')
   +'<button class="ghost" data-v80ph="fav|'+esc(p.id)+'" aria-pressed="'+fav+'">'+(fav?'★ 已收藏':'☆ 收藏')+'</button>'+(p.mine?'<button class="ghost" data-v80ph="del|'+esc(p.id)+'">刪除</button>':'')+'</div></div>'; }
function v80PhList(){ const q=v80PhQ.trim().toLowerCase(); let L=v80PhAll();
  if(q) L=L.filter(p=>[p.zh,p.en,p.hi,p.ro].join(" ").toLowerCase().indexOf(q)>-1);
  else if(v80PhCat==="fav") L=L.filter(p=>(STATE.phraseFav||{})[p.id]); else if(v80PhCat==="mine") L=L.filter(p=>p.mine); else L=L.filter(p=>p.cat===v80PhCat);
  return L; }
function v80PhListHtml(){ const L=v80PhList(); return L.length?L.map(v80PhRow).join(""):'<p class="muted">'+(v80PhQ?'找不到符合的句子。':(v80PhCat==="fav"?'還沒有收藏的句子。':'還沒有自己新增的句子。'))+'</p>'; }
function v80SpeechOk(){ try{ return "speechSynthesis" in window&&typeof SpeechSynthesisUtterance!=="undefined"; }catch(e){ return false; } }
function v80PhrasePage(){ const chip=(k,l)=>'<button class="'+(v80PhCat===k&&!v80PhQ?'on':'')+'" data-v80phc="'+k+'">'+esc(l)+'</button>';
  return backBar()+'<h2>旅行翻譯助手</h2><div class="card"><p style="font-size:14px;line-height:1.8">內建 <strong>'+V80_PH.length+' 句</strong>常用句型（繁中、英文、印地語、羅馬拼音），分 '+V80_PH_CATS.length+' 類，<strong>離線可用</strong>。按「大字」可直接拿給司機或店家看。</p>'
   +'<p class="muted" style="font-size:12px;line-height:1.7">印地語與拼音由 Claude 依常用說法撰寫，未經母語者逐句校對；重要事情請同時出示英文，或請導遊、司機協助確認。語音朗讀使用裝置內建的語音'+(v80SpeechOk()?'；裝置沒有印地語語音時可能無聲或用其他語音念':'——這個裝置目前不支援朗讀')+'。本 App 沒有 AI 即時語音翻譯。</p>'
   +'<label class="j-field" style="margin:6px 0"><span>搜尋（中文、英文、印地語或拼音）</span><input id="v80PhQ" value="'+esc(v80PhQ)+'" placeholder="例如：廁所、hospital、पानी"></label>'
   +'<div class="v80-chips">'+V80_PH_CATS.map(c=>chip(c[0],c[1]+"（"+V80_PH.filter(p=>p.cat===c[0]).length+"）")).join("")+chip("fav","★ 收藏")+chip("mine","我的句子")+'</div>'
   +'<div class="row" style="align-items:center"><label class="muted" style="font-size:13px">朗讀速度 <select id="v80PhRate">'+[["0.7","慢"],["0.85","中"],["1","正常"]].map(o=>'<option value="'+o[0]+'"'+(String(STATE.phRate||0.85)===o[0]?' selected':'')+'>'+o[1]+'</option>').join("")+'</select></label>'
   +'<a class="v80-a" href="https://translate.google.com/?sl=zh-TW&tl=hi" target="_blank" rel="noopener">線上翻譯（需網路，另開 Google 翻譯）</a></div></div>'
   +'<div class="card" id="v80PhList">'+v80PhListHtml()+'</div>'
   +'<details class="card"><summary><strong>新增自己的句子</strong></summary><div class="grid cols2"><label class="j-field"><span>中文</span><input id="v80PhZh" maxlength="120"></label><label class="j-field"><span>英文</span><input id="v80PhEn" maxlength="160"></label><label class="j-field"><span>印地語（選填）</span><input id="v80PhHi" maxlength="160" lang="hi"></label><label class="j-field"><span>拼音（選填）</span><input id="v80PhRo" maxlength="160"></label></div>'
   +'<label class="j-field"><span>分類</span><select id="v80PhCatNew">'+V80_PH_CATS.map(c=>'<option value="'+c[0]+'">'+esc(c[1])+'</option>').join("")+'</select></label><div class="row"><button class="primary" data-v80ph="add|">加入我的句子</button></div><p class="muted" style="font-size:12px">自己的句子會存在這台裝置，並包含在備份中。</p></details>'; }
function v80PhRefresh(){ const el=document.getElementById("v80PhList"); if(el) el.innerHTML=v80PhListHtml(); document.querySelectorAll("[data-v80phc]").forEach(b=>b.classList.toggle("on",!v80PhQ&&b.getAttribute("data-v80phc")===v80PhCat)); }
function v80Speak(text,lang){ if(!v80SpeechOk()){ toast("這個裝置不支援語音朗讀"); return false; }
  try{ const u=new SpeechSynthesisUtterance(text); u.lang=lang; u.rate=Number(STATE.phRate||0.85)||0.85; const vs=(speechSynthesis.getVoices&&speechSynthesis.getVoices())||[]; const pre=lang.slice(0,2).toLowerCase(); const v=vs.find(x=>String(x.lang||"").toLowerCase().replace("_","-").indexOf(lang.toLowerCase())===0)||vs.find(x=>String(x.lang||"").toLowerCase().indexOf(pre)===0);
    if(v) u.voice=v; else if(pre==="hi"&&vs.length) toast("這個裝置沒有印地語語音，可能無法正確朗讀");
    speechSynthesis.cancel(); speechSynthesis.speak(u); return true; }catch(e){ toast("無法朗讀"); return false; } }
function v80BigShow(p){ let o=document.getElementById("v80Big"); if(!o){ o=document.createElement("div"); o.id="v80Big"; o.setAttribute("role","dialog"); o.setAttribute("aria-modal","true"); document.body.appendChild(o); }
  o.innerHTML='<div class="b-en">'+esc(p.en)+'</div>'+(p.hi?'<div class="b-hi" lang="hi">'+esc(p.hi)+'</div>':'')+(p.ro?'<div class="b-ro">'+esc(p.ro)+'</div>':'')+'<div class="b-zh">'+esc(p.zh)+'</div><div class="row" style="margin-top:24px;justify-content:center"><button data-v80big="close" style="font-size:18px">關閉</button></div>'; }
/* ---------- 緊急求助中心 ---------- */
function v80EmDate(){ const d=(typeof viewDate!=="undefined"&&viewDate)||todayIndia(); return d; }
function v80EmOffices(date){ const inTrip=date>="2027-02-23"&&date<="2027-03-16"; if(!inTrip) return V80_TECC; const cs=v80WxCities(date); const g=cs.indexOf("Goa")>-1, o=cs.some(c=>c!=="Goa"); return V80_TECC.filter(t=>(t.id==="bom"&&g)||(t.id==="del"&&o)); }
function v80Tel(n){ return String(n||"").replace(/[^\d+]/g,""); }
function v80EmField(k,label,ph){ const v=(STATE.emInfo||{})[k]||""; return '<label class="j-field"><span>'+esc(label)+'</span><input data-v80em="'+k+'" value="'+esc(v)+'" placeholder="'+esc(ph||"待填寫")+'"></label>'; }
const V80_MC=[["name","英文姓名（同護照）","Name"],["blood","血型","Blood type"],["allergy","過敏（藥物、食物）","Allergies"],["cond","慢性病或重要病史","Medical conditions"],["meds","目前服用的藥","Current medications"],["ice","緊急聯絡人與電話","Emergency contact"]];
function v80MedCardHtml(who,big){ const m=((STATE.medCard||{})[who])||{}; const nm=who==="jun"?"均大":"姿大"; const ins=STATE.emInfo||{};
  if(big) return '<div class="v80-mc"><h4>MEDICAL INFORMATION｜'+esc(nm)+'</h4>'+V80_MC.map(f=>'<p style="margin:4px 0"><b>'+esc(f[2])+':</b> '+esc(m[f[0]]||"—")+'</p>').join("")+'<p style="margin:4px 0"><b>Travel insurance:</b> '+esc([ins.insCo,ins.insPolicy,ins.insTel].filter(Boolean).join(" / ")||"—")+'</p></div>';
  return '<details class="kn-item"><summary><strong>'+esc(nm)+'的醫療資訊卡</strong>'+(Object.keys(m).some(k=>m[k])?'':' <span class="muted" style="font-size:12px">尚未填寫</span>')+'</summary>'+V80_MC.map(f=>'<label class="j-field"><span>'+esc(f[1])+'</span><input data-v80mc="'+who+'|'+f[0]+'" value="'+esc(m[f[0]]||"")+'"></label>').join("")+'<div class="row"><button data-v80emx="med|'+who+'">給醫護人員看（英文大字）</button></div></details>'; }
function v80EmergencyPage(){ const date=v80EmDate(); const offs=v80EmOffices(date); const cs=v80WxCities(date);
  const hotel=(DATA.hotels||[]).find(h=>h.in<=date&&date<h.out); const hs=hotel?((STATE.hotelStatus||{})[hotel.id]||{}):null;
  const cts=(STATE.prepContacts||[]).filter(c=>c&&c.phone&&!/^112$/.test(String(c.phone).trim()));
  const ph=(cat,n)=>V80_PH.filter(p=>p.cat===cat).slice(0,n).map(p=>'<div class="row" style="align-items:center;justify-content:space-between;border-top:1px dashed var(--line);padding:6px 0"><span style="flex:1 1 60%"><b>'+esc(p.en)+'</b><br><span lang="hi">'+esc(p.hi)+'</span> <span class="muted" style="font-size:12px">'+esc(p.zh)+'</span></span><button data-v80ph="big|'+p.id+'">大字</button></div>').join("");
  const off=t=>'<div class="kn-item"><strong>'+esc(t.name)+'</strong><p class="muted" style="font-size:12px;margin:2px 0">轄區：'+esc(t.area)+'</p><p style="font-size:14px;margin:4px 0;line-height:1.7">'+esc(t.addr)+'<br>上班時間：'+esc(t.hours)+'<br>'+esc(t.mail)+'</p><div class="row"><a class="v80-a" href="tel:'+v80Tel(t.tel)+'">總機 '+esc(t.tel)+'</a><a class="v80-a" href="tel:'+v80Tel(t.em)+'" style="background:#b3261e;color:#fff;border-color:#b3261e">急難專線 '+esc(t.em)+'</a></div><p class="muted" style="font-size:12px">急難專線僅限重大急難，非急難請勿撥打。來源：'+t.src.map(k=>'<a href="'+esc(V80_SRC[k][1])+'" target="_blank" rel="noopener">'+esc(V80_SRC[k][0])+'</a>').join("、")+'（確認日 '+V80_CHECKED+'）</p></div>';
  return backBar()+'<h2>旅行健康與緊急求助</h2>'
   +'<div class="card" style="border:2px solid #b3261e"><div class="row"><a class="v80-a" href="tel:112" style="background:#b3261e;color:#fff;border-color:#b3261e;font-size:18px">撥打 112</a><a class="v80-a" href="tel:1363">旅客熱線 1363</a>'+offs.map(t=>'<a class="v80-a" href="tel:'+v80Tel(t.em)+'">'+(t.id==="bom"?"孟買":"新德里")+'代表處急難</a>').join("")+'</div>'
   +'<p class="muted" style="font-size:13px;margin:6px 0 0">'+(date>="2027-02-23"&&date<="2027-03-16"?'依 '+esc(date)+'（'+esc(cs.join(" → "))+'）顯示最近的台灣駐外單位。':'旅程期間會依當天城市顯示最近的台灣駐外單位；目前尚未出發，兩個都列出。')+'電話連結若無法撥打，請長按號碼複製。本頁內容已內建，離線可讀。</p></div>'
   +'<div class="card"><h3>印度緊急電話</h3><table class="v80-diag">'+V80_EM_IN.map(x=>'<tr><td><a href="tel:'+x[0]+'"><b>'+x[0]+'</b></a></td><td>'+esc(x[1])+'</td></tr>').join("")+'</table><p class="muted" style="font-size:12px">112 提供英語及印地語服務，也有「112 India」App 可分享位置（英國政府旅遊建議）。來源：<a href="'+V80_SRC.ii_em[1]+'" target="_blank" rel="noopener">Incredible India</a>、<a href="'+V80_SRC.govuk[1]+'" target="_blank" rel="noopener">GOV.UK</a>、<a href="'+V80_SRC.mot[1]+'" target="_blank" rel="noopener">印度觀光部</a>；108 為多數邦的救護車號碼，各邦不同。確認日 '+V80_CHECKED+'。</p></div>'
   +'<div class="card"><h3>台灣駐印度單位</h3>'+V80_TECC.map(off).join("")+'<p class="muted" style="font-size:12px">果阿屬孟買辦事處轄區；德里、拉賈斯坦、北方邦、比哈爾屬新德里中心。外交部旅外國人急難救助專線 0800-085-095 為台灣境內免付費號碼，從國外撥打方式請依外交部公告。</p></div>'
   +'<div class="card"><h3>今天的住宿與聯絡人</h3>'+(hotel?'<p style="font-size:14px">'+esc(hotel.zh)+'<br><span class="muted">'+esc(hotel.en||"")+'</span>'+(hs&&hs.phone?'<br><a class="v80-a" href="tel:'+v80Tel(hs.phone)+'">飯店電話 '+esc(hs.phone)+'</a>':'<br><span class="muted">飯店電話：待填寫（在住宿頁填入後會出現在這裡）</span>')+'</p>':'<p class="muted">這天沒有住宿資料。</p>')
   +(cts.length?cts.map(c=>'<div class="row" style="align-items:center;justify-content:space-between"><span>'+esc(c.name)+' <span class="muted" style="font-size:12px">'+esc(c.cat||"")+'</span></span><a class="v80-a" href="tel:'+v80Tel(c.phone)+'">'+esc(c.phone)+'</a></div>').join(""):'<p class="muted" style="font-size:13px">聯絡簿裡還沒有填寫電話的司機、導遊或保險聯絡人。</p>')+'<div class="row"><button class="ghost" data-go="sub" data-sub="contacts">開啟司機導遊聯絡簿</button></div></div>'
   +'<div class="card"><h3>保險、電信與銀行掛失電話</h3><p class="muted" style="font-size:12px">請只填電話與名稱，<strong>不要輸入卡號或帳號</strong>。</p>'+v80EmField("insCo","旅遊保險公司")+v80EmField("insPolicy","保單號碼")+v80EmField("insTel","保險海外急難電話")+v80EmField("telJun","均大的電信業者與國際漫遊客服電話")+v80EmField("telZi","姿大的電信業者與國際漫遊客服電話")+v80EmField("bankJun","均大的發卡銀行與海外掛失電話")+v80EmField("bankZi","姿大的發卡銀行與海外掛失電話")+'</div>'
   +'<div class="card"><h3>附近醫院</h3><p style="font-size:14px;line-height:1.8">緊急時先撥 112 或 108。非緊急：請飯店櫃台或司機帶到最近的大型私立醫院；保留收據與診斷證明供保險理賠。</p><div class="row"><a class="v80-a" href="https://www.google.com/maps/search/?api=1&query=hospital" target="_blank" rel="noopener">搜尋附近醫院（需網路）</a><button data-v80ph="big|medical-03">大字：最近的醫院在哪裡？</button></div></div>'
   +'<div class="card"><h3>遺失處理流程</h3>'
   +'<details class="kn-item"><summary><strong>護照遺失</strong></summary><ol class="v80-steps"><li>到最近的警察局報案，取得 FIR（報案證明）副本。</li><li>聯絡台灣駐印度單位（北印度：新德里中心；果阿：孟買辦事處），依指示申請補發護照或返國文件。</li><li>拿到新的旅行文件後，向外國人區域登記處（FRRO）申請出境許可；沒有出境許可不能離開印度。</li><li>通知航空公司與旅遊保險，保留所有收據。</li><li>事先準備：護照與簽證影本（可存在文件中心）、2–4 張證件照。</li></ol><p class="muted" style="font-size:12px">第 3 步依據愛爾蘭與新加坡駐印度使館的說明（<a href="'+V80_SRC.dfa_ie[1]+'" target="_blank" rel="noopener">1</a>、<a href="'+V80_SRC.sg_mfa[1]+'" target="_blank" rel="noopener">2</a>）；台灣旅客的實際程序以駐外單位指示為準。</p></details>'
   +'<details class="kn-item"><summary><strong>手機遺失</strong></summary><ol class="v80-steps"><li>用另一支手機登入 iCloud「尋找」或 Google「尋找我的裝置」定位，必要時遠端鎖定或清除。</li><li>打電信業者國際客服停用門號（電話填在上方）。</li><li>修改 Apple ID、Google、銀行 App 等密碼。</li><li>需要保險理賠時到警察局報案取得 FIR。</li><li>這支手機上的花費與日誌：有雲端保存或備份才能在另一支手機取回，請到「資料安全中心」定期備份。</li></ol></details>'
   +'<details class="kn-item"><summary><strong>信用卡遺失或被盜刷</strong></summary><ol class="v80-steps"><li>立刻打發卡銀行的海外掛失電話（上方欄位或卡片背面）。</li><li>檢查最近交易，要求補發或緊急替代卡。</li><li>改用另一張卡或現金；兩人的卡分開放。</li><li>需要時報案取得 FIR。</li></ol></details></div>'
   +'<div class="card"><h3>個人醫療資訊卡</h3><p class="muted" style="font-size:12px;line-height:1.7">只存在這台裝置，會包含在你下載的備份檔中；開啟雲端保存時<strong>不會上傳</strong>這張卡。App 不會依星盤推測任何疾病或健康風險。</p>'+v80MedCardHtml("jun")+v80MedCardHtml("zi")+'</div>'
   +'<div class="card"><h3>緊急醫療英文與印地語</h3>'+ph("medical",9)+ph("sos",8)+'<div class="row"><button class="ghost" data-go="sub" data-sub="phrase">更多句子</button><button class="ghost" data-go="sub" data-sub="sos">英文 SOS 全螢幕卡</button></div></div>'; }
/* ---------- 天氣、日出日落 ---------- */
function v80WxTips(x){ const T=[]; const hi=parseFloat(x.hi), lo=parseFloat(x.lo), rain=parseFloat(x.rain), aqi=parseFloat(x.aqi);
  if(hi>=33) T.push("高溫：中午避免長時間曝曬，每 1–2 小時補水，戴帽子與防曬。"); else if(hi>=28) T.push("白天偏熱：防曬、隨身帶瓶裝水。");
  if(lo<=12) T.push("早晚涼：清晨行程（日出、遊船）帶外套。");
  if(rain>=50) T.push("可能下雨：帶雨具與防滑鞋；神廟赤腳時注意濕滑。");
  if(aqi>300) T.push("空氣品質非常差：戶外戴 N95 等級口罩、縮短戶外時間；有呼吸道疾病者先諮詢醫師。"); else if(aqi>200) T.push("空氣品質差：戶外戴口罩，減少劇烈活動。"); else if(aqi>100) T.push("空氣品質普通：敏感族群建議戴口罩。");
  return T; }
const V80_WX_F=[["hi","最高 °C"],["lo","最低 °C"],["rain","降雨 %"],["aqi","AQI"],["src","資料來源"],["at","查詢時間"]];
v80WeatherPage=function(){ const date=v80SelDate(); const W=STATE.weatherNotes||{}, D=STATE.wxData||{}; const g=q=>"https://www.google.com/search?q="+encodeURIComponent(q);
  const today=v80WxCities(date); const sun=c=>{ const s=v80SunCity(date,c); return s&&s.rise!=null?v80M2T(s.rise)+'／'+v80M2T(s.set):'—'; };
  const rows=FLOW_DAYS.map((x,i)=>{ const cs=v80WxCities(x.date); const d=D[x.date]||{}; const tips=v80WxTips(d);
    return '<details class="kn-item"'+(x.date===date?' open':'')+'><summary><strong>'+x.date.slice(5).replace("-","/")+'（'+V80_DOW[v80Dow(x.date)]+'）・第 '+(i+1)+' 天</strong>　'+esc(cs.join(" → "))+(d.hi?'　<span class="muted">'+esc(d.lo||"?")+'–'+esc(d.hi)+'°C'+(d.aqi?'・AQI '+esc(d.aqi):'')+'</span>':'')+'</summary>'
     +'<p style="font-size:14px;margin:6px 0">'+cs.map(c=>{ const s=v80SunCity(x.date,c); return esc(V80_CITY_ZH[c]||c)+'：日出 '+(s&&s.rise!=null?v80M2T(s.rise):'—')+'、日落 '+(s&&s.set!=null?v80M2T(s.set):'—'); }).join('<br>')+'</p>'
     +'<div class="row" style="margin:6px 0">'+cs.map(c=>'<a class="v80-a" href="'+g("weather "+c+" India")+'" target="_blank" rel="noopener">'+esc(c)+' 天氣</a><a class="v80-a" href="'+g("AQI "+c+" India")+'" target="_blank" rel="noopener">'+esc(c)+' 空氣品質</a>').join("")+'</div>'
     +'<div class="v80-wx-grid">'+V80_WX_F.map(f=>'<label class="j-field" style="margin:0"><span style="font-size:12px">'+esc(f[1])+'</span><input data-v80wxd="'+x.date+'|'+f[0]+'" value="'+esc(d[f[0]]||"")+'"'+(/hi|lo|rain|aqi/.test(f[0])?' inputmode="decimal"':'')+'></label>').join("")+'</div>'
     +(tips.length?'<ul style="margin:6px 0;padding-left:18px;font-size:14px">'+tips.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul>':'')
     +'<label class="j-field"><span>其他筆記</span><textarea data-v80wx="'+x.date+'" placeholder="自行查詢後填寫">'+esc(W[x.date]||"")+'</textarea></label></details>'; }).join("");
  return backBar()+'<h2>天氣、空氣品質與時間</h2><div class="card"><div class="v80-kv"><b>印度時間</b><span>'+esc(p0Now().hm)+'（Asia/Kolkata）</span><b>台灣時間</b><span>'+esc(v80TpeTime())+'（Asia/Taipei）</span>'+today.map(c=>'<b>'+esc(V80_CITY_ZH[c]||c)+'</b><span>日出／日落 '+sun(c)+'</span>').join("")+'</div>'
   +'<p class="muted" style="font-size:13px;line-height:1.8">日出日落是<strong>天文計算值</strong>（誤差約 ±2 分鐘），不是天氣預報。本 App 沒有連接即時天氣服務，所以<strong>不顯示任何模擬或歷史平均的天氣</strong>。請用下方連結查詢（需要網路），把最高、最低溫、降雨機率、AQI、來源與查詢時間填進來，App 會依你填的數字給穿著、補水、防曬與空氣品質提醒；離線時仍可查看。一般預報約在 10 天內才較可靠。印度官方氣象機構：<a href="https://mausam.imd.gov.in/" target="_blank" rel="noopener">IMD</a>。</p></div>'+rows; };
document.addEventListener("input",function(ev){ const t=ev.target; if(!t||!t.dataset) return;
  if(t.dataset.v80wxd){ const [d,k]=t.dataset.v80wxd.split("|"); STATE.wxData=STATE.wxData||{}; STATE.wxData[d]=Object.assign({},STATE.wxData[d],{[k]:t.value}); saveState(); return; }
  if(t.dataset.v80em){ STATE.emInfo=Object.assign({},STATE.emInfo,{[t.dataset.v80em]:t.value}); saveState(); return; }
  if(t.dataset.v80mc){ const [w,k]=t.dataset.v80mc.split("|"); STATE.medCard=STATE.medCard||{jun:{},zi:{}}; STATE.medCard[w]=Object.assign({},STATE.medCard[w],{[k]:t.value}); saveState(); return; }
  if(t.id==="v80PhQ"){ v80PhQ=t.value; v80PhRefresh(); return; }
});
document.addEventListener("change",function(ev){ const t=ev.target; if(t&&t.id==="v80PhRate"){ STATE.phRate=Number(t.value)||0.85; saveState(); } });
/* ---------- 離線準備 ---------- */
function v80OfflinePage(){ const on=navigator.onLine!==false; const n=(k)=>(STATE[k]||[]).length;
  if(!mediaReady) mediaLoad().then(()=>{ if(currentSub==="offline") rerenderCurrent(); }); if(!docsReady) docsLoad().then(()=>{ if(currentSub==="offline") rerenderCurrent(); });
  const ok=[["22 天核心行程與今日控制中心",true],["流日能量文章與靈魂說明書（內建）",true],["宗教學習館、神祇與景點知識（內建）",true],["旅行翻譯 "+V80_PH.length+" 句、神廟參拜規則 "+V80_TEMPLES.length+" 處",true],["緊急求助、台灣駐外單位、遺失處理流程",true],["花費紀錄 "+n("expenses")+" 筆、日誌 "+n("albumNotes")+" 則",true],["照片 "+(mediaReady?(mediaCache||[]).length+" 張":"載入中"),true],["電子票券與文件 "+(docsReady?docsCache.length+" 份":"載入中")+"（存在這台裝置）",true]];
  const need=["地圖導航與即時路況（Google 地圖）","天氣、空氣品質查詢","匯率更新","線上翻譯","雲端保存同步","外部網站與官方連結"];
  return backBar()+'<h2>離線準備</h2><div class="card"><p>網路狀態：<span class="v80-net '+(on?'on':'off')+'">'+(on?'目前有網路':'目前離線')+'</span></p>'
   +'<p style="font-size:14px;line-height:1.8">這是單一 HTML 網頁，<strong>不是完整的離線 App（PWA）</strong>。在 Claude App 中，開啟頁面需要網路；頁面打開後即使斷網，下列內容仍可使用，新增的資料也照常存在這台裝置。</p>'
   +'<ul style="font-size:14px;line-height:1.8">'+ok.map(x=>'<li>✓ '+esc(x[0])+'</li>').join("")+'</ul><p style="font-size:14px;margin:6px 0"><strong>需要網路</strong>：</p><ul style="font-size:14px;line-height:1.8">'+need.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div>'
   +'<div class="card"><h3>出門前的離線準備</h3><ol class="v80-steps"><li>有網路時先打開本 App，進入今天的行程頁，保持頁面開啟。</li><li>下載「離線小卡」存到「檔案」App：斷網或頁面關閉時，用檔案 App 打開就能閱讀（唯讀）。</li><li><strong>不要在離線小卡或另一個 HTML 檔裡記帳</strong>：那是不同的儲存空間，記錄不會回到 App。</li><li>每天到「資料安全中心」下載一次備份。</li></ol>'
   +'<label class="v80-chk"><input type="checkbox" class="check" id="v80OffMed"><span>小卡也包含兩人的醫療資訊卡（預設不包含）</span></label>'
   +'<div class="row"><button class="primary" data-v80off="cards">下載離線小卡（HTML）</button><button class="ghost" data-go="sub" data-sub="datasafety">資料安全中心</button></div>'
   +'<p class="muted" style="font-size:12px;line-height:1.7">小卡內容：印度緊急電話、台灣駐外單位、22 天行程、住宿與聯絡電話、神廟參拜重點、常用旅行句。它含私人聯絡資料與行程，請不要分享或上傳；不含出生資料、花費與日誌。</p></div>'; }
function v80OfflineHtml(med){ const css='body{font-family:-apple-system,"PingFang TC","Noto Sans TC",sans-serif;margin:16px;line-height:1.6;color:#1d1d1d}h1{font-size:22px}h2{font-size:18px;border-bottom:2px solid #1f5c46;margin-top:24px}table{border-collapse:collapse;width:100%;font-size:14px}th,td{border:1px solid #ddd;padding:4px 6px;text-align:left;vertical-align:top}th{background:#f4efe6;white-space:nowrap}.hi{font-size:18px}.q{background:#fbf0d9;padding:6px 10px;border-radius:8px}.s{font-size:12px;color:#666}.red{color:#b3261e;font-weight:700}section{page-break-inside:avoid}';
  const it=DATA.itinerary.map(d=>'<tr><th>'+esc(d.date.slice(5))+'<br>'+esc(V80_DOW[v80Dow(d.date)])+'</th><td><b>'+esc(d.city)+'</b><br>'+(d.slots||[]).map(s=>esc(s[0])+' '+esc(s[1])).join('<br>')+'</td></tr>').join("");
  const hotels=(DATA.hotels||[]).map(h=>{ const s=(STATE.hotelStatus||{})[h.id]||{}; return '<tr><th>'+esc(h.in.slice(5))+'–'+esc(h.out.slice(5))+'</th><td>'+esc(h.zh)+'<br>'+esc(h.en||"")+(s.phone?'<br>電話 '+esc(s.phone):'')+(s.booking?'<br>訂房編號 '+esc(s.booking):'')+'</td></tr>'; }).join("");
  const cts=(STATE.prepContacts||[]).filter(c=>c&&c.phone).map(c=>'<tr><th>'+esc(c.name)+'</th><td>'+esc(c.cat||"")+' '+esc(c.phone)+(c.wa?' WhatsApp '+esc(c.wa):'')+'</td></tr>').join("");
  const ei=STATE.emInfo||{}; const eRows=[["保險",[ei.insCo,ei.insPolicy,ei.insTel].filter(Boolean).join(" / ")],["均大 電信",ei.telJun],["姿大 電信",ei.telZi],["均大 銀行掛失",ei.bankJun],["姿大 銀行掛失",ei.bankZi]].filter(x=>x[1]).map(x=>'<tr><th>'+esc(x[0])+'</th><td>'+esc(x[1])+'</td></tr>').join("");
  const phr=["basic","sos","medical","driver","temple"].map(c=>V80_PH.filter(p=>p.cat===c)).reduce((a,b)=>a.concat(b),[]).map(p=>'<tr><td>'+esc(p.zh)+'</td><td><b>'+esc(p.en)+'</b><div class="hi" lang="hi">'+esc(p.hi)+'</div><span class="s">'+esc(p.ro)+'</span></td></tr>').join("");
  return '<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>均大♾️姿大 INDIA 2027 離線小卡</title><style>'+css+'</style></head><body>'
   +'<h1>均大♾️姿大 INDIA 2027｜離線小卡</h1><p class="s">產生時間 '+esc(v80DT(new Date().toISOString()))+'・程式版本 '+esc(APP_VERSION)+'。唯讀文件：請不要在這裡記帳。含私人聯絡資料，請勿分享。</p>'
   +'<h2>印度緊急電話</h2><table>'+V80_EM_IN.map(x=>'<tr><th class="red">'+x[0]+'</th><td>'+esc(x[1])+'</td></tr>').join("")+'</table>'
   +'<h2>台灣駐印度單位</h2><table>'+V80_TECC.map(t=>'<tr><th>'+esc(t.name)+'</th><td>'+esc(t.addr)+'<br>總機 '+esc(t.tel)+'<br><span class="red">急難專線 '+esc(t.em)+'</span>（僅限重大急難）<br>'+esc(t.mail)+'・'+esc(t.hours)+'<br>轄區：'+esc(t.area)+'</td></tr>').join("")+'</table><p class="s">來源：外交部領事事務局，確認日 '+V80_CHECKED+'。</p>'
   +(eRows?'<h2>保險、電信、銀行</h2><table>'+eRows+'</table>':'')
   +(med?'<h2>醫療資訊卡</h2>'+["jun","zi"].map(w=>v80MedCardHtml(w,true)).join(""):'')
   +'<h2>住宿</h2><table>'+hotels+'</table>'+(cts?'<h2>聯絡人</h2><table>'+cts+'</table>':'')
   +'<h2>22 天行程</h2><table>'+it+'</table>'
   +'<h2>神廟參拜重點</h2>'+v80TempleHtml(V80_TEMPLES)
   +'<h2>常用旅行句</h2><table>'+phr+'</table><p class="s">印地語由 Claude 撰寫，未經母語者逐句校對。</p></body></html>'; }
/* ---------- 掛載：子頁、工具箱、更多、今日控制中心、SOS 按鈕 ---------- */
(function(){ SUBS.push(["phrase","旅行翻譯（"+V80_PH.length+" 句）"],["temple","神廟參拜助手"],["offline","離線準備"]);
  try{ MORE_GROUPS[0][1].push("phrase","temple"); MORE_GROUPS[2][1].push("offline"); }catch(e){}
  const fRS=renderSub; renderSub=function(key){ if(key==="phrase"){ currentSub2=key; return safe(()=>v80PhrasePage(),"旅行翻譯"); } if(key==="temple"){ currentSub2=key; return safe(()=>v80TemplePage(),"神廟參拜助手"); } if(key==="offline"){ currentSub2=key; return safe(()=>v80OfflinePage(),"離線準備"); } if(key==="emergency"){ currentSub2=key; return safe(()=>v80EmergencyPage(),"緊急求助"); } return fRS(key); };
  const fT=v80Tools; v80Tools=function(){ return fT().replace('data-go="sub" data-sub="sos"','data-go="sub" data-sub="phrase"'); };
  const fCC=v80ControlCenter; v80ControlCenter=function(d){ const h=fCC(d); if(!d) return h; const ts=V80_TEMPLES.filter(t=>(d.slots||[]).some(s=>t.match.test(String(s[1]||"")))); if(!ts.length) return h;
    const add='<details open><summary><strong>今日宗教場所規則（'+ts.length+'）</strong></summary>'+ts.map(t=>{ const c=v80TempleChecks(t).filter(x=>x.day===d.id); return '<div class="kn-item"><strong>'+esc(t.zh.split(" ")[0])+'</strong><ul style="margin:4px 0;padding-left:18px;font-size:14px">'+t.quick.slice(0,3).map(q=>'<li>'+esc(q)+'</li>').join("")+c.filter(x=>x.level!=="ok").map(x=>'<li class="v80-chk-'+x.level+'">'+esc(x.msg)+'</li>').join("")+'</ul><button class="ghost" data-v80tp="go|'+t.id+'">完整規則與來源</button></div>'; }).join("")+'</details>';
    const i=h.lastIndexOf('<div class="row" style="margin-top:8px">'); return i<0?h+add:h.slice(0,i)+add+h.slice(i); };
  const fST=setTab; setTab=function(t,o){ const r=fST(t,o); v80SosSync(); return r; };
})();
function v80SosSync(){ let b=document.getElementById("v80SosFab"); if(!b&&document.body){ document.body.insertAdjacentHTML("beforeend",'<button id="v80SosFab" type="button" data-go="sub" data-sub="emergency" aria-label="緊急求助">SOS</button>'); b=document.getElementById("v80SosFab"); }
  if(b){ const act=document.querySelector(".view.active"); const onEm=act&&act.id==="v-sub"&&(currentSub==="emergency"||currentSub==="sos"); b.classList.toggle("hide",!!onEm); } }
/* ---------- 事件 ---------- */
document.addEventListener("click",function(ev){ const t=ev.target.closest&&ev.target.closest("[data-v80ph],[data-v80phc],[data-v80big],[data-v80tp],[data-v80emx],[data-v80off]"); if(!t) return;
  safe(()=>{
    if(t.dataset.v80phc){ v80PhCat=t.dataset.v80phc; v80PhQ=""; const q=document.getElementById("v80PhQ"); if(q) q.value=""; v80PhRefresh(); return; }
    if(t.dataset.v80big){ const o=document.getElementById("v80Big"); if(o) o.remove(); return; }
    if(t.dataset.v80ph){ const [a,id]=t.dataset.v80ph.split("|"); const p=id?v80PhGet(id):null;
      if(a==="add"){ const g=k=>String((document.getElementById(k)||{}).value||"").trim(); const zh=g("v80PhZh"), en=g("v80PhEn"); if(!zh||!en){ toast("請至少填中文與英文"); return; }
        STATE.phraseMine=(STATE.phraseMine||[]).concat([{id:"my-"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),cat:g("v80PhCatNew")||"basic",zh,en,hi:g("v80PhHi"),ro:g("v80PhRo"),created:new Date().toISOString()}]);
        if(saveState("已加入我的句子")){ v80PhCat="mine"; v80PhQ=""; rerenderCurrent(); } return; }
      if(!p) return;
      if(a==="big") return v80BigShow(p);
      if(a==="cen") return copyText(p.en);
      if(a==="chi") return copyText(p.hi);
      if(a==="sen") return v80Speak(p.en,"en-IN");
      if(a==="shi") return v80Speak(p.hi,"hi-IN");
      if(a==="fav"){ STATE.phraseFav=Object.assign({},STATE.phraseFav); if(STATE.phraseFav[p.id]) delete STATE.phraseFav[p.id]; else STATE.phraseFav[p.id]=true; saveState(); v80PhRefresh(); return; }
      if(a==="del"&&p.mine){ twoStepConfirm(t,"phdel-"+p.id,()=>{ STATE.phraseMine=(STATE.phraseMine||[]).filter(x=>x.id!==p.id); const f=Object.assign({},STATE.phraseFav); delete f[p.id]; STATE.phraseFav=f; if(saveState("已刪除")) v80PhRefresh(); }); return; }
      return; }
    if(t.dataset.v80tp){ const [a,id]=t.dataset.v80tp.split("|"); const tp=V80_TEMPLES.find(x=>x.id===id);
      if(a==="go"){ setTab("sub",{sub:"temple"}); const el=document.getElementById("v80tc-"+id); if(el){ el.open=true; if(el.scrollIntoView) el.scrollIntoView({behavior:"smooth"}); } return; }
      if(a==="open"){ ev.preventDefault(); const el=document.getElementById("v80tc-"+id); if(el){ el.open=true; if(el.scrollIntoView) el.scrollIntoView({behavior:"smooth"}); } return; }
      const list=a==="all"?V80_TEMPLES:(tp?[tp]:[]); if(!list.length) return;
      const html='<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>神廟參拜小卡</title><style>body{font-family:-apple-system,"PingFang TC",sans-serif;margin:16px;line-height:1.6}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:4px 6px;text-align:left;vertical-align:top;font-size:14px}th{background:#f4efe6;white-space:nowrap}.q{background:#fbf0d9;padding:6px 10px;border-radius:8px}.s{font-size:12px;color:#666}</style></head><body><h1>神廟參拜小卡</h1>'+v80TempleHtml(list)+'</body></html>';
      return v80Out(v80Fname(a==="all"?"temples":"temple_"+id,"html"),html,"text/html;charset=utf-8").then(r=>{ if(r.ok&&r.how!=="sheet") toast("已下載參拜小卡"); else if(!r.ok) showError("小卡未下載："+r.reason); }); }
    if(t.dataset.v80emx){ const [a,w]=t.dataset.v80emx.split("|"); if(a==="med"){ let o=document.getElementById("v80Big"); if(!o){ o=document.createElement("div"); o.id="v80Big"; o.setAttribute("role","dialog"); document.body.appendChild(o); } o.innerHTML='<div style="max-width:640px;width:100%;text-align:left;font-size:clamp(18px,5vw,26px)">'+v80MedCardHtml(w,true)+'</div><div class="row" style="margin-top:20px;justify-content:center"><button data-v80big="close" style="font-size:18px">關閉</button></div>'; } return; }
    if(t.dataset.v80off==="cards"){ const med=!!(document.getElementById("v80OffMed")||{}).checked; return v80Out(v80Fname("offline_cards","html"),v80OfflineHtml(med),"text/html;charset=utf-8").then(r=>{ if(r.ok&&r.how!=="sheet") toast("已下載離線小卡"); else if(!r.ok) showError("離線小卡未下載："+r.reason); }); }
  },"第四批功能");
});
window.addEventListener("online",()=>{ if(currentSub==="offline"&&document.querySelector("#v-sub.active")) rerenderCurrent(); });
window.addEventListener("offline",()=>{ if(currentSub==="offline"&&document.querySelector("#v-sub.active")) rerenderCurrent(); });
