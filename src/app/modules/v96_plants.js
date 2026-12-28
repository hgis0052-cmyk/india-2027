/* ===== V9.6｜神聖植物與芳香智慧專區：分類瀏覽、依行程日期看、芳香比較與世界神秘學專題的入口
   新增四種和新神祇頁相連的植物（優曇婆羅、石榴、甘蔗、芥菜）。只作文化學習，不宣稱任何療效。 */
V85_PLANTS.push(
 {id:"audumbara",zh:"優曇婆羅（聚果榕）",en:"Cluster fig",sa:"Udumbara・Audumbara",la:"Ficus racemosa",look:"果實一串串直接長在樹幹與粗枝上，成熟時由綠轉紅；樹葉橢圓、光滑。它的花藏在果實裡面，從外面看不到。",hist:"吠陀祭祀常用這種樹的木材（例如祭場裡的柱子與木勺）。因為看不見花，佛經用「優曇婆羅花」比喻極難得遇見的事，說它三千年才開一次（比喻，不是植物學事實）。",rel:"達陀特雷亞常被畫成坐在這種樹下，馬哈拉施特拉與果阿的達陀神廟旁常種著它；佛教用它比喻佛陀出世的難得。",where:"3/8–3/15 果阿的達陀神廟一帶可能看到（以現場為準）；北印度的河邊與村落也常見。",care:"果實可食，但路邊採摘的請不要直接吃。",kn:["dattatreya","buddha"],sites:[]},
 {id:"pomegranate",zh:"石榴",en:"Pomegranate",sa:"Dāḍima",la:"Punica granatum",look:"紅色的圓形果實，頂端有像王冠的花萼；裡面滿滿是一粒粒紅色的種子。",hist:"原產於伊朗一帶，很早就傳入印度。蒙兀兒的花園常種石榴；中亞與波斯藝術中也是常見的母題。",rel:"種子多，象徵多子與豐饒。佛教的鬼子母常手持石榴；日本傳說佛陀以石榴代替人肉給她。在一些印度教供奉中，石榴也是常見的水果供品。",where:"德里、齋浦爾、瓦拉納西的水果攤與果汁攤；博物館中鬼子母的雕像。",care:"現打的果汁請選擇乾淨、看得見製作過程的店家，避免加冰。",kn:["hariti"],sites:[]},
 {id:"sugarcane",zh:"甘蔗",en:"Sugarcane",sa:"Ikṣu",la:"Saccharum officinarum",look:"一節一節的高大莖稈，外皮綠、黃或紫色；路邊攤用機器壓出甘蔗汁。",hist:"印度是最早製糖的地區之一，梵文的「śarkarā」（砂礫狀的糖）一般認為是英文 sugar 的語源。粗糖（gur）至今是日常與供奉常用的甜味。",rel:"愛神迦摩的弓是甘蔗做的；女神拉莉塔（Lalitā Tripurasundarī）也手持甘蔗弓與花箭。桑托希女神的供品是粗糖與烤鷹嘴豆。",where:"北印度各城市的甘蔗汁攤（ganne kā ras）；神廟供品中的粗糖。",care:"路邊甘蔗汁常加冰塊或用未消毒的器具，腸胃敏感的話先不要喝。",kn:["kamadeva","santoshi"],sites:[]},
 {id:"mustard",zh:"芥菜（油菜花田）",en:"Mustard",sa:"Sarṣapa",la:"Brassica juncea",look:"一片片金黃色的小花，冬末春初開滿北印度的田野；種子小而圓，可以榨油。",hist:"芥菜籽油是北印度與孟加拉最常用的食用油之一；種子也是重要的香料。",rel:"北印度星期六常用芥菜籽油塗抹土星神（沙尼）的神像；春節（Vasant Pañcamī）人們穿黃色、敬拜辯才天女，黃色的田野正是春天與愛神的季節。",where:"2/25–2/28 德里往齋浦爾、阿格拉的公路兩旁（二月底可能已近收成，以實際所見為準）；星期六神廟裡的沙尼神龕。",care:"",kn:["navagrahadeva","saraswati","kamadeva"],sites:[]}
);
if (typeof KDB !== "undefined") KDB = null;
const V96_PL_GROUPS = [
  ["佛教的聖樹", ["bodhi", "sal", "ashoka"]],
  ["神廟裡的花", ["lotus", "marigold", "hibiscus", "jasmine", "ketaki"]],
  ["獻給神的葉、草、木與種子", ["bilva", "tulsi", "rudraksha", "kusha", "sandal", "audumbara"]],
  ["生活中的神聖植物", ["neem", "banyan", "mustard", "sugarcane", "pomegranate"]]
];
const V96_PL_IC = { bodhi: "🌳", sal: "🌳", ashoka: "🌳", banyan: "🌳", audumbara: "🌳", neem: "🌿", tulsi: "🌿", bilva: "🌿", kusha: "🌾", lotus: "🪷", marigold: "🌼", hibiscus: "🌺", jasmine: "🤍", ketaki: "🌾", rudraksha: "📿", sandal: "🪵", mustard: "🌼", sugarcane: "🎋", pomegranate: "🍎" };
function v96PlantDate(p) { const m = /(\d{1,2})\/(\d{1,2})/.exec(p.where || ""); return m ? ("0" + m[1]).slice(-2) + ("0" + m[2]).slice(-2) : "9999"; }
function v96PlantsPage() {
  const P = V85_PLANTS, byId = {}; P.forEach(p => byId[p.id] = p);
  const used = new Set(); V96_PL_GROUPS.forEach(g => g[1].forEach(i => used.add(i)));
  const groups = V96_PL_GROUPS.concat([["其他", P.filter(p => !used.has(p.id)).map(p => p.id)]]).filter(g => g[1].some(i => byId[i]));
  const chip = p => '<button class="v96-pl" data-v74go="b5:plant:' + esc(p.id) + '"><span aria-hidden="true">' + (V96_PL_IC[p.id] || "🌱") + '</span><b>' + esc(p.zh) + '</b><small>' + esc(p.en) + '</small></button>';
  const dated = P.filter(p => v96PlantDate(p) !== "9999").sort((a, b) => v96PlantDate(a).localeCompare(v96PlantDate(b)));
  return v74Back() + '<div class="card"><h2 style="margin:0 0 4px">神聖植物與芳香智慧專區</h2><p class="muted" style="margin:0;font-size:13px;line-height:1.7">' + P.length + ' 種在神廟、供品、佛教聖地與日常生活中常見的植物：怎麼認、歷史、宗教故事，以及這趟旅行在哪裡看得到。<b>只作文化學習，不提供任何療效或食用建議。</b></p>'
    + '<div class="row" style="margin-top:8px"><button class="kn-link" data-v74go="b5:aroma">芳香比較（檀香、茉莉等）</button><button class="kn-link" data-v74go="b5:topic:ac12">世界神秘學比較專題</button><button class="kn-link" data-v74go="academy:ac11">神聖植物與芳香智慧學院</button></div></div>'
    + groups.map(g => '<div class="card"><h3 style="margin:0 0 8px">' + esc(g[0]) + '</h3><div class="v96-pls">' + g[1].filter(i => byId[i]).map(i => chip(byId[i])).join("") + '</div></div>').join("")
    + '<details class="card"><summary><strong>依行程日期：這一路會看到哪些植物</strong></summary><ol class="v96-pdate">' + dated.map(p => '<li><button class="kn-link" data-v74go="b5:plant:' + esc(p.id) + '">' + esc(p.zh) + '</button><span>' + esc(p.where) + '</span></li>').join("") + '</ol></details>'
    + '<div class="card"><h3 style="margin:0 0 6px">提醒</h3><ul class="bv-mini"><li>寺院的聖樹（例如摩訶菩提寺的菩提樹）不要摘葉子；落葉能不能撿，以寺方規定為準。</li><li>供品攤的花與葉是給神的，買了請依現場方式供奉，不要帶進不允許的區域。</li><li>路邊的果汁、甘蔗汁常加冰塊，腸胃敏感的話先避開。</li></ul></div>';
}
(function () {
  const fV = v74Render; v74Render = function () { if (v74View === "v96:plants") return v96PlantsPage(); return fV(); };
  const fH = v74Home; v74Home = function () { const h = fH().replace(/<button class="more-row" data-v74go="b5:plant"><span>[^<]*<\/span>/, '<button class="more-row" data-v74go="v96:plants"><span>神聖植物與芳香智慧專區（' + V85_PLANTS.length + '）</span>');
    return h.replace(/<button class="more-row" data-v74go="idx:plant"><span>[^<]*<\/span>/, '<button class="more-row" data-v74go="v96:plants"><span>神聖植物與芳香智慧專區（' + V85_PLANTS.length + '）</span>'); };
  const fC = v85CollPage; v85CollPage = function (view) { return fC(view).replace("十五種在神廟、供品與佛教聖地中常見的植物", V85_PLANTS.length + " 種在神廟、供品、佛教聖地與日常生活中常見的植物"); };
  const fI = v74ItemBtn; v74ItemBtn = function (ref) { if (ref === "v96:plants") return '<button class="kn-link" data-v74go="v96:plants">神聖植物與芳香智慧專區（' + V85_PLANTS.length + '）</button>'; return fI(ref); };
  const A = ACADEMIES.find(a => a.id === "ac11"); if (A && !A.items.includes("v96:plants")) A.items.unshift("v96:plants");
})();
document.head.insertAdjacentHTML("beforeend", '<style id="v96PlCss">'
  + '.v96-pls{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}.v96-pl{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:76px;padding:10px 12px;border-radius:14px;border:1px solid var(--line,#E6DCCB);background:#FFFDF8;text-align:left;cursor:pointer}'
  + '.v96-pl span{font-size:22px;line-height:1}.v96-pl b{font-size:15px}.v96-pl small{font-size:12px;color:var(--muted,#6B5F52)}body.dark .v96-pl{background:var(--card)}'
  + '.v96-pdate{margin:6px 0 0;padding-left:20px}.v96-pdate li{margin:6px 0;line-height:1.6;font-size:14px}.v96-pdate span{display:block;color:var(--muted,#6B5F52);font-size:13px}'
  + '</style>');
