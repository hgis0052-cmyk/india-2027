/* ===== V6.1 · 行前準備與確認中心 ===== */
/* V6.1 住宿修正：h6 改為 3/8–3/16 果阿；新增 3/7–3/8 德里過渡（名稱待確認，不捏造） */
DATA.hotels.forEach(h=>{ if(h.id==='h6'){ h.in='2027-03-08'; h.note='果阿住宿尚未確認，請自行填寫。（規格：3/8–3/16 果阿，允許分段）'; } });
/* V8.0：原本在此另加的德里過渡住宿 h9 與 h7 重複，已移除；3/7–3/8 統一使用 h7 */
/* ===== V6.1 · 行前準備與確認中心 ===== */
const V61_SYM='<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
+'<symbol id="ic-suitcase" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><rect x="8" y="18" width="48" height="36" rx="5"/><path d="M24 18v-6h16v6M8 32h48"/></g></symbol>'
+'<symbol id="ic-passport" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><rect x="14" y="6" width="36" height="52" rx="4"/><circle cx="32" cy="28" r="9"/><path d="M24 46h16"/></g></symbol>'
+'<symbol id="ic-plane" viewBox="0 0 64 64"><path fill="currentColor" d="M32 4l5 20 22 10v5l-22-5-3 16 7 6v4l-9-2-9 2v-4l7-6-3-16-22 5v-5l22-10z"/></symbol>'
+'<symbol id="ic-ticket" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M6 20h52v8a6 6 0 0 0 0 12v8H6v-8a6 6 0 0 0 0-12z"/><path d="M42 20v28" stroke-dasharray="4 4"/></g></symbol>'
+'<symbol id="ic-calendar" viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="3"><rect x="8" y="12" width="48" height="44" rx="5"/><path d="M8 26h48M20 6v12M44 6v12"/></g></symbol>'
+'</defs></svg>';
const P_TRIP='2027-02-23';
const P_STATUS=['尚未處理','待確認','已詢價','等待開放','處理中','已預訂','已付款','已完成','不適用'];
const P_WAIT=['待確認','已詢價','等待開放'];
const P_CATS=['證件與簽證','機票與火車','住宿','包車與導遊','景點門票','重要期限','文明學習'];
const P_OWN={jun:'均大',zi:'姿大',both:'共同'};
const P_PRIW={'高':0,'中':1,'低':2};
function pToday(){ return new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'}); }
function pDays(a,b){ return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/864e5); }
function pAddDay(s,n){ return new Date(Date.parse(s+'T00:00:00Z')+(n||1)*864e5).toISOString().slice(0,10); }
function pDue(t){ return t.off||t.sug||t.trip||''; }
function pIsDone(t){ return t.pp ? !!(t.pp.jun&&t.pp.zi) : t.status==='已完成'; }
function pIsActive(t){ return t.status!=='不適用'; }
function pDueLabel(t){
  const d=pDue(t); if(!d) return '無日期';
  const n=pDays(pToday(),d);
  return d+'（'+(n===0?'今日':n>0?n+' 天後':'已逾期 '+(-n)+' 天')+'）';
}
function P(id,cat,title,owner,pri,sug,off,trip,opts){
  return Object.assign({id,cat,title,owner,pri,sug:sug||'',off:off||'',trip:trip||'',status:'尚未處理',desc:'',crit:'',web:'',note:'',contact:'',bookingId:'',doneDate:'',attach:[],updated:'',pp:null,link:null,info:{}},opts||{});
}
const P_TICKET_SITES=[
 ['新德里',['顧特卜塔','胡馬雍陵','德里紅堡','賈瑪清真寺','阿克薩達姆文化展覽及水舞秀']],
 ['齋浦爾',['琥珀堡','風之宮','古代天文台','城市宮殿','地方古蹟套票']],
 ['2/27 途中',['月亮階梯井','法特普爾西克里']],
 ['阿格拉',['泰姬瑪哈陵（含主陵墓）','阿格拉堡','小泰姬陵','月光花園']],
 ['瓦拉納西',['恆河日出遊船','恆河夜祭','濕婆金廟（外國旅客參拜資格及相關服務）']],
 ['鹿野苑',['考古遺址','考古博物館','迎佛塔']],
 ['菩提伽耶及伽耶',['摩訶菩提寺','佛陀苦行山','蘇嘉塔佛塔','Mangala Gauri','Dakshina Kali','Vishnupad','各國佛寺','濕婆大夜節相關儀式']]
];
const P_LEARN=[['印度歷史時間軸','h01'],['印度教基本概念','h02'],['濕婆神','h03'],['迦梨女神','h04'],['薩蒂女神','h04'],['杜爾迦女神','h04'],['夏克提信仰','h04'],['克里希納神','h03'],['佛陀生命歷程','h05'],['四聖諦與八正道','h06'],['阿育王及鹿野苑','h12'],['恆河與生死哲學','h08'],['蒙兀兒帝國','h10'],['印度神廟禮儀','h08'],['印度傳統工藝','h16'],['印度吠陀占星文化','h14'],['果阿葡萄牙歷史','h17'],['果阿地方宗教及自然文化','h19']];
function pSeed(){
  const T=[];
  // 證件與簽證（每人分別勾選）
  [['D01','護照效期確認','2026-12-15','','規格未寫明最低效期，請依印度簽證與航空公司最新規定核對。',''],
   ['D02','護照空白頁確認','2026-12-15','','確認護照上有足夠的空白頁供簽證與入境章使用。',''],
   ['D03','護照英文姓名與機票是否相符','2026-12-31','','姓名需與機票及護照完全一致。',''],
   ['D04','印度電子旅遊簽證申辦','2027-01-24','','規格建議 2027/1/24 起核對 30 天電子旅遊簽證申辦窗口；請以印度官方簽證入口為準。','https://indianvisaonline.gov.in/evisa/'],
   ['D05','簽證付款','2027-01-24','','付款完成後請保留付款紀錄。',''],
   ['D06','簽證核准','','','核准後請確認核准信件與有效日期。',''],
   ['D07','電子簽證列印','','2027-02-23','請列印並隨身攜帶，同時保存電子檔。',''],
   ['D08','印度電子入境卡','2027-02-20','','依實際入境時間確認填寫窗口；印度電子入境資料請從印度官方入口核對。','https://indianvisaonline.gov.in/evisa/'],
   ['D09','國際機票（電子票）','2026-12-31','','確認電子票與護照姓名一致，並保存離線檔案。',''],
   ['D10','離境或後續旅行證明','','2027-03-16','依印度入境與離境規定及航空公司要求準備，待核對。',''],
   ['D11','首晚飯店地址','2027-02-21','2027-02-23','首晚為新德里，住宿待確認；請保存英文地址。',''],
   ['D12','重要文件離線備份','2027-02-21','','掃描或拍攝重要文件並保存在裝置安全儲存空間，不建議公開分享。',''],
   ['D13','旅遊保險','2027-02-16','','確認保險內容、保額與緊急聯絡電話。',''],
   ['D14','外交部出國登錄','','2027-02-23','建議出發前完成，請至外交部領事事務局網站辦理。','https://www.boca.gov.tw/']
  ].forEach(r=>T.push(P(r[0],'證件與簽證',r[1],'both','高',r[2],'',r[3],{pp:{jun:false,zi:false},note:r[4],web:r[5]})));
  // 機票與火車
  const _fl=flightTasksV72(); T.push(_fl.T01);
  T.push(P('T02','機票與火車','3/1 阿格拉至瓦拉納西火車','both','高','2027-01-01','','2027-03-01',{status:'待確認',web:'https://www.irctc.co.in/',note:'預售提醒日期暫定 2027/1/1；實際仍須核對列車、票種及外國旅客訂票制度。'}));
  T.push(_fl.T03);
  T.push(P('T04','機票與火車','3/8 前往果阿（自行安排）','both','低','','','2027-03-08',{status:'不適用',note:'由你們自行安排，App 不追蹤這段交通。'}));
  T.push(_fl.T05); T.push(_fl.T06);
  // 住宿（與住宿頁連動，顯示來源狀態）
  [['H01','2/23–2/25 新德里住宿','h1','2026-12-31','2027-02-23'],['H02','2/25–2/27 齋浦爾住宿','h2','','2027-02-25'],['H03','2/27–3/1 阿格拉住宿','h3','','2027-02-27'],['H04','3/1–3/4 瓦拉納西住宿','h4','','2027-03-01'],['H05','3/4–3/7 菩提伽耶住宿','h5','','2027-03-04'],['H06','3/7–3/8 德里過渡住宿（待確認）','h7','','2027-03-07'],['H07','3/8–3/16 果阿住宿（待確認）','h6','','2027-03-08']]
  .forEach(r=>T.push(P(r[0],'住宿',r[1],'both','高',r[3],'',r[4],{link:{kind:'hotel',id:r[2]},status:'待確認',note:'訂房狀態與付款狀態以住宿頁為準，本任務不會自動標記為已付款。'})));
  // 包車與導遊
  [['G01','2/23 德里機場接機','2027-02-09','2027-02-23'],['G02','2/23–2/28 黃金三角私人包車','2027-02-09','2027-02-23'],['G03','3/1 阿格拉火車站接送、瓦拉納西抵達車站接送','','2027-03-01'],['G04','3/1 恆河夜祭安排','','2027-03-01'],['G05','3/2 瓦拉納西私人宗教文化導遊及日出遊船','','2027-03-02'],['G06','3/3 鹿野苑佛教專業導遊與專車','','2027-03-03'],['G07','3/4 瓦拉納西至菩提伽耶跨城市單程專車（不安排正式導遊）','','2027-03-04'],['G08','3/5 菩提伽耶佛教深度導覽及苦行山交通','','2027-03-05'],['G09','3/6 伽耶女神信仰、印度教導覽、濕婆大夜節與晚間交通','','2027-03-06'],['G10','3/7 菩提伽耶至伽耶機場接送','','2027-03-07'],['G11','3/8 果阿接送（自行安排）','','2027-03-08'],['G12','3/8–3/16 住在果阿度假村，不安排當地交通與活動','','2027-03-08']]
  .forEach((r,i)=>T.push(P(r[0],'包車與導遊',r[1],'both','高','',r[2],r[3],{status:'待確認',info:{guide:'',phone:'',whatsapp:'',plate:'',hours:'',cancel:'',lastCheck:'',pay:'未付款',checks:{}},note:i===1?'規格：3/1 起原黃金三角私人司機不再隨行。':''})));
  // 景點門票（逐一核實，不填入未核實的價格）
  let n=1; P_TICKET_SITES.forEach(([city,list])=>list.forEach(name=>{
    T.push(P('K'+String(n++).padStart(2,'0'),'景點門票',city+'｜'+name,'both','中','2027-02-01','','',{info:{free:'待核實',ticket:'待核實',pass:'待核實',reserve:'待核實',guideIncl:'待核實',web:''},note:'價格、開放時間與套票制度尚未核實，請以官方資訊為準。'}));
  }));
  // 文明學習任務（與學習館連動）
  P_LEARN.forEach((r,i)=>T.push(P('L'+String(i+1).padStart(2,'0'),'文明學習','學習：'+r[0],'both','低','','','',{link:{kind:'hall',id:r[1]}})));
  // 重要期限（規格建議日期，可自行修改）
  [['E01','2026 年 12 月：確認護照、國際機票、住宿及私人導遊','2026-12-31','',''],['E02','一般火車預售日期提醒（實際規則待核對）','2027-01-01','',''],['E03','旅遊醫學門診及健康評估（2027/1/12～1/26）','2027-01-12','',''],['E04','核對 30 天電子旅遊簽證申辦窗口','2027-01-24','',''],['E05','確認各城市門票及寺廟開放時間（2/1～2/7）','2027-02-01','',''],['E06','確認所有私人導遊及司機','','2027-02-09',''],['E07','旅遊保險、eSIM、信用卡及現金','','2027-02-16',''],['E08','依實際入境時間確認電子入境卡填寫窗口','2027-02-20','',''],['E09','完成行李、票券備份及出發前確認（2/21～2/22）','2027-02-21','',''],['E10','正式出發','','2027-02-23','']]
  .forEach(r=>T.push(P(r[0],'重要期限',r[1],'both','高',r[2],r[3],r[4]||'',{note:'日期為建議安排，可自行修改。'})));
  return T;
}
function pContactSeed(){
  return [
   {id:'C01',name:'印度緊急電話',cat:'緊急聯絡人',phone:'112',wa:'',addr:'',svc:'',note:'出發前請再次核實官方資訊。'},
   {id:'C02',name:'台北經濟文化代表處（新德里）',cat:'駐外代表處',phone:'',wa:'',addr:'',svc:'',note:'請從外交部官網核實電話與地址後填入。'},
   {id:'C03',name:'旅遊保險緊急聯絡',cat:'保險公司',phone:'',wa:'',addr:'',svc:'',note:'請依保單填入。'},
   {id:'C04',name:'旅行社窗口',cat:'旅行社',phone:'',wa:'',addr:'',svc:'',note:''},
   {id:'C05',name:'台灣緊急聯絡人',cat:'緊急聯絡人',phone:'',wa:'',addr:'',svc:'',note:''},
   {id:'C06',name:'私人司機（各段包車）',cat:'司機',phone:'',wa:'',addr:'',svc:'',note:'司機姓名、車牌與電話請於確認後填入。'},
   {id:'C07',name:'私人導遊（各城市）',cat:'導遊',phone:'',wa:'',addr:'',svc:'',note:'導遊姓名與聯絡方式請於確認後填入。'},
   {id:'C08',name:'住宿（各段飯店）',cat:'飯店',phone:'',wa:'',addr:'',svc:'',note:'請在住宿頁填入各段飯店的確認資料。'}
  ];
}
function prepEnsure(){
  /* V8.0 P0：只補上缺少的預設項目，絕不取代既有的任務或聯絡人 */
  if(!Array.isArray(STATE.prepTasks)) STATE.prepTasks=[];
  if(!Array.isArray(STATE.prepContacts)) STATE.prepContacts=[];
  if(!STATE.prepSeeded){
    const hT=new Set(STATE.prepTasks.map(t=>t&&t.id)); pSeed().forEach(t=>{ if(!hT.has(t.id)) STATE.prepTasks.push(t); });
    const hC=new Set(STATE.prepContacts.map(c=>c&&c.id)); pContactSeed().forEach(c=>{ if(!hC.has(c.id)) STATE.prepContacts.push(c); });
    STATE.prepFinal=STATE.prepFinal||{}; STATE.prepSeeded=true;
  }
  if(!STATE.prepFinal||typeof STATE.prepFinal!=="object") STATE.prepFinal={};
  DATA.hotels.forEach(h=>{ h.nights=pDays(h.in,h.out); });
}
function pStats(){
  const T=STATE.prepTasks||[]; const act=T.filter(pIsActive); const done=act.filter(pIsDone); const open=act.filter(t=>!pIsDone(t));
  const today=pToday();
  const dueIn=(t,a,b)=>{ const d=pDue(t); if(!d) return false; const n=pDays(today,d); return n>=a&&n<=b; };
  const soonList=open.filter(t=>dueIn(t,0,14));
  const overdueList=open.filter(t=>{ const d=pDue(t); return d && pDays(today,d)<0; });
  return {total:act.length,done:done.length,open:open.length,pending:open.filter(t=>t.status==='尚未處理').length,
    waiting:open.filter(t=>P_WAIT.includes(t.status)).length,soon:soonList.length,overdue:overdueList.length,
    pct:act.length?Math.round(done.length/act.length*100):0,days:pDays(today,P_TRIP),today,openList:open,soonList,overdueList};
}
function pSortTasks(list,key){
  const cmp={
    due:(a,b)=>{ const da=pDue(a)||'9999', db=pDue(b)||'9999'; return da<db?-1:da>db?1:0; },
    pri:(a,b)=>(P_PRIW[a.pri]-P_PRIW[b.pri])||(pDue(a)||'9999').localeCompare(pDue(b)||'9999'),
    upd:(a,b)=>(b.updated||'').localeCompare(a.updated||''),
    cat:(a,b)=>a.cat.localeCompare(b.cat)||(pDue(a)||'9999').localeCompare(pDue(b)||'9999')
  };
  return list.slice().sort(cmp[key]||cmp.due);
}

