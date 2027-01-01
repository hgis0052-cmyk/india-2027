/* V11.0 行程更新：2027/3/2～3/6 依 2026/12/31 提供的「整合建議版」時間表
   ・3/2 瓦拉納西：清晨阿西河壇晨祭為第一站；拜拉瓦神廟移到上午；新增豐饒女神廟；火葬河壇移到下午；絲綢工坊不再排入
   ・3/3 鹿野苑：博物館移到上午；新增靜心與導遊交流；傳統金屬工藝市場不再排入
   ・3/4 瓦拉納西 → 伽耶 → 菩提伽耶：途中參訪伽耶的女神廟（原本在 3/6）
   ・3/5 菩提伽耶：加入摩訶菩提寺晨間靜坐（選配）與德噶寺；西藏市集不再排入
   ・3/6 王舍城・那爛陀（新）：靈鷲山、竹林精舍、那爛陀大學遺址、考古博物館、玄奘紀念館；濕婆大夜節為晚間選配
   3/7（印度航空 11:30 伽耶 → 13:20 新德里 T3）與住宿不變：瓦拉納西 3 晚、菩提伽耶 3 晚。
   兩個版本（原始版、調整版）都換成這份最新行程。原本勾選、收藏的活動會依地點搬到新的時段，舊紀錄不刪除。
   時段標記：* 核心、~ 選配，其餘為推薦、交通或休息。 */
