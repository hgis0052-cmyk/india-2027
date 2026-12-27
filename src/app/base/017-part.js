/* =========================================================
   畫面：更多功能與子頁面
   ========================================================= */

function statusSelect(kind, id, cur, opts){
  return '<select data-status="'+kind+'" data-id="'+id+'">'+opts.map(o=>'<option '+(cur===o?'selected':'')+'>'+o+'</option>').join("")+'</select>';
}
const TICKET_STATUSES=["尚未開放","待確認","尚未購買","已預訂","已付款","已使用","已取消","免費","選購"];


function backBar(){ return '<div class="row"><button class="ghost" data-sub-back="1">← 返回更多功能</button></div>'; }

function subHotels(){
  const rows = DATA.hotels.map(h=>{
    const s = STATE.hotelStatus[h.id]||{};
    return '<div class="card"><div class="row" style="justify-content:space-between"><strong>'+esc(h.city)+'　'+esc(h.en)+'</strong>'
      +'<span class="tag">'+(s.confirmed?'已確認':'候選／待確認')+'</span></div>'
      +'<p class="muted">'+esc(h.zh)+'</p>'
      +'<p>入住 '+h.in+'　退房 '+h.out+'　'+h.nights+' 晚　'+(h.perNight?'每晚：'+esc(h.perNight):'每晚價格：待填寫')+'</p>'
      +'<p class="muted">'+esc(h.note)+'</p>'
      +photoSlots(h.city,h.en).replace('<div class="photos">','<div class="photos" style="margin:6px 0">')
      +'<div class="grid cols2" style="margin-top:6px">'
      +'<label><input type="checkbox" class="check" data-hotel-confirm="'+h.id+'" '+(s.confirmed?'checked':'')+'> 訂房已確認</label>'
      +'<label><input type="checkbox" class="check" data-hotel-paid="'+h.id+'" '+(s.paid?'checked':'')+'> 已付款</label>'
      +'<div><label>訂房編號</label><input data-hotel-field="'+h.id+'|booking" value="'+esc(s.booking||"")+'" placeholder="待填寫"></div>'
      +'<div><label>最後免費取消日期</label><input type="date" data-hotel-field="'+h.id+'|freeCancel" value="'+esc(s.freeCancel||"")+'"></div>'
      +'<div><label>電話／WhatsApp</label><input data-hotel-field="'+h.id+'|phone" value="'+esc(s.phone||"")+'" placeholder="待填寫"></div>'
      +'<div><label>個人筆記</label><input data-hotel-field="'+h.id+'|note" value="'+esc(s.note||"")+'"></div>'
      +'</div>'
      +'<p class="muted" style="margin-top:6px">未確認者不會自動標記為已付款。</p></div>';
  }).join("");
  return backBar()+'<h2>飯店住宿</h2><p class="muted">共 '+DATA.hotels.length+' 段住宿、'+DATA.hotels.reduce((a,h)=>a+h.nights,0)+' 晚（依入住與退房日期自動計算）。以下皆為候選或待確認，請在預訂後自行填入確認資料。</p>'+rows;
}
function subTransport(){
  const rows = DATA.transports.map((t,i)=>'<tr><td>'+t.date+'</td><td>'+esc(t.route)+'</td><td>'+esc(t.type)+'</td><td>'+esc(STATE.transportStatus[i]||t.code)+'</td></tr>').join("");
  return backBar()+'<h2>機票及火車</h2>'+flightCardsHtml()+'<div class="card"><table><tr><th>日期</th><th>路線</th><th>方式</th><th>班次／編號</th></tr>'+rows+'</table></div>'
    +'<div class="card"><h3>班次與訂票資料（可編輯）</h3><p class="muted">班次與價格待確認，請勿當作已訂。</p>'
    +DATA.transports.map((t,i)=>'<label>'+t.date+' '+esc(t.route)+'</label><input data-trans="'+i+'" value="'+esc(STATE.transportStatus[i]||t.code)+'">').join("")
    +'<p class="muted">IRCTC 印度鐵路訂票與 Air India、IndiGo 官網請直接前往官方網站查詢。</p></div>';
}
function subCars(){
  return backBar()+'<h2>包車及交通</h2><div class="card"><p>交通分段：</p><ul>'
  +DATA.transports.map(t=>'<li>'+t.date+'　'+esc(t.route)+'（'+esc(t.type)+'）</li>').join("")
  +'</ul><p class="muted">司機姓名、車牌、聯絡電話及費用待填寫。從 3/1 起原黃金三角私人司機不再隨行。</p></div>'
  +'<div class="card"><h3>交通英文小抄（可一鍵複製）</h3>'+DATA.trafficPhrases.map(p=>'<p>'+esc(p)+' <button class="ghost" style="min-height:32px" data-copy="'+esc(p)+'">複製</button></p>').join("")+'</div>';
}
function subTours(){
  const rows=DATA.tours.map((t,i)=>{const s=STATE.tourStatus[i]||{};return '<div class="card"><strong>'+t.date+'　'+esc(t.city)+'</strong><p class="muted">'+esc(t.need)+'</p>'
    +'<div class="grid cols2"><div><label>導遊姓名</label><input data-tour="'+i+'|name" value="'+esc(s.name||"")+'"></div>'
    +'<div><label>導遊費／兩人總價</label><input data-tour="'+i+'|price" value="'+esc(s.price||"")+'" placeholder="待報價"></div></div>'
    +'<label><input type="checkbox" class="check" data-tour-ok="'+i+'" '+(s.ok?'checked':'')+'> 已確認</label></div>';}).join("");
  const agencies = DATA.tourAgencies.map(a=>'<li>'+esc(a)+'</li>').join("");
  return backBar()+'<h2>私人導遊</h2><p class="muted">導遊資訊未確認，不列為已預約。</p>'+rows
    +'<div class="card"><h3>參考旅行單位（待比價）</h3><ul>'+agencies+'</ul></div>'
    +'<div class="card"><h3>詢價訊息（一鍵複製）</h3>'
    +'<p class="muted">第一份：3/2～3/3 瓦拉納西及鹿野苑</p>'
    +'<button data-inquiry="1">複製第一份詢價</button> '
    +'<button data-inquiry="2">複製第二份詢價</button>'
    +'<p class="muted" style="margin-top:8px">詢價內容包含相應日期的景點清單。</p></div>';
}
function inquiryText(which){
  const intro="We are two travelers from Taiwan. We prefer an in-depth educational and spiritual experience, focusing on Hindu mythology, Buddhist philosophy, ancient Indian history, religious rituals and cultural heritage. We do not want compulsory shopping stops. Please provide an itemized quotation for guiding, transportation, entrance fees and additional experiences.";
  if(which==="1") return "Dates: 2027-03-02 to 2027-03-03 (Varanasi and Sarnath)\nVaranasi: Kashi Vishwanath Temple, Vishalakshi Temple, Manikarnika Ghat, Assi Ghat, Banarasi Silk Workshop, Vishwanath Gali\nSarnath: Dhamek Stupa, Sarnath Archaeological Ruins and Museum, Mulagandha Kuti Vihara, Chaukhandi Stupa\n\n"+intro;
  return "Dates: 2027-03-04 (transfer) / 2027-03-05 to 2027-03-06 (Bodh Gaya private guiding) / 2027-03-07 (airport transfer)\nBodh Gaya: Dungeshwari Caves, Sujata Stupa, Mahabodhi Temple, Bodh Tree, Tibetan Refugee Market, seven sacred sites\nGaya: Mangala Gauri Temple, Vishnupad Temple, Great Buddha Statue\n\n"+intro;
}
function subTickets(){
  const rows = DATA.tickets.map((t,i)=>{const cur=STATE.ticketStatus[i]||t.status;
    return '<tr><td>'+esc(t.city)+'</td><td>'+esc(t.name)+'<br><span class="muted">'+esc(t.note)+'</span></td><td>'+t.date+'</td><td>'+statusSelect("ticket",i,cur,TICKET_STATUSES)+'</td></tr>';}).join("");
  return backBar()+'<h2>景點門票</h2><div class="card"><p class="muted">所有價格與售票制度為參考或待驗證，不代表 2027 年保證適用的規則。</p><div style="overflow-x:auto"><table><tr><th>城市</th><th>票券</th><th>日期</th><th>狀態</th></tr>'+rows+'</table></div></div>'
    +'<div class="card"><h3>購票流程（參考）</h3><ol><li>選擇城市</li><li>選擇景點</li><li>選擇正確票種</li><li>選擇日期</li><li>選擇 Foreigner 外國成人</li><li>人數 2 位</li><li>核對付款金額</li><li>保存電子門票及 QR Code</li><li>確認導覽行程是否已包含門票</li></ol>'
    +'<p class="muted">景點門票價格請以官方網站為準。票券附件可記錄電子門票網址，本頁不會產生任何入場 QR Code。</p></div>'
    +'<div class="card"><h3>官方購票網站</h3><ul><li><a href="https://eticket.webfront.in/asi/" target="_blank" rel="noopener">ASI（eticket.webfront.in）</a></li><li><a href="https://indiabiennale.culture.gov.in/" target="_blank" rel="noopener">德里雙年展 Pass</a></li><li><a href="https://obms-tourist.rajasthan.gov.in/" target="_blank" rel="noopener">齋浦爾政府古蹟售票</a></li><li><a href="https://citypalace.org/visit" target="_blank" rel="noopener">城市宮殿</a></li><li><a href="https://www.tajmahal.gov.in/ticketing.aspx" target="_blank" rel="noopener">泰姬瑪哈陵</a></li><li><a href="https://shrikashivishwanath.org/" target="_blank" rel="noopener">濕婆金廟</a></li></ul></div>';
}
function subBuy(){
  const items=["迦梨女神像 Kali","濕婆宇宙之舞 Nataraja","Shiva Lingam 濕婆林伽","Shri Yantra 神聖幾何圖","Rudraksha 金剛菩提念珠","Diya 祭祀油燈","印度教祭祀鈴","Kalash 宗教供水壺","Banarasi Silk 傳統絲綢","釋迦牟尼佛觸地印雕像","唐卡 Thangka","金剛杵 Vajra","金剛鈴","轉經輪","佛教念珠 Mala","摩訶菩提寺模型","Kundan 王室珠寶","齋浦爾藍陶","木刻印花布","Bandhani 扎染布","大理石鑲嵌藝術品","印度香料及茶葉"];
  return backBar()+'<h2>印度必買藝術品圖鑑</h2><div class="card"><p class="muted">古董以現代複製品為主，不購買來歷不明的古文物。宗教物品不宣稱具有保證的超自然功效。圖片待新增。</p><ul>'
    +items.map(i=>'<li>'+esc(i)+'</li>').join("")+'</ul><p class="muted">購買前請確認海關及檢疫規定。</p></div>';
}