let pTab='tasks', pCal='timeline', pEdit=null, pCalMonth='2027-02';
let pFilt={q:'',status:'',owner:'',cat:'',sort:'due'};
function pSave(){ saveState(""); }
function pSetStatus(t,s){ t.status=s; t.doneDate=(s==='已完成')?pToday():''; t.updated=pToday(); }
function pApplyPP(t){
  if(!t.pp) return;
  const both=!!(t.pp.jun&&t.pp.zi), any=!!(t.pp.jun||t.pp.zi);
  t.status = both?'已完成':(any?'處理中':'尚未處理');
  t.doneDate = both?pToday():''; t.updated=pToday();
}
function pOwnerTag(o){ return '<span class="tag">'+esc(P_OWN[o]||o)+'</span>'; }
function pLinkBadge(t){
  if(!t.link) return '';
  if(t.link.kind==='hotel'){ const s=STATE.hotelStatus[t.link.id]||{}; return s.confirmed?'<span class="tag">住宿頁已確認</span>':'<span class="tag">住宿頁：未確認</span>'; }
  if(t.link.kind==='hall'){ return STATE.learnDone[t.link.id]?'<span class="tag">學習館已標示閱讀</span>':'<span class="tag">學習館未標示</span>'; }
  return '';
}
function pRow(t){
  const done=pIsDone(t);
  const over=(()=>{ const d=pDue(t); return d && !done && pIsActive(t) && pDays(pToday(),d)<0; })();
  const chk = t.pp ? '<span class="muted">請於「證件」分頁分別勾選</span>'
    : '<label class="row" style="margin:0;color:var(--text)"><input type="checkbox" class="check" data-ptask-done="'+t.id+'" '+(done?'checked':'')+'> 完成</label>';
  const stSel='<select data-ptask-status="'+t.id+'" aria-label="任務狀態"'+(t.pp?' disabled':'')+'>'+P_STATUS.map(s=>'<option'+(s===t.status?' selected':'')+'>'+s+'</option>').join('')+'</select>';
  const ownSel='<select data-ptask-owner="'+t.id+'" aria-label="負責人">'+['jun','zi','both'].map(o=>'<option value="'+o+'"'+(o===t.owner?' selected':'')+'>'+P_OWN[o]+'</option>').join('')+'</select>';
  return '<div class="card" style="'+(over?'border-left:4px solid #B54708;':'')+'">'
   +'<div class="row" style="justify-content:space-between;align-items:flex-start"><strong>'+esc(t.title)+'</strong>'+chk+'</div>'
   +'<p class="muted" style="margin:4px 0">'+esc(t.cat)+'｜優先：'+esc(t.pri)+'｜到期：'+esc(pDueLabel(t))+'</p>'
   +'<div class="row">'+pOwnerTag(t.owner)+pLinkBadge(t)+(over?'<span class="tag" style="background:#B54708;color:#FFF8EF">已逾期</span>':'')+'</div>'
   +(t.note?'<p class="muted" style="margin:6px 0">'+esc(t.note)+'</p>':'')
   +(t.web?'<p style="margin:4px 0"><a href="'+esc(t.web)+'" target="_blank" rel="noopener">官方網站（請自行核實）</a></p>':'')
   +'<div class="grid cols2" style="margin-top:6px"><div><label>狀態</label>'+stSel+'</div><div><label>負責人</label>'+ownSel+'</div></div>'
   +'<div class="row" style="margin-top:8px"><button class="ghost" data-ptask-edit="'+t.id+'">編輯</button><button class="ghost" data-ptask-dup="'+t.id+'">複製</button><button class="ghost" data-ptask-del="'+t.id+'" style="color:#9a2d1b">刪除</button></div>'
   +'</div>';
}
function pBlank(){ return P('new','其他','','both','中','','','',{}); }
function pForm(){
  if(!pEdit) return '';
  const t = pEdit==='new' ? pBlank() : (STATE.prepTasks.find(x=>x.id===pEdit)||pBlank());
  const catOpts=[...P_CATS,'其他'].map(c=>'<option'+(c===t.cat?' selected':'')+'>'+c+'</option>').join('');
  const stOpts=P_STATUS.map(s=>'<option'+(s===t.status?' selected':'')+'>'+s+'</option>').join('');
  const ownOpts=['jun','zi','both'].map(o=>'<option value="'+o+'"'+(o===t.owner?' selected':'')+'>'+P_OWN[o]+'</option>').join('');
  const priOpts=['高','中','低'].map(p=>'<option'+(p===t.pri?' selected':'')+'>'+p+'</option>').join('');
  return '<div class="card" id="pForm"><h3>'+(pEdit==='new'?'新增任務':'編輯任務')+'</h3>'
   +'<label>任務名稱</label><input id="pf-title" value="'+esc(t.title)+'">'
   +'<div class="grid cols2"><div><label>類別</label><select id="pf-cat">'+catOpts+'</select></div><div><label>負責人</label><select id="pf-owner">'+ownOpts+'</select></div>'
   +'<div><label>重要程度</label><select id="pf-pri">'+priOpts+'</select></div><div><label>任務狀態</label><select id="pf-status">'+stOpts+'</select></div>'
   +'<div><label>建議處理日期</label><input type="date" id="pf-sug" value="'+esc(t.sug)+'"></div><div><label>官方截止日期（如有）</label><input type="date" id="pf-off" value="'+esc(t.off)+'"></div>'
   +'<div><label>相關旅行日期</label><input type="date" id="pf-trip" value="'+esc(t.trip)+'"></div><div><label>官方網站</label><input id="pf-web" value="'+esc(t.web)+'" placeholder="例：https://…"></div>'
   +'<div><label>聯絡人</label><input id="pf-contact" value="'+esc(t.contact)+'"></div><div><label>對應預訂 ID（選填）</label><input id="pf-booking" value="'+esc(t.bookingId)+'"></div></div>'
   +'<label>詳細說明</label><textarea id="pf-desc">'+esc(t.desc)+'</textarea>'
   +'<label>完成條件</label><textarea id="pf-crit">'+esc(t.crit)+'</textarea>'
   +'<label>備註</label><textarea id="pf-note">'+esc(t.note)+'</textarea>'
   +'<div class="row" style="margin-top:8px"><button class="primary" data-ptask-save="'+esc(pEdit)+'">儲存</button><button class="ghost" data-ptask-cancel="1">取消</button></div>'
   +'<p class="muted">不要在任務中填寫完整護照號碼、信用卡號碼或簽證敏感資訊。</p></div>';
}
function pListTab(){
  const T=STATE.prepTasks||[];
  const f=pFilt;
  let list=T.filter(t=>{
    if(f.status && t.status!==f.status) return false;
    if(f.owner && t.owner!==f.owner) return false;
    if(f.cat && t.cat!==f.cat) return false;
    if(f.q){ const q=f.q.toLowerCase(); const hay=(t.title+' '+t.note+' '+t.desc+' '+t.cat).toLowerCase(); if(hay.indexOf(q)<0) return false; }
    return true;
  });
  list=pSortTasks(list,f.sort);
  const opt=(arr,val,all)=>'<option value="">'+all+'</option>'+arr.map(x=>'<option value="'+x[0]+'"'+(val===x[0]?' selected':'')+'>'+x[1]+'</option>').join('');
  const bar='<div class="card"><div class="grid cols2">'
   +'<div><label>搜尋</label><input id="pfQ" value="'+esc(f.q)+'" placeholder="任務名稱、說明或備註"></div>'
   +'<div><label>排序</label><select id="pfSort">'+opt([['due','到期日'],['pri','重要程度'],['upd','最後更新'],['cat','類別']],f.sort,'').replace('<option value="">','<option value="" hidden>')+'</select></div>'
   +'<div><label>任務狀態</label><select id="pfStatus">'+opt(P_STATUS.map(s=>[s,s]),f.status,'全部狀態')+'</select></div>'
   +'<div><label>負責人</label><select id="pfOwner">'+opt([['jun','均大'],['zi','姿大'],['both','共同']],f.owner,'全部負責人')+'</select></div>'
   +'<div><label>類別</label><select id="pfCat">'+opt(P_CATS.map(c=>[c,c]),f.cat,'全部類別')+'</select></div>'
   +'<div class="row" style="align-items:flex-end"><button class="primary" data-ptask-new="1">＋ 新增任務</button></div>'
   +'</div><p class="muted">顯示 '+list.length+' / '+T.length+' 項。</p></div>';
  return bar+pForm()+(list.map(pRow).join('')||'<div class="empty">沒有符合條件的任務。</div>');
}
function pCalTab(){
  const T=(STATE.prepTasks||[]).filter(t=>pIsActive(t)&&pDue(t));
  const mode='<div class="row" style="margin-bottom:8px"><button class="'+(pCal==='timeline'?'primary':'')+'" data-pcal="timeline">時間軸</button><button class="'+(pCal==='month'?'primary':'')+'" data-pcal="month">月份日曆</button><button data-pics="1">匯出 ICS 行事曆</button></div>';
  const note='<p class="muted">ICS 檔只包含任務名稱、類別與狀態，不包含預訂編號、住宿電話或其他私人資料。本頁不會發送背景推播提醒，請以行事曆 App 的提醒為準。</p>';
  if(pCal==='timeline'){
    const rows=pSortTasks(T,'due').map(t=>'<div class="card" style="'+(!pIsDone(t)&&pDays(pToday(),pDue(t))<0?'border-left:4px solid #B54708;':'')+'"><strong>'+esc(pDue(t))+'</strong>　'+esc(t.title)+'<p class="muted" style="margin:4px 0">'+esc(P_OWN[t.owner])+'｜'+esc(t.cat)+'｜'+esc(pDueLabel(t).split('（')[1].replace('）',''))+'｜'+esc(t.status)+'</p></div>').join('');
    return mode+note+(rows||'<div class="empty">目前沒有有日期的任務。</div>');
  }
  const [y,m]=pCalMonth.split('-').map(Number);
  const first=new Date(Date.UTC(y,m-1,1)).getUTCDay(); const days=new Date(Date.UTC(y,m,0)).getUTCDate();
  const byDay={}; T.forEach(t=>{ const d=pDue(t); if(d){ (byDay[d]=byDay[d]||[]).push(t); } });
  const months=['2026-12','2027-01','2027-02','2027-03'];
  const nav='<div class="row">'+months.map(k=>'<button class="'+(k===pCalMonth?'primary':'')+'" data-pcal-month="'+k+'">'+k.replace('-','/')+'</button>').join('')+'</div>';
  let cells=''; for(let i=0;i<first;i++) cells+='<td></td>';
  for(let dd=1;dd<=days;dd++){
    const key=y+'-'+String(m).padStart(2,'0')+'-'+String(dd).padStart(2,'0');
    const list=byDay[key]||[];
    cells+='<td style="vertical-align:top;min-width:44px;height:64px;border:1px solid #E7DACC;padding:4px"><div>'+dd+'</div>'
      +(list.length?'<div class="tag" title="'+esc(list.map(t=>t.title).join('、'))+'" style="font-size:11px">'+list.length+' 項</div>':'')+'</td>';
    if((first+dd)%7===0) cells+='</tr><tr>';
  }
  return mode+nav+note+'<div class="card" style="overflow-x:auto"><table style="border-collapse:collapse;width:100%"><thead><tr>'
    +['日','一','二','三','四','五','六'].map(x=>'<th style="padding:4px">'+x+'</th>').join('')+'</tr></thead><tbody><tr>'+cells+'</tr></tbody></table></div>'
    +'<p class="muted">將滑鼠停在數字上可看到當日任務，或切換至時間軸查看完整內容。</p>';
}
function pDocsTab(){
  const rows=(STATE.prepTasks||[]).filter(t=>t.pp).map(t=>'<tr><td style="padding:6px">'+esc(t.title)+(t.web?'<br><a href="'+esc(t.web)+'" target="_blank" rel="noopener">官方網站（請自行核實）</a>':'')+'</td>'
    +'<td><label class="row" style="margin:0;color:var(--text)"><input type="checkbox" class="check" data-pdoc="'+t.id+'|jun" '+(t.pp.jun?'checked':'')+'> 均大</label></td>'
    +'<td><label class="row" style="margin:0;color:var(--text)"><input type="checkbox" class="check" data-pdoc="'+t.id+'|zi" '+(t.pp.zi?'checked':'')+'> 姿大</label></td>'
    +'<td class="muted">'+esc(t.note)+'</td></tr>').join('');
  return '<div class="card"><p class="pending">請勿在本頁填寫完整護照號碼、信用卡號碼或簽證敏感資訊。電子文件僅記錄確認狀態，檔案請保存在裝置安全儲存空間。</p></div>'
    +'<div class="card" style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:left">項目</th><th>均大</th><th>姿大</th><th style="text-align:left">備註</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
const P_TRANS_FIELDS=[['flightNo','班次或列車編號'],['dep','出發時間'],['arr','抵達時間'],['depAp','出發機場或車站'],['arrAp','抵達機場或車站'],['terminal','航廈'],['seat','座位'],['code','訂位代號'],['baggage','行李額度'],['checkin','報到時間'],['pickup','接送安排']];
function pTransportTab(){
  const T=(STATE.prepTasks||[]).filter(t=>t.cat==='機票與火車');
  const cards=T.map(t=>'<div class="card"><strong>'+esc(t.title)+'</strong><p class="muted">'+esc(pDueLabel(t))+'｜'+esc(t.status)+'</p>'
    +'<div class="grid cols2">'+P_TRANS_FIELDS.map(([k,l])=>'<div><label>'+l+'</label><input data-pinfo="'+t.id+'|'+k+'" value="'+esc((t.info||{})[k]||'')+'" placeholder="待確認"></div>').join('')
    +'<div><label>付款狀態（與任務狀態分開）</label><select data-pinfo="'+t.id+'|pay">'+['未付款','部分付款','已付款','不適用'].map(s=>'<option'+(((t.info||{}).pay||'未付款')===s?' selected':'')+'>'+s+'</option>').join('')+'</select></div>'
    +'</div>'+(t.note?'<p class="muted">'+esc(t.note)+'</p>':'')+'</div>').join('');
  const hotels=DATA.hotels.map(h=>{ const s=STATE.hotelStatus[h.id]||{}; return '<div class="card"><strong>'+esc(h.city)+'　'+esc(h.en)+'</strong><p class="muted">'+esc(h.in)+' → '+esc(h.out)+'｜'+h.nights+' 晚｜'+(s.confirmed?'已確認':'待確認')+(s.paid?'｜已付款':'')+'</p></div>'; }).join('');
  const nights=DATA.hotels.reduce((a,h)=>a+h.nights,0);
  return '<h3>交通確認</h3><p class="muted">所有尚未確認的班次保留為待確認，不會自行填入任何班次或訂位資料。</p>'+(cards||'<div class="empty">沒有交通任務。</div>')
    +'<h3>住宿確認</h3><p class="muted">共 '+DATA.hotels.length+' 段住宿、'+nights+' 晚（依入住與退房日期自動計算）。訂房與付款狀態以住宿頁為準。</p>'+hotels
    +'<div class="row"><button data-go="sub" data-sub="hotels">前往飯店住宿頁</button><button data-go="sub" data-sub="transport">前往機票及火車頁</button></div>';
}
const P_CHECKS=[['quote','已詢價'],['dateOK','已確認服務日期'],['itineraryOK','已確認行程內容'],['ticketIncl','包含門票'],['transportIncl','包含交通'],['parkingIncl','包含停車費及過路費'],['noShopping','無強制購物'],['englishOK','英文溝通能力足夠']];
const P_TOUR_FIELDS=[['guide','司機或導遊姓名'],['phone','聯絡電話'],['whatsapp','WhatsApp'],['plate','車牌'],['hours','服務時間'],['cancel','取消政策'],['lastCheck','最後確認日期']];
function pToursTab(){
  const tours=(STATE.prepTasks||[]).filter(t=>t.cat==='包車與導遊').map(t=>{
    const c=(t.info&&t.info.checks)||{};
    return '<div class="card"><strong>'+esc(t.title)+'</strong><p class="muted">'+esc(pDueLabel(t))+'｜'+esc(t.status)+'</p>'
      +'<div class="grid cols2">'+P_TOUR_FIELDS.map(([k,l])=>'<div><label>'+l+'</label><input '+(k==='lastCheck'?'type="date" ':'')+'data-pinfo="'+t.id+'|'+k+'" value="'+esc((t.info||{})[k]||'')+'" placeholder="待填寫"></div>').join('')
      +'<div><label>費用付款狀態</label><select data-pinfo="'+t.id+'|pay">'+['未付款','部分付款','已付款','不適用'].map(s=>'<option'+(((t.info||{}).pay||'未付款')===s?' selected':'')+'>'+s+'</option>').join('')+'</select></div></div>'
      +'<div class="row" style="margin-top:6px;flex-wrap:wrap">'+P_CHECKS.map(([k,l])=>'<label class="row" style="margin:0;color:var(--text)"><input type="checkbox" class="check" data-pcheck="'+t.id+'|'+k+'" '+(c[k]?'checked':'')+'> '+l+'</label>').join('')+'</div>'
      +(t.note?'<p class="muted">'+esc(t.note)+'</p>':'')+'</div>';
  }).join('');
  const tickets=(STATE.prepTasks||[]).filter(t=>t.cat==='景點門票').map(t=>{
    const i=t.info||{};
    const sel=(k,l)=>'<div><label>'+l+'</label><select data-pinfo="'+t.id+'|'+k+'">'+['待核實','是','否'].map(s=>'<option'+((i[k]||'待核實')===s?' selected':'')+'>'+s+'</option>').join('')+'</select></div>';
    return '<div class="card"><strong>'+esc(t.title)+'</strong><div class="grid cols2" style="margin-top:6px">'
      +sel('free','是否免費')+sel('ticket','需要購票')+sel('pass','可使用套票')+sel('reserve','需提前預約')+sel('guideIncl','導遊費含門票')
      +'<div><label>官方購票連結（請自行核實）</label><input data-pinfo="'+t.id+'|web" value="'+esc(i.web||'')+'" placeholder="待填寫"></div></div>'
      +'<p class="muted" style="margin:6px 0">'+esc(t.note)+'</p></div>';
  }).join('');
  return '<h3>包車與導遊確認</h3><p class="muted">3/1 起原黃金三角私人司機不再隨行。所有服務內容與費用均為待確認，請在核實後勾選。</p>'+(tours||'<div class="empty">沒有包車任務。</div>')
    +'<h3>景點門票與宗教體驗確認</h3><p class="muted">未核實的門票價格、開放時間、套票制度與節慶日期，不應視為確定資訊。</p>'+(tickets||'<div class="empty">沒有門票任務。</div>');
}
function pContactsTab(){
  const C=STATE.prepContacts||[];
  const digits=s=>String(s||'').replace(/[^0-9]/g,'');
  const rows=C.map(c=>'<div class="card"><div class="row" style="justify-content:space-between"><strong>'+esc(c.name)+'</strong><span class="tag">'+esc(c.cat)+'</span></div>'
    +'<div class="grid cols2"><div><label>電話</label><input data-pcontact="'+c.id+'|phone" value="'+esc(c.phone)+'" placeholder="待填寫"></div>'
    +'<div><label>WhatsApp</label><input data-pcontact="'+c.id+'|wa" value="'+esc(c.wa)+'" placeholder="待填寫"></div>'
    +'<div><label>英文地址</label><input data-pcontact="'+c.id+'|addr" value="'+esc(c.addr)+'" placeholder="待填寫"></div>'
    +'<div><label>服務日期</label><input type="date" data-pcontact="'+c.id+'|svc" value="'+esc(c.svc)+'"></div></div>'
    +'<div class="row" style="margin-top:6px;flex-wrap:wrap">'
    +(digits(c.phone)?'<a class="tag" href="tel:+'+digits(c.phone)+'">撥打電話</a>':'<span class="muted">撥打：待填寫電話</span>')
    +(digits(c.wa)?'<a class="tag" href="https://wa.me/'+digits(c.wa)+'" target="_blank" rel="noopener">WhatsApp</a>':'')
    +(c.addr?'<button class="ghost" data-pcopy="'+esc(c.addr)+'">複製英文地址</button><a class="tag" href="'+gmapsUrl(c.addr)+'" target="_blank" rel="noopener">Google Maps</a>':'')
    +'<button class="ghost" data-pcontact-del="'+c.id+'" style="color:#9a2d1b">刪除</button></div>'
    +(c.note?'<p class="muted">'+esc(c.note)+'</p>':'')+'</div>').join('');
  const add='<div class="card"><h3>新增聯絡人</h3><div class="grid cols2"><div><label>名稱</label><input id="pcName"></div><div><label>類別</label><select id="pcCat">'
    +['飯店','司機','導遊','旅行社','緊急聯絡人','保險公司','駐外代表處','其他'].map(x=>'<option>'+x+'</option>').join('')+'</select></div>'
    +'<div><label>電話</label><input id="pcPhone"></div><div><label>WhatsApp</label><input id="pcWa"></div><div><label>英文地址</label><input id="pcAddr"></div><div><label>服務日期</label><input type="date" id="pcSvc"></div></div>'
    +'<div class="row" style="margin-top:8px"><button class="primary" data-pcontact-add="1">加入聯絡人</button></div></div>';
  return '<p class="muted">所有緊急聯絡資料須於出發前自行核實官方來源。未核實的電話與地址請保持空白。</p>'+rows+add;
}
const P_FINAL=['兩人護照','印度簽證（電子簽證已列印）','電子入境卡','機票（電子票）','首晚飯店地址（英文）','接機司機資訊','手機網路（eSIM）','信用卡與提款安排','現金（美金與印度盧比）','個人藥物','行李（已打包並核對）','充電設備與轉接插頭','票券與文件備份','旅遊保險','確認航班狀態','確認出發機場及航廈','確認前往桃園機場的交通'];
function pFinalTab(){
  const F=STATE.prepFinal||{};
  const rows=P_FINAL.map((x,i)=>{ const s=F['f'+i]||{}; return '<tr><td style="padding:6px">'+esc(x)+'</td>'
    +'<td style="text-align:center"><input type="checkbox" class="check" data-pfinal="f'+i+'|jun" '+(s.jun?'checked':'')+' aria-label="均大：'+esc(x)+'"></td>'
    +'<td style="text-align:center"><input type="checkbox" class="check" data-pfinal="f'+i+'|zi" '+(s.zi?'checked':'')+' aria-label="姿大：'+esc(x)+'"></td></tr>'; }).join('');
  const jun=P_FINAL.filter((x,i)=>(F['f'+i]||{}).jun).length, zi=P_FINAL.filter((x,i)=>(F['f'+i]||{}).zi).length;
  return '<div class="card"><p>出發前 24 小時請逐項確認。均大 '+jun+' / '+P_FINAL.length+'，姿大 '+zi+' / '+P_FINAL.length+'。</p></div>'
    +'<div class="card" style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:left">項目</th><th>均大</th><th>姿大</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function pcenterPage(){
  const s=pStats();
  const cards=[['出發倒數',s.days>0?s.days+' 天':(s.days===0?'今天出發':'旅程期間')],['完成率',s.pct+'%'],['全部待辦',s.open],['已完成',s.done],['尚未處理',s.pending],['等待確認',s.waiting],['即將到期（14 天內）',s.soon],['已逾期',s.overdue]];
  const tabs=[['tasks','待辦'],['calendar','重要期限'],['docs','證件'],['transport','交通與住宿'],['tours','包車與票券'],['contacts','通訊錄'],['final','24 小時確認']];
  const tabHtml='<div class="row" style="margin:10px 0;flex-wrap:wrap">'+tabs.map(([k,l])=>'<button class="'+(pTab===k?'primary':'')+'" data-ptab="'+k+'">'+l+'</button>').join('')+'</div>';
  let body;
  if(pTab==='calendar') body=pCalTab(); else if(pTab==='docs') body=pDocsTab(); else if(pTab==='transport') body=pTransportTab();
  else if(pTab==='tours') body=pToursTab(); else if(pTab==='contacts') body=pContactsTab(); else if(pTab==='final') body=pFinalTab(); else body=pListTab();
  return backBar()+V61_SYM+'<div class="v52-en">BEFORE THE ADVENTURE</div><h2>行前準備與確認中心</h2>'
    +'<p class="muted">資料只保存在這台裝置。兩台手機不會自動同步；請定期用「資料備份」匯出 JSON。本頁不會發送背景推播，所有提醒以頁面與行事曆為準。</p>'
    +'<div class="grid cols2">'+cards.map(([a,b])=>'<div class="card"><div class="muted">'+a+'</div><strong style="font-size:20px">'+b+'</strong></div>').join('')+'</div>'
    +'<div class="bar" aria-label="行前完成率"><i style="width:'+s.pct+'%"></i></div>'
    +tabHtml+body;
}

function prepHomeSection(compact){
  const s=pStats();
  const cd = s.days>0 ? '距離出發 <strong>'+s.days+'</strong> 天' : (s.days===0 ? '今天出發' : '旅程期間或已結束');
  const btn=(label,attrs,kind)=>v52Btn(label,attrs,kind);
  const tiles='<div class="v52-tiles">'
   +btn('行前待辦','data-pcenter-tab="tasks"','main')+btn('重要期限','data-pcenter-tab="calendar"','main')
   +btn('電子文件','data-pcenter-tab="docs"','light')+btn('預訂中心','data-go="sub" data-sub="booking"','light')
   +btn('雙人行李','data-go="sub" data-sub="prep"','light')+btn('聯絡通訊錄','data-pcenter-tab="contacts"','light')+'</div>';
  if(compact){
    return '<section class="card" aria-label="行前準備（旅行期間）"><div class="row" style="justify-content:space-between"><strong>行前準備與確認中心</strong><span class="muted">'+s.open+' 項待辦</span></div>'+tiles+'</section>';
  }
  const li=(arr,emp)=>arr.length? '<ul>'+arr.map(t=>'<li>'+esc(t.title)+'<span class="muted">｜'+esc(P_OWN[t.owner])+'｜'+esc(pDue(t))+'</span></li>').join('')+'</ul>' : '<p class="muted">'+emp+'</p>';
  const today=s.today, endSoon=pAddDay(today,7);
  const todayList=s.openList.filter(t=>pDue(t)&&pDue(t)<=today);
  const next7=s.openList.filter(t=>pDue(t)&&pDue(t)>today&&pDue(t)<=endSoon);
  const bookings=pSortTasks(s.openList.filter(t=>t.cat==='機票與火車'||t.cat==='住宿'),'due').slice(0,4);
  const own=o=>s.openList.filter(t=>t.owner===o).length;
  const stats=[['完成率',s.pct+'%'],['全部待辦',s.open],['已完成',s.done],['尚未處理',s.pending],['等待確認',s.waiting],['即將到期',s.soon]];
  return V61_SYM+'<section class="card v61-prep" aria-label="行前準備與確認中心" style="border:2px solid #E7AB45">'
   +'<div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="v52-en">BEFORE THE ADVENTURE</div><h2 style="margin:4px 0">行前準備與確認中心</h2><p style="margin:0">'+cd+'</p></div>'
   +'<div class="v52-feature-ic">'+v52Ic('ic-suitcase','v52-ic-lg')+v52Ic('ic-passport','v52-ic-lg')+v52Ic('ic-plane','v52-ic-lg')+'</div></div>'
   +'<div class="grid cols2" style="margin-top:8px">'+stats.map(([a,b])=>'<div class="card" style="padding:8px"><div class="muted">'+a+'</div><strong>'+b+'</strong></div>').join('')+'</div>'
   +'<div class="bar"><i style="width:'+s.pct+'%"></i></div>'
   +'<h3>今日需要處理</h3>'+li(todayList,'今日沒有需要處理的事項。')
   +'<h3>接下來 7 天</h3>'+li(next7,'接下來 7 天沒有到期事項。')
   +'<h3>重要預訂提醒</h3>'+li(bookings,'目前沒有未完成的交通或住宿任務。')
   +'<h3>負責人待辦</h3><p>均大 '+own('jun')+'｜姿大 '+own('zi')+'｜共同 '+own('both')+'</p>'
   +tiles+'</section>';
}
function pICS(){
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
  const esc2=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//JunDa ZiDa INDIA 2027//Prep//ZH','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
  (STATE.prepTasks||[]).filter(t=>pIsActive(t)&&pDue(t)).forEach(t=>{
    const d=pDue(t).replace(/-/g,''), next=pAddDay(pDue(t)).replace(/-/g,'');
    lines.push('BEGIN:VEVENT','UID:'+t.id+'@india2027-prep','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+d,'DTEND;VALUE=DATE:'+next,
      'SUMMARY:'+esc2('['+P_OWN[t.owner]+'] '+t.title),'DESCRIPTION:'+esc2(t.cat+'｜狀態：'+t.status),'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
function pDownloadICS(){
  try{
    const how=v73FileOut('JunDa_ZiDa_INDIA_2027_prep.ics', pICS(), 'text/calendar;charset=utf-8');
    if(how==='download') toast('已產生 ICS 行事曆檔');
  }catch(e){ showError('匯出失敗，請稍後再試。'); }
}
function pRerender(){ render("sub",{sub:"pcenter"}); }
function pTaskById(id){ return (STATE.prepTasks||[]).find(x=>x.id===id); }
document.addEventListener("click", function(ev){
  const t=ev.target.closest ? ev.target.closest("[data-ptab],[data-pcenter-tab],[data-ptask-new],[data-ptask-edit],[data-ptask-dup],[data-ptask-del],[data-ptask-save],[data-ptask-cancel],[data-pcal],[data-pcal-month],[data-pics],[data-pcontact-add],[data-pcontact-del],[data-pcopy]") : null;
  if(!t) return;
  safe(()=>{
    if(t.dataset.pcenterTab!==undefined){ pTab=t.dataset.pcenterTab; setTab("sub",{sub:"pcenter"}); return; }
    if(t.dataset.ptab!==undefined){ pTab=t.dataset.ptab; pEdit=null; pRerender(); return; }
    if(t.dataset.ptaskNew!==undefined || t.dataset.ptaskNew==="1"){ pEdit='new'; pRerender(); return; }
    if(t.dataset.ptaskEdit!==undefined){ pEdit=t.dataset.ptaskEdit; pRerender(); return; }
    if(t.dataset.ptaskDup!==undefined){ const o=pTaskById(t.dataset.ptaskDup); if(o){ const c=JSON.parse(JSON.stringify(o)); c.id='U'+Date.now().toString(36); c.title=o.title+'（複本）'; c.status='尚未處理'; c.doneDate=''; c.pp=c.pp?{jun:false,zi:false}:null; c.updated=pToday(); STATE.prepTasks.push(c); pSave(); toast('已複製任務'); pRerender(); } return; }
    if(t.dataset.ptaskDel!==undefined){ const id=t.dataset.ptaskDel; twoStepConfirm(t,'pdel-'+id,()=>{ STATE.prepTasks=STATE.prepTasks.filter(x=>x.id!==id); pEdit=null; pSave(); toast('已刪除任務'); pRerender(); }); return; }
    if(t.dataset.ptaskCancel!==undefined){ pEdit=null; pRerender(); return; }
    if(t.dataset.ptaskSave!==undefined){
      const v=id=>{ const el=document.getElementById(id); return el?el.value.trim():''; };
      const title=v('pf-title'); if(!title){ showError('請輸入任務名稱。'); return; }
      const isNew=t.dataset.ptaskSave==='new';
      const rec=isNew? {id:'U'+Date.now().toString(36),info:{},pp:null,link:null,attach:[],doneDate:''} : Object.assign({}, pTaskById(t.dataset.ptaskSave));
      Object.assign(rec,{title,cat:v('pf-cat'),owner:v('pf-owner'),pri:v('pf-pri'),sug:v('pf-sug'),off:v('pf-off'),trip:v('pf-trip'),web:v('pf-web'),contact:v('pf-contact'),bookingId:v('pf-booking'),desc:v('pf-desc'),crit:v('pf-crit'),note:v('pf-note')});
      const newStatus=v('pf-status');
      if(!rec.pp) pSetStatus(rec,newStatus); else rec.updated=pToday();
      rec.updated=pToday();
      if(isNew) STATE.prepTasks.push(rec); else STATE.prepTasks=STATE.prepTasks.map(x=>x.id===rec.id?rec:x);
      pEdit=null; pSave(); toast(isNew?'已新增任務':'已儲存任務'); pRerender(); return;
    }
    if(t.dataset.pcal!==undefined){ pCal=t.dataset.pcal; pRerender(); return; }
    if(t.dataset.pcalMonth!==undefined){ pCalMonth=t.dataset.pcalMonth; pCal='month'; pRerender(); return; }
    if(t.dataset.pics!==undefined){ pDownloadICS(); return; }
    if(t.dataset.pcopy!==undefined){ copyText(t.dataset.pcopy); return; }
    if(t.dataset.pcontactAdd!==undefined){
      const v=id=>{ const el=document.getElementById(id); return el?el.value.trim():''; };
      const name=v('pcName'); if(!name){ showError('請輸入聯絡人名稱。'); return; }
      STATE.prepContacts.push({id:'K'+Date.now().toString(36),name,cat:v('pcCat'),phone:v('pcPhone'),wa:v('pcWa'),addr:v('pcAddr'),svc:v('pcSvc'),note:''});
      pSave(); toast('已加入聯絡人'); pRerender(); return;
    }
    if(t.dataset.pcontactDel!==undefined){ const id=t.dataset.pcontactDel; twoStepConfirm(t,'pcdel-'+id,()=>{ STATE.prepContacts=STATE.prepContacts.filter(x=>x.id!==id); pSave(); pRerender(); }); return; }
  },"行前準備");
});
document.addEventListener("change", function(ev){
  const el=ev.target; if(!el || !el.dataset) return;
  safe(()=>{
    if(el.dataset.ptaskStatus!==undefined){ const t=pTaskById(el.dataset.ptaskStatus); if(t&&!t.pp){ pSetStatus(t,el.value); pSave(); pRerender(); } return; }
    if(el.dataset.ptaskOwner!==undefined){ const t=pTaskById(el.dataset.ptaskOwner); if(t){ t.owner=el.value; t.updated=pToday(); pSave(); pRerender(); } return; }
    if(el.dataset.ptaskDone!==undefined){ const t=pTaskById(el.dataset.ptaskDone); if(t){ pSetStatus(t, el.checked?'已完成':'處理中'); pSave(); pRerender(); } return; }
    if(el.dataset.pdoc!==undefined){ const [id,who]=el.dataset.pdoc.split('|'); const t=pTaskById(id); if(t&&t.pp){ t.pp[who]=el.checked; pApplyPP(t); pSave(); pRerender(); } return; }
    if(el.dataset.pinfo!==undefined){ const [id,k]=el.dataset.pinfo.split('|'); const t=pTaskById(id); if(t){ t.info=t.info||{}; t.info[k]=el.value; t.updated=pToday(); pSave(); } return; }
    if(el.dataset.pcheck!==undefined){ const [id,k]=el.dataset.pcheck.split('|'); const t=pTaskById(id); if(t){ t.info=t.info||{}; t.info.checks=t.info.checks||{}; t.info.checks[k]=el.checked; t.updated=pToday(); pSave(); } return; }
    if(el.dataset.pfinal!==undefined){ const [k,who]=el.dataset.pfinal.split('|'); STATE.prepFinal[k]=Object.assign({},STATE.prepFinal[k],{[who]:el.checked}); pSave(); pRerender(); return; }
    if(el.dataset.pcontact!==undefined){ const [id,k]=el.dataset.pcontact.split('|'); const c=(STATE.prepContacts||[]).find(x=>x.id===id); if(c){ c[k]=el.value; pSave(); } return; }
  },"行前準備");
  if(el.id==='pfStatus'){ pFilt.status=el.value; pRerender(); }
  else if(el.id==='pfOwner'){ pFilt.owner=el.value; pRerender(); }
  else if(el.id==='pfCat'){ pFilt.cat=el.value; pRerender(); }
  else if(el.id==='pfSort'){ pFilt.sort=el.value; pRerender(); }
  else if(el.id==='pfQ'){ pFilt.q=el.value; pRerender(); }
});