/*@@PRIVATE?:GEO.110@@*/
const V110_ITIN = {
  d08: {
    theme: "濕婆、女神與生死輪迴",
    transport: "私人專車、古城步行｜全天中文導遊待確認",
    places: ["kashi", "annapurna", "vishalakshi", "manikarnika", "vishwanath-gali"],
    gods: ["濕婆 Shiva", "拜拉瓦 Kaal Bhairav", "豐饒女神 Annapurna", "廣目女神 Vishalakshi"],
    slots: [
      ["05:15", "飯店出發（依飯店位置及晨祭時間調整）", ""],
      ["05:30–06:30", "Assi Ghat 阿西河壇晨間祭祀（恆河文化）", "*"],
      ["06:30–07:45", "恆河日出遊船或河岸自由活動（選配；遊船未確認前以岸上活動為主）", "~"],
      ["08:00–09:00", "早餐", ""],
      ["09:15–10:15", "Kaal Bhairav 拜拉瓦神廟（黑怖畏，濕婆守護神信仰）", "*"],
      ["10:30–12:00", "Kashi Vishwanath 濕婆金廟（光明林伽；確認外國旅客入場及電子用品管制）", "*"],
      ["12:00–12:45", "Annapurna 豐饒女神廟（滋養與供養文化）", ""],
      ["12:45–14:00", "午餐", ""],
      ["14:00–15:00", "Vishalakshi 廣目女神廟（夏克提女神聖地）", "*"],
      ["15:00–16:00", "Manikarnika Ghat 瑪尼卡尼卡火葬河壇（尊重火葬儀式；不拍攝亡者與喪家）", "*"],
      ["16:00–17:00", "Vishwanath Gali 宗教街區（法器與供品；絲綢工藝不強制）", ""],
      ["17:00 以後", "自由活動、晚餐、返回飯店（夜祭不重複強制安排）", ""]
    ],
    notes: [
      "晨祭與寺廟開放時段、外國旅客參拜資格、寄物規定，請導遊出發前核實（待當地確認）",
      "恆河日出遊船尚未訂，不列為已訂；沒有訂就以河岸活動為主",
      "不強制購物：宗教街區與絲綢工藝都可以略過",
      "彈性宗教景點（不可全部排入同一天）：Durga Kund 杜爾迦女神廟、Sankat Mochan 哈努曼神廟、Tulsi Manas Temple"
    ],
    changes: ["依 12/31 最新時間表：清晨先到阿西河壇晨祭", "拜拉瓦神廟移到上午、新增豐饒女神廟", "火葬河壇移到下午；絲綢工坊不再排入"]
  },
  d09: {
    theme: "佛陀初轉法輪與佛教考古",
    transport: "私人專車、步行｜全天中文導遊待確認",
    places: ["chaukhandi", "sarnath-museum", "dhamek"],
    gods: [],
    slots: [
      ["07:30–08:30", "飯店早餐", ""],
      ["08:30–09:15", "私人專車前往鹿野苑（車程為估計）", ""],
      ["09:15–10:00", "五比丘迎佛塔 Chaukhandi Stupa（佛陀與五比丘重逢的傳統故事）", "*"],
      ["10:00–11:30", "鹿野苑考古博物館 Sarnath Archaeological Museum（阿育王獅子柱頭、初轉法輪佛像）", "*"],
      ["11:30–13:00", "Dhamek Stupa 達美克佛塔、考古遺址（初轉法輪、古代僧院）", "*"],
      ["13:00–14:00", "午餐", ""],
      ["14:00–15:30", "Mulagandha Kuti Vihara 根本香室精舍（佛陀生平壁畫）", "*"],
      ["15:30–16:30", "靜心、佛教哲學與導遊交流（自由選擇）", ""],
      ["16:30–17:15", "返回瓦拉納西", ""],
      ["晚間", "晚餐、整理行李（隔天跨城移動）", ""]
    ],
    notes: [
      "鹿野苑考古博物館一般週五休館；3/3 是週三。出發前再核對開放時間與攝影規定（待當地確認）",
      "不攀爬遺址、不觸摸文物；佛塔依順時針方向繞行",
      "若考古遺址與博物館有合併票，避免重複購買",
      "隔天清晨 05:30 退房、長途跨城，今晚先整理行李"
    ],
    changes: ["依 12/31 最新時間表：博物館移到上午", "新增午後靜心與導遊交流", "傳統金屬工藝市場不再排入"]
  },
  d10: {
    city: "瓦拉納西 → 伽耶 Gaya → 菩提伽耶 Bodh Gaya",
    theme: "女神信仰與祖先祭祀",
    transport: "跨城私人空調專車｜伽耶半天中文導遊（選配）",
    places: ["vishnupad", "phalgu", "mangala-gauri"],
    gods: ["薩蒂 Sati", "曼加拉高麗 Mangala Gauri", "迦梨 Kali（Dakshina Kali）", "毗濕奴 Vishnu"],
    slots: [
      ["05:30–06:00", "早餐、退房", ""],
      ["06:00–12:30", "私人專車前往伽耶 Gaya，途中休息（預留交通緩衝；車程為估計）", ""],
      ["12:30–13:30", "午餐", ""],
      ["13:30–14:15", "Vishnupad 毗濕奴足印神廟外觀（選配；尊重主殿入場資格）", "~"],
      ["14:15–14:45", "Phalgu River 法爾古河（選配；祖先祭祀傳統）", "~"],
      ["15:00–16:30", "Mangala Gauri 女神廟、Dakshina Kali 聖所（夏克提信仰；確切聖所待核對）", "*"],
      ["17:00–18:00", "前往菩提伽耶、飯店入住", ""],
      ["晚間", "晚餐、自由休息（不強制安排摩訶菩提寺）", ""]
    ],
    notes: [
      "跨城延誤時，先刪法爾古河與毗濕奴足印神廟外觀，優先保留兩處女神信仰場所",
      "確認女神廟開放時間、Dakshina Kali 聖所的確切位置與外國旅客參拜資格（待當地確認）",
      "毗濕奴足印神廟主殿可能限制非印度教徒進入，只看外觀即可（待當地確認）",
      "車程 6 小時多是估計值；帶水、零食與暈車藥"
    ],
    changes: ["依 12/31 最新時間表：伽耶的女神廟從 3/6 移到這天的途中", "抵達菩提伽耶後不強制參拜摩訶菩提寺"]
  },
  d11: {
    theme: "佛陀苦行、中道與成道",
    transport: "私人專車、登坡步行｜全天中文導遊待確認",
    places: ["dungeshwari", "sujata", "tergar", "mahabodhi", "great-buddha"],
    gods: [],
    slots: [
      ["06:00–06:45", "Mahabodhi Temple 摩訶菩提寺晨間靜坐（選配，自由參加）", "~"],
      ["06:45–07:30", "早餐", ""],
      ["07:30–10:00", "Dungeshwari 苦行山、苦行洞（含交通；佛陀苦行傳統、登坡步行）", "*"],
      ["10:00–11:30", "蘇嘉塔村、Sujata Stupa 蘇嘉塔佛塔（乳糜供養故事）", "*"],
      ["11:30–12:00", "Niranjana River 尼連禪河（苦行走向中道的轉折）", ""],
      ["12:00–13:00", "午餐", ""],
      ["13:00–14:00", "Tergar Monastery 德噶寺（藏傳佛教；須確認開放，關閉時改 80 英尺大佛或日本佛寺擇一）", ""],
      ["14:15–17:30", "Mahabodhi Temple 摩訶菩提寺完整朝聖（菩提樹、金剛座、成道後七週聖地）", "*"],
      ["17:30 以後", "自由靜坐、繞塔、散步、晚餐（保持彈性，不重複導覽）", ""]
    ],
    notes: [
      "苦行山要登坡：穿防滑鞋、帶水與帽子",
      "摩訶菩提寺手機與電子用品不能帶進去，入口有寄物處；安檢規定出發前再確認（待當地確認）",
      "德噶寺須確認開放；若關閉，改 80 英尺大佛或日本佛寺擇一",
      "西藏市集是季節性的，這次不排入"
    ],
    changes: ["依 12/31 最新時間表：加入清晨摩訶菩提寺靜坐（選配）", "德噶寺移到這天午後", "摩訶菩提寺下午完整朝聖"]
  },
  d12: {
    city: "王舍城 Rajgir・那爛陀 Nalanda → 菩提伽耶",
    theme: "佛陀弘法與智慧傳承",
    transport: "私人空調專車、登坡步行｜全天中文導遊待確認",
    places: ["griddhakuta", "venuvana", "nalanda", "nalanda-museum", "xuanzang"],
    gods: ["濕婆 Shiva（濕婆大夜節）"],
    slots: [
      ["05:30–06:00", "早餐盒、飯店出發", ""],
      ["06:00–08:00", "私人專車前往王舍城 Rajgir（車程為估計）", ""],
      ["08:00–10:30", "Griddhakuta 靈鷲山（佛陀弘法與大乘經典傳統；登坡步行）", "*"],
      ["10:30–11:30", "Venuvana 竹林精舍（早期僧團；時間不足則略過）", "~"],
      ["11:30–12:30", "前往那爛陀、午餐", ""],
      ["12:30–14:30", "Nalanda Mahavihara 那爛陀大學遺址（世界遺產、古代佛教教育）", "*"],
      ["14:30–15:30", "Nalanda Archaeological Museum 那爛陀考古博物館（古代佛教文物）", "*"],
      ["15:30–16:00", "Xuanzang Memorial Hall 玄奘紀念館（視開放與交通調整）", "~"],
      ["16:00–19:00", "返回菩提伽耶（預留車程、晚餐）", ""],
      ["晚間", "濕婆大夜節 Maha Shivaratri（選配；確認當地祭典，不通宵守夜）", "~"]
    ],
    notes: [
      "高強度跨城日：清晨出發、登坡步行，晚上提早休息",
      "那爛陀考古博物館一般週五休館；3/6 是週六。出發前再確認開放（待當地確認）",
      "若要參加濕婆大夜節祭典，可刪竹林精舍或玄奘紀念館",
      "3/7 11:30 伽耶起飛，今晚不要太晚睡"
    ],
    changes: ["依 12/31 最新時間表：這天改為王舍城與那爛陀（原本是伽耶與菩提伽耶各國佛寺）", "伽耶的女神廟移到 3/4；80 英尺大佛、日本佛寺改為 3/5 的備案"]
  }
};
/* 新地點（地圖導航用名稱搜尋；座標另存私人資料） */
const V110_ATTR = {
  annapurna: { zh: "豐饒女神廟", en: "Annapurna Devi Mandir", city: "瓦拉納西", mq: "Annapurna Devi Mandir Varanasi", intro: "供奉豐饒與食物女神 Annapurna 的神廟，就在濕婆金廟附近。參拜規定與開放時段請以現場為準。" },
  phalgu: { zh: "法爾古河", en: "Phalgu River", city: "伽耶", mq: "Phalgu River Vishnupad Gaya", intro: "流經伽耶的河，河岸是印度教祖先祭祀（Pind Daan）的重要地點。旱季河床常是乾的。" },
  griddhakuta: { zh: "靈鷲山", en: "Griddhakuta (Vulture Peak)", city: "王舍城", mq: "Vulture Peak Rajgir", intro: "王舍城外的山丘，佛教傳統認為佛陀常在此說法，許多大乘經典以此為說法地點。需要登坡步行。" },
  venuvana: { zh: "竹林精舍", en: "Venuvana", city: "王舍城", mq: "Venuvana Rajgir", intro: "傳統上說是摩揭陀國王頻婆娑羅獻給佛陀的竹林，被視為最早的佛教精舍之一；現在是一座有池塘的園區。" },
  nalanda: { zh: "那爛陀大學遺址", en: "Nalanda Mahavihara", city: "那爛陀", mq: "Nalanda Mahavihara archaeological site", intro: "古代佛教的大型學問寺，2016 年列入世界遺產。笈多王朝時期興建，約 1200 年前後被焚毀。" },
  "nalanda-museum": { zh: "那爛陀考古博物館", en: "Nalanda Archaeological Museum", city: "那爛陀", mq: "Nalanda Archaeological Museum", intro: "印度考古研究院（ASI）的遺址博物館，收藏那爛陀出土的佛像、銅像與印章。一般週五休館。" },
  xuanzang: { zh: "玄奘紀念館", en: "Xuanzang Memorial Hall", city: "那爛陀", mq: "Xuanzang Memorial Hall Nalanda", intro: "紀念曾在那爛陀求學與講學的玄奘，2007 年啟用，建築融合中國與印度風格。" }
};
let v110OldIds = {};
function v110Patch(d, all) {
  const P = V110_ITIN[d && d.id]; if (!P) return;
  ["theme", "transport", "city"].forEach(k => { if (P[k]) d[k] = P[k]; });
  d.slots = P.slots.map(s => s.slice());
  d.notes = P.notes.slice();
  /* V9.7 查證過的提醒（摩訶菩提寺開放時間、濕婆大夜節時段）保留 */
  if (typeof V97_NOTES !== "undefined" && /^d1[012]$/.test(d.id) && V97_NOTES[d.id] && d.notes.indexOf(V97_NOTES[d.id]) < 0) d.notes.push(V97_NOTES[d.id]);
  if (P.places) d.places = P.places.slice();
  if (P.gods) d.gods = P.gods.slice();
  if (all) d.changes = P.changes.slice();
  delete d.slotIds;
}
(function () {
  Object.keys(V110_ATTR).forEach(k => { if (!DATA.attractions[k]) DATA.attractions[k] = Object.assign({}, V110_ATTR[k]); });
  /* 記下舊時段的 ID（用來搬勾選與收藏） */
  const rem = d => { if (!d || !V110_ITIN[d.id] || !Array.isArray(d.slots) || typeof slotHash !== "function") return;
    const ids = []; const seen = {};
    d.slots.forEach(sl => { const base = "a:" + d.id + ":" + slotHash(slotCore(sl[1])); seen[base] = (seen[base] || 0) + 1; ids.push({ id: seen[base] > 1 ? base + "#" + seen[base] : base, text: String(sl[1]) }); });
    v110OldIds[d.id] = (v110OldIds[d.id] || []).concat(ids); };
  (DATA.itinerary || []).forEach(rem);
  if (typeof ITIN_OPT !== "undefined") Object.keys(V110_ITIN).forEach(k => { if (ITIN_OPT[k]) rem(Object.assign({ id: k }, ITIN_OPT[k])); });
  (DATA.itineraryOriginal || []).forEach(rem);
  (DATA.itineraryOriginal || []).forEach(d => v110Patch(d, false));
  (DATA.itinerary || []).forEach(d => v110Patch(d, true));
  if (typeof ITIN_OPT !== "undefined") Object.keys(V110_ITIN).forEach(k => { if (ITIN_OPT[k]) { const o = ITIN_OPT[k]; o.id = o.id || k; v110Patch(o, true); } });
  /* 學習資料裡「哪一天去」的對照也跟著改 */
  if (typeof V80_TEMPLES !== "undefined") V80_TEMPLES.forEach(t => { if (t && (t.id === "mangalagauri" || t.id === "vishnupad")) t.day = "d10"; if (t && t.id === "mahabodhi") t.day = "d11"; });
  if (typeof SACRED_SITES !== "undefined") SACRED_SITES.forEach(s => { if (!s || s.date !== "2027-03-06") return;
    if (s.id === "t09") { s.day = 11; s.date = "2027-03-05"; } else { s.day = 10; s.date = "2027-03-04"; } });
  if (typeof TEMPLE_GUIDES !== "undefined") Object.keys(TEMPLE_GUIDES).forEach(k => { const g = TEMPLE_GUIDES[k]; if (g && g.date === "2027-03-06") g.date = "2027-03-04"; });
  if (typeof V97_FEST !== "undefined") V97_FEST.forEach(f => { if (f[2] === "shivaratri") f[1] = "3/6（週六）：這天白天在王舍城與那爛陀，晚上回到菩提伽耶；夜間儀式列為選配，不通宵守夜。"; });
  v110Course(); v110Soul(); v110FixText();
})();

