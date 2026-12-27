/* ===== V7.3 第五批｜跨文化比較、煉金專區、每日實踐介面 ===== */
let crossSel = null, practiceMode = "auto";
function crossHome(){
  const m=CROSS_METHOD;
  const head='<div class="card"><h2>跨文化神秘學與宇宙觀</h2><p class="muted">Comparative Mysticism & Cosmology</p>'
    +m.p.map(x=>'<p>'+esc(x)+'</p>').join('')
    +'<p class="muted" style="font-size:12px">'+esc(m.note)+'</p>'
    +'<p class="muted" style="font-size:12px">內容標記：'+CROSS_FIELDS.map(f=>kindTag(f[2])).join(' ')+'</p></div>';
  const list=CROSS_TOPICS.map(t=>{
    const n=CROSS_FIELDS.reduce((a,f)=>a+cjkCount(t[f[0]]),0);
    const st=(STATE.knowledge&&STATE.knowledge[t.id]&&STATE.knowledge[t.id][soulWho])||{};
    return '<button class="card" style="text-align:left;width:100%" data-cross="'+t.id+'"><strong>'+t.no+'、'+esc(t.zh)+'</strong><br><span class="muted">'+esc(t.en)+'</span><br><span class="muted">七個面向・約 '+n.toLocaleString()+' 字'+(st.understood?'・已理解':'')+(st.fav?'・已收藏':'')+'</span></button>';
  }).join('');
  return head+soulWhoBar()+list;
}
function crossTopicPage(id){
  const i=CROSS_TOPICS.findIndex(t=>t.id===id); const t=CROSS_TOPICS[i];
  if(!t) return crossHome();
  const prev=CROSS_TOPICS[i-1], next=CROSS_TOPICS[i+1];
  const nav='<div class="row" style="margin:8px 0"><button data-cross="home">‹ 全部主題</button>'
    +(prev?'<button class="ghost" data-cross="'+prev.id+'">上一題：'+esc(prev.zh)+'</button>':'')
    +(next?'<button class="ghost" data-cross="'+next.id+'">下一題：'+esc(next.zh)+'</button>':'')+'</div>';
  const secs=CROSS_FIELDS.map(([k,l,kind],j)=>'<section class="card"><h3>'+(j+1)+'．'+esc(l)+' '+kindTag(kind)+'</h3><p>'+esc(t[k])+'</p></section>').join('');
  const refs=(typeof CROSS_REFS!=="undefined"&&CROSS_REFS[t.id])||[];
  const refHtml=refs.length?'<div class="card"><h3>參考文獻與延伸閱讀</h3><ul class="bv-mini">'+refs.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul></div>':'';
  return nav+'<div class="card"><h2>'+t.no+'、'+esc(t.zh)+'</h2><p class="muted">'+esc(t.en)+'</p>'+soulWhoBar()+knButtons(t.id)+'</div>'+secs+refHtml+nav;
}
function alchemyZonePage(){
  const Z=ALCHEMY_ZONE;
  const dayBtn=n=>{ const f=FLOW_DAYS.find(x=>x.day===n); return f?'<button class="ghost" style="min-height:30px;font-size:12px" data-journey-day="'+f.date+'">Day '+String(n).padStart(2,'0')+'（'+f.date.slice(5)+'）</button>':''; };
  const terms=Z.terms.map(t=>'<details class="card"><summary><strong>'+esc(t.zh)+'</strong> <span class="muted">'+esc(t.en)+'</span></summary>'
    +'<p><b>定義：</b>'+esc(t.def)+'</p><p><b>文獻來源：</b>'+esc(t.src)+'</p><p><b>常見圖像：</b>'+esc(t.img)+'</p><p><b>心理學與反思：</b>'+esc(t.psych)+'</p>'
    +'<div class="row" style="gap:4px">'+t.days.map(dayBtn).join('')+'</div></details>').join('');
  const rows=(typeof DAILY_ALCHEMY!=="undefined"?DAILY_ALCHEMY:[]).map(a=>{ const f=FLOW_DAYS.find(x=>x.day===a.n); const st=f?journeyStageOf(a.n):null;
    return '<tr><td>Day '+String(a.n).padStart(2,'0')+'</td><td>'+(f?esc(f.date.slice(5)):'')+'</td><td>'+esc(a.sym)+'</td><td>'+(st?esc(st.zh):'')+'</td><td>'+(f?'<button class="ghost" style="min-height:30px;font-size:12px" data-journey-day="'+f.date+'">前往</button>':'')+'</td></tr>'; }).join('');
  return '<div class="card"><h2>內在煉金術專區</h2><p class="muted">Inner Alchemy</p><p>'+esc(Z.intro)+'</p></div>'
    +'<div class="card"><h3>階段分類的差異 '+kindTag('歷史')+'</h3><p>'+esc(Z.stages)+'</p></div>'
    +'<div class="card" style="border-left:4px solid var(--saffron)"><h3>安全提醒</h3><p>'+esc(Z.safety)+'</p></div>'
    +'<h3>十一個核心象徵</h3>'+terms
    +'<div class="card" style="overflow-x:auto"><h3>22 天煉金象徵地圖</h3><p class="muted">每天的象徵會搭配當天的五個提問：'+ALCHEMY_QUESTIONS.map(esc).join('、')+'</p><table class="stack"><thead><tr><th>天數</th><th>日期</th><th>煉金象徵</th><th>旅程階段</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function practiceOf(n){ return (typeof DAILY_PRACTICE!=="undefined")&&DAILY_PRACTICE.find(p=>p.n===n); }
function practiceUse(p){ return practiceMode==="3"?"three":practiceMode==="10"?"ten":(p.level==="高"?"three":"ten"); }
function practiceCard(p,date,compact){
  const use=practiceUse(p), other=use==="three"?"ten":"three";
  const lab={three:"3 分鐘",ten:"10 分鐘"};
  const done=STATE.practiceDone&&STATE.practiceDone[date];
  return '<div class="card"><strong>'+(compact?'今日靈性實踐':'Day '+String(p.n).padStart(2,'0')+'（'+esc(date.slice(5))+'）')+'｜'+esc(p.title)+'</strong> <span class="tag">'+esc(p.type)+'</span> <span class="tag">行程強度：'+esc(p.level)+'</span>'
    +'<p><b>'+lab[use]+'：</b>'+esc(p[use])+'</p>'
    +'<details><summary>'+lab[other]+'版本</summary><p>'+esc(p[other])+'</p></details>'
    +'<p class="muted" style="font-size:13px">建議地點：'+esc(p.where)+'｜'+esc(p.note)+'</p>'
    +'<div class="row" style="gap:6px"><button class="'+(done?'primary':'ghost')+'" data-practice-done="'+date+'" aria-pressed="'+(!!done)+'">'+(done?'已完成':'標記完成')+'</button><span class="muted" style="font-size:12px">可自由跳過</span></div></div>';
}
function practiceModeBar(){
  return '<div class="row" style="margin:6px 0" role="group" aria-label="練習長度">'+[["auto","依行程強度"],["3","都用 3 分鐘"],["10","都用 10 分鐘"]].map(([k,l])=>'<button class="'+(practiceMode===k?'primary':'')+'" data-pmode="'+k+'">'+l+'</button>').join('')+'</div>';
}
function practicePage(){
  const doneN=Object.keys(STATE.practiceDone||{}).filter(k=>STATE.practiceDone[k]).length;
  const cards=FLOW_DAYS.map(f=>{ const p=practiceOf(f.day); return p?practiceCard(p,f.date,false):''; }).join('');
  return '<div class="card"><h2>每日靈性實踐</h2><p class="muted">Daily Practice・已完成 '+doneN+' / 22</p><p>每天一個可以在旅途中實際做到的小練習，分為 3 分鐘與 10 分鐘兩種長度。行程強度高的日子，預設顯示 3 分鐘版本。</p>'
    +'<details><summary>練習原則</summary><ul class="bv-mini">'+PRACTICE_RULES.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul></details></div>'
    +practiceModeBar()+cards;
}
function practiceDayHtml(n,date){ const p=practiceOf(n); return p?practiceCard(p,date,true):''; }
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("[data-cross],[data-pmode],[data-practice-done]"):null;
  if(!t) return;
  safe(()=>{
    if(t.dataset.cross){ crossSel=(t.dataset.cross==="home")?null:t.dataset.cross; flowTab="cross"; window.scrollTo(0,0); }
    if(t.dataset.pmode){ practiceMode=t.dataset.pmode; }
    if(t.dataset.practiceDone){ STATE.practiceDone=STATE.practiceDone||{}; const k=t.dataset.practiceDone; STATE.practiceDone[k]=!STATE.practiceDone[k]; saveState(); }
    const y=window.scrollY;
    render("sub",{sub:"flow"});
    if(!t.dataset.cross) window.scrollTo(0,y);
  },"第五批學習");
});

