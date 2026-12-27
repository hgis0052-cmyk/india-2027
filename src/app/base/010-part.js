/* =========================================================
   畫面：每日行程 Itinerary（V3：22 天，可編輯、可加入候選景點）
   ========================================================= */
let activeDay = "d01";
function allPlaces(){ return Object.assign({}, DATA.attractions); }
function placeOptions(){
  const north=Object.keys(DATA.attractions).filter(k=>!DATA.goa.find(g=>g.id===k));
  const goa=DATA.goa.map(g=>g.id);
  return {north,goa};
}
function renderItinerary(){
  return safe(()=>{
    const chips = DATA.itinerary.map((d,i)=>{
      const on=d.id===activeDay;
      return '<button class="'+(on?'on':'')+'" data-day="'+d.id+'" aria-pressed="'+on+'">Day '+String(i+1).padStart(2,"0")+'<br><small>'+fmtDate(d.date)+'</small></button>';
    }).join("");
    const d = DATA.itinerary.find(x=>x.id===activeDay) || DATA.itinerary[0];
    const idx = DATA.itinerary.indexOf(d);
    const custom = (STATE.custom && STATE.custom[d.id]) || [];
    const added = (STATE.dayPlaces && STATE.dayPlaces[d.id]) || [];
    const allSlots = d.slots.map((s,i)=>({t:s[0],text:s[1],mark:s[2],key:slotKey(d,i),builtin:true}))
      .concat(custom.map((c,i)=>({t:c.t,text:c.text,mark:"",key:d.id+"-c"+i,builtin:false,ci:i})));
    const total=allSlots.length;
    const doneN=allSlots.filter(s=>STATE.done[s.key]).length;
    const pct = total? Math.round(doneN/total*100):0;
    const slotsHtml = allSlots.map(s=>{
      const isDone=!!STATE.done[s.key];
      const mark = s.mark==="*" ? '<span class="star" aria-label="必去">★</span> ' : s.mark==="~" ? '<span class="tag">彈性</span> ' : s.mark==="!" ? '<span class="pending">待確認</span> ' : "";
      const del = s.builtin ? '' : ' <button class="ghost" style="min-height:32px" data-custom-del="'+s.ci+'" data-day-id="'+d.id+'">刪除</button>';
      return '<div class="slot"><div class="time">'+esc(s.t)+v55ShiftNote(d,s)+'</div><div>'
        +'<label class="row" style="margin:0;color:var(--text);font-size:16px;cursor:pointer"><input type="checkbox" class="check" data-slot="'+s.key+'" '+(isDone?'checked':'')+' aria-label="完成：'+esc(s.text)+'"><span class="'+(isDone?'done':'')+'">'+mark+esc(s.text)+'</span></label>'
        +'<div class="row" style="margin-top:4px"><button class="ghost" style="min-height:32px;font-size:13px" data-fav-slot="'+s.key+'">'+(STATE.fav[s.key]?'★ 已收藏':'☆ 收藏')+'</button>'+del+'</div></div></div>';
    }).join("") || '<div class="empty">本日尚未安排時段，可在下方新增。</div>';
    const addForm = '<div class="card" style="margin-top:10px"><h3>新增自訂時段</h3><div class="grid cols2">'
      +'<div><label>時間</label><input id="cTime" placeholder="例：09:00–10:30"></div>'
      +'<div><label>內容</label><input id="cText" placeholder="例：自由散步"></div></div>'
      +'<div class="row" style="margin-top:8px"><button class="primary" data-custom-add="'+d.id+'">加入時段</button></div></div>';
    const po=placeOptions();
    const placeSel = '<option value="">選擇候選景點</option>'
      +(d.goa? '<optgroup label="果阿候選">'+DATA.goa.map(g=>'<option value="'+g.id+'">'+esc(g.zh)+'</option>').join("")+'</optgroup>' : '')
      +'<optgroup label="北印度景點">'+po.north.map(k=>'<option value="'+k+'">'+esc((DATA.attractions[k]||{}).zh||k)+'</option>').join("")+'</optgroup>';
    const addedHtml = added.map((p,i)=>{
      const a=DATA.attractions[p.pid]||{zh:p.pid,en:""};
      return '<div class="card" style="margin:8px 0"><div class="row" style="justify-content:space-between"><strong>'+esc(a.zh)+'</strong><span class="muted">'+esc(a.en)+'</span></div>'
        +'<div class="grid cols2"><div><label>參觀時間</label><input data-added-time="'+d.id+'|'+i+'" value="'+esc(p.time||"")+'" placeholder="待設定"></div>'
        +'<div><label>交通方式</label><input data-added-trans="'+d.id+'|'+i+'" value="'+esc(p.transport||"")+'" placeholder="待設定"></div></div>'
        +'<div class="row" style="margin-top:6px"><a class="tag" href="'+gmapsUrl(a.mq||a.zh)+'" target="_blank" rel="noopener">Google Maps</a><a class="tag" href="'+navUrl(a.mq||a.zh)+'" target="_blank" rel="noopener">導航</a><button class="ghost" style="min-height:32px" data-added-del="'+d.id+'|'+i+'">移除</button></div></div>';
    }).join("") || '<p class="muted">尚未加入候選景點。</p>';
    const addPlaces = '<div class="card"><h3>加入候選景點</h3><p class="muted">候選景點不等於已確定行程，可自行設定參觀時間與交通方式。</p>'
      +'<div class="row"><select id="placePick">'+placeSel+'</select><button class="primary" data-place-add="'+d.id+'">加入本日</button></div>'
      +addedHtml+'</div>';
    const halls=(d.halls||[]).map(id=>DATA.halls.find(h=>h.id===id)).filter(Boolean);
    const hallHtml = halls.length? halls.map(h=>'<button data-hall="'+h.id+'">第 '+h.no+' 館・'+esc(h.zh)+'</button>').join(" ") : '<span class="muted">本日無指定學習館</span>';
    const gods = (d.gods||[]).map(g=>'<span class="tag">'+esc(g)+'</span>').join("") || '<span class="muted">無</span>';
    const h = d.hotel ? DATA.hotels.find(x=>x.id===d.hotel) : null;
    const dayDone=!!STATE.dayDone[d.id];
    const notes=(d.notes||[]).map(n=>'<li>'+esc(n)+'</li>').join("");
    return '<div class="daychips" role="tablist" aria-label="選擇日期">'+chips+'</div>'
      +'<div class="card"><div class="row"><h2 style="margin:0;flex:1 1 240px">Day '+String(idx+1).padStart(2,"0")+'・'+fmtDate(d.date)+'</h2>'
      +'<label class="row" style="margin:0;color:var(--text)"><input type="checkbox" class="check" data-dayDone="'+d.id+'" '+(dayDone?'checked':'')+'> 今日完成</label><button class="ghost" data-go="map">地圖</button></div>'
      +'<p><strong>'+esc(d.city)+'</strong>　<span class="muted">'+esc(d.theme)+'</span></p>'
      +'<div class="bar"><i style="width:'+pct+'%"></i></div><p class="muted">時段完成 '+doneN+' / '+total+'</p>'
      +'<p class="muted">交通：'+esc(d.transport||"待確認")+'</p>'
      +(h?'<p class="muted">住宿：'+esc(h.en)+'（'+esc(h.city)+'）</p>':'')
      +'</div>'
      +'<div class="card"><h3>時間軸</h3><p class="muted">時間為規劃時間，印度境內使用印度當地時間。★ 必去　彈性　待確認</p>'+slotsHtml+'</div>'
      +addForm
      +addPlaces
      +dayLinksHtml(d)+dailyCourseHtml(d)+'<div class="card"><h3>本日文明學習與神祇</h3><div class="row">'+hallHtml+'</div><p style="margin-top:8px">今日神祇：'+gods+'</p></div>'
      +(notes?'<div class="card"><h3>注意事項</h3><ul>'+notes+'</ul></div>':'')
      +'<div class="card"><h3>個人筆記</h3><label for="dayNote">本日筆記（自動儲存）</label><textarea id="dayNote" data-note="'+d.id+'" placeholder="今天學到什麼、導遊說了什麼…">'+esc(STATE.notes[d.id]||"")+'</textarea></div>';
  }, "每日行程");
}

