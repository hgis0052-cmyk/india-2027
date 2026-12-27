/* ===== V8.3 第四批｜學習專區：私人文明博物館
   1. 學習首頁改成博物館：館名與館藏、繼續參觀（含閱讀進度）、我的研究室、常設展廳（九大主題）、十二大智慧學院、24 館文明百科與佛陀課程。
   2. 真正能用的學習工具：
      畫重點——在文章裡選取一段文字，按「畫重點」；下次打開會自動標出來，也會進入複習。
      學習筆記——每篇文章都能寫（原本有筆記欄的頁面直接跳到筆記欄），研究室集中列出所有筆記，可搜尋。
      閱讀進度——依實際捲動的位置記錄百分比；要讀到最後、而且停留至少 30 秒才算讀完，打開不算讀完；也可以自己按「我讀完了」。
      複習——重點依 1、3、7、14、30、60 天的間隔排入複習；文章裡標「待複習」的知識點也會出現。
   3. 內容分別標示：歷史、神話、信仰、現代靈性詮釋（加上「旅行」），文章段落標題與神話「詮釋」段落都會標出來。
   4. 「知識關聯」改成雙向、分類列出：神祇、神話、宗教沿革、經典、文物與法器、神聖幾何與符號、芳香與神聖植物、儀式、景點、學院。
   5. 全站知識搜尋也會找到自己的筆記與重點。
   全部只存在這台裝置（隨備份一起備份），不上傳。 */
document.head.insertAdjacentHTML("beforeend",'<style id="u86Css">'
 /* 博物館首頁 */
 +'.u86-hero{padding:0;overflow:hidden}.u86-hero svg.fac{display:block;width:100%;height:auto}.u86-hero .in{padding:12px 16px 16px}'
 +'.u86-hero .ov{margin:0;font-size:11px;letter-spacing:.16em;color:#165B45;font-family:Georgia,serif}.u86-hero h2{margin:2px 0 4px;font-size:24px;line-height:1.25}.u86-hero p.s{margin:0 0 10px;font-size:13px;color:var(--ds-ink2);line-height:1.6}'
 +'.u86-cnt{display:flex;flex-wrap:wrap;gap:4px 10px;margin:0 0 10px;font-size:12px;color:var(--ds-ink2)}.u86-cnt b{color:var(--ds-ink);font-size:14px}'
 +'.u86-study{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}@media(min-width:620px){.u86-study{grid-template-columns:repeat(4,minmax(0,1fr))}}'
 +'.u86-study button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:78px;padding:10px 12px;border-radius:16px;border:1px solid var(--ds-line);background:var(--ds-surface);text-align:left;color:var(--ds-ink)}'
 +'.u86-study button b{font-size:22px;line-height:1.1;font-variant-numeric:tabular-nums;color:#165B45}.u86-study button span{font-size:14px;font-weight:600}.u86-study button small{font-size:12px;color:var(--ds-ink2);font-weight:400}.u86-study button.due b{color:var(--ds-accent)}'
 +'body.dark .u86-study button b{color:#9FD8BC}body.dark .u86-study button.due b{color:#F0B37A}'
 +'.u86-plq{display:block;font-size:11px;letter-spacing:.06em;color:#9A3C06;font-weight:700;margin:0 0 1px}body.dark .u86-plq{color:#F0B37A}'
 +'.u86-bar{height:6px;border-radius:3px;background:var(--ds-line);overflow:hidden;margin:6px 0 0}.u86-bar i{display:block;height:100%;background:#165B45;border-radius:3px}'
 /* 內容標示 */
 +'.u86-ty{display:inline-flex;align-items:center;margin:0 6px 0 0;padding:1px 8px;border-radius:10px;font-size:12px;font-weight:700;line-height:1.5;vertical-align:middle;border:1px solid;white-space:nowrap}'
 +'h3 .u86-ty,h4 .u86-ty,summary .u86-ty{margin:0 0 0 8px;font-size:11px}'
 +'.ty-h{color:#5B4636;border-color:#CDB89A;background:#F6EEE2}.ty-m{color:#6B3FA0;border-color:#D5C2EA;background:#F5F0FA}.ty-f{color:#9A3C06;border-color:#F2C9A8;background:#FFF1E6}.ty-s{color:#1F6F78;border-color:#BFDCDD;background:#E8F4F4}.ty-t{color:#165B45;border-color:#C9DCD2;background:#EEF5F1}.ty-n{color:var(--ds-ink2);border-color:var(--ds-line);background:var(--ds-surface2)}'
 +'body.dark .ty-h{color:#E2D1B8;background:#2E2A22;border-color:#5A4E3C}body.dark .ty-m{color:#D5C2EA;background:#2A2433;border-color:#4E3F66}body.dark .ty-f{color:#F0B37A;background:#33261C;border-color:#6A4A2E}body.dark .ty-s{color:#9FD8D0;background:#1E3236;border-color:#2F5459}body.dark .ty-t{color:#9FD8BC;background:#1E3A30;border-color:#2C5446}'
 +'.u86-legend{display:flex;flex-direction:column;gap:6px;font-size:13px;line-height:1.55;color:var(--ds-ink2)}.u86-legend div{display:flex;gap:6px;align-items:flex-start}'
 /* 知識關聯分組 */
 +'.u86-rel h3{margin:0 0 4px}.u86-rel .note{font-size:12px;color:var(--ds-ink2);margin:0 0 8px}.u86-rel details{border-top:1px solid var(--ds-line)}.u86-rel details:first-of-type{border-top:0}.u86-rel summary{display:flex;align-items:center;gap:8px;font-weight:600;font-size:15px}.u86-rel summary small{color:var(--ds-ink2);font-weight:400}.u86-rel .row{padding:2px 0 10px}'
 /* 閱讀工具 */
 +'.u86-pg{display:inline-flex;align-items:center;min-height:36px;padding:0 10px;border-radius:18px;font-size:13px;color:var(--ds-ink2);border:1px dashed var(--ds-line)}.u86-pg.done{color:#1E6B3A;border-style:solid;border-color:#BFDCC8;background:#EAF5EE}'
 +'mark.u86-hl{background:linear-gradient(transparent 45%,rgba(231,171,69,.55) 45%);color:inherit;padding:0 1px;border-radius:2px;cursor:pointer}body.dark mark.u86-hl{background:linear-gradient(transparent 45%,rgba(231,171,69,.4) 45%)}'
 +'#u86Bar{position:fixed;left:8px;right:8px;bottom:calc(70px + env(safe-area-inset-bottom));z-index:1100;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 14px;border-radius:18px;background:#1F2A26;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.25);font-size:14px}#u86Bar[hidden]{display:none}'
 +'#u86Bar .tx{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#u86Bar button{flex:none;min-height:44px;border-radius:14px;padding:0 14px;border:0;background:#E7AB45;color:#1F2A26;font-weight:800}#u86Bar button.g{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.35);font-weight:600}'
 +'@media(min-width:700px){#u86Bar{left:50%;right:auto;width:600px;transform:translateX(-50%)}}'
 +'.u86-end{text-align:center}.u86-end p{margin:0 0 8px;font-size:14px;color:var(--ds-ink2)}'
 /* 研究室 */
 +'.u86-tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px}.u86-tabs button{flex:none;min-height:44px;border-radius:22px;padding:0 14px}.u86-tabs button[aria-selected="true"]{background:#165B45;border-color:#165B45;color:#fff}'
 +'.u86-it{padding:12px 0;border-top:1px solid var(--ds-line)}.u86-it:first-child{border-top:0}.u86-it .h{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.u86-it .h b{font-size:15px}.u86-it .h small{font-size:12px;color:var(--ds-ink2)}'
 +'.u86-it blockquote{margin:6px 0;padding:6px 10px;border-left:4px solid #E7AB45;background:var(--ds-surface2);border-radius:0 10px 10px 0;line-height:1.7}.u86-it p.nt{margin:6px 0;white-space:pre-wrap;line-height:1.7}.u86-it .row{margin-top:6px}'
 +'.u86-rv{padding:16px}.u86-rv .src{font-size:12px;color:var(--ds-ink2)}.u86-rv blockquote{font-size:17px}'
 +'#u86Note{width:100%;min-height:160px;line-height:1.7}'
 +'</style>');