/* V7.3 第五批｜神聖場域探索：十二處宗教場所的靈性深度導覽 */
const SITE_FIELDS = [
 ["hist","歷史起源","歷史"],["deity","供奉神祇","神話"],["myth","相關神話","神話"],["text","經典來源","經典"],
 ["phil","宗教哲學","哲學"],["arch","建築與空間象徵","歷史"],["geo","神聖幾何","哲學"],["icon","神像、手印、持物與坐騎","神話"],
 ["ritual","宗教儀式","歷史"],["senses","聲音、香氣、祭火、植物與法器","歷史"],["etiquette","現場參拜禮儀","現代"],
 ["observe","可以觀察的文化細節","反思"],["reflect","個人生命反思","反思"]
];
const SITE_NOTE = "開放時間、參拜資格、攝影與電子用品規定經常調整，以下內容以現場公告與導遊說明為準。若提到能量場、脈輪或地球能量點，屬於特定信仰或現代象徵觀點，不是已被測量或證實的現象。";
const SACRED_SITES = [
{id:"t01", day:2, date:"2027-02-24", zh:"迦梨女神廟", en:"Kalkaji Mandir, New Delhi",
 hist:"德里最古老的女神廟之一，傳統說法認為其淵源很早；現存建築多為十八世紀以後所建，並在近代多次擴建（細節待核實）。",
 deity:"女神 Kalka，被視為迦梨（Kālī）的一種形態；信徒相信主神像是自然顯現的石頭（svayambhū）。",
 myth:"《女神頌》描述迦梨從杜爾迦的眉間出現，擊敗血滴魔（Raktabīja）：魔的每一滴血落地都會化成新的魔，迦梨便把血全部飲下。",
 text:"《女神頌》（Devī Māhātmya）第 7、8 章；各種往世書中的女神讚頌。",
 phil:"夏克提派把女神視為宇宙的力量本身；迦梨（Kālī）的名字與「時間」（kāla）相關，她吞噬一切，也帶來解脫。",
 arch:"主殿常被描述為多邊形的結構，四周有迴廊與供品攤（形制待現場確認）。從市井的熱鬧走到神龕前的擁擠，是北印度女神廟常見的空間經驗。",
 geo:"神龕位於建築的中心，信徒依順時針方向繞行；中心與繞行，是印度神廟最基本的空間秩序。",
 icon:"迦梨常見的形象是深色或黑色的身體、伸出的舌頭、頭骨項鍊、手持寶劍與斷首，有時腳踏在濕婆身上；此廟主神則以石頭與裝飾呈現。",
 ritual:"每日的阿拉蒂（āratī，燈火供養）；九夜節（Navarātri）期間人潮極多。信徒常供奉紅色的布（chunrī）、椰子與花。",
 senses:"鐘聲、搖鈴、信徒的呼喊；焚香與萬壽菊的氣味；紅色的布與粉末；燈火在神像前畫圈。",
 etiquette:"入內脫鞋，衣著遮蓋肩膀與膝蓋；神龕區通常不宜拍照；人潮擁擠時不要停在動線上；供品可在門外攤位購買，價格請先確認。",
 observe:"留意信徒如何在短短幾秒的瞻仰（darśana）中完成祈禱；觀察紅色在女神信仰中的使用。",
 ask:["這尊女神為什麼被認為是自然顯現的？","九夜節時，這裡有哪些特別的儀式？","迦梨在德里人的日常信仰中扮演什麼角色？"],
 reflect:"迦梨既可怕又慈悲。可以想想：我心中有沒有一個需要被「斬斷」的東西？我願意讓它被一次斬斷，還是慢慢放下？"},
{id:"t02", day:8, date:"2027-03-02", zh:"濕婆金廟", en:"Kashi Vishwanath Temple, Varanasi",
 hist:"十二座光明林伽（Jyotirliṅga）之一，歷史上多次被毀並重建；現存主殿由馬拉塔的 Ahilyabai Holkar 王后於 1780 年興建，錫克帝國的蘭吉特・辛格曾捐贈黃金覆蓋尖塔；2021 年啟用的寺廟走廊改變了周邊的空間。寺廟周邊有敏感的歷史與法律議題，參觀時請遵守安檢與攝影規定。",
 deity:"濕婆，以 Viśvanātha（宇宙之主）之名，以林伽的形式供奉。",
 myth:"光明林伽的神話說，梵天與毗濕奴爭論誰最偉大時，濕婆化為一根無盡的光柱，兩位神都找不到它的盡頭。瓦拉納西的傳統則相信，濕婆在臨終者耳邊低語解脫的真言。",
 text:"《室建陀往世書》中的〈迦尸篇〉（Kāśī Khaṇḍa）；《濕婆往世書》。",
 phil:"迦尸（Kāśī，瓦拉納西的古名）被視為「光之城」，死於此地被相信能得到解脫（mokṣa）；濕婆是毀滅者，也是讓形式回歸無形的轉化者。",
 arch:"北印度那加羅式（Nāgara）的尖塔，金色的屋頂；新的走廊把寺廟與恆河河壇連在一起，從河走到廟，是一條從水到火、從世俗到神聖的路線。",
 geo:"林伽立於圓形或方形的基座（yoni-pīṭha）上，基座的導水口引導供奉的水流出；林伽與基座常被解讀為濕婆與夏克提的結合。",
 icon:"濕婆常見的持物是三叉戟、手鼓（ḍamaru）、頭上的新月與恆河，頸上纏蛇；他的坐騎是公牛南迪（Nandi），通常面向神龕。",
 ritual:"清晨的芒格拉阿拉蒂（Maṅgala āratī）；信徒以恆河水、牛奶與木橘葉（bilva）灌頂林伽（abhiṣeka）。部分儀式需要事先登記，時間與資格請核實。",
 senses:"「Har Har Mahadev」的呼喊、鐘聲與海螺；檀香與焚香；木橘葉的三片葉；濕漉漉的石地板。",
 etiquette:"安檢嚴格，手機、相機與皮件常需寄放；外國旅客的入口與參拜方式請事先確認；不要在神龕前長時間停留。",
 observe:"留意信徒手上的恆河水銅壺、額頭上的三條橫線（tripuṇḍra），以及走廊上從河邊走來的人。",
 ask:["今天外國旅客可以進入哪些區域？","Ahilyabai Holkar 王后為什麼重建了這麼多寺廟？","這裡的阿拉蒂有幾種，各在什麼時間？"],
 reflect:"在一座相信死亡能帶來解脫的城市，可以想想：我生命中有什麼舊的形式，已經可以讓它回歸無形？"},
{id:"t03", day:8, date:"2027-03-02", zh:"廣目女神廟", en:"Vishalakshi Temple, Varanasi",
 hist:"被列為夏克提聖地（Śakti Pīṭha）之一，傳統上認為薩蒂的耳環（或眼睛）落在此地；寺廟位於 Mir Ghat 附近的巷弄中，據記載近代曾由南印度的 Nattukottai Chettiar 社群整修（待核實）。",
 deity:"女神 Viśālākṣī，「大眼睛的女神」，被視為帕爾瓦蒂的一種形態。",
 myth:"薩蒂因父親達剎侮辱濕婆而投身祭火；濕婆抱著她的身體悲痛起舞，毗濕奴以神輪把她的身體分成許多部分，落地之處成為夏克提聖地。",
 text:"多部往世書與《女神薄伽梵往世書》中的聖地名錄；不同文獻列出的聖地數量不同，有 51、52 或 108 處等說法。",
 phil:"夏克提聖地把女神的身體與印度的大地連在一起：神聖不只在天上，也分布在土地上。在迦尸的傳統中，廣目女神常被視為宇宙之主（Viśvanātha）的配偶，濕婆與女神在同一座城市裡互相成全。",
 arch:"寺廟規模不大，藏在狹窄的巷弄中；有資料指出其建築帶有南印度風格的元素（待現場確認）。",
 geo:"神龕與繞行路線構成一個小型的曼陀羅；巷弄中的寺廟，讓人從擁擠的城市突然進入一個安靜的中心。",
 icon:"女神常以裝飾華麗的神像呈現，信徒獻上紅色的硃砂（kumkum）與花。",
 ritual:"信徒常以硃砂供養（kumkum archana）；在九夜節與特定的齋戒日，女性信徒尤其多（細節待核實）。",
 senses:"硃砂的紅色粉末、茉莉或萬壽菊的花香、小鈴的聲音。",
 etiquette:"脫鞋，衣著保守；巷弄狹窄，請注意機車與牛；神龕內通常不宜拍照。",
 observe:"留意寺廟的位置如何藏在日常生活中，以及女性信徒的供養方式。濕婆金廟附近還有供奉食物女神的 Annapurna 神廟，可以留意瓦拉納西如何把「養育」與「解脫」放在同一片街區。",
 ask:["這裡被認為是薩蒂身體的哪一部分落下的地方？","寺廟的建築為什麼帶有南印度的風格？","附近還有哪些女神廟？"],
 reflect:"「大眼睛的女神」看見一切。可以想想：我最近有沒有不敢看清楚的事？如果用寬廣而溫柔的眼睛去看，它會不一樣嗎？"},
{id:"t04", day:8, date:"2027-03-02", zh:"黑怖畏神廟", en:"Kaal Bhairav Temple, Varanasi",
 hist:"瓦拉納西最重要的拜拉瓦（Bhairava）神廟之一，位於老城北側的巷弄中；現存建築的年代說法不一（待核實）。",
 deity:"Kāla Bhairava，濕婆的憤怒形態，被稱為瓦拉納西的「守城官」（Kotwal），傳統上被認為守護這座城市。",
 myth:"神話說，梵天的第五個頭因傲慢而被拜拉瓦砍下，頭骨黏在他手上，他背負著殺梵天之罪四處流浪，直到來到迦尸，頭骨才終於落下。",
 text:"《濕婆往世書》與《室建陀往世書・迦尸篇》中的相關敘述。",
 phil:"拜拉瓦代表時間與恐懼的力量；面對他，象徵面對自己的恐懼。傳統上，朝聖者在瓦拉納西參拜之後也會來向他致意；地方傳統也認為，死於迦尸的人在得到解脫之前，會先經過拜拉瓦的審視（Bhairavī yātanā），讓殘留的業被清償。",
 arch:"寺廟較小，入口在擁擠的巷子裡；空間緊湊，人與供品擠在一起。",
 geo:"拜拉瓦常被描述為守護方位的神，寺廟位置與城市的守護觀念相連。",
 icon:"拜拉瓦常以深色、怒目的形象出現，手持三叉戟、手鼓與頭骨碗；他的坐騎是一隻狗。",
 ritual:"信徒常在這裡繫上黑色的護身線（kālā dhāgā）；部分傳統中會以酒或芥子油供奉（現場做法請以寺方為準）。",
 senses:"芥子油燈的氣味、黑線、鈴聲；寺外可能有狗，與拜拉瓦的坐騎形成有趣的呼應。",
 etiquette:"巷弄極為擁擠，請注意隨身物品；脫鞋；不勉強參與繫線，若參與，費用請先確認。",
 observe:"留意手腕上繫著黑線的人，以及寺廟附近的狗如何被對待。",
 ask:["為什麼拜拉瓦被稱為瓦拉納西的守城官？","黑色護身線有什麼意義？","梵天頭骨落下的地方（Kapal Mochan）在哪裡？"],
 reflect:"拜拉瓦是恐懼的形象，也是守護者。可以想想：我的恐懼在保護我什麼？有沒有一個恐懼，已經可以退休了？拜拉瓦背著頭骨流浪，直到來到迦尸才放下；我有沒有一個背了很久的「頭骨」，正在等待一個可以放下的地方？"},
{id:"t05", day:9, date:"2027-03-03", zh:"鹿野苑", en:"Sarnath: Dhamek Stupa & Mulagandha Kuti Vihara",
 hist:"佛陀悟道後在此向五位同修初轉法輪。阿育王在此立石柱，柱頭的四獅子像今日是印度國徽，收藏於考古博物館；達美克佛塔現存的磚石結構多屬笈多時期（約五、六世紀）；根本香室寺由摩訶菩提協會於 1931 年建成。",
 deity:"佛陀；在根本香室寺中供奉佛陀像，並珍藏舍利。",
 myth:"五位曾與佛陀一起苦行的同修，原本約定不理會放棄苦行的他，卻在他走近時不由自主地起身迎接；這個故事與五比丘迎佛塔（Chaukhandi Stupa）相連。",
 text:"《轉法輪經》（巴利文 Dhammacakkappavattana Sutta）：中道、四聖諦與八正道。",
 phil:"初轉法輪的核心是中道：既不沉溺於感官享樂，也不走向極端的苦行；四聖諦則以苦、集、滅、道說明痛苦與解脫。",
 arch:"佛塔是佛教最早的紀念建築之一，圓形的塔身象徵佛陀的涅槃；根本香室寺內有日本畫家野生司香雪繪製的佛傳壁畫。",
 geo:"佛塔的圓形與繞行路線，構成一個以中心為核心的宇宙圖；法輪的八根輻條對應八正道。",
 icon:"博物館中著名的笈多時期鹿野苑佛像，雙手結轉法輪印（dharmacakra mudrā）；法輪兩側的鹿，象徵鹿野苑。",
 ritual:"信徒與僧人以順時針方向繞行佛塔；根本香室寺傍晚常有誦經（時間待核實）；每年特定節日會展示舍利（日期待核實）。",
 senses:"各國語言的誦經聲、酥油燈、鮮花供養、樹下的鳥聲。",
 etiquette:"順時針繞行佛塔；進入寺院脫鞋；不爬上遺址、不坐在佛像高處、不背對佛像拍照擺姿勢。",
 observe:"留意來自斯里蘭卡、泰國、緬甸、日本與藏區的朝聖者，用不同的方式表達敬意。",
 ask:["阿育王石柱原本的位置在哪裡？","達美克佛塔的外牆花紋是哪一個時期的？","根本香室寺的壁畫描繪了哪些故事？"],
 reflect:"佛陀第一次說法，對象是曾經離開他的五個人。可以想想：我有沒有一段關係，值得在誤解之後重新開始對話？"},
{id:"t06", day:11, date:"2027-03-05", zh:"摩訶菩提寺", en:"Mahabodhi Temple, Bodh Gaya",
 hist:"佛陀悟道之地，2002 年列入世界遺產。阿育王最早在此建立聖所；現存的磚造主塔主要屬笈多時期（約五、六世紀），十九世紀經過大規模的修復。寺廟由佛教徒與印度教徒共同組成的委員會管理。",
 deity:"佛陀；主殿內供奉結觸地印的佛像。",
 myth:"佛陀在菩提樹下發誓不證悟不起身；魔王（Māra）以恐懼與誘惑阻撓，佛陀以手觸地，請大地為他作證，大地回應，魔軍退散。",
 text:"巴利經典與佛傳文獻中的成道敘事；悟道後七週的事蹟見於律藏與相關佛傳。",
 phil:"覺悟不是得到某種神祕的力量，而是看清緣起與無常；觸地印象徵覺悟扎根於大地與當下。",
 arch:"高聳的主塔（約五十多公尺）、四角的小塔、石欄楯；金剛座（Vajrāsana）位於菩提樹下，標示佛陀悟道的位置。",
 geo:"主塔、菩提樹與金剛座構成一條東西向的軸線；四周的繞行步道，讓不同傳統的朝聖者以同一個中心為圓心。",
 icon:"觸地印（bhūmisparśa mudrā）：右手垂下觸地，左手置於膝上；菩提葉的心形是常見的象徵。",
 ritual:"繞行、大禮拜、點酥油燈、誦經、靜坐；不同國家的佛教團體在園區各處用自己的語言修行。",
 senses:"多語的誦經聲、酥油燈的光、菩提樹葉的沙沙聲、鮮花與焚香。",
 etiquette:"脫鞋；手機與相機的攜帶規定曾有調整，請依現場公告；不採摘菩提葉；不佔用他人的座位與蒲團；保持安靜。",
 observe:"留意園區內不同傳統的僧服顏色：南傳的橘黃、藏傳的紅色、日本的黑色，以及他們修行方式的差異。",
 ask:["今天在園區修行的有哪些國家的團體？","悟道後七週的地點各在哪裡？","這棵菩提樹與佛陀時代的菩提樹有什麼關係？"],
 reflect:"佛陀以手觸地，請大地作證。可以想想：在我的生命中，誰或什麼是我的「大地」，能為我真實的努力作證？"},
{id:"t07", day:12, date:"2027-03-06", zh:"薩蒂女神廟（Mangala Gauri）", en:"Mangala Gauri Temple, Gaya",
 hist:"位於伽耶市的山丘上，被列為夏克提聖地之一，傳統上認為薩蒂的胸部落在此地；現存建築的年代說法不一（待核實）。",
 deity:"女神 Maṅgala Gaurī，「吉祥的高麗女神」，被視為帕爾瓦蒂的一種形態；主神常以象徵性的石頭供奉。",
 myth:"與所有夏克提聖地相同：薩蒂投身祭火，濕婆抱著她起舞，她的身體被分成許多部分，落地之處成為聖地；此地因此被視為滋養與慈愛之地。",
 text:"多部往世書中的聖地名錄與地方傳統；不同文獻的記載並不一致。",
 phil:"胸部象徵滋養與慈愛，這座女神廟常被理解為母性與保護的力量；它也提醒我們，女神信仰中的身體並不被視為羞恥，而是神聖。Gaurī 的意思是「明亮的、白皙的」，Maṅgala 的意思是「吉祥」；在北印度與馬哈拉什特拉，已婚女性在特定月份的星期二，有為家人祈福的 Maṅgala Gaurī 齋戒傳統。",
 arch:"需要沿階梯上山，寺廟規模不大；山上的寺廟讓朝聖本身成為一段向上的路。",
 geo:"山與神龕構成一條垂直的軸線；登山本身就是一種從日常走向神聖的空間儀式。",
 icon:"信徒以紅色的布、硃砂與花裝飾女神。依比哈爾邦旅遊局的資料，神廟群內另有濕婆的神龕，以及杜爾迦、Dakshina Kali（南向迦梨）與降伏水牛魔女神的神像；確切位置可請導遊或廟方指出。",
 ritual:"信徒在神龕前點燈、供花；女性信徒常為家人祈求平安（儀式細節待核實）。",
 senses:"燈油與焚香、階梯上的腳步聲、山上的風與城市的聲音。",
 etiquette:"脫鞋，衣著保守；階梯可能陡峭，請量力而行；神龕內通常不宜拍照。",
 observe:"留意上山的信徒帶了什麼供品，以及女神在家庭生活中的角色。從山上往下看伽耶市，可以想像這座城市同時是祭祖之城，也是女神之城。",
 ask:["這座寺廟與其他夏克提聖地有什麼關係？","Dakshina Kali 神像在神廟群的哪一處？","當地人通常在什麼時候來這裡祈禱？"],
 reflect:"滋養是一種力量。可以想想：最近有誰滋養了我？我又在滋養誰？"},
{id:"t08", day:12, date:"2027-03-06", zh:"毗濕奴足印神廟", en:"Vishnupad Temple, Gaya",
 hist:"位於伽耶的法爾古河（Phalgu）畔，現存寺廟由 Ahilyabai Holkar 王后於 1787 年重建，她也是瓦拉納西濕婆金廟現存主殿的興建者。",
 deity:"毗濕奴；寺中供奉刻在玄武岩上的足印，約四十公分長，周圍以鍍銀的盆框起。",
 myth:"地方傳說中，阿修羅伽耶（Gayāsura）因苦行而身體神聖，毗濕奴把腳踩在他的胸上，讓他安息於地下；伽耶因此成為聖地。",
 text:"《伽耶往世書》（Gayā Māhātmya，見於《風神往世書》）等地方聖地文獻。",
 phil:"伽耶以祭祖儀式（piṇḍa dāna）聞名：子孫在此為祖先供奉飯糰，相信能幫助祖先得到安息與解脫。伽耶也和佛陀有關：佛典記載，佛陀悟道後不久，曾在伽耶附近的象頭山（Gayāsīsa）宣說《燃燒經》，說一切都在貪、瞋、癡之火中燃燒。同一座城市，同時保存了祭祖與熄滅之火的教導。",
 arch:"八角形的神殿與高聳的尖塔，以灰色石頭建成；河邊的台階是舉行祭祖儀式的地方。",
 geo:"足印位於神殿中心的八角形框中；八角形在印度建築中常被視為方與圓之間的過渡。",
 icon:"毗濕奴的足印上常可看到海螺、法輪等吉祥符號；毗濕奴的坐騎是金翅鳥迦樓羅（Garuḍa）。",
 ritual:"祭祖儀式（piṇḍa dāna）由祭司主持，每年特定時期（Pitṛ Pakṣa）人潮最多。",
 senses:"祭司的誦唸、米飯與芝麻、法爾古河邊的沙、焚香。地方傳說中，法爾古河因悉多的詛咒而在地下流動，所以河床常常看起來是乾的（民間傳說）。",
 etiquette:"寺廟可能不允許非印度教徒進入內殿，請遵守限制，必要時只參觀外圍；不拍攝進行中的祭祖儀式與家屬。",
 observe:"留意為祖先舉行儀式的家庭，以及祭司如何引導他們。",
 ask:["今天外國旅客可以參觀哪些區域？","伽耶的祭祖儀式需要哪些步驟？","法爾古河為什麼常常看起來是乾的？"],
 reflect:"這裡是為祖先祈禱的地方。可以想想：我從家族繼承了什麼？有什麼想對已經離開的人說？"},
{id:"t09", day:12, date:"2027-03-06", zh:"菩提伽耶的各國佛寺", en:"International Monasteries of Bodh Gaya",
 hist:"二十世紀以來，許多佛教國家在菩提伽耶建立寺院：泰國寺（Wat Thai Buddhagaya）是最早的之一，建於 1950 年代；日本的印度山日本寺建於 1970 年代；大佛像（約 25 公尺）由日本的大乘教團建造，1989 年揭幕；不丹皇家寺院以泥塑浮雕聞名；藏傳佛教的德噶寺（Tergar）與噶舉派的祈願法會相關（開放與預約待核實）。",
 deity:"佛陀；藏傳寺院也供奉蓮花生大士、度母與歷代上師等。",
 myth:"各寺的壁畫與浮雕多取材自佛傳：誕生、出家、苦行、悟道、初轉法輪與涅槃。",
 text:"南傳寺院以巴利經典為主，日本與藏傳寺院則以大乘經典與各自的論典為主。",
 phil:"同一位佛陀，在不同的文化中被以不同的方式理解：南傳重視戒定慧的次第，日本佛教有禪與淨土等宗派，藏傳佛教融合顯教與密教。",
 arch:"泰國寺的金色屋頂與彎曲的簷角、日本寺的木構與簡潔、不丹與藏傳寺院的彩繪與轉經筒，像一座小小的佛教世界博覽會。",
 geo:"藏傳寺院常可看到曼陀羅的壁畫或立體壇城；日本庭園則以留白與石組表現空間。",
 icon:"泰國佛像常見細長的火焰形頂髻；藏傳寺院有多臂的本尊像；日本寺多以莊嚴簡潔的坐佛呈現。",
 ritual:"誦經的節奏與語言各不相同：巴利語、日語、藏語；藏傳寺院可能有法會與誦經，時間待核實。",
 senses:"泰國寺的金色光澤、日本寺的木頭氣味、藏傳寺院的酥油燈與低沉的長號。",
 etiquette:"每座寺院規定不同：脫鞋、不拍攝修行中的僧人、在藏傳寺院依順時針轉動轉經筒；部分寺院需要預約。",
 observe:"比較不同國家的佛像臉部表情、手印與裝飾風格。",
 ask:["這座寺院屬於哪一個傳統？","寺院的僧人平常如何安排一天？","藏傳寺院的壁畫描繪了什麼？"],
 reflect:"同一個覺悟，被不同的文化用不同的方式記住。可以想想：如果把這趟旅程的領悟帶回台灣，它會長成什麼樣子？"},
{id:"t10", day:15, date:"2027-03-09", zh:"Bom Jesus 大教堂與 Sé 大教堂（背景閱讀）", en:"Basilica of Bom Jesus & Sé Cathedral, Old Goa",
 hist:"Bom Jesus 大教堂於 1605 年祝聖，屬於耶穌會，是 UNESCO 所列「果阿的教堂與修道院」（1986）之一；附近的 Sé 大教堂奉獻給亞歷山卓的聖加大利納，於 1619 年完工，是亞洲規模最大的教堂之一。（這次住在度假村，不前往）",
 deity:"天主教的崇敬對象；Bom Jesus 的意思是「仁慈的耶穌」或「聖嬰耶穌」，教堂內保存聖方濟・沙勿略的遺骨。",
 myth:"聖方濟・沙勿略是耶穌會的創始成員之一，1542 年抵達果阿，此後在印度、東南亞與日本傳教，1552 年在中國廣東外海的上川島去世，遺體後來被運回果阿。",
 text:"天主教的聖經與聖人傳記傳統；耶穌會的會憲與傳教文獻。",
 phil:"天主教重視聖人作為信仰的榜樣，以及聖物作為紀念與祈禱的媒介；這與印度傳統中對聖者與聖地的敬重有相似之處，但神學基礎不同。",
 arch:"Bom Jesus 是巴洛克風格，外牆以紅褐色的紅土石（laterite）建成，正面可見耶穌會的 IHS 標誌；聖人的墓由托斯卡納大公科西莫三世贈送，由義大利工匠製作。",
 geo:"拉丁十字形的平面與祭壇的軸線，是天主教堂常見的空間秩序；信徒從入口走向祭壇，象徵從世俗走向神聖。",
 icon:"祭壇上的聖依納爵・羅耀拉像、聖方濟・沙勿略的銀棺；IHS 是耶穌名字的縮寫。",
 ritual:"彌撒；每年 12 月 3 日是聖方濟・沙勿略的瞻禮；聖人遺骨約每十年公開展示一次。",
 senses:"教堂的鐘聲、蠟燭、木頭與舊石頭的氣味、詩班的歌聲。",
 etiquette:"衣著遮蓋肩膀與膝蓋；彌撒進行時請保持安靜，不在祭壇附近走動或拍照；遵守教堂的攝影規定。",
 observe:"比較教堂中的聖人像與印度教神廟的神像：兩者如何被裝飾、被敬拜？",
 ask:["聖方濟・沙勿略的遺骨最近一次公開展示是什麼時候？","Sé 大教堂的「金鐘」有什麼故事？","葡萄牙時期的教堂如何融合當地的工藝？"],
 reflect:"一位一生都在移動的傳教士，最後被安放在這裡。可以想想：我的旅程，最後想安放在哪裡？"},
{id:"t11", day:17, date:"2027-03-11", zh:"曼格什寺（背景閱讀）", en:"Shri Mangueshi Temple, Ponda, Goa",
 hist:"寺廟紀錄將林伽的遷移定為 1560 年：在葡萄牙統治的宗教迫害時期，林伽從 Kushasthali（今 Cortalim）被移到 Ponda 地區的 Priol；1739 年，馬拉塔的 Peshwa 把 Mangeshi 村捐給寺廟；1973 年的修繕安裝了金色的寶瓶頂（kalaśa）。（這次住在度假村，不前往）",
 deity:"濕婆，以 Maṅgeśa 之名供奉為林伽；是許多 Gaud Saraswat 婆羅門家族的家族神。",
 myth:"流行的地方傳說是：濕婆化身為老虎嚇唬帕爾瓦蒂，帕爾瓦蒂驚呼「救救我，山之主！」（trāhi māṃ Girīśa），濕婆的名字 Maṅgirīśa 便由此而來（民間傳說）。",
 text:"地方的寺廟傳統與往世書中的濕婆敘事。",
 phil:"一座被搬遷的神廟，提醒我們信仰可以在迫害中被保存下來；神聖不只在原址，也在信徒的記憶與實踐中延續。家族神（kuladevatā）的觀念，讓許多遷居各地的家族仍會回到這裡，把個人的生命與祖先的土地連在一起。",
 arch:"白色的主殿、圓頂與燈塔（dīpastambha）是寺廟的特色，建築融合了印度教與葡萄牙時期的元素；寺前有水池。",
 geo:"燈塔立在寺前的軸線上，節慶時點滿油燈；水池、燈塔與主殿構成一條從水到火、從外到內的路線。",
 icon:"林伽與基座；公牛南迪面向神龕。節慶時，林伽常以花環、布料或金屬面具妝點，轎行時則以神的面具或小像代表神出巡（細節以現場為準）。",
 ritual:"日常的供奉與阿拉蒂；節慶時有轎行（pālkhī）與燈塔點燈（日期待核實）。",
 senses:"點燈時的油香、鐘聲、熱帶植物與花環。",
 etiquette:"入寺請依現場服裝與攝影規定；部分區域可能只限信徒進入；不在燈塔上攀爬。",
 observe:"留意寺廟建築中的葡萄牙元素，例如窗戶與圓頂的形式。印度著名的歌手世家 Mangeshkar，姓氏就來自這個村子，可以看到一座寺廟如何成為一個家族的名字。",
 ask:["林伽從原址搬遷的故事，寺方如何記錄？","燈塔在什麼節慶時點亮？","這座寺廟與哪些家族有關？"],
 reflect:"一個被迫搬家的神聖，在新的地方重新扎根。可以想想：我生命中有什麼重要的東西，也曾經換過位置，卻沒有失去？"},
{id:"t12", day:17, date:"2027-03-11", zh:"Shantadurga 寺（背景閱讀）", en:"Shri Shantadurga Temple, Kavlem, Goa",
 hist:"據寺方與地方記載，女神像在十六世紀葡萄牙統治時期從沿海的 Quelossim 遷到內陸的 Kavlem；現存寺廟建於十八世紀，與馬拉塔王國的大臣相關（細節待核實）。（這次住在度假村，不前往）",
 deity:"女神 Śāntādurgā，「寂靜的杜爾迦」，神像兩側常可見濕婆與毗濕奴的林伽或形象。",
 myth:"傳說濕婆與毗濕奴之間發生激烈的爭鬥，杜爾迦以調停者的身分出現，雙手各持一位神，讓雙方平息，因此被稱為「寂靜的杜爾迦」。",
 text:"杜爾迦的主要經典來源是《女神頌》；Shantadurga 的調停故事，則主要見於果阿的地方傳說與寺廟記載。",
 phil:"女神在這裡不是戰鬥者，而是調停者：力量用來讓衝突平息，而不是讓一方獲勝。杜爾迦在《女神頌》中以戰勝魔王聞名，Shantadurga 則呈現她的另一面：同一份力量，可以用來斬斷，也可以用來和解。她也是許多果阿家族的家族神。",
 arch:"建築融合了印度教寺廟與葡萄牙、歐洲的元素：拱窗、圓頂與燈塔並存；寺前有水池。",
 geo:"主殿、燈塔與水池的軸線，與果阿其他印度教寺廟相似，形成地方特有的寺廟形制。",
 icon:"女神像居中，兩側為濕婆與毗濕奴，象徵兩種力量在女神的調停下並存。",
 ritual:"日常的供奉；節慶時有轎行與燈塔點燈（日期待核實）。",
 senses:"油燈、花環、寺廟鐘聲、水池旁的濕潤空氣。",
 etiquette:"入寺請依現場服裝與攝影規定；部分區域可能只限信徒進入。",
 observe:"比較這座寺廟與曼格什寺的建築與燈塔，看看果阿的印度教寺廟有哪些共同的特色。",
 ask:["女神從原址遷到這裡的過程，寺方如何記載？","兩側的濕婆與毗濕奴在儀式中如何被敬拜？","果阿的寺廟為什麼常有燈塔？"],
 reflect:"寂靜的杜爾迦用力量讓衝突平息。可以想想：在我的關係裡，有沒有一個需要被溫柔調停的地方？我能不能成為那個讓雙方都被聽見的人？調停不是放棄立場，而是相信兩邊都有值得被保留的東西。"}
];

