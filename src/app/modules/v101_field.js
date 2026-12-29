/* V10.1 今日探險：依地點類型的現場模式＋機場、車站、飯店導航
   1. 景點對應改為「文字裡最先出現的地點」：修正 3/1 月光花園被導到泰姬瑪哈陵、3/3 五比丘迎佛塔被導到達美克佛塔
   2. 沒有景點資料的地點（錫克教金頂神廟、Assi Ghat、Kaal Bhairav、日本佛寺……）補上導航地點
   3. 機場、火車站、飯店：時間軸多一個「機場現場／車站現場／飯店資訊」；裡面有今天的航班或火車、給司機看的英文地址、出發前檢查（可勾選、會同步）、今日文件、導航
   4. 景點現場模式依類型換第一區：宗教場所＝參拜規則；古蹟＝入場提醒；河壇＝安全與禮節；市集＝議價與安全；工坊、博物館、戶外各有提醒；問導遊的問題也依類型
   5. 住宿還沒確定（候選、待確認、果阿度假村）時不產生導航，不會導到錯的地方
   一般提醒只寫通用做法，各地實際規定以現場告示與官方公告為準；不產生電話、姓名或訂位代號。 */

/* ---------- 導航地點：沒有景點資料的地點與交通樞紐 ---------- */
const V101_SPOTS = [
  { id: "bangla", re: /Bangla Sahib/, zh: "錫克教金頂神廟", en: "Gurudwara Bangla Sahib", mq: "Gurudwara Bangla Sahib New Delhi", type: "temple" },
  { id: "lalmandir", re: /Lal Mandir/, zh: "耆那教紅廟", en: "Shri Digambar Jain Lal Mandir", mq: "Shri Digambar Jain Lal Mandir Chandni Chowk Delhi", type: "temple" },
  { id: "jalmahal", re: /Jal Mahal/, zh: "水之宮", en: "Jal Mahal", mq: "Jal Mahal Jaipur", type: "heritage" },
  { id: "govind", re: /Govind Dev Ji/, zh: "Govind Dev Ji 克里希納神廟", en: "Govind Dev Ji Temple", mq: "Govind Dev Ji Temple Jaipur", type: "temple" },
  { id: "harshat", re: /Harshat Mata/, zh: "Harshat Mata 女神廟", en: "Harshat Mata Temple", mq: "Harshat Mata Temple Abhaneri", type: "temple" },
  { id: "chishti", re: /Salim Chishti/, zh: "蘇菲聖人陵墓", en: "Tomb of Salim Chishti", mq: "Tomb of Salim Chishti Fatehpur Sikri", type: "temple" },
  { id: "buland", re: /Buland Darwaza/, zh: "勝利之門", en: "Buland Darwaza", mq: "Buland Darwaza Fatehpur Sikri", type: "heritage" },
  { id: "ghatwalk", re: /恆河河壇初探/, zh: "恆河河壇", en: "Dashashwamedh Ghat", mq: "Dashashwamedh Ghat Varanasi", type: "ghat" },
  { id: "boat", re: /恆河日出.*遊船/, zh: "恆河日出遊船", en: "Ganges sunrise boat ride", mq: null, type: "ghat" },
  { id: "assi", re: /Assi Ghat/, zh: "阿西河壇", en: "Assi Ghat", mq: "Assi Ghat Varanasi", type: "ghat" },
  { id: "kaal", re: /Kaal Bhairav/, zh: "黑怖畏神廟", en: "Kaal Bhairav Temple", mq: "Kaal Bhairav Temple Varanasi", type: "temple" },
  { id: "sarnathruins", re: /Sarnath Archaeological Ruins/, zh: "鹿野苑考古遺址", en: "Sarnath Archaeological Site", mq: "Sarnath Archaeological Site", type: "heritage" },
  { id: "mulagandha", re: /Mulagandha Kuti/, zh: "根本香室寺", en: "Mulagandha Kuti Vihar", mq: "Mulagandha Kuti Vihar Sarnath", type: "temple" },
  { id: "niranjana", re: /Niranjana River|尼連禪河/, zh: "尼連禪河", en: "Niranjana (Phalgu) River", mq: "Niranjana River Bodh Gaya", type: "nature" },
  { id: "bodhitree", re: /Bodhi Tree|Vajrasana/, zh: "菩提樹與金剛座", en: "Bodhi Tree, Mahabodhi Temple", mq: "Mahabodhi Temple Bodh Gaya", type: "temple" },
  { id: "seven", re: /成道後七處聖地/, zh: "佛陀成道後七處聖地", en: "Seven sacred spots, Mahabodhi Temple", mq: "Mahabodhi Temple Bodh Gaya", type: "temple" },
  { id: "japanese", re: /日本佛寺/, zh: "日本佛寺（印度山日本寺）", en: "Indosan Nippon Japanese Temple", mq: "Indosan Nippon Japanese Temple Bodh Gaya", type: "temple" },
  { id: "bhutan", re: /不丹佛寺|泰國佛寺/, zh: "不丹佛寺或泰國佛寺", en: "Royal Bhutan Monastery / Wat Thai Bodhgaya", mq: "Royal Bhutan Monastery Bodh Gaya", alt: ["泰國佛寺", "Wat Thai Buddhagaya Bodh Gaya"], type: "temple" }
];
const V101_HUBS = {
  tpe2: { zh: "桃園國際機場 第二航廈", en: "Taiwan Taoyuan International Airport — Terminal 2", mq: "Taoyuan International Airport Terminal 2", kind: "airport" },
  del3: { zh: "德里英迪拉甘地國際機場 T3", en: "Indira Gandhi International Airport — Terminal 3 (T3), New Delhi", mq: "Indira Gandhi International Airport Terminal 3", kind: "airport" },
  del1: { zh: "德里英迪拉甘地國際機場 T1（國內線）", en: "Indira Gandhi International Airport — Terminal 1 (Domestic), New Delhi", mq: "Indira Gandhi International Airport Terminal 1", kind: "airport" },
  gay: { zh: "伽耶機場", en: "Gaya Airport (GAY), Bodh Gaya, Bihar", mq: "Gaya Airport", kind: "airport" },
  gox: { zh: "果阿 Manohar 國際機場（Mopa）", en: "Manohar International Airport (GOX), Mopa, Goa", mq: "Manohar International Airport Mopa Goa", kind: "airport" },
  agc: { zh: "阿格拉 Agra Cantt 火車站", en: "Agra Cantt Railway Station (AGC), Agra", mq: "Agra Cantt Railway Station", kind: "station" },
  bsbs: { zh: "瓦拉納西 Banaras 火車站", en: "Banaras Railway Station (BSBS), Varanasi", mq: "Banaras Railway Station Varanasi", kind: "station" }
};
const V101_TYPE = {
  temple: { label: "宗教場所", sec: "進門前：參拜規則", tips: ["鞋子通常要在門口脫下；記住寄放處，或帶一個可裝鞋的袋子", "穿著遮住肩膀與膝蓋；可以帶一條披巾", "部分印度教與耆那教寺廟不能帶皮革製品（皮帶、皮包）入內", "神像與儀式通常不拍照；拍之前先看告示或問工作人員", "繞行聖物或佛塔時依順時針方向"],
    ask: ["這裡供奉的主神是誰？有什麼故事？", "當地人通常怎麼參拜？", "這裡最重要的節日是什麼？"] },
  heritage: { label: "古蹟", sec: "入場前：參觀提醒", tips: ["門票與開放時間以官方公告為準；外國旅客票價通常較高", "帶水、帽子與防曬，古蹟內遮蔭少", "可能有安檢，避免帶大型背包、刀具與無人機", "主動上前的「導遊」先問清楚價格，以及是不是官方導遊", "台階與石板地多，穿好走的鞋"],
    ask: ["這裡是哪個朝代、為了什麼而建？", "最值得看的細節在哪裡？", "建築裡有哪些印度教與伊斯蘭風格的融合？"] },
  ghat: { label: "河壇與恆河", sec: "河壇現場：安全與禮節", tips: ["河壇台階潮濕濕滑，走路放慢", "搭船一定穿救生衣，上船前先談好價格與時間", "火葬河壇不拍攝火化中的亡者及家屬", "有人上前點祝福或戴花環，之後可能要求捐獻；不想要就微笑婉拒", "人多的時候，包包背在前面"],
    ask: ["這個河壇有什麼故事？", "每天什麼時候最熱鬧？當地人來這裡做什麼？", "恆河在印度教裡代表什麼？"] },
  market: { label: "市集", sec: "逛市集：議價與安全", tips: ["先問價再還價；不想買就直接說「不用了，謝謝」", "準備小額現金，大鈔可能找不開", "手機和錢包放前面口袋或斜背包", "刷卡前確認金額與幣別，保留收據", "有人熱情帶路去「朋友的店」，可以婉拒"],
    ask: ["這裡最有名的是什麼商品？", "怎麼分辨手工品與機器製品？", "合理的價格大概是多少？"] },
  workshop: { label: "工坊", sec: "工坊參觀：不強迫購物", tips: ["參觀不等於一定要買，不想買就直接說", "價格先問清楚是盧比還是美元、含不含運費", "刷卡前確認金額與幣別，保留收據", "要寄回台灣的商品，問清楚運送方式、時間與保險"],
    ask: ["這項工藝要學多久？", "一件作品要做多久？", "怎麼分辨手工與機器製作？"] },
  museum: { label: "博物館", sec: "入館提醒", tips: ["先確認休館日與開放時間", "大型包包可能要寄放", "館內能不能拍照，依現場告示"],
    ask: ["館內最重要的三件文物是什麼？", "這件文物是在哪裡發現的？"] },
  nature: { label: "戶外", sec: "戶外：防曬與安全", tips: ["帶水、帽子與防曬", "河邊、水邊注意腳下", "黃昏蚊子多，可以帶防蚊液"],
    ask: ["這裡和佛陀或當地故事有什麼關係？", "什麼季節最美？"] },
  class: { label: "課程體驗", sec: "課程提醒", tips: ["先確認上課時間、地點與費用", "穿方便活動的衣服"], ask: ["這個練習最重要的是什麼？"] }
};