/* ---------- 基本工具 ---------- */
const U86_TY={h:["歷史","學術研究、考古與文獻記載"],m:["神話","經典與民間流傳的故事"],f:["信仰","宗教傳統內部的理解、教義與實踐"],s:["現代靈性詮釋","當代的反思與心理學讀法，不是傳統教義"],t:["旅行","與本次行程的連結"]};
function u86Ty(k,label){ const t=U86_TY[k]; return '<span class="u86-ty ty-'+(t?k:'n')+'"'+(t?' title="'+esc(t[1])+'"':'')+'>'+esc(label||(t?t[0]:k))+'</span>'; }
const U86_HEAD={"名稱與語源":"h","起源及歷史沿革":"h","所屬宗教與教派":"h","經典記載":"h","主要神話故事":"m","神祇關係及家族":"m","不同化身與形象":"m","外貌及顏色象徵":"f","手印、姿勢、武器與法器":"f","坐騎":"m","宗教思想":"f","祭祀、節日與奉獻":"f","代表性藝術作品":"h","主要神廟及朝聖地":"f","與此次印度旅行的關聯":"t","現代生命哲學反思":"s",
 "故事":"m","出處":"h","不同的版本":"h","藝術中的這個故事":"h","與本次旅行的關聯":"t","現代生命反思":"s","反思":"s",
 "3 分鐘導讀":"h","起源及形成背景":"h","歷史年代與重要事件":"h","宗教思想的變化":"f","重要經典":"h","主要神祇":"f","歷史人物":"h","宗教分支與教派":"h","宗教藝術及建築":"h","代表性考古文物":"h","不同宗教的交流與衝突":"h","相關旅行景點":"t"};
