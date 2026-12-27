/* ===== V7.4 第一批｜十二大智慧學院、知識關聯資料庫（固定 ID）與學習首頁 ===== */
const ACADEMIES=[
 {id:"ac01",zh:"印度宗教起源與沿革",en:"Origins & History",il:"origin",intro:"從印度河文明、吠陀與奧義書，到沙門運動、帝國與近代改革：以並行的河道，而不是單一路線，認識印度宗教的發展。",
  items:["tl:timeline","tl:st01","tl:st02","tl:st04","tl:st05","tl:st09","tl:st10","hall:h01","hall:h02","hall:h12","hall:h13"],kn:["indus","veda","upanishad","caste","ashoka","gupta"],next:"第三、四批：其餘 19 個階段逐一深化"},
 {id:"ac02",zh:"印度神祇與宇宙創世",en:"Deities & Cosmogony",il:"navagraha",intro:"〈無有歌〉的提問、梵天的創造、毗濕奴的維持與濕婆的消融：認識印度宇宙觀與主要神祇。",
  items:["hall:h03","soul:s01","cross:x02","tl:st12"],kn:["nasadiya","brahman","brahma","vishnu","shiva","time","rta"],next:"第二、三批：神祇圖鑑（60 位）與創世神話"},
 {id:"ac03",zh:"濕婆宇宙智慧",en:"Śiva",il:"nataraja",intro:"從吠陀的樓陀羅到舞王、林伽與克什米爾濕婆派：濕婆傳統彼此不同，卻都談轉化。",
  items:["soul:s04","scr:shivasutra","scr:pratyabhijna","cross:x04","site:t02","site:t04","hall:h15","hall:h08","tl:st14"],kn:["shiva","linga","nataraja","kashmir","shivaratri","ardhanari"],next:"第二批：濕婆宇宙智慧專題"},
 {id:"ac04",zh:"女神與神聖女性力量",en:"The Goddess & Śakti",il:"kali",intro:"薩蒂、帕爾瓦蒂、迦梨、杜爾迦與十大智慧女神：夏克提傳統，以及本次行程中的四座女神廟。",
  items:["soul:s05","scr:devimahatmya","cross:x05","hall:h04","site:t01","site:t03","site:t07","tl:st16"],kn:["shakti","kali","durga","sati","parvati","mahavidya","lakshmi","saraswati","vac"],next:"第二批：女神與夏克提專題、夏克提聖地地圖"},
 {id:"ac05",zh:"毗濕奴與克里希納",en:"Viṣṇu & Kṛṣṇa",il:"ocean",intro:"維持宇宙秩序的毗濕奴、他的化身羅摩與奎師那，以及《薄伽梵歌》與奉愛的道路。",
  items:["scr:gita","cross:x10","cross:x11","site:t08","tl:st08","tl:st15","tl:st18"],kn:["vishnu","krishna","rama","hanuman","bhakti","mahabharata","lila"],next:"第三批：毗濕奴十化身、克里希納與史詩"},
 {id:"ac06",zh:"佛陀與佛教文明",en:"The Buddha & Buddhism",il:"buddha",intro:"佛陀 13 課、佛教哲學與經典，從鹿野苑到菩提伽耶；以及佛教在印度的興衰與傳播。",
  items:["hall:h05","hall:h06","soul:s03","scr:dhammacakka","scr:anatta","scr:paticca","scr:satipatthana","scr:dhammapada","scr:heart","scr:diamond","scr:mmk","scr:bca","site:t05","site:t06","site:t09","tl:st05","tl:st07"],kn:["buddha","fourtruths","eightfold","anatta","pratitya","sunyata","schools"],next:"第四批：佛教歷史與教派發展"},
 {id:"ac07",zh:"印度經典與生命哲學",en:"Scriptures & Philosophy",il:"elements",intro:"奧義書、《薄伽梵歌》、《瑜伽經》與佛教經典：梵、我、業、輪迴與解脫，在不同學派中的不同答案。",
  items:["scr:all","soul:s06","soul:s02","soul:s12","tl:st04","tl:st11"],kn:["atman","brahman","karma","samsara","moksha","dharma","maya","advaita","samkhya","gunas","fouryogas"],next:"第三批：經典圖書館與哲學百科"},
 {id:"ac08",zh:"密續與神聖幾何",en:"Tantra & Sacred Geometry",il:"shriyantra",intro:"真言、揚特拉、曼陀羅與細微身體：分開傳統的修行系統與現代的身心靈詮釋。",
  items:["soul:s07","soul:s08","cross:x06","cross:x07","cross:x09","tl:st17"],kn:["tantra","yantra","mandala","om","mantra","kundalini","prana","geometry"],next:"第五批：密續、神聖幾何與宗教符號"},
 {id:"ac09",zh:"神廟與神聖儀式",en:"Temples & Rituals",il:"temple",intro:"神廟為什麼這樣蓋？普迦、瞻仰、燈火儀式與火葬：本次行程的神廟與河壇導覽。",
  items:["hall:h08","hall:h09","site:t01","site:t02","site:t03","site:t04","site:t07","site:t08","tl:st13"],kn:["puja","darshan","aarti","tirtha","cremation","ghats","templearch","vastu","pilgrim_ethics"],next:"第四批：宗教儀式；第六批：景點全面串聯"},
 {id:"ac10",zh:"印度多元宗教",en:"Religious Diversity",il:"mandala",intro:"耆那教、伊斯蘭與蘇菲、錫克教、基督宗教與巴哈伊信仰：在印度共存、交流也衝突的信仰。",
  items:["hall:h07","hall:h10","hall:h17","hall:h18","hall:h19","cross:x11","tl:st06","tl:st19","tl:st20","tl:st21","tl:st22","tl:st23"],kn:["jain","sufi","dargah","islam","sikh","bahai","goachristian","mughal"],next:"第四批：多元宗教"},
 {id:"ac11",zh:"神聖植物與芳香智慧",en:"Sacred Plants & Fragrance",il:"plants",intro:"蓮花、菩提樹、聖羅勒、木橘葉、萬壽菊與香料：植物在宗教與日常中的角色，不宣稱任何療效。",
  items:["soul:s10","hall:h21"],kn:["flower_offer","tulsi","bodhitree","spices","ayurveda"],next:"第五批：神聖植物圖鑑與芳香比較"},
 {id:"ac12",zh:"世界神秘學比較研究",en:"Comparative Mysticism",il:"ouroboros",intro:"埃及、赫密斯主義、煉金術、榮格、老子與卡巴拉：先認識各自的歷史，再比較，並分開證據與現代詮釋。",
  items:["cross:all","alchemy:zone","soul:s09","tl:st25"],kn:["hermes","emerald","egypt","jung","kabbalah","laozi","neoplatonism","theosophy","perennial"],next:"第五批：世界宗教比較專題"}
];
/* ---- 知識關聯資料庫：類型與固定 ID ---- */
const KDB_TYPES={rel:"宗教",trad:"教派",dei:"神祇・佛菩薩・聖者",myth:"神話",scr:"經典",sym:"宗教符號",rit:"宗教儀式",per:"歷史人物",pla:"景點",kp:"知識重點",tl:"歷史階段",ac:"智慧學院"};
const KDB_CUR={
 "rel:hindu":{zh:"印度教",o:"Hinduism / Sanātana Dharma",d:"許多傳統的總稱：吠陀與奧義書的權威、往世書的神祇、神廟與家庭儀式、濕婆派、毗濕奴派與夏克提派等。「印度教」一詞本身在近代才普遍使用，內部差異很大。"},
 "rel:buddhism":{zh:"佛教",o:"Buddhism",d:"源於約西元前五世紀佛陀在恆河平原的教導，以四聖諦、緣起與無我為核心，後來傳遍亞洲；在印度本土於十二世紀後式微，二十世紀復興。"},
 "rel:jain":{zh:"耆那教",o:"Jainism",d:"以大雄為第二十四位祖師，以不害為最高戒律的宗教，與佛教約同時興起，延續至今。"},
 "rel:islam":{zh:"伊斯蘭教",o:"Islam",d:"七至八世紀起經由貿易與征服進入南亞，德里蘇丹國與蒙兀兒時期深刻影響了建築、語言與音樂。"},
 "rel:sikh":{zh:"錫克教",o:"Sikhism",d:"十五世紀末由古魯那納克在旁遮普創立的一神宗教，經典《古魯格蘭特・薩希卜》被尊為永恆的古魯。"},
 "rel:christian":{zh:"基督宗教",o:"Christianity",d:"喀拉拉的聖多馬基督徒傳統古老；1510 年後葡萄牙在果阿推動天主教。"},
 "rel:bahai":{zh:"巴哈伊信仰",o:"Bahá'í Faith",d:"十九世紀在波斯興起的宗教，主張人類一體；新德里的蓮花寺是其靈曦堂。"},
 "trad:shaiva":{zh:"濕婆派",o:"Śaiva traditions",d:"以濕婆為最高神的多個傳統：獸主派、濕婆悉檀多、克什米爾濕婆派、林伽派等，觀點並不相同。",rel:"rel:hindu"},
 "trad:vaishnava":{zh:"毗濕奴派",o:"Vaiṣṇava traditions",d:"以毗濕奴及其化身為最高神，羅摩奴闍、摩陀婆與柴坦尼亞等開創不同學派；德里的阿克薩達姆屬於近代的史瓦米納拉揚傳統。",rel:"rel:hindu"},
 "trad:shakta":{zh:"夏克提派",o:"Śākta traditions",d:"以女神為最高實在，《女神頌》是核心經典；夏克提聖地的數量與傳說，在不同經典與地方傳統中並不一致。",rel:"rel:hindu"},
 "trad:theravada":{zh:"上座部佛教",o:"Theravāda",d:"以巴利三藏為依據，流傳於斯里蘭卡與東南亞；菩提伽耶有泰國、緬甸等國的寺院。",rel:"rel:buddhism"},
 "trad:mahayana":{zh:"大乘佛教",o:"Mahāyāna",d:"重視菩薩道與空性，流傳於中國、日本、韓國與越南；菩提伽耶的日本大佛屬此傳統。",rel:"rel:buddhism"},
 "trad:vajrayana":{zh:"金剛乘（藏傳佛教）",o:"Vajrayāna",d:"融合大乘與密續修行，流傳於西藏、不丹與蒙古；菩提伽耶有多座藏傳寺院，如德噶寺。",rel:"rel:buddhism"},
 "trad:chishti":{zh:"契斯提蘇菲教團",o:"Chishtiyya",d:"十二世紀末傳入南亞的蘇菲教團，重視對神的愛與音樂吟唱；法泰赫普爾西克里的 Salim Chishti 陵屬此傳統。",rel:"rel:islam"},
 "myth:sati-daksha":{zh:"薩蒂與達剎的祭典",o:"Satī & Dakṣa's sacrifice",d:"達剎舉行大祭卻不邀請女婿濕婆，薩蒂受辱而投火；濕婆悲憤，抱著她的身體起舞，毗濕奴以法輪分割，落下之處成為夏克提聖地。聖地的數量與身體部位，各經典與地方傳統說法不一。",src:"《Kālikā 往世書》《女神薄伽梵往世書》等（版本不一）"},
 "myth:durga-mahisha":{zh:"杜爾迦降伏水牛魔",o:"Durgā & Mahiṣāsura",d:"諸神無法戰勝水牛魔，便把各自的光芒與兵器匯聚成女神杜爾迦，她騎獅出戰，終於斬殺水牛魔。",src:"《女神頌》第 2–4 章"},
 "myth:ganga-descent":{zh:"恆河降世",o:"Gaṅgāvataraṇa",d:"為了讓祖先得到解脫，國王跋吉羅陀苦行，請恆河從天界降下；為免大地被沖毀，濕婆以髮髻承接，再讓她緩緩流出。",src:"《羅摩衍那》〈童年篇〉等"},
 "myth:churning":{zh:"攪乳海",o:"Samudra Manthan",d:"天神與阿修羅以曼陀羅山為攪棒、以蛇王婆蘇吉為繩攪動乳海，取得甘露等寶物；濕婆吞下毒藥而喉嚨變藍，羅睺偷飲甘露的故事也源於此。",src:"《摩訶婆羅多》〈初篇〉、《毗濕奴往世書》等"},
 "myth:brahma-request":{zh:"梵天請佛說法",o:"Brahmā's request",d:"佛陀成道後，覺得法太深而猶豫是否要說；梵天娑婆主前來勸請，佛陀於是前往鹿野苑初轉法輪。",src:"《中部》第 26 經；《相應部》6.1"},
 "per:mahavira":{zh:"大雄",o:"Mahāvīra",d:"耆那教第二十四位祖師，與佛陀約同時代，傳統說他在苦行後得到全知（kevala）。"},
 "per:shankara":{zh:"商羯羅",o:"Śaṅkara",d:"約八世紀的哲學家，為奧義書、《梵經》與《薄伽梵歌》作註，是不二論吠檀多的代表人物。"},
 "per:nanak":{zh:"古魯那納克",o:"Guru Nanak（1469–1539）",d:"錫克教的創立者，第一位古魯，強調一神、平等與誠實勞動。"},
 "per:salim-chishti":{zh:"謝赫・薩利姆・契斯提",o:"Shaikh Salim Chishti",d:"十六世紀的契斯提蘇菲聖人，傳說他預言阿克巴得子，阿克巴因此在法泰赫普爾西克里建都；其陵墓至今仍是祈願之地。"},
 "per:faxian":{zh:"法顯",o:"Faxian",d:"東晉僧人，399 年從長安出發西行求法，412 年回國，著《佛國記》，記錄了笈多時代的印度。"},
 "per:ambedkar":{zh:"安貝德卡",o:"B. R. Ambedkar（1891–1956）",d:"印度憲法的主要起草者，出身被視為「不可接觸者」的群體，1956 年帶領數十萬人皈依佛教。"},
 "per:vivekananda":{zh:"辨喜",o:"Swami Vivekananda（1863–1902）",d:"羅摩克里希那的弟子，1893 年在芝加哥世界宗教會議演講，使吠檀多與瑜伽在西方廣為人知。"}
};
/* 知識庫概念 → 資料庫類型 */
const KDB_KNTYPE=(()=>{ const t={};
 "shiva shakti parvati sati kali durga lakshmi saraswati vac ganesha hanuman vishnu krishna rama brahma nataraja ardhanari mahavidya surya ganga buddha bodhisattva".split(" ").forEach(c=>t[c]="dei");
 "veda nasadiya upanishad gita yogasutra devimahatmya mahabharata pali emerald kybalion laozi lawofone".split(" ").forEach(c=>t[c]="scr");
 "linga yantra mandala om dharmachakra bodhitree ouroboros rebis stone flower geometry".split(" ").forEach(c=>t[c]="sym");
 "puja darshan aarti tirtha cremation shivaratri gaya carnival mantra metta mindful breath walking silence gratitude".split(" ").forEach(c=>t[c]="rit");
 "ashoka jung jesuit avalon".split(" ").forEach(c=>t[c]="per");
 return t; })();