function v101HotelReal(h) { return !!(h && h.en && !/candidate|TBC|待確認|候選/i.test(h.en + " " + (h.zh || "")) && !/^Goa resort/i.test(h.en)); }
function v101SpotAt(text) { const t = String(text || ""); let best = null, bp = 1e9; V101_SPOTS.forEach(s => { const m = s.re.exec(t); if (m && m.index < bp) { bp = m.index; best = s; } }); return best ? { s: best, p: bp } : null; }

/* 景點對應：取文字裡最先出現的景點；如果沒有景點資料的地點出現得更早，就不對應景點 */
function v81xPlace(d, text) {
  const t = String(text || ""), tl = t.toLowerCase();
  const pos = (k, zhOnly) => { const a = DATA.attractions[k]; if (!a) return -1; let p = -1;
    if (a.zh && a.zh.length >= (zhOnly ? 3 : 2)) { const i = t.indexOf(a.zh); if (i > -1) p = i; }
    if (!zhOnly) { const en = String(a.en || "").toLowerCase(); if (en.length >= 6) { const i = tl.indexOf(en); if (i > -1 && (p < 0 || i < p)) p = i; } }
    return p; };
  const best = (list, zhOnly) => { let bk = null, bp = 1e9; list.forEach(k => { const p = pos(k, zhOnly); if (p > -1 && p < bp) { bp = p; bk = k; } }); return bk ? { k: bk, p: bp } : null; };
  const own = best((d && d.places) || [], false) || best(Object.keys(DATA.attractions), true);
  if (!own) return null;
  const x = v101SpotAt(t); if (x && x.p < own.p) return null;
  return own.k;
}