function u86MarkTy(k){ k=String(k); if(/現代|心理|榮格|反思|靈性/.test(k)) return "s"; if(/學術|歷史|考古|文獻|史料|語言/.test(k)) return "h"; if(/神話|故事/.test(k)) return "m"; if(/宗教|傳統|信仰|教義|佛教|耆那|印度教|錫克|伊斯蘭|蘇非|基督|巴哈伊|派/.test(k)) return "f"; return ""; }
function u86Day(off){ const d=new Date(); d.setDate(d.getDate()+(off||0)); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
const U86_IV=[1,3,7,14,30,60];
function u86HL(){ if(!Array.isArray(STATE.highlights)) STATE.highlights=[]; return STATE.highlights; }
function u86RP(){ if(!STATE.readProg||typeof STATE.readProg!=="object") STATE.readProg={}; return STATE.readProg; }
function u86Key(){ return typeof v81RKey==="function"?v81RKey():null; }
function u86Title(k){ const r=u86RP()[k]; if(r&&r.t) return r.t; const R=v81R(); const x=R.recent.find(y=>y.k===k)||R.fav[k]; return x&&x.t?x.t:k; }
function u86Save(msg){ return saveState(msg||"")!==false; }

/* ---------- 內容標示與知識關聯分組（作用在學習頁的最後畫面上） ---------- */
const U86_GROUPS=[["dei","神祇關係",["dei"]],["myth","神話故事",["myth"]],["tl","宗教沿革",["tl","rel","trad","per"]],["scr","經典",["scr"]],["art","文物與法器",["art","imp"]],["sym","神聖幾何與符號",["sym"]],["plt","芳香與神聖植物",["plt"]],["rit","儀式與修行",["rit"]],["pla","景點",["pla"]],["kp","知識重點",["kp"]],["ac","學院與專題",["ac","tpc"]]];
function u86Decorate(R){ let changed=false;
  /* 段落標題：標出歷史／神話／信仰／現代靈性詮釋 */
  R.querySelectorAll("h3,h4,summary strong,summary").forEach(el=>{ if(el.querySelector(".u86-ty")) return; if(el.tagName==="SUMMARY"&&el.querySelector("strong")) return;
    const t=el.textContent.replace(/\s+/g," ").trim(); const k=U86_HEAD[t]; if(k){ el.insertAdjacentHTML("beforeend",u86Ty(k)); changed=true; } });
  /* 神話「詮釋」段落裡的【宗教傳統】【學術】【現代詮釋】 */
  const tw=document.createTreeWalker(R,NodeFilter.SHOW_TEXT); const hits=[]; let n; while((n=tw.nextNode())){ if(/【[^】]{1,12}】/.test(n.nodeValue)&&!(n.parentElement&&n.parentElement.closest("textarea,button,input"))) hits.push(n); }
  hits.forEach(n=>{ const f=document.createDocumentFragment(); String(n.nodeValue).split(/(【[^】]{1,12}】)/).forEach(seg=>{ const m=/^【([^】]{1,12})】$/.exec(seg); if(m){ const s=document.createElement("span"); s.innerHTML=u86Ty(u86MarkTy(m[1])||"n",m[1]); f.appendChild(s.firstChild); } else if(seg) f.appendChild(document.createTextNode(seg)); }); n.parentNode.replaceChild(f,n); changed=true; });
  /* 知識關聯：分類、雙向 */
  const E=kdbBuild();
  R.querySelectorAll(".card > h3").forEach(h=>{ if(h.textContent.replace(/\s+/g,"").indexOf("知識關聯")!==0) return; const card=h.parentElement; const B=[...card.querySelectorAll("[data-v74ent]")]; if(B.length<4) return;
    const by={}; B.forEach(b=>{ const id=b.dataset.v74ent; const e=E[id]; const ty=e?e.type:"kp"; const g=(U86_GROUPS.find(x=>x[2].indexOf(ty)>-1)||U86_GROUPS[9])[0]; (by[g]=by[g]||[]).push(b.outerHTML); });
    const body=U86_GROUPS.filter(g=>by[g[0]]).map((g,i)=>'<details'+(i<3?' open':'')+'><summary>'+g[1]+' <small>'+by[g[0]].length+'</small></summary><div class="row">'+by[g[0]].join("")+'</div></details>').join("");
    card.classList.add("u86-rel"); card.innerHTML='<h3>雙向知識關聯（'+B.length+'）</h3><p class="note">依類別分組；這裡的每一項，在對方的頁面也會連回這裡。</p>'+body; changed=true; });
  return changed; }

/* ---------- 閱讀工具列：進度、筆記、本篇重點 ---------- */
function u86PgText(k){ const r=u86RP()[k]; if(!r) return "尚未讀"; if(r.done) return "✓ 已讀完"; return "已讀 "+Math.round((r.p||0)*100)+"%"; }
function u86Tools(k){ const n=u86HL().filter(h=>h.k===k).length; const r=u86RP()[k];
  return '<span class="u86-pg'+(r&&r.done?' done':'')+'" data-u86pg="1" role="status" aria-live="off">'+esc(u86PgText(k))+'</span><button class="ghost" data-u86note="1">✎ 筆記</button><button class="ghost" data-u86hls="1">重點（'+n+'）</button>'; }
function u86End(k){ const r=u86RP()[k]||{}; return '<section class="card u86-end u86-no" aria-label="閱讀完成"><p>'+(r.done?'這篇已讀完（'+esc(v80DT(r.doneAt||r.at||""))+'）。':'讀到這裡了嗎？讀完會記在「我的研究室」的閱讀進度。')+'</p>'
  +(r.done?'<button class="ghost" data-u86done="0">改回未讀完</button>':'<button class="primary" data-u86done="1">我讀完了</button>')+' <button class="ghost" data-v74go="u86:study">我的研究室</button></section>'; }

/* ---------- 學習頁畫面：加上工具列、內容標示、關聯分組、重點標記 ---------- */
(function(){ const fL=subLearn; subLearn=function(){ let h=fL(); const k=u86Key();
  if(!(v74View&&v74View.indexOf("u86:")===0)&&!k) return h;
  try{ const t=document.createElement("template"); t.innerHTML=h; const R=t.content; let ch=u86Decorate(R);
    if(k){ const bar=R.querySelector(".v81r-bar"); if(bar){ bar.insertAdjacentHTML("beforeend",u86Tools(k)); ch=true; } R.appendChild(document.createRange().createContextualFragment(u86End(k))); ch=true; }
    if(ch) h=[...R.childNodes].map(n=>n.nodeType===1?n.outerHTML:(n.nodeType===3?esc(n.textContent):"")).join(""); }catch(e){}
  return h; }; })();
(function(){ const fR=render; render=function(tab,opts){ const r=fR(tab,opts); if(tab==="sub") setTimeout(()=>{ u86ApplyAll(); u86TrackStart(); },0); return r; }; })();
function u86Root(){ return document.getElementById("v-sub"); }
function u86Nodes(root){ const out=[]; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){ const p=n.parentElement; if(!p||!n.nodeValue.trim()) return NodeFilter.FILTER_SKIP; if(p.closest("button,textarea,input,select,svg,script,style,.u86-no,.v81r-bar,nav,mark.u86-hl")) return NodeFilter.FILTER_REJECT; return NodeFilter.FILTER_ACCEPT; }}); let n; while((n=w.nextNode())) out.push(n); return out; }
function u86Wrap(root,text,id){ const N=u86Nodes(root); let s=""; const map=N.map(n=>{ const st=s.length; s+=n.nodeValue; return [n,st]; }); const i=s.indexOf(text); if(i<0) return false; const j=i+text.length;
  for(let x=map.length-1;x>=0;x--){ const n=map[x][0], st=map[x][1], en=st+n.nodeValue.length; if(en<=i||st>=j) continue; const a=Math.max(i,st)-st, b=Math.min(j,en)-st; let mid=n; if(b<mid.nodeValue.length) mid.splitText(b); if(a>0) mid=mid.splitText(a);
    const m=document.createElement("mark"); m.className="u86-hl"; m.dataset.u86hl=id; m.setAttribute("tabindex","0"); m.setAttribute("aria-label","重點："+text.slice(0,40)); mid.parentNode.replaceChild(m,mid); m.appendChild(mid); }
  return true; }
function u86ApplyAll(){ const k=u86Key(); const root=u86Root(); if(!k||!root) return 0; let n=0; u86HL().filter(h=>h.k===k).forEach(h=>{ if(!root.querySelector('mark[data-u86hl="'+h.id+'"]')&&u86Wrap(root,h.text,h.id)) n++; }); return n; }

/* ---------- 選取文字 → 畫重點 ---------- */
let u86Sel=null, u86SelT=null, u86Mode=null;
function u86BarEl(){ let b=document.getElementById("u86Bar"); if(!b){ b=document.createElement("div"); b.id="u86Bar"; b.hidden=true; b.setAttribute("role","toolbar"); b.setAttribute("aria-label","重點工具"); b.addEventListener("mousedown",e=>e.preventDefault()); document.body.appendChild(b); } return b; }
function u86BarShow(html,mode){ const b=u86BarEl(); b.innerHTML=html; b.hidden=false; u86Mode=mode; }
function u86BarHide(){ const b=document.getElementById("u86Bar"); if(b){ b.hidden=true; b.innerHTML=""; } u86Mode=null; }
document.addEventListener("selectionchange",function(){ clearTimeout(u86SelT); u86SelT=setTimeout(()=>{ const k=u86Key(); const root=u86Root(); const sel=window.getSelection&&window.getSelection();
  if(!k||!root||!sel||sel.isCollapsed||!sel.rangeCount){ if(u86Mode==="sel") setTimeout(()=>{ const s2=window.getSelection(); if(!s2||s2.isCollapsed){ if(u86Mode==="sel") u86BarHide(); } },700); return; }
  const r=sel.getRangeAt(0); const c=r.commonAncestorContainer; const el=c.nodeType===1?c:c.parentElement; if(!el||!root.contains(el)||el.closest("textarea,input,button,.v81r-bar,nav,.u86-no")) return;
  const raw=sel.toString(); const text=raw.replace(/\s+/g," ").trim(); if(text.length<2) return;
  const blk=x=>{ const e=x&&(x.nodeType===1?x:x.parentElement); return e?e.closest("p,li,dd,dt,blockquote,h2,h3,h4,td,div"):null; };
  u86Sel={k,text,multi:/\n/.test(raw.trim())||blk(r.startContainer)!==blk(r.endContainer),at:Date.now()};
  u86BarShow('<span class="tx">'+(u86Sel.multi?'一次請選同一段落裡的文字':'已選 '+text.length+' 字：「'+esc(text.slice(0,14))+(text.length>14?'…':'')+'」')+'</span>'+(u86Sel.multi||text.length>400?'':'<button data-u86add="1">畫重點</button>')+'<button class="g" data-u86x="1" aria-label="關閉">✕</button>',"sel"); },200); });
