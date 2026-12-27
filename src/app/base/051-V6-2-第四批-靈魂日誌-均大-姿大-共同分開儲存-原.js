/* ===== V6.2 第四批 · 靈魂日誌（均大／姿大／共同分開儲存）、原創象徵插畫與紀念冊匯出 ===== */
const J_FIELDS=[["feel","今天最深刻的感受"],["understand","今天我重新理解了什麼？"],["thanks","今天我想感謝什麼？"],["release","今天我願意放下什麼？"],["unanswered","今天我有哪些尚未解答的問題？"],["toPartner","今天我想對另一半說什麼？"],["future","今天想留給未來自己的一句話。"],["mood","心情（自由填寫）"],["actual","實際感受"],["travel","旅行心得"],["photo","照片說明（只記錄文字說明，不嵌入圖片）"]];
function jStore(){
  if(!STATE.flowJournal||typeof STATE.flowJournal!=="object") STATE.flowJournal={};
  ["jun","zi","shared"].forEach(k=>{ if(!STATE.flowJournal[k]||typeof STATE.flowJournal[k]!=="object") STATE.flowJournal[k]={}; });
  return STATE.flowJournal;
}
function mergeFlowJournal(a,b){
  const out={}; a=a||{}; b=b||{};
  ["jun","zi","shared"].forEach(k=>{
    out[k]=Object.assign({}, (a[k]&&typeof a[k]==="object")?a[k]:{});
    const bk=(b[k]&&typeof b[k]==="object")?b[k]:{};
    Object.keys(bk).forEach(dt=>{ out[k][dt]=Object.assign({}, out[k][dt]||{}, bk[dt]||{}); });
  });
  return out;
}
function v62JournalForm(who, date, title){
  const e=(jStore()[who]||{})[date]||{};
  const fields=(typeof J_GROUPS!=="undefined"?J_GROUPS.map(([g,ks],gi)=>'<details class="j-group"'+(gi===0||ks.some(k=>e[k])?' open':'')+'><summary><strong>'+esc(g)+'</strong></summary>'+ks.map(k=>jFieldHtml(who,date,e,k)).join("")+'</details>').join(""):"")
    +'<details class="j-group"'+(J_FIELDS.some(([k])=>e[k])?' open':'')+'><summary>V6.2 原有欄位（保留）</summary>'+J_FIELDS.map(([k,l])=>'<label class="j-field"><span>'+esc(l)+'</span><textarea rows="2" data-jw="'+who+'" data-jd="'+date+'" data-jk="'+k+'">'+esc(e[k]||"")+'</textarea></label>').join("")+'</details>';
  return '<div class="card flow-card j-card"><h3>'+esc(title)+'</h3><p class="muted">可以留白，不回答任何不想回答的問題。日誌只保存在這台裝置的瀏覽器中，預設不公開。</p>'+fields
    +'<p class="muted" id="jSaved-'+who+'-'+date+'" aria-live="polite"></p></div>';
}
let jTimer=null;
document.addEventListener("input", function(ev){
  const t=ev.target;
  if(!t||!t.dataset||!t.dataset.jw) return;
  const who=t.dataset.jw, date=t.dataset.jd, key=t.dataset.jk, val=String(t.value).slice(0,4000);
  safe(()=>{
    const J=jStore();
    J[who][date]=Object.assign({}, J[who][date]||{});
    J[who][date][key]=val;
    if(jTimer) clearTimeout(jTimer);
    jTimer=setTimeout(()=>{
      if(saveState("")){
        const m=document.getElementById("jSaved-"+who+"-"+date);
        if(m) m.textContent="已儲存於本機（"+new Date().toLocaleTimeString("zh-TW")+"）";
      }
    },400);
  },"靈魂日誌");
});