function v101HubOf(code, term) { return code === "TPE" ? "tpe2" : code === "GAY" ? "gay" : code === "GOX" ? "gox" : code === "DEL" ? (/T1/.test(term || "") ? "del1" : "del3") : null; }
function v101FlightsOn(d) { const md = u85Md(d.date);
  return FLIGHTS_V72.filter(f => f.date ? f.date === d.date : new RegExp("^\\d{4}/" + md.replace("/", "/") + "\\s").test(f.dateLabel || "")); }
function v101DayFlight(d) { return v101FlightsOn(d).find(f => d.slots.some(s => String(s[1]).indexOf(f.no) > -1)) || null; }
function v101PrevHotel(d) { const i = DATA.itinerary.findIndex(x => x.id === d.id); const p = i > 0 ? DATA.itinerary[i - 1] : null; return p ? u85Hotel(p) : null; }

/* 交通樞紐與飯店：依活動文字判斷 */
function v101Hub(d, text) {
  const t = String(text || ""); if (!d || !t) return null;
  const F = FLIGHTS_V72.find(f => f.no && t.indexOf(f.no) > -1);
  if (F) { const h = v101HubOf(F.dep.code, F.dep.term); return h ? { hub: h, kind: F.dep.code === "TPE" || F.arr.code === "TPE" ? "depart-intl" : "depart-dom", f: F } : null; }
  if (/桃園國際機場/.test(t)) return { hub: "tpe2", kind: "depart-intl" };
  if (/入境、領取行李|印度入境/.test(t)) return { hub: "del3", kind: "arrive-intl" };
  if (/到 T3|T3 長榮櫃台|T3 重新報到/.test(t)) return { hub: "del3", kind: /領取行李/.test(t) ? "transfer" : "depart-intl" };
  if (/^領取行李/.test(t)) { const f = v101DayFlight(d); const h = f ? v101HubOf(f.arr.code, f.arr.term) : null; return h ? { hub: h, kind: "arrive-dom", f, hotel: u85Hotel(d) } : null; }
  if (/德里機場 T1/.test(t)) return { hub: "del1", kind: "depart-dom" };
  if (/伽耶機場|Gaya Airport/.test(t)) return { hub: "gay", kind: "depart-dom" };
  if (/前往果阿 Mopa 機場/.test(t)) return { hub: "gox", kind: "depart-dom" };
  if (/機場報到、托運及安檢/.test(t)) { const f = v101DayFlight(d); const h = f ? v101HubOf(f.dep.code, f.dep.term) : null; return h ? { hub: h, kind: "depart-dom", f } : null; }
  if (/Agra Cantt|AGC/.test(t)) return { hub: "agc", kind: "depart-train" };
  if (/車站接送/.test(t)) return { hub: "bsbs", kind: "arrive-train", hotel: u85Hotel(d) };
  if (/退房/.test(t)) return { hotel: v101PrevHotel(d), kind: "checkout" };
  if (/飯店入住|入住、/.test(t)) return { hotel: u85Hotel(d), kind: "checkin" };
  if (/返回飯店/.test(t)) return { hotel: u85Hotel(d), kind: "hotel" };
  return null;
}
function v101HotelNav(h, d) { return v101HotelReal(h) ? navUrl(h.en + " " + (h.city || d.city || "")) : null; }