function u86Add(){ const s=u86Sel; if(!s||Date.now()-s.at>60000) return; if(s.multi||s.text.length>400){ toast("一次請選同一段落裡、400 字以內的文字。"); return; }
  const L=u86HL(); if(L.some(h=>h.k===s.k&&h.text===s.text)){ toast("這段已經畫過重點了"); u86BarHide(); return; }
  const h={id:"hl"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),k:s.k,t:u86Title(s.k)||v81RTitle(),text:s.text,at:new Date().toISOString(),step:0,next:u86Day(1),who:typeof soulWho!=="undefined"?soulWho:"shared"};
  if(!h.t||h.t===s.k) h.t=v81RTitle()||s.k;
  L.push(h); if(!u86Save("已畫重點，明天會出現在複習裡")){ L.pop(); return; }
  try{ window.getSelection().removeAllRanges(); }catch(e){} u86Sel=null; u86BarHide(); u86ApplyAll(); u86RefreshTools(); }
function u86HlMenu(id){ const h=u86HL().find(x=>x.id===id); if(!h) return; u86BarShow('<span class="tx">重點：「'+esc(h.text.slice(0,16))+(h.text.length>16?'…':'')+'」</span><button data-u86del="'+esc(id)+'">移除重點</button><button class="g" data-u86x="1" aria-label="關閉">✕</button>',"hl"); }
function u86Del(id){ const L=u86HL(); const i=L.findIndex(x=>x.id===id); if(i<0) return; const h=L.splice(i,1)[0]; if(!u86Save("已移除重點")){ L.splice(i,0,h); return; }
  document.querySelectorAll('mark[data-u86hl="'+id+'"]').forEach(m=>{ const p=m.parentNode; while(m.firstChild) p.insertBefore(m.firstChild,m); p.removeChild(m); p.normalize(); }); u86BarHide(); u86RefreshTools(); if(v74View==="u86:study") rerenderCurrent(); }
function u86RefreshTools(){ const k=u86Key(); if(!k) return; const b=document.querySelector("[data-u86hls]"); if(b) b.textContent="重點（"+u86HL().filter(h=>h.k===k).length+"）"; const p=document.querySelector("[data-u86pg]"); if(p){ p.textContent=u86PgText(k); p.classList.toggle("done",!!(u86RP()[k]||{}).done); } }

/* ---------- 閱讀進度：依捲動位置；讀到最後且停留 30 秒才算讀完 ---------- */
let u86Trk={k:null,t0:0,dirty:false,last:0};
function u86TrackStart(){ const k=u86Key(); if(k!==u86Trk.k){ u86Trk={k,t0:Date.now(),dirty:false,last:0}; } u86Measure(); }
function u86Measure(){ const k=u86Trk.k; if(!k||k!==u86Key()) return; const h=document.documentElement; const p=Math.min(1,(window.scrollY+window.innerHeight)/Math.max(1,h.scrollHeight));
  const R=u86RP(); const r=R[k]||(R[k]={p:0,t:v81RTitle()||k}); if(!r.t||r.t===k) r.t=v81RTitle()||k;
  if(p>(r.p||0)+0.009){ r.p=Math.round(p*100)/100; r.at=new Date().toISOString(); u86Trk.dirty=true; }
  if(!r.done&&r.p>=0.95&&Date.now()-u86Trk.t0>=30000){ r.done=true; r.doneAt=new Date().toISOString(); u86Save("已讀完：「"+String(r.t).slice(0,18)+"」"); u86Trk.dirty=false; }
  if(u86Trk.dirty&&Date.now()-u86Trk.last>15000){ u86Trk.last=Date.now(); u86Trk.dirty=false; u86Save(""); }
  u86RefreshTools(); }
window.addEventListener("scroll",function(){ if(u86Trk.k) u86Measure(); },{passive:true});
setInterval(function(){ if(u86Trk.k&&document.visibilityState==="visible") u86Measure(); },5000);
document.addEventListener("visibilitychange",function(){ if(document.visibilityState==="hidden"&&u86Trk.dirty){ u86Trk.dirty=false; u86Save(""); } });

/* ---------- 筆記：有筆記欄就跳過去；沒有就用面板寫 ---------- */
function u86NoteSid(k){ return "page:"+k; }
function u86NoteSheet(k){ const who=typeof soulWho!=="undefined"?soulWho:"shared"; const N=STATE.v74Notes||{}; const v=((N[who]||{})[u86NoteSid(k)])||"";
  let el=document.getElementById("u85Sheet"); if(!el){ el=document.createElement("div"); el.id="u85Sheet"; document.body.appendChild(el); }
  el.dataset.k="u86note"; el.innerHTML='<div class="u85-bd" data-u85close="1"></div><div class="u85-pn" role="dialog" aria-modal="true" aria-labelledby="u86NT"><div class="u85-hd"><h3 id="u86NT">筆記・'+esc(String(u86Title(k)).slice(0,20))+'</h3><button class="ghost" data-u85close="1" aria-label="關閉">✕</button></div>'
   +'<p class="muted" style="font-size:13px;margin:0 0 6px">寫給'+esc(knWhoName())+'（可在文章裡切換「誰的進度」）。會自動儲存，也會出現在「我的研究室」。</p><textarea id="u86Note" data-v74note="'+esc(who)+'|'+esc(u86NoteSid(k))+'" placeholder="這篇讓你想到什麼？想問導遊什麼？">'+esc(v)+'</textarea><p class="u85-st" id="u86NoteSt" aria-live="polite"></p></div>';
  el.hidden=false; const ta=el.querySelector("textarea"); if(ta) ta.focus(); }
function u86Note(){ const k=u86Key(); if(!k) return; const root=u86Root(); const who=typeof soulWho!=="undefined"?soulWho:"shared";
  const ta=root&&(root.querySelector('textarea[data-v74note^="'+who+'|"]')||root.querySelector("textarea[data-v74note]")||root.querySelector("textarea"));
  if(ta){ ta.scrollIntoView({block:"center",behavior:"smooth"}); setTimeout(()=>{ try{ ta.focus({preventScroll:true}); }catch(e){ ta.focus(); } },250); return; }
  u86NoteSheet(k); }