/* ----- 原創象徵插畫（SVG，內嵌路徑，不依賴其他頁面的符號） ----- */
const V64_PH={"新月附近":[0,"r"],"眉月（盈）":[0.12,"r"],"上弦附近":[0.5,"r"],"盈凸月":[0.8,"r"],"滿月":[1,"r"],"虧凸月":[0.8,"l"],"下弦附近":[0.5,"l"],"殘月":[0.12,"l"]};
function v64Moon(cx,cy,r,label){
  const p=V64_PH[label]||[0,"r"], f=p[0], side=p[1];
  const k=(Math.abs(1-2*f)*r).toFixed(2);
  let lit="";
  if(f===1) lit='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#E7AB45"/>';
  else if(f>0) lit='<path fill="#E7AB45" d="M'+cx+' '+(cy-r)+' A'+r+' '+r+' 0 0 1 '+cx+' '+(cy+r)+' A'+k+' '+r+' 0 0 '+(f<0.5?0:1)+' '+cx+' '+(cy-r)+'Z"/>';
  const inner='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#F3E6CF" stroke="#B54708" stroke-width="1.5"/>'+lit;
  return side==="l" ? '<g transform="translate('+(2*cx)+',0) scale(-1,1)">'+inner+'</g>' : inner;
}
function v64Sun(cx,cy,r){
  let rays="";
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4, c=Math.cos(a), s=Math.sin(a);
    rays+='<line x1="'+(cx+c*(r+8)).toFixed(1)+'" y1="'+(cy+s*(r+8)).toFixed(1)+'" x2="'+(cx+c*(r+18)).toFixed(1)+'" y2="'+(cy+s*(r+18)).toFixed(1)+'" stroke="#E7AB45" stroke-width="4" stroke-linecap="round"/>';
  }
  return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#E7AB45"/>'+rays;
}
function v64Motif(kind){
  if(kind==="mandala") return '<g fill="none" stroke="#165B45" stroke-width="2"><circle cx="300" cy="120" r="96"/><circle cx="300" cy="120" r="70"/><circle cx="300" cy="120" r="40"/><path d="M300 24v192M204 120h192M228 48l144 144M372 48L228 192"/></g><circle cx="300" cy="120" r="10" fill="#B54708"/>';
  if(kind==="lotus") return '<g transform="translate(262,52) scale(3)"><path fill="#B54708" d="M32 52C20 44 14 32 16 20c8 6 12 14 16 20 4-6 8-14 16-20 2 12-4 24-16 32z"/><path fill="#E7AB45" opacity=".7" d="M32 40C24 34 22 24 32 10c10 14 8 24 0 30z"/></g>';
  if(kind==="geometry") return '<g fill="none" stroke="#B54708" stroke-width="2.5"><path d="M300 36L384 186H216Z"/><path d="M300 204L216 54h168Z"/><circle cx="300" cy="120" r="84" stroke="#165B45"/></g>';
  return '<g transform="translate(266,40) scale(2.6)"><path fill="#165B45" d="M32 4c12 12 22 24 8 42-4 6-8 10-8 14-2-4-6-8-10-14C8 28 20 16 32 4z"/></g>';
}
function v64Cover(d, who){
  const kinds=["mandala","lotus","geometry","bodhi"];
  const motif=v64Motif(kinds[(Number(d.day)-1)%4]);
  const label=who==="jun"?"均大太陽圖卡":(who==="zi"?"姿大月亮圖卡":"雙人共同靈魂圖卡");
  let figs;
  if(who==="jun") figs=v64Sun(110,120,34)+v64Moon(490,120,22,d.moon_phase_approx);
  else if(who==="zi") figs=v64Moon(110,120,40,d.moon_phase_approx)+v64Sun(490,120,22);
  else figs=v64Sun(110,120,30)+v64Moon(490,120,30,d.moon_phase_approx);
  const svg='<svg viewBox="0 0 600 240" role="img" aria-label="'+esc(label)+'：原創象徵插畫" style="width:100%;height:auto;display:block;border-radius:12px;background:#FFF8EF">'
    +'<rect x="1" y="1" width="598" height="238" rx="12" fill="none" stroke="#E7AB45" stroke-width="2"/>'
    +motif+figs+'</svg>';
  return '<div class="card j-cover"><figure style="margin:0">'+svg+'<figcaption class="muted">原創象徵插畫｜'+esc(label)+'｜第 '+esc(d.day)+' 天（'+esc(d.theme)+'）。非真實照片；月相依快照的月相描述示意，僅作文化象徵。</figcaption></figure></div>';
}

/* ----- 紀念冊匯出（只下載到本機，不上傳） ----- */
function v64ExportHtml(which){
  const J=jStore();
  const keys=(which==="all")?["jun","zi","shared"]:[which];
  const name={jun:"均大",zi:"姿大",shared:"共同"};
  let body="";
  keys.forEach(k=>{
    let part="";
    FLOW_DAYS.forEach(x=>{
      const e=(J[k]||{})[x.date]; if(!e) return;
      const rows=jAllFields().filter(([f])=>e[f]&&String(e[f]).trim()).map(([f,l])=>'<dt>'+esc(l)+'</dt><dd>'+esc(e[f]).replace(/\n/g,"<br>")+'</dd>').join("");
      if(rows) part+='<section><h3>'+esc(x.date)+'｜第 '+esc(x.day)+' 天 '+esc(x.theme)+'</h3><dl>'+rows+'</dl></section>';
    });
    body+='<h2>'+esc(name[k])+'的靈魂日誌</h2>'+(part||'<p class="muted">尚未填寫。</p>');
  });
  return '<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><title>22 天靈魂旅行紀念冊（私人）</title><style>body{font-family:"Noto Sans TC",sans-serif;background:#FFF8EF;color:#262626;max-width:760px;margin:24px auto;padding:0 16px;line-height:1.7}h1{color:#B54708}h2{color:#165B45;border-bottom:2px solid #E7AB45}h3{color:#165B45}dt{font-weight:700;color:#B54708;margin-top:8px}dd{margin:0 0 4px}.warn{background:#fff;border:1px solid #E7AB45;padding:8px;border-radius:8px}.muted{color:#6b6b6b}</style></head><body><h1>均大♾️姿大 INDIA 2027｜22 天靈魂旅行紀念冊</h1><p class="warn">本檔案含私人日誌，請勿公開上傳或張貼。</p>'+body+'</body></html>';
}
function v64Download(fileName, text){
  try{
    const how=v73FileOut(fileName, text, "text/html;charset=utf-8");
    if(how==="download") toast("已產生紀念冊檔案");
  }catch(e){ showError("匯出失敗，請稍後再試。"); }
}
function v64ExportCard(){
  return '<div class="card flow-card"><h3>匯出 22 天靈魂旅行紀念冊</h3><p class="muted">旅行結束後可選擇性匯出。檔案含私人日誌，只會下載到你的裝置，請勿公開張貼。</p>'
    +'<div class="row"><button data-j-export="jun">匯出均大日誌</button><button data-j-export="zi">匯出姿大日誌</button><button data-j-export="shared">匯出共同日誌</button><button class="primary" data-j-export="all">匯出全部（紀念冊）</button></div></div>';
}
document.addEventListener("click", function(ev){
  const b=ev.target.closest ? ev.target.closest("[data-j-export]") : null;
  if(!b) return;
  safe(()=>{
    const w=b.dataset.jExport;
    v64Download(w==="all"?"JunDa_ZiDa_Memorial_all.html":"JunDa_ZiDa_Journal_"+w+".html", v64ExportHtml(w));
  },"匯出");
});

