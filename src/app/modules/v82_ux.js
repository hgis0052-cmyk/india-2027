/* ===== V8.1 第五批：誤操作復原（刪除花費後 10 秒內可復原） ===== */
let v82Undo=null;
function v82UndoShow(msg,fn){ let el=document.getElementById("v82Undo"); if(!el){ el=document.createElement("div"); el.id="v82Undo"; el.setAttribute("role","status"); document.body.appendChild(el); }
  clearTimeout(v82Undo&&v82Undo.t); el.innerHTML='<span></span><button type="button" data-v82undo="1">復原</button>'; el.firstChild.textContent=msg; el.classList.add("on");
  v82Undo={fn:fn,t:setTimeout(v82UndoHide,10000)}; }
function v82UndoHide(){ const el=document.getElementById("v82Undo"); if(el) el.classList.remove("on"); if(v82Undo) clearTimeout(v82Undo.t); v82Undo=null; }
(function(){
  const css=document.createElement("style"); css.textContent='#v82Undo{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:60;display:none;align-items:center;justify-content:space-between;gap:10px;padding:8px 8px 8px 16px;border-radius:16px;background:#262626;color:#FFF8EF;font-size:14px;max-width:520px;margin:0 auto}#v82Undo.on{display:flex}#v82Undo button{min-height:40px;border-radius:12px;background:#E7AB45;color:#262626;border:0;font-weight:700;padding:6px 16px}body.dark #v82Undo{background:#F3E2C4;color:#262626}body:has(#v82Undo.on) #v81Fab{opacity:0;pointer-events:none}';
  document.head.appendChild(css);
  const fT=twoStepConfirm; twoStepConfirm=function(btn,key,action){
    if(typeof key==="string"&&key.indexOf("v80-exp-del-")===0){ const id=key.slice(12);
      return fT.call(this,btn,key,function(){ const E=STATE.expenses||[]; const i=E.findIndex(x=>x&&x.id===id); const old=i>-1?JSON.parse(JSON.stringify(E[i])):null; const r=action.apply(this,arguments);
        if(old&&!(STATE.expenses||[]).some(x=>x&&x.id===id)) v82UndoShow("已刪除「"+(old.name||old.cat||"這筆花費")+"」",()=>{ const E2=STATE.expenses=STATE.expenses||[]; if(E2.some(x=>x&&x.id===id)) return; E2.splice(Math.min(i,E2.length),0,old); try{ v82LMarkRestored(id); }catch(e){}
          if(saveState("已復原")===false){ E2.splice(E2.findIndex(x=>x&&x.id===id),1); showError("復原時儲存失敗，請再試一次。"); return; } rerenderCurrent(); });
        return r; }); }
    return fT.apply(this,arguments); };
  document.addEventListener("click",function(ev){ const b=ev.target.closest&&ev.target.closest("[data-v82undo]"); if(!b) return; ev.preventDefault(); const u=v82Undo; v82UndoHide(); if(u&&u.fn) u.fn(); });
})();
