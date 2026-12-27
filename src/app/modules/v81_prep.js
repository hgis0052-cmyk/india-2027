/* ===== V8.1｜行前準備中心：像 iPhone 提醒事項一樣的待辦清單
   只改操作介面：STATE.prepTasks 的固定 ID、狀態、完成日期、預訂關聯與備份全部沿用，不刪除任何資料。
   顯示分組由原有類別對應而來，不改寫既有任務的類別。 */
document.head.insertAdjacentHTML("beforeend",'<style>'
 +'.v81{--v81bg:#FFF8EF;--v81card:#FFFFFF;--v81ink:#262626;--v81mut:#6B5F52;--v81line:#EFE4D2;--v81em:#165B45;--v81sf:#B54708;--v81am:#E7AB45}'
 +'body.dark .v81{--v81bg:#1C1A17;--v81card:#25221E;--v81ink:#F3ECE0;--v81mut:#BFB2A0;--v81line:#3A342C;--v81em:#5FB08E;--v81sf:#F08A4B;--v81am:#E7AB45}'
 +'.v81{color:var(--v81ink)}.v81 h2{font-size:24px;margin:2px 0 2px;letter-spacing:.5px}.v81-sub{color:var(--v81mut);font-size:14px;margin:0}'
 +'.v81-hero{display:grid;grid-template-columns:minmax(0,1fr) 132px;align-items:center;gap:8px;margin:6px 0 12px}.v81-hero svg{width:132px;height:auto;display:block}'
 +'.v81-ent{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0 0 14px}@media(min-width:620px){.v81-ent{grid-template-columns:repeat(4,minmax(0,1fr))}}'
 +'.v81-ent button{display:flex;align-items:center;gap:10px;min-height:62px;padding:10px 12px;border-radius:16px;border:1px solid var(--v81line);background:var(--v81card);color:var(--v81ink);font-size:15px;font-weight:600;text-align:left;box-shadow:none}'
 +'.v81-ent button[aria-current="page"]{border-color:var(--v81em);background:color-mix(in srgb,var(--v81em) 8%,var(--v81card))}.v81-ent svg{width:34px;height:34px;flex:none}'
 +'.v81-prog{padding:12px 14px;border-radius:16px;background:var(--v81card);border:1px solid var(--v81line);margin:0 0 12px}.v81-prog p{margin:0 0 8px;font-size:15px}.v81-prog b{font-size:20px;color:var(--v81em)}'
 +'.v81-bar{height:8px;border-radius:8px;background:var(--v81line);overflow:hidden}.v81-bar i{display:block;height:100%;background:var(--v81em);border-radius:8px}'
 +'.v81-tools{display:flex;justify-content:flex-end;align-items:center;gap:8px;margin:0 0 4px}'
 +'.v81-menu{position:relative}.v81-menu>summary{list-style:none;cursor:pointer;min-width:44px;min-height:44px;display:flex;align-items:center;justify-content:center;border-radius:22px;color:var(--v81mut);font-size:22px;line-height:1}.v81-menu>summary::-webkit-details-marker{display:none}'
 +'.v81-menu>summary:focus-visible{outline:2px solid var(--v81em)}.v81-pop{position:absolute;right:0;top:46px;z-index:30;width:min(280px,86vw);background:var(--v81card);border:1px solid var(--v81line);border-radius:14px;padding:8px;box-shadow:0 8px 24px rgba(0,0,0,.12)}'
 +'.v81-pop button,.v81-pop label,.v81-pop select,.v81-pop input{width:100%;margin:2px 0}.v81-pop button{min-height:44px;text-align:left;border-radius:10px;background:transparent;border:0;color:var(--v81ink);font-size:15px;padding:0 10px}.v81-pop button:hover{background:var(--v81line)}.v81-pop .v81-danger{color:#B42318}'
 +'.v81-pop p{margin:4px 6px;font-size:12px;color:var(--v81mut)}.v81-pop select,.v81-pop input{min-height:40px;font-size:16px}'
 +'.v81-cat{border-radius:16px;background:var(--v81card);border:1px solid var(--v81line);margin:0 0 10px;overflow:visible}'
 +'.v81-ch{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:8px 14px;border:0;background:transparent;color:var(--v81ink);font-size:17px;font-weight:700;text-align:left;border-radius:16px;box-shadow:none}'
 +'.v81-ch .n{margin-left:auto;font-size:14px;font-weight:600;color:var(--v81mut)}.v81-ch .dot{width:10px;height:10px;border-radius:5px;flex:none}.v81-ch .chev{color:var(--v81mut);transition:transform .2s}.v81-ch[aria-expanded="true"] .chev{transform:rotate(90deg)}'
 +'.v81-list{padding:0 6px 6px 14px}.v81-h4{margin:10px 0 2px;font-size:13px;color:var(--v81mut);font-weight:600}'
 +'.v81-row{display:grid;grid-template-columns:44px minmax(0,1fr);align-items:start;border-top:1px solid var(--v81line)}.v81-row:first-child{border-top:0}'
 +'.v81-ck{width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:0;background:transparent;padding:0;margin:0;box-shadow:none;min-height:44px}'
 +'.v81-ck i{width:22px;height:22px;border-radius:11px;border:2px solid #B9AC98;display:block;position:relative;transition:background .15s,border-color .15s}'
 +'.v81-ck[aria-checked="true"] i{background:var(--v81em);border-color:var(--v81em)}.v81-ck[aria-checked="true"] i::after{content:"";position:absolute;left:6px;top:2px;width:6px;height:11px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}'
 +'.v81-ck[aria-checked="mixed"] i{border-color:var(--v81em)}.v81-ck[aria-checked="mixed"] i::after{content:"";position:absolute;left:4px;top:8px;width:10px;height:2px;background:var(--v81em)}.v81-ck.lock i{background:var(--v81am);border-color:var(--v81am)}'
 +'.v81-ck:focus-visible{outline:2px solid var(--v81em);border-radius:22px}'
 +'.v81-m{min-width:0;padding:10px 6px 10px 2px}.v81-nm{display:block;width:100%;border:0;background:transparent;padding:0;margin:0;min-height:24px;text-align:left;font-size:16px;line-height:1.45;color:var(--v81ink);font-weight:500;box-shadow:none;overflow-wrap:anywhere}'
 +'.v81-row.done .v81-nm{color:var(--v81mut)}.v81-meta{font-size:13px;color:var(--v81mut);margin-top:2px}.v81-meta .due{color:var(--v81mut)}.v81-meta .due.soon{color:var(--v81sf);font-weight:600}.v81-meta .due.over{color:#B42318;font-weight:700}'
 +'.v81-det{grid-column:2;padding:2px 6px 12px 2px}.v81-dl{display:grid;grid-template-columns:5em minmax(0,1fr);gap:4px 10px;font-size:14px;line-height:1.6;margin:0 0 8px}.v81-dl dt{color:var(--v81mut)}.v81-dl dd{margin:0;overflow-wrap:anywhere}.v81-dl a{color:var(--v81em)}'
 +'.v81-pp{display:flex;gap:16px;flex-wrap:wrap;margin:2px 0 6px}.v81-pp label{display:flex;align-items:center;gap:6px;min-height:40px;font-size:15px}.v81-pp input{width:20px;height:20px}'
 +'.v81-dr{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.v81-dr .ghost{min-height:40px}.v81-dr .v81-menu{width:100%}.v81-dr .v81-menu>summary{justify-content:flex-start;padding:0 8px;width:max-content}.v81-dr .v81-pop{position:static;width:auto;max-width:340px;box-shadow:none;margin:2px 0 0}'
 +'.v81-add{display:flex;gap:8px;align-items:center;padding:6px 6px 8px 8px}.v81-add i{width:22px;height:22px;border-radius:11px;border:2px dashed #C9BCA7;flex:none;margin:0 3px}.v81-add input{flex:1;min-width:0;min-height:44px;font-size:16px;border:0;border-bottom:1px solid var(--v81line);border-radius:0;background:transparent;color:var(--v81ink);padding:0 4px}'
 +'.v81-add button{min-height:44px;border-radius:12px;padding:0 14px}'
 +'.v81-fold{border-radius:16px;background:var(--v81card);border:1px solid var(--v81line);margin:0 0 10px}.v81-fold>summary{min-height:52px;display:flex;align-items:center;gap:8px;padding:0 14px;font-weight:700;cursor:pointer;color:var(--v81mut)}'
 +'.v81-fold .v81-list{padding-top:0}.v81-undo{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:8px 12px;border-radius:14px;background:#FBF0D9;color:#5B3A0E;margin:0 0 10px;font-size:14px}'
 +'body.dark .v81-undo{background:#3A2E1A;color:#F3E2C4}.v81-undo button{min-height:40px}'
 +'.v81-toolgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:0 12px 12px}.v81-toolgrid button{min-height:48px;border-radius:12px;text-align:left;padding:6px 12px;font-size:14px}'
 +'.v81-empty{padding:8px 6px 10px;color:var(--v81mut);font-size:14px;margin:0}.v81-note{font-size:12px;color:var(--v81mut);margin:12px 4px}'
 +'@media (prefers-reduced-motion:reduce){.v81 *{transition:none!important}}'
 +'</style>');