/* 舊時段的勾選與收藏：依地點搬到新的時段（只複製，不刪舊紀錄；目標已有紀錄就不動） */
function v110PlaceOf(d, text) { try { const k = v81xPlace(d, text); if (k) return k; const x = typeof v101SpotAt === "function" ? v101SpotAt(text) : null; return x && x.s ? "s:" + x.s.id : (x && x.id ? "s:" + x.id : null); } catch (e) { return null; } }
function v110MoveChecks() {
  let n = 0;
  DATA.itinerary.forEach(d => {
    const old = v110OldIds[d.id]; if (!old) return;
    const newMap = {}; d.slots.forEach((s, i) => { const p = v110PlaceOf(d, s[1]); if (p && !newMap[p]) newMap[p] = slotKey(d, i); });
    old.forEach(o => {
      const p = v110PlaceOf(d, o.text); const nk = p && newMap[p]; if (!nk || nk === o.id) return;
      ["done", "fav"].forEach(st => { const m = STATE[st]; if (m && m[o.id] && !(nk in m)) { m[nk] = m[o.id]; n++; } });
    });
  });
  return n;
}
/* 行前準備：只改還是原本預設標題的項目；新增王舍城・那爛陀的門票與包車 */
const V110_TASK_TITLE = {
  G05: ["3/2 瓦拉納西私人宗教文化導遊及日出遊船", "3/2 瓦拉納西全天中文導遊與清晨晨祭接送（日出遊船為選配，未確認前不算已訂）"],
  G07: ["3/4 瓦拉納西至菩提伽耶跨城市單程專車（不安排正式導遊）", "3/4 瓦拉納西 → 伽耶 → 菩提伽耶跨城私人空調專車；伽耶半天中文導遊（選配）"],
  G09: ["3/6 伽耶女神信仰、印度教導覽、濕婆大夜節與晚間交通", "3/6 王舍城・那爛陀全天私人空調專車與中文導遊（濕婆大夜節為晚間選配）"]
};
const V110_NEW_TASKS = [
  ["K31", "王舍城｜靈鷲山（登山步道或纜車）"], ["K32", "那爛陀｜大學遺址（ASI 門票）"], ["K33", "那爛陀｜考古博物館（一般週五休館）"], ["K34", "那爛陀｜玄奘紀念館"]
];
function v110Migrate() {
  let n = v110MoveChecks(), ch = n > 0;
  if (!STATE.itinV110 && Array.isArray(STATE.prepTasks)) {
    STATE.prepTasks.forEach(t => { const r = t && V110_TASK_TITLE[t.id]; if (r && t.title === r[0]) { t.title = r[1]; t.trip = t.trip || ""; ch = true; } });
    const has = new Set(STATE.prepTasks.map(t => t && t.id));
    if (typeof P === "function") V110_NEW_TASKS.forEach(r => { if (!has.has(r[0])) { STATE.prepTasks.push(P(r[0], "景點門票", r[1], "both", "中", "2027-02-01", "", "", { note: "價格、開放時間與購票方式尚未核實，請以官方資訊為準。", info: { web: "", free: "待核實", pass: "待核實", ticket: "待核實", reserve: "待核實", guideIncl: "待核實" } })); ch = true; } });
    STATE.itinV110 = true; ch = true;
  }
  if (ch) { try { saveState(); } catch (e) {} }
  return n;
}