/* 一個活動對應到的導航與按鈕 */
function v101Info(d, text) {
  const H = v101Hub(d, text);
  if (H) {
    const hub = H.hub ? V101_HUBS[H.hub] : null;
    const toHotel = H.kind === "arrive-dom" || H.kind === "arrive-train" || /^(checkin|hotel)$/.test(H.kind);
    const nav = toHotel ? v101HotelNav(H.hotel, d) : (hub ? navUrl(hub.mq) : null);
    const btn = hub ? (hub.kind === "station" ? "車站現場" : "機場現場") : "飯店資訊";
    const title = hub ? hub.zh : (H.hotel ? H.hotel.zh : "今晚住宿");
    return { hub: H, nav, btn, title, sub: hub ? hub.en : (H.hotel && v101HotelReal(H.hotel) ? H.hotel.en : "住宿還沒確定"), navLabel: toHotel ? "導航到飯店" : "導航" };
  }
  const x = v101SpotAt(text); if (!x) return null;
  if (v81xPlace(d, text)) return null; /* 有景點資料的，維持原本的導航 */
  return { spot: x.s, nav: x.s.mq ? navUrl(x.s.mq) : null, alt: x.s.alt ? [x.s.alt[0], navUrl(x.s.alt[1])] : null, btn: "現場參觀", title: x.s.zh, sub: x.s.en, navLabel: "導航" };
}

/* 下一站導航：景點 → 其他地點、機場、車站 → 飯店（確定的才有） */
function u85NavFor(d, text) {
  const k = text ? v81xPlace(d, text) : null; const a = k ? DATA.attractions[k] : null; if (a && (a.mq || a.en)) return navUrl(a.mq || a.en);
  const x = text ? v101Info(d, text) : null; if (x && x.nav) return x.nav;
  if (/飯店|入住|返回飯店|度假村/.test(String(text || ""))) { const h = u85Hotel(d); return v101HotelNav(h, d); }
  return null;
}
function v98Next() { const today = todayIndia(), d = DATA.itinerary.find(x => x.date === today); if (!d) return null;
  const cn = v80CurNext(d, d.date); if (!cn || !cn.nxt) return { done: true };
  return { name: v81xSplit(cn.nxt.text).name, time: p0TimeLabel(cn.nxt), url: u85NavFor(d, cn.nxt.text) }; }

/* 地點類型 */
function v101Type(k, text) {
  const a = k ? DATA.attractions[k] : null, s = (a ? a.zh + " " + a.en + " " : "") + String(text || "");
  const sp = !k ? v101SpotAt(text) : null; if (sp) return sp.s.type;
  if (/Ghat|河壇|恆河|Aarti|遊船/.test(s)) return "ghat";
  if (/Workshop|工坊/.test(s)) return "workshop";
  if (/Museum|博物館/.test(s)) return "museum";
  if (/Bazaar|市集|市場|Market|Chowk|Gali|Connaught|廣場/.test(s)) return "market";
  if (/Temple|Mandir|Masjid|Gurudwara|Monastery|Vihara|Stupa|佛塔|佛寺|寺院|神廟|清真寺|教堂|Church|Cathedral|Basilica|Buddha|大佛|Shrine/.test(s) || (typeof v81xSite === "function" && v81xSite(k, text))) return "temple";
  if (/Class|課程|體驗|Music/.test(s)) return "class";
  if (/Beach|海灘|Falls|瀑布|Sanctuary|保護區|Plantation|農園|River|Bagh|花園/.test(s)) return "nature";
  return "heritage";
}

/* ---------- 現場模式：景點依類型換內容 ---------- */
(function () {
  const fC = u85Ctx;
  u85Ctx = function (d, key, text, k) {
    const c = fC(d, key, text, k);
    const H = v101Hub(d, text);
    if (H) { c.hub = H; c.nk = "hub:" + (H.hub || ("hotel:" + ((H.hotel && H.hotel.id) || d.id))) + ":" + d.id; }
    else c.type = v101Type(k, text);
    c.info = v101Info(d, text);
    return c;
  };
  const fV = u85VisitHtml;
  u85VisitHtml = function (c) {
    if (c.hub) return v101HubHtml(c);
    const h = fV(c);
    try { return v101Retype(h, c); } catch (e) { console.warn("v101", e); return h; }
  };
})();