const V81_GROUPS=[["機票與交通","#165B45"],["住宿確認","#B54708"],["景點與導遊","#E7AB45"],["證件與保險","#2E6F8E"],["金錢與網路","#7A4E2D"],["出發前準備","#6B8E4E"]];
const V81_GMAP={"機票與火車":"機票與交通","住宿":"住宿確認","包車與導遊":"景點與導遊","景點門票":"景點與導遊","證件與簽證":"證件與保險","文明學習":"出發前準備","其他":"出發前準備","機票與交通":"機票與交通","住宿確認":"住宿確認","景點與導遊":"景點與導遊","證件與保險":"證件與保險","金錢與網路":"金錢與網路","出發前準備":"出發前準備"};
const V81_IDMAP={D09:"機票與交通",D11:"住宿確認"};
const V81_NEWCAT={"機票與交通":"機票與火車","住宿確認":"住宿","景點與導遊":"景點與導遊","證件與保險":"證件與簽證","金錢與網路":"金錢與網路","出發前準備":"出發前準備"};
["景點與導遊","金錢與網路","出發前準備"].forEach(c=>{ if(P_CATS.indexOf(c)<0) P_CATS.push(c); });
const V81_BOOK_DONE=["已預訂","已付款","已使用"];
function v81Grp(t){ return V81_IDMAP[t.id]||V81_GMAP[t.cat]||"出發前準備"; }
function v81InMain(t){ return t&&t.cat!=="重要期限"; }
function v81Booking(t){ return t&&t.bookingId?(STATE.bookings||[]).find(b=>b.id===t.bookingId)||null:null; }
function v81Locked(t){ return t&&t.status==="已購買"; }