/* ---------- 我的研究室：筆記、重點、複習、閱讀進度 ---------- */
let u86Tab="notes", u86Q="", u86Who="all";
function u86SidInfo(sid){ let m;
  if((m=/^deity-(.+)$/.exec(sid))&&DEITY_PAGES[m[1]]) return {t:DEITY_PAGES[m[1]].zh,go:"deity:"+m[1],ty:"神祇"};
  if((m=/^myth-(.+)$/.exec(sid))&&MYTHS[m[1]]) return {t:MYTHS[m[1]].zh,go:"myth:"+m[1],ty:"神話"};
  if((m=/^stage-(.+)$/.exec(sid))||(m=/^tl-(.+)$/.exec(sid))){ const s=TL_STAGES.find(x=>x[0]===m[1]); if(s) return {t:s[1],go:"stage:"+s[0],ty:"宗教沿革"}; }
  { const st=TL_STAGES.find(x=>x[0]===sid); if(st) return {t:st[1],go:"stage:"+st[0],ty:"宗教沿革"}; }
  if((m=/^temple-(.+)$/.exec(sid))) return {t:"神廟導覽・"+m[1],go:"temple:"+m[1],ty:"景點"};
  if((m=/^b5topic-(.+)$/.exec(sid))&&typeof V85_TOPICS!=="undefined"){ const x=V85_TOPICS.find(y=>y.id===m[1]); if(x) return {t:x.zh,go:"b5:topic:"+x.id,ty:"專題"}; }
  if(sid==="topic-sati") return {t:"薩蒂與夏克提聖地",go:"topic:sati",ty:"專題"};
  if(sid==="phil-map") return {t:"印度哲學地圖",go:"phil",ty:"哲學"};
  if(sid==="rituals") return {t:"宗教儀式",go:"rituals",ty:"儀式"};
  if((m=/^page:(.+)$/.exec(sid))) return {t:u86Title(m[1]),read:m[1],ty:v81RKind(m[1])};
  return {t:sid,ty:"筆記"}; }
function u86AllNotes(){ const out=[]; const N=STATE.v74Notes||{};
  KN_WHO.forEach(([w,l])=>Object.keys(N[w]||{}).forEach(sid=>{ const v=N[w][sid]; if(v&&String(v).trim()){ const I=u86SidInfo(sid); out.push({who:w,wl:l,t:I.t,ty:I.ty,text:String(v),go:I.go,read:I.read}); } }));
  Object.keys(STATE.learnNotes||{}).forEach(id=>{ const v=STATE.learnNotes[id]; if(v&&String(v).trim()){ const h=(DATA.halls||[]).find(x=>x.id===id); out.push({who:"shared",wl:"共同",t:h?"第 "+h.no+" 館・"+h.zh:id,ty:"文明學習館",text:String(v),read:"hall:"+id}); } });
  Object.keys(STATE.siteNotes||{}).forEach(k=>{ const n=STATE.siteNotes[k]; if(n&&n.text&&n.text.trim()) out.push({who:"shared",wl:"現場",t:n.title||k,ty:"現場參觀"+(n.date?"・"+v81Md(n.date):""),text:n.text,day:n.date,at:n.at}); });
  Object.keys(STATE.notes||{}).forEach(id=>{ const v=STATE.notes[id]; const d=DATA.itinerary.find(x=>x.id===id); if(v&&String(v).trim()&&d) out.push({who:"shared",wl:"共同",t:"Day "+String(DATA.itinerary.indexOf(d)+1).padStart(2,"0")+"・"+d.city,ty:"每日筆記",text:String(v),day:d.date}); });
  return out; }
function u86Open(x){ return x.go?'data-v74go="'+esc(x.go)+'"':x.read?'data-v81read="'+esc(x.read)+'"':x.day?'data-u86day="'+esc(x.day)+'"':'data-go="sub" data-sub="notes"'; }
function u86Match(s){ const q=u86Q.trim().toLowerCase(); return !q||String(s).toLowerCase().indexOf(q)>-1; }
function u86KpText(id){ let m;
  if((m=/^myp-(.+)-(\d+)$/.exec(id))&&MYTHS[m[1]]) return {t:MYTHS[m[1]].points[m[2]-1],src:MYTHS[m[1]].zh,go:"myth:"+m[1]};
  if((m=/^dpp-(.+)-(\d+)$/.exec(id))&&DEITY_PAGES[m[1]]) return {t:DEITY_PAGES[m[1]].points[m[2]-1],src:DEITY_PAGES[m[1]].zh,go:"deity:"+m[1]};
  if((m=/^tlp-(.+)-(\d+)$/.exec(id))&&TL_FULL[m[1]]){ const s=TL_STAGES.find(x=>x[0]===m[1]); return {t:TL_FULL[m[1]].points[m[2]-1],src:s?s[1]:m[1],go:"stage:"+m[1]}; }
  if((m=/^tpp-sati-(\d+)$/.exec(id))&&typeof SATI_TOPIC!=="undefined") return {t:SATI_TOPIC.points[m[1]-1],src:"薩蒂與夏克提聖地",go:"topic:sati"};
  if((m=/^(?:dp|dc|my|tg|kn)-(.+)$/.exec(id))){ const c=m[1]; if(DEITY_PAGES[c]) return {t:DEITY_PAGES[c].core,src:DEITY_PAGES[c].zh,go:"deity:"+c}; if(MYTHS[c]) return {t:MYTHS[c].core,src:MYTHS[c].zh,go:"myth:"+c}; if(KN[c]) return {t:KN[c].d,src:KN_ZH[c]||c,ent:"kn:"+c}; }
  if((m=/^tl-(.+)$/.exec(id))){ const s=TL_STAGES.find(x=>x[0]===m[1]); if(s) return {t:s[5],src:s[1],go:"stage:"+s[0]}; }
  if(KN[id]) return {t:KN[id].d,src:KN_ZH[id]||id,ent:"kn:"+id};
  return null; }
