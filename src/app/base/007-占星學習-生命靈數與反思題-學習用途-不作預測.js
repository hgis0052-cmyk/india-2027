/* ===== 占星學習、生命靈數與反思題（學習用途，不作預測） ===== */
DATA.navagraha = [
 {zh:"太陽",sa:"Surya",note:"自我、權威與光明的象徵。在傳統中與父親、政治權威相關。"},
 {zh:"月亮",sa:"Chandra",note:"心緒、情感與滋養的象徵。"},
 {zh:"火星",sa:"Mangala",note:"行動、勇氣與能量的象徵。"},
 {zh:"水星",sa:"Budha",note:"思考、語言與學習的象徵。"},
 {zh:"木星",sa:"Brihaspati / Guru",note:"智慧、老師與擴展的象徵。"},
 {zh:"金星",sa:"Shukra",note:"藝術、美感與關係的象徵。"},
 {zh:"土星",sa:"Shani",note:"紀律、時間與責任的象徵。"},
 {zh:"羅睺",sa:"Rahu",note:"北交點的印度占星稱呼，代表慾望與追求。"},
 {zh:"計都",sa:"Ketu",note:"南交點的印度占星稱呼，代表超脫與放下。"}
];
DATA.nakshatras = ["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
DATA.lifeNumbers = {
 1:{key:"開始、主動、探索",prompt:"今天有什麼是你想主動開始的？"},
 2:{key:"合作、關係、耐心",prompt:"今天哪一段關係需要多一點耐心或傾聽？"},
 3:{key:"表達、創意、交流",prompt:"今天你想用什麼方式表達自己的感受？"},
 4:{key:"穩定、建立、實踐",prompt:"今天哪一件小事可以讓你們的計畫更穩固？"},
 5:{key:"自由、變化、冒險",prompt:"今天你願意嘗試什麼不熟悉的事？"},
 6:{key:"照顧、責任、陪伴",prompt:"今天你如何照顧身邊的人，也照顧自己？"},
 7:{key:"研究、內省、理解",prompt:"今天哪一個問題值得你安靜下來想清楚？"},
 8:{key:"行動、力量、成果",prompt:"今天你想把哪個想法變成具體的行動？"},
 9:{key:"完成、感謝、放下",prompt:"今天有什麼值得感謝，又有什麼可以放下？"}
};
DATA.moonThemes = {
 "新月":"新的開始與意向設定","眉月（漸盈）":"嘗試與累積","上弦月":"行動與決定","盈凸月":"調整與完善",
 "滿月":"完成與看見","虧凸月":"回顧與分享","下弦月":"放下與整理","殘月（漸虧）":"靜默與休息"
};
DATA.zodiacNotes = {
 "牡羊":"行動、開創","金牛":"感官、穩定","雙子":"交流、好奇","巨蟹":"家庭、安全感","獅子":"表現、熱情","處女":"細節、服務",
 "天秤":"關係、平衡","天蠍":"深入、轉化","射手":"探索、信念","摩羯":"結構、責任","水瓶":"獨立、群體","雙魚":"想像、慈悲"
};


/* =========================================================
   儲存層（LocalStorage，含錯誤處理）
   ========================================================= */
const STORE_KEY = "ella-india-2027-v1";
/* V8.0 P0：儲存位置永遠是 STORE_KEY；APP_VERSION 只用於程式版本與資料結構遷移，絕不用來建立新的空白資料 */
const APP_VERSION="V9.0-b1", APP_SCHEMA=2;
const V80_META_KEY=STORE_KEY+"-meta", V80_CLOUD_KEY=STORE_KEY+"-cloud", V80_ACK_KEY=STORE_KEY+"-ack";
const V80_TAB=Math.random().toString(36).slice(2,10);
let v80Load={fresh:false,ok:true,len:0,rescueKey:"",blocked:false,err:"",prevMeta:null,integrity:[]};
let v80RescueRaw="", v80Save={state:"idle",at:"",okAt:"",err:"",sheetLabel:""}, v80LastErrAt=0, v80BusyText="", v80PendEnc=null;
let v80Cloud={avail:null,db:null,uid:null,status:"off",msg:"",remote:null,busy:false,again:false,timer:null,slow:null};
/* 行程建議優化版（2027/2/23–3/7 北印度 13 天）。
   原則：保留城市順序、已確認航班／火車／住宿、指定必去景點、宗教文化主題；
   只調整順序、停留、緩衝、午餐與彈性項目。交通時間為估計值，需實際核對。 */
const ITIN_OPT = {
 d01:{ slots:[
  ["08:00–10:30","桃園國際機場，報到、托運行李",""],
  ["11:00–15:35","已購買｜長榮航空 @@TOKEN:t3@@ 直飛（T2 出發，T3 抵達，飛行 7 小時 05 分）｜固定行程",""],
  ["15:35–17:00","印度入境、領取行李（排隊時間不固定，已預留緩衝）",""],
  ["17:00–18:00","私人專車接機","!"],
  ["18:00–18:45","飯店入住、休息",""],
  ["19:00–19:40","India Gate 印度門",""],
  ["20:00–21:00","Connaught Place 康諾特廣場、晚餐",""],
  ["視抵達時間","Gurudwara Bangla Sahib 錫克教金頂神廟，不要勉強","~"],
  ["21:30","返回飯店",""]
 ], notes:["確認電子簽證及電子入境卡","核對接機司機姓名及車牌","不要抵達第一天就安排過多景點","飯店若位於老德里巷弄，確認行李搬運及下車地點"],
 changes:["入境與行李領取列為彈性緩衝，班次與接機時間未改動"] },

 d02:{ slots:[
  ["07:45–08:30","私人專車前往南德里",""],
  ["08:30–09:45","Kalkaji Mandir 迦梨女神廟（優先）","*"],
  ["10:00–11:30","Lotus Temple 蓮花寺（優先；入場前確認開放時間與安檢）","*"],
  ["11:30–12:45","午餐（南德里一帶，可提前用餐）",""],
  ["13:00–14:15","Qutub Minar 顧特卜塔",""],
  ["14:45–16:15","Humayun's Tomb 胡馬雍陵",""],
  ["16:45–18:15","Akshardham 阿克薩達姆神廟（實際入場截止時間待確認；電子用品管制）","!"],
  ["19:00–20:00","晚餐",""],
  ["20:30","返回飯店",""]
 ], notes:["迦梨女神廟與蓮花寺必須優先參觀","阿克薩達姆神廟有電子用品管制，實際入場截止時間須確認，來不及則改備用安排"],
 changes:["迦梨女神廟與蓮花寺維持第一、二順位，並提前 30 分鐘開始","顧特卜塔與胡馬雍陵提前約 45 分鐘，阿克薩達姆前移並留出安檢緩衝"] },

 d03:{ slots:[
  ["08:00–09:00","私人專車前往老德里",""],
  ["09:00–09:30","Sri Digambar Jain Lal Mandir 耆那教神廟",""],
  ["09:30–11:00","Red Fort 德里紅堡","*"],
  ["11:15–12:00","Jama Masjid 賈瑪清真寺（參觀規定待核實）",""],
  ["12:00–12:40","Chandni Chowk 月光市集（可縮短）","~"],
  ["12:40–13:10","午餐（老德里，選擇短時間用餐）",""],
  ["13:15–19:30","私人專車前往齋浦爾，途中休息 45 分鐘（估計約 6 小時，實際依路況）",""]
 ], notes:["香料市場（Khari Baoli）列為備選，時間不足則略過","原行程 14:00 才出發，抵達偏晚；改為 13:15 出發，減少夜間行車"],
 changes:["香料市場改為備選，出發提前 45 分鐘，減少夜間行車"] },

 d04:{ slots:[
  ["08:00–10:00","Amber Fort 琥珀堡、Sheesh Mahal 鏡宮（早上較涼爽、人潮較少；象轎與入場時段待核實）","*"],
  ["10:15–11:00","Jal Mahal 水之宮外觀（沿途，不入內）",""],
  ["11:15–12:15","午餐",""],
  ["12:30–14:00","City Palace 城市宮殿","*"],
  ["14:00–14:45","Jantar Mantar 古代天文台",""],
  ["15:00–15:30","Govind Dev Ji 克里希納神廟（與城市宮殿建築群相近；祭祀時段待核實）",""],
  ["15:45–16:30","風之宮內部 Hawa Mahal（視入場時間）","~"],
  ["16:45–17:45","Tripolia Bazaar 傳統工藝市場",""],
  ["17:45–18:30","Johari Bazaar 珠寶市場",""],
  ["19:30–20:30","晚餐，可選拉賈斯坦民俗表演","~"]
 ], notes:["琥珀堡安排在上午，避開中午炎熱","城市宮殿、天文台與克里希納神廟集中在同一區，減少往返"],
 changes:["琥珀堡改為第一站（上午），城市宮殿與天文台、克里希納神廟連成一區，原行程要橫跨市區四次","風之宮內部改為視入場時間的彈性項目"] },

 d05:{ slots:[
  ["08:00–10:00","私人專車前往 Abhaneri（估計約 2 小時，實際依路況）",""],
  ["10:00–10:45","Chand Baori 月亮階梯井","*"],
  ["10:45–11:15","Harshat Mata 女神廟",""],
  ["11:30–12:30","午餐（沿途）",""],
  ["13:00–14:30","Fatehpur Sikri 法特普爾西克里古王城、Panch Mahal 五層宮殿","*"],
  ["14:45–15:15","Sheikh Salim Chishti 蘇菲聖人陵墓",""],
  ["15:30–16:00","Buland Darwaza 勝利之門",""],
  ["16:00–17:30","私人專車前往阿格拉（估計，待核實）",""],
  ["18:00","飯店入住、晚餐",""]
 ], notes:["Taj Mahotsav 泰姬文化藝術節若仍舉辦，列為彈性行程；活動日期未公布前不標記為已確定","原行程估計 8 小時含休息，本版已把午餐與景點串接，實際車程待核實"],
 changes:["午餐與景點銜接，去除 14:00 前的空檔","法特普爾西克里提前至 13:00，抵達阿格拉的時間調整為 18:00 前後"] },

 d06:{ slots:[
  ["06:15–06:45","前往泰姬瑪哈陵、安檢",""],
  ["06:45–09:00","Taj Mahal 泰姬瑪哈陵日出、主陵墓（以官方開放與日出時間為準）","*"],
  ["09:00–10:15","返回飯店早餐、休息",""],
  ["10:30–12:30","Agra Fort 阿格拉堡",""],
  ["12:30–13:30","午餐",""],
  ["13:45–14:30","Itimad-ud-Daulah 小泰姬陵",""],
  ["14:45–15:30","Marble Inlay Workshop 大理石鑲嵌工坊（不強制購物）","~"],
  ["16:15–18:00","Mehtab Bagh 月光花園、夕陽（隔河眺望泰姬瑪哈陵）",""],
  ["18:30–19:00","返回飯店",""],
  ["20:00","整理行李、提早休息（隔天清晨搭車）","!"]
 ], notes:["泰姬瑪哈陵一般星期五休館（本日為週日）","選擇含主陵墓的門票","隔天清晨需搭火車，晚上提早休息"],
 changes:["上午與下午之間加入早餐與休息","大理石工坊時間縮短，月光花園改為夕陽時段"] },

 d07:{ slots:[
  ["04:45","起床",""],
  ["05:00–05:30","退房、前往 Agra Cantt 火車站（預留緩衝）",""],
  ["06:00–13:00","Vande Bharat Express 20176（AGC → BNRS），建議 EC 或 CC 座位（班表參考，待訂票確認）","!"],
  ["13:00–14:30","車站接送、前往飯店（班次延誤時此段順延）",""],
  ["15:00–15:45","飯店入住、休息",""],
  ["16:00–17:00","恆河河壇初探（沿河步行）",""],
  ["17:15–19:00","Ganga Aarti 恆河夜祭（季節性時間，抵達前核實）","*"],
  ["21:00","返回飯店",""]
 ], notes:["原黃金三角私人司機從今天起不再隨行，改為預約接送、當地專車、導遊安排、步行及嘟嘟車","恆河夜祭預訂參考：https://gyg.me/Ibz41c5p"],
 changes:["入住後先休息，再安排河壇步行，避免連續長途後直接進入活動"] },

 d08:{ slots:[
  ["06:00–07:15","恆河日出私人遊船（須確認救生衣與開船時間）","*"],
  ["07:30–08:15","早餐",""],
  ["08:30–09:15","Assi Ghat 阿西河壇",""],
  ["09:45–10:45","Manikarnika Ghat 火葬河壇（不拍攝火化中的亡者及家屬）",""],
  ["11:00–12:30","Kashi Vishwanath 濕婆金廟（確認外國旅客參拜資格及電子用品管制）","*"],
  ["12:45–13:30","午餐",""],
  ["13:45–14:45","Vishalakshi 廣目女神廟","*"],
  ["15:00–16:00","Kaal Bhairav 黑怖畏神廟",""],
  ["16:15–17:15","Vishwanath Gali 宗教用品市集",""],
  ["17:30–18:30","Banarasi Silk 傳統絲綢工坊（不接受強制購物，可略過）","~"],
  ["18:30 以後","恆河及古城自由活動",""]
 ], notes:["彈性宗教景點（不可全部排入同一天）：Durga Kund 杜爾迦女神廟、Sankat Mochan 哈努曼神廟、Tulsi Manas Temple、Varahi Devi 女神廟","導遊需求：英文私人宗教文化導遊（神話、歷史、哲學、儀式）"],
 changes:["加入早餐與午餐，避免連續參拜","市集與絲綢工坊移到傍晚，正式參拜集中在上午"] },

 d09:{ slots:[
  ["08:30–09:15","私人專車前往鹿野苑（估計約 1 小時，待核實）",""],
  ["09:15–10:00","五比丘迎佛塔 Chaukhandi Stupa（依故事順序，先於達美克佛塔）",""],
  ["10:15–11:00","Dhamek Stupa 達美克佛塔","*"],
  ["11:00–12:00","Sarnath Archaeological Ruins 考古遺址","*"],
  ["12:15–13:15","Sarnath Archaeological Museum 鹿野苑考古博物館（阿育王獅子柱頭、初轉法輪佛像）","*"],
  ["13:15–14:00","午餐",""],
  ["14:15–15:15","Mulagandha Kuti Vihara 根本香室寺",""],
  ["15:30–16:15","私人專車返回瓦拉納西（估計，待核實）",""],
  ["16:30–17:30","Thatheri Bazaar 傳統金屬工藝市場",""],
  ["17:30–18:30","恆河及古城自由活動","~"]
 ], notes:["導遊需求：佛教歷史、古代考古及文物專業導遊","若考古遺址與博物館有合併票種，避免重複購買","故事順序：五比丘迎佛發生在初轉法輪之前，因此先看五比丘迎佛塔，再看達美克佛塔"],
 changes:["五比丘迎佛塔改為第一站，依故事順序（原順序在下午）","博物館移到午前，午後參觀根本香室寺"] },

 d10:{ slots:[
  ["07:00–08:00","早餐、退房",""],
  ["08:00–14:00","私人專車前往菩提伽耶（預留 6～8 小時；含途中午餐與休息約 45 分鐘，實際依路況）",""],
  ["14:00–15:00","飯店入住、休息（若車程較長，此段順延）",""],
  ["17:00–18:30","Mahabodhi Temple 摩訶菩提寺、菩提樹自由參拜（視抵達時間彈性，不到就延至 3/5 早上）","~"],
  ["18:30–19:00","摩訶菩提寺周邊佛教用品市集（彈性）","~"]
 ], notes:["本日為長途移動與休息日，不安排正式導遊","若抵達太晚或身體疲累，可取消參拜與購物，直接休息","佛陀成道後七處聖地與正式歷史導覽移至 3/5"],
 changes:["車程時段修正為 6～8 小時（原為 3.5 小時，與交通說明不一致）","摩訶菩提寺改為彈性參訪"] },

 d11:{ slots:[
  ["07:30–08:30","私人專車前往苦行山（Dungeshwari）",""],
  ["08:30–10:00","Dungeshwari 佛陀苦行山、苦行洞（是否攀登依體力決定）","*"],
  ["10:15–11:30","Sujata Village、Sujata Stupa 蘇嘉塔村與佛塔","*"],
  ["11:30–12:00","Niranjana River 尼連禪河",""],
  ["12:00–13:00","午餐（菩提伽耶市區）",""],
  ["13:30–14:30","Mahabodhi Temple 摩訶菩提寺歷史深度導覽（正式導遊）","*"],
  ["14:30–15:00","Bodhi Tree 菩提樹、Vajrasana 金剛座","*"],
  ["15:00–16:00","佛陀成道後七處聖地",""],
  ["16:00–17:00","佛教禪修、靜坐、繞塔（若有帶領者可事先預約）","~"],
  ["17:15–18:15","Tibetan Refugee Market 西藏市集（季節性，未營業則改逛周邊書店或工藝店）","~"]
 ], notes:["私人導遊服務 07:30～17:30，實際時間與休息須與業者確認"],
 changes:["依苦行、受食、尼連禪河、成道的故事順序排列","午餐移到中午，禪修與市集列為彈性時段"] },

 d12:{ slots:[
  ["07:30–09:00","Mangala Gauri 薩蒂女神廟（位於 Gaya 市區；Dakshina Kali 神像就在同一座神廟群內）","*"],
  ["09:15–10:15","Vishnupad 毗濕奴足印神廟（遵守入內限制，不得入內則參觀外圍）",""],
  ["10:30–11:30","午餐（Gaya 市區）",""],
  ["11:45–12:45","前往菩提伽耶（估計約 1 小時，待核實）",""],
  ["13:00–13:45","Great Buddha Statue 80 英尺大佛",""],
  ["14:00–14:45","日本佛寺",""],
  ["15:00–15:45","不丹佛寺或泰國佛寺（擇一）",""],
  ["16:00–16:45","Tergar Monastery 德噶藏傳佛教寺院（依開放時間及預約）",""],
  ["18:00–18:30","晚餐",""],
  ["19:30–20:30","二選一：摩訶菩提寺最後參拜，或夜間濕婆大夜節儀式（時段待當地核實）","!"]
 ], notes:["2027/3/6 為濕婆大夜節（Maha Shivaratri）；主要儀式多在夜間，原上午 09:30 的暫定時段已移除","依 Drik Panchang 之 2027 年資料，夜間第二時段約 21:28 至 00:32（印度標準時間），僅供參考，須向當地寺院核實","隔天需於 07:30 出發搭機，不建議參加整夜守夜，建議只參加一段"],
 changes:["大夜節主要儀式改至夜間，原上午 09:30 暫定時段移除","寺院參訪依 Gaya 市區與菩提伽耶的順序排列，減少往返"] },

 d13:{ slots:[
  ["07:00–08:00","早餐及整理行李",""],
  ["08:00–08:30","飯店退房",""],
  ["08:30–09:30","前往伽耶機場（Gaya Airport）；實際接送時間待確認","!"],
  ["09:30–11:30","機場報到、托運及安檢",""],
  ["11:30–13:20","已購買｜印度航空 @@TOKEN:t1@@ GAY → DEL（T3 抵達，飛行 1 小時 50 分，A320 經濟艙 S）｜固定行程",""],
  ["13:20 以後","領取行李、前往飯店、休息及自由活動（非航班時間為建議安排，可依交通調整）",""]
 ], notes:["不安排額外必去景點","@@TOKEN:t1@@ 已購買（GAY 11:30 → DEL 13:20），機場接送請依此時間安排"],
 changes:["依已購買的 @@TOKEN:t1@@（11:30–13:20）更正 3/7 時間，原規劃時間作廢；機場接送與報到時間相應調整"] }
};

/* 每日學習課程 · 第一批（Day 01–03）。來源標示：
   [U]＝UNESCO 官網頁面（已抓取核對）；[W]＝維基百科條目（已抓取核對，需與官方網站交叉核對）；[G]＝一般常識，尚未查證，標示「待核實」。 */
const DAILY_COURSE = {
d01:{
 theme:"初見印度首都：殖民記憶、紀念與信仰的交會",
 history:"新德里是印度現代的首都。India Gate 紀念的是在第一次世界大戰與第三次英阿戰爭中陣亡的印度士兵，因此這座紀念門同時承載殖民時期的記憶 [W]。",
 items:[
  {t:"India Gate 的紀念對象",s:"紀念在一戰及第三次英阿戰爭中陣亡的印度士兵。",d:"紀念門所紀念的主要是英屬印度軍隊中的印度士兵 [W]。"},
  {t:"Lutyens 與印度門",s:"印度門的設計者是 Edwin Lutyens。",d:"他是英國建築師。紀念門的基石於 1921 年奠定，1931 年 2 月 12 日揭幕 [W]。"},
  {t:"刻名的規模",s:"門上刻有大量陣亡者的名字。",d:"來源記載刻有 13,313 個名字，其中 12,357 名為印度人；刻名不易近看，可於英聯邦戰爭墓園委員會網站查詢 [W]。"},
  {t:"戰爭紀念與城市公共空間",s:"紀念建築位於大型公共道路的盡頭。",d:"[G] 現場的空間關係待實地觀察核實。"},
  {t:"Gurudwara Bangla Sahib 的起源",s:"與第八位錫克上師 Guru Har Krishan 相關。",d:"他在 Raja Jai Singh 的宅邸停留，期間因王位繼承爭議而居於此地，之後此地發展為 gurdwara 以紀念 [W]。"},
  {t:"卒年的資料差異",s:"來源給出兩個不同的卒年。",d:"條目同時列出 1661 年與 1664 年，學習時應標示為「來源有差異」，不要只記其一 [W]。"},
  {t:"慈善與醫療服務",s:"錫克教的 gurdwara 強調施予與服務。",d:"該條目提及慈善與免費醫療，但未提到社區大廚房（langar）；現場的餐食安排以當日為準 [W]。"},
  {t:"現存建築的年代",s:"現在的主體建築多為 1947 年後完成。",d:"條目指出此地的神殿於 1783 年重建，現在的主要結構多在 1947 年後建造 [W]。"},
  {t:"印度門與 Gurudwara 的對照",s:"同一天內，一座紀念殖民戰爭，一座紀念宗教上師。",d:"兩地並列，可以觀察同一座城市如何並存不同的紀念方式 [G]。"},
  {t:"新德里的多元信仰",s:"首都的宗教建築不止一種。",d:"Day 02 會看到女神信仰、巴哈伊教與伊斯蘭王朝的遺跡，Day 01 先建立這個視角 [G]。"}
 ],
 gods:[{n:"Guru Har Krishan（上師）",d:"第八位錫克上師，與此地的宅邸與紀念有關 [W]。"}],
 figures:[{n:"Edwin Lutyens",d:"印度門的設計者 [W]。"},{n:"Raja Jai Singh",d:"提供宅邸給 Guru Har Krishan 停留的人物（來源記載）[W]。"}],
 myth:{t:"紀念與服務的記憶",b:"印度門不是宗教建築，它的故事是關於「紀念」本身：一座門記下了數以萬計士兵的名字。Gurudwara 的傳統則強調服務。兩種紀念方式可以放在一起思考。[G]"},
 artifacts:[{n:"印度門的刻名牆",d:"刻有陣亡者姓名，是理解這座紀念門的關鍵 [W]。"},{n:"Gurudwara 的聖池（sarovar）",d:"現場的水池與建築布局，依現場規定觀察，細節待核實 [G]。"}],
 philosophy:"紀念與服務：一座門把死者的名字留在公共空間；一座 gurdwara 把服務帶到日常生活。兩者都在回答同一個問題：一個共同體如何記住與照顧人 [G]。",
 architecture:"印度門為大型石造紀念拱門，屬於殖民時期的紀念建築 [W]。Gurudwara Bangla Sahib 的現代主體多在 1947 年後完成 [W]。",
 task:"在 India Gate 找出刻名區的位置，看看刻名的排列方式；到 Gurudwara 時，留意入口處的服務點（依現場規定）。",
 guide:[["你覺得紀念一場戰爭，應該記住誰？","Whom do you think a war memorial should remember?"],["同一座城市裡的紀念與宗教服務，各自回應什麼需要？","What need does each kind of public place answer in the same city?"],["為什麼來源會給出兩個卒年？你會如何查證？","Why might a source give two death dates, and how would you check them?"],["Gurudwara 與印度門的紀念方式，有哪些相同與不同？","How are the memorial at India Gate and the gurdwara alike and different?"],["新德里的殖民記憶與獨立後的城市，如何並存？","How do colonial memory and post-independence life coexist in New Delhi?"]],
 quiz:[["India Gate 紀念的主要對象是誰？","在一戰及第三次英阿戰爭中陣亡的印度士兵。","依 [W] 的條目說明。"],["Gurudwara Bangla Sahib 與哪位上師有關？","第八位上師 Guru Har Krishan。","[W]"],["Lutyens 是什麼身分？","印度門的設計者，英國建築師。","[W]"]],
 notes:"今天我最想記住的一件事是：",
 refs:[["India Gate（維基百科）","https://en.wikipedia.org/wiki/India_Gate","[W] 已核對"],["Gurudwara Bangla Sahib（維基百科）","https://en.wikipedia.org/wiki/Gurudwara_Bangla_Sahib","[W] 已核對；兩個卒年差異已註明"]]
},
d02:{
 theme:"女神信仰、巴哈伊教與德里伊斯蘭王朝：一天看見三種信仰的時間層次",
 history:"德里有長久的城市層疊。今天的行程從南德里的女神廟開始，經過現代的巴哈伊禮拜堂，再到伊斯蘭王朝的陵墓與宣禮塔，每一站都對應不同的信仰與統治結構。",
 items:[
  {t:"迦梨女神 Kali（Kalka）",s:"Kalkaji Mandir 供奉的神祇是 Kali，亦稱 Kalka。",d:"此廟最古老的部分建造年代不早於 1764 年，傳統上則把起源說為神話時代 [W]。"},
  {t:"Navratri 的女神節",s:"Kalkaji 每年舉行兩次為期九天的節慶。",d:"分別在春季與秋季，期間有大型廟會，信眾吟唱讚頌女神 Durga 的詩歌 [W]。"},
  {t:"巴哈伊教的禮拜堂",s:"Lotus Temple 由巴哈伊團體建造，對所有宗教開放。",d:"1986 年 9 月 30 日完工，1987 年 1 月 1 日開放參觀；設計者為 Fariborz Sahba [W]。"},
  {t:"「眾教同源」的觀念",s:"巴哈伊教主張宗教統一。",d:"條目指出此禮拜堂對任何宗教、種族或性別的訪客開放 [W]。本站只介紹這個概念，不等同於完整的教義解說。"},
  {t:"Qutb Minar 與 13 世紀的德里",s:"顧特卜塔與 Quwwat-ul-Islam 清真寺同屬 13 世紀初的建築。",d:"UNESCO 頁面指出 Qutb ud din Aibak 與 Shamsu'd-Din Iltutmish 先後參與清真寺與宣禮塔的建造 [U]。"},
  {t:"年代的矛盾",s:"UNESCO 頁面的年代範圍有一個明顯錯誤。",d:"頁面一處寫 1199 至 1503 年，但同一頁又說是 13 世紀建造，因此 1503 疑為錯誤，學習時以「13 世紀初」為準 [U]。"},
  {t:"Humayun's Tomb 與花園陵墓",s:"此陵墓的資助者是 Akbar（Humayun 之子）。",d:"工匠結合波斯與印度技藝；建造年代來源有 1570 年與 1560 年代兩種說法，學習時應並列 [U]。"},
  {t:"Akshardham 的建立",s:"現代寺院綜合體，2005 年 11 月 6 日開放。",d:"由 BAPS（Bochasanwasi Akshar Purushottam Swaminarayan Sanstha）建造 [W]。"},
  {t:"電子用品與入場規定",s:"進入 Akshardham 的電子用品規定尚未查證。",d:"來源未說明安檢與電子用品規定，現場規定以當日為準（待核實）。"},
  {t:"德里的多層城市",s:"同一天內，女神、巴哈伊、伊斯蘭三種信仰的遺跡依序出現。",d:"德里的歷史像一層層疊起的城市，今天的路線就是一條時間軸 [G]。"}
 ],
 gods:[{n:"Kali（Kalka）",d:"Kalkaji Mandir 的主神，屬於女神信仰的一支 [W]。"},{n:"Durga",d:"Navratri 期間信眾所讚頌的女神 [W]。"}],
 figures:[{n:"Qutb ud din Aibak",d:"UNESCO 頁面列為參與 Quwwat-ul-Islam 清真寺及宣禮塔建造的統治者 [U]。"},{n:"Shamsu'd-Din Iltutmish",d:"同上，參與完成清真寺與宣禮塔 [U]。"},{n:"Akbar",d:"Humayun's Tomb 的資助者 [U]。"},{n:"Fariborz Sahba",d:"Lotus Temple 的設計者 [W]。"}],
 myth:{t:"女神與戰勝惡魔的傳統故事",b:"Kali 與 Durga 的傳統敘事多與戰勝惡魔的故事相關。不同地區與傳統的細節有差異；本站只作學習敘述，建議請導遊講述當地版本 [G] 待核實。"},
 artifacts:[{n:"Kalkaji 廟的節慶與廟會",d:"Navratri 期間可見的廟會與讚頌活動 [W]。"},{n:"Qutb 的鐵柱",d:"位於顧特卜建築群內，現場說明待核實 [G]。"}],
 philosophy:"女神信仰把力量視為慈悲與保護的一面；巴哈伊教把各宗教視為同源的啟示；伊斯蘭陵墓則以花園與對稱表達秩序。三者並存，可以問：一座城市如何容納不同的神聖觀 [G]。",
 architecture:"Humayun's Tomb 為花園陵墓形式，工匠結合波斯與印度技藝 [U]。Lotus Temple 的外型與建材細節待現場核實 [G]。",
 task:"在 Lotus Temple 觀察外型的重複結構，再到 Humayun's Tomb 比較花園的對稱布局。",
 guide:[["Kali 與 Durga 在信仰中的角色有何不同？","How do Kali and Durga differ in devotion?"],["Lotus Temple 為什麼對所有宗教開放？","Why is the Lotus Temple open to all faiths?"],["UNESCO 頁面的年代有矛盾，你會如何判斷？","The UNESCO page has conflicting dates; how would you judge them?"],["Humayun's Tomb 的花園與陵墓有何象徵？","What might the garden and tomb symbolize?"],["三種信仰的遺跡在同一天出現，你最想比較什麼？","Which comparison among the three traditions interests you most?"]],
 quiz:[["Kalkaji Mandir 供奉的神祇是？","Kali（Kalka）。","[W]"],["Lotus Temple 由哪個團體建造？","巴哈伊團體。","[W]"],["Qutb Minar 的清真寺與宣禮塔由哪些統治者參與完成？","Qutb ud din Aibak 與 Iltutmish。","[U]"]],
 notes:"今天三種信仰之中，最讓我想再了解的是：",
 refs:[["UNESCO 世界遺產：Qutb Minar and its Monuments","https://whc.unesco.org/en/list/233","[U] 已核對；年代矛盾已註明"],["UNESCO 世界遺產：Humayun's Tomb","https://whc.unesco.org/en/list/232","[U] 已核對；建造年代有差異已註明"],["Kalkaji Mandir（維基百科）","https://en.wikipedia.org/wiki/Kalkaji_Mandir","[W] 已核對"],["Lotus Temple（維基百科）","https://en.wikipedia.org/wiki/Lotus_Temple","[W] 已核對"],["Akshardham (Delhi)（維基百科）","https://en.wikipedia.org/wiki/Akshardham_(Delhi)","[W] 已核對；電子用品規定未查證"]]
},
d03:{
 theme:"從老德里到紅堡：蒙兀兒帝國的新首都",
 history:"Red Fort 的建造者是 Shah Jahan，他在 1628 至 1658 年在位，這座宮堡是他新首都 Shahjahanabad 的宮殿城堡 [U]。今天的老德里因此與 17 世紀的蒙兀兒首都直接相連。",
 items:[
  {t:"Shah Jahan 與 Shahjahanabad",s:"Red Fort 是 Shah Jahan 新首都的宮堡。",d:"UNESCO 頁面指出其在位時間為 1628 至 1658 年 [U]。"},
  {t:"紅堡的年代說法",s:"頁面中建造年代的說法不一。",d:"荷蘭文本將城堡年代寫為 1638 年；頁面亦提到蒙兀兒建築發展起於 1526 年 [U]。學習時以在位期間為主要參照。"},
  {t:"Salimgarh 的前身",s:"鄰近的 Salimgarh 要塞於 1546 年由 Islam Shah Suri 建造。",d:"紅堡並非在空地上興建，而是在既有防衛遺跡旁發展 [U]。"},
  {t:"Jama Masjid 的建造",s:"Shah Jahan 建造的皇家清真寺，1656 年完工。",d:"來源記載建造者為 Shah Jahan，完工於 1656 年 [W]。"},
  {t:"皇家清真寺的最後使用者",s:"條目列出的最後一位使用皇家清真寺的皇帝是 Bahadur Shah II。",d:"他於 1837 至 1857 年在位 [W]。"},
  {t:"Sri Digambar Jain Lal Mandir",s:"耆那教（Jain）寺院。",d:"本站目前未查證此寺的建造年代與教派細節，現場說明待核實。"},
  {t:"耆那教的非暴力（ahimsa）",s:"耆那教的核心觀念之一。",d:"一般常識：不傷害一切生命是耆那教的基本戒律 [G] 待核實，並非本站已查證的條目。"},
  {t:"老德里的市集與香料",s:"Chandni Chowk 與 Khari Baoli 是老城的商業核心。",d:"細節待現場核實，本條為行程背景 [G]。"},
  {t:"宮堡與清真寺的關係",s:"紅堡與 Jama Masjid 同屬 Shah Jahan 的建設。",d:"兩者都與他的城市規劃有關，因此可以一起理解他的首都 [U][W]。"},
  {t:"新德里與老德里的對照",s:"殖民時期的新德里與蒙兀兒時期的老德里並存。",d:"Day 01 的印度門屬殖民記憶，今天的紅堡屬蒙兀兒記憶，兩者構成德里的不同層次 [G]。"}
 ],
 gods:[{n:"（本日以伊斯蘭與耆那教建築為主）",d:"紅堡與 Jama Masjid 以建築為主；耆那教神廟的神祇細節待核實。"}],
 figures:[{n:"Shah Jahan",d:"紅堡與 Jama Masjid 的建造者，在位 1628–1658 年 [U][W]。"},{n:"Bahadur Shah II",d:"最後一位使用 Jama Masjid 為皇家清真寺的皇帝 [W]。"},{n:"Islam Shah Suri",d:"1546 年建造鄰近的 Salimgarh 要塞 [U]。"}],
 myth:{t:"城市與權力的故事",b:"Red Fort 不是神話建築，但它的故事與權力有關：一位皇帝把首都遷到此處，把城市與宮殿連成一個整體。學習時可以把它看作權力與秩序的象徵 [G]。"},
 artifacts:[{n:"紅堡的宮殿群",d:"現場的宮殿與庭園布局，細節依現場說明核實 [G]。"},{n:"Jama Masjid 的穹頂與宣禮塔",d:"建築特徵待現場核實 [G]。"}],
 philosophy:"紅堡與清真寺都是權力與信仰的結合：皇帝建造宮殿，也建造禮拜的空間。耆那教的寺院則提醒我們，同一座城市中，不殺生的戒律同樣有深厚的傳統 [G]。",
 architecture:"Jama Masjid 建於 1656 年，與 Shah Jahan 的其他建築同屬一個規劃體系 [W]。Red Fort 的建材與宮殿布局細節待現場核實 [G]。",
 task:"在紅堡找出一處可以看出「皇家」與「公共」空間區別的地方，記錄下來。",
 guide:[["Shah Jahan 為何要建造新的首都？","Why did Shah Jahan build a new capital?"],["Red Fort 與 Jama Masjid 的關係是什麼？","What links the Red Fort and the Jama Masjid?"],["不同來源的年代不一致，我們應如何處理？","How should we handle sources whose dates disagree?"],["耆那教的非暴力對現代生活有何意義？","What does Jain non-violence mean for modern life?"],["老德里的市集與宮殿之間，有什麼關係？","What connects the old city's markets with its palaces?"]],
 quiz:[["Red Fort 的建造者是誰？","Shah Jahan。","[U]"],["Jama Masjid 於哪一年完工？","1656 年。","[W]"],["Bahadur Shah II 在位期間為？","1837 至 1857 年。","[W]"]],
 notes:"今天在老德里讓我印象最深的是：",
 refs:[["UNESCO 世界遺產：Red Fort Complex","https://whc.unesco.org/en/list/231","[U] 已核對；年代說法不一已註明"],["Jama Masjid, Delhi（維基百科）","https://en.wikipedia.org/wiki/Jama_Masjid,_Delhi","[W] 已核對"]]
}
};

/* 每日學習課程 · 第二批（Day 04–06）。來源標示同第一批：[U]＝UNESCO 官網；[W]＝維基百科條目（已抓取核對）；[G]＝一般常識，待核實。 */
const DAILY_COURSE_B2 = {
d04:{
 theme:"王室、天文與工藝：齋浦爾的三種權力與知識",
 history:"齋浦爾由 Jai Singh II 所建立；他同時是 City Palace 與 Jantar Mantar 的建造者，因此今天的行程可以看到王權、天文與宗教在同一座城市中的交會 [W]。",
 items:[
  {t:"Kachwaha 王族與 Amber",s:"Amber Fort 的建造者是 Raja Man Singh I，約在 1592 年，屬 Kachwaha Rajputs。",d:"此堡是齋浦爾之前的王城，王室遷入新城後仍保有象徵意義 [W]。"},
  {t:"Sheesh Mahal 鏡宮",s:"琥珀堡內的鏡宮，又稱 Jai Mandir。",d:"以鏡飾聞名，屬王室宮殿的一部分 [W]。"},
  {t:"Hawa Mahal 的建造",s:"由 Maharaja Sawai Pratap Singh 於 1799 年建造。",d:"設計者為建築師 Lal Chand Ustad [W]。"},
  {t:"953 個小窗",s:"Hawa Mahal 的立面以蜂巢式格狀窗排列。",d:"來源記載共有 953 個小型格窗（jharokha）[W]。"},
  {t:"窗為誰而設",s:"格窗的用途與宮廷女性的生活有關。",d:"來源指出，它讓王室女性能觀看街上的日常生活與節慶，卻不被看見，並讓夏日的涼風穿過 [W]。"},
  {t:"City Palace 的建造",s:"Jai Singh II 建造，1729 年開工，1732 年完成。",d:"建築群包括 Chandra Mahal（七層宮殿）與 Mubarak Mahal 等 [W]。"},
  {t:"Jantar Mantar 的天文儀器",s:"由 Jai Singh 於 1734 年完成，共 19 件儀器。",d:"用於計時、預測日食、觀測星體與計算天體的高度與赤緯 [W]。"},
  {t:"Samrat Yantra 與 Yantra Raj",s:"Vrihat Samrat Yantra 是巨大的日晷；Yantra Raj Yantra 是青銅製的星盤（astrolabe），用於計算印度曆法。",d:"兩件儀器分別對應計時與曆法，是觀察的好對象 [W]。"},
  {t:"Govind Dev Ji 位於王宮建築群之內",s:"神像於 1727 年安置於 Surya Mahala，由 Jai Singh II 建立。",d:"信仰對象為 Radha Govind（Radha 與 Krishna）[W]。"},
  {t:"同一人，三種功能",s:"Jai Singh II 同時是城市的建造者、天文儀器的推動者與寺院的供養者。",d:"這讓我們看見，當時王權如何同時照顧知識與信仰 [W]。"}
 ],
 gods:[{n:"Radha Govind（Radha 與 Krishna）",d:"Govind Dev Ji 的神祇，於 1727 年安置 [W]。"},{n:"（Jantar Mantar 無神祇；以天體觀測為主）",d:"天文儀器的功能是觀測與計算，不涉及崇拜 [W]。"}],
 figures:[{n:"Raja Man Singh I",d:"Amber Fort 的建造者 [W]。"},{n:"Jai Singh II（Sawai Jai Singh）",d:"齋浦爾的建立者，City Palace、Jantar Mantar 與 Govind Dev Ji 的推動者 [W]。"},{n:"Maharaja Sawai Pratap Singh",d:"Hawa Mahal 的建造者 [W]。"},{n:"Lal Chand Ustad",d:"Hawa Mahal 的設計者 [W]。"}],
 myth:{t:"Govind 與 Krishna 的傳統故事",b:"Govind（或 Govinda）是 Krishna 的名號之一。齋浦爾的 Govind Dev Ji 屬於 Krishna 的虔信傳統；具體的神話情節依傳統與地區而有差異，本站建議請導遊講述當地版本 [G] 待核實。"},
 artifacts:[{n:"Vrihat Samrat Yantra（巨大日晷）",d:"Jantar Mantar 的計時儀器 [W]。"},{n:"Yantra Raj Yantra（青銅星盤）",d:"用於計算印度曆法的儀器 [W]。"},{n:"Hawa Mahal 的格狀窗（jharokha）",d:"953 個小窗的蜂巢式立面 [W]。"},{n:"Sheesh Mahal 的鏡飾",d:"鏡宮以鏡面裝飾聞名 [W]。"}],
 philosophy:"觀測天空與禮拜神明，在齋浦爾並不是分開的兩件事。Jantar Mantar 把時間與宇宙秩序具體化；Govind Dev Ji 則把日常的崇拜放進王宮之內。這裡可以問：知識與信仰如何在權力之下共存 [G]。",
 architecture:"Hawa Mahal 的蜂巢式格狀立面（953 個小窗）是它的主要建築特徵 [W]。Jantar Mantar 的儀器以石構與青銅為主，屬於天文建築 [G] 待現場核實。",
 task:"在 Jantar Mantar 找出 Vrihat Samrat Yantra，並對照其旁的說明；在 Hawa Mahal 從外側找出一扇窗，想像它背後的生活。",
 guide:[["Jai Singh II 同時建造城市、天文台與寺院，他的目的可能是什麼？","Why might Jai Singh II build a city, an observatory and a temple together?"],["Hawa Mahal 的格狀窗為什麼可以讓人看見街道卻不被看見？","How does the lattice let people watch the street without being seen?"],["Samrat Yantra 與 Yantra Raj 分別怎麼幫助人們理解時間？","How do the Samrat Yantra and the Yantra Raj help people understand time?"],["Govind Dev Ji 在王宮內的位置，對崇拜有什麼意義？","What does the temple's place inside the palace mean for worship?"],["Amber 與 City Palace 的王權空間有何不同？","How do the royal spaces of Amber and the City Palace differ?"]],
 quiz:[["Hawa Mahal 由誰於何年建造？","Maharaja Sawai Pratap Singh，1799 年。","[W]"],["Jantar Mantar 有幾件儀器？","19 件。","[W]"],["Govind Dev Ji 的信仰對象是？","Radha Govind（Radha 與 Krishna）。","[W]"]],
 notes:"今天在齋浦爾最讓我驚訝的是：",
 refs:[["Amber Fort（維基百科）","https://en.wikipedia.org/wiki/Amber_Fort","[W] 已核對"],["Hawa Mahal（維基百科）","https://en.wikipedia.org/wiki/Hawa_Mahal","[W] 已核對"],["City Palace, Jaipur（維基百科）","https://en.wikipedia.org/wiki/City_Palace,_Jaipur","[W] 已核對"],["Jantar Mantar, Jaipur（維基百科）","https://en.wikipedia.org/wiki/Jantar_Mantar,_Jaipur","[W] 已核對"],["Govind Dev Ji Temple（維基百科）","https://en.wikipedia.org/wiki/Govind_Dev_Ji_Temple","[W] 已核對"]]
},
d05:{
 theme:"水、女神與蘇菲聖人：從階梯井到阿克巴的首都",
 history:"Abhaneri 的 Chand Baori 是北印度最著名的階梯井之一，年代約在 8 至 9 世紀，與鄰近的 Harshat Mata 女神廟相連 [W]。之後 Akbar 在 Fatehpur Sikri 建造新首都，於 1585 年遷往 Lahore [U]。",
 items:[
  {t:"Chand Baori 的年代",s:"約為 8 至 9 世紀（c. 800–900）。",d:"來源以此為估計年代，建造者為傳統上與 Raja Chanda（Nikumbh 王朝）相連，但沒有碑文可以證實 [W]。"},
  {t:"3,500 級台階",s:"階梯井約有 3,500 級台階，分為 13 層。",d:"深度約 30 公尺，它的設計同時兼具蓄水與公共空間功能 [W]。"},
  {t:"Harshat Mata 女神廟",s:"緊鄰 Chand Baori，供奉的神祇是 Lakshmi，現在也被稱為 Harshat Mata。",d:"原本的神像是 Durga 像，在 20 世紀被偷走 [W]。"},
  {t:"女神廟的年代",s:"寺院年代約在 9 世紀初；美術史家 Michael Meister 將此建築群定在約 800–825 年。",d:"不同學者的年代估計略有差異，學習時應並列 [W]。"},
  {t:"Fatehpur Sikri 的建造",s:"Akbar 於 1571 至 1573 年建造此城，之後作為首都約十年。",d:"UNESCO 頁面稱它為「勝利之城」，首都於 1585 年遷往 Lahore [U]。"},
  {t:"Salim Chishti 與蘇菲傳統",s:"Sheikh Salim Chishti 是 Chishti 教團的蘇菲聖人，在 Mughal 時期廣受敬重。",d:"他於 1572 年在 Fatehpur Sikri 去世 [W]。"},
  {t:"聖人陵墓的建造",s:"Akbar 於 1580 至 1581 年為聖人建造陵墓。",d:"這是一座與信仰相關的陵墓，屬於蘇菲的聖地傳統 [W]。"},
  {t:"Buland Darwaza 勝利之門",s:"由 Akbar 建造，紀念他對 Gujarat 的勝利，工程於 1573 年開始。",d:"來源對高度的數字有不同說法，現場以標示為準 [W]。"},
  {t:"Panch Mahal 五層宮殿",s:"Fatehpur Sikri 中的五層建築，用途與細節待現場核實。",d:"[G] 待核實。"},
  {t:"水與聖地的關係",s:"階梯井與蘇菲聖人的陵墓，都是人們聚集與祈願的地方。",d:"這一點可以在 Chand Baori 與 Salim Chishti 陵墓之間比較 [G]。"}
 ],
 gods:[{n:"Lakshmi（Harshat Mata）",d:"Harshat Mata 女神廟供奉的神祇，原像為 Durga [W]。"},{n:"（蘇菲聖人 Salim Chishti）",d:"聖人並非神祇，但陵墓是信眾祈願的地方 [W]。"}],
 figures:[{n:"Raja Chanda（傳統）",d:"Chand Baori 的傳統建造者，未經碑文證實 [W]。"},{n:"Akbar",d:"Fatehpur Sikri、Salim Chishti 陵墓與 Buland Darwaza 的推動者 [U][W]。"},{n:"Sheikh Salim Chishti",d:"Chishti 教團的蘇菲聖人，1572 年去世 [W]。"},{n:"Michael Meister",d:"提出寺院年代估計的美術史家 [W]。"}],
 myth:{t:"女神與水的傳統故事",b:"Harshat Mata 的神話與在地傳說依傳統與村落而有差異。本站只整理來源能確認的事實；具體的傳說細節建議請導遊講述當地版本 [G] 待核實。"},
 artifacts:[{n:"Chand Baori 的台階與階梯式結構",d:"13 層台階與 3,500 級台階 [W]。"},{n:"Harshat Mata 寺院的雕刻",d:"現場的殘存雕刻與原神像的遺失，細節待現場核實 [G]。"},{n:"Buland Darwaza 的大門",d:"Akbar 為勝利而建 [W]。"}],
 philosophy:"水是生存的基礎，也是聖地的基礎。階梯井讓水與人們的日常連在一起；蘇菲聖人的陵墓則讓信眾在聖人身邊祈願。這兩種場域都提醒我們：神聖往往與日常生活相連 [G]。",
 architecture:"Chand Baori 的特色是多層台階與深井結構，深約 30 公尺 [W]。Buland Darwaza 為高大的門樓，屬於 Akbar 時期的建築 [W]。",
 task:"在 Chand Baori 沿台階向下走，數一數每層平台，並感受溫度與陰影的變化（依現場安全規定）。",
 guide:[["階梯井為什麼同時是水源與聖地？","Why could a stepwell be both a water source and a sacred place?"],["Akbar 為何把首都放在 Fatehpur Sikri，又在十年後遷走？","Why did Akbar build his capital at Fatehpur Sikri and leave it about a decade later?"],["Chishti 聖人的陵墓與女神廟，兩者如何回應人們的需要？","What needs do the saint's tomb and the goddess temple each answer?"],["Buland Darwaza 的高度為何在不同來源中有差異？","Why do sources differ on the height of the Buland Darwaza?"],["你覺得一座水井與一座陵墓，哪一個更能留下一個文明的記憶？","Which better preserves a civilization's memory, a water well or a tomb?"]],
 quiz:[["Chand Baori 大約是哪個時期？","約 8 至 9 世紀。","[W]"],["Fatehpur Sikri 於何年遷離首都地位？","1585 年遷往 Lahore。","[U]"],["Sheikh Salim Chishti 於何年去世？","1572 年。","[W]"]],
 notes:"今天在水與聖地之間，我最想再查證的是：",
 refs:[["Chand Baori（維基百科）","https://en.wikipedia.org/wiki/Chand_Baori","[W] 已核對；建造者未經證實已註明"],["Harshat Mata Temple（維基百科）","https://en.wikipedia.org/wiki/Harshat_Mata_Temple","[W] 已核對"],["UNESCO 世界遺產：Fatehpur Sikri","https://whc.unesco.org/en/list/255","[U] 已核對"],["Salim Chishti（維基百科）","https://en.wikipedia.org/wiki/Salim_Chishti","[W] 已核對"],["Buland Darwaza（維基百科）","https://en.wikipedia.org/wiki/Buland_Darwaza","[W] 已核對；高度數字不一已註明"]]
},
d06:{
 theme:"愛與永恆：泰姬瑪哈陵、阿格拉堡與月光花園",
 history:"Taj Mahal 是 Shah Jahan 為妻子 Mumtaz Mahal 所建的陵墓，其建造期間約為 1632 至 1648 年 [W][U]。Agra Fort 則是 Akbar 重建的宮堡，建造期間約為 1565 至 1573 年 [W]。",
 items:[
  {t:"Taj Mahal 的委託人",s:"由 Shah Jahan（第五位蒙兀兒皇帝）為妻子 Mumtaz Mahal 建造。",d:"陵墓是紀念性質的建築 [W]。"},
  {t:"建造期間",s:"來源給出的時間為 1631 至 1648 年，也有 1632 年開工、1648 年完成的說法。",d:"後續增建至 1653 年完成 [U]。學習時以「1632–1648 年」為主要參照。"},
  {t:"白色大理石與寶石鑲嵌",s:"主陵墓以白色大理石配以半寶石鑲嵌，其他建築則以紅砂岩為主。",d:"來源如此記載，細節以現場觀察為準 [W]。"},
  {t:"星期五休館",s:"Taj Mahal 建築群除星期五外每天開放。",d:"本行程 Day 06 為 2 月 28 日星期日，符合開放日 [W]。"},
  {t:"Agra Fort 的重建",s:"由 Akbar 重建，建造期間約為 1565 至 1573 年。",d:"內部曾有約 500 座建築，許多後來被拆毀或毀壞；約 30 座蒙兀兒建築留存 [W]。"},
  {t:"河畔的宮堡",s:"留存的蒙兀兒建築主要位於東南側，面向河流。",d:"這說明阿格拉堡與 Yamuna 河的關係 [W]。"},
  {t:"Mehtab Bagh 月光花園",s:"位於 Taj Mahal 的北側，隔著 Yamuna 河。",d:"來源描述其為月光下的遊樂花園，也是觀賞 Taj Mahal 的好地點 [W]。"},
  {t:"Mehtab Bagh 的建造者說法不一",s:"條目一處歸功於 Babur，另一處又說 Shah Jahan 指定此地並建造花園。",d:"來源中的 1652 年建造年代與 Babur（1530 年去世）之說相互矛盾，應標示為待核實 [W]。"},
  {t:"Itimad-ud-Daulah 小泰姬陵",s:"Nur Jahan 為父親 Mirza Ghiyas Beg 建造此陵，年代為 1622 至 1628 年。",d:"多個來源一致（維基百科鏡像頁面、Sahapedia、印度政府 agra.nic.in）：它是第一座全以白色大理石建造、並大量使用 pietra dura 寶石鑲嵌的蒙兀兒陵墓。原維基百科頁面未能直接抓取，故標示為 [W 間接核對]。"},
  {t:"大理石鑲嵌工藝",s:"Marble Inlay Workshop 所展示的是寶石鑲嵌（pietra dura）的傳統。",d:"[G] 一般常識，工坊的展示內容與購物規定待現場核實。"}
 ],
 gods:[{n:"（本日以陵墓與宮堡建築為主，無主要神祇）",d:"Taj Mahal 是陵墓而非神廟；信仰內容以伊斯蘭的陵墓與祈禱傳統為背景 [G] 待核實。"}],
 figures:[{n:"Shah Jahan",d:"Taj Mahal 的委託人，第五位蒙兀兒皇帝 [W]。"},{n:"Mumtaz Mahal",d:"Taj Mahal 所紀念的妻子 [W]。"},{n:"Akbar",d:"Agra Fort 的重建者 [W]。"},{n:"Babur",d:"Mehtab Bagh 的建造者說法之一，待核實 [W]。"}],
 myth:{t:"愛情與陵墓的流傳故事",b:"Taj Mahal 常被描述為愛情的象徵，這是大眾流傳的敘述；其史實主要是紀念性的陵墓建築。學習時可以分開看「史實」與「故事」兩個層次 [G]。"},
 artifacts:[{n:"Taj Mahal 的白色大理石與寶石鑲嵌",d:"來源記載的主要建材 [W]。"},{n:"Agra Fort 的留存蒙兀兒建築",d:"約 30 座，多位於東南側 [W]。"},{n:"Mehtab Bagh 的觀景位置",d:"隔河眺望 Taj Mahal 的地點 [W]。"}],
 philosophy:"陵墓的意義是紀念與永恆：一座建築把愛與死亡的距離放在視野之中。伊斯蘭陵墓的花園與對稱布局，也常被理解為對天堂秩序的呈現 [G]。",
 architecture:"Taj Mahal 以白色大理石為主，配以寶石鑲嵌，屬於蒙兀兒陵墓建築的代表 [W]。Agra Fort 為宮堡，約有 30 座蒙兀兒建築留存 [W]。",
 task:"先在 Taj Mahal 的入口處觀察主陵墓的比例，再到 Mehtab Bagh 從河對岸觀看同一座建築，比較兩處的視覺差異。",
 guide:[["Taj Mahal 作為陵墓，它的紀念功能與愛情故事有何不同？","How does the Taj Mahal's memorial function differ from its popular love story?"],["Agra Fort 為什麼會出現大量被拆毀的建築？","Why were so many buildings in Agra Fort demolished?"],["Mehtab Bagh 的建造者說法為何不一致？","Why are the builders of Mehtab Bagh given differently?"],["白色大理石與寶石鑲嵌，在工藝上代表什麼？","What do white marble and gem inlay represent as craft?"],["你在河對岸看 Taj Mahal，和在門口看有何不同？","How does seeing the Taj from across the river differ from seeing it at the gate?"]],
 quiz:[["Taj Mahal 的委託人是誰？","Shah Jahan。","[W]"],["Taj Mahal 建築群哪一天不開放？","星期五。","[W]"],["Agra Fort 由誰重建？","Akbar（約 1565–1573 年）。","[W]"]],
 notes:"今天在 Taj Mahal 之前，我最想記住的是：",
 refs:[["Taj Mahal（維基百科）","https://en.wikipedia.org/wiki/Taj_Mahal","[W] 已核對"],["UNESCO 世界遺產：Taj Mahal","https://whc.unesco.org/en/list/252","[U] 已核對；建造期間有差異已註明"],["Agra Fort（維基百科）","https://en.wikipedia.org/wiki/Agra_Fort","[W] 已核對"],["Mehtab Bagh（維基百科）","https://en.wikipedia.org/wiki/Mehtab_Bagh","[W] 已核對；建造者說法不一已註明"]]
}
};
const DAILY_COURSE_B3 = {
d07:{
 theme:"從阿格拉到瓦拉納西：帝國遺跡與恆河聖城的接力",
 history:"瓦拉納西（古稱 Kashi）是維基百科所描述的「世界上持續有人居住最古老的城市之一」[W]。今天從阿格拉搭乘 Vande Bharat Express 前往，會從蒙兀兒帝國的陵墓與宮堡，走進以恆河為中心的宗教城市 [W]。",
 items:[
  {t:"古稱 Kashi",s:"瓦拉納西的古名為 Kashi，與第一千年前期的一個同名王國相連。",d:"2014 年的發掘找到約公元前 800 年的遺物；Aktha 與 Ramnagar 的發掘則找到約公元前 1800 年的遺物 [W]。"},
  {t:"玄奘的記錄",s:"玄奘約於公元 635 年前後到訪，記錄城中約有 30 座寺院與 30 位僧人。",d:"這是 7 世紀上半葉的文獻數字，依來源轉述，未與其他文獻交叉比對 [W]。"},
  {t:"至少 84 座河壇",s:"維基百科稱瓦拉納西「至少有 84 座河壇」。",d:"多數用於沐浴與祭禱，少數專作印度教火葬之用 [W]。"},
  {t:"同一岸邊的兩種時間",s:"河壇既是日常沐浴與洗衣之地，也是火葬與祭禱的場所。",d:"這種並存是瓦拉納西的特徵；現場觀察時，請保持距離、不拍攝 [G]。"},
  {t:"Ganga Aarti 夜祭",s:"行程將恆河夜祭安排在 17:15–19:00。",d:"祭儀的內容與時間可能每日不同，請以現場公告為準 [G]。"},
  {t:"二十七宿與恆星黃道",s:"App 的占星頁提供「二十七宿」與恆星黃道（Lahiri）的計算，可與今日的恆河與女神題材對照。",d:"這是學習用的印度天文與星宿知識，不作個人的吉凶預測 [G]。"},
  {t:"從帝國到聖城",s:"阿格拉以蒙兀兒宮堡與陵墓為中心；瓦拉納西則以恆河與寺廟為中心。",d:"兩座城市的記憶來源不同，學習時可以比較「統治者的建築」與「信仰者的河岸」[G]。"}
 ],
 gods:[{n:"恆河（Ganga）",d:"今晚夜祭的核心，是信仰中的聖河；儀式細節待現場核實 [G]。"}],
 figures:[{n:"玄奘",d:"約公元 635 年到訪瓦拉納西，記錄寺院與僧人數量 [W]。"},{n:"Muizzuddin Muhammad Ghuri",d:"1194 年擊敗 Jayachandra，並劫掠此城 [W]。"}],
 myth:{t:"「不斷有人居住」的古老",b:"今天所見的城市，同時承載多個時代的痕跡。維基百科的古代年代來自考古發掘，屬於學術推定，數字應保留其來源與不確定性 [W]。"},
 artifacts:[{n:"河壇的石階",d:"沿恆河排列的階梯，各段建造年代不同；現場請以導覽說明為準 [G]。"},{n:"Ganga Aarti 夜祭",d:"恆河岸的晚間祭儀，參與方式與座位安排請依現場規定 [G]。"}],
 philosophy:"瓦拉納西的一個核心觀念，是生與死在同一條河邊發生。今天先觀察，之後的學習會再回到這個題目 [G]。",
 architecture:"河壇（ghat）沿恆河岸排列，階梯直接通到水邊；維基百科所記的 84 座河壇，多數用於沐浴與祭禱 [W]。",
 task:"在河壇的階梯上，記下三件你看到的日常活動；不拍攝火化或亡者。",
 guide:[["Kashi 這個古名，為何是理解這座城市的入口？","Why is the ancient name Kashi an entry point to this city?"],["考古年代與文獻年代，在證據上有何不同？","How does archaeological dating differ from dating by written records?"],["河壇同時用於沐浴與火葬，你如何理解這種並存？","How do you understand bathing and cremation sharing the same ghats?"],["參與 Ganga Aarti 時，應帶著什麼態度？","What attitude should one bring to taking part in the Ganga Aarti?"],["阿格拉的帝國記憶與瓦拉納西的聖城記憶，有何不同？","How do the imperial memory of Agra and the sacred memory of Varanasi differ?"]],
 quiz:[["瓦拉納西至少有幾座河壇？","至少 84 座。","[W]"],["玄奘約於哪一年前後到訪？","約公元 635 年。","[W]"],["1194 年擊敗 Jayachandra 的是誰？","Muizzuddin Muhammad Ghuri。","[W]"]],
 notes:"今天在恆河邊，我最想記住的是：",
 refs:[["Varanasi（維基百科）","https://en.wikipedia.org/wiki/Varanasi","[W] 已核對；Aurangzeb 年代不一致已註明"]]
},
d08:{
 theme:"濕婆、女神、恆河與解脫：瓦拉納西的宗教核心",
 history:"維基百科記載，Kashi Vishwanath 寺廟「曾被多次摧毀與重建」；現今的寺廟於 1780 年由 Ahilyabai Holkar 所建 [W]。城內的 Manikarnika 是主要火葬河壇，笈多時期（第四世紀）的碑文已提及它 [W]。",
 items:[
  {t:"現今的 Kashi Vishwanath",s:"現今的寺廟由 Indore 的 Ahilyabai Holkar 於 1780 年所建。",d:"維基百科說明寺廟曾被摧毀、重建多次，但未說明摧毀者與年代 [W]。"},
  {t:"金色的尖頂",s:"寺廟的兩座尖頂於 1839 年以黃金覆蓋，黃金由 Ranjit Singh 捐獻。",d:"Ranjit Singh 為旁遮普的統治者；此項資料來自維基百科 [W]。"},
  {t:"Gyanvapi 清真寺的歷史",s:"維基百科描述鄰近的 Gyanvapi 清真寺建於寺廟原址之上。",d:"同一頁面給出的 Aurangzeb 年代並不完全一致，應標示為待核實；學習時請分開看各方敘述 [W]。"},
  {t:"Dashashwamedh 的神話",s:"傳說中，Brahma 在此舉行十馬祭（Dasa-Ashwamedha），以迎接 Shiva。",d:"維基百科稱此河壇「可能是最古老的」，但該說法標示需要引用，故只作待核實的敘述 [W]。"},
  {t:"Manikarnika 的神話",s:"神話說，濕婆或其妻子 Sati 的耳環落在此處。",d:"這是信仰敘述；Manikarnika 同時是城內主要的火葬場，參觀時不拍攝火化中的亡者與家屬 [W]。"},
  {t:"Banarasi 絲綢",s:"瓦拉納西以 Banarasi 絲綢聞名，金銀織錦常用於婚禮。",d:"維基百科另指出此產業面對動力織機、電腦設計與中國進口絲綢的壓力 [W]。"},
  {t:"女神廟的安排",s:"Durga Kund、Varahi Devi、Vishalakshi 等女神廟，行程只能擇部分排入。",d:"這些女神廟的歷史資料尚未查證，本日只以行程安排為準 [G]。"}
 ],
 gods:[{n:"濕婆（Shiva）",d:"Kashi Vishwanath 是奉祀濕婆的寺廟 [G]。"},{n:"梵天（Brahma）",d:"Dashashwamedh 的神話中，Brahma 在此舉行十馬祭 [W]。"},{n:"Sati 與濕婆（神話）",d:"Manikarnika 的耳環傳說與兩位神祇相關 [W]。"},{n:"廣目女神 Vishalakshi",d:"本日的女神廟之一；歷史與儀式細節待核實 [G]。"}],
 figures:[{n:"Ahilyabai Holkar",d:"1780 年建造現今 Kashi Vishwanath 寺廟 [W]。"},{n:"Ranjit Singh",d:"1839 年捐獻黃金，覆蓋寺廟的兩座尖頂 [W]。"},{n:"Aurangzeb",d:"維基百科記載他與 Gyanvapi 清真寺有關；年代待核實 [W]。"}],
 myth:{t:"解脫與生死的敘述",b:"瓦拉納西流傳著與死亡及解脫相關的信仰敘述。學習時以理解信徒的觀點為主，不作神學判斷 [G]。"},
 artifacts:[{n:"Kashi Vishwanath 的金色尖頂",d:"1839 年覆金的紀錄 [W]。"},{n:"Banarasi 絲綢",d:"金銀織錦的婚禮用布，產業面對外來壓力 [W]。"}],
 philosophy:"同一條河，在不同時刻承載不同的意義：沐浴、祭禱、火葬。這是瓦拉納西的生死觀，今天先觀察，不急於下結論 [G]。",
 architecture:"Manikarnika 為城內主要的火葬河壇；維基百科記載現今的河岸堤防於 1302 年建造，並至少整修過三次 [W]。",
 task:"在 Kashi Vishwanath 前，記下參拜的順序與管制規定；之後在 Vishwanath Gali 比較市集與寺廟之間的距離。",
 guide:[["Kashi Vishwanath 曾被多次摧毀與重建，你如何在紀錄中分辨史實與敘述？","How do you separate fact from narrative in a record of repeated destruction and rebuilding?"],["Dashashwamedh 的神話與「最古老」的主張，哪一個需要證據？","Which needs evidence: the Dashashwamedh legend or its claim to be the oldest?"],["在火葬河壇上，參觀者的界線應在哪裡？","Where should a visitor's boundary lie at a cremation ghat?"],["Banarasi 絲綢面對的產業壓力，對今天的購物有什麼提示？","What do the industry pressures on Banarasi silk suggest for shopping today?"],["各個女神廟之間有什麼關係？你會如何理解？","What relationships might link the goddess temples, and how would you understand them?"]],
 quiz:[["現今 Kashi Vishwanath 寺廟建於哪一年？","1780 年，由 Ahilyabai Holkar。","[W]"],["Manikarnika 的神話與哪件飾物有關？","濕婆或其妻子 Sati 的耳環。","[W]"],["寺廟兩座尖頂何時覆金？","1839 年，黃金由 Ranjit Singh 捐獻。","[W]"]],
 notes:"今天在濕婆與女神的聖地，我最想記住的是：",
 refs:[["Varanasi（維基百科）","https://en.wikipedia.org/wiki/Varanasi","[W] 已核對；Gyanvapi 與 Aurangzeb 年代不一致已註明"]]
},
d09:{
 theme:"鹿野苑：佛陀初轉法輪與阿育王的石柱",
 history:"維基百科記載，鹿野苑是佛陀覺悟後第一次說法的地點，稱為「初轉法輪」，時間約為公元前 528 年，佛陀約 35 歲 [W]。今日的遺址同時保存了阿育王石柱與多座佛教建築 [W]。",
 items:[
  {t:"初轉法輪",s:"鹿野苑是佛陀覺悟後第一次說法之處，被稱為「初轉法輪」。",d:"來源記載約公元前 528 年，佛陀約 35 歲 [W]。"},
  {t:"最初的五位弟子",s:"最初聽法的五人為 Kaundinya、Assaji、Bhaddiya、Vappa 與 Mahanama。",d:"五人名字依維基百科；故事順序與現場動線的關係，見下方提醒 [W]。"},
  {t:"鹿苑的古名",s:"此地又名 Isipatana、Rishipattana、Migadaya 與 Mrigadava。",d:"Lalitavistara 經典將此地描述為「墮仙人山旁的鹿苑，位於瓦拉納西城外」[W]。"},
  {t:"阿育王石柱",s:"阿育王在鹿野苑立起以獅子為柱頭的石柱。",d:"來源列出公元前 250 年、公元前 249 年（Vogel 推定）與約公元前 241–233 年（Phuoc, 2010）等不同年代，屬待核實範圍 [W]。"},
  {t:"獅子柱頭的今天",s:"獅子柱頭現存於鹿野苑考古博物館，後來成為印度的國徽。",d:"柱身在 12 世紀入侵時受損，但許多碎片仍留在原址 [W]。"},
  {t:"達美克佛塔",s:"Dhamek Stupa 被認為標示佛陀初次說法的地點。",d:"維基百科記載塔高 39 公尺、直徑 28 公尺，但此數字標示需要引用；另載在 1778 年曾被 William Hodges 誤認為印度教寺廟 [W]。"},
  {t:"五比丘迎佛塔",s:"Chaukhandi Stupa 位於鹿苑外約 800 公尺，標示佛陀與最初五位弟子重聚之處。",d:"維基百科說此塔頂為 1588 年由 Akbar 所建的八角磚塔，作為紀念 Humayun；年代與紀念對象待核實 [W]。"},
  {t:"根本香室寺",s:"現代的 Mulagandha Kuti Vihara 由 Maha Bodhi Society 建造，1931 年對外開放。",d:"寺內有 Kosetsu Nosu（1885–1973）的壁畫，並保存一些小型的佛陀舍利 [W]。"}
 ],
 gods:[{n:"佛陀（Buddha）",d:"覺悟後在鹿野苑第一次說法，此處是佛教的重要地點 [W]。"}],
 figures:[{n:"Kaundinya",d:"最初的五位弟子之一 [W]。"},{n:"阿育王（Ashoka）",d:"鹿野苑石柱的立柱者；確切年代待核實 [W]。"},{n:"Anagarika Dharmapala",d:"Mulagandha Kuti Vihara 建造時的監督者 [W]。"}],
 myth:{t:"「墮仙人山」與鹿苑",b:"經典稱此地為「墮仙人山旁的鹿苑」，鹿群與仙人的故事是佛教敘事的一部分。學習時請分開看「經典敘述」與「考古證據」[W]。"},
 artifacts:[{n:"阿育王獅子柱頭",d:"現存鹿野苑考古博物館，後來成為印度國徽的來源 [W]。"},{n:"Mulagandha Kuti 的鍍金佛像複製",d:"寺內的複製品依第五世紀的雕像製作 [W]。"}],
 philosophy:"「初轉法輪」意味著佛法從此開始被傳授。學習時可以問：為什麼第一次說法選在這裡，而不是別處？[G]",
 architecture:"維基百科記載，Jagat Singh 的工人移除了 Dhamek Stupa 的大部分塔面與數尊佛像，因此今日所見的塔身已非原貌 [W]。",
 task:"站在 Dhamek Stupa 前，依故事順序回想：五比丘迎佛、初轉法輪、阿育王立柱，寫下這三件事的先後次序。",
 guide:[["為什麼「初轉法輪」會被視為佛教的重要時刻？","Why is the First Turning of the Wheel considered a pivotal moment?"],["阿育王石柱的年代有多個說法，你會如何判斷？","Several dates are given for Ashoka's pillar. How would you weigh them?"],["Dhamek Stupa 的塔面被大量移除，對理解這座遺址有什麼影響？","What does the removal of most of Dhamek's facing mean for reading the site?"],["經典敘述與考古證據，各自能回答什麼問題？","What can scripture and archaeology each answer?"],["獅子柱頭後來成為印度國徽，這個轉變有什麼象徵？","What is symbolic about the lion capital becoming India's emblem?"]],
 quiz:[["初轉法輪在哪裡？","鹿野苑（Sarnath）。","[W]"],["最初五位弟子中，有哪兩位的名字？","Kaundinya、Assaji（或 Bhaddiya、Vappa、Mahanama）。","[W]"],["Mulagandha Kuti Vihara 於哪一年對外開放？","1931 年。","[W]"]],
 notes:"今天在鹿野苑，我最想記住的是：",
 refs:[["Sarnath（維基百科）","https://en.wikipedia.org/wiki/Sarnath","[W] 已核對；阿育王年代有出入已註明"]]
}
};

Object.assign(DAILY_COURSE, DAILY_COURSE_B2);
Object.assign(DAILY_COURSE, DAILY_COURSE_B3);
const DAILY_COURSE_B4 = {
d10:{
 theme:"菩提伽耶：覺悟之地的第一個夜晚（緩衝日）",
 history:"維基百科稱菩提伽耶為「佛教中最神聖的遺址」，佛陀據說在菩提樹下證悟，但該頁面未給出證悟的年代 [W]。今天是緩衝日，重點是安頓身體、慢慢走近聖地，不必急於參拜 [G]。",
 items:[
  {t:"最神聖的遺址",s:"維基百科稱菩提伽耶「被視為佛教中最神聖的遺址」。",d:"佛陀據說在菩提樹下證悟，但來源未提供證悟的年代 [W]。"},
  {t:"菩提樹的血脈",s:"現存的菩提樹是由斯里蘭卡的 Sri Maha Bodhi 樹的幼苗長成。",d:"Sri Maha Bodhi 樹據稱也是原始菩提樹的幼苗；來源未給出種植年代 [W]。"},
  {t:"金剛座的意義",s:"金剛座（Vajrasana）是一座砂岩平台，為阿育王所安置，標示佛陀靜坐之處。",d:"UNESCO 描述其為「原先由阿育王安置」的磨光砂岩平台 [U]。"},
  {t:"摩訶菩提寺的建造",s:"維基百科記載，此地的第一座寺院由孔雀王朝的阿育王所建。",d:"來源說阿育王約於公元前 250 年來此建立寺院與聖祠；UNESCO 的真實性段落則將此時間定為公元前 260 年 [W][U]。"},
  {t:"現存的寺廟",s:"UNESCO 指出現存寺廟建於 5–6 世紀，屬笈多時期晚期。",d:"寺廟高約 50 公尺，外牆平均高約 11 公尺；寺址比周圍地面低約 5 公尺 [U]。"},
  {t:"列入世界遺產",s:"維基百科記載，摩訶菩提寺於 2002 年成為世界遺產。",d:"2013 年 7 月 7 日寺區發生低強度爆炸；2018 年 Patna 特別法庭判處五名嫌犯終身監禁 [W]。今日行程請留意周邊安全與管制。"},
  {t:"緩衝日的心態",s:"今日不安排正式導遊，參拜與購物都是選擇項。",d:"若抵達太晚或身體疲累，可以取消參拜，直接休息 [G]。"}
 ],
 gods:[{n:"菩提樹（Bodhi Tree）",d:"今日是佛陀證悟的象徵，UNESCO 稱其為最重要的聖地 [U]。"}],
 figures:[{n:"阿育王（Ashoka）",d:"據維基百科與 UNESCO，建立了此地的第一座寺院與金剛座 [W][U]。"}],
 myth:{t:"「覺悟」在這裡的意思",b:"「覺悟」在佛教中指對苦與其成因的真正理解；它在此地被視為一個歷史性的事件。學習時請區分「信仰的敘述」與「有記錄的建築史」[G]。"},
 artifacts:[{n:"金剛座",d:"阿育王安置的磨光砂岩平台，UNESCO 列為遺址的重要部分 [U]。"},{n:"菩提樹",d:"被視為原始菩提樹的後代，是遺址的核心 [U]。"}],
 philosophy:"菩提伽耶的核心問題是：一個人如何在世界中找到不再受苦的方法？今天不必回答，只需要帶著這個問題在菩提樹下坐一會兒 [G]。",
 architecture:"UNESCO 描述摩訶菩提寺是「最早期以磚建造，至今仍屹立於印度的佛寺之一」，磚造建築對後來的寺廟建築有影響 [U]。",
 task:"抵達菩提伽耶後，找一個安靜的角落，記下三件你今天注意到的聲音或氣味，不急於寫下感想。",
 guide:[["「最神聖的遺址」這個說法，依據的是什麼？","What is the basis for calling a place the holiest site in Buddhism?"],["阿育王的年代有多個說法，你如何看待這種差異？","How would you weigh the different dates given for Ashoka's visit?"],["寺廟曾被棄置、又在 19 世紀修復，這段歷史對今天的參拜有何意義？","What does the abandonment and 19th-century restoration of the temple mean for visiting today?"],["一座遺址同時是歷史遺跡與信仰中心，兩者如何並存？","How can a site be both historical ruin and living sacred center?"],["緩衝日的休息，為何也是學習的一部分？","Why can rest on a buffer day also be part of learning?"]],
 quiz:[["摩訶菩提寺何時成為世界遺產？","2002 年。","[W]"],["金剛座是什麼？","阿育王安置的磨光砂岩平台，標示佛陀靜坐之處。","[U]"],["寺廟高約多少公尺？","約 50 公尺。","[U]"]],
 notes:"今天在菩提伽耶，我最想記住的是：",
 refs:[["Bodh Gaya（維基百科）","https://en.wikipedia.org/wiki/Bodh_Gaya","[W] 已核對；多處年代與河流名稱不一致已註明"],["Mahabodhi Temple Complex（UNESCO #1056）","https://whc.unesco.org/en/list/1056","[U] 已核對；寺廟年代有差異已註明"]]
},
d11:{
 theme:"佛陀的苦行、中道與覺悟：從苦行山到菩提樹",
 history:"維基百科記載，佛陀生於公元前 563 年（Lumbini），於公元前 534 年出家，時年 29 歲 [W]。苦行的年數在來源中說法不一：一處記為六年，另一處記為七年 [W]。",
 items:[
  {t:"出家與苦行",s:"佛陀在公元前 534 年出家，時年 29 歲。",d:"維基百科另載出生年為公元前 563 年，地點為尼泊爾的 Lumbini [W]。"},
  {t:"苦行的年數",s:"來源在烏魯維拉（Uruvela）的段落寫為「六年苦行」，在蘇嘉塔（Sujata）的段落寫為「七年禁食與苦行」。",d:"同一頁面的兩處說法不一致，應標示為待核實；此差異也提醒我們不要把經典數字當作單一史實 [W]。"},
  {t:"蘇嘉塔（Sujata）",s:"Sujata Stupa 位於 Phalgu 河對岸的 Bakraur 村，年代約為公元前 2 世紀。",d:"年代依據塔內寺院中發現的黑磨光陶與打印硬幣 [W]。"},
  {t:"蘇嘉塔村的河流",s:"Sujata Temple 位於村中，據稱靠近 Niranjana 河岸。",d:"來源同時把 Uruvela 的河流寫為 Lilājan；兩者是否同一條河，來源未說明，待核實 [W]。"},
  {t:"苦行山的洞穴",s:"Dungeshwari 苦行山與苦行洞，為佛陀苦行的傳說地點。",d:"維基百科的 Bodh Gaya 頁面未提及此地；本段資料屬一般常識，參觀前請向導遊核實 [G]。"},
  {t:"金剛座與證悟",s:"維基百科稱佛陀在菩提樹下證悟，金剛座標示其靜坐之處。",d:"證悟的年代未在來源中給出 [W]。"},
  {t:"七處聖地",s:"摩訶菩提寺的範圍內有菩提樹、金剛座與其他六處聖地，外部蓮池為第七處。",d:"UNESCO 列舉如 Animeshlochan Chaitya、Ratnachakrama、Ajapala Nigrodh Tree 等，各與證悟後的一週有關 [U]。"}
 ],
 gods:[{n:"佛陀（Buddha）",d:"苦行、中道與證悟的核心人物；本日課程以歷史與修行的脈絡理解他 [W]。"}],
 figures:[{n:"Sujata（蘇嘉塔）",d:"佛陀苦行後接受供養的村女，遺址以其名命名 [G]。"},{n:"Faxian（法顯）與 Xuanzang（玄奘）",d:"維基百科記載兩位中國求法僧曾到此朝聖，分別在 5 世紀與 7 世紀 [W]。"}],
 myth:{t:"中道的故事",b:"佛陀在苦行之後選擇中道，這是經典敘述的重要轉折。學習時請區分經典敘述與歷史考證，兩者都值得尊重 [G]。"},
 artifacts:[{n:"Sujata Stupa 的黑磨光陶與打印硬幣",d:"用於定年的出土遺物 [W]。"},{n:"金剛座與七處聖地",d:"UNESCO 所列的遺址組成 [U]。"}],
 philosophy:"「中道」是指在極端的享樂與極端的苦行之間，找一條能夠走下去的路。今天走過苦行山，可以想想：什麼樣的生活方式，才是自己能長久維持的？[G]",
 architecture:"Sujata Stupa 的年代約為公元前 2 世紀，屬於較早期的佛教遺址 [W]。",
 task:"在苦行山的洞穴前，寫下一個你在生活中曾經「過度」的例子，然後再寫一個「剛好」的例子。",
 guide:[["六年與七年的苦行說法不同，這種差異對經典閱讀有什麼提醒？","What do the six-year and seven-year accounts of asceticism teach about reading scripture?"],["蘇嘉塔的河流名稱不一致，對遺址定位有什麼影響？","How do conflicting river names affect locating the site?"],["中道的概念，在今天的生活中可以如何理解？","How might the Middle Way be understood in daily life today?"],["七處聖地為何與證悟後的一週有關？","Why are the seven sacred places linked to the week after enlightenment?"],["苦行山的傳說與歷史證據，各自能告訴我們什麼？","What can the legend of the asceticism mountain and the historical evidence each tell us?"]],
 quiz:[["佛陀於哪一年出家？","公元前 534 年，時年 29 歲。","[W]"],["Sujata Stupa 的年代約為？","公元前 2 世紀。","[W]"],["摩訶菩提寺的外部蓮池，被算為第幾處聖地？","第七處。","[U]"]],
 notes:"今天在苦行山與蘇嘉塔，我最想記住的是：",
 refs:[["Bodh Gaya（維基百科）","https://en.wikipedia.org/wiki/Bodh_Gaya","[W] 已核對；苦行年數與河流名稱不一致已註明"],["Mahabodhi Temple Complex（UNESCO #1056）","https://whc.unesco.org/en/list/1056","[U] 已核對"]]
},
d12:{
 theme:"印度教女神信仰與濕婆大夜節：伽耶的神聖城市",
 history:"維基百科記載，伽耶被視為印度教的聖地，其神龕眾多；城市名稱來自惡魔 Gayasura [W]。Rama、Sita 與 Lakshmana 據說曾在此為 Dasharatha 行 pind-daan 之禮 [W]。",
 items:[
  {t:"伽耶的名字",s:"Gaya 這個城市的名稱來自惡魔 Gayasura。",d:"來源同時說明，伽耶至今仍是 piṇḍadāna（祖先供養）的重要朝聖地 [W]。"},
  {t:"Vishnupad 足印",s:"Vishnupad 神廟位於 Phalgu 河畔，供奉毗濕奴，內有據稱為毗濕奴的足印。",d:"足印長約 40 公分，名為 Dharmasila；當地信仰認為此處是毗濕奴戰勝惡魔 Gayasura 之處 [W]。"},
  {t:"Ahilyabai Holkar 的重建",s:"Vishnupad 神廟於 1787 年由 Ahilyabai Holkar 女王重建。",d:"與前幾日所見的瓦拉納西寺廟是同一位統治者所建，可以比較兩地的建築風格 [W]。"},
  {t:"Mangala Gauri 的身份",s:"Mangala Gauri 神廟位於 Mangalagauri 山丘，是一座 Shakti Peetha（力量女神聖地）。",d:"來源稱其為女神 Sati 的座落處，並屬於 18 座 Maha Shakti Peetha 之一 [W]。"},
  {t:"Sati 的胸部傳說",s:"民間流傳的 Sati 胸部傳說，維基百科頁面並未提及。",d:"此說屬一般常識，請以導遊的說法為準，並視為待核實 [G]。"},
  {t:"Maha Shivaratri",s:"行程暫定 3/6 為濕婆大夜節。",d:"維基百科的 Gaya 頁面未提及此節日；日期與儀式時間須出發前向官方或導遊再次核實 [G]。"},
  {t:"Pitru Paksha",s:"Pitru Paksha（祖先節）與伽耶的關係，維基百科頁面未涵蓋。",d:"此為一般常識，行程不排入此儀式；若之後安排，需另行核實 [G]。"}
 ],
 gods:[{n:"毗濕奴（Vishnu）",d:"Vishnupad 神廟供奉的主神，足印據稱屬於他 [W]。"},{n:"Gayasura（惡魔）",d:"城市名稱來源，也是毗濕奴戰勝的對象 [W]。"},{n:"Sati（女神）",d:"Mangala Gauri 神廟所奉祀的女神 [W]。"},{n:"濕婆（Shiva）",d:"Maha Shivaratri 的主神；本日的參拜與儀式須待核實 [G]。"}],
 figures:[{n:"Ahilyabai Holkar",d:"1787 年重建 Vishnupad 神廟 [W]。"},{n:"Rama、Sita 與 Lakshmana",d:"據說曾在伽耶為 Dasharatha 行 pind-daan [W]。"}],
 myth:{t:"惡魔 Gayasura 與毗濕奴的足印",b:"Vishnupad 的傳說說，毗濕奴在此戰勝惡魔並留下足印。這是信仰的敘述，學習時請把它與神廟的建造史分開看 [W][G]。"},
 artifacts:[{n:"Dharmasila 足印",d:"長約 40 公分，維基百科記載的 Vishnupad 神廟供奉物 [W]。"},{n:"Mangala Gauri 的山丘",d:"Shakti Peetha 的所在地，可俯瞰城市 [G]。"}],
 philosophy:"濕婆大夜節的核心，是夜晚的守候與內省。行程暫定當日下午參觀，不建議參加整夜守夜，隔天還要搭機 [G]。",
 architecture:"Vishnupad 神廟位於 Phalgu 河畔，建築於 1787 年經 Ahilyabai Holkar 重建 [W]。",
 task:"在 Vishnupad 神廟前，先看足印的位置與人群的動線，再想一想：信仰的空間與日常的空間，如何被區隔？",
 guide:[["Vishnupad 的傳說與神廟的建造史，應如何分開看？","How should the legend of Vishnupad be separated from the temple's building history?"],["Gaya 作為祖先供養之地，這種信仰與城市生活有何關係？","How does Gaya's role in ancestor rites relate to life in the city?"],["Mangala Gauri 作為 Shakti Peetha，它與其他女神信仰有什麼共通之處？","What does Mangala Gauri as a Shakti Peetha share with other goddess traditions?"],["濕婆大夜節的參與，應如何在尊重與體力之間取得平衡？","How might one balance respect and physical limits when taking part in Maha Shivaratri?"],["對於維基百科未記載的傳說，我們應如何處理？","How should we handle legends that a reference source does not record?"]],
 quiz:[["伽耶這個城市名稱來自誰？","惡魔 Gayasura。","[W]"],["Vishnupad 的足印約多長？","約 40 公分，名為 Dharmasila。","[W]"],["Vishnupad 神廟於哪一年重建？","1787 年，由 Ahilyabai Holkar 女王。","[W]"]],
 notes:"今天在伽耶的女神與濕婆聖地，我最想記住的是：",
 refs:[["Gaya, Bihar（維基百科）","https://en.wikipedia.org/wiki/Gaya,_Bihar","[W] 已核對；Sati 胸部傳說與濕婆大夜節未收錄已註明"]]
}
};

Object.assign(DAILY_COURSE, DAILY_COURSE_B4);
const DAILY_COURSE_B5 = {
d13:{
 theme:"離開覺悟之地：從菩提伽耶到新德里",
 history:"UNESCO 記載，摩訶菩提寺遺址位於 Gaya 以南 16 公里，佔地約 4.86 公頃 [U]。今天搭乘已購買的印度航空 @@TOKEN:t1@@，從 Gaya 機場飛往新德里 [G]。這一天是旅程的交接，也是回望前幾日學習的時刻 [G]。",
 items:[
  {t:"距離的感覺",s:"UNESCO 指出，摩訶菩提寺遺址位於巴特那（Patna）以南 115 公里，距離伽耶（Gaya）16 公里。",d:"距離是理解朝聖路線的基礎；今日的航班正是從伽耶出發 [U]。"},
  {t:"低於地面的寺院",s:"UNESCO 記載，寺院群比周圍的土地低約 5 公尺。",d:"這與寺廟歷史上被棄置、再修復的紀錄有關；學習時可以先看地勢，再看建築 [U]。"},
  {t:"4.86 公頃的遺址",s:"UNESCO 記載遺址的面積約為 4.8600 公頃。",d:"這個範圍包括寺院、菩提樹、金剛座與周圍的佛塔及小型聖祠 [U]。"},
  {t:"來訪的中國求法僧",s:"維基百科記載，法顯於 5 世紀、玄奘於 7 世紀來到菩提伽耶。",d:"他們的紀錄是理解此地歷史的重要文獻；來源的年代數字依各自的文獻 [W]。"},
  {t:"航班的時段",s:"@@TOKEN:t1@@ 的起飛為 11:30，抵達新德里 T3 為 13:20，飛行約 1 小時 50 分。",d:"機場報到與安檢需提早完成；抵達後的行李與飯店安排為建議，可依交通調整 [G]。"},
  {t:"離開的功課",s:"離開一個聖地時，可以先回想三個地點，再決定要帶走什麼。",d:"這是學習的收尾方法，不涉及任何宗教判斷 [G]。"}
 ],
 gods:[{n:"佛陀（Buddha）",d:"今日回望的主題：菩提伽耶的證悟與鹿野苑的初轉法輪 [W]。"}],
 figures:[{n:"法顯（Faxian）",d:"5 世紀來到菩提伽耶的中國求法僧 [W]。"},{n:"玄奘（Xuanzang）",d:"7 世紀來到菩提伽耶的中國求法僧 [W]。"}],
 myth:{t:"離開與回家",b:"旅人離開聖地時，常會感到一種「未完成」。這種感受可以記錄下來，作為之後回顧的起點 [G]。"},
 artifacts:[{n:"摩訶菩提寺遺址",d:"約 4.86 公頃，位於伽耶南方 16 公里 [U]。"}],
 philosophy:"離開不是結束。今天可以問自己：這幾日的學習，改變了我看待「覺悟」的方式嗎？[G]",
 architecture:"UNESCO 記載，寺院主體高約 50 公尺，外牆平均高約 11 公尺，屬於早期的磚造建築 [U]。",
 task:"在登機前，寫下三個你在菩提伽耶與鹿野苑最想記住的畫面；登機後不再翻看，只在新德里重新讀一次。",
 guide:[["距離與地勢，如何幫助我們理解朝聖路線？","How do distance and terrain help us understand a pilgrimage route?"],["兩位中國求法僧的紀錄，對今天的學習有什麼幫助？","What do the records of the two Chinese pilgrims add to today's study?"],["離開聖地時，應如何保留學習的成果？","How should one keep what one has learned after leaving a sacred place?"],["航班與行程的安排，如何影響我們的心情？","How do flight schedules shape one's mood during travel?"],["三個最想記住的畫面，各自代表什麼？","What does each of your three most memorable scenes represent?"]],
 quiz:[["摩訶菩提寺距離伽耶多少公里？","16 公里。","[U]"],["寺院群比周圍土地低多少？","約 5 公尺。","[U]"],["遺址面積約多少公頃？","約 4.86 公頃。","[U]"]],
 notes:"離開菩提伽耶前，我最想帶走的是：",
 refs:[["Mahabodhi Temple Complex（UNESCO #1056）","https://whc.unesco.org/en/list/1056","[U] 已核對"],["Bodh Gaya（維基百科）","https://en.wikipedia.org/wiki/Bodh_Gaya","[W] 已核對；法顯與玄奘年代已註明"]]
},
d14:{
 theme:"果阿（背景閱讀）：從北印度到葡萄牙殖民的西海岸",
 history:"【背景閱讀】3/8–3/16 住在果阿度假村，不安排景點；以下是果阿的背景知識 [G]。UNESCO 所列的果阿教堂與修道院位於 Panaji 以東約 10 公里的前首都，葡萄牙人統治此地約 450 年，直到 1961 年 [U]。",
 items:[
  {t:"【背景】1510 年的征服",s:"UNESCO 記載，Alfonso de Albuquerque 於 1510 年征服果阿。",d:"維基百科指出，葡萄牙人當時擊敗了 Bijapur 蘇丹 Yusuf Adil Shah，並得到一位當地盟友的協助 [U][W]。"},
  {t:"【背景】舊都與新都",s:"維基百科記載，葡萄牙人於 1843 年把首都遷至 Nova Goa，即今天的 Panaji。",d:"舊都於 19 世紀因疾病爆發而被棄置；UNESCO 英文版另載首都於 1730 年，與 1510 年及 1534 年的紀錄衝突，已標示為可能有誤 [W][U]。"},
  {t:"【背景】宗教法庭",s:"維基百科記載，果阿宗教法庭於 1560 年設立，1812 年廢除。",d:"這段歷史屬於殖民與宗教的敏感議題，學習時請以史料呈現，不作簡單評價 [W]。"},
  {t:"【背景】St Francis Xavier 的墓",s:"Basilica of Bom Jesus（1605 年）內，有聖方濟．沙勿略（St Francis Xavier）的墓。",d:"UNESCO 記載此墓於 1665 年由托斯卡尼大公 Ferdinand II 委託，在佛羅倫斯製作 [U]。"},
  {t:"【背景】St Francis of Assisi 教堂",s:"此教堂建於 1517 年，於 1521 年與 1661 年重建。",d:"建築兼有 Manueline、Gothic 與 Baroque 的元素，是比較風格的好例子 [U]。"},
  {t:"【背景】1961 年的結束",s:"維基百科記載，葡萄牙統治於 1961 年 12 月結束，印度軍事行動為 Operation Vijay。",d:"UNESCO 記載葡萄牙統治約 450 年；兩者的表述略有不同，學習時請分開記錄 [W][U]。"},
  {t:"【背景】語言",s:"1987 年的官方語言法令，使 Devanagari 文字的 Konkani 成為唯一官方語言。",d:"2011 年人口普查顯示，約 66.11% 的人以 Konkani 為第一語言；Portuguese 在獨立後已大幅衰退 [W]。"}
 ],
 gods:[{n:"聖方濟．沙勿略（St Francis Xavier）",d:"Bom Jesus 教堂內的墓，UNESCO 稱其象徵天主教在現代亞洲的影響 [U]。"},{n:"當地印度教寺廟",d:"維基百科列舉 Shanta Durga、Mangueshi、Shri Damodar 與 Mahalasa 等寺廟，並說明葡萄牙時期後曾被拆除、以印度風格重建 [W]。"}],
 figures:[{n:"Alfonso de Albuquerque",d:"1510 年征服果阿的葡萄牙指揮官 [U][W]。"},{n:"Yusuf Adil Shah",d:"被葡萄牙人擊敗的 Bijapur 蘇丹 [W]。"},{n:"Ferdinand II of Tuscany",d:"委託製作聖方濟．沙勿略墓的托斯卡尼大公 [U]。"}],
 myth:{t:"「東方的羅馬」",b:"UNESCO 以「Rome of the Orient」形容果阿的教堂群，說明它們在 16 至 18 世紀影響了亞洲各地的天主教傳教建築 [U]。這是一個歷史評價，學習時請註明它的來源。"},
 artifacts:[{n:"St Catherine 小堂（1510）",d:"UNESCO 記載此小堂於 1510 年建立，1534 年被教宗 Paul III 提升為大教堂 [U]。"},{n:"Mangueshi 寺廟",d:"維基百科列舉的葡萄牙時期影響下的印度教寺廟之一 [W]。"}],
 philosophy:"從菩提伽耶的覺悟之地，到果阿的傳教前哨，兩種信仰的空間都在改寫當地的風景。學習時可以問：一座建築，如何同時承載信仰與權力？[G]",
 architecture:"UNESCO 記載，St Francis of Assisi 教堂兼有 Manueline、Gothic 與 Baroque 的元素，Our Lady of Rosary 教堂則是最早的 Manueline 風格教堂之一 [U]。",
 task:"抵達度假村後，用照片或書本認識果阿教堂的 Manueline、Gothic 與 Baroque 風格，各找出一個特徵。",
 guide:[["1510 年的征服，為什麼要同時看葡萄牙與當地王權的角度？","Why should the 1510 conquest be viewed from both Portuguese and local royal perspectives?"],["舊都與新都的遷移，對一座城市的記憶有什麼影響？","How did the move from the old capital to the new one shape the city's memory?"],["宗教法庭的歷史應如何被理解與紀錄？","How should the history of the Inquisition be understood and recorded?"],["教堂的建築風格如何反映時代的變化？","How do the church's architectural styles reflect changing eras?"],["語言的變遷，告訴我們什麼關於殖民與獨立？","What does the change of language tell us about colonial rule and independence?"]],
 quiz:[["果阿於哪一年被征服？","1510 年，由 Alfonso de Albuquerque。","[U]"],["宗教法庭於哪一年設立？","1560 年。","[W]"],["Konkani 約占多少人口的第一語言？","約 66.11%（2011 年人口普查）。","[W]"]],
 notes:"果阿（背景閱讀）學習中，我最想記住的是：",
 refs:[["Churches and Convents of Goa（UNESCO #234）","https://whc.unesco.org/en/list/234","[U] 已核對；首都年代 1730 年與其他紀錄衝突已註明"],["Goa（維基百科）","https://en.wikipedia.org/wiki/Goa","[W] 已核對"]]
}
};

Object.assign(DAILY_COURSE, DAILY_COURSE_B5);
const DAILY_COURSE_B6 = {
d15:{
 theme:"（背景閱讀）舊果阿：教堂、遺址與聖方濟．沙勿略",
 history:"【背景閱讀】這次住在度假村，不前往舊果阿。UNESCO 所列的教堂與修道院位於 Panaji 以東約 10 公里的前首都 [U]；維基百科則說舊城在 17 至 18 世紀因疫病而大致被棄置 [W]。",
 items:[
  {t:"人口的起落",s:"維基百科記載，舊果阿在 1543 年人口約 20 萬，1775 年僅剩約 1,500 人。",d:"數字來自該條目的正文；同一條目對荒廢的原因與年代說法不一，見下方 [W]。"},
  {t:"荒廢的原因有不同說法",s:"條目前言把原因歸於瘟疫；正文則說 17 世紀的瘧疾與霍亂流行是主因。",d:"前言說荒廢於 18 世紀，正文卻把流行病放在 17 世紀，學習時請註明兩種說法 [W]。"},
  {t:"聖方濟．沙勿略的遺骨",s:"維基百科記載，Basilica of Bom Jesus 內保存他的遺骨。",d:"他的瞻禮日為每年 12 月 3 日，前置九日禱告自 11 月 24 日開始；條目未說明遺骨陳列的方式 [W]。"},
  {t:"舊果阿的教堂群",s:"UNESCO 稱這些教堂與修道院為「東方的羅馬（Rome of the Orient）」。",d:"UNESCO 所列的代表性建築包括 Bom Jesus（1605）與 Sé Cathedral（1652）[U]。"},
  {t:"聖凱撒堂的設計",s:"UNESCO 記載 St. Cajetan 小堂（1661）以羅馬 St. Peter's 的原始設計為模型。",d:"這說明葡萄牙傳教建築與羅馬的聯繫，是比較風格的好例子 [U]。"},
  {t:"帶走的問題",s:"舊果阿是一座被棄置的城市，但它的建築至今仍被保存。",d:"學習時可以問：遺址的價值，是在於它曾經的功能，還是它今天的見證？[G]"}
 ],
 gods:[{n:"聖方濟．沙勿略（St Francis Xavier）",d:"Bom Jesus 內保存其遺骨，瞻禮日為 12 月 3 日 [W]。"}],
 figures:[{n:"Afonso de Albuquerque",d:"1510 年征服果阿；維基百科的舊果阿條目把他列為信息框中的建立者，但正文另有說法，需分開記錄 [W]。"}],
 myth:{t:"「鬼城」的印象",b:"舊果阿常被稱為被遺棄的城市。學習時請區分「遊客的印象」與「人口與疫病的紀錄」，後者才是可以查證的 [G]。"},
 artifacts:[{n:"Basilica of Bom Jesus",d:"UNESCO 所列的代表性教堂，內有聖方濟．沙勿略遺骨 [U][W]。"},{n:"St. Cajetan 小堂",d:"1661 年建造，以羅馬的聖彼得教堂原始設計為模型 [U]。"}],
 philosophy:"一座城市的衰落，常常不是一次事件，而是許多因素的累積。舊果阿的紀錄提醒我們，同一個歷史事件，不同的來源可能給出不同的時間與原因 [G]。",
 architecture:"UNESCO 形容這些教堂與修道院是一個「傑出的建築群」，展示亞洲的傳教工作，並與拉丁美洲的建築群相比 [U]。",
 task:"看幾張 Bom Jesus 的照片，記下兩件事：建築的哪一部分看起來最「歐洲」，哪一部分看起來最「在地」。",
 guide:[["人口從 20 萬降到約 1,500 人，這在紀錄上如何被證實？","How would the drop from about 200,000 to about 1,500 people be documented?"],["兩種不同的荒廢原因，你如何判斷哪一種更可信？","How would you judge which of the two accounts of the abandonment is more reliable?"],["聖方濟．沙勿略的遺骨被保存，這對信徒與遊客有什麼不同的意義？","What does the preservation of St Francis Xavier's relics mean to believers compared with visitors?"],["St. Cajetan 的設計以羅馬為模型，這種模仿說明什麼？","What does the St. Cajetan chapel's Roman model suggest about imitation in architecture?"],["遺址的價值應該以哪一種標準評估？","By what standard should the value of a ruined site be assessed?"]],
 quiz:[["舊果阿在 1543 年的人口約為多少？","約 20 萬人。","[W]"],["聖方濟．沙勿略的瞻禮日是哪一天？","每年 12 月 3 日。","[W]"],["St. Cajetan 小堂建於哪一年？","1661 年。","[U]"]],
 notes:"（背景閱讀）舊果阿，我最想記住的是：",
 refs:[["Old Goa（維基百科）","https://en.wikipedia.org/wiki/Old_Goa","[W] 已核對；荒廢原因與年代不一致已註明"],["Churches and Convents of Goa（UNESCO #234）","https://whc.unesco.org/en/list/234","[U] 已核對"]]
},
d16:{
 theme:"（背景閱讀）帕納吉與 Fontainhas：從前首都到拉丁區",
 history:"【背景閱讀】這次住在度假村，不前往帕納吉（Panaji）。維基百科記載，帕納吉於 1843 年 3 月 22 日升格為首府 [W]，其 Fontainhas 區被視為舊的拉丁區 [W]。",
 items:[
  {t:"1843 年的遷移",s:"維基百科記載，帕納吉於 1843 年 3 月 22 日升格為首府。",d:"該條目說明，葡萄牙人在 17 世紀已開始把首都由舊果阿遷出；1843 年是正式升格的日期 [W]。"},
  {t:"Nova Goa 的第一區",s:"條目記載，中葉的一場嚴重疫病使舊果阿人口銳減，帕納吉因而成為 Nova Goa 的第一個區。",d:"條目另說副王曾於 1759 年遷至帕納吉，但該說法標示為需要引用，應視為待核實 [W]。"},
  {t:"Fontainhas 拉丁區",s:"維基百科把 Fontainhas 描述為「被視為舊的拉丁區」，是城市的一個 vāde（街區）。",d:"條目未描述 Fontainhas 內葡萄牙式住宅的細節，這部分需以現場觀察或其他來源補充 [W]。"},
  {t:"Mandovi 河口",s:"帕納吉位於 Mandovi 河口的岸邊，夾於 Ourém 與 Santa Inêz 兩條小溪之間。",d:"河岸的步道被描述為約 7 公里長，是散步與觀景的路線 [W]。"},
  {t:"Immaculate Conception 教堂",s:"葡萄牙名為 Igreja de Nossa Senhora da Imaculada Conceição，原建於 1541 年。",d:"巴洛克風格的教堂俯瞰 Praça da Igreja 廣場；條目未給出後來的改建年代 [W]。"},
  {t:"Adil Shah 宮殿",s:"Adil Shah Palace，今稱舊秘書處，位於 Mandovi 河岸；條目說其建於約 1500 年。",d:"條目說 Afonso de Albuquerque 於 1510 年圍攻此地 [W]。"}
 ],
 gods:[{n:"（本日以城市與建築為主，無主要神祇）",d:"Immaculate Conception 教堂的信仰背景為天主教，儀式細節以現場為準 [G]。"}],
 figures:[{n:"Afonso de Albuquerque",d:"1510 年圍攻 Adil Shah 宮殿所在之地 [W]。"}],
 myth:{t:"「拉丁區」的名字",b:"Fontainhas 被稱為舊的拉丁區，這個名稱反映了葡萄牙時期的社區結構。學習時請以城市紀錄為準，避免把名稱當成單一的歷史結論 [G]。"},
 artifacts:[{n:"Adil Shah 宮殿（舊秘書處）",d:"建於約 1500 年，位於 Mandovi 河岸 [W]。"},{n:"Immaculate Conception 教堂",d:"原建於 1541 年，俯瞰 Praça da Igreja [W]。"}],
 philosophy:"一座首府的移動，會改變整座城市的重心。帕納吉的歷史提醒我們，權力的中心，有時會隨著疫病與人口而移動 [G]。",
 architecture:"維基百科描述帕納吉的一般建築為混凝土建築，帶有陽台與紅瓦屋頂；Immaculate Conception 教堂為巴洛克風格 [W]。",
 task:"從照片或地圖認識帕納吉的 Mandovi 河岸，找出三種不同年代的建築。",
 guide:[["首府在 1843 年才正式升格，這個時間如何與人口的流動相互對照？","How does the 1843 elevation to capital relate to the movement of population?"],["Fontainhas 作為舊的拉丁區，它的名稱說明了什麼？","What does Fontainhas's name as the old Latin Quarter tell us?"],["Adil Shah 宮殿與 1510 年的圍攻，兩者的時間關係如何理解？","How should the Adil Shah Palace's date and the 1510 siege be read together?"],["河岸的散步路線，如何幫助我們理解城市的地理？","How does a riverside walk help us understand the city's geography?"],["巴洛克建築在城市中的位置，反映了什麼？","What does the placement of a baroque church in the city reveal?"]],
 quiz:[["帕納吉於何時升格為首府？","1843 年 3 月 22 日。","[W]"],["Immaculate Conception 教堂原建於哪一年？","1541 年。","[W]"],["Adil Shah 宮殿被認為建於約哪一年？","約 1500 年。","[W]"]],
 notes:"（背景閱讀）帕納吉與 Fontainhas，我最想記住的是：",
 refs:[["Panaji（維基百科）","https://en.wikipedia.org/wiki/Panaji","[W] 已核對；副王 1759 年遷移的說法待核實已註明"]]
},
d17:{
 theme:"（背景閱讀）曼格什（Mangueshi）寺：被移動的濕婆林伽",
 history:"【背景閱讀】這次住在度假村，不前往曼格什寺。維基百科記載，寺廟的紀錄將林伽的遷移定為 1560 年，當時林伽從 Kushasthali（今 Cortalim）移至 Priol，位於 Ponda 區 [W]。",
 items:[
  {t:"神祇與信仰",s:"主殿奉祀濕婆，以 Manguesh 之名供奉為林伽。",d:"條目說它是 Goud Saraswat Brahmins 的家族守護神（kuladevata）[W]。"},
  {t:"1560 年的搬遷",s:"寺廟紀錄將林伽的遷移定為 1560 年。",d:"耶穌會的報告說遷移發生於 1560 年 5 月 1 日之前；條目的信息框把建立與完成都寫為 1560 年，但正文指現存建築屬馬拉塔時期 [W]。"},
  {t:"葡萄牙時期的背景",s:"條目說，葡萄牙統治開始後伴隨迫害、強迫改宗與拆毀寺廟。",d:"信眾曾在夜間秘密移走林伽，帶往阿迪爾沙希王朝的領地；Kushasthali 的舊寺後來被耶穌會神父用作教堂 [W]。"},
  {t:"Peshwa 的捐贈",s:"Peshwa 於 1739 年把 Mangeshi 村捐給寺廟。",d:"現存的建築是在遷移後約 150 年，於馬拉塔帝國時期所建 [W]。"},
  {t:"1973 年的金頂",s:"第四次大型修繕於 1973 年 2 月 17 日完成，當時安裝了金色的 kalasha。",d:"寺內另有七層的 deepastambha（燈柱），以及 Sabha Mandapa 大殿，可容納 500 多人 [W]。"},
  {t:"帶走的問題",s:"一座寺廟的「原址」與「今址」，哪一個才是它的真正所在？",d:"這是宗教與歷史都會提出的問題，學習時請以不同來源並列 [G]。"}
 ],
 gods:[{n:"濕婆（Manguesh）",d:"主殿奉祀的林伽形式的濕婆 [W]。"},{n:"Nandi（難提）",d:"寺院內的 Nandi 雕像，屬於寺院的重要部分 [W]。"}],
 figures:[{n:"Peshwa",d:"1739 年把 Mangeshi 村捐給寺廟的統治者 [W]。"},{n:"Jesuit 神父",d:"條目說 Kushasthali 的舊寺後來被他們用作教堂 [W]。"}],
 myth:{t:"夜間搬走的神像",b:"信眾在夜間搬走林伽，這是條目記載的歷史敘述，也是信仰的傳說。學習時請把「被移動的神」視為信仰與歷史交會的題材 [W]。"},
 artifacts:[{n:"七層的 deepastambha（燈柱）",d:"寺內的 Saraswat 建築風格燈柱 [W]。"},{n:"金色的 kalasha",d:"1973 年安裝的寺頂飾物 [W]。"}],
 philosophy:"一座寺廟可以因為信仰而被保護，也可以因為信仰而被移動。曼格什寺的故事讓我們看見，宗教空間的延續，常依賴人的決定 [G]。",
 architecture:"寺廟有數個圓頂、壁柱與欄杆；寺院內有 Saraswat 風格的七層燈柱，以及可容納 500 多人的大殿 [W]。",
 task:"從曼格什寺的照片中，找一個你覺得「屬於這裡」的細節，與一個「可能來自別處」的細節。",
 guide:[["1560 年的遷移，應如何與條目的建築年代並列理解？","How should the 1560 relocation be read alongside the building's later date?"],["夜間搬移神像的敘述，屬於信仰還是歷史？","Is the account of secretly moving the deity belonging to faith or history?"],["葡萄牙時期的宗教壓力，如何改變了寺廟的命運？","How did Portuguese-era religious pressure shape the temple's fate?"],["七層燈柱的設計，與寺院的功能有什麼關係？","How does the seven-storey lamp tower relate to the temple's function?"],["原址與今址，哪一個更能代表寺廟的身份？","Which is more representative of the temple's identity: the original site or the present one?"]],
 quiz:[["曼格什寺的林伽遷移在哪一年？","1560 年。","[W]"],["哪位統治者於 1739 年捐出 Mangeshi 村？","Peshwa。","[W]"],["第四次大型修繕何時完成？","1973 年 2 月 17 日，安裝金色 kalasha。","[W]"]],
 notes:"（背景閱讀）曼格什寺，我最想記住的是：",
 refs:[["Mangueshi Temple（維基百科）","https://en.wikipedia.org/wiki/Mangueshi_Temple","[W] 已核對；建立與完成年代不一致已註明"]]
},
d18:{
 theme:"（背景閱讀）果阿的語言：Konkani、Portuguese 與歷代宮廷語言",
 history:"【背景閱讀】住在度假村的這幾天，可以認識果阿的語言。維基百科記載，Konkani 在 1987 年的官方語言法令中成為唯一官方語言，但 Portuguese 在殖民時期曾是唯一官方語言 [W]。",
 items:[
  {t:"1987 年的官方語言法令",s:"Official Language Act（1987）使 Devanagari 文字的 Konkani 成為唯一官方語言。",d:"同一法令允許 Marathi 用於官方用途 [W]。"},
  {t:"Konkani 的使用人口",s:"依 2011 年人口普查，約 66.11% 的人以 Konkani 為第一語言。",d:"這個數字來自條目的人口普查引用，學習時請以原始普查資料再核對 [W]。"},
  {t:"Portuguese 的衰退",s:"殖民時期 Portuguese 為唯一官方語言，印度併入後使用人數大幅下降。",d:"維基百科以「sharply」形容其衰退幅度，但未給出具體數字 [W]。"},
  {t:"歷代的宮廷語言",s:"維基百科列出：Kadamba 王朝時期宮廷語言為 Kannada，穆斯林統治時期為 Persian，Vijayanagara 時期為 Kannada 與 Telugu。",d:"這說明果阿的語言層次，由不同統治者的政策逐步形成 [W]。"},
  {t:"語言與寺廟",s:"維基百科記載，葡萄牙時期的影響可在 Shanta Durga、Mangueshi、Shri Damodar 與 Mahalasa 等寺廟中看到。",d:"1961 年後，部分寺廟被拆除並以印度風格重建 [W]。"},
  {t:"學習的方法",s:"語言與宗教、殖民與獨立，常常一起出現在同一座城市的紀錄裡。",d:"本日建議以「同一個地點，三種紀錄」的方式比較，而不是只讀一種來源 [G]。"}
 ],
 gods:[{n:"（本日以語言與文化為主，無主要神祇）",d:"寺廟的例子以 Shanta Durga 等為代表，但細節須以現場或專門來源核實 [G]。"}],
 figures:[{n:"Kadamba 王朝的統治者",d:"條目說其宮廷語言為 Kannada [W]。"},{n:"Vijayanagara 統治者",d:"條目說其宮廷語言為 Kannada 與 Telugu [W]。"}],
 myth:{t:"「單一語言」的印象",b:"人們常以為一個地方只有一種語言，但果阿的紀錄顯示，宮廷語言、官方語言與日常語言可能各不相同。學習時請分開看 [G]。"},
 artifacts:[{n:"Devanagari 書寫的 Konkani",d:"1987 年法令規定的官方書寫形式 [W]。"}],
 philosophy:"一種語言的興衰，反映的常常是權力的更迭。果阿的語言歷史提醒我們，語言不是中立的記錄，而是政治與社會的痕跡 [G]。",
 architecture:"語言與建築的關係在果阿很明顯：葡萄牙時期的建築與在地寺廟並存，形成多層次的城市風景 [G]。",
 task:"在度假村或機場找一個招牌或文字，記下它的語言與文字，並推想它可能服務的對象。",
 guide:[["一個地方為什麼會同時有多種官方或宮廷語言？","Why might a place have several official or court languages at once?"],["Portuguese 的衰退，應如何以人口數字以外的方式理解？","How can the decline of Portuguese be understood beyond population figures?"],["寺廟在 1961 年後被重建，這對語言與宗教的關係說明什麼？","What does the post-1961 rebuilding of temples suggest about language and religion?"],["你會如何比較三種不同的紀錄，來理解同一段歷史？","How would you compare three different records to understand one history?"],["語言的選擇，與身份認同之間有什麼關係？","What is the relationship between language choice and identity?"]],
 quiz:[["1987 年的官方語言法令規定了哪一種語言為唯一官方語言？","Devanagari 文字的 Konkani。","[W]"],["2011 年人口普查中，約多少比例以 Konkani 為第一語言？","約 66.11%。","[W]"],["殖民時期，哪一種語言是唯一官方語言？","Portuguese。","[W]"]],
 notes:"（背景閱讀）果阿的語言，我最想記住的是：",
 refs:[["Goa（維基百科）","https://en.wikipedia.org/wiki/Goa","[W] 已核對；人口普查數字需原始資料再核對已註明"]]
}
};

Object.assign(DAILY_COURSE, DAILY_COURSE_B6);
const DAILY_COURSE_B7 = {
d19:{
 theme:"（背景閱讀）Dudhsagar 瀑布：西高止山脈的水與鐵路",
 history:"【背景閱讀】這次住在度假村，不前往 Dudhsagar 瀑布（當地的交通與安全條件也需要特別注意）。維基百科記載，瀑布位於 Western Ghats 之中，位於 Bhagwan Mahaveer Sanctuary 與 Mollem National Park 境內 [W]。",
 items:[
  {t:"位置與距離",s:"維基百科記載，瀑布距離帕納吉（Panaji）公路約 60 公里，距離 Madgaon（Margao）約 46 公里。",d:"來源未給出瀑布所屬的行政區；維基百科同時提到 Belagavi 約 80 公里北方，但僅作為參照 [W]。"},
  {t:"高度的不一致",s:"信息框載瀑布高 320 公尺，正文則寫 310 公尺。",d:"同一頁面兩個數字不同，學習時請註明來源，不要只記單一數字 [W]。"},
  {t:"四層的瀑布",s:"條目描述瀑布為「四層」（four-tiered），信息框另列 5 個落差。",d:"平均寬度約 30 公尺，兩處數字一致 [W]。"},
  {t:"河流名稱的不一致",s:"正文說瀑布位於 Mahadayi 河，信息框則寫 Mandovi 河。",d:"同一頁面對河流的說法不一致，需要另以地圖或官方資料核實 [W]。"},
  {t:"鐵路與禁令",s:"瀑布位於 Belagavi–Vasco Da Gama 鐵路線上；條目說印度鐵路禁止在 Dudhsagar 站上下車，並稱其為「鐵路規章下的罪行」。",d:"條目稱遊客可從列車上觀看瀑布，例如 Amaravati Express [W]。"},
  {t:"沿鐵軌步行的風險",s:"條目指出，沿鐵軌步行約 11 公里的路線，果阿森林部不允許，違者可能面臨重罰甚至監禁。",d:"這是本日最重要的安全提醒：不沿鐵軌步行 [W]。"}
 ],
 gods:[{n:"（本日以自然地景與交通為主，無主要神祇）",d:"瀑布的文化與信仰背景，本日不作延伸 [G]。"}],
 figures:[],
 myth:{t:"「奶之瀑」的名字",b:"Dudhsagar 這個名稱常被譯為「奶之海」。來源未說明其命名的由來，學習時請把名稱的來源視為待核實 [G]。"},
 artifacts:[{n:"Dudhsagar 瀑布的四層水流",d:"條目描述為四層的瀑布結構 [W]。"}],
 philosophy:"自然景觀的吸引力，常會讓人忽略安全的界線。本日的學習提醒我們：在被允許的地方欣賞，比冒險抵達更有意義 [G]。",
 architecture:"本日沒有建築主題。鐵路與步道的關係，屬於交通與安全的學習內容 [W]。",
 task:"這次不前往。讀完本課，寫下一條你學到的安全原則（例如不沿鐵軌步行），以及它對你日常生活的提醒。",
 guide:[["同一頁面對瀑布高度有兩個數字，我們應如何處理這種不一致？","How should we handle two different heights for the same falls on one page?"],["鐵路禁令與步行禁令，為什麼對遊客的安全有關鍵作用？","Why do the rail boarding ban and the walking ban matter for visitor safety?"],["瀑布的名稱與河流，哪些需要以地圖核實？","Which details about the falls' name and river should be checked against a map?"],["自然景觀與安全界線，你會如何取得平衡？","How would you balance natural beauty with safety limits?"],["如果行程改變，本日的學習可以如何調整？","If the plan changes, how could today's learning be adjusted?"]],
 quiz:[["Dudhsagar 瀑布位於哪一個國家公園之一？","Mollem National Park（或 Bhagwan Mahaveer Sanctuary）。","[W]"],["條目說沿鐵軌步行約多少公里？","約 11 公里。","[W]"],["瀑布距離帕納吉約多少公里（公路）？","約 60 公里。","[W]"]],
 notes:"（背景閱讀）Dudhsagar 瀑布，我最想記住的是：",
 refs:[["Dudhsagar Falls（維基百科）","https://en.wikipedia.org/wiki/Dudhsagar_Falls","[W] 已核對；高度、河流與鐵路資料的不一致已註明"]]
},
d20:{
 theme:"（背景閱讀）果阿的狂歡節：葡萄牙時期的宗教節慶與現代化",
 history:"【背景閱讀】狂歡節在旅程開始之前就結束了，這次不會遇到。維基百科記載，果阿狂歡節的根源可追溯至葡萄牙征服果阿時引入的羅馬天主教傳統，並於 18 世紀起已被慶祝 [W]。它在四旬期（Lent）之前的二月舉行 [W]。",
 items:[
  {t:"四旬期前的節慶",s:"狂歡節通常自 Fat Saturday 到 Fat Tuesday（告解星期二）舉行，在 Ash Wednesday 前結束。",d:"這與天主教的四旬期日程有關 [W]。"},
  {t:"1965 年的改版",s:"維基百科說，1965 年果阿音樂家 Timoteo Fernandes 推出一個仿照里約狂歡節的版本。",d:"條目說明此舉旨在吸引觀光，但這是一種詮釋，學習時請分開記錄 [W]。"},
  {t:"Estado Novo 的壓抑",s:"條目說，此節慶在葡萄牙的威權 Estado Novo 政權下衰落。",d:"該政權限制集會與新聞自由；這段歷史與節慶的起伏相連 [W]。"},
  {t:"國王 Momo 與遊行",s:"遊行通常在 Fat Saturday 晚上開始，由國王 Momo 領頭，包括氣球、馬車、裝飾牛車與花車。",d:"條目的國王 Momo 通常由當地居民擔任；來源引用其宣告為「吃、喝、盡情歡樂」[W]。"},
  {t:"日期的核實",s:"信息框列出 2027 年的狂歡節為 2 月 6 至 9 日。",d:"這個日期早於本次行程（2/23–3/16），因此本次旅程不會遇上狂歡節；條目對 2026 年日期的正文與信息框也有不一致 [W]。"},
  {t:"需要核實的說法",s:"條目說印度最大的狂歡節等規模說法，引用的來源未能核對。",d:"這類說法屬於待核實，不應寫成事實 [G]。"}
 ],
 gods:[{n:"（本日以節慶與文化為主，無主要神祇）",d:"狂歡節的宗教根源為羅馬天主教傳統 [W]。"}],
 figures:[{n:"Timoteo Fernandes",d:"1965 年推出仿里約版本的果阿音樂家 [W]。"}],
 myth:{t:"「吃、喝、盡情歡樂」",b:"狂歡節的口號強調歡樂，但它也是四旬期前最後的放縱時期。學習時可以同時看見歡樂與宗教的時間結構 [W][G]。"},
 artifacts:[{n:"國王 Momo 的角色",d:"狂歡節的主持人，通常由當地居民擔任 [W]。"},{n:"花車與牛車",d:"遊行中的裝飾物件 [W]。"}],
 philosophy:"節慶常在規範與放鬆之間擺盪。狂歡節的歷史提醒我們，同一個節慶，在不同的政治環境中，意義會完全不同 [G]。",
 architecture:"本日沒有建築主題。若行程確定，遊行路線與城市的街區可作為觀察的延伸 [G]。",
 task:"查一下果阿狂歡節的官方公告，記下它的日期與地點；若本次行程未遇上，寫下你想在下次造訪時參與的一個活動。",
 guide:[["狂歡節的時間為何落在四旬期之前？","Why does the carnival fall before Lent?"],["1965 年的改版，為什麼會被解讀為觀光導向？","Why might the 1965 version be read as tourism-oriented?"],["在威權統治下，節慶會如何改變？","How can a festival change under authoritarian rule?"],["2027 年的日期早於本次行程，這對我們的學習有什麼意義？","What does the fact that the 2027 dates fall before this trip mean for our study?"],["你如何分辨一個說法是事實，還是待核實的宣傳？","How do you tell a verified fact from an unverified promotional claim?"]],
 quiz:[["狂歡節通常在哪一個季節舉行？","二月，四旬期之前。","[W]"],["1965 年推出仿里約版本的是誰？","Timoteo Fernandes。","[W]"],["國王 Momo 的口號大意是？","吃、喝、盡情歡樂。","[W]"]],
 notes:"（背景閱讀）果阿的狂歡節，我最想記住的是：",
 refs:[["Goa Carnival（維基百科）","https://en.wikipedia.org/wiki/Goa_Carnival","[W] 已核對；日期與規模說法的不一致與待核實項目已註明"]]
},
d21:{
 theme:"（背景閱讀）果阿飲食：葡萄牙與在地的交會",
 history:"【背景閱讀】住在度假村，可以從餐桌認識果阿料理。維基百科指出，果阿菜受到葡萄牙統治與更早的蘇丹統治影響，並引用「451 年葡萄牙統治」的說法 [W]。不過條目的部分來源標示需要引用，應分開看待。",
 items:[
  {t:"麵包的傳入",s:"條目說葡萄牙人帶來 pão 麵包，並說約 1550 年在 Salcete 村開始教當地人製作。",d:"此說引用 Times of India 的文章，條目未給出其他佐證 [W]。"},
  {t:"食材的來源有待核實",s:"條目說葡萄牙人自拉丁美洲帶來腰果、鳳梨、番石榴、馬鈴薯與番茄，並說也引入辣椒。",d:"這兩處都帶有「需要引用」的標記，學習時請視為待核實 [W]。"},
  {t:"Toddy vinegar 的釀造",s:"條目說，椰子花汁製成的 toddy vinegar 需發酵四至六個月。",d:"此數字引用一篇學術論文，屬於有出處的說法 [W]。"},
  {t:"代表性菜色",s:"條目列出的天主教系菜色包括 sorpotel、vindalho、xacuti、cafreal 與 chamuça 等。",d:"其中 sorpotel 與 vindalho 是豬肉菜；條目未說明豬肉是否由葡萄牙人引入 [W]。"},
  {t:"甜點",s:"條目列出的甜點包括 bebinca、arroz doce、cashew laddus、dodol 與 serradura 等。",d:"這些列表沒有行內引用，僅作為學習清單 [W]。"},
  {t:"需要核實的說法",s:"條目說果阿菜「沒有魚就不完整」，但未附引用；對辣椒的描述也無引用。",d:"這類說法不應寫成事實 [W]。"}
 ],
 gods:[{n:"（本日以飲食與文化為主，無主要神祇）",d:"天主教與印度教的飲食差異，見條目中的分類 [W]。"}],
 figures:[],
 myth:{t:"「Portuguese 的菜」？",b:"許多人以為果阿菜全是葡萄牙來的，但條目顯示，印度教系與天主教系的菜色各有來源，並不完全相同。學習時請分開看 [W][G]。"},
 artifacts:[{n:"Pão 麵包",d:"條目說明的葡萄牙時期傳入品，約 1550 年的記載有出處 [W]。"},{n:"Toddy vinegar",d:"以椰子花汁釀製，發酵四至六個月 [W]。"}],
 philosophy:"一道菜的歷史，常是許多文化的交錯。果阿的飲食讓我們看見，食材與技術如何在殖民與在地之間流動 [G]。",
 architecture:"本日沒有建築主題。餐廳與市場的空間，可以作為觀察飲食文化的延伸 [G]。",
 task:"在度假村的菜單上選一道果阿菜，寫下它的食材，並判斷哪些食材可能來自葡萄牙時期，哪些早已在地存在。",
 guide:[["同一道菜，為什麼不一定有單一的起源？","Why might a dish not have a single origin?"],["條目中標示「需要引用」的說法，我們應如何處理？","How should claims tagged as needing citation be handled?"],["toddy vinegar 的發酵時間，對食品的文化意義有什麼影響？","How might toddy vinegar's fermentation time affect its cultural meaning?"],["印度教系與天主教系的菜色，如何反映社群的差異？","What do the Hindu and Catholic dish categories reveal about community differences?"],["甜點的名單，能告訴我們什麼關於殖民與在地的融合？","What can the list of sweets tell us about colonial and local blending?"]],
 quiz:[["條目說麵包 pão 約於哪一年開始在 Salcete 村教授？","約 1550 年。","[W]"],["toddy vinegar 需發酵多久？","四至六個月。","[W]"],["哪一道是條目列出的豬肉菜？","sorpotel 或 vindalho（任一）。","[W]"]],
 notes:"（背景閱讀）果阿飲食，我最想記住的是：",
 refs:[["Goan cuisine（維基百科）","https://en.wikipedia.org/wiki/Goan_cuisine","[W] 已核對；多處需要引用的標記已註明"]]
},
d22:{
 theme:"返程：從新德里到台北，回望整趟旅程",
 history:"本日為返程日。已購買的長榮 @@TOKEN:t4@@ 於 3/16 新德里 T3 19:55 起飛，3/17 04:20 抵達台灣桃園 T2 [G]。果阿到新德里由你們自行安排 [G]。",
 items:[
  {t:"已購買的返程班機",s:"長榮 @@TOKEN:t4@@：新德里 T3 19:55 起飛，台北桃園 T2 04:20（3/17）抵達，飛行 5 小時 55 分。",d:"訂位代號與電子票號尚待補，請以航空公司官方電子票為準 [G]。"},
  {t:"從果阿度假村出發",s:"果阿到新德里由你們自行安排，App 不追蹤這段交通。",d:"晚上 19:55 的 @@TOKEN:t4@@ 為固定行程 [G]。"},
  {t:"國際班機的時間緩衝",s:"國際班機於 19:55 起飛，機場報到與安檢需提早完成。",d:"實際的報到時間與航廈，請出發前以航空公司資訊核實 [G]。"},
  {t:"旅程的整理",s:"返台後，可以把這趟旅程的 22 天，依地點與主題重新整理。",d:"紀念冊與學習紀錄已可在 App 中整理，其中的未確認項目仍需保留「待確認」標示 [G]。"},
  {t:"回望的問題",s:"旅程中最讓你改變看法的一件事，是哪一件？",d:"這是學習的收尾，不涉及任何評價 [G]。"},{t:"出發前的文件核對",s:"護照、簽證與電子票都應在出發前再次核對。",d:"請依官方要求核實有效期限與入境資料，並準備紙本或手機備份 [G]。"}
 ],
 gods:[{n:"（本日為返程日，無主要神祇）",d:"旅程中的各處神祇與信仰，可在 Day 01–21 的課程中回顧 [G]。"}],
 figures:[],
 myth:{t:"返家的敘述",b:"很多旅人說，最難的不是出發，而是回到原來的生活。學習時可以把這種感受記錄下來，作為旅程的最後一頁 [G]。"},
 artifacts:[{n:"電子登機證（@@TOKEN:t4@@）",d:"App 中已購買的返程班機卡片，標示為固定行程 [G]。"}],
 philosophy:"旅程的意義，常在回家之後才看清楚。這 22 天的學習，我們在不同的地方看見不同的「覺悟」與「信仰」，回到台北後，可以再回頭看它們 [G]。",
 architecture:"本日沒有建築主題。機場與航廈的空間，可作為這趟旅程最後一個觀察點 [G]。",
 task:"在登機前，寫下三件你最想帶回家的學習；抵達台北後，再讀一次，看看你的想法是否改變。",
 guide:[["返程時，哪一件學習最值得保留？","Which of the learnings is most worth keeping on the way home?"],["待確認的項目，在回家後應如何處理？","How should pending items be handled after returning home?"],["22 天的旅程，你會如何分類整理？","How would you organize the 22 days of travel?"],["旅程中改變你看法的一件事，是什麼？","What single experience on this trip changed your view most?"],["如果要再來一次，你最想加入什麼？","If you came again, what would you most want to add?"]],
 quiz:[["@@TOKEN:t4@@ 的起飛時間是？","3/16 19:55（新德里 T3）。","[G]"],["@@TOKEN:t4@@ 的抵達時間是？","3/17 04:20（台北桃園 T2）。","[G]"],["@@TOKEN:t4@@ 從新德里哪一個航廈起飛？","T3。","[G]"]],
 notes:"返程前，我最想帶回家的是：",
 refs:[["行程內的已購買班機資料（本 App）","https://claude.ai/artifact/ToywULjqAevPRoXYCNbQbe","[G] 班次資料依使用者提供的截圖；訂位代號待補"]]
}
};

Object.assign(DAILY_COURSE, DAILY_COURSE_B7);
function dailyCourseHtml(d){
  const c=DAILY_COURSE[d.id];
  if(!c) return '<div class="card"><h3>今日學習課程</h3><p class="muted">本日學習課程尚未撰寫，將於後續批次補上。</p></div>';
  const items=c.items.map((x,i)=>'<details><summary>'+(i+1)+'．'+esc(x.t)+'｜'+esc(x.s)+'</summary><p>'+esc(x.d)+'</p></details>').join('');
  const li=arr=>arr.map(g=>'<li><b>'+esc(g.n)+'</b>：'+esc(g.d)+'</li>').join('');
  const guide=c.guide.map(q=>'<li>'+esc(q[0])+'<br><span class="muted">'+esc(q[1])+'</span></li>').join('');
  const quiz=c.quiz.map((q,i)=>'<details><summary>測驗 '+(i+1)+'：'+esc(q[0])+'</summary><p>'+esc(q[1])+'</p><p class="muted">'+esc(q[2])+'</p></details>').join('');
  const refs=c.refs.map(r=>'<li><a href="'+esc(r[1])+'" target="_blank" rel="noopener noreferrer">'+esc(r[0])+'</a>　<span class="muted">'+esc(r[2])+'</span></li>').join('');
  const note=(STATE.dailyNotes&&STATE.dailyNotes[d.id])||'';
  return '<div class="card dc"><h3>今日學習課程</h3>'
   +'<p class="muted">建議：早上預習（主題與前 5 項）、白天現場觀察、晚上看測驗並寫筆記。</p>'
   +'<p><b>主題：</b>'+esc(c.theme)+'</p>'
   +'<h4>今日歷史背景</h4><p>'+esc(c.history)+'</p>'
   +'<h4>今日 10 項重要知識</h4>'+items
   +'<h4>今日重要神祇</h4><ul>'+li(c.gods)+'</ul>'
   +'<h4>今日重要人物</h4><ul>'+li(c.figures)+'</ul>'
   +'<h4>今日神話故事</h4><p><b>'+esc(c.myth.t)+'</b></p><p>'+esc(c.myth.b)+'</p>'
   +'<h4>今日代表文物</h4><ul>'+li(c.artifacts)+'</ul>'
   +'<h4>今日宗教哲學</h4><p>'+esc(c.philosophy)+'</p>'
   +'<h4>今日建築藝術</h4><p>'+esc(c.architecture)+'</p>'
   +'<h4>今日現場觀察任務</h4><p>'+esc(c.task)+'</p>'
   +'<h4>今日中英文導遊提問</h4><ul>'+guide+'</ul>'
   +'<h4>今日知識測驗</h4>'+quiz
   +'<h4>今日學習筆記</h4><label for="dcNote">'+esc(c.notes)+'</label><textarea id="dcNote" data-dcnote="'+d.id+'" placeholder="寫下今天的心得">'+esc(note)+'</textarea>'
   +'<h4>今日參考資料</h4><ul>'+refs+'</ul><p class="muted">[U] UNESCO 官網；[W] 維基百科條目；[G] 一般常識，待核實。</p></div>';
}
/* V7.2 機票更新：三段已購買航班（固定行程，不受延誤調整影響）與 3/7、3/16 行程更正。
   資料來源：使用者提供的航班截圖與 2027 機票資料（時間為各機場當地時間）。訂位代號與電子票號尚未提供，全部標示「待補」。 */
const FLIGHTS_V72 = [
 {no:"@@TOKEN:t3@@",airline:"長榮航空 EVA Air",dateLabel:"2027/2/23 星期二 · DAY 01",
  dep:{code:"TPE",city:"台灣桃園國際機場",time:"11:00",term:"T2"},
  arr:{code:"DEL",city:"新德里英迪拉甘地國際機場",time:"15:35",term:"T3"},
  dur:"飛行 7 小時 05 分",cabin:"經濟艙 Basic（V）"},
 {no:"@@TOKEN:t1@@",airline:"印度航空 Air India",dateLabel:"2027/3/7 星期日 · DAY 13",
  dep:{code:"GAY",city:"伽耶機場（菩提伽耶）",time:"11:30",term:"—"},
  arr:{code:"DEL",city:"新德里",time:"13:20",term:"T3"},
  dur:"飛行 1 小時 50 分",cabin:"經濟艙 S（A320）"},
 {no:"@@TOKEN:t4@@",airline:"長榮航空 EVA Air",dateLabel:"2027/3/16 星期二 → 3/17 星期三 · DAY 22",
  dep:{code:"DEL",city:"新德里英迪拉甘地國際機場",time:"19:55",term:"T3"},
  arr:{code:"TPE",city:"台灣桃園國際機場",time:"04:20（+1 天）",term:"T2"},
  dur:"飛行 5 小時 55 分",cabin:"經濟艙 Basic（V）"}
];
const FLIGHT_ART_PLANE='<svg viewBox="0 0 80 28" width="80" height="28" aria-hidden="true"><path d="M2 16 Q22 18 46 16" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 3" fill="none" opacity=".6"/><path d="M34 14 L56 11 L66 2 L70 2 L62 11 L76 12 L78 14 L62 17 L70 26 L66 26 L56 17 L34 16 Z" fill="currentColor"/></svg>';
const FLIGHT_ART_TERMINAL='<svg viewBox="0 0 48 40" width="36" height="30" aria-hidden="true"><path d="M4 36 V18 L24 6 L44 18 V36 Z" fill="none" stroke="currentColor" stroke-width="2"/><rect x="18" y="24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"/><line x1="2" y1="36" x2="46" y2="36" stroke="currentColor" stroke-width="2"/></svg>';
const FLIGHT_ART_SUITCASE='<svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true"><rect x="8" y="12" width="24" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 12 V8 H24 V12" fill="none" stroke="currentColor" stroke-width="2"/><line x1="8" y1="20" x2="32" y2="20" stroke="currentColor" stroke-width="1.5"/></svg>';
function flightTicketHtml(f){
  const end=s=>'<div class="tk-end"><div class="tk-code">'+esc(s.code)+'</div><div class="tk-city">'+esc(s.city)+'</div><div class="tk-time">'+esc(s.time)+'</div><div class="tk-term">'+(s.term==="—"?"航廈待確認":"航廈 "+esc(s.term))+'</div></div>';
  return '<article class="eticket" aria-label="'+esc(f.no)+' 電子登機證式卡片">'
   +'<header class="tk-head"><div><small>'+esc(f.airline)+'</small><strong>'+esc(f.no)+'</strong></div><span class="tk-status">已購買・固定行程</span></header>'
   +'<div class="tk-date">'+esc(f.dateLabel)+'</div>'
   +'<div class="tk-body">'+end(f.dep)+'<div class="tk-mid" aria-hidden="true">'+FLIGHT_ART_PLANE+'<div class="tk-dur">'+esc(f.dur)+'</div><div class="tk-cabin">'+esc(f.cabin)+'｜直飛</div></div>'+end(f.arr)+'</div>'
   +'<footer class="tk-foot"><span>'+FLIGHT_ART_SUITCASE+' 行李額度：待確認</span><span>訂位代號：待補</span><span>電子票號：待補</span><span>'+FLIGHT_ART_TERMINAL+' 時間為當地時間</span></footer></article>';
}
function flightCardsHtml(){
  return '<section class="flight-wrap"><h3>已購買航班（固定行程）</h3>'
   +'<p class="muted">三段航班已購買，不會被「延誤調整」功能自動修改。訂位代號與電子票號尚未填入，待補後請記錄在下方行前任務中。</p>'
   +FLIGHTS_V72.map(flightTicketHtml).join('')
   +'<div class="card tk-note"><p class="muted" style="margin:0 0 6px">3/8 新德里 → 果阿、3/16 果阿 → 新德里由你們自行安排，App 不追蹤這兩段交通。</p><strong>待確認，請勿當作已購買</strong><ul><li>3/7–3/8 德里過渡住宿（1 晚）；3/8–3/16 住在果阿度假村（8 晚，訂位資料請自行填寫）</li><li>印度航空 @@TOKEN:t1@@ 的機票金額</li></ul></div>'
   +'<div class="card tk-return"><h3>返抵台灣</h3><p>@@TOKEN:t4@@ 預定 3/17 04:20 抵達台灣桃園 T2，抵達後旅程於此結束。之後可在「旅行紀念冊」整理回顧。</p></div>'
   +'</section>';
}
function arrivedTaiwan(){ return new Date() >= new Date("2027-03-17T04:20:00+08:00"); }
function tripSummaryLine(){ return '<p class="sub">印度旅程 22 天・21 晚住宿・3/16 離開印度・3/17 凌晨預定返抵台灣</p>'; }
function flightStripHtml(phase){
  if(phase==="after") return arrivedTaiwan()?'<div class="flight-strip">已返抵台灣：@@TOKEN:t4@@ 於 3/17 04:20 抵達桃園 T2</div>':'<div class="flight-strip">3/16 離開印度，預定 3/17 04:20 抵達台灣桃園 T2（尚未抵達）</div>';
  return '<div class="flight-strip">去程 @@TOKEN:t3@@ 2/23 11:00 TPE T2 → 15:35 DEL T3　｜　返程 @@TOKEN:t4@@ 3/16 19:55 DEL T3 → 3/17 04:20 TPE T2　（皆已購買）</div>';
}
function flightLegsHtml(){
  return '<div class="card"><h3>航班路線（已購買）</h3><ul class="bv-mini">'
   +'<li>2/23 台北桃園 TPE → 新德里 DEL，@@TOKEN:t3@@（已購買，固定）</li>'
   +'<li>3/7 菩提伽耶 GAY → 新德里 DEL，@@TOKEN:t1@@（已購買，固定）</li>'
   +'<li>3/16 新德里 DEL → 台北桃園 TPE，@@TOKEN:t4@@（已購買，固定）</li>'
   +'<li>3/16 果阿 → 新德里：自行安排</li></ul><p class="muted">示意圖僅表示大致方向，不代表實際航線。</p></div>';
}
function flightExpenseSeed(){
  return {id:"seed-flight-eva-2027",date:"2027-02-23",city:"台灣 → 新德里",name:"長榮航空來回機票（@@TOKEN:t3@@／@@TOKEN:t4@@）",cat:"國際機票",cur:"TWD",amount:@@TOKEN:t5@@,twd:@@TOKEN:t5@@,payer:"待確認",method:"待確認",shared:false,paid:true,
    note:"截圖顯示總價 NT$@@TOKEN:t2@@。尚未確認是單人或雙人總價，未乘以二、未重複計入，待核對。印度航空 @@TOKEN:t1@@ 金額待補。"};
}
function flightTasksV72(){
  const T01=P('T01','機票與火車','2/23 台灣至新德里國際航班（@@TOKEN:t3@@，已購買）','both','高','2026-12-31','','2027-02-23',
    {status:'已購買',note:'已購買，固定行程。訂位代號與電子票號待補；請以航空公司官方電子票為準，不以截圖代替。',pp:{jun:false,zi:false},
     info:{flightNo:'@@TOKEN:t3@@',dep:'11:00',arr:'15:35',depAp:'TPE 台灣桃園國際機場 T2',arrAp:'DEL 英迪拉甘地國際機場 T3',terminal:'出發 T2／抵達 T3',code:'',seat:'',baggage:''}});
  const T03=P('T03','機票與火車','3/7 伽耶至新德里國內航班（@@TOKEN:t1@@，已購買）','both','高','','','2027-03-07',
    {status:'已購買',web:'https://www.airindia.com/',note:'已購買，固定行程。訂位代號與電子票號待補；機票金額待補。',pp:{jun:false,zi:false},
     info:{flightNo:'@@TOKEN:t1@@',dep:'11:30',arr:'13:20',depAp:'GAY 伽耶機場',arrAp:'DEL 新德里 T3',terminal:'抵達 T3',code:'',seat:'',baggage:''}});
  const T05=P('T05','機票與火車','3/16 果阿至新德里（自行安排）','both','低','','','2027-03-16',
    {status:'不適用',note:'由你們自行安排，App 不追蹤這段交通。3/16 晚上 19:55 的 @@TOKEN:t4@@ 為固定行程。'});
  const T06=P('T06','機票與火車','3/16 新德里至台北 @@TOKEN:t4@@（已購買）','both','高','2027-03-16','','2027-03-16',
    {status:'已購買',note:'已購買，固定行程。3/16 DEL 19:55 起飛，3/17 04:20 抵達 TPE T2。訂位代號與電子票號待補。',pp:{jun:false,zi:false},
     info:{flightNo:'@@TOKEN:t4@@',dep:'19:55',arr:'04:20（3/17）',depAp:'DEL 新德里 T3',arrAp:'TPE 台灣桃園 T2',terminal:'出發 T3／抵達 T2',code:'',seat:'',baggage:''}});
  return {T01,T03,T05,T06};
}
function flightMigrateV72(){
  if(STATE.flightV72) return;
  STATE.flightV72=true;
  if(!Array.isArray(STATE.expenses)) STATE.expenses=[];
  if(!STATE.expenses.some(x=>x.id==="seed-flight-eva-2027")) STATE.expenses.push(flightExpenseSeed());
  if(STATE.transportStatus){ ["0","10"].forEach(k=>{ const v=STATE.transportStatus[k]; if(typeof v==="string" && /參考|待確認/.test(v)) delete STATE.transportStatus[k]; }); }
  if(STATE.prepSeeded && Array.isArray(STATE.prepTasks)){
    const N=flightTasksV72();
    Object.keys(N).forEach(key=>{
      const nt=N[key]; const i=STATE.prepTasks.findIndex(t=>t.id===nt.id);
      if(i<0){ STATE.prepTasks.push(nt); return; }
      const old=STATE.prepTasks[i];
      STATE.prepTasks[i]=Object.assign({},old,{title:nt.title,status:nt.status,note:nt.note,pp:old.pp||nt.pp,
        web:old.web||nt.web,info:Object.assign({},nt.info,old.info||{})});
    });
  }
  saveState();
}

/* ---- V7.2 行程更正：已購買航班（d01、d13）與果阿離開日（d22）；原始版與優化版同步 ---- */
const D13_V72=[
 ["07:00–08:00","早餐及整理行李",""],
 ["08:00–08:30","飯店退房",""],
 ["08:30–09:30","前往伽耶機場（Gaya Airport）；實際接送時間待確認","!"],
 ["09:30–11:30","機場報到、托運及安檢",""],
 ["11:30–13:20","已購買｜印度航空 @@TOKEN:t1@@ 伽耶 GAY → 新德里 DEL（T3 抵達，飛行 1 小時 50 分，A320 經濟艙 S）｜固定行程",""],
 ["13:20 以後","領取行李、前往飯店、休息及自由活動（非航班時間為建議安排，可依交通調整）",""]
];
const D22_V72=[
 ["上午","從果阿度假村出發前往新德里（自行安排）",""],
 ["19:55","已購買｜長榮 @@TOKEN:t4@@ 新德里 T3 → 台北桃園 T2（固定行程）",""],
 ["04:20（3/17）","抵達台灣桃園 T2，旅程結束（3/17 返抵台灣）",""]
];
(function applyV72Corrections(){
  const fixD01=sl=>sl.map(x=>{
    if(String(x[1]).indexOf("@@TOKEN:t3@@")>-1) return ["11:00–15:35","已購買｜長榮航空 @@TOKEN:t3@@ 直飛（T2 出發，T3 抵達，飛行 7 小時 05 分）｜固定行程",""];
    if(String(x[1]).indexOf("桃園國際機場")===0) return ["08:00–10:30","桃園國際機場 T2，報到、托運行李",""];
    return x;
  });
  const o1=DATA.itineraryOriginal.find(x=>x.id==="d01"); if(o1) o1.slots=fixD01(o1.slots);
  if(ITIN_OPT.d01) ITIN_OPT.d01.slots=fixD01(ITIN_OPT.d01.slots);
  const o13=DATA.itineraryOriginal.find(x=>x.id==="d13");
  if(o13){ o13.slots=JSON.parse(JSON.stringify(D13_V72)); o13.notes=["不安排額外必去景點","@@TOKEN:t1@@ 已購買（GAY 11:30 → DEL 13:20），機場接送請依此時間安排"]; }
  if(ITIN_OPT.d13){ ITIN_OPT.d13.slots=JSON.parse(JSON.stringify(D13_V72)); ITIN_OPT.d13.notes=["不安排額外必去景點","@@TOKEN:t1@@ 已購買（GAY 11:30 → DEL 13:20），機場接送請依此時間安排"]; ITIN_OPT.d13.changes=["依已購買的 @@TOKEN:t1@@（11:30–13:20）更正 3/7 時間，原規劃時間作廢；機場接送與報到時間相應調整"]; }
  const o22=DATA.itineraryOriginal.find(x=>x.id==="d22");
  if(o22){ o22.slots=JSON.parse(JSON.stringify(D22_V72)); o22.notes=["3/16 晚上 19:55 國際班機已確定；果阿到新德里由你們自行安排，App 不追蹤這段交通"]; }
})();

function flightMemorialHtml(){
  return '<div class="card"><h3>航班紀錄（已購買）</h3><ul>'
   +FLIGHTS_V72.map(f=>'<li>'+esc(f.dateLabel)+'　'+esc(f.airline)+' '+esc(f.no)+'　'+esc(f.dep.code)+' '+esc(f.dep.time)+' → '+esc(f.arr.code)+' '+esc(f.arr.time)+'</li>').join('')
   +'</ul><p class="muted">3/17 返抵台灣。</p></div>';
}
/* ---- V7.3 固定活動 ID：日期 + 活動名稱核心（不含時間、括號說明），原始版與優化版共用 ---- */
function slotCore(text){
  let t=String(text||"").replace(/^已購買｜/,"");
  t=t.split(/[（(，、｜,]/)[0];
  return t.replace(/\s+/g,"").toLowerCase();
}
function slotHash(str){ let h=5381; for(let i=0;i<str.length;i++){ h=((h<<5)+h+str.charCodeAt(i))>>>0; } return h.toString(36); }
function assignSlotIds(d){
  const seen={};
  d.slotIds=d.slots.map(sl=>{ const base="a:"+d.id+":"+slotHash(slotCore(sl[1])); seen[base]=(seen[base]||0)+1; return seen[base]>1?base+"#"+seen[base]:base; });
  return d.slotIds;
}
function slotKey(d,i){ if(!d.slotIds||d.slotIds.length!==d.slots.length) assignSlotIds(d); return d.slotIds[i]; }
function shiftKey(sh,d,i){ return (sh&&sh.keyed==="uid")?slotKey(d,i):i; }
function slotIdMigrateV73(force){
  if(STATE.slotIdV73 && !force) return;
  const log=[];
  const convN=["done","fav"].reduce((n,st)=>n+Object.keys(STATE[st]||{}).filter(k=>/^d\d\d-\d+$/.test(k)).length,0);
  const byDay={}; DATA.itinerary.forEach(d=>{ assignSlotIds(d); byDay[d.id]=d; });
  ["done","fav"].forEach(store=>{
    const src=STATE[store]||{}; const out={};
    Object.keys(src).forEach(k=>{
      const m=/^(d\d\d)-(\d+)$/.exec(k);
      if(!m){ out[k]=src[k]; return; }
      const d=byDay[m[1]], i=+m[2];
      if(!d||i>=d.slots.length){ log.push({store,old:k,result:"找不到對應活動，保留舊鍵"}); out[k]=src[k]; return; }
      const nk=d.slotIds[i];
      if(nk in out && out[nk]!==src[k]){ out[nk]=!!(out[nk]||src[k]); log.push({store,old:k,new:nk,result:"衝突，以「是」為準"}); }
      else out[nk]=src[k];
    });
    STATE[store]=out;
  });
  Object.keys(STATE.shifts||{}).forEach(dayId=>{
    const sh=STATE.shifts[dayId], d=byDay[dayId];
    if(!sh||sh.keyed==="uid"||!d) return;
    const conv=o=>{ const r={}; Object.keys(o||{}).forEach(i=>{ if(+i<d.slots.length) r[d.slotIds[+i]]=o[i]; }); return r; };
    sh.changes=conv(sh.changes); sh.locks=conv(sh.locks); sh.keyed="uid";
    log.push({store:"shifts",day:dayId,result:"已改為活動 ID"});
  });
  if(convN) log.push({store:"done/fav",result:"已把 "+convN+" 筆舊版勾選或收藏改為固定活動 ID"});
  STATE.migrationLog=(STATE.migrationLog||[]).concat(log.map(x=>Object.assign({at:new Date().toISOString(),v:"7.3-slotid"},x))).slice(-300);
  STATE.slotIdV73=true;
  saveState();
}
/* ---- V7.3 共同關聯 ID：day:dXX 串起景點、學習館、神祇、住宿、預訂、行前任務、交通、地圖、流日文章與每日課程 ---- */
function mdLabel(date){ const [,m,dd]=date.split("-"); return (+m)+"/"+(+dd); }
function dayLinks(d){
  const md=mdLabel(d.date);
  const fIdx=(typeof FLOW_DAYS!=="undefined")?FLOW_DAYS.findIndex(f=>f.date===d.date):-1;
  return {
    id:"day:"+d.id, dayId:d.id, date:d.date,
    hotel:d.hotel?DATA.hotels.find(h=>h.id===d.hotel)||null:null,
    places:(d.places||[]).map(id=>({id:"place:"+id, key:id, name:((DATA.attractions||{})[id]||{}).zh||id})),
    halls:(d.halls||[]).map(id=>DATA.halls.find(h=>h.id===id)).filter(Boolean).map(h=>({id:"hall:"+h.id,key:h.id,name:"第 "+h.no+" 館・"+h.zh})),
    gods:(d.gods||[]).map(g=>({id:"god:"+g,name:g})),
    bookings:(STATE.bookings||[]).filter(b=>b.date===d.date).map(b=>({id:"booking:"+b.id,name:b.title||b.cat,status:b.status||""})),
    prep:(STATE.prepTasks||[]).filter(t=>t.trip===d.date).map(t=>({id:"prep:"+t.id,name:t.title,status:t.status})),
    transports:(DATA.transports||[]).filter(t=>String(t.date).split("–")[0]===md).map(t=>({name:t.route+"｜"+t.type,code:t.code})),
    flowIdx:fIdx, hasEssay:!!(typeof V62_ESSAYS!=="undefined"&&V62_ESSAYS[d.date]),
    hasCourse:!!(typeof DAILY_COURSE!=="undefined"&&DAILY_COURSE[d.id])
  };
}
function dayLinksHtml(d){
  const L=dayLinks(d);
  const li=(arr,fn)=>arr.length?'<ul class="bv-mini">'+arr.map(fn).join("")+'</ul>':'<p class="muted">無</p>';
  const pend=x=>/待確認|尚未/.test(x||"")?' <span class="tag">待確認</span>':'';
  return '<details class="card"><summary><strong>本日關聯</strong>　<span class="muted">'+esc(L.id)+'</span></summary>'
   +'<p class="muted">同一天的景點、學習館、神祇、住宿、預訂、行前任務、交通與流日文章，以共同 ID 串連。</p>'
   +'<h4>住宿</h4>'+(L.hotel?'<p>'+esc(L.hotel.zh)+(L.hotel.pending?' <span class="tag">待確認</span>':'')+'</p>':'<p class="muted">本日無住宿（或為退房日）</p>')
   +'<h4>交通</h4>'+li(L.transports,t=>'<li>'+esc(t.name)+'：'+esc(t.code)+pend(t.code)+'</li>')
   +'<h4>預訂</h4>'+li(L.bookings,b=>'<li>'+esc(b.name)+(b.status?'（'+esc(b.status)+'）':'')+'</li>')
   +'<h4>行前任務</h4>'+li(L.prep,t=>'<li>'+esc(t.name)+'（'+esc(t.status)+'）</li>')
   +'<h4>景點</h4>'+li(L.places,x=>'<li>'+esc(x.name)+'</li>')
   +'<h4>學習館與神祇</h4><div class="row">'+(L.halls.map(h=>'<button data-hall="'+h.key+'">'+esc(h.name)+'</button>').join(" ")||'<span class="muted">無指定學習館</span>')+'</div>'
   +'<p>'+(L.gods.map(g=>'<span class="tag">'+esc(g.name)+'</span>').join("")||'<span class="muted">無特定神祇</span>')+'</p>'
   +'<div class="row" style="margin-top:8px">'+(L.flowIdx>=0?'<button data-p0-flow="'+L.flowIdx+'">本日流日能量'+(L.hasEssay?'與文章':'')+'</button>':'')
   +'<button data-go="sub" data-sub="booking">預訂中心</button><button data-go="sub" data-sub="prep">行前準備</button></div>'
   +'</details>';
}
function applyItineraryVersion(){
  const v=(STATE&&STATE.itinVersion)==="original"?"original":"optimized";
  const base=JSON.parse(JSON.stringify(DATA.itineraryOriginal));
  if(v==="optimized"){
    base.forEach(d=>{ const o=ITIN_OPT[d.id]; if(o){ d.slots=JSON.parse(JSON.stringify(o.slots)); d.notes=o.notes.slice(); d.optimized=true; d.changes=o.changes.slice(); } });
  }
  DATA.itinerary.length=0; base.forEach(x=>DATA.itinerary.push(x));
  DATA.itinerary.forEach(assignSlotIds);
  return v;
}
function setItinVersion(v){ STATE.itinVersion=(v==="original")?"original":"optimized"; saveState(); applyItineraryVersion(); }
let STATE = {
  done: {},        // 行程時段完成狀態 {"d01-0": true}
  dayDone: {},     // 每日打卡
  fav: {},         // 收藏 {id: true}
  notes: {},       // 每日筆記 {d01: "..."}
  expenses: [],    // 記帳 [{id,date,city,name,cat,cur,amount,twd,payer,method,shared,note,paid}]
  rates: {INR:0.38, USD:31},   // 手動匯率（TWD per unit），會顯示設定日期
  ratesDate: "",
  hotelStatus: {}, // {h1: {paid:false, freeCancel:"", booking:"", confirmed:false}}
  ticketStatus: {},// {ticket index: status}
  transportStatus: {},
  tourStatus: {},
  packed: {},      // 行李勾選 {"重要文件|護照": true}
  customPack: [],  // 自訂項目
  custom: {}, dayPlaces: {}, journal: {}, journalDay: "d01", memorialAstro: false, memorialSpend: false, memFinal: "",
  learnDone: {},   // 章節已讀
  learnNotes: {},  // 章節筆記
  dailyNotes: {}, // 每日學習課程的個人筆記 {d01: "..."}
  buddhaStudy: {}, // 佛陀專題個人與共同學習紀錄
  buddhaStudyV70: null, // V7.0 舊版佛陀學習紀錄備份（遷移用）
  slotIdV73: false, migrationLog: [], importConflicts: [], knowledge: {},
  itinVersion: "optimized", // 行程版本：optimized（建議優化版）或 original（原始版，可還原）
  attractionStatus: {}, // {id: "done"|"skip"|"later"|"again"|""}
  marketsDone: {}, // 市集打卡 {m1:true}
  marketNotes: {},
  travelers: 2,
  theme: "light",
  big: false,
  albumNotes: [],  // 旅行日誌 [{date,city,text,mood,thanks}]
  customPlaces: [],
  bookings: [], shifts: {}, tripStatus: {}, priority: {},
  siteNotes: {}, visitAsk: {}, // V8.3 景點現場參觀模式：學習筆記、問過導遊的問題
  highlights: [], readProg: {}, // V8.3 學習專區：畫重點（含複習排程）、閱讀進度
  prepTasks: [], prepContacts: [], prepFinal: {}, prepSeeded: false,
  flowJournal: {jun:{}, zi:{}, shared:{}},
  practiceDone: {},
  dailyNotesV73: {jun:{}, zi:{}, shared:{}},
  goaResortV73: false,
  v74Notes: {jun:{}, zi:{}, shared:{}},
  lodgingV80: false, keyTimes: {}, deviceName: "", lastBackupAt: "",
  homeModeV80: "auto", weatherNotes: {}, rateLog: [], lastBackupKind: "",
  phraseFav: {}, phraseMine: [], phRate: 0.85, emInfo: {}, medCard: {jun:{}, zi:{}}, wxData: {}, prepSeedV81: false, readV81: {recent:[], pos:{}, fav:{}}, bookV81: {}, flowReadV81: "brief", whoV81: "", recentPagesV81: []
};

function loadState(){
  /* V8.0 P0：讀取失敗時先保存原始內容，絕不讓之後的儲存覆蓋它 */
  try{ v80Load.prevMeta=JSON.parse(localStorage.getItem(V80_META_KEY)||"null"); }catch(e){ v80Load.prevMeta=null; }
  let raw=null;
  try{ raw=localStorage.getItem(STORE_KEY); }
  catch(e){ v80Load.ok=false; v80Load.err="storage"; showError("這個開啟方式不允許讀取本機儲存空間（可能是私密瀏覽或權限限制）。新輸入的資料可能無法保存，請盡快下載備份。"); return false; }
  if(raw===null||raw===""){ v80Load.fresh=true; return true; }
  v80Load.len=raw.length;
  try{
    const o=JSON.parse(raw);
    if(!o||typeof o!=="object"||Array.isArray(o)) throw new Error("not an object");
    STATE=Object.assign(STATE,o); return true;
  }catch(e){
    v80RescueRaw=raw; v80Load.ok=false; v80Load.err="parse";
    const k=STORE_KEY+"-rescue-"+new Date().toISOString().replace(/[:.]/g,"-");
    try{ localStorage.setItem(k,raw); if(localStorage.getItem(k)===raw) v80Load.rescueKey=k; }catch(e2){}
    if(!v80Load.rescueKey) v80Load.blocked=true;
    showError(v80Load.rescueKey?"已儲存的資料無法讀取（可能損毀）。原始內容已另存為救援副本，不會被覆蓋；請到「資料安全中心」下載救援檔。":"已儲存的資料無法讀取，也無法建立救援副本。為保護原始資料，這次開啟期間暫停儲存；請到「資料安全中心」下載救援檔。");
    return false;
  }
}
function saveState(msg){
  /* V8.0 P0：寫入後讀回確認；失敗時絕不顯示「已儲存」 */
  if(v80Load.blocked){ try{ v80SaveMark(false,"blocked"); }catch(e){} return false; }
  let json;
  try{
    json=JSON.stringify(STATE);
    localStorage.setItem(STORE_KEY, json);
    if(localStorage.getItem(STORE_KEY)!==json) throw new Error("寫入後讀回的內容不同");
  }catch(e){
    try{ v80SaveMark(false,(e&&e.name)||"error"); }catch(e2){ showError("儲存失敗：剛才的變更沒有寫入這台裝置。請先下載備份。"); }
    return false;
  }
  try{ v80SaveMark(true,"",json); }catch(e){}
  if(msg) toast(msg || "已自動儲存");
  return true;
}

/* 小工具 */
function $(sel, root){ return (root||document).querySelector(sel); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
let toastTimer=null;
function toast(msg){
  const t=$("#toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),1800);
}
function showError(msg){
  const box=$("#errorBox"); if(!box) return;
  const d=document.createElement("div"); d.className="error-box"; d.setAttribute("role","alert");
  d.innerHTML = esc(msg) + ' <button class="ghost" style="min-height:32px" onclick="this.parentNode.remove()">關閉</button>';
  box.appendChild(d);
}
/* 安全執行：單一功能錯誤不會讓整個網站失效 */
function safe(fn, label){
  try{ return fn(); }
  catch(e){ console.error(label, e); showError((label||"功能")+" 發生錯誤，其他功能仍可使用。"); return ""; }
}
function fmtDate(iso){
  const d=new Date(iso+"T00:00:00");
  const w=["日","一","二","三","四","五","六"][d.getDay()];
  return (d.getMonth()+1)+"/"+d.getDate()+"（"+w+"）";
}
function dayIndexFor(dateStr){ return DATA.itinerary.findIndex(x=>x.date===dateStr); }
function todayIndia(){
  // 印度當地日期（Asia/Kolkata）
  const s=new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Kolkata"});
  return s; // YYYY-MM-DD
}
function gmapsUrl(q){ return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(q); }
function navUrl(q){ return "https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(q); }