/* 完成狀態：預訂與待辦共用。住宿以住宿頁的「已確認」、預訂以預訂中心的狀態為準；已購買機票視為完成；雙人任務兩人都完成才算完成。 */
pIsDone=function(t){ if(!t) return false;
  if(t.status==="已購買") return true;
  if(t.link&&t.link.kind==="hotel"&&((STATE.hotelStatus||{})[t.link.id]||{}).confirmed) return true;
  const b=v81Booking(t); if(b&&V81_BOOK_DONE.indexOf(b.status)>-1) return true;
  if(t.pp) return !!(t.pp.jun&&t.pp.zi);
  return t.status==="已完成"; };
/* 完成率只算六大分類的待辦：「重要期限」是提醒用的里程碑，移到次要工具，不重複計算 */
(function(){ const f=pStats; pStats=function(){ const keep=STATE.prepTasks; try{ STATE.prepTasks=(keep||[]).filter(v81InMain); return f(); } finally { STATE.prepTasks=keep; } }; })();

/* 補上「金錢與網路」三項基本待辦（只補一次；刪除後不會再補） */
function v81Seed(){ if(STATE.prepSeedV81) return; if(!Array.isArray(STATE.prepTasks)) return;
  const has=new Set(STATE.prepTasks.map(t=>t&&t.id));
  [["M01","手機網路：eSIM 或國際漫遊","比較 eSIM 與國際漫遊，確認兩支手機都能在印度使用。"],["M02","信用卡海外交易與提款設定","確認卡片可在印度刷卡與提款；請不要在 App 裡記錄卡號。"],["M03","準備現金","決定要帶多少美金或台幣，以及抵達後在哪裡換匯或提款（ATM 提款與換匯不算消費）。"]]
   .forEach(r=>{ if(!has.has(r[0])) STATE.prepTasks.push(P(r[0],"金錢與網路",r[1],"both","中","2027-02-16","","",{note:r[2]})); });
  STATE.prepSeedV81=true; }
(function(){ const f=prepEnsure; prepEnsure=function(){ f(); v81Seed(); }; })();

/* ---- 介面狀態（只在這次開啟期間） ---- */
let v81Open=null, v81Det={}, v81Undo=null, v81ShowNA=false, v81OnlyDue=false, v81Flash="";
function v81DL(t){ return t.off||t.sug||""; }
function v81Md(d){ return (+d.slice(5,7))+"/"+(+d.slice(8,10)); }
function v81DueTag(t,done){ const d=v81DL(t); if(!d||done) return ""; const n=pDays(pToday(),d);
  if(!(n<0||n<=21||t.pri==="高")) return "";
  if(n<0) return '<span class="due over">已逾期 '+(-n)+' 天（'+v81Md(d)+'）</span>';
  if(n===0) return '<span class="due soon">今天到期</span>';
  return '<span class="due'+(n<=7?' soon':'')+'">'+v81Md(d)+(n<=7?'・'+n+' 天後':'')+'</span>'; }
function v81Short(t){ const s=String(t.title||""); if(t.cat==="景點門票"&&s.indexOf("｜")>-1) return s.split("｜").slice(1).join("｜")+" 門票"; return s; }
function v81Sub(t){ if(t.cat==="景點門票"){ const c=String(t.title||"").split("｜")[0]; return "門票・"+c; } if(t.cat==="包車與導遊") return "司機與導遊"; return ""; }
function v81Sort(list){ const k=pFilt.sort||"due";
  if(k==="name") return list.slice().sort((a,b)=>v81Short(a).localeCompare(v81Short(b),"zh-Hant"));
  if(k==="pri") return list.slice().sort((a,b)=>(P_PRIW[a.pri]-P_PRIW[b.pri])||(v81DL(a)||"9999").localeCompare(v81DL(b)||"9999"));
  return list.slice().sort((a,b)=>(v81DL(a)||"9999").localeCompare(v81DL(b)||"9999")||(P_PRIW[a.pri]-P_PRIW[b.pri])); }
function v81Filter(t){ if(pFilt.owner&&t.owner!==pFilt.owner&&t.owner!=="both") return false; if(v81OnlyDue&&!v81DL(t)) return false; if(pFilt.q){ const q=pFilt.q.toLowerCase(); if(String(t.title+" "+(t.note||"")).toLowerCase().indexOf(q)<0) return false; } return true; }
function v81Tasks(){ return (STATE.prepTasks||[]).filter(t=>t&&v81InMain(t)); }
function v81DefaultOpen(){ const today=pToday(); let best=null, bs=null;
  V81_GROUPS.forEach(([g])=>{ const open=v81Tasks().filter(t=>pIsActive(t)&&!pIsDone(t)&&v81Grp(t)===g); if(!open.length) return;
    const ds=open.map(v81DL).filter(Boolean).sort(); const hi=open.filter(t=>t.pri==="高").length;
    const sc=[ds.length?ds[0]:"9999", -hi]; if(!bs||sc[0]<bs[0]||(sc[0]===bs[0]&&sc[1]<bs[1])){ bs=sc; best=g; } });
  return best?[best]:[]; }