const KDB_KN2SCR={gita:"gita",yogasutra:"yogasutra",devimahatmya:"devimahatmya",upanishad:"upanishads"};
const KDB_ATTR2SITE={kalkaji:"t01",kashi:"t02",vishalakshi:"t03",dhamek:"t05",mahabodhi:"t06","mangala-gauri":"t07",vishnupad:"t08","great-buddha":"t09",tergar:"t09","bom-jesus":"t10",sedd:"t10",mangueshi:"t11",shantadurga:"t12"};
const KDB_GOA="bom-jesus sedd st-francis st-augustine museum-christian-art fontainhas our-lady-immaculate panaji-market mandovi mangueshi shantadurga mahalasa tambdi-surla dudhsagar bhagwan-mahavir spice-plantation salim-ali arambol mandrem ashwem anjuna anjuna-market chapora aguada reis-magos mapusa-market palolem patnem agonda colva benaulim cabo-rama margao-market yoga-class meditation-class ayurveda-experience cooking-class goan-music nature-tour sunset-spot".split(" ");
/* 景點與知識的連結（依本次行程整理；Dakshina Kali 神像位於伽耶 Mangala Gauri 神廟群內，連結併入該景點） */
const KDB_PLACE={
 kalkaji:["kn:kali","trad:shakta","rel:hindu","scr:devimahatmya","tl:st16"], lotus:["rel:bahai","kn:bahai","tl:st23"],
 qutub:["rel:islam","kn:sultanate","tl:st19","tl:st10","kn:gupta"], humayun:["rel:islam","kn:mughal","tl:st19"],
 akshardham:["rel:hindu","trad:vaishnava","kn:bhakti","tl:st15"], redfort:["kn:redfort","kn:mughal","tl:st19"], "red-fort":["kn:redfort","kn:mughal"],
 jama:["rel:islam","kn:islam","kn:redfort"], chandni:["kn:redfort","kn:jain","rel:jain","kn:sikh","rel:sikh"], khari:["kn:spices"], "khari-baoli-s":["kn:spices"],
 amber:["kn:rajput","kn:jaipur"], hawa:["kn:jaipur","kn:rajput"], "city-palace":["kn:jaipur","kn:rajput"], jantar:["kn:jantar","kn:jyotisha"],
 abhaneri:["kn:stepwell","rel:hindu","tl:st13"], fatehpur:["kn:fatehpur","kn:sufi","trad:chishti","per:salim-chishti","tl:st20"],
 taj:["kn:taj","kn:mughal","rel:islam"], agrafort:["kn:mughal","kn:agra"], "agra-fort":["kn:mughal","kn:agra"], itimad:["kn:mughal","kn:agra"], mehtab:["kn:taj"], marble:["kn:taj"],
 "ganga-aarti":["kn:aarti","kn:ganga","kn:ghats","myth:ganga-descent","tl:st02"], manikarnika:["kn:cremation","kn:sati","kn:shiva","kn:death","kn:ghats"],
 kashi:["kn:shiva","kn:linga","trad:shaiva","kn:varanasi","tl:st14","myth:churning"], vishalakshi:["kn:sati","trad:shakta","kn:shakti","myth:sati-daksha","tl:st16"],
 silk:["kn:varanasi"], "vishwanath-gali":["kn:varanasi","kn:puja"],
 dhamek:["kn:sarnath","kn:dharmachakra","rel:buddhism","tl:st05","myth:brahma-request"], "sarnath-museum":["kn:ashoka","tl:st09","tl:st10","kn:buddhaart"], chaukhandi:["kn:sarnath","rel:buddhism"], thatheri:["kn:varanasi"],
 mahabodhi:["kn:mahabodhi","kn:bodhitree","kn:bodhgaya","rel:buddhism","tl:st07","tl:st10"], dungeshwari:["kn:asceticism","kn:middleway","rel:buddhism"], sujata:["kn:sujata","kn:middleway"],
 "tibetan-market":["trad:vajrayana"], "mangala-gauri":["kn:sati","trad:shakta","kn:shakti","myth:sati-daksha"], vishnupad:["kn:vishnu","kn:gaya","trad:vaishnava"],
 "great-buddha":["kn:buddha","trad:mahayana"], tergar:["trad:vajrayana"],
 "bom-jesus":["rel:christian","kn:goachristian","kn:jesuit","kn:relics"], sedd:["rel:christian","kn:goachristian"], mangueshi:["kn:goatemple","kn:templemove","trad:shaiva","kn:linga"], shantadurga:["kn:goatemple","kn:durga","trad:shakta"], dudhsagar:["kn:westernghats"], "spice-plantation":["kn:spices"]
};
/* 概念之間的補充連結（雙向） */
const KDB_EDGES=[
 ["kn:kali","scr:devimahatmya"],["scr:devimahatmya","kn:durga"],["kn:durga","kn:shakti"],["kn:shakti","kn:sati"],["kn:sati","myth:sati-daksha"],["myth:sati-daksha","kn:shiva"],
 ["trad:shakta","kn:shakti"],["trad:shakta","kn:kali"],["trad:shakta","kn:durga"],["trad:shakta","kn:sati"],["trad:shakta","kn:mahavidya"],["trad:shakta","scr:devimahatmya"],["kn:durga","myth:durga-mahisha"],
 ["trad:shaiva","kn:shiva"],["trad:shaiva","kn:linga"],["trad:shaiva","kn:nataraja"],["trad:shaiva","kn:kashmir"],["kn:shiva","myth:churning"],["kn:rahuketu","myth:churning"],["kn:ganga","myth:ganga-descent"],["kn:shiva","myth:ganga-descent"],
 ["trad:vaishnava","kn:vishnu"],["trad:vaishnava","kn:krishna"],["trad:vaishnava","kn:rama"],["trad:vaishnava","kn:bhakti"],
 ["rel:buddhism","kn:buddha"],["rel:buddhism","trad:theravada"],["rel:buddhism","trad:mahayana"],["rel:buddhism","trad:vajrayana"],["kn:buddha","myth:brahma-request"],["kn:brahma","myth:brahma-request"],
 ["rel:jain","kn:jain"],["rel:jain","per:mahavira"],["rel:islam","kn:islam"],["rel:islam","trad:chishti"],["trad:chishti","kn:sufi"],["rel:sikh","kn:sikh"],["rel:sikh","per:nanak"],["rel:christian","kn:goachristian"],["rel:bahai","kn:bahai"],
 ["per:shankara","kn:advaita"],["per:faxian","tl:st10"],["per:ambedkar","kn:caste"],["per:ambedkar","tl:st24"],["per:vivekananda","tl:st25"],["per:vivekananda","kn:fouryogas"],["per:salim-chishti","trad:chishti"],["per:mahavira","tl:st06"],
 ["rel:hindu","trad:shaiva"],["rel:hindu","trad:vaishnava"],["rel:hindu","trad:shakta"]
];
const TL_FULL_KN={st01:["indus"],st02:["veda","nasadiya","rta","vac","mantra","caste"],st04:["upanishad","atman","brahman","karma","samsara","moksha","advaita"],st05:["jain","buddha","ahimsa","asceticism","middleway","pali"],st09:["ashoka","sarnath","dharmachakra","buddhaart"],st10:["gupta","buddhaart","nalanda","vishnu","devimahatmya","templearch","yogacara"]};
let KDB=null;
function kdbBuild(){
  if(KDB) return KDB;
  const E={}; const add=(id,o)=>{ E[id]=Object.assign({id,type:id.split(":")[0],links:new Set()},o); };
  Object.keys(KDB_CUR).forEach(id=>add(id,KDB_CUR[id]));
  Object.keys(KN).forEach(c=>{ if(KDB_KN2SCR[c]) return; add("kn:"+c,{zh:KN_ZH[c],o:KN[c].o,d:KN[c].d,kn:c,type:KDB_KNTYPE[c]||"kp"}); });
  SCRIPTURES.forEach(x=>{ const kc=Object.keys(KDB_KN2SCR).find(k=>KDB_KN2SCR[k]===x.id); add("scr:"+x.id,{zh:"《"+x.zh+"》",o:x.en,d:(kc?KN[kc].d+" ":"")+String(x.core||"").slice(0,160),kn:kc||null,scr:x.id}); });
  Object.keys(DATA.attractions).forEach(k=>{ const a=DATA.attractions[k]; add("pla:"+k,{zh:a.zh,o:a.en,d:a.intro||"",city:a.city,place:k}); });
  TL_STAGES.forEach(s=>add("tl:"+s[0],{zh:s[1],o:tlYears(s[3],s[4]),d:s[5],stage:s[0]}));
  ACADEMIES.forEach(a=>add("ac:"+a.id,{zh:a.zh,o:a.en,d:a.intro,ac:a.id}));
  const kid=c=>KDB_KN2SCR[c]?"scr:"+KDB_KN2SCR[c]:"kn:"+c;
  const link=(a,b)=>{ if(E[a]&&E[b]&&a!==b){ E[a].links.add(b); E[b].links.add(a); } };
  Object.keys(KN).forEach(c=>(KN[c].rel||[]).forEach(r=>link(kid(c),kid(r))));
  KDB_EDGES.forEach(([a,b])=>link(a.indexOf("kn:")===0?kid(a.slice(3)):a, b.indexOf("kn:")===0?kid(b.slice(3)):b));
  Object.keys(KDB_PLACE).forEach(p=>KDB_PLACE[p].forEach(x=>link("pla:"+p, x.indexOf("kn:")===0?kid(x.slice(3)):x)));
  Object.keys(TL_SUM).forEach(s=>(TL_SUM[s].kn||[]).forEach(c=>link("tl:"+s,kid(c))));
  Object.keys(TL_FULL_KN).forEach(s=>TL_FULL_KN[s].forEach(c=>link("tl:"+s,kid(c))));
  ACADEMIES.forEach(a=>{ a.kn.forEach(c=>link("ac:"+a.id,kid(c))); a.items.forEach(it=>{ if(it.indexOf("tl:st")===0) link("ac:"+a.id,it); if(it.indexOf("scr:")===0&&E[it]) link("ac:"+a.id,it); }); });
  KDB=E; return E;
}
function tlYears(a,b){ const f=y=>y<0?"前 "+(-y):String(y); return f(a)+"–"+(b>=2030?"今":f(b)); }
/* 景點在本次旅行中的狀態與日期 */
function kdbPlaceStatus(k){
  const days=DATA.itinerary.filter(d=>(d.places||[]).indexOf(k)>-1);
  if(days.length) return {cls:"trip",label:"本次行程",dates:days.map(d=>d.date)};
  const added=Object.keys(STATE.dayPlaces||{}).filter(dk=>(STATE.dayPlaces[dk]||[]).some(x=>x&&x.id===k));
  if(added.length) return {cls:"cand",label:"自行加入（候選）",dates:added.map(dk=>{ const d=DATA.itinerary.find(x=>x.id===dk); return d?d.date:dk; })};
  if(KDB_GOA.indexOf(k)>-1) return {cls:"bg",label:"背景閱讀（果阿度假村期間不前往）",dates:[]};
  return {cls:"ext",label:"不在本次行程（延伸）",dates:[]};
}
function kdbMd(dt){ return Number(dt.slice(5,7))+"/"+Number(dt.slice(8,10)); }
/* ---- 學習博物館的畫面 ---- */
let v74View=null, v74Stack=[], v74Mode="full";
const v74Pos={};
function v74Back(){ return '<div class="row" style="margin:0 0 8px"><button data-v74back="1">‹ 返回</button><button class="ghost" data-v74home="1">學習首頁</button></div>'; }
function v74Tag(t){ return '<span class="tag">'+esc(KDB_TYPES[t]||t)+'</span>'; }
function v74EntBtn(id){ const E=kdbBuild(), e=E[id]; if(!e) return ''; let extra=""; if(e.type==="pla"){ const st=kdbPlaceStatus(e.place); extra=st.dates.length?"・"+st.dates.map(kdbMd).join("、"):""; } return '<button class="ghost kn-link" data-v74ent="'+esc(id)+'">'+esc(e.zh)+esc(extra)+'</button>'; }
function v74ItemBtn(ref){
  const A=knArticles();
  if(ref==="tl:timeline") return '<button class="kn-link" data-v74go="timeline">印度宗教歷史時間軸（25 個階段）</button>';
  if(ref.indexOf("tl:")===0){ const s=TL_STAGES.find(x=>x[0]===ref.slice(3)); return s?'<button class="'+(s[6]==="full"?"":"ghost ")+'kn-link" data-v74go="stage:'+s[0]+'">'+esc(s[1])+(s[6]==="full"?"（完整課程）":"（摘要）")+'</button>':''; }
  if(ref==="scr:all") return '<button class="kn-link" data-v74nav="scr:all">神聖經典導讀（15 部）</button>';
  if(ref==="cross:all") return '<button class="kn-link" data-v74nav="cross:all">跨文化比較（12 個主題）</button>';
  if(ref.indexOf("soul:")===0){ const s=SOUL_SYSTEMS.find(x=>x.id===ref.slice(5)); return s?'<button class="kn-link" data-v74nav="'+ref+'">靈魂之書・'+esc(s.zh)+'（'+s.articles.length+' 篇）</button>':''; }
  if(ref.indexOf("hall:")===0){ const h=DATA.halls.find(x=>x.id===ref.slice(5)); return h?'<button class="kn-link" data-v74nav="'+ref+'">第 '+h.no+' 館・'+esc(h.zh)+(h.id==="h05"?"（佛陀 13 課）":"")+'</button>':''; }
  if(A[ref]) return '<button class="kn-link" data-v74nav="'+ref+'">'+esc(A[ref].type)+'・'+esc(A[ref].t)+'</button>';
  return '';
}
function v74Count(a){ let n=0; a.items.forEach(r=>{ if(r==="tl:timeline") return; if(r.indexOf("tl:")===0){ const s=TL_STAGES.find(x=>x[0]===r.slice(3)); if(s&&s[6]==="full") n++; return; } if(r==="scr:all") { n+=SCRIPTURES.length; return; } if(r==="cross:all"){ n+=CROSS_TOPICS.length; return; } if(r.indexOf("soul:")===0){ const s=SOUL_SYSTEMS.find(x=>x.id===r.slice(5)); n+=s?s.articles.length:0; return; } n++; }); return n; }
function v74Home(){
  const entries=[["timeline","宗教時間軸"],["idx:dei","神祇圖鑑"],["idx:myth","神話故事"],["nav:scr:all","經典圖書館"],["idx:phil","哲學百科"],["idx:sym","神聖符號"],["idx:rit","宗教儀式"],["idx:pla","景點知識索引"],["nav:cross:all","世界宗教比較"],["idx:plant","神聖植物"],["today","今日重點學習"],["fav","我的智慧收藏"]];
  return '<section class="card v74-home"><h2 style="margin:0 0 4px">印度宗教與神聖智慧博物館</h2><p class="muted" style="margin:0 0 10px">十二大智慧學院整合既有的 24 館、佛陀 13 課、靈魂之書、經典導讀與跨文化比較；同一個知識點在各處使用固定 ID，互相連結。</p>'
   +'<div class="v74-acs">'+ACADEMIES.map(a=>'<button class="v74-ac" data-v74go="academy:'+a.id+'"><span class="v74-ac-img">'+(typeof illusSvg==="function"?illusSvg(a.il):"")+'</span><strong>'+esc(a.zh)+'</strong><small>'+v74Count(a)+' 篇可閱讀</small></button>').join("")+'</div>'
   +'<div class="v74-entries">'+entries.map(([k,l])=>'<button class="more-row" data-v74go="'+k+'"><span>'+esc(l)+'</span><span class="more-arrow" aria-hidden="true">›</span></button>').join("")+'</div></section>';
}
function v74AcademyPage(id){
  const a=ACADEMIES.find(x=>x.id===id); if(!a) return v74Home();
  const n=v74Count(a);
  return v74Back()+'<div class="card"><figure class="illus" style="margin:0 0 8px">'+illusSvg(a.il)+'</figure><h2 style="margin:0">'+esc(a.zh)+'</h2><p class="muted" style="margin:2px 0 8px">'+esc(a.en)+'</p><p>'+esc(a.intro)+'</p>'
   +'<p class="muted" style="font-size:13px">長期目標約 14 個子課程；目前可閱讀 '+n+' 篇（既有文章直接整合，不重複撰寫）。下一步：'+esc(a.next)+'。</p></div>'
   +'<div class="card"><h3>本學院的課程與文章</h3><div class="row">'+a.items.map(v74ItemBtn).join("")+'</div></div>'
   +'<div class="card"><h3>本學院的重點知識</h3><div class="row">'+a.kn.filter(c=>KN[c]).map(c=>v74EntBtn(KDB_KN2SCR[c]?"scr:"+KDB_KN2SCR[c]:"kn:"+c)).join("")+'</div></div>';
}
function v74X(y){ const seg=[[-3300,-1500,0,110],[-1500,0,110,330],[0,1500,330,600],[1500,2030,600,760]]; for(const [a,b,x0,x1] of seg){ if(y<=b) return x0+(Math.max(y,a)-a)/(b-a)*(x1-x0); } return 760; }
function v74TimelinePage(){
  const L=110, rowH=28;
  const lay=TL_LANES.map(ln=>{ const rows=[]; const items=TL_STAGES.filter(s=>s[2]===ln[0]).map(s=>{ const x0=L+v74X(s[3]), x1=Math.max(x0+96,L+v74X(s[4])); let r=rows.findIndex(end=>end+6<=x0); if(r<0){ rows.push(x1); r=rows.length-1; } else rows[r]=x1; return {s,x0,x1,r}; }); return {ln,items,n:Math.max(rows.length,1)}; });
  const H=lay.reduce((a,l)=>a+l.n*rowH+14,0)+34;
  let svg='<svg viewBox="0 0 '+(L+780)+' '+H+'" style="width:'+(L+780)+'px;max-width:none;height:auto;display:block" role="img" aria-label="印度宗教歷史時間軸：八條並行的傳統">';
  [[-3000,"前3000"],[-1500,"前1500"],[-500,"前500"],[0,"0"],[500,"500"],[1000,"1000"],[1500,"1500"],[1800,"1800"],[2000,"2000"]].forEach(([y,t])=>{ const x=L+v74X(y); svg+='<line x1="'+x+'" y1="20" x2="'+x+'" y2="'+(H-4)+'" stroke="var(--line)" stroke-width="1"/><text x="'+x+'" y="14" text-anchor="middle" font-size="11" fill="currentColor">'+t+'</text>'; });
  let y0=26;
  lay.forEach(({ln,items,n})=>{ svg+='<rect x="4" y="'+(y0+5)+'" width="8" height="12" rx="2" fill="'+ln[2]+'"/><text x="16" y="'+(y0+15)+'" font-size="11" font-weight="700" fill="currentColor">'+esc(ln[1].slice(0,8))+'</text>'+(ln[1].length>8?'<text x="16" y="'+(y0+29)+'" font-size="11" font-weight="700" fill="currentColor">'+esc(ln[1].slice(8))+'</text>':'');
    items.forEach(({s,x0,x1,r})=>{ const y=y0+r*rowH; svg+='<g data-v74go="stage:'+s[0]+'" style="cursor:pointer"><rect x="'+x0.toFixed(1)+'" y="'+y+'" width="'+(x1-x0).toFixed(1)+'" height="22" rx="6" fill="'+ln[2]+'" opacity="'+(s[6]==="full"?1:.55)+'"/><text x="'+(x0+6).toFixed(1)+'" y="'+(y+15)+'" font-size="11" fill="#fff">'+esc(s[1].length>9?s[1].slice(0,9)+"…":s[1])+'</text></g>'; });
    y0+=n*rowH+14; });
  svg+='</svg>';
  const list=TL_LANES.map(ln=>'<h4 class="ink-c" style="color:'+ln[2]+';--c:'+ln[2]+';margin:12px 0 4px">'+esc(ln[1])+'</h4>'+TL_STAGES.filter(s=>s[2]===ln[0]).map(s=>'<button class="more-row" data-v74go="stage:'+s[0]+'"><span><strong>'+esc(s[1])+'</strong>　<span class="muted" style="font-size:12px">'+tlYears(s[3],s[4])+'・'+(s[6]==="full"?"完整課程":"摘要")+'</span><br><span style="font-size:13px">'+esc(s[5])+'</span></span><span class="more-arrow">›</span></button>').join("")).join("");
  return v74Back()+'<div class="card"><h2 style="margin:0 0 4px">印度宗教歷史時間軸</h2><p class="muted">八條並行的河道：同一時期常有多種傳統並存、辯論與互相影響，不是一條直線的演化。顏色深的是完整課程（本批 6 個），淺色是摘要，會在後續批次深化。年代為學界的概略估計，比例尺在古代較緊縮。</p>'
   +'<div style="overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:12px;padding:6px;color:var(--text)">'+svg+'</div><p class="muted" style="font-size:12px">可左右滑動；點色條開啟該階段。</p></div><div class="card">'+list+'</div>';
}
const TL_FACETS=[["bg","起源及形成背景"],["events","歷史年代與重要事件"],["thought","宗教思想的變化"],["texts","重要經典"],["deities","主要神祇"],["people","歷史人物"],["branches","宗教分支與教派"],["art","宗教藝術及建築"],["artifacts","代表性考古文物"],["contact","不同宗教的交流與衝突"],["sites","相關旅行景點"],["refs","可靠參考資料"]];
function v74StagePage(sid){
  const i=TL_STAGES.findIndex(x=>x[0]===sid); if(i<0) return v74TimelinePage();
  const s=TL_STAGES[i], f=TL_FULL[sid], ln=TL_LANES.find(x=>x[0]===s[2]);
  const prev=TL_STAGES[i-1], next=TL_STAGES[i+1];
  const nav='<div class="row" style="justify-content:space-between">'+(prev?'<button data-v74go="stage:'+prev[0]+'">‹ '+esc(prev[1])+'</button>':'<span></span>')+(next?'<button data-v74go="stage:'+next[0]+'">'+esc(next[1])+' ›</button>':'<span></span>')+'</div>';
  const head='<div class="card"><p class="muted" style="margin:0"><span class="tag ink-c" style="border-color:'+ln[2]+';color:'+ln[2]+';--c:'+ln[2]+'">'+esc(ln[1])+'</span> '+tlYears(s[3],s[4])+'</p><h2 style="margin:6px 0">'+esc(s[1])+'</h2>'+knBtns("tl-"+sid);
  const E=kdbBuild(), rel=[...((E["tl:"+sid]||{}).links||[])];
  const relHtml=rel.length?'<div class="card"><h3>知識關聯</h3><div class="row">'+rel.map(v74EntBtn).join("")+'</div></div>':'';
  if(!f){
    const m=TL_SUM[sid]||{};
    return v74Back()+head+'<p>'+esc(s[5])+'</p><p class="muted" style="font-size:13px">這一階段目前是摘要，完整課程（十三個面向、8–12 項重點學習與參考資料）排在'+esc(m.plan||"後續批次")+'。</p>'+(m.hall?v74ItemBtn("hall:"+m.hall):"")+'</div>'+relHtml+nav;
  }
  const modes=[["30","30 秒核心理解"],["3","3 分鐘故事導讀"],["full","完整深度研究"],["field","現場探索與重點筆記"]];
  const mbar='<div class="row" role="group" aria-label="閱讀模式">'+modes.map(([k,l])=>'<button class="'+(v74Mode===k?"primary":"")+'" data-v74mode="'+k+'" aria-pressed="'+(v74Mode===k)+'">'+l+'</button>').join("")+'</div>';
  const fig='<figure class="card illus" style="margin:0 0 10px">'+tlIllus(f.illus)+'<figcaption class="muted" style="font-size:12px;margin-top:6px">原創示意插畫｜不是文物照片，也不是任何真實文物的複製。</figcaption></figure>';
  const val=k=>{ const v=f[k];
    if(k==="events") return '<ul class="bv-mini">'+v.map(([y,e])=>'<li><strong>'+esc(y)+'</strong>：'+esc(e)+'</li>').join("")+'</ul>';
    if(k==="sites") return '<ul class="bv-mini">'+v.map(([t,x])=>'<li><span class="tag">'+esc(t)+'</span> '+esc(x)+'</li>').join("")+'</ul>';
    if(k==="refs") return '<ul class="bv-mini">'+v.map(r=>'<li>'+esc(r[0])+'，'+esc(r[1])+'；類型：'+esc(r[3])+(r[2]?'；網址：'+esc(r[2]):'')+(r[4]?'；查閱日期：'+esc(r[4]):'')+'</li>').join("")+'</ul>';
    return '<p style="line-height:1.9">'+esc(v)+'</p>'; };
  const points='<div class="card"><h3>重點學習（'+f.points.length+' 項）</h3>'+knWhoBar()+'<p class="muted" data-knprog="'+f.points.map((_,j)=>"tlp-"+sid+"-"+(j+1)).join(",")+'">'+esc(knProgText(f.points.map((_,j)=>"tlp-"+sid+"-"+(j+1))))+'</p>'+f.points.map((p,j)=>'<div class="kn-item"><div>'+(j+1)+'．'+esc(p)+'</div>'+knBtns("tlp-"+sid+"-"+(j+1))+'</div>').join("")+'</div>';
  let body="";
  if(v74Mode==="30") body='<div class="card"><h3>30 秒核心理解</h3><p style="line-height:1.9">'+esc(f.core)+'</p></div>';
  else if(v74Mode==="3") body='<div class="card"><h3>3 分鐘故事導讀</h3><p style="line-height:1.9">'+esc(f.core)+'</p><p style="line-height:1.9">'+esc(f.story)+'</p></div>';
  else if(v74Mode==="field"){
    const N=(STATE.v74Notes||{});
    body='<div class="card"><h3>現場可以觀察的事</h3><ol>'+f.field.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ol><h4>相關旅行景點</h4>'+val("sites")+'</div>'+points
      +'<div class="card"><h3>重點筆記</h3>'+KN_WHO.map(([w,l])=>'<label class="j-field"><span>'+l+'</span><textarea data-v74note="'+w+'|'+sid+'" placeholder="'+l+'的筆記、導遊回答或想查證的事">'+esc(((N[w]||{})[sid])||"")+'</textarea></label>').join("")+'</div>';
  } else {
    const toc='<details class="card"><summary><strong>目錄</strong></summary><ol class="bv-mini">'+TL_FACETS.map(([k,l])=>'<li><a href="#v74f-'+k+'">'+l+'</a></li>').join("")+'<li><a href="#v74f-points">重點學習</a></li></ol></details>';
    body=toc+'<div class="card"><h3>3 分鐘導讀</h3><p style="line-height:1.9">'+esc(f.story)+'</p></div>'+TL_FACETS.map(([k,l])=>'<details class="card" id="v74f-'+k+'" open><summary><strong>'+l+'</strong></summary>'+val(k)+'</details>').join("")+'<div id="v74f-points">'+points+'</div>';
  }
  return v74Back()+head+'<p style="line-height:1.9;margin:8px 0 0">'+esc(f.core)+'</p></div>'+mbar+fig+body+relHtml+nav;
}
function v74EntityPage(id){
  const E=kdbBuild(), e=E[id]; if(!e) return v74Back()+'<div class="card"><p>找不到這筆資料。</p></div>';
  const groups={}; [...e.links].forEach(x=>{ const t=E[x]?E[x].type:"kp"; (groups[t]=groups[t]||[]).push(x); });
  const order=["rel","trad","dei","myth","scr","sym","rit","per","pla","tl","ac","kp"];
  let st=""; if(e.type==="pla"){ const s=kdbPlaceStatus(e.place); st='<p><span class="tag v74-st-'+s.cls+'">'+esc(s.label)+'</span>'+(s.dates.length?'　造訪日期：'+s.dates.map(kdbMd).join("、"):'')+'</p>'+(e.city?'<p class="muted">城市：'+esc(e.city)+'</p>':''); }
  const extra=[];
  if(e.kn){ const k=KN[e.kn]; extra.push(kindTag(k.k)); }
  const jump=[];
  if(e.kn) jump.push('<button class="kn-link" data-knshow="'+e.kn+'">在知識庫標記與閱讀</button>');
  if(e.scr) jump.push('<button class="kn-link" data-v74nav="scr:'+e.scr+'">閱讀經典導讀</button>');
  if(e.stage) jump.push('<button class="kn-link" data-v74go="stage:'+e.stage+'">開啟歷史階段</button>');
  if(e.ac) jump.push('<button class="kn-link" data-v74go="academy:'+e.ac+'">開啟學院</button>');
  if(e.place&&KDB_ATTR2SITE[e.place]) jump.push('<button class="kn-link" data-v74nav="site:'+KDB_ATTR2SITE[e.place]+'">神聖場域導覽</button>');
  const arts=e.kn?(knBack()[e.kn]||[]):[]; const A=knArticles();
  return v74Back()+'<div class="card"><p class="muted" style="margin:0">'+v74Tag(e.type)+' <span style="font-size:12px">ID：'+esc(id)+'</span></p><h2 style="margin:6px 0 2px">'+esc(e.zh)+'</h2><p class="muted" style="margin:0 0 8px">'+esc(e.o||"")+' '+extra.join(" ")+'</p>'+st+'<p style="line-height:1.9">'+esc(e.d||"")+'</p>'+(e.src?'<p class="muted" style="font-size:13px">出處：'+esc(e.src)+'</p>':'')+'<div class="row">'+jump.join("")+'</div></div>'
   +order.filter(t=>groups[t]).map(t=>'<div class="card"><h3>'+esc(KDB_TYPES[t])+'（'+groups[t].length+'）</h3><div class="row">'+groups[t].map(v74EntBtn).join("")+'</div></div>').join("")
   +(arts.length?'<details class="card"><summary><strong>提到這個主題的文章（'+arts.length+'）</strong></summary><div class="row">'+arts.filter(a=>A[a]).slice(0,30).map(a=>'<button class="ghost kn-link" data-kngo="'+a+'">'+esc(A[a].type)+'：'+esc(A[a].t)+'</button>').join("")+'</div></details>':'');
}
function v74Index(kind){
  const E=kdbBuild(); let title="", ids=[], note="";
  if(kind==="dei"){ title="神祇圖鑑"; ids=Object.keys(E).filter(x=>E[x].type==="dei"); note="目前收錄 "+ids.length+" 位（以共用知識庫的簡介為主）。每位 1,500–2,500 字的深度頁面與圖像，從第二批（濕婆、女神、夏克提）開始逐一完成。"; }
  else if(kind==="myth"){ title="神話故事"; ids=Object.keys(E).filter(x=>E[x].type==="myth"); note="目前是 "+ids.length+" 則故事摘要；800–1,500 字的完整故事、連續插畫與不同版本比較，從第三批開始。"; }
  else if(kind==="phil"){ title="哲學百科"; ids=Object.keys(KN).filter(c=>["哲學"].indexOf(KN[c].k)>-1||["atman","brahman","karma","samsara","moksha","maya","bhakti","fouryogas","anatta","pratitya","sunyata","fourtruths","eightfold","middleway","nirvana","avidya","tanha"].indexOf(c)>-1).map(c=>KDB_KN2SCR[c]?"scr:"+KDB_KN2SCR[c]:"kn:"+c); note="每個主題列出不同宗教與學派的詮釋；深度條目在第三批擴充。"; }
  else if(kind==="sym"){ title="神聖符號"; ids=Object.keys(E).filter(x=>E[x].type==="sym"); note="三叉戟、金剛杵、金剛鈴、蓮花等圖像式解剖在第五批加入。"; }
  else if(kind==="rit"){ title="宗教儀式"; ids=Object.keys(E).filter(x=>E[x].type==="rit"); }
  else if(kind==="plant"){ title="神聖植物"; ids=["kn:flower_offer","kn:tulsi","kn:bodhitree","kn:spices","kn:ayurveda"]; note="植物圖鑑（辨識、歷史、宗教故事與觀察地點）在第五批完成；不宣稱任何療效。"; }
  else if(kind==="pla"){
    title="景點知識索引"; const P=Object.keys(E).filter(x=>E[x].type==="pla");
    const grp={trip:[],cand:[],bg:[],ext:[]}; P.forEach(x=>grp[kdbPlaceStatus(E[x].place).cls].push(x));
    grp.trip.sort((a,b)=>kdbPlaceStatus(E[a].place).dates[0]<kdbPlaceStatus(E[b].place).dates[0]?-1:1);
    const sec=(k,l)=>grp[k].length?'<div class="card"><h3>'+l+'（'+grp[k].length+'）</h3><div class="row">'+grp[k].map(v74EntBtn).join("")+'</div></div>':'';
    return v74Back()+'<div class="card"><h2 style="margin:0">景點知識索引</h2><p class="muted">實際行程、自行加入的候選、果阿背景閱讀與不在本次行程的延伸地點分開標示；增加學習資料不會改動行程。</p></div>'+sec("trip","本次行程（依日期）")+sec("cand","自行加入（候選）")+sec("bg","背景閱讀（果阿度假村期間不前往）")+sec("ext","不在本次行程（延伸）");
  }
  return v74Back()+'<div class="card"><h2 style="margin:0">'+esc(title)+'</h2>'+(note?'<p class="muted">'+esc(note)+'</p>':'')+'</div>'+ids.map(id=>{ const e=E[id]; return e?'<button class="more-row" data-v74ent="'+esc(id)+'"><span><strong>'+esc(e.zh)+'</strong>　<span class="muted" style="font-size:12px">'+esc(e.o||"")+'</span><br><span style="font-size:13px">'+esc(String(e.d||"").slice(0,60))+'…</span></span><span class="more-arrow">›</span></button>':''; }).join("");
}
function v74Today(){
  const d=FLOW_DAYS[flowDayIdx]||FLOW_DAYS[0];
  const ids=(KN_LINKS["deep:"+d.date+":jun"]||[]).concat(KN_LINKS["deep:"+d.date+":zi"]||[]).filter((x,i,a)=>a.indexOf(x)===i).slice(0,12);
  return v74Back()+'<div class="card"><h2 style="margin:0">今日重點學習</h2><p class="muted">依「流日能量」目前選的日期：'+kdbMd(d.date)+'（Day '+String(d.day).padStart(2,"0")+'），從當天兩篇深度文章整理出 '+ids.length+' 項知識點。</p>'+knWhoBar()+ids.map(c=>knConceptHtml(c)).join("")+'</div>';
}
function v74Render(){
  const v=v74View||"";
  if(v.indexOf("academy:")===0) return v74AcademyPage(v.slice(8));
  if(v==="timeline") return v74TimelinePage();
  if(v.indexOf("stage:")===0) return v74StagePage(v.slice(6));
  if(v.indexOf("ent:")===0) return v74EntityPage(v.slice(4));
  if(v.indexOf("idx:")===0) return v74Index(v.slice(4));
  if(v==="today") return v74Today();
  return null;
}
(function(){
  const fL=subLearn; subLearn=function(){ if(v74View && !hallOpen){ const r=v74Render(); if(r) return r; } return v74Home()+fL(); };
  const fK=knOwn; knOwn=function(id){ const m=/^tlp-(st\d\d)-(\d+)$/.exec(id); if(m){ const f=TL_FULL[m[1]], s=TL_STAGES.find(x=>x[0]===m[1]); const p=f&&f.points[Number(m[2])-1]; return p?{t:p,d:"",k:"歷史",src:null,stage:m[1],st:s?s[1]:""}:null; } return fK(id); };
  const fA=knAllIds; knAllIds=function(){ const out=fA(); Object.keys(TL_FULL).forEach(s=>TL_FULL[s].points.forEach((_,i)=>out.push("tlp-"+s+"-"+(i+1)))); return out; };
  const fC=knConceptHtml; knConceptHtml=function(c,open){ const h=fC(c,open); const id=KDB_KN2SCR[c]?"scr:"+KDB_KN2SCR[c]:"kn:"+c; const i=h.lastIndexOf('</div>'); return i<0?h:h.slice(0,i)+'<button class="ghost kn-link" data-v74ent="'+id+'">知識關聯</button>'+h.slice(i); };
  const fS=siteDetail; siteDetail=function(id){ const h=fS(id); const keys=Object.keys(KDB_ATTR2SITE).filter(k=>KDB_ATTR2SITE[k]===id&&DATA.attractions[k]); return h+(keys.length?'<div class="card"><h3>知識關聯</h3><div class="row">'+keys.map(k=>v74EntBtn("pla:"+k)).join("")+'</div></div>':''); };
  const fD=dayLinksHtml; dayLinksHtml=function(d){ const h=fD(d); const ps=(d.places||[]).filter(k=>DATA.attractions[k]); return h+(ps.length?'<div class="card"><h3>本日景點的知識關聯</h3><p class="muted" style="font-size:13px">每個景點連到相關的宗教、神祇、神話、經典與歷史階段。</p><div class="row">'+ps.map(k=>v74EntBtn("pla:"+k)).join("")+'</div></div>':''); };
})();
function v74Open(view){
  if(v74View) v74Stack.push(v74View);
  const cur=v74View||"home"; v74Pos[cur]=window.scrollY;
  v74View=view; hallOpen=null;
  if(currentTab!=="sub"||currentSub!=="learn") setTab("sub",{sub:"learn"}); else { render("sub",{sub:"learn"}); window.scrollTo(0,0); }
}
document.addEventListener("click", function(ev){
  const t=ev.target.closest?ev.target.closest("[data-v74go],[data-v74ent],[data-v74back],[data-v74home],[data-v74nav],[data-v74mode]"):null;
  if(!t) return;
  safe(()=>{
    if(t.dataset.v74mode){ v74Mode=t.dataset.v74mode; const y=window.scrollY; render("sub",{sub:"learn"}); window.scrollTo(0,Math.min(y,400)); return; }
    if(t.dataset.v74home){ v74Stack=[]; v74View=null; render("sub",{sub:"learn"}); window.scrollTo(0,v74Pos.home||0); return; }
    if(t.dataset.v74back){ const prev=v74Stack.pop()||null; v74View=prev; render("sub",{sub:"learn"}); window.scrollTo(0,v74Pos[prev||"home"]||0); return; }
    if(t.dataset.v74ent){ v74Open("ent:"+t.dataset.v74ent); return; }
    if(t.dataset.v74go){ const g=t.dataset.v74go;
      if(g==="fav"){ knQ=""; knKindF=""; knStF="fav"; knShowN=30; setTab("sub",{sub:"knowledge"}); return; }
      if(g.indexOf("nav:")===0){ v74Nav(g.slice(4)); return; }
      v74Open(g); return; }
    if(t.dataset.v74nav){ v74Nav(t.dataset.v74nav); return; }
  },"學習博物館");
});
function v74Nav(ref){
  if(ref==="scr:all"){ soulScr=null; flowTab="scripture"; setTab("sub",{sub:"flow"}); return; }
  if(ref==="cross:all"){ crossSel=null; flowTab="cross"; setTab("sub",{sub:"flow"}); return; }
  if(ref.indexOf("soul:")===0){ soulSys=ref.slice(5); soulArt=null; flowTab="soul"; setTab("sub",{sub:"flow"}); return; }
  if(ref.indexOf("hall:")===0){ v74View=null; hallOpen=ref.slice(5); setTab("sub",{sub:"learn"}); setTimeout(()=>{ const c=document.querySelector("#hallCard"); if(c) c.scrollIntoView({block:"start"}); },60); return; }
  knGo(ref);
}
document.addEventListener("input", function(ev){
  const t=ev.target; if(!t||!t.dataset||!t.dataset.v74note) return;
  const [w,s]=t.dataset.v74note.split("|"); STATE.v74Notes=STATE.v74Notes||{jun:{},zi:{},shared:{}}; STATE.v74Notes[w]=STATE.v74Notes[w]||{}; STATE.v74Notes[w][s]=t.value; saveState();
});