/* ---- 每日課程：3/4 改為伽耶女神與祖先（沿用原本 3/6 的伽耶課程）；3/6 改為王舍城與那爛陀（新寫）；
        原本 3/4「緩衝日」的摩訶菩提寺知識點併入 3/5，不刪除 ---- */
function v110Course() {
  if (typeof DAILY_COURSE === "undefined") return;
  const C = DAILY_COURSE, o10 = C.d10, o12 = C.d12;
  if (!o10 || !o12 || C.d10_buffer) return;
  C.d10_buffer = o10;
  const n10 = JSON.parse(JSON.stringify(o12));
  n10.theme = "印度教女神信仰與祖先祭祀：途經伽耶";
  n10.items = (n10.items || []).filter(x => x.t !== "Maha Shivaratri");
  n10.items.push({ t: "Dakshina Kali 聖所", s: "最新時間表把 Dakshina Kali 聖所和 Mangala Gauri 女神廟排在同一段。", d: "確切位置、是否在同一個寺院範圍內，請導遊現場核對（待當地確認）[G]。" });
  n10.items.push({ t: "今天的行程調整", s: "依 2026/12/31 的最新時間表，伽耶的女神廟從 3/6 移到 3/4 跨城途中。", d: "跨城延誤時，先刪法爾古河與毗濕奴足印神廟外觀，女神廟優先 [G]。" });
  n10.gods = (n10.gods || []).filter(g => !/^濕婆/.test(g.n));
  n10.philosophy = "伽耶的兩個主題——祖先祭祀與女神信仰——都在回答「生命從哪裡來」：一個向上追溯祖先，一個把生命力看成神聖的母親。今天在車上與神廟之間，可以想想自己從家族承接了什麼 [G]。";
  n10.task = "在 Mangala Gauri 的山丘上，先觀察信眾怎麼獻供，再寫下一位你想感謝的家人或長輩。";
  n10.notes = "今天在伽耶的女神與祖先聖地，我最想記住的是：";
  C.d10 = n10;
  const d11 = C.d11;
  if (d11 && Array.isArray(d11.items)) {
    const have = new Set(d11.items.map(x => x.t));
    (o10.items || []).forEach(x => { if (x.t !== "緩衝日的心態" && !have.has(x.t)) d11.items.push(x); });
    const refs = new Set((d11.refs || []).map(r => r[1]));
    (o10.refs || []).forEach(r => { if (!refs.has(r[1])) (d11.refs = d11.refs || []).push(r); });
    const figs = new Set((d11.figures || []).map(f => f.n));
    (o10.figures || []).forEach(f => { if (!figs.has(f.n)) (d11.figures = d11.figures || []).push(f); });
  }
  C.d12 = {
    theme: "王舍城與那爛陀：佛陀弘法與智慧的傳承",
    history: "維基百科記載，那爛陀（Nalanda Mahavihara）由笈多王朝的鳩摩羅笈多一世（Kumaragupta I）約於 427 年建立，約 1200 年前後被 Muhammad Bakhtiyar Khalji 劫掠焚毀；遺址於 2016 年列入世界遺產 [W]。王舍城（Rajgir）是古代摩揭陀國的都城，佛教傳統認為靈鷲山是佛陀常住與說法之處 [W]。",
    items: [
      { t: "靈鷲山", s: "佛教傳統認為靈鷲山是佛陀在王舍城最常停留的地方之一。", d: "許多經典（包括幾部大乘經典）以靈鷲山為說法地點；這是經典的敘述，不是考古證據 [W]。" },
      { t: "竹林精舍", s: "比哈爾觀光局說明，竹林精舍是摩揭陀國王頻婆娑羅獻給佛陀的竹林。", d: "傳統上被視為最早的佛教精舍之一；現在是一座有池塘與竹林的園區 [B]。" },
      { t: "那爛陀的建立", s: "那爛陀約於 427 年由笈多王朝的鳩摩羅笈多一世建立。", d: "維基百科資訊欄記為 427 CE [W]。" },
      { t: "那爛陀的毀壞", s: "約 1200 年前後，那爛陀被 Muhammad Bakhtiyar Khalji 劫掠、焚毀。", d: "資訊欄用「可能」的語氣，正文寫為被焚毀；細節仍有學術討論 [W]。" },
      { t: "世界遺產", s: "那爛陀考古遺址於 2016 年列入 UNESCO 世界遺產。", d: "第 40 屆世界遺產大會，編號 1502 [W]。" },
      { t: "考古博物館", s: "那爛陀考古博物館由印度考古研究院（ASI）管理，收藏遺址出土文物。", d: "比哈爾觀光局列出 10:00–17:00、週五休館；ThePrint 報導博物館曾自 2024 年 3 月起閉館整修，之後重新開幕。出發前請再確認 [B][P]。" },
      { t: "玄奘紀念館", s: "玄奘曾在那爛陀求學與講學；紀念館於 2007 年 2 月 12 日由印度與中國的代表共同啟用。", d: "興建計畫可追溯到 1957 年；建築融合中國與印度風格 [A]。" },
      { t: "濕婆大夜節", s: "2027 年的濕婆大夜節（Maha Shivaratri）是 3 月 6 日（週六）。", d: "Drik Panchang 以新德里計算：Chaturdashi 從 3/6 中午約 12:03 開始，夜間分四個時段祭拜。行程只列為晚間選配，不通宵守夜 [D]。" }
    ],
    gods: [{ n: "佛陀（Buddha）", d: "在王舍城弘法、在靈鷲山說法的傳統敘述 [W]。" }, { n: "濕婆（Shiva）", d: "濕婆大夜節的主神，與 Day 08 的濕婆金廟相呼應 [D]。" }],
    figures: [{ n: "頻婆娑羅王（Bimbisara）", d: "摩揭陀國王，傳統上獻竹林精舍給佛陀 [B]。" }, { n: "鳩摩羅笈多一世（Kumaragupta I）", d: "笈多王朝君主，建立那爛陀 [W]。" }, { n: "玄奘（Xuanzang）", d: "7 世紀到那爛陀求學並講學的中國僧人 [A]。" }],
    myth: { t: "靈鷲山與經典的「說法地點」", b: "不少大乘經典的開頭寫佛陀住在王舍城耆闍崛山（即靈鷲山）。這是經典的敘事框架；這些經典何時成書，學界另有研究。請把宗教敘述與文獻史分開看 [W][G]。" },
    artifacts: [{ n: "那爛陀的僧院與寺廟遺跡", d: "紅磚建造的僧房、庭院與佛塔遺跡 [W]。" }, { n: "博物館的佛像、銅像與印章", d: "以現場展示為準 [G]。" }],
    philosophy: "那爛陀以辯論與研讀聞名。今天的問題是：知識怎樣才會變成智慧？佛教常說聞、思、修——聽聞、思考、實踐三個步驟 [G]。",
    architecture: "那爛陀的僧院以紅磚建造，一排排僧房圍繞中庭，旁邊是供奉佛像的寺廟；可以觀察「住、學、拜」三種空間怎麼排在一起 [G]。",
    task: "在那爛陀的僧房遺跡前，寫下：如果我在這裡讀書一年，最想學什麼？",
    guide: [["那爛陀的學生從哪些地方來？", "Where did Nalanda's students come from?"], ["那爛陀除了佛學，還教哪些科目？", "Besides Buddhism, what subjects were taught at Nalanda?"], ["靈鷲山上哪一處被認為是佛陀說法的地方？", "Where on Vulture Peak is the Buddha said to have taught?"]],
    quiz: [["那爛陀約於哪一年建立？", "約 427 年，笈多王朝鳩摩羅笈多一世。", "[W]"], ["那爛陀遺址何時列入世界遺產？", "2016 年。", "[W]"], ["2027 年濕婆大夜節是哪一天？", "3 月 6 日。", "[D]"]],
    notes: "今天在靈鷲山與那爛陀，我最想記住的是：",
    refs: [["Nalanda mahavihara（維基百科）", "https://en.wikipedia.org/wiki/Nalanda_mahavihara", "[W] 已核對：建立年代、毀壞、世界遺產年份"], ["Vulture Peak（維基百科）", "https://en.wikipedia.org/wiki/Vulture_Peak", "[W] 已核對"],
      ["比哈爾觀光局｜Venuvan", "https://tourism.bihar.gov.in/en/destinations/nalanda/venuvan", "[B] 已核對"], ["比哈爾觀光局｜Nalanda", "https://tourism.bihar.gov.in/en/destinations/nalanda", "[B] 已核對：博物館週五休館"],
      ["ThePrint｜Nalanda Museum", "https://theprint.in/ground-reports/new-nalanda-museum/2929522/", "[P] 已核對：2024 年 3 月起閉館整修"],
      ["Google Arts & Culture｜Xuanzang Memorial", "https://artsandculture.google.com/story/-gXx1Bey76EHJA", "[A] 已核對：2007 年 2 月 12 日啟用"],
      ["Drik Panchang｜2027 Maha Shivaratri", "https://www.drikpanchang.com/festivals/maha-shivaratri/maha-shivaratri-date-time.html", "[D] 已核對：2027 年 3 月 6 日"]]
  };
}
/* ---- 22 天覺醒旅程：3/3～3/6 的文字跟著新行程改 ---- */
function v110Soul() {
  if (typeof SOUL_JOURNEY === "undefined" || !Array.isArray(SOUL_JOURNEY.days)) return;
  const D = n => SOUL_JOURNEY.days.find(x => x && x.n === n);
  const d9 = D(9), d10 = D(10), d11 = D(11), d12 = D(12);
  if (d9) d9.next = "明天清晨出發，途經伽耶的女神廟與祖先祭祀之地，傍晚抵達菩提伽耶。";
  if (d10) Object.assign(d10, { title: "生命的根源", place: "瓦拉納西 → 伽耶：Mangala Gauri 女神廟、Dakshina Kali 聖所（待核對）、毗濕奴足印神廟外觀、法爾古河 → 菩提伽耶",
    today: "今天大半天在車上，下午才到伽耶。伽耶的人在河邊為祖先獻上飯糰，山丘上的女神廟把生命力看成神聖的母親。今天的問題是：我的生命從哪裡來？家族給了我什麼，我又想把什麼傳下去？長途車程也是一段靜默，讓前兩天的生死與佛法慢慢落定。",
    prev: "昨天聽見佛陀對苦的分析，今天回到更古老的問題：生命從哪裡來。",
    next: "明天在菩提伽耶，走進佛陀苦行與覺悟的現場。",
    whole: "女神與祖先的主題，與 Day 02 的迦梨女神、Day 08 的廣目女神相呼應；也是進入菩提伽耶之前的過渡。" });
  if (d11) Object.assign(d11, { prev: "昨天在伽耶面對女神與祖先，今天走進佛陀苦行與覺悟的現場。", next: "明天到王舍城與那爛陀，看佛陀的教導怎麼變成僧團與大學；晚上是濕婆大夜節。" });
  if (typeof DAILY_PRACTICE !== "undefined" && DAILY_PRACTICE[11] && DAILY_PRACTICE[11].title === "女神與濕婆的一天") Object.assign(DAILY_PRACTICE[11], { title: "把一個觀念帶回生活",
    three: "早上出發前，兩人互問一句：今天最想弄懂的是什麼？",
    ten: "晚上用十分鐘輪流各說五分鐘：今天在靈鷲山或那爛陀，哪一個觀念最想帶回生活、打算怎麼做。聽的人只聽，不打斷，最後說一句「謝謝你告訴我」。",
    where: "回程車上、飯店", note: "靈鷲山頂常有朝聖團誦經，靜坐時不要佔用他們的位置。" });
  if (typeof DAILY_ALCHEMY !== "undefined") {
    if (DAILY_ALCHEMY[9] && /緩衝日/.test(DAILY_ALCHEMY[9].link)) DAILY_ALCHEMY[9].link = "在白化與後來的階段之間，文獻描述一個五彩紛呈的過渡。長途車程加上伽耶的女神與祖先，各種感受可能同時浮現，不必急著整理它們。";
    if (DAILY_ALCHEMY[11] && /伽耶/.test(DAILY_ALCHEMY[11].link)) DAILY_ALCHEMY[11].link = "硫是主動與熱，汞是流動與接受。白天在那爛陀是「學」與「悟」的對照；晚上的濕婆大夜節，則可以對照濕婆與夏克提、靜止與創造這一組互補。";
  }
  if (d12) Object.assign(d12, { title: "智慧的傳承", place: "王舍城：靈鷲山、竹林精舍；那爛陀大學遺址與考古博物館、玄奘紀念館；晚間濕婆大夜節（2027/3/6，選配）",
    today: "佛陀覺悟之後，用四十多年在各地說法；王舍城的靈鷲山與竹林精舍，是傳統上他最常停留的地方。幾百年後，那爛陀成為亞洲各地學僧求學的大學，玄奘也在這裡讀書、講學。今天的問題是：知道一件事，和活出一件事，差在哪裡？晚上的濕婆大夜節是守候與內省的夜晚，可以選擇短暫參與，不必守夜。",
    prev: "昨天在菩提樹下看見覺悟，今天看覺悟怎麼被教、被學、被傳下去。",
    next: "明天離開菩提伽耶，把北印度的學習一起帶上飛機。",
    whole: "第四階段的收束：從覺悟（Day 11）到傳承（Day 12）。濕婆大夜節與 Day 08 的濕婆金廟相呼應。" });
}
/* ---- 學習內容裡提到「3/6 伽耶」「Day 12 伽耶」的地方，改成 3/4、Day 10 ---- */
/* 用函式回傳，避免在上方初始化時還沒宣告（const 暫時性死區） */
function v110Fix2() { return [
  ["Day 12 在伽耶的 Mangala Gauri 薩蒂女神廟，以及當晚可能的濕婆大夜節，正好把薩蒂、帕爾瓦蒂與濕婆的故事放在同一天。可以在那天互相問一個問題", "Day 10 在伽耶的 Mangala Gauri 薩蒂女神廟，和 Day 12 晚上的濕婆大夜節（選配），把薩蒂、帕爾瓦蒂與濕婆的故事串在同一段旅程裡。可以在這兩天互相問一個問題"],
  ["Day 12 伽耶：濕婆與夏克提", "Day 10 伽耶：女神信仰；Day 12 晚間：濕婆大夜節"],
  ["與 Day 12 的「靜止與創造」相呼應。", "與 Day 10 伽耶的女神信仰、Day 12 晚上的濕婆大夜節相呼應。"],
  ["Day 12 伽耶：靜止與創造的力量", "Day 10 伽耶：女神與祖先；Day 12 晚間：濕婆大夜節"],
  ["Day 12 在菩提伽耶會經過日本寺、泰國寺、不丹寺與藏傳的德噶寺院。", "Day 11 在菩提伽耶會參訪藏傳的德噶寺院（若關閉，改 80 英尺大佛或日本佛寺擇一），其他各國佛寺是彈性參訪。"],
  ["Day 12 伽耶：濕婆大夜節（日期待核實）", "Day 12 晚間：濕婆大夜節（2027/3/6，選配）"],
  ["Day 12 伽耶：濕婆大夜節（日期與儀式待核實）", "Day 12 晚間：濕婆大夜節（2027/3/6，選配；儀式待當地確認）"],
  ["Day 12 各國佛寺、德噶寺院", "Day 11 德噶寺院、各國佛寺（彈性）"],
  ["濕婆大夜節 2027 年約在 3/6 前後（日期與儀式時段待出發前核實），當天你們在伽耶。", "濕婆大夜節 2027 年是 3/6（Drik Panchang 以新德里計算）；這天白天在王舍城與那爛陀，晚上回到菩提伽耶，夜間儀式是選配。"],
  ["3/6 菩提伽耶的 80 英尺大佛與德噶寺：日本大乘與藏傳佛教的寺院", "3/5 菩提伽耶的德噶寺（若關閉，改 80 英尺大佛或日本佛寺）：藏傳與日本大乘佛教的寺院"],
  ["3/5–3/6 菩提伽耶的藏傳寺院（德噶寺等）", "3/5 菩提伽耶的藏傳寺院（德噶寺等）"],
  ["3/6 不在祖先雙週，但平日也常有家屬前來。", "3/4 不在祖先雙週，但平日也常有家屬前來。"]
]; }
function v110Fix(s) {
  if (typeof s !== "string" || !/伽耶|吉祥高麗|毗濕奴足印|Day 12|3\/6/.test(s)) return s;
  v110Fix2().forEach(([a, b]) => { if (s.indexOf(a) > -1) s = s.split(a).join(b); });
  return s.replace(/3\/6( ?)(伽耶|吉祥高麗女神廟|毗濕奴足印|在伽耶)/g, "3/4$1$2").replace(/Day 12( ?)(的)?(伽耶|在伽耶|薩蒂女神廟|的薩蒂女神)/g, "Day 10$1$2$3")
    .replace(/Mangala Gauri（Day 12）/g, "Mangala Gauri（Day 10）").replace(/在 Day 12 看見平日的供養/g, "在 Day 10 看見平日的供養").replace(/Day 12 在伽耶/g, "Day 10 在伽耶")
    .replace(/Day 12 菩提伽耶：(日本佛寺與各國佛寺|各國佛寺)/g, "Day 11 菩提伽耶：$1（彈性）").replace(/伽耶（3\/6）/g, "伽耶（3/4）").replace(/3\/4 伽耶：上午/g, "3/4 伽耶：下午");
}
function v110Walk(o, depth, seen) {
  if (!o || typeof o !== "object" || depth > 8 || seen.has(o) || o instanceof RegExp) return; seen.add(o);
  Object.keys(o).forEach(k => { const v = o[k]; if (typeof v === "string") { const w = v110Fix(v); if (w !== v) { o[k] = w; v110Walk.n = (v110Walk.n || 0) + 1; } } else if (v && typeof v === "object") v110Walk(v, depth + 1, seen); });
}
function v110FixText() {
  const seen = new Set();
  [typeof SCRIPTURES !== "undefined" ? SCRIPTURES : null, typeof SOUL_SYSTEMS_B !== "undefined" ? SOUL_SYSTEMS_B : null, typeof SOUL_SYSTEMS_C !== "undefined" ? SOUL_SYSTEMS_C : null,
   typeof SOUL_SYSTEMS_E !== "undefined" ? SOUL_SYSTEMS_E : null, typeof SOUL_SYSTEMS_F !== "undefined" ? SOUL_SYSTEMS_F : null, typeof DEITY_PAGES !== "undefined" ? DEITY_PAGES : null,
   typeof MYTHS !== "undefined" ? MYTHS : null, typeof PHIL_TOPIC !== "undefined" ? PHIL_TOPIC : null, typeof RITUALS !== "undefined" ? RITUALS : null,
   typeof V85_PLANTS !== "undefined" ? V85_PLANTS : null, typeof V85_IMPS !== "undefined" ? V85_IMPS : null, typeof TL_FULL !== "undefined" ? TL_FULL : null,
   typeof TL_FULL_KN !== "undefined" ? TL_FULL_KN : null, typeof HOTSPOTS !== "undefined" ? HOTSPOTS : null, typeof KN_LINKS !== "undefined" ? KN_LINKS : null,
   typeof KDB_EDGES !== "undefined" ? KDB_EDGES : null, typeof V80_TEMPLES !== "undefined" ? V80_TEMPLES : null, typeof TEMPLE_GUIDES !== "undefined" ? TEMPLE_GUIDES : null,
   typeof DAILY_COURSE !== "undefined" ? DAILY_COURSE : null, typeof SACRED_SITES !== "undefined" ? SACRED_SITES : null,
   typeof SOUL_SYSTEMS !== "undefined" ? SOUL_SYSTEMS : null, typeof SOUL_JOURNEY !== "undefined" ? SOUL_JOURNEY : null, typeof SOUL_EXT !== "undefined" ? SOUL_EXT : null,
   typeof DAILY_COURSE_B4 !== "undefined" ? DAILY_COURSE_B4 : null, typeof DEITY_FACETS !== "undefined" ? DEITY_FACETS : null, typeof V74B2_OWN !== "undefined" ? V74B2_OWN : null,
   typeof BUDDHA_SITES !== "undefined" ? BUDDHA_SITES : null, typeof BUDDHA_TRADITIONS !== "undefined" ? BUDDHA_TRADITIONS : null, typeof V80_SLIDES !== "undefined" ? V80_SLIDES : null,
   typeof V85_MAP !== "undefined" ? V85_MAP : null, typeof V97_CHECKS !== "undefined" ? V97_CHECKS : null]
   .forEach(o => { try { v110Walk(o, 0, seen); } catch (e) {} });
}
/* 雲端資料載入後執行（和 V10.0 航班一樣掛在聯絡人整理之後） */
(function () { if (typeof contactsMigrateV80 !== "function") return; const fM = contactsMigrateV80; contactsMigrateV80 = function () { const r = fM.apply(this, arguments); try { v110Migrate(); } catch (e) { console.warn("v110", e); } return r; }; })();