function v81IsOpen(g){ if(!v81Open) v81Open=new Set(v81DefaultOpen()); return v81Open.has(g); }

/* ---- 單一事項 ---- */
function v81Row(t){ const done=pIsDone(t), lock=v81Locked(t); const pp=t.pp&&!done&&(t.pp.jun||t.pp.zi);
  const st=lock?'true':done?'true':pp?'mixed':'false';
  const meta=[]; const dt=v81DueTag(t,done); if(dt) meta.push(dt);
  if(pp) meta.push(t.pp.jun?'均大已完成':'姿大已完成');
  if(lock) meta.push('已購買');
  if(t.link&&t.link.kind==="hotel"&&!done) meta.push('與住宿頁同步');
  const det=v81Det[t.id];
  return '<div class="v81-row'+(done?' done':'')+'" id="v81r-'+esc(t.id)+'"><button class="v81-ck'+(lock?' lock':'')+'" role="checkbox" aria-checked="'+st+'" data-v81ck="'+esc(t.id)+'" aria-label="'+(done?'取消完成：':'完成：')+esc(v81Short(t))+'"><i></i></button>'
   +'<div class="v81-m"><button class="v81-nm" data-v81open="'+esc(t.id)+'" aria-expanded="'+(det?'true':'false')+'">'+esc(v81Short(t))+'</button>'+(meta.length?'<div class="v81-meta">'+meta.join('・')+'</div>':'')+'</div>'
   +(det?v81Detail(t):'')+'</div>'; }