/* 學習首頁的主題方塊：經典與植物改接到新的圖書館與專區，並加上世界時間軸、神祇關係圖、宗教儀式 */
(function () {
  if (typeof V81L_CATS === "undefined") return;
  V81L_CATS.forEach(c => {
    if (c[2] === "nav:scr:all") { c[1] = (SCRIPTURES.length + V96_LIB.length) + " 部，" + SCRIPTURES.length + " 部有導讀"; c[2] = "v96:library"; c[0] = "經典圖書館"; }
    if (c[2] === "academy:ac11") { c[1] = V85_PLANTS.length + " 種神聖植物與香氣"; c[2] = "v96:plants"; }
    if (c[2] === "idx:dei") c[1] = Object.keys(DEITY_PAGES).length + " 位深度頁";
  });
  const add = [["timeline", ["世界時間軸", "印度・埃及・希臘・中國", "v96:worldtl", { il: "origin" }]], ["idx:dei", ["神祇關係圖", "家族、化身與傳統", "v81:deitymap", { ph: ["deity", "vishnu"] }]], ["idx:myth", ["宗教儀式", "供燈、繞行、齋戒…", "idx:rit", { ph: ["hall", "h11"] }]]];
  add.forEach(([after, a]) => { if (V81L_CATS.some(c => c[2] === a[2])) return; const i = V81L_CATS.findIndex(c => c[2] === after); V81L_CATS.splice(i < 0 ? V81L_CATS.length : i + 1, 0, a); });
})();