function u86KpReview(){ const K=STATE.knowledge||{}; const w=typeof soulWho!=="undefined"?soulWho:"jun"; return Object.keys(K).filter(id=>K[id]&&K[id][w]&&K[id][w].review).map(id=>Object.assign({id},u86KpText(id)||{})).filter(x=>x.t); }
function u86Due(){ const today=u86Day(0); return u86HL().filter(h=>String(h.next||"")<=today); }
function u86Stats(){ const R=u86RP(); const ks=Object.keys(R); return {notes:u86AllNotes().length,hl:u86HL().length,fav:Object.keys(v81R().fav).length,due:u86Due().length+u86KpReview().length,done:ks.filter(k=>R[k].done).length,reading:ks.filter(k=>!R[k].done&&R[k].p>0).length}; }
function u86Study(){ const S=u86Stats(); const tab=(k,l,n)=>'<button role="tab" aria-selected="'+(u86Tab===k)+'" data-u86tab="'+k+'">'+l+'（'+n+'）</button>';
  let body="";
  if(u86Tab==="notes"){ const L=u86AllNotes().filter(x=>(u86Who==="all"||x.who===u86Who)&&u86Match(x.t+" "+x.text));
    body='<div class="row" role="group" aria-label="誰的筆記">'+[["all","全部"]].concat(KN_WHO).map(([k,l])=>'<button class="'+(u86Who===k?'primary':'ghost')+'" data-u86who="'+k+'" aria-pressed="'+(u86Who===k)+'">'+l+'</button>').join("")+'</div>'
     +(L.length?L.map(x=>'<div class="u86-it"><div class="h"><b>'+esc(x.t)+'</b><small>'+esc(x.ty)+'・'+esc(x.wl)+'</small></div><p class="nt">'+esc(x.text)+'</p><div class="row"><button class="ghost" '+u86Open(x)+'>打開原文</button></div></div>').join(""):'<p class="muted">'+(u86Q?'沒有符合的筆記。':'還沒有筆記。文章上方的「✎ 筆記」、神祇與神話頁的「個人心得」、景點的現場參觀模式，寫下的都會集中在這裡。')+'</p>'); }
  else if(u86Tab==="hl"){ const L=u86HL().filter(h=>u86Match(h.t+" "+h.text)).slice().sort((a,b)=>String(b.at).localeCompare(String(a.at)));
    body=(L.length?L.map(h=>'<div class="u86-it"><div class="h"><b>'+esc(h.t)+'</b><small>'+esc(v80DT(h.at))+'・下次複習 '+esc(v81Md(h.next))+'</small></div><blockquote>'+esc(h.text)+'</blockquote><div class="row"><button class="ghost" data-v81read="'+esc(h.k)+'">打開原文</button><button class="ghost" data-u86del="'+esc(h.id)+'">移除</button></div></div>').join(""):'<p class="muted">'+(u86Q?'沒有符合的重點。':'還沒有重點。在文章裡長按選取一段文字，下方會出現「畫重點」。')+'</p>'); }
  else if(u86Tab==="review"){ const D=u86Due(), K=u86KpReview();
    body='<p class="muted" style="font-size:13px">重點依 1、3、7、14、30、60 天的間隔複習：按「記得了」就拉長間隔，按「再看一次」明天再出現。文章裡標「待複習」的知識點也在這裡（'+esc(knWhoName())+'的）。</p>'
     +(D.length?D.map(h=>'<div class="u86-it u86-rv"><div class="src">'+esc(h.t)+'・第 '+((h.step||0)+1)+' 次複習</div><blockquote>'+esc(h.text)+'</blockquote><div class="row"><button class="primary" data-u86rv="'+esc(h.id)+'|ok">記得了</button><button class="ghost" data-u86rv="'+esc(h.id)+'|again">再看一次</button><button class="ghost" data-v81read="'+esc(h.k)+'">打開原文</button></div></div>').join(""):'<p class="muted">今天沒有到期的重點。'+(u86HL().length?'下一次複習：'+esc(v81Md(u86HL().map(h=>h.next).sort()[0]))+'。':'')+'</p>')
     +(K.length?'<h3 style="margin:16px 0 4px">標為「待複習」的知識點（'+K.length+'）</h3>'+K.map(x=>'<div class="u86-it"><div class="h"><b>'+esc(x.src||"")+'</b></div><p class="nt">'+esc(x.t)+'</p><div class="row"><button class="primary" data-u86kp="'+esc(x.id)+'|ok">記得了</button><button class="ghost" '+(x.go?'data-v74go="'+esc(x.go)+'"':'data-v74ent="'+esc(x.ent||"")+'"')+'>打開原文</button></div></div>').join(""):''); }
  else { const R=u86RP(); const ks=Object.keys(R).filter(k=>R[k]&&(R[k].p>0||R[k].done)&&u86Match(R[k].t||k)).sort((a,b)=>String(R[b].at||R[b].doneAt||"").localeCompare(String(R[a].at||R[a].doneAt||"")));
    body='<p class="muted" style="font-size:13px">依實際讀到的位置記錄；讀到最後並停留 30 秒以上才算讀完，只打開不算。</p>'
     +(ks.length?ks.map(k=>{ const r=R[k]; return '<div class="u86-it"><div class="h"><b>'+esc(r.t||k)+'</b><small>'+esc(v81RKind(k))+'・'+(r.done?'已讀完':'讀到 '+Math.round((r.p||0)*100)+'%')+'</small></div><div class="u86-bar" aria-hidden="true"><i style="width:'+(r.done?100:Math.round((r.p||0)*100))+'%"></i></div><div class="row"><button class="ghost" data-v81read="'+esc(k)+'">'+(r.done?'再讀一次':'繼續讀')+'</button></div></div>'; }).join(""):'<p class="muted">還沒有閱讀紀錄。</p>'); }
  return v74Back().replace(/<button class="ghost fav"[^>]*>[^<]*<\/button>/,"")+'<div class="card"><h2 style="margin:0 0 4px">我的研究室</h2><p class="muted" style="font-size:13px;margin:0 0 8px">筆記、重點、複習與閱讀進度都只存在這台裝置，會隨「資料安全中心」的備份一起備份。</p>'
   +'<input id="u86Q" type="search" value="'+esc(u86Q)+'" placeholder="搜尋筆記、重點或文章名稱" aria-label="搜尋我的研究室" autocomplete="off">'
   +'<div class="u86-tabs" role="tablist" aria-label="研究室分類">'+tab("notes","筆記",S.notes)+tab("hl","重點",S.hl)+tab("review","今日複習",S.due)+tab("prog","閱讀進度",S.done+S.reading)+'</div><div id="u86Body">'+body+'</div></div>'; }
(function(){ const fV=v74Render; v74Render=function(){ if(v74View==="u86:study") return u86Study(); return fV(); }; })();
(function(){ const fK=v81RKey; v81RKey=function(){ if(typeof v74View!=="undefined"&&v74View&&v74View.indexOf("u86:")===0&&typeof currentSub2!=="undefined"&&currentSub2==="learn"&&!hallOpen) return null; return fK(); }; })();