function v81Detail(t){ const rows=[]; const add=(k,v,raw)=>{ if(v) rows.push('<dt>'+k+'</dt><dd>'+(raw?v:esc(v))+'</dd>'); };
  if(v81Short(t)!==t.title) add("名稱",t.title);
  add("負責人",P_OWN[t.owner]||t.owner);
  const b=v81Booking(t);
  let stt=t.status; if(v81Locked(t)) stt="已購買（固定資料，不在這裡變更）"; else if(t.link&&t.link.kind==="hotel"){ const h=(STATE.hotelStatus||{})[t.link.id]||{}; stt=(h.confirmed?"住宿頁：已確認":"住宿頁：未確認")+(h.paid?"・已付款":""); } else if(b) stt="預訂中心："+b.status+(b.pay?"・"+b.pay:"");
  add("狀態",stt);
  const dl=v81DL(t); if(dl) add("截止日期",pDueLabel({off:dl}));
  if(t.trip) add("旅行日期",t.trip);
  add("說明",t.desc); add("完成標準",t.crit); add("備註",t.note);
  if(t.web) add("連結",'<a href="'+esc(t.web)+'" target="_blank" rel="noopener">'+esc(t.web.replace(/^https?:\/\//,""))+'</a>',true);
  if(t.contact) add("聯絡人",t.contact);
  if(t.link&&t.link.kind==="hotel"){ const h=(DATA.hotels||[]).find(x=>x.id===t.link.id); add("預訂資料",(h?esc(h.city+"　"+(h.en||h.zh||"")):"住宿 "+esc(t.link.id))+' <button class="ghost" data-go="sub" data-sub="hotels" style="min-height:36px">打開住宿頁</button>',true); }
  if(b) add("預訂資料",esc(b.title||b.cat)+(b.bookNo?"｜編號 "+esc(b.bookNo):"")+' <button class="ghost" data-go="sub" data-sub="booking" style="min-height:36px">打開預訂中心</button>',true);
  if(t.cat==="機票與火車"&&!b&&!t.link) add("預訂資料",'<button class="ghost" data-go="sub" data-sub="booking" style="min-height:36px">打開預訂中心</button>',true);
  if(t.info&&t.cat==="包車與導遊"){ [["guide","司機或導遊"],["phone","電話"],["whatsapp","WhatsApp"],["plate","車牌"],["hours","服務時間"],["pay","付款"]].forEach(([k,l])=>{ const v=t.info[k]; if(v&&v!=="未付款") add(l,v); }); }
  if(t.link&&t.link.kind==="hall"){ const h=(DATA.halls||[]).find(x=>x.id===t.link.id); if(h) add("學習館",'<button class="ghost" data-v74nav="hall:'+esc(h.id)+'" style="min-height:36px">第 '+h.no+' 館・'+esc(h.zh)+'</button>',true); }
  const pp=t.pp?'<div class="v81-pp" role="group" aria-label="每人分別勾選"><label><input type="checkbox" data-v81pp="'+esc(t.id)+'|jun"'+(t.pp.jun?' checked':'')+'> 均大</label><label><input type="checkbox" data-v81pp="'+esc(t.id)+'|zi"'+(t.pp.zi?' checked':'')+'> 姿大</label></div>':'';
  return '<div class="v81-det">'+(rows.length?'<dl class="v81-dl">'+rows.join("")+'</dl>':'')+pp+'<div class="v81-dr">'+v81ItemMenu(t)+'</div></div>'; }
function v81ItemMenu(t){ const na=t.status==="不適用";
  return '<details class="v81-menu"><summary aria-label="更多：'+esc(v81Short(t))+'">⋯ <span style="font-size:14px;margin-left:4px">更多</span></summary><div class="v81-pop">'
   +'<button data-ptask-edit="'+esc(t.id)+'">編輯全部欄位</button>'
   +(!t.pp&&!v81Locked(t)&&!(t.link&&t.link.kind==="hotel")?'<p>狀態</p><select data-v81st="'+esc(t.id)+'" aria-label="狀態">'+P_STATUS.map(s=>'<option'+(s===t.status?' selected':'')+'>'+s+'</option>').join("")+'</select>':'')
   +'<button data-v81dup="'+esc(t.id)+'">複製</button>'
   +(v81Locked(t)?'':'<button data-v81na="'+esc(t.id)+'">'+(na?'恢復為待辦':'標為不適用（保留資料）')+'</button>')
   +(v81Locked(t)?'<p>已購買的機票是固定資料，不提供刪除。</p>':'<button class="v81-danger" data-v81del="'+esc(t.id)+'">刪除</button>')
   +'</div></details>'; }

/* ---- 頁面 ---- */
const V81_ART='<svg viewBox="0 0 160 120" role="img" aria-label="旅行水彩插畫：行李箱、護照與車票"><defs><filter id="v81wc" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></defs>'
 +'<g filter="url(#v81wc)"><ellipse cx="82" cy="66" rx="70" ry="46" fill="#E7AB45" opacity=".22"/><rect x="34" y="40" width="58" height="58" rx="10" fill="#B54708" opacity=".88"/><path d="M52 40 v-10 h22 v10" fill="none" stroke="#7A3A0A" stroke-width="4"/>'
 +'<circle cx="48" cy="58" r="7" fill="#E7AB45" opacity=".9"/><rect x="62" y="70" width="22" height="10" rx="3" fill="#FFF8EF" opacity=".85"/>'
 +'<rect x="86" y="30" width="38" height="52" rx="5" fill="#165B45" opacity=".9" transform="rotate(8 105 56)"/><circle cx="106" cy="52" r="9" fill="none" stroke="#E7AB45" stroke-width="2.5" transform="rotate(8 105 56)"/>'
 +'<path d="M96 88 h48 v20 h-48z" fill="#FFF8EF" stroke="#E7AB45" stroke-width="2" transform="rotate(-6 120 98)"/><path d="M110 90 v16" stroke="#E7AB45" stroke-dasharray="2 3" transform="rotate(-6 120 98)"/>'
 +'<path d="M20 30 q30 -22 62 -10 t64 -4" fill="none" stroke="#165B45" stroke-width="1.5" stroke-dasharray="3 4" opacity=".6"/><path d="M140 12 l8 4 l-8 4 l2 -4z" fill="#165B45" opacity=".7"/></g></svg>';
const V81_ICON={
 list:'<svg viewBox="0 0 34 34" aria-hidden="true"><rect x="5" y="4" width="24" height="27" rx="5" fill="#165B45" opacity=".16"/><path d="M10 12 l2 2 l4 -4 M10 20 l2 2 l4 -4" stroke="#165B45" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M19 13 h6 M19 21 h6" stroke="#165B45" stroke-width="2.2" stroke-linecap="round"/></svg>',
 book:'<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M4 10 h26 v5 a3 3 0 0 0 0 6 v5 h-26 v-5 a3 3 0 0 0 0 -6z" fill="#E7AB45" opacity=".5"/><path d="M13 11 v14" stroke="#B54708" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M17 15 h9 M17 19 h7" stroke="#7A4E2D" stroke-width="2" stroke-linecap="round"/></svg>',
 pack:'<svg viewBox="0 0 34 34" aria-hidden="true"><rect x="6" y="10" width="22" height="19" rx="5" fill="#B54708" opacity=".7"/><path d="M13 10 v-4 h8 v4" fill="none" stroke="#B54708" stroke-width="2.2"/><path d="M6 18 h22" stroke="#FFF8EF" stroke-width="1.6" opacity=".8"/></svg>',
 docs:'<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M9 4 h12 l6 6 v20 h-18z" fill="#165B45" opacity=".75"/><path d="M21 4 v6 h6" fill="#E7AB45"/><path d="M13 17 h10 M13 22 h8" stroke="#FFF8EF" stroke-width="2" stroke-linecap="round"/></svg>'};
function v81Entries(){ const E=[["list","待辦清單",'data-v81jump="list" aria-current="page"'],["book","預訂資料",'data-go="sub" data-sub="booking"'],["pack","行李清單",'data-go="sub" data-sub="prep"'],["docs","電子文件",'data-go="sub" data-sub="documents"']];
  return '<nav class="v81-ent" aria-label="行前準備的四大入口">'+E.map(([k,l,a])=>'<button '+a+'>'+V81_ICON[k]+'<span>'+l+'</span></button>').join("")+'</nav>'; }
function v81PageMenu(){ return '<details class="v81-menu" id="v81PageMenu"><summary aria-label="排序、篩選與更多選項">⋯</summary><div class="v81-pop">'
  +'<p>排序</p><select data-v81sort aria-label="排序方式">'+[["due","依期限"],["pri","依重要程度"],["name","依名稱"]].map(([k,l])=>'<option value="'+k+'"'+(pFilt.sort===k?' selected':'')+'>'+l+'</option>').join("")+'</select>'
  +'<p>負責人</p><select data-v81owner aria-label="負責人篩選"><option value="">全部</option>'+["jun","zi"].map(o=>'<option value="'+o+'"'+(pFilt.owner===o?' selected':'')+'>'+P_OWN[o]+'（含共同）</option>').join("")+'</select>'
  +'<p>搜尋</p><input type="search" data-v81q value="'+esc(pFilt.q||"")+'" placeholder="輸入關鍵字" aria-label="搜尋待辦">'
  +'<button data-v81onlydue>'+(v81OnlyDue?'✓ ':'')+'只看有期限的事項</button>'
  +'<button data-v81showna>'+(v81ShowNA?'隱藏不適用事項':'顯示不適用事項')+'</button>'
  +'<button data-v81expand="all">全部展開</button><button data-v81expand="none">全部收合</button>'
  +'<button data-ptask-new="1">新增事項（完整欄位）</button>'
  +'<button data-pics="1">匯出到手機行事曆（.ics）</button></div></details>'; }
function v81Inner(){ const T=v81Tasks(); const s=pStats(); const act=T.filter(pIsActive);
  const open=act.filter(t=>!pIsDone(t)), done=act.filter(pIsDone), na=T.filter(t=>!pIsActive(t));
  const filtered=open.filter(v81Filter);
  let h='';
  if(v81Undo) h+='<div class="v81-undo" role="status"><span>已刪除「'+esc(v81Short(v81Undo.t))+'」</span><button class="ghost" data-v81undo="1">復原</button></div>';
  h+='<section class="v81-prog" aria-label="完成進度"><p>已完成 <b>'+s.done+'</b> 項・還剩 <b style="color:var(--v81sf)">'+s.open+'</b> 項</p><div class="v81-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+s.pct+'" aria-label="完成率 '+s.pct+'%"><i style="width:'+s.pct+'%"></i></div></section>';
  h+='<div class="v81-tools" id="v81list">'+((pFilt.owner||pFilt.q||v81OnlyDue)?'<span class="muted" style="font-size:13px;margin-right:auto">已套用篩選</span><button class="ghost" data-v81clear="1" style="min-height:40px">清除</button>':'')+v81PageMenu()+'</div>';
  if(pEdit) h+=pForm();
  V81_GROUPS.forEach(([g,c],gi)=>{ const L=v81Sort(filtered.filter(t=>v81Grp(t)===g)); const isO=v81IsOpen(g);
    h+='<section class="v81-cat" aria-label="'+g+'"><button class="v81-ch" data-v81cat="'+g+'" aria-expanded="'+isO+'"><span class="dot" style="background:'+c+'"></span>'+g+'<span class="n">'+(L.length?L.length+' 項':'完成')+'</span><span class="chev" aria-hidden="true">›</span></button>';
    if(isO){ let last=null; h+='<div class="v81-list">';
      if(!L.length) h+='<p class="v81-empty">'+(open.some(t=>v81Grp(t)===g)?'沒有符合篩選的事項。':'這一類都完成了。')+'</p>';
      L.forEach(t=>{ const sub=v81Sub(t); if(sub&&sub!==last){ h+='<div class="v81-h4">'+esc(sub)+'</div>'; last=sub; } h+=v81Row(t); });
      h+='<div class="v81-add"><i aria-hidden="true"></i><input id="v81add-'+gi+'" data-v81addin="'+gi+'" placeholder="新增事項" aria-label="新增到'+g+'" enterkeyhint="done" autocomplete="off"><button class="ghost" data-v81add="'+gi+'">新增</button></div></div>'; }
    h+='</section>'; });
  h+='<details class="v81-fold" id="v81Done"><summary>已完成（'+done.length+'）</summary><div class="v81-list">'+(done.length?v81Sort(done).map(v81Row).join(""):'<p class="v81-empty">還沒有完成的事項。</p>')+'</div></details>';
  if(v81ShowNA) h+='<details class="v81-fold" open><summary>不適用（'+na.length+'，不計入未完成）</summary><div class="v81-list">'+(na.map(v81Row).join("")||'<p class="v81-empty">沒有。</p>')+'</div></details>';
  else if(na.length) h+='<p class="v81-note">另有 '+na.length+' 項不適用（例如果阿的交通由你們自行安排），已隱藏、不計入未完成，資料都保留。<button class="ghost" data-v81showna="1" style="min-height:36px">顯示</button></p>';
  h+='<details class="v81-fold"><summary>次要工具：行事曆、聯絡簿、重要期限</summary><div class="v81-toolgrid">'
   +[['data-ptab="calendar"','行事曆'],['data-go="sub" data-sub="contacts"','聯絡簿'],['data-ptab="milestones"','重要期限（'+(STATE.prepTasks||[]).filter(t=>t&&t.cat==="重要期限"&&pIsActive(t)&&!pIsDone(t)).length+'）'],['data-ptab="docs"','證件逐人核對'],['data-ptab="transport"','交通與住宿細節'],['data-ptab="tours"','包車與門票細節'],['data-ptab="final"','出發前 24 小時確認'],['data-pics="1"','匯出到手機行事曆']].map(([a,l])=>'<button class="ghost" '+a+'>'+l+'</button>').join("")
   +'</div></details>';
  h+='<p class="v81-note">資料只存在這台裝置；請定期到「資料安全中心」備份。本頁不會自動把尚未確認的預訂標為完成。</p>';
  return '<div id="v81Wrap">'+h+'</div>'; }
function v81Page(){ const s=pStats(); const cd=s.days>0?'距離出發 '+s.days+' 天':(s.days===0?'今天出發':'旅程期間');
  return backBar()+'<div class="v81"><div class="v81-hero"><div><h2>行前準備</h2><p class="v81-sub">'+cd+'</p></div>'+V81_ART+'</div>'+v81Entries()+v81Inner()+'</div>'; }
function v81Milestones(){ const E=v81Sort((STATE.prepTasks||[]).filter(t=>t&&t.cat==="重要期限"&&pIsActive(t)));
  return '<section class="v81-cat"><div class="v81-list" style="padding-top:8px">'+(E.map(v81Row).join("")||'<p class="v81-empty">沒有重要期限。</p>')+'</div></section><p class="v81-note">重要期限是提醒用的時間點，不計入待辦完成率，避免和對應的待辦重複計算。</p>'; }
function v81ToolPage(){ const names={calendar:"行事曆",milestones:"重要期限",docs:"證件逐人核對",transport:"交通與住宿細節",tours:"包車與門票細節",final:"出發前 24 小時確認",tasks:"待辦清單"};
  let body=''; if(pTab==="calendar") body=pCalTab(); else if(pTab==="docs") body=pDocsTab(); else if(pTab==="transport") body=pTransportTab(); else if(pTab==="tours") body=pToursTab(); else if(pTab==="final") body=pFinalTab(); else if(pTab==="milestones") body=v81Milestones(); else if(pTab==="contacts") body=pContactsTab();
  return backBar()+'<div class="v81"><div class="row" style="margin:6px 0 10px"><button class="ghost" data-ptab="tasks">‹ 待辦清單</button></div><h2>'+esc(names[pTab]||"行前準備")+'</h2><div id="v81Wrap">'+body+'</div></div>'; }
pcenterPage=function(){ if(pTab&&pTab!=="tasks") return v81ToolPage(); return v81Page(); };

/* ---- 操作 ---- */
function v81Refresh(focusId){ const w=document.getElementById("v81Wrap"); if(w&&currentSub2==="pcenter"&&(!pTab||pTab==="tasks")){ w.outerHTML=v81Inner(); if(focusId){ const f=document.getElementById(focusId); if(f) f.focus(); } } else pRerender(); }
function v81Commit(msg,focusId){ const ok=pSave(); v81Refresh(focusId); if(msg&&ok!==false) toast(msg); }
function v81Toggle(id){ const t=pTaskById(id); if(!t) return;
  if(v81Locked(t)){ toast("已購買的機票是固定資料，不會在這裡變更。"); return; }
  const done=pIsDone(t); const back=()=>t.v81prev&&t.v81prev!=="已完成"?t.v81prev:(t.link||t.cat==="機票與火車"?"待確認":"尚未處理");
  const b=v81Booking(t);
  if(t.link&&t.link.kind==="hotel"){ STATE.hotelStatus=STATE.hotelStatus||{}; STATE.hotelStatus[t.link.id]=Object.assign({},STATE.hotelStatus[t.link.id],{confirmed:!done}); if(done) pSetStatus(t,back()); else { t.v81prev=t.status; pSetStatus(t,"已完成"); } }
  else if(b){ if(done){ if(b.status==="已付款"||b.status==="已使用"){ toast("這筆預訂已付款或已使用，請到預訂中心修改狀態。"); return; } b.status="待確認"; pSetStatus(t,back()); } else { if(V81_BOOK_DONE.indexOf(b.status)<0) b.status="已預訂"; t.v81prev=t.status; pSetStatus(t,"已完成"); } }
  else if(t.pp){ const v=!done; t.pp.jun=v; t.pp.zi=v; pApplyPP(t); }
  else if(done) pSetStatus(t,back()); else { t.v81prev=t.status; pSetStatus(t,"已完成"); }
  v81Commit(done?"已移回待辦":"已完成，移到下方「已完成」"); }
function v81AddTask(gi){ const el=document.getElementById("v81add-"+gi); const name=el?el.value.trim():""; if(!name){ if(el) el.focus(); return; }
  const g=V81_GROUPS[gi][0]; const t=P("U"+Date.now().toString(36),V81_NEWCAT[g],name,"both","中","","","",{}); t.updated=pToday();
  STATE.prepTasks.push(t); v81Commit("已新增到「"+g+"」","v81add-"+gi); }
document.addEventListener("click",function(ev){ const el=ev.target.closest&&ev.target.closest("[data-v81ck],[data-v81open],[data-v81cat],[data-v81add],[data-v81del],[data-v81undo],[data-v81na],[data-v81dup],[data-v81showna],[data-v81onlydue],[data-v81expand],[data-v81clear],[data-v81jump]"); if(!el) return;
  safe(()=>{ const d=el.dataset;
    if(d.v81ck!==undefined){ v81Toggle(d.v81ck); return; }
    if(d.v81open!==undefined){ v81Det[d.v81open]=!v81Det[d.v81open]; v81Refresh(); const b=[...document.querySelectorAll('[data-v81open]')].find(x=>x.dataset.v81open===d.v81open); if(b) b.focus(); return; }
    if(d.v81cat!==undefined){ v81IsOpen(d.v81cat); if(v81Open.has(d.v81cat)) v81Open.delete(d.v81cat); else v81Open.add(d.v81cat); v81Refresh(); const b=document.querySelector('[data-v81cat="'+d.v81cat+'"]'); if(b) b.focus(); return; }
    if(d.v81add!==undefined){ v81AddTask(+d.v81add); return; }
    if(d.v81del!==undefined){ const i=STATE.prepTasks.findIndex(x=>x.id===d.v81del); if(i<0) return; const t=STATE.prepTasks[i]; STATE.prepTasks.splice(i,1); v81Undo={t,i}; delete v81Det[t.id]; v81Commit(""); return; }
    if(d.v81undo!==undefined){ if(v81Undo){ STATE.prepTasks.splice(Math.min(v81Undo.i,STATE.prepTasks.length),0,v81Undo.t); v81Undo=null; v81Commit("已復原"); } return; }
    if(d.v81na!==undefined){ const t=pTaskById(d.v81na); if(!t) return; if(t.status==="不適用") pSetStatus(t,t.v81prev&&t.v81prev!=="不適用"?t.v81prev:"尚未處理"); else { t.v81prev=t.status; pSetStatus(t,"不適用"); } v81Undo=null; v81Commit(t.status==="不適用"?"已標為不適用，資料保留":"已恢復為待辦"); return; }
    if(d.v81dup!==undefined){ const o=pTaskById(d.v81dup); if(!o) return; const c=JSON.parse(JSON.stringify(o)); c.id="U"+Date.now().toString(36); c.title=o.title+"（複本）"; c.status="尚未處理"; c.doneDate=""; c.pp=c.pp?{jun:false,zi:false}:null; c.bookingId=""; c.link=c.link&&c.link.kind==="hall"?c.link:null; c.updated=pToday(); delete c.v81prev; STATE.prepTasks.push(c); v81Commit("已複製"); return; }
    if(d.v81showna!==undefined){ v81ShowNA=!v81ShowNA; v81Refresh(); return; }
    if(d.v81onlydue!==undefined){ v81OnlyDue=!v81OnlyDue; v81Refresh(); return; }
    if(d.v81expand!==undefined){ v81Open=new Set(d.v81expand==="all"?V81_GROUPS.map(g=>g[0]):[]); v81Refresh(); return; }
    if(d.v81clear!==undefined){ pFilt.owner=""; pFilt.q=""; v81OnlyDue=false; v81Refresh(); return; }
    if(d.v81jump!==undefined){ const l=document.getElementById("v81list"); if(l) l.scrollIntoView({block:"start"}); return; }
  },"行前準備");
});
document.addEventListener("change",function(ev){ const el=ev.target; if(!el||!el.dataset) return;
  safe(()=>{ const d=el.dataset;
    if(d.v81pp!==undefined){ const [id,who]=d.v81pp.split("|"); const t=pTaskById(id); if(t&&t.pp){ t.pp[who]=el.checked; pApplyPP(t); v81Commit(""); } return; }
    if(d.v81st!==undefined){ const t=pTaskById(d.v81st); if(t){ if(el.value!=="不適用") t.v81prev=t.status; pSetStatus(t,el.value); v81Commit("狀態已更新"); } return; }
    if(d.v81sort!==undefined){ pFilt.sort=el.value; v81Refresh(); return; }
    if(d.v81owner!==undefined){ pFilt.owner=el.value; v81Refresh(); return; }
    if(d.v81q!==undefined){ pFilt.q=el.value; v81Refresh(); return; }
    /* 預訂與待辦共用狀態：住宿頁勾「已確認」、預訂中心改狀態時，同步對應的待辦 */
    if(d.hotelConfirm!==undefined){ const id=d.hotelConfirm; let n=0; (STATE.prepTasks||[]).forEach(t=>{ if(t&&t.link&&t.link.kind==="hotel"&&t.link.id===id){ if(el.checked){ if(t.status!=="已完成"){ t.v81prev=t.status; pSetStatus(t,"已完成"); n++; } } else if(t.status==="已完成"){ pSetStatus(t,t.v81prev&&t.v81prev!=="已完成"?t.v81prev:"待確認"); n++; } } }); if(n) pSave(); return; }
    if(d.bookField==="status"&&d.bookId){ const b=(STATE.bookings||[]).find(x=>x.id===d.bookId); if(!b) return; let n=0; (STATE.prepTasks||[]).forEach(t=>{ if(t&&t.bookingId===b.id){ const bd=V81_BOOK_DONE.indexOf(b.status)>-1; if(bd&&t.status!=="已完成"){ t.v81prev=t.status; pSetStatus(t,"已完成"); n++; } else if(!bd&&t.status==="已完成"){ pSetStatus(t,t.v81prev&&t.v81prev!=="已完成"?t.v81prev:"待確認"); n++; } } }); if(n) pSave(); return; }
  },"行前準備");
});
document.addEventListener("keydown",function(ev){ const el=ev.target; if(el&&el.dataset&&el.dataset.v81addin!==undefined&&ev.key==="Enter"&&!ev.isComposing){ ev.preventDefault(); safe(()=>v81AddTask(+el.dataset.v81addin),"行前準備"); } });
/* 舊的「通訊錄」分頁改到正式的聯絡簿，避免兩份介面 */
document.addEventListener("click",function(ev){ const el=ev.target.closest&&ev.target.closest('[data-pcenter-tab="contacts"],[data-ptab="contacts"]'); if(!el) return; ev.stopImmediatePropagation(); ev.preventDefault(); setTab("sub",{sub:"contacts"}); },true);
/* 一般點擊時關閉其他打開的「⋯」選單 */
document.addEventListener("click",function(ev){ const m=ev.target.closest&&ev.target.closest(".v81-menu"); document.querySelectorAll(".v81-menu[open]").forEach(x=>{ if(x!==m) x.open=false; }); });
