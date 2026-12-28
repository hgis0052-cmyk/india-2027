/* ===== V9.6｜經典圖書館：把已有的完整導讀和其他重要經典，依傳統整理成一座圖書館
   有完整導讀的直接打開導讀；其他經典先放「書卡」：年代、語言、內容，以及這個網站裡哪裡讀得到相關內容。
   年代多為學界推定，寫「約」。 */
const V96_LIB_GROUPS = ["吠陀與奧義書", "史詩、往世書與詩歌", "哲學與瑜伽", "濕婆派與密續", "佛教：巴利語經典", "佛教：大乘經論與遊記", "耆那教", "錫克教", "伊斯蘭與蘇非", "基督宗教（果阿）", "世界其他古老經典"];
const V96_LIB_GUIDE_GRP = { rigveda: 0, upanishads: 0, ramayana: 1, gita: 1, bhagavata: 1, devimahatmya: 1, yogasutra: 2, shivasutra: 3, pratyabhijna: 3, dhammapada: 4, dhammacakka: 4, anatta: 4, paticca: 4, satipatthana: 4, heart: 5, diamond: 5, mmk: 5, bca: 5, tattvartha: 6 };
const V96_LIB = [
 ["samaveda",0,"娑摩吠陀","Sāmaveda","約前 1200–1000（學界推定）","梵文","大部分詩句取自《梨俱吠陀》，配上祭祀時唱誦的旋律。印度古典音樂常把源頭追溯到它。",[]],
 ["yajurveda",0,"夜柔吠陀","Yajurveda","約前 1200–800（學界推定）","梵文","祭祀時祭司念誦的散文咒語與儀軌說明。濕婆神廟至今吟唱的〈魯陀羅讚〉就在其中。",["dp:rudra"]],
 ["atharvaveda",0,"阿闥婆吠陀","Atharvaveda","約前 1200–1000（部分較晚）","梵文","日常生活的咒語與祈禱：治病、愛情、保護家園，也有思考宇宙起源的讚歌。",["dp:kamadeva","dp:varuna"]],
 ["brahmasutra",2,"梵經","Brahma Sūtra","約前 2 世紀–後 2 世紀（學界推定）","梵文","跋多羅衍那把奧義書的思想整理成簡短的經句，是吠檀多各派的根本經典之一；商羯羅等哲學家都為它作過註釋。",[]],
 ["samkhyakarika",2,"數論頌","Sāṃkhya Kārikā","約 4–5 世紀","梵文","自在黑所作的數論派根本典籍：純粹意識（原人）與物質（原質）的二元論，影響了瑜伽哲學。",[]],
 ["manusmriti",2,"摩奴法論","Manusmṛti","約前 2 世紀–後 3 世紀","梵文","規範家庭、社會、種姓與儀式的法典。近代以來，它對種姓與女性的規定受到強烈批評；1927 年安貝德卡曾公開焚燒它。",[]],
 ["mahabharata",1,"摩訶婆羅多","Mahābhārata","約前 4 世紀–後 4 世紀逐漸成形","梵文","約十萬頌，世界最長的史詩之一：般度族與俱盧族的大戰。《薄伽梵歌》是其中的一段。",["dp:krishna","dp:garuda","dp:parashurama","dp:indra"]],
 ["vishnupurana",1,"毗濕奴往世書","Viṣṇu Purāṇa","約 4–5 世紀（學界說法不一）","梵文","宇宙的生成與毀滅、毗濕奴的化身、克里希納的故事。",["dp:narasimhadeva","dp:vishwakarma","dp:varaha"]],
 ["gitagovinda",1,"牧童歌","Gītagovinda","12 世紀","梵文","奧里薩詩人勝天寫克里希納與拉達的愛情與分離；普里的賈格納特神廟至今仍在儀式中吟唱。",["dp:radha","dp:jagannath"]],
 ["ramcharitmanas",1,"羅摩功行之湖","Rāmcaritmānas","16 世紀後期","阿瓦德語（印地語的一種）","杜勒西達斯的羅摩故事，北印度最受喜愛的版本；他晚年住在瓦拉納西，恆河邊有以他為名的杜勒西河壇。",["dp:rama","dp:sita","dp:hanuman"]],
 ["kabir",1,"卡比爾的詩歌","Kabīr（《Bījak》等）","15 世紀","印地語方言","瓦拉納西的織工詩人，批評空洞的宗教儀式，唱誦無形的神；一部分詩歌收入錫克教經典。",["dp:gurunanak"]],
 ["udana",4,"自說經","Udāna","巴利三藏約前 1 世紀在斯里蘭卡寫成文字","巴利語","佛陀有所感而說出的話，搭配當時的故事；龍王目真鄰陀為佛陀遮雨的故事在第 2 品第 1 經。",["dp:nagas","dp:buddha"]],
 ["lotus",5,"法華經","Saddharmapuṇḍarīka Sūtra","約 1–2 世紀成形","梵文（漢譯以鳩摩羅什 406 年譯本最流行）","一切眾生都能成佛的「一佛乘」；〈觀世音菩薩普門品〉是東亞最常念誦的經文之一。",["dp:avalokiteshvara","dp:maitreya"]],
 ["vimalakirti",5,"維摩詰經","Vimalakīrti Nirdeśa","約 1–2 世紀","梵文（鳩摩羅什漢譯）","在家居士維摩詰與文殊菩薩的對話：什麼是「不二法門」？維摩詰以沉默作答。",["dp:manjushri"]],
 ["avatamsaka",5,"華嚴經","Avataṃsaka Sūtra","約 1–4 世紀逐步集成","梵文（漢譯有六十卷、八十卷本）","萬物相互含攝、重重無盡；著名的「因陀羅網」比喻就出自華嚴思想。",["dp:indra"]],
 ["xiyuji",5,"大唐西域記","Da Tang Xiyu Ji","646 年","漢文","玄奘十多年旅行的見聞，詳細描述那爛陀、菩提伽耶、鹿野苑與瓦拉納西；至今是考古學家尋找佛教遺址的重要依據。",["v96:worldtl","dp:buddha"]],
 ["kalpasutra",6,"劫波經","Kalpa Sūtra","傳統歸於前 4 世紀的跋陀羅巴睺，學界認為寫定較晚","半摩揭陀語","大雄等祖師的生平與出家人的規範；白衣派在每年的八日節期間誦讀。",["dp:mahavira"]],
 ["gurugranth",7,"古魯・格蘭特・薩希卜","Gurū Granth Sāhib","1604 年編成；1708 年被立為永遠的上師","以古木基文字書寫的多種語言","收錄錫克上師以及卡比爾等聖者的詩歌，依音樂調式編排；錫克廟裡全天誦讀與唱誦。",["dp:gurunanak"]],
 ["quran",8,"古蘭經","Qur'ān","7 世紀","阿拉伯文","伊斯蘭教的經典。泰姬瑪哈陵上的黑色大理石書法、德里賈瑪清真寺等建築上的銘文，很多都是《古蘭經》的經文。",[]],
 ["khusrau",8,"阿米爾・霍斯陸的詩歌","Amīr Khusrau","13–14 世紀","波斯語與印度方言","德里蘇非聖者尼扎姆丁的弟子，相傳創作了許多蘇非音樂「卡瓦力」的曲目；尼扎姆丁聖墓每週四晚上仍有演唱。",["my:nizamuddin"]],
 ["bible",9,"聖經","Bible","約前 10 世紀–後 2 世紀逐步成書","希伯來文、亞蘭文、希臘文","基督宗教的經典。1510 年葡萄牙人來到果阿後天主教傳入；舊果阿的仁慈耶穌大教堂存放著方濟・沙勿略的遺體。",["my:xavier-crab"]],
 ["bookofdead",10,"亡靈書","Book of the Dead","約前 1550 年起","古埃及文","寫在紙草上陪葬的咒語集，幫助死者通過來世的審判（心臟與真理之羽秤重）。",["v96:worldtl"]],
 ["daodejing",10,"道德經","Daodejing","約前 4 世紀流傳","古漢語","以「道」與「無為」為核心的短篇經典，是道家與道教的根本典籍。",["v96:worldtl"]],
 ["theogony",10,"神譜","Theogony","約前 700 年","古希臘文","赫西俄德敘述希臘眾神的起源與家譜：從混沌到宙斯掌權。",["v96:worldtl"]]
];
function v96LibPage() {
  const G = V96_LIB_GROUPS.map(() => []);
  SCRIPTURES.forEach(s => { const g = V96_LIB_GUIDE_GRP[s.id]; G[g == null ? 10 : g].push({ guide: true, s }); });
  V96_LIB.forEach(b => G[b[1]].push({ guide: false, b }));
  const total = SCRIPTURES.length + V96_LIB.length;
  return v74Back() + '<div class="card"><h2 style="margin:0 0 4px">經典圖書館</h2><p class="muted" style="margin:0;font-size:13px;line-height:1.7">' + total + ' 部經典，依宗教傳統排列。其中 <b>' + SCRIPTURES.length + ' 部有完整導讀</b>（標「導讀」），其他先放書卡：年代、語言、內容，以及在這個網站哪裡讀得到相關內容。年代多為學界推定。</p></div>'
    + G.map((list, i) => list.length ? '<details class="card v96-lib"' + (i < 2 ? ' open' : '') + '><summary><strong>' + esc(V96_LIB_GROUPS[i]) + '</strong> <small class="muted">' + list.length + ' 部</small></summary>' + list.map(it => it.guide
      ? '<div class="v96-book is-guide"><div class="h"><b>《' + esc(it.s.zh) + '》</b><span class="v96-badge">導讀</span></div><small class="muted">' + esc(it.s.en || "") + (it.s.date ? '・' + esc(String(it.s.date).slice(0, 60)) : '') + '</small><div class="row"><button class="kn-link" data-v74nav="scr:' + esc(it.s.id) + '">閱讀完整導讀</button></div></div>'
      : '<div class="v96-book"><div class="h"><b>《' + esc(it.b[2]) + '》</b></div><small class="muted">' + esc(it.b[3]) + '・' + esc(it.b[4]) + '・' + esc(it.b[5]) + '</small><p>' + esc(it.b[6]) + '</p>' + (it.b[7].length ? '<div class="row">' + it.b[7].map(v74ItemBtn).join("") + '</div>' : '') + '</div>').join("") + '</details>' : '').join("");
}
(function () {
  const fV = v74Render; v74Render = function () { if (v74View === "v96:library") return v96LibPage(); return fV(); };
  const fH = v74Home; v74Home = function () { const h = fH();
    return h.replace(/<button class="more-row" data-v74go="nav:scr:all"><span>[^<]*<\/span>/, '<button class="more-row" data-v74go="v96:library"><span>經典圖書館（' + (SCRIPTURES.length + V96_LIB.length) + ' 部）</span>'); };
  const fI = v74ItemBtn; v74ItemBtn = function (ref) { if (ref === "v96:library" || ref === "scr:all") return '<button class="kn-link" data-v74go="v96:library">經典圖書館（' + (SCRIPTURES.length + V96_LIB.length) + ' 部，' + SCRIPTURES.length + ' 部有導讀）</button>'; return fI(ref); };
})();
document.head.insertAdjacentHTML("beforeend", '<style id="v96LibCss">'
  + '.v96-lib summary{min-height:44px;display:flex;align-items:center;gap:8px;cursor:pointer}.v96-book{padding:10px 0;border-top:1px solid var(--line,#E6DCCB)}.v96-book .h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.v96-book p{margin:4px 0;font-size:14px;line-height:1.75}.v96-book small{display:block;line-height:1.6}'
  + '.v96-badge{font-size:11px;font-weight:700;color:#fff;background:#1F7A5A;border-radius:8px;padding:1px 7px}'
  + '</style>');