function v101Tools(c) {
  const ty = c.type, nav = c.a && (c.a.mq || c.a.en) ? navUrl(c.a.mq || c.a.en) : (c.info && c.info.nav) || null;
  const b = [];
  if (nav) b.push('<a class="v80-a" href="' + esc(nav) + '" target="_blank" rel="noopener">導航到這裡</a>');
  if (c.info && c.info.alt) b.push('<a class="v80-a" href="' + esc(c.info.alt[1]) + '" target="_blank" rel="noopener">導航到' + esc(c.info.alt[0]) + '</a>');
  if (ty === "heritage" || ty === "museum" || ty === "temple") b.push('<button class="ghost" data-u85vgo="1" data-go="sub" data-sub="tickets">門票</button>');
  if (ty === "market" || ty === "workshop") b.push('<button class="ghost" data-u85vgo="1" data-v81quick="expense">記一筆</button>', '<button class="ghost" data-u85vgo="1" data-go="sub" data-sub="phrase">議價常用句</button>');
  return b.length ? '<div class="row v101-tools">' + b.join("") + '</div>' : '';
}
function v101Retype(h, c) {
  const T = V101_TYPE[c.type] || V101_TYPE.heritage;
  const t = document.createElement("template"); t.innerHTML = h; const R = t.content;
  const secs = Array.from(R.querySelectorAll(".u85-vb > section.card"));
  const s1 = secs.find(s => /參拜規則/.test((s.querySelector("h3") || {}).textContent || ""));
  const tips = '<ul class="v101-tips">' + T.tips.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul><p class="v101-src">一般旅行提醒；實際規定以現場告示與官方公告為準。</p>';
  if (s1) {
    const h3 = s1.querySelector("h3"), n = h3.querySelector(".n");
    h3.innerHTML = (n ? n.outerHTML : "") + esc(T.sec) + '<small class="v101-ty">' + esc(T.label) + '</small>';
    const hasRules = !!(c.tp || (c.s && c.s.etiquette) || (c.g && c.g.etiquette));
    if (c.type === "temple") { if (hasRules) s1.insertAdjacentHTML("beforeend", '<details class="v101-more"><summary>一般參拜提醒</summary>' + tips + '</details>'); else { Array.from(s1.childNodes).forEach(x => { if (x !== h3) x.remove(); }); s1.insertAdjacentHTML("beforeend", tips); } }
    else if (hasRules) s1.insertAdjacentHTML("beforeend", '<details class="v101-more" open><summary>' + esc(T.label) + '的一般提醒</summary>' + tips + '</details>');
    else { Array.from(s1.childNodes).forEach(x => { if (x !== h3) x.remove(); }); s1.insertAdjacentHTML("beforeend", tips); }
    s1.insertAdjacentHTML("beforeend", v101Tools(c));
  }
  /* 非宗教場所：沒有神祇資料就不顯示「神祇與故事」 */
  const s2 = secs.find(s => /神祇與故事/.test((s.querySelector("h3") || {}).textContent || ""));
  if (s2 && c.type !== "temple" && /這裡還沒有連結的神祇或故事/.test(s2.textContent) && s2.querySelectorAll("p").length === 1 && !s2.querySelector("button")) s2.remove();
  /* 問導遊：沒有準備好的問題時，依類型給問題（可勾選，會記住） */
  const s4 = secs.find(s => /問導遊/.test((s.querySelector("h3") || {}).textContent || ""));
  if (s4 && !s4.querySelector("[data-u85ask]")) {
    const A = (STATE.visitAsk || {})[c.nk] || {};
    Array.from(s4.childNodes).forEach(x => { if (x.nodeName !== "H3") x.remove(); });
    s4.insertAdjacentHTML("beforeend", '<div class="u85-ask">' + T.ask.map((q, i) => '<label class="' + (A[i] ? 'on' : '') + '"><input type="checkbox" data-u85ask="' + i + '"' + (A[i] ? ' checked' : '') + '><span>' + esc(q) + '</span></label>').join("") + '</div><p class="muted" style="font-size:12px;margin:6px 0 0">問過的勾起來，會記住。</p>');
  }
  Array.from(R.querySelectorAll(".u85-vb > section.card h3 .n")).forEach((n, i) => { n.textContent = String(i + 1); });
  const sm = R.querySelector(".u85-vh small"); if (sm) sm.textContent = sm.textContent.replace("現場參觀模式", "現場參觀・" + T.label);
  return t.innerHTML;
}