/* ---------- 博物館首頁 ---------- */
const U86_FAC='<svg class="fac" viewBox="0 0 600 190" role="img" aria-label="私人文明博物館的入口插畫"><defs><linearGradient id="u86sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7E3C3"/><stop offset="1" stop-color="#FFF8EF"/></linearGradient></defs><rect width="600" height="190" fill="url(#u86sky)"/>'
 +'<circle cx="490" cy="46" r="22" fill="#E7AB45" opacity=".55"/><path d="M0 170 H600 V190 H0Z" fill="#EAD3AE"/><path d="M60 160 H540 V170 H60Z" fill="#D9BE94"/><path d="M80 150 H520 V160 H80Z" fill="#E6CFA8"/>'
 +'<path d="M120 150 V88 H480 V150Z" fill="#FBF1E1" stroke="#9A3C06" stroke-width="2"/><path d="M110 88 H490 V78 H110Z" fill="#165B45"/>'
 +'<path d="M250 78 C250 40 270 24 300 14 C330 24 350 40 350 78Z" fill="#FBF1E1" stroke="#9A3C06" stroke-width="2"/><path d="M300 14 V2" stroke="#9A3C06" stroke-width="2"/><circle cx="300" cy="2" r="2.5" fill="#E7AB45"/>'
 +'<path d="M150 78 C150 58 162 50 175 46 C188 50 200 58 200 78Z" fill="#FBF1E1" stroke="#9A3C06" stroke-width="1.6"/><path d="M400 78 C400 58 412 50 425 46 C438 50 450 58 450 78Z" fill="#FBF1E1" stroke="#9A3C06" stroke-width="1.6"/>'
 +[150,205,260,315,370,425].map((x,i)=>'<path d="M'+(x+8)+' 150 V114 C'+(x+8)+' 100 '+(x+18)+' 94 '+(x+25)+' 92 C'+(x+32)+' 94 '+(x+42)+' 100 '+(x+42)+' 114 V150Z" fill="'+(i===2||i===3?'#165B45':'#F2DFC2')+'" opacity="'+(i===2||i===3?'.9':'1')+'" stroke="#9A3C06" stroke-width="1.2"/>').join("")
 +'<path d="M288 150 V118 C288 106 296 100 300 98 C304 100 312 106 312 118 V150Z" fill="#E7AB45" opacity=".85"/>'
 +'<text x="300" y="72" text-anchor="middle" font-size="12" font-family="Georgia,serif" letter-spacing="3" fill="#FBF1E1">MUSEUM</text></svg>';
(function(){ const fH=v81LearnHome; v81LearnHome=function(legacy){ const h=fH(legacy); try{ const t=document.createElement("template"); t.innerHTML=h; const R=t.content;
  const nD=Object.keys(DEITY_PAGES).length, nM=Object.keys(MYTHS).length, nT=TL_STAGES.length, nS=SCRIPTURES.length, nK=Object.keys(KN).length; const S=u86Stats();
  const hero=R.querySelector(".v81l-hero"); if(hero){ const f=hero.querySelector("form"); const nh=document.createElement("section"); nh.className="card v81l-hero u86-hero";
    nh.innerHTML=U86_FAC+'<div class="in"><p class="ov">PRIVATE MUSEUM OF CIVILIZATIONS</p><h2>均大♾️姿大 私人文明博物館</h2><p class="s">九大主題展廳・十二大智慧學院・24 館文明百科・佛陀課程。所有展品共用同一份資料，互相連結。</p>'
     +'<div class="u86-cnt" aria-label="館藏"><span><b>'+nD+'</b> 位神祇</span><span><b>'+nM+'</b> 則神話</span><span><b>'+nT+'</b> 個歷史階段</span><span><b>'+nS+'</b> 部經典</span><span><b>'+nK+'</b> 個知識點</span></div></div>';
    if(f) nh.querySelector(".in").appendChild(f); hero.replaceWith(nh); }
  const cont=R.querySelector(".v81l-cont"); if(cont){ const kb=cont.querySelector("[data-v81read]"); const k=kb&&kb.dataset.v81read; const r=k&&u86RP()[k]; const m=cont.querySelector(".m"); const kk=cont.querySelector(".k"); if(kk) kk.textContent="繼續參觀"; if(r&&m) m.insertAdjacentHTML("afterend",'<div class="u86-bar" aria-label="'+(r.done?'已讀完':'讀到 '+Math.round(r.p*100)+'%')+'"><i style="width:'+(r.done?100:Math.round(r.p*100))+'%"></i></div>'); }
  const study=document.createElement("div"); study.innerHTML='<div class="v81l-sec"><h3>我的研究室</h3><span></span><small>只存在這台裝置</small></div><nav class="u86-study" aria-label="我的研究室">'
    +'<button data-u86go="notes"><b>'+S.notes+'</b><span>學習筆記</span><small>心得、導遊回答、現場筆記</small></button>'
    +'<button data-u86go="hl"><b>'+S.hl+'</b><span>畫重點</span><small>選取文字就能畫</small></button>'
    +'<button data-u86go="review" class="'+(S.due?'due':'')+'"><b>'+S.due+'</b><span>今日複習</span><small>'+(S.due?'有到期的重點':'目前沒有到期')+'</small></button>'
    +'<button data-u86go="prog"><b>'+S.done+'</b><span>已讀完</span><small>閱讀中 '+S.reading+' 篇</small></button></nav>';
  const after=cont||R.querySelector(".v81l-hero"); if(after) after.after(...study.childNodes);
  R.querySelectorAll(".v81l-sec h3").forEach(x=>{ const t=x.textContent.trim(); if(t==="主題") x.textContent="常設展廳・九大主題"; if(t==="十二大智慧學院") x.textContent="十二大智慧學院"; if(t==="我的閱讀") x.textContent="我的閱讀・收藏"; });
  R.querySelectorAll(".v81l-cat").forEach((c,i)=>{ const b=c.querySelector("b"); if(b) b.insertAdjacentHTML("beforebegin",'<span class="u86-plq">第 '+(i+1)+' 展廳</span>'); });
  R.querySelectorAll("details.v81l-fold > summary").forEach(s=>{ if(/文明學習館（24 館・佛陀 13 課）/.test(s.textContent)) s.textContent="24 館文明百科・佛陀 13 課（文明學習館）"; });
  const lg=document.createElement("section"); lg.className="card"; lg.setAttribute("aria-label","內容標示說明"); lg.innerHTML='<h3 style="margin:0 0 8px">展品說明牌：內容怎麼分</h3><div class="u86-legend">'+["h","m","f","s"].map(k=>'<div>'+u86Ty(k)+'<span>'+esc(U86_TY[k][1])+'</span></div>').join("")+'</div><p class="muted" style="font-size:12px;margin:8px 0 0">同一位神祇或同一個故事，常同時有這幾種說法；文章段落標題與神話的「詮釋」都會標出來，避免把現代詮釋當成經典原文。</p>';
  const folds=R.querySelectorAll("details.v81l-fold"); if(folds.length) folds[folds.length-1].before(lg); else R.appendChild(lg);
  return [...R.childNodes].map(n=>n.nodeType===1?n.outerHTML:(n.nodeType===3?esc(n.textContent):"")).join(""); }catch(e){ return h; } }; })();

