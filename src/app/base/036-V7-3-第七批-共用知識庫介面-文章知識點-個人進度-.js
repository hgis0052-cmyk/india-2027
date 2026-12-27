/* ===== V7.3 第七批｜共用知識庫介面：文章知識點、個人進度、知識庫頁、每日筆記分開儲存 ===== */
const KN = Object.assign({}, KN_A, KN_B, KN_C, KN_D);
Object.assign(KIND_COLOR, {"宗教":"#A0522D","占星":"#6B5BA8","天文":"#2B6E8A","自然":"#3E7D3A","實踐":"#B5473A","現代神秘學":"#2E8BA0"});
const KN_FLAGS=[["fav","收藏"],["understood","已理解"],["review","待複習"],["ask","問導遊"]];
const KN_WHO=[["jun","均大"],["zi","姿大"],["shared","共同"]];
let KN_ART=null, KN_BACK=null;
function knArticles(){
  if(KN_ART) return KN_ART;
  const A={}, pad=n=>String(n).padStart(2,"0");
  const dayOf=dt=>{ const f=FLOW_DAYS.find(x=>x.date===dt); return f?f.day:""; };
  SOUL_SYSTEMS.forEach(s=>s.articles.forEach(a=>{ A["soul:"+a.id]={t:s.zh+"｜"+a.title,type:"靈魂之書"}; }));
  SCRIPTURES.forEach(x=>{ A["scr:"+x.id]={t:"《"+x.zh+"》",type:"經典導讀"}; });
  CROSS_TOPICS.forEach(x=>{ A["cross:"+x.id]={t:x.zh,type:"跨文化比較"}; });
  SACRED_SITES.forEach(x=>{ A["site:"+x.id]={t:x.zh,type:"神聖場域",date:x.date}; });
  A["alchemy:zone"]={t:"內在煉金術專區",type:"煉金專區"};
  Object.keys(DAILY_COURSE).forEach(k=>{ const it=DATA.itinerary.find(d=>d.id===k); A["course:"+k]={t:DAILY_COURSE[k].theme,type:"每日學習課程",date:it?it.date:""}; });
  Object.keys(HALL_V7).forEach(k=>{ const h=DATA.halls.find(x=>x.id===k); A["hall:"+k]={t:(h?"第 "+h.no+" 館・":"")+HALL_V7[k].title,type:"學習館"}; });
  BUDDHA_LESSONS.forEach(l=>{ A["buddha:"+l[0]]={t:"第 "+l[0]+" 課・"+l[1],type:"佛陀 13 課"}; });
  Object.keys(V73_DEEP).forEach(dt=>{ const g=V73_DEEP[dt], n=pad(dayOf(dt));
    if(g.jun) A["deep:"+dt+":jun"]={t:"Day "+n+" 均大｜"+g.jun.title,type:"深度靈魂文章",date:dt};
    if(g.zi) A["deep:"+dt+":zi"]={t:"Day "+n+" 姿大｜"+g.zi.title,type:"深度靈魂文章",date:dt};
    if(g.shared) A["deep:"+dt+":shared"]={t:"Day "+n+" 共同｜"+g.shared.title,type:"共同靈魂文章",date:dt}; });
  KN_ART=A; return A;
}
function knBack(){
  if(KN_BACK) return KN_BACK;
  const B={}; Object.keys(KN_LINKS).forEach(a=>KN_LINKS[a].forEach(c=>{ (B[c]=B[c]||[]).push(a); }));
  KN_BACK=B; return B;
}
/* 文章本身已有的知識點（不重寫，只加上共用 ID 與標記） */
function knOwn(id){
  let m=/^dc-(d\d\d)-(\d+)$/.exec(id); if(m){ const c=DAILY_COURSE[m[1]], x=c&&c.items[Number(m[2])-1]; return x?{t:x.t,d:x.d,k:"每日課程",src:"course:"+m[1]}:null; }
  m=/^hl-(h\d\d)-(\d+)$/.exec(id); if(m){ const v=HALL_V7[m[1]], x=v&&v.terms[Number(m[2])-1]; return x?{t:x[0],d:x[1],k:"學習館名詞",src:"hall:"+m[1]}:null; }
  m=/^(s\d\d)-k(\d+)$/.exec(id); if(m){ const s=SOUL_SYSTEMS.find(y=>y.id===m[1]), x=s&&s.knowledge[Number(m[2])-1]; return x?{t:x.t,d:"",k:x.k,src:"soul:"+s.articles[0].id}:null; }
  return null;
}
function knAllIds(){
  const out=Object.keys(KN).map(c=>"kn-"+c);
  Object.keys(DAILY_COURSE).forEach(k=>DAILY_COURSE[k].items.forEach((_,i)=>out.push("dc-"+k+"-"+(i+1))));
  Object.keys(HALL_V7).forEach(k=>(HALL_V7[k].terms||[]).forEach((_,i)=>out.push("hl-"+k+"-"+(i+1))));
  SOUL_SYSTEMS.forEach(s=>s.knowledge.forEach((_,i)=>out.push(s.id+"-k"+(i+1))));
  return out;
}
function knGet(id, who){ const k=STATE.knowledge&&STATE.knowledge[id]; return (k&&k[who||soulWho])||{}; }
function knBtns(id){
  const s=knGet(id);
  return '<div class="row kn-btns" role="group" aria-label="知識點標記（'+esc(knWhoName())+'）">'+KN_FLAGS.map(([f,l])=>'<button class="'+(s[f]?'primary':'ghost')+'" data-knx="'+esc(id)+'|'+f+'" aria-pressed="'+(!!s[f])+'">'+l+'</button>').join("")+'</div>';
}
function knWhoName(){ const w=KN_WHO.find(x=>x[0]===soulWho); return w?w[1]:"均大"; }
function knWhoBar(){ return '<div class="row" role="group" aria-label="學習進度屬於誰">'+KN_WHO.map(([k,l])=>'<button class="'+(soulWho===k?'primary':'')+'" data-knwho="'+k+'" aria-pressed="'+(soulWho===k)+'">'+l+'的進度</button>').join("")+'</div>'; }
function knProgText(ids){ const n=ids.filter(id=>knGet(id).understood).length; return knWhoName()+'已理解 '+n+' / '+ids.length; }
function knDateLabel(dt){ const f=FLOW_DAYS.find(x=>x.date===dt); return f?(Number(dt.slice(5,7))+'/'+Number(dt.slice(8,10))+'（Day '+String(f.day).padStart(2,"0")+'）'):dt; }
function knConceptExtra(c){
  const A=knArticles(), back=(knBack()[c]||[]).filter(a=>A[a]);
  const e=KN[c];
  const sites=back.filter(a=>a.indexOf("site:")===0).map(a=>'<button class="ghost kn-link" data-kngo="'+a+'">'+esc(A[a].t)+'</button>').join("");
  const dates=[...new Set(back.map(a=>A[a].date).filter(Boolean))].sort();
  const rel=(e.rel||[]).filter(r=>KN[r]).map(r=>'<button class="ghost kn-link" data-knshow="'+r+'">'+esc(KN_ZH[r])+'</button>').join("");
  const reading=back.filter(a=>a.indexOf("site:")!==0).slice(0,8).map(a=>'<button class="ghost kn-link" data-kngo="'+a+'">'+esc(A[a].type)+'：'+esc(A[a].t)+'</button>').join("");
  return '<details class="kn-more"><summary>來源・景點・日期・延伸閱讀</summary>'
    +'<p><strong>參考來源：</strong>'+(e.r||[]).map(esc).join("；")+'</p>'
    +(sites?'<p><strong>相關景點：</strong></p><div class="row">'+sites+'</div>':'')
    +(rel?'<p><strong>相關神祇與概念：</strong></p><div class="row">'+rel+'</div>':'')
    +(dates.length?'<p><strong>相關日期：</strong>'+dates.map(knDateLabel).join("、")+'</p>':'')
    +(reading?'<p><strong>延伸閱讀（本 App 內，共 '+back.length+' 篇提到）：</strong></p><div class="row">'+reading+'</div>':'')
    +'</details>';
}
function knConceptHtml(c, open){
  const e=KN[c]; if(!e) return '';
  return '<div class="kn-item" id="kni-'+c+'"><div><strong>'+esc(KN_ZH[c])+'</strong> <span class="muted" style="font-size:12px">'+esc(e.o)+'</span> '+kindTag(e.k)+'</div>'
    +'<p style="margin:6px 0;line-height:1.8">'+esc(e.d)+'</p>'+knBtns("kn-"+c)+knConceptExtra(c)+'</div>';
}
function knOwnHtml(id){
  const o=knOwn(id); if(!o) return '';
  return '<div class="kn-item"><div><strong>'+esc(o.t)+'</strong> '+kindTag(o.k)+'</div>'+(o.d?'<p style="margin:6px 0;line-height:1.8">'+esc(o.d)+'</p>':'')+knBtns(id)+'</div>';
}
function knPanel(key, ownIds, title, inlineOwn){
  ownIds=ownIds||[];
  const cs=(KN_LINKS[key]||[]).slice(0, Math.max(0, 12-ownIds.length-(inlineOwn||0)));
  const ids=ownIds.concat(cs.map(c=>"kn-"+c));
  if(!ids.length) return '';
  return '<details class="card kn-panel" data-knpanel="'+esc(key)+'"><summary><strong>'+esc(title||"本篇重要知識")+'（'+ids.length+' 項）</strong>　<span class="muted" data-knprog="'+esc(ids.join(","))+'">'+esc(knProgText(ids))+'</span></summary>'
    +'<p class="muted" style="font-size:12px">每個知識點都有固定的共用 ID：在任何一篇文章標記，其他文章與「知識庫」都會同步。均大、姿大與共同的進度分開記錄。分類標示：經典、神話、歷史、考古、哲學、宗教、現代神秘學、占星、天文、反思等。</p>'
    +knWhoBar()+ownIds.map(knOwnHtml).join("")+cs.map(c=>knConceptHtml(c)).join("")+'</details>';
}
/* ---- 知識庫頁 ---- */
let knQ="", knKindF="", knStF="", knShowN=30;
function knMatch(c){
  const e=KN[c];
  if(knKindF && e.k!==knKindF) return false;
  if(knStF){ const s=knGet("kn-"+c); if(knStF==="none"){ if(KN_FLAGS.some(([f])=>s[f])) return false; } else if(!s[knStF]) return false; }
  if(knQ){ const q=knQ.toLowerCase(); const hay=(KN_ZH[c]+" "+e.o+" "+e.d+" "+(e.r||[]).join(" ")).toLowerCase(); if(hay.indexOf(q)<0) return false; }
  return true;
}
function knStats(who){
  const ids=knAllIds(); const st={total:ids.length}; KN_FLAGS.forEach(([f])=>st[f]=0);
  ids.forEach(id=>{ const s=knGet(id,who); KN_FLAGS.forEach(([f])=>{ if(s[f]) st[f]++; }); });
  return st;
}
function subKnowledge(){
  const kinds=[...new Set(Object.values(KN).map(e=>e.k))];
  const all=Object.keys(KN).filter(knMatch);
  const ownCount=knAllIds().length-Object.keys(KN).length;
  const stats='<table class="kn-stats"><tr><th>進度</th>'+KN_FLAGS.map(([,l])=>'<th>'+l+'</th>').join("")+'</tr>'+KN_WHO.map(([w,l])=>{ const s=knStats(w); return '<tr><td>'+l+'</td>'+KN_FLAGS.map(([f])=>'<td>'+s[f]+'</td>').join("")+'</tr>'; }).join("")+'</table>';
  const flagged=knAllIds().filter(id=>id.indexOf("kn-")!==0).filter(id=>{ const s=knGet(id); return s.review||s.ask||s.fav; });
  return '<div class="card"><h2>共用知識庫</h2><p class="muted">'+Object.keys(KN).length+' 個共用知識點，連結到 '+Object.keys(KN_LINKS).length+' 篇靈性與學習文章（每篇 8～12 項；每日課程與學習館另有自己的知識點 '+ownCount+' 項，也使用固定 ID）。每篇文章的知識點，是比對該篇正文實際出現的詞彙後整理出來的，不是隨機配對。</p>'
    +stats+knWhoBar()
    +'<div class="row" style="margin-top:8px"><label style="flex:1 1 180px">搜尋<input id="knQ" type="search" value="'+esc(knQ)+'" placeholder="例如：梵、無我、黑化、Shiva"></label>'
    +'<label>分類<select id="knKind"><option value="">全部</option>'+kinds.map(k=>'<option'+(knKindF===k?' selected':'')+'>'+esc(k)+'</option>').join("")+'</select></label>'
    +'<label>標記（'+esc(knWhoName())+'）<select id="knSt"><option value="">全部</option>'+KN_FLAGS.map(([f,l])=>'<option value="'+f+'"'+(knStF===f?' selected':'')+'>'+l+'</option>').join("")+'<option value="none"'+(knStF==="none"?' selected':'')+'>尚未標記</option></select></label></div>'
    +'<div class="row"><button class="primary" data-knfilter="1">搜尋</button><button data-knfilter="clear">清除條件</button><button data-knexp="ask">匯出問導遊清單</button><button data-knexp="review">匯出待複習清單</button></div></div>'
    +'<p class="muted" role="status">找到 '+all.length+' 項'+(all.length>knShowN?'，先顯示前 '+knShowN+' 項':'')+'</p>'
    +all.slice(0,knShowN).map(c=>'<div class="card">'+knConceptHtml(c)+'</div>').join("")
    +(all.length>knShowN?'<button data-knmore="1">再顯示 30 項</button>':'')
    +(flagged.length?'<details class="card"><summary><strong>文章內其他已標記的知識點（'+esc(knWhoName())+'，'+flagged.length+' 項）</strong></summary>'+flagged.map(id=>{ const o=knOwn(id), A=knArticles(); return o?'<div class="kn-item"><div><strong>'+esc(o.t)+'</strong> '+kindTag(o.k)+'</div>'+knBtns(id)+(A[o.src]?'<button class="ghost kn-link" data-kngo="'+o.src+'">出處：'+esc(A[o.src].t)+'</button>':'')+'</div>':''; }).join("")+'</details>':'');
}
function knExport(flag){
  const lab=KN_FLAGS.find(x=>x[0]===flag)[1];
  const lines=["# "+lab+"清單（"+knWhoName()+"）","",
    "匯出時間："+new Date().toLocaleString(),""];
  knAllIds().forEach(id=>{ if(!knGet(id)[flag]) return;
    if(id.indexOf("kn-")===0){ const c=id.slice(3), e=KN[c]; lines.push("## "+KN_ZH[c]+"（"+e.o+"）｜"+e.k,"",e.d,"","參考："+(e.r||[]).join("；"),""); }
    else { const o=knOwn(id); if(o) lines.push("## "+o.t+"｜"+o.k,"",o.d||"",""); } });
  if(lines.length<=4) lines.push("（目前沒有標記為「"+lab+"」的知識點）");
  return lines.join("\n");
}
function knGo(key){
  const [type,a,b]=key.split(":");
  const scrollTo=(sel,open)=>setTimeout(()=>{ const el=document.querySelector(sel); if(el){ if(open&&el.tagName==="DETAILS") el.open=true; el.scrollIntoView({block:"start"}); } },60);
  if(type==="soul"){ soulSys=a.slice(0,3); soulArt=a; flowTab="soul"; setTab("sub",{sub:"flow"}); scrollTo('[data-soul-art="'+a+'"]',true); }
  else if(type==="scr"){ soulScr=a; flowTab="scripture"; setTab("sub",{sub:"flow"}); scrollTo("#scr-"+a,true); }
  else if(type==="cross"){ crossSel=a; flowTab="cross"; setTab("sub",{sub:"flow"}); }
  else if(type==="site"){ siteSel=a; flowTab="sites"; setTab("sub",{sub:"flow"}); }
  else if(type==="alchemy"){ flowTab="alchemy"; setTab("sub",{sub:"flow"}); }
  else if(type==="deep"){ const dt=a, w=b; const i=FLOW_DAYS.findIndex(f=>f.date===dt); if(i>=0) flowDayIdx=i; flowTab="today"; v62Mode="night"; if(w==="shared"){ flowWho="both"; v62Tab="shared"; } else { flowWho=w; v62Tab="deep73"; } setTab("sub",{sub:"flow"}); scrollTo(w==="shared"?"#hubShared":"#hubCards"); }
  else if(type==="course"){ activeDay=a; setTab("itin"); scrollTo(".dc"); }
  else if(type==="hall"){ hallOpen=a; setTab("sub",{sub:"learn"}); scrollTo("#hallCard"); }
  else if(type==="buddha"){ hallOpen="h05"; setTab("sub",{sub:"learn"}); scrollTo("#bLesson"+a,true); }
}
/* ---- 每日學習筆記：均大、姿大、共同分開儲存 ---- */
function knMigrateV73(){
  if(!STATE.dailyNotesV73||typeof STATE.dailyNotesV73!=="object") STATE.dailyNotesV73={jun:{},zi:{},shared:{}};
  ["jun","zi","shared"].forEach(w=>{ if(!STATE.dailyNotesV73[w]||typeof STATE.dailyNotesV73[w]!=="object") STATE.dailyNotesV73[w]={}; });
  if(!STATE.knowledge||typeof STATE.knowledge!=="object") STATE.knowledge={};
  const old=STATE.dailyNotes||{}; let moved=0;
  Object.keys(old).forEach(k=>{ const v=old[k]; if(typeof v==="string" && v.trim() && !STATE.dailyNotesV73.shared[k]){ STATE.dailyNotesV73.shared[k]=v; moved++; } });
  if(moved){ STATE.migrationLog=(STATE.migrationLog||[]).concat([{at:new Date().toISOString(),what:"V7.3 每日學習筆記分開儲存：原有 "+moved+" 則筆記複製到「共同」，原始資料保留在 dailyNotes"}]).slice(-50); try{ saveState(); }catch(e){} }
  return moved;
}
function knDailyNotes(did){
  const N=STATE.dailyNotesV73||{jun:{},zi:{},shared:{}};
  return '<div class="kn-notes">'+KN_WHO.map(([w,l])=>'<label class="j-field"><span>'+l+'的學習筆記</span><textarea data-dcn="'+did+'|'+w+'" placeholder="'+l+'：今天學到、想問或想記住的事">'+esc((N[w]||{})[did]||"")+'</textarea></label>').join("")
    +((STATE.dailyNotes&&STATE.dailyNotes[did])?'<p class="muted" style="font-size:12px">V7.2 原有的單一筆記已保留，並複製到「共同」欄位。</p>':'')+'</div>';
}
/* ---- 放進各類文章 ---- */
(function(){
  const ins=(h,i,x)=>i<0?h+x:h.slice(0,i)+x+h.slice(i);
  const fSoul=soulSystemPage; soulSystemPage=function(id){
    let h=fSoul(id); const s=SOUL_SYSTEMS.find(x=>x.id===id); if(!s) return h;
    const mk='<p class="muted" style="font-size:12px">本篇完'; let from=0;
    s.articles.forEach(a=>{ const i=h.indexOf(mk,from); if(i<0) return; const p=knPanel("soul:"+a.id); h=ins(h,i,p); from=i+p.length+mk.length; });
    return h; };
  const fScr=scripturePage; scripturePage=function(){
    const h=fScr(); const parts=h.split('<details class="card" id="scr-');
    return parts.map((seg,i)=>{ if(i===0) return seg; const id=seg.slice(0,seg.indexOf('"')); const j=seg.lastIndexOf('</details>'); return '<details class="card" id="scr-'+(j<0?seg:seg.slice(0,j)+knPanel("scr:"+id)+seg.slice(j)); }).join("");
  };
  const fCross=crossTopicPage; crossTopicPage=function(id){ return fCross(id)+(id?knPanel("cross:"+id):""); };
  const fSite=siteDetail; siteDetail=function(id){ return fSite(id)+knPanel("site:"+id); };
  const fAl=alchemyZonePage; alchemyZonePage=function(){ return fAl()+knPanel("alchemy:zone"); };
  const fPD=v73PersonDeep; v73PersonDeep=function(d,who){ const h=fPD(d,who); const k=who==="均大"?"jun":"zi"; const jf=v62JournalForm(k, d.date, who+"的靈魂日誌"); return ins(h,h.lastIndexOf(jf),knPanel("deep:"+d.date+":"+k)); };
  const fSD=v73SharedDeep; v73SharedDeep=function(d){ const h=fSD(d); return ins(h,h.lastIndexOf('</div>'),knPanel("deep:"+d.date+":shared")); };
  const fDC=dailyCourseHtml; dailyCourseHtml=function(d){
    let h=fDC(d); const c=DAILY_COURSE[d.id]; if(!c) return h;
    let from=0;
    c.items.forEach((x,i)=>{ const mk='<summary>'+(i+1)+'．'+esc(x.t)+'｜'; const a=h.indexOf(mk,from); if(a<0) return; const b=h.indexOf('</details>',a); if(b<0) return; const btn=knBtns("dc-"+d.id+"-"+(i+1)); h=ins(h,b,btn); from=b+btn.length; });
    h=h.replace(/<label for="dcNote">([\s\S]*?)<\/label><textarea id="dcNote"[^>]*>[\s\S]*?<\/textarea>/, (m,lab)=>'<p class="muted">'+lab+'</p>'+knDailyNotes(d.id));
    const ids=c.items.map((_,i)=>"dc-"+d.id+"-"+(i+1));
    h=h.replace('<h4>今日 10 項重要知識</h4>','<h4>今日 '+c.items.length+' 項重要知識</h4>'+knWhoBar()+'<p class="muted" data-knprog="'+ids.join(",")+'">'+esc(knProgText(ids))+'</p>');
    return ins(h,h.lastIndexOf('</div>'),knPanel("course:"+d.id,[],"與其他文章共用的知識點",c.items.length));
  };
  const fH=hallV7Html; hallV7Html=function(id){ const h=fH(id); const v=HALL_V7[id]; if(!h||!v) return h; const own=(v.terms||[]).map((_,i)=>"hl-"+id+"-"+(i+1)); return ins(h,h.lastIndexOf('</div>'),knPanel("hall:"+id,own,"本館重要知識")); };
  const fB=bLessonHtml; bLessonHtml=function(l,i,icons){ const h=fB(l,i,icons); return ins(h,h.lastIndexOf('</details>'),knPanel("buddha:"+l[0])); };
})();
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("[data-knx],[data-knwho],[data-kngo],[data-knshow],[data-knfilter],[data-knmore],[data-knexp],[data-knlib]"):null;
  if(!t) return;
  safe(()=>{
    if(t.dataset.knx){ const [id,f]=t.dataset.knx.split("|"); STATE.knowledge=STATE.knowledge||{}; const k=STATE.knowledge[id]=STATE.knowledge[id]||{}; const s=k[soulWho]=k[soulWho]||{}; s[f]=!s[f]; s.updated=new Date().toISOString(); saveState();
      document.querySelectorAll('[data-knx="'+t.dataset.knx+'"]').forEach(b=>{ b.className=s[f]?"primary":"ghost"; b.setAttribute("aria-pressed",String(!!s[f])); });
      document.querySelectorAll("[data-knprog]").forEach(p=>{ p.textContent=knProgText(p.dataset.knprog.split(",")); });
      return; }
    if(t.dataset.knwho){ soulWho=t.dataset.knwho; const y=window.scrollY; const open=[...document.querySelectorAll("details[open][data-knpanel]")].map(x=>x.dataset.knpanel); rerenderCurrent(); open.forEach(k=>{ const p=document.querySelector('details[data-knpanel="'+k+'"]'); if(p) p.open=true; }); window.scrollTo(0,y); return; }
    if(t.dataset.kngo){ knGo(t.dataset.kngo); return; }
    if(t.dataset.knshow){ knQ=KN_ZH[t.dataset.knshow]||""; knKindF=""; knStF=""; knShowN=30; setTab("sub",{sub:"knowledge"}); return; }
    if(t.dataset.knlib){ setTab("sub",{sub:"knowledge"}); return; }
    if(t.dataset.knfilter){ if(t.dataset.knfilter==="clear"){ knQ=""; knKindF=""; knStF=""; } else { knQ=(($("#knQ")||{}).value||"").trim(); knKindF=($("#knKind")||{}).value||""; knStF=($("#knSt")||{}).value||""; } knShowN=30; render("sub",{sub:"knowledge"}); return; }
    if(t.dataset.knmore){ const y=window.scrollY; knShowN+=30; render("sub",{sub:"knowledge"}); window.scrollTo(0,y); return; }
    if(t.dataset.knexp){ const f=t.dataset.knexp; const txt=knExport(f); const how=v73FileOut("JunDa_ZiDa_"+(f==="ask"?"問導遊":"待複習")+"_"+soulWho+".md", txt, "text/markdown"); if(how==="download") toast("已下載清單"); return; }
  },"知識庫");
});
document.addEventListener("keydown", function(ev){ if(ev.key==="Enter" && ev.target && ev.target.id==="knQ"){ ev.preventDefault(); const b=document.querySelector('[data-knfilter="1"]'); if(b) b.click(); } });
document.addEventListener("input", function(ev){
  const t=ev.target; if(!t||!t.dataset||!t.dataset.dcn) return;
  const [did,w]=t.dataset.dcn.split("|"); knMigrateV73(); STATE.dailyNotesV73[w][did]=t.value; saveState();
});
(function(){ const fL=subLearn; subLearn=function(){ return '<div class="card kn-entry"><h3 style="margin:0 0 4px">共用知識庫</h3><p class="muted" style="margin:0 0 8px">'+Object.keys(KN).length+' 個知識點連結學習館、每日課程、佛陀 13 課與靈性文章；均大、姿大、共同的進度分開記錄。</p><button class="primary" data-knlib="1">打開知識庫</button></div>'+fL(); }; })();
/* ---- 果阿度假村（使用者 2026-12-10 說明）：果阿交通自行安排，相關行前任務改為「不適用」 ---- */
function goaResortMigrateV73(){
  if(STATE.goaResortV73) return 0;
  const titles={T04:"3/8 前往果阿（自行安排）",T05:"3/16 果阿至新德里（自行安排）",G11:"3/8 果阿接送（自行安排）",G12:"3/8–3/16 住在果阿度假村，不安排當地交通與活動"};
  let n=0;
  (STATE.prepTasks||[]).forEach(t=>{
    if(!t||!titles[t.id]) return;
    if(["尚未處理","待確認",""].indexOf(t.status||"")<0) return;
    t.statusBeforeV73=t.status; t.status="不適用"; t.title=titles[t.id];
    t.note=(t.note?t.note+"\n":"")+"V7.3：3/8–3/16 住在果阿度假村，這段交通由你們自行安排，App 不追蹤。";
    n++;
  });
  STATE.goaResortV73=true;
  STATE.migrationLog=(STATE.migrationLog||[]).concat([{at:new Date().toISOString(),what:"V7.3 果阿度假村：把 "+n+" 項果阿交通與活動的行前任務設為「不適用」（原狀態保留在 statusBeforeV73）"}]).slice(-300);
  try{ saveState(); }catch(e){}
  return n;
}