function subFood(){
  return backBar()+'<h2>美食與餐廳</h2><div class="card"><p class="muted">推薦認識：Masala Chai 印度奶茶、Lassi 酸奶飲品、Biryani 香飯、Butter Chicken 奶油雞、Dal 扁豆料理、Naan 烤餅、Roti、Thali 套餐、Samosa、Kachori、Jalebi、Petha（阿格拉甜點）。</p><p class="muted">沒有經過確認的餐廳，本頁不提供評價、地址、營業時間或價格。餐廳請自行以 Google Maps 查詢確認。</p></div>'
    +'<div class="card"><h3>英文飲食小抄</h3>'+DATA.foodPhrases.map(p=>'<p>'+esc(p)+' <button class="ghost" style="min-height:32px" data-copy="'+esc(p)+'">複製</button></p>').join("")+'</div>';
}
function subPacking(){
  const sections = DATA.packingList.map(sec=>{
    const keys=sec.items.map(i=>sec.cat+"|"+i);
    const n=keys.filter(k=>STATE.packed[k]).length;
    return '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">'+esc(sec.cat)+'</h3><span class="muted">'+n+' / '+keys.length+'</span></div>'
      +'<div class="bar" style="margin:8px 0"><i style="width:'+Math.round(n/keys.length*100)+'%"></i></div>'
      +sec.items.map(i=>'<label class="row" style="color:var(--text);margin:4px 0;font-size:16px"><input type="checkbox" class="check" data-pack="'+esc(sec.cat+"|"+i)+'" '+(STATE.packed[sec.cat+"|"+i]?'checked':'')+'> '+esc(i)+'</label>').join("")+'</div>';
  }).join("");
  const custom = STATE.customPack.map((c,i)=>'<label class="row" style="color:var(--text);margin:4px 0;font-size:16px"><input type="checkbox" class="check" data-pack="自訂|'+esc(c)+'" '+(STATE.packed["自訂|"+c]?'checked':'')+'> '+esc(c)+' <button class="ghost" style="min-height:32px" data-pack-del="'+i+'">刪除</button></label>').join("");
  const all = DATA.packingList.reduce((a,c)=>a+c.items.length,0)+STATE.customPack.length;
  const doneAll = Object.keys(STATE.packed).filter(k=>STATE.packed[k]).length;
  return backBar()+'<h2>旅行準備與行李清單</h2><div class="card"><p>總完成進度 '+doneAll+' / '+all+'</p><div class="bar"><i style="width:'+Math.round(doneAll/all*100)+'%"></i></div></div>'
    +sections+'<div class="card"><h3>自訂項目</h3>'+(custom||'<p class="muted">尚無自訂項目</p>')
    +'<div class="row" style="margin-top:8px"><input id="newPack" placeholder="輸入項目名稱"><button id="addPack">新增</button></div></div>'
    +'<div class="card"><h3>安全及文化提醒</h3><p class="muted">'+esc(DATA.safety.note)+'</p>'
    +'<p><strong>宗教場所：</strong></p><ul>'+DATA.safety.religion.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'
    +'<p><strong>飲食：</strong></p><ul>'+DATA.safety.food.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'
    +'<p><strong>交通：</strong></p><ul>'+DATA.safety.traffic.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'
    +'<p><strong>健康：</strong></p><ul>'+DATA.safety.health.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div>';
}
function subNotes(){
  const d = DATA.itinerary.map(x=>'<div class="card"><strong>Day '+(DATA.itinerary.indexOf(x)+1).toString().padStart(2,"0")+'　'+fmtDate(x.date)+'　'+esc(x.city)+'</strong>'
    +'<textarea data-note="'+x.id+'" placeholder="今天的學習與感受">'+esc(STATE.notes[x.id]||"")+'</textarea></div>').join("");
  return backBar()+'<h2>個人筆記</h2><p class="muted">每日筆記會自動儲存在本機瀏覽器。</p>'+d;
}
function subAlbum(){
  const list = STATE.albumNotes.map((n,i)=>'<div class="card"><strong>'+esc(n.date)+'　'+esc(n.city)+'</strong><p>'+esc(n.text)+'</p><p class="muted">今日心情：'+esc(n.mood||"")+'　感謝：'+esc(n.thanks||"")+'</p><button class="ghost" data-album-del="'+i+'">刪除</button></div>').join("")||'<p class="muted">尚無旅行日誌。</p>';
  return backBar()+'<h2>旅行日誌與相簿</h2><div class="card"><div class="grid cols2"><div><label>日期</label><input type="date" id="albDate" value="'+DATA.itinerary[0].date+'"></div>'
    +'<div><label>城市</label><input id="albCity" placeholder="例：瓦拉納西"></div></div>'
    +'<label>今天學到什麼、導遊說了什麼故事、最有感受的景點</label><textarea id="albText"></textarea>'
    +'<label>今日心情</label><input id="albMood"><label>今日感謝事項</label><input id="albThanks">'
    +'<div class="row" style="margin-top:8px"><button class="primary" id="albSave">新增日誌</button><button id="albExport">匯出文字紀錄</button></div></div>'
    +'<div class="card"><h3>照片</h3><p class="muted">照片僅在本機選取及預覽，不會上傳至第三方。目前版本請將照片存於手機或電腦相簿。</p></div>'+list;
}
function subEmergency(){
  return backBar()+'<h2>緊急求助</h2><div class="card"><p class="muted">出發前請核對官方最新資料。</p>'
    +DATA.emergencyContacts.map(c=>'<div class="row" style="justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--line)"><span>'+esc(c.name)+'</span><span><a class="tag" href="tel:'+esc(c.num.replace(/\s/g,""))+'">撥打 '+esc(c.num)+'</a> <button class="ghost" style="min-height:32px" data-copy="'+esc(c.num)+'">複製</button></span></div>').join("")
    +'<p class="muted">若電話連結無法撥打，請直接記下號碼。</p></div>'
    +'<div class="card"><h3>重要提醒</h3><ul><li>如遭動物抓咬，立即清洗傷口並儘速就醫。</li><li>嚴重腹瀉、高燒或脫水應就醫。</li><li>保管護照與手機，並留存重要證件離線備份。</li></ul></div>'
    +'<div class="card"><h3>官方網站</h3><ul><li><a href="https://www.boca.gov.tw/" target="_blank" rel="noopener">台灣外交部領事事務局（資訊更新日期請以官網為準）</a></li><li><a href="https://www.cdc.gov.tw/" target="_blank" rel="noopener">台灣疾病管制署</a></li></ul></div>';
}
function subLinks(){
  return backBar()+'<h2>重要網站</h2><div class="card"><ul>'+DATA.usefulLinks.map(l=>'<li><a href="'+esc(l.url)+'" target="_blank" rel="noopener">'+esc(l.name)+'</a></li>').join("")+'</ul>'
    +'<p class="muted">連結為官方或平台網址，請留意網址是否為正確官方網站。外部網站的內容與條款由其提供者負責。</p></div>';
}
function subEnglish(){
  const dayOpts = DATA.itinerary.map(d=>'<option value="'+d.id+'">'+fmtDate(d.date)+' '+esc(d.city)+'</option>').join("");
  return backBar()+'<h2>英文司機及導遊行程</h2><div class="card"><label for="engDay">選擇日期</label><select id="engDay"><option value="ALL">全部 13 天</option>'+dayOpts+'</select>'
    +'<div id="engOut" style="margin-top:10px"></div>'
    +'<div class="row" style="margin-top:10px"><button id="engCopy" class="primary">一鍵複製英文行程</button><button id="engPrint">列印英文行程</button></div>'
    +'<p class="muted">此模式不含記帳、個人筆記與私人花費。</p></div>';
}
function englishItinerary(dayId){
  const days = dayId==="ALL" ? DATA.itinerary : DATA.itinerary.filter(d=>d.id===dayId);
  return days.map(d=>{
    const h = d.hotel ? DATA.hotels.find(x=>x.id===d.hotel) : null;
    const planned = d.slots.filter(s=>s[2]!=="!" || true).map(s=>s[0]+" — "+s[1].replace(/（.*?）/g,"")).join("\n");
    const pickup = d.slots.length ? d.slots[0][0] : "";
    return "Date: "+d.date+"\nDay: "+(DATA.itinerary.indexOf(d)+1)+" ("+d.date+")\nPickup Time: "+pickup+"\nHotel: "+(h?h.en:"Airport / Transfer (TBC)")+"\nCity / Route: "+d.city+"\nPlanned Stops:\n"+planned+"\nOvernight Hotel: "+(h?h.en:"N/A")+"\nTransport Requirements: "+d.transport+"\nSpecial Notes: "+(d.notes.join("; ")||"None")+"\n";
  }).join("\n----------\n");
}