/* ---------- 全站搜尋：也找自己的筆記與重點 ---------- */
(function(){ const fR=v85ResHtml; v85ResHtml=function(q){ let h=fR(q); const s=String(q||"").trim().toLowerCase(); if(!s) return h;
  const N=u86AllNotes().filter(x=>(x.t+" "+x.text).toLowerCase().indexOf(s)>-1).slice(0,6), H=u86HL().filter(x=>(x.t+" "+x.text).toLowerCase().indexOf(s)>-1).slice(0,6);
  if(!N.length&&!H.length) return h;
  return '<div class="card" style="margin:0 0 10px;padding:10px 12px"><b>我的筆記與重點（'+(N.length+H.length)+'）</b>'+H.map(x=>'<div class="u86-it"><div class="h"><span class="v85-tag">重點</span><b>'+esc(x.t)+'</b></div><blockquote>'+esc(x.text)+'</blockquote><button class="kn-link" data-v81read="'+esc(x.k)+'">打開</button></div>').join("")
   +N.map(x=>'<div class="u86-it"><div class="h"><span class="v85-tag">筆記</span><b>'+esc(x.t)+'</b><small>'+esc(x.wl)+'</small></div><p class="nt">'+esc(x.text.slice(0,120))+(x.text.length>120?'…':'')+'</p><button class="kn-link" '+u86Open(x)+'>打開</button></div>').join("")+'</div>'+h; }; })();

/* ---------- 事件 ---------- */
document.addEventListener("click",function(ev){ const t=ev.target.closest?ev.target.closest("[data-u86add],[data-u86x],[data-u86del],[data-u86note],[data-u86hls],[data-u86done],[data-u86tab],[data-u86who],[data-u86go],[data-u86rv],[data-u86kp],[data-u86day],mark.u86-hl"):null; if(!t) return;
  safe(()=>{
    if(t.matches("mark.u86-hl")){ u86HlMenu(t.dataset.u86hl); return; }
    if(t.dataset.u86add!==undefined){ ev.preventDefault(); u86Add(); return; }
    if(t.dataset.u86x!==undefined){ u86BarHide(); try{ window.getSelection().removeAllRanges(); }catch(e){} return; }
    if(t.dataset.u86del!==undefined){ u86Del(t.dataset.u86del); return; }
    if(t.dataset.u86note!==undefined){ u86Note(); return; }
    if(t.dataset.u86hls!==undefined){ const k=u86Key(); const L=u86HL().filter(h=>h.k===k); if(!L.length){ toast("這篇還沒有重點。長按選取一段文字，下方會出現「畫重點」。"); return; } const m=document.querySelector('mark[data-u86hl="'+L[0].id+'"]'); if(m){ m.scrollIntoView({block:"center",behavior:"smooth"}); u86HlMenu(L[0].id); } else { u86Tab="hl"; v74Open("u86:study"); } return; }
    if(t.dataset.u86done!==undefined){ const k=u86Key(); if(!k) return; const R=u86RP(); const r=R[k]||(R[k]={p:0,t:v81RTitle()||k}); const on=t.dataset.u86done==="1"; const prev=JSON.stringify(r);
      if(on){ r.done=true; r.doneAt=new Date().toISOString(); r.manual=true; r.p=Math.max(r.p||0,1); } else { delete r.done; delete r.doneAt; delete r.manual; }
      if(!u86Save(on?"已標為讀完":"已改回未讀完")){ R[k]=JSON.parse(prev); return; } const y=window.scrollY; rerenderCurrent(); window.scrollTo(0,y); return; }
    if(t.dataset.u86tab!==undefined){ u86Tab=t.dataset.u86tab; rerenderCurrent(); return; }
    if(t.dataset.u86who!==undefined){ u86Who=t.dataset.u86who; rerenderCurrent(); return; }
    if(t.dataset.u86go!==undefined){ u86Tab=t.dataset.u86go; v74Open("u86:study"); return; }
    if(t.dataset.u86rv!==undefined){ const [id,a]=t.dataset.u86rv.split("|"); const h=u86HL().find(x=>x.id===id); if(!h) return; const prev=[h.step,h.next];
      if(a==="ok"){ h.step=Math.min((h.step||0)+1,U86_IV.length-1); h.next=u86Day(U86_IV[h.step]); } else { h.step=0; h.next=u86Day(1); }
      h.lastReview=new Date().toISOString(); if(!u86Save(a==="ok"?"下次複習："+v81Md(h.next):"明天再複習一次")){ h.step=prev[0]; h.next=prev[1]; return; } rerenderCurrent(); return; }
    if(t.dataset.u86kp!==undefined){ const [id]=t.dataset.u86kp.split("|"); const s=knState(id); const prev=[s.understood,s.review]; s.understood=true; s.review=false;
      if(!u86Save("已標為理解")){ s.understood=prev[0]; s.review=prev[1]; return; } rerenderCurrent(); return; }
    if(t.dataset.u86day!==undefined){ v80SetDate(t.dataset.u86day); setTab("itin"); return; }
  },"學習"); });
document.addEventListener("keydown",function(ev){ if((ev.key==="Enter"||ev.key===" ")&&ev.target&&ev.target.matches&&ev.target.matches("mark.u86-hl")){ ev.preventDefault(); u86HlMenu(ev.target.dataset.u86hl); } if(ev.key==="Escape"&&u86Mode) u86BarHide(); });
document.addEventListener("input",function(ev){ const t=ev.target; if(!t) return;
  if(t.id==="u86Q"){ u86Q=t.value; const b=document.getElementById("u86Body"); if(b){ const pos=t.selectionStart; const tmp=document.createElement("template"); tmp.innerHTML=u86Study(); const nb=tmp.content.querySelector("#u86Body"); if(nb) b.innerHTML=nb.innerHTML; try{ t.setSelectionRange(pos,pos); }catch(e){} } return; }
  if(t.id==="u86Note"){ const st=document.getElementById("u86NoteSt"); if(st) st.textContent=(typeof v80Save!=="undefined"&&v80Save.state==="failed")?"⚠ 沒有存成功：請先複製文字，到「資料安全中心」看原因。":"已自動儲存 "+v80HM(new Date().toISOString()); } });
/* 換頁時收起重點工具列 */
(function(){ const fS=setTab; setTab=function(a,b){ u86BarHide(); return fS(a,b); }; })();