/* ---------- 機場、車站、飯店的現場模式 ---------- */
function v101Checks(H) {
  const k = H.kind, dom = H.hub === "del1" || H.hub === "gox" || (H.f && H.f.dom);
  if (k === "depart-intl") return ["護照（效期 6 個月以上）", "印度簽證（電子簽證列印一份，手機也存一份）", "電子機票或訂位代號", "行動電源、鋰電池放手提行李", "液體 100 ml 以下，裝進透明夾鏈袋", "國際線建議起飛前 3 小時到機場"];
  if (k === "transfer") return ["在 T1 領取國內線的託運行李", "到航廈外搭免費接駁車或計程車去 T3（約 8 公里，不能步行）", "T3 長榮櫃台報到：護照＋電子機票", "出境審查：護照與印度簽證", "液體 100 ml 以下，裝進透明夾鏈袋"];
  if (k === "depart-dom") return ["護照（國內線報到也要看）", "電子機票或訂位代號（進航廈門口就要出示）", dom ? "託運行李：Akasa 一般票種 1 件 15 kg、手提 7 kg（以電子機票為準）" : "託運行李額度以電子機票為準", "行動電源、鋰電池放手提行李", "國內線建議起飛前 2 小時到機場"];
  if (k === "arrive-intl") return ["入境審查：護照與印度電子簽證", "看行李轉盤螢幕上的班機號，領取行李", "換少量盧比或用 ATM（機場匯率通常較差）", "手機網路或 SIM 卡", "出口找接機司機的名牌"];
  if (k === "arrive-dom") return ["看行李轉盤螢幕上的班機號，領取行李", "把行李件數再數一次", "確認接送，或在官方櫃台叫預付計程車", "把飯店英文名稱和地址準備好給司機看"];
  if (k === "depart-train") return ["電子車票截圖與 PNR 號碼", "護照（查票時可能要看）", "提早 30 分鐘到站，看月台顯示板確認月台", "記下車廂號碼與座位號", "行李放在看得到的地方"];
  if (k === "arrive-train") return ["下車前確認行李都帶齊", "出站找接送司機", "車站人多，包包背在前面"];
  if (k === "checkin") return ["準備護照與簽證（外國旅客入住時，飯店會登記）", "確認早餐時間與退房時間", "問 Wi-Fi 密碼", "拍下飯店名片或地址，之後給司機看"];
  if (k === "checkout") return ["檢查房間、保險箱、浴室和充電器", "確認帳單（迷你吧、洗衣）", "確認押金或信用卡預授權已取消", "確認司機或接送已經到了"];
  return ["拍下飯店名片或地址，給司機看", "記下飯店電話"];
}
function v101DocsHtml(d) {
  const Ds = typeof u85Docs === "function" ? u85Docs(d) : [];
  return (Ds.length ? Ds.map(x => '<div class="row"><button class="ghost" data-u85vgo="1" data-v80doc="view|' + esc(x.id) + '">' + esc(x.cat + "｜" + (x.title || x.name || "")) + '</button></div>').join("")
    : '<p class="muted" style="font-size:13px">還沒有存入這天的電子票或文件。在文件中心上傳時日期選這一天，就會出現在這裡。</p>')
    + '<div class="row"><button class="ghost" data-u85vgo="1" data-go="sub" data-sub="documents">文件中心</button><button class="ghost" data-u85vgo="1" data-go="sub" data-sub="booking">航班與預訂</button></div>';
}
function v101HubHtml(c) {
  const H = c.hub, d = c.d, hub = H.hub ? V101_HUBS[H.hub] : null, hotel = H.hotel || null, real = v101HotelReal(hotel);
  const info = c.info || v101Info(d, c.text) || {};
  const kindL = hub ? (hub.kind === "station" ? "車站現場" : "機場現場") : "飯店資訊";
  const title = hub ? hub.zh : (hotel ? hotel.zh : "今晚住宿");
  const sec = (n, t, body) => '<section class="card"><h3><span class="n">' + n + '</span>' + t + '</h3>' + body + '</section>';
  let n = 0, out = "";
  /* 今天的航班或火車 */
  if (hub && hub.kind === "airport") {
    const hs2 = H.kind === "transfer" ? ["del1", "del3"] : [H.hub]; const fl = v101FlightsOn(d).filter(f => hs2.indexOf(v101HubOf(f.dep.code, f.dep.term)) > -1 || hs2.indexOf(v101HubOf(f.arr.code, f.arr.term)) > -1);
    out += sec(++n, "今天的航班", fl.length ? fl.map(f => '<div class="u85-it"><b>' + esc(f.airline + " " + f.no) + '</b><p class="s">' + esc(f.dep.code + " " + f.dep.time + (f.dep.term && f.dep.term !== "—" ? "（" + (f.dep.term === "單一" ? "單一航廈" : f.dep.term) + "）" : "") + " → " + f.arr.code + " " + f.arr.time + (f.arr.term && f.arr.term !== "—" ? "（" + (f.arr.term === "單一" ? "單一航廈" : f.arr.term) + "）" : "")) + '・' + esc(f.dur || "") + '</p><p class="s">已購買・固定行程</p></div>').join("") : '<p class="muted">這天沒有航班資料。</p>');
  } else if (hub && hub.kind === "station") {
    const tr = d.slots.filter(s => /Vande|列車|Express/.test(s[1]));
    out += sec(++n, "今天的火車", tr.length ? tr.map(s => { const sp = v81xSplit(s[1]); return '<div class="u85-it"><b>' + esc(sp.name) + '</b><p class="s">' + esc(s[0]) + (sp.note ? "・" + esc(sp.note) : "") + '</p></div>'; }).join("") + '<div class="row"><button class="ghost" data-u85vgo="1" data-go="sub" data-sub="transport">機票及火車</button></div>' : '<p class="muted">這天沒有火車資料。</p>');
  } else {
    const hs = hotel ? ((STATE.hotelStatus || {})[hotel.id] || {}) : {};
    out += sec(++n, H.kind === "checkout" ? "退房的飯店" : "今晚住宿", hotel ? '<div class="u85-it"><b>' + esc(hotel.zh) + '</b>' + (hotel.in ? '<p class="s">' + u85Md(hotel.in) + ' 入住・' + u85Md(hotel.out) + ' 退房</p>' : '') + '<p class="s">訂房：' + (hs.confirmed ? '已確認' : '<span class="pending">待確認</span>') + '</p><p class="s">飯店電話：' + (hs.phone ? '<a class="v80-a" href="tel:' + v80Tel(hs.phone) + '">' + esc(hs.phone) + '</a>' : '待填寫（在住宿頁填入後會出現在這裡）') + '</p></div><div class="row"><button class="ghost" data-u85vgo="1" data-go="sub" data-sub="hotels">住宿頁</button></div>' : '<p class="muted">這天沒有住宿資料。</p>');
  }
  /* 給司機看 */
  const addr = hub && !(H.kind === "arrive-dom" || H.kind === "arrive-train") ? hub.en : (real ? hotel.en + (H.kind !== "checkout" && /[A-Za-z]/.test(d.city || "") ? "\n" + String(d.city).replace(/^.*?([A-Za-z][A-Za-z ]*)$/, "$1") : "") : "");
  out += sec(++n, "給司機看", addr ? '<p class="v101-addr" lang="en">' + esc(addr).replace(/\n/g, "<br>") + '</p><p class="muted" style="font-size:12px;margin:6px 0 0">把手機轉給司機看，或用下面的導航。</p>'
    : '<p class="muted">' + (hotel ? '住宿還沒確定名稱與地址；確定後在住宿頁更新，這裡就會出現英文地址與導航。' : '這裡沒有地址資料。') + '</p>');
  /* 出發前檢查 */
  const C = v101Checks(H), ck = (STATE.fieldChk || {})[c.nk] || {};
  out += sec(++n, H.kind === "checkout" ? "退房前檢查" : H.kind === "checkin" ? "入住時" : /^arrive/.test(H.kind) ? "抵達後" : "出發前檢查",
    '<div class="u85-ask">' + C.map((x, i) => '<label class="' + (ck[i] ? 'on' : '') + '"><input type="checkbox" data-v101chk="' + i + '"' + (ck[i] ? ' checked' : '') + '><span>' + esc(x) + '</span></label>').join("") + '</div><p class="v101-src">勾選會記住，兩支手機同步。一般旅行提醒；實際規定以航空公司、鐵路與現場告示為準。</p>');
  /* 今日文件 */
  out += sec(++n, "今日文件與電子票", '<div id="v101Docs">' + v101DocsHtml(d) + '</div>');
  if (typeof docsReady !== "undefined" && !docsReady && typeof docsEnsure === "function") docsEnsure(() => { const el = document.getElementById("v101Docs"); if (el) el.innerHTML = v101DocsHtml(d); });
  /* 記一筆（計程車、接駁、小費） */
  out += sec(++n, "記一筆", '<p class="muted" style="font-size:13px">計程車、接駁或小費，可以馬上記下來。</p><div class="row"><button class="ghost" data-u85vgo="1" data-v81quick="expense">記一筆</button></div>');
  const done = !!STATE.done[c.key];
  return '<header class="u85-vh"><button type="button" data-u85vclose="1" aria-label="返回今日探險">‹ 返回</button><div class="tt"><h2 id="u85VT">' + esc(title) + '</h2><small>' + kindL + '・' + esc(u85Md(d.date)) + '</small></div></header>'
    + '<div class="u85-vb">' + out + '</div><div class="u85-ft"><button type="button" data-u85done="1" class="' + (done ? 'on' : '') + '" aria-pressed="' + done + '">' + (done ? '✓ 已完成' : '標記完成') + '</button>'
    + (info.nav ? '<a href="' + esc(info.nav) + '" target="_blank" rel="noopener">' + esc(info.navLabel || "導航") + '</a>' : '') + '</div>';
}

