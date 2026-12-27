/* ===== V7.3｜Artifact 預覽相容：沙盒框架中改以「複製內容」視窗取代檔案下載 ===== */
function v73InFrame(){ try{ return window.self!==window.top; }catch(e){ return true; } }
let v73Dl=null, v73DlAsked=false;
function v73DlInit(){
  if(v73DlAsked) return;
  try{
    if(window.claude && typeof window.claude.use==="function"){
      v73DlAsked=true;
      window.claude.use("downloads").then(d=>{ v73Dl=d||null; }).catch(()=>{ v73Dl=null; });
    }
  }catch(e){}
}
setTimeout(v73DlInit,0); window.addEventListener("load",()=>setTimeout(v73DlInit,300));
function v73FileOut(fileName, text, mime){
  if(!v73InFrame()){
    try{
      const blob=new Blob([text],{type:mime||"text/plain;charset=utf-8"});
      const url=URL.createObjectURL(blob);
      const a=document.createElement("a");
      a.href=url; a.download=fileName;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),2000);
      return "download";
    }catch(e){ /* 改用複製視窗 */ }
    v73FileSheet(fileName, text); return "sheet";
  }
  /* 在 Claude 內：使用平台的下載功能（iPhone 會出現分享／儲存選單）；不可用時改為複製視窗 */
  v73DlInit();
  if(v73Dl && typeof v73Dl.save==="function"){
    v73Dl.save({filename:fileName, data:new Blob([text])}).then(r=>{
      toast(r && r.status==="delivered" ? "已送出檔案" : "已儲存檔案："+fileName);
    }).catch(err=>{
      const code=err && err.code;
      if(code==="declined") toast("已取消下載");
      else if(code==="rate_limited") toast("已有一個下載視窗開著，請稍後再試");
      else v73FileSheet(fileName, text);
    });
    return "pending";
  }
  v73FileSheet(fileName, text);
  return "sheet";
}
function v73FileSheet(fileName, text){
  let ov=document.getElementById("v73FileSheet");
  if(ov) ov.remove();
  ov=document.createElement("div");
  ov.id="v73FileSheet";
  ov.setAttribute("role","dialog"); ov.setAttribute("aria-modal","true"); ov.setAttribute("aria-labelledby","v73FsTitle");
  ov.style.cssText="position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;padding:12px;padding-bottom:calc(12px + env(safe-area-inset-bottom))";
  const kb=(new Blob([text]).size/1024).toFixed(1);
  ov.innerHTML='<div style="background:var(--card);color:var(--text);border-radius:18px;max-width:640px;width:100%;max-height:86vh;display:flex;flex-direction:column;gap:10px;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,.25)">'
    +'<h3 id="v73FsTitle" style="margin:0">'+esc(fileName)+'</h3>'
    +'<p style="margin:0;font-size:14px;color:var(--warm)">目前這個畫面無法直接下載檔案。請按「複製全部」，再貼到備忘錄或文字檔保存（約 '+kb+' KB）。</p>'
    +'<textarea readonly style="flex:1;min-height:160px;width:100%;font-size:13px;font-family:ui-monospace,Menlo,monospace;border:1px solid var(--line);border-radius:12px;padding:8px;background:var(--bg);color:var(--text)"></textarea>'
    +'<div class="row" style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap"><button type="button" data-fs="copy">複製全部</button><button type="button" data-fs="close">關閉</button></div>'
    +'</div>';
  ov.querySelector("textarea").value=text;
  ov.addEventListener("click",ev=>{
    const b=ev.target.closest("[data-fs]");
    if(ev.target===ov || (b && b.dataset.fs==="close")){ ov.remove(); return; }
    if(b && b.dataset.fs==="copy"){ copyText(text); }
  });
  document.body.appendChild(ov);
  const c=ov.querySelector('[data-fs="copy"]'); if(c) c.focus();
}
function copyText(txt){
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(()=>toast("已複製"),()=>fallbackCopy(txt));
    } else fallbackCopy(txt);
  }catch(e){ fallbackCopy(txt); }
}
function fallbackCopy(txt){
  const ta=document.createElement("textarea"); ta.value=txt; document.body.appendChild(ta);
  ta.select(); try{ document.execCommand("copy"); toast("已複製"); }catch(e){ toast("無法自動複製，請手動選取文字"); }
  ta.remove();
}
/* 照片預留區：不使用隨機網址，避免破圖與誤用其他城市照片 */
function photoSlots(city, name){
  let h="";
  for(let i=0;i<6;i++){
    h+='<div class="photo" role="img" aria-label="'+esc(name)+' 照片預留區">'+esc(name)+'<br><small>照片待新增</small></div>';
  }
  return '<div class="photos">'+h+'</div>';
}