/* ---------- 時間軸：沒有導航的地點、機場、車站、飯店補上按鈕 ---------- */
(function () {
  const fT = v81xTimeline;
  v81xTimeline = function (d, isToday, cn) {
    const h = fT(d, isToday, cn);
    try {
      const t = document.createElement("template"); t.innerHTML = h; let ch = false;
      d.slots.forEach((s, i) => {
        const key = slotKey(d, i), li = t.content.querySelector('[id="v81x-' + key.replace(/"/g, "") + '"]'); if (!li) return;
        const x = v101Info(d, s[1]); if (!x) return;
        const row0 = li.querySelector(".v81x-row");
        const hasNav = !!(row0 && row0.querySelector("a[href]")), hasVisit = !!li.querySelector(".u85-vbtn,[data-u85visit]");
        let add = "";
        if (x.nav && !hasNav) add += '<a href="' + esc(x.nav) + '" target="_blank" rel="noopener">' + esc(x.navLabel || "導航") + '</a>';
        if (x.alt && !hasNav) add += '<a href="' + esc(x.alt[1]) + '" target="_blank" rel="noopener">導航到' + esc(x.alt[0]) + '</a>';
        if (!hasVisit) add += '<button type="button" class="u85-vbtn" data-u85visit="' + esc(key) + '">' + esc(x.btn) + '</button>';
        if (!add) return;
        if (row0) row0.insertAdjacentHTML("afterbegin", add);
        else { const top = li.querySelector(".v81x-top"); if (top) top.insertAdjacentHTML("afterend", '<div class="v81x-row">' + add + '</div>'); else return; }
        ch = true;
      });
      return ch ? t.innerHTML : h;
    } catch (e) { console.warn("v101", e); return h; }
  };
})();

/* ---------- 導航面板：加上其他地點、機場、車站；住宿沒確定就不給導航 ---------- */
function u85SheetNav(d) {
  const it = (t, s, url, extra) => '<div class="u85-it"><b>' + t + '</b>' + (s ? '<p class="s">' + s + '</p>' : '') + '<div class="row">' + (url ? '<a class="v80-a" href="' + esc(url) + '" target="_blank" rel="noopener">Google Maps 導航</a>' : '<span class="u85-tf">沒有導航地址</span>') + (extra || '') + '</div></div>';
  const P = (d.places || []).filter(k => DATA.attractions[k]), h = u85Hotel(d);
  const seen = new Set(P.map(k => { const a = DATA.attractions[k]; return navUrl(a.mq || a.en); }));
  const X = [];
  d.slots.forEach((s, i) => { const x = v101Info(d, s[1]); if (!x || (x.hub && !x.hub.hub)) return; /* 飯店另外列在最下面 */
    const url = x.hub ? navUrl(V101_HUBS[x.hub.hub].mq) : x.nav; if (!url || seen.has(url)) return; seen.add(url);
    X.push(it(esc(x.title), esc(x.sub || ""), url, '<button class="ghost" data-u85visit="' + esc(slotKey(d, i)) + '">' + esc(x.btn) + '</button>')); });
  return (P.map(k => { const a = DATA.attractions[k]; return it(esc(a.zh), esc(a.en || ""), navUrl(a.mq || a.en), '<button class="ghost" data-u85visit-k="' + esc(k) + '">現場參觀</button>'); }).join("") || (X.length ? '' : '<p class="muted">這天沒有排定景點。</p>'))
    + (X.length ? '<h4 class="v101-h4">交通與其他地點</h4>' + X.join("") : '')
    + (h ? it('今晚住宿：' + esc(h.zh), esc(h.en || ""), v101HotelNav(h, d), v101HotelReal(h) ? '' : '<span class="u85-tf">住宿還沒確定名稱與地址，確定後才會有導航</span>') : '')
    + '<p class="muted" style="font-size:12px">導航會打開 Google Maps；沒有網路時無法規劃路線。</p>';
}
(function () {
  const fH = u85SheetHotel;
  u85SheetHotel = function (d) { const h = u85Hotel(d), s = fH(d); return h && !v101HotelReal(h) ? s.replace(/<a class="v80-a" href="[^"]*" target="_blank" rel="noopener">導航到飯店<\/a>/, '<span class="u85-tf">住宿還沒確定名稱與地址，確定後才會有導航</span>') : s; };
})();

/* ---------- 勾選出發前檢查（存在 STATE.fieldChk，會同步） ---------- */
document.addEventListener("change", function (ev) {
  const t = ev.target; if (!t || !t.dataset || t.dataset.v101chk === undefined || !u85V) return;
  STATE.fieldChk = STATE.fieldChk || {}; const prev = STATE.fieldChk[u85V.nk]; const A = Object.assign({}, prev);
  if (t.checked) A[t.dataset.v101chk] = true; else delete A[t.dataset.v101chk];
  STATE.fieldChk[u85V.nk] = A;
  if (saveState("") === false) { if (prev === undefined) delete STATE.fieldChk[u85V.nk]; else STATE.fieldChk[u85V.nk] = prev; t.checked = !t.checked; return; }
  const l = t.closest("label"); if (l) l.classList.toggle("on", t.checked);
});

document.head.insertAdjacentHTML("beforeend", '<style id="v101Css">'
  + '.v101-tips{margin:4px 0 6px;padding-left:20px;line-height:1.75;font-size:15px}.v101-tips li{margin:2px 0}'
  + '.v101-src{font-size:12px;color:var(--ds-ink2);margin:6px 0 0}'
  + '.v101-ty{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:10px;font-size:12px;font-weight:600;background:var(--ds-tint);color:var(--ds-accent);vertical-align:middle}'
  + '.v101-more{margin-top:8px}.v101-more>summary{cursor:pointer;min-height:40px;display:flex;align-items:center;font-weight:600;color:var(--ds-accent)}'
  + '.v101-tools{margin-top:10px;flex-wrap:wrap;gap:8px}.v101-tools a,.v101-tools button{min-height:44px}'
  + '.v101-addr{margin:2px 0 0;padding:14px 16px;border:2px solid var(--ds-ink);border-radius:14px;background:#fff;color:#111;font-size:22px;line-height:1.35;font-weight:700;word-break:break-word}'
  + '.v101-h4{margin:14px 0 2px;font-size:14px;color:var(--ds-ink2)}'
  + 'body.dark .v101-addr{background:#fff;color:#111;border-color:#fff}'
  + '</style>');
