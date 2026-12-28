/* ===== V9.6｜世界宗教時間軸：印度、埃及、希臘羅馬、中國並排，加上彼此的交流
   年代多為「約」；傳統說法另外標示「傳統年份」。每一筆標出性質：考古（出土證據）、經典（文本形成）、歷史（文獻記載的事件）。 */
const V96_CIV = { in: ["印度", "#B54708"], eg: ["埃及", "#8A6E2B"], gr: ["希臘羅馬", "#2E5E8C"], cn: ["中國", "#B5302A"], x: ["交流", "#1F7A5A"] };
const V96_TL = [
 ["eg",-3100,"約前 3100","上下埃及統一，象形文字出現。法老被看成神在人間的代表，負責維持宇宙的秩序「瑪阿特」。","考古"],
 ["in",-2600,"約前 2600–1900","印度河文明成熟期：哈拉帕、摩亨佐達羅的城市、印章與大浴池。文字至今沒有被破譯，宗教內容多是推測。","考古"],
 ["eg",-2560,"約前 2560","吉薩大金字塔（古夫王）完成。","考古"],
 ["eg",-2350,"約前 24 世紀","烏納斯王的金字塔內刻下《金字塔文》，是世界上最古老的宗教文獻之一，用來幫助國王死後升天。","經典"],
 ["eg",-2000,"約前 21–17 世紀","《棺木文》：來世的咒語不再只屬於國王，官員與富人也開始使用。","經典"],
 ["eg",-1550,"約前 1550 起","新王國時期，《亡靈書》寫在紙草上陪葬；書中有死者的心臟與「真理之羽」放在天秤上秤重的審判場景。","經典"],
 ["in",-1500,"約前 1500–1000（學界推定）","《梨俱吠陀》讚歌形成，靠一代代背誦口傳保存，比寫成文字早了一千多年。","經典"],
 ["gr",-1400,"約前 14–13 世紀","邁錫尼的線形文字 B 泥板上，已經出現宙斯、赫拉、波塞頓等神名。","考古"],
 ["eg",-1350,"約前 1353–1336","法老阿肯那頓只尊太陽圓盤「阿頓」，關閉其他神廟；他死後，舊的眾神崇拜被恢復。","歷史"],
 ["cn",-1250,"約前 1250–1046","商代甲骨文：商王用龜甲與牛骨占卜，祭祀祖先與至高的「帝」。","考古"],
 ["cn",-1046,"約前 1046","周滅商，提出「天命」：統治者有德，才能得到天的支持。","歷史"],
 ["gr",-776,"前 776（傳統年份）","第一屆奧林匹克競技會：原本是祭祀宙斯的節慶。","歷史"],
 ["gr",-750,"約前 8–7 世紀","荷馬史詩《伊利亞德》《奧德賽》與赫西俄德《神譜》寫定，奠定希臘眾神的形象與家譜。","經典"],
 ["in",-700,"約前 7–6 世紀","最早的奧義書（《廣林奧義書》《歌者奧義書》）：梵與自我、業與輪迴的思想成形。","經典"],
 ["cn",-551,"前 551–479","孔子。重視禮、仁與孝，對鬼神「敬而遠之」。","歷史"],
 ["gr",-530,"約前 6 世紀","畢達哥拉斯學派主張靈魂輪迴、提倡素食——和同時代的印度思想很像（兩者是否有交流，學界有爭論）。","歷史"],
 ["in",-450,"約前 5 世紀","佛陀與大雄在恆河平原傳道（佛陀的年代，學界多定在前五世紀）。菩提伽耶、沙納特、瓦拉納西就在這片土地上。","歷史"],
 ["gr",-440,"前 447–432","雅典的帕德嫩神廟建成，供奉城市的守護女神雅典娜。","歷史"],
 ["gr",-399,"前 399","蘇格拉底被判死刑，罪名之一是「不敬城邦的神」。","歷史"],
 ["gr",-380,"約前 4 世紀","柏拉圖在《理想國》結尾寫下〈厄爾神話〉：靈魂死後受審、選擇下一生。","經典"],
 ["x",-326,"前 327–325","亞歷山大大帝進入印度西北部，在比亞斯河前退兵；之後出現印度—希臘王國，希臘藝術影響了犍陀羅的佛像。","歷史"],
 ["cn",-300,"約前 4 世紀","《道德經》流傳（郭店楚簡本約前 300 年下葬，是目前最早的版本之一）；莊子。","考古"],
 ["x",-300,"約前 300","希臘使節麥加斯梯尼住在孔雀王朝的首都華氏城（今巴特那），寫下《印度誌》（原書已失，只存後人的引文）。","歷史"],
 ["eg",-332,"前 332 起","亞歷山大征服埃及；托勒密王朝把埃及與希臘的神結合（例如塞拉皮斯），伊西斯女神的崇拜傳遍地中海。","歷史"],
 ["in",-260,"前 268–232","阿育王在位：以石柱與石刻詔令宣揚「法」（正道），並派使者到四方。沙納特的獅子柱頭就是他立的。","歷史"],
 ["x",-255,"約前 3 世紀中","阿育王第十三號石刻詔令提到埃及的托勒密二世等五位希臘君王，說他派出「法」的使者到那些國家。","歷史"],
 ["cn",-221,"前 221","秦統一中國。","歷史"],
 ["in",-100,"約前 2 世紀–後 2 世紀","《摩訶婆羅多》（包含《薄伽梵歌》）與《羅摩衍那》大致成形。","經典"],
 ["x",-113,"約前 2 世紀末","希臘大使赫利奧多羅斯在維迪沙立柱，獻給婆蘇提婆（克里希納）：外國人信奉毗濕奴信仰最早的石刻證據之一。","考古"],
 ["eg",-30,"前 30","克麗奧佩脫拉七世去世，埃及成為羅馬的行省。","歷史"],
 ["x",50,"約 1 世紀","羅馬與印度透過紅海與季風大量貿易；希臘文的《厄立特利亞海航行記》記載了印度的港口與商品。","歷史"],
 ["cn",65,"1 世紀（傳統說法）","佛教傳入中國：傳說東漢明帝夢見金人，派人到西域求法，在洛陽建白馬寺。","歷史"],
 ["in",100,"約 1–3 世紀","貴霜王朝：大乘佛教興起，犍陀羅與秣菟羅出現最早的一批佛像。","考古"],
 ["cn",142,"142（傳統說法）","張道陵創立五斗米道（天師道），道教開始成為有組織的宗教。","歷史"],
 ["gr",250,"約 3 世紀","普羅提諾創立新柏拉圖主義；據他的學生記載，他曾隨軍東征，想學習波斯與印度的哲學。","歷史"],
 ["gr",313,"313","米蘭敕令：羅馬帝國允許基督教公開信仰。","歷史"],
 ["in",400,"約 320–550","笈多王朝：往世書成形，石造神廟開始出現（例如德奧加爾的十化身神廟）。","歷史"],
 ["gr",391,"380–392","基督教成為羅馬國教；狄奧多西一世禁止傳統的獻祭與神廟祭祀。","歷史"],
 ["eg",394,"394","埃及菲萊神廟刻下已知最後一則象形文字銘文。","考古"],
 ["x",402,"399–412","法顯從長安走到印度，參訪菩提伽耶等聖地，再經斯里蘭卡由海路回國。","歷史"],
 ["cn",401,"401","鳩摩羅什到長安，主持翻譯《金剛經》《法華經》《維摩詰經》《中論》等經論。","歷史"],
 ["in",450,"約 5 世紀","那爛陀寺建立，後來成為亞洲最大的佛教學府。","歷史"],
 ["gr",529,"529（一般說法）","查士丁尼限制非基督徒教學，雅典的柏拉圖學園傳統走向終點。","歷史"],
 ["eg",536,"約 535–537","菲萊的伊西斯神廟被關閉，古埃及宗教最後的據點結束。","歷史"],
 ["in",600,"約 6–9 世紀","南印度泰米爾聖者用詩歌讚頌濕婆與毗濕奴，奉愛運動興起。","歷史"],
 ["x",637,"629–645","玄奘到印度，在那爛陀學習；他的《大唐西域記》至今仍是考古學家尋找佛教遺址的重要依據。","歷史"],
 ["eg",641,"641","阿拉伯軍隊征服埃及，伊斯蘭教逐漸成為主要宗教。","歷史"],
 ["cn",676,"7–8 世紀","禪宗興起（六祖慧能，638–713）。","歷史"],
 ["x",683,"671–695","義淨經海路到印度，記錄寺院的日常生活（《南海寄歸內法傳》）。","歷史"],
 ["in",800,"約 8 世紀（年代有爭論）","商羯羅宣揚不二論吠檀多，傳統說他在全印度建立了修道院。","歷史"],
 ["cn",845,"845","唐武宗「會昌滅佛」，大量寺院被毀、僧尼還俗。","歷史"],
 ["cn",1170,"1130–1200","朱熹集宋代理學之大成，影響東亞數百年。","歷史"],
 ["in",1200,"約 1200","那爛陀等佛教寺院被毀；佛教在印度本土衰微。","歷史"],
 ["in",1206,"1206","德里蘇丹國建立；蘇非派在北印度傳播（例如德里的尼扎姆丁，1238–1325）。","歷史"],
 ["in",1469,"1469","古魯那納克出生，錫克教開始。","歷史"],
 ["in",1510,"1510","葡萄牙佔領果阿；天主教傳入，許多神廟遷往內陸的蓬達一帶。","歷史"],
 ["in",1526,"1526","蒙兀兒帝國建立；1632 年起興建泰姬瑪哈陵。","歷史"],
 ["in",1727,"1727","齋浦爾建城；傑伊・辛格二世隨後興建天文台（簡塔・曼塔）。","歷史"]
];
const V96_ERAS = [[-4000,-1500,"文明的開端（前 3500–前 1500）"],[-1500,-500,"眾神的時代（前 1500–前 500）"],[-500,0,"軸心時代與帝國（前 500–公元元年）"],[0,500,"宗教的長途旅行（1–500 年）"],[500,1000,"寺院與學府（500–1000 年）"],[1000,2000,"新的信仰與帝國（1000 年以後）"]];
const V96_REFS = [["Romila Thapar","Early India: From the Origins to AD 1300（Penguin, 2002）"],["Ian Shaw（編）","The Oxford History of Ancient Egypt（Oxford University Press, 2000）"],["Walter Burkert","Greek Religion（Harvard University Press, 1985）"],["Michael Loewe & Edward L. Shaughnessy（編）","The Cambridge History of Ancient China（Cambridge University Press, 1999）"],["Erik Zürcher","The Buddhist Conquest of China（Brill, 1959）"],["Lionel Casson（譯注）","The Periplus Maris Erythraei（Princeton University Press, 1989）"]];
let v96On = { in: true, eg: true, gr: true, cn: true, x: true };
function v96List() {
  const L = V96_TL.filter(e => v96On[e[0]]).slice().sort((a, b) => a[1] - b[1]);
  return V96_ERAS.map(([a, b, t]) => { const xs = L.filter(e => e[1] >= a && e[1] < b); if (!xs.length) return "";
    return '<h3 class="v96-era">' + esc(t) + '</h3>' + (a === -500 ? '<p class="muted v96-note">佛陀、大雄、孔子、畢達哥拉斯幾乎生活在同一個時代。哲學家雅斯培把前 800–前 200 年稱為「軸心時代」（這是學術上的概念，不是所有學者都接受）。</p>' : '')
      + '<ol class="v96-list">' + xs.map(e => '<li class="v96-it" style="--c:' + V96_CIV[e[0]][1] + '"><div class="v96-y">' + esc(e[2]) + '</div><div class="v96-b"><span class="v96-civ">' + esc(V96_CIV[e[0]][0]) + '</span> ' + kindTag(e[4]) + '<p>' + esc(e[3]) + '</p></div></li>').join("") + '</ol>'; }).join("") || '<p class="muted">請至少選一個文明。</p>';
}
function v96Page() {
  return v74Back() + '<div class="card"><h2 style="margin:0 0 4px">世界宗教時間軸</h2><p class="muted" style="margin:0 0 8px;font-size:13px;line-height:1.7">把印度和埃及、希臘羅馬、中國放在同一條時間線上看，再加上它們之間的「交流」。年代多半是「約」；傳統說法會寫「傳統年份」。每一筆標出性質：<b>考古</b>＝出土的證據；<b>經典</b>＝文本形成的時間；<b>歷史</b>＝有文獻記載的事件。</p>'
    + '<div class="row v96-f" role="group" aria-label="選擇要看的文明">' + Object.keys(V96_CIV).map(k => '<button type="button" class="v96-fb" data-v96civ="' + k + '" aria-pressed="' + (v96On[k] ? 'true' : 'false') + '" style="--c:' + V96_CIV[k][1] + '">' + esc(V96_CIV[k][0]) + '</button>').join("") + '</div>'
    + '<div class="row" style="margin-top:6px"><button class="kn-link" data-v74go="timeline">印度宗教歷史時間軸（25 個階段，完整課程）</button></div></div>'
    + '<div class="card" id="v96Out">' + v96List() + '</div>'
    + '<details class="card"><summary><strong>參考資料</strong></summary><ul class="bv-mini">' + V96_REFS.map(r => '<li>' + esc(r[0]) + '，' + esc(r[1]) + '</li>').join("") + '</ul><p class="muted" style="font-size:12px">古代年代常有學術爭議，這裡採用通行的約略年代。</p></details>';
}
(function () {
  const fV = v74Render; v74Render = function () { if (v74View === "v96:worldtl") return v96Page(); return fV(); };
  const fH = v74Home; v74Home = function () { const h = fH(); const m = '<div class="v74-entries">'; const i = h.indexOf(m); if (i < 0) return h;
    return h.slice(0, i + m.length) + '<button class="more-row" data-v74go="v96:worldtl"><span>世界宗教時間軸（印度・埃及・希臘・中國）</span><span class="more-arrow" aria-hidden="true">›</span></button>' + h.slice(i + m.length); };
  const fI = v74ItemBtn; v74ItemBtn = function (ref) { if (ref === "v96:worldtl") return '<button class="kn-link" data-v74go="v96:worldtl">世界宗教時間軸（' + V96_TL.length + ' 個事件）</button>'; return fI(ref); };
  const A = ACADEMIES.find(a => a.id === "ac01"); if (A && !A.items.includes("v96:worldtl")) A.items.unshift("v96:worldtl");
  const B = ACADEMIES.find(a => a.id === "ac12"); if (B && !B.items.includes("v96:worldtl")) B.items.push("v96:worldtl");
})();
document.addEventListener("click", function (ev) {
  const b = ev.target && ev.target.closest && ev.target.closest("[data-v96civ]"); if (!b) return;
  const k = b.dataset.v96civ; v96On[k] = !v96On[k]; b.setAttribute("aria-pressed", v96On[k] ? "true" : "false");
  const o = document.getElementById("v96Out"); if (o) o.innerHTML = v96List();
});
document.head.insertAdjacentHTML("beforeend", '<style id="v96Css">'
  + '.v96-f{gap:6px;flex-wrap:wrap}.v96-fb{min-height:40px;border-radius:20px;padding:0 14px;border:2px solid var(--c);background:transparent;color:var(--c);font-weight:700}.v96-fb[aria-pressed="true"]{background:var(--c);color:#fff}'
  + '.v96-era{margin:14px 0 6px;font-size:16px}.v96-era:first-child{margin-top:0}.v96-note{font-size:12.5px;line-height:1.7;margin:0 0 6px}'
  + '.v96-list{list-style:none;margin:0;padding:0}.v96-it{display:block;padding:8px 0 8px 12px;border-left:4px solid var(--c);margin:0 0 6px;background:linear-gradient(90deg,rgba(0,0,0,.025),transparent)}'
  + '.v96-y{font-size:13px;font-weight:700;line-height:1.5;color:var(--c);margin-bottom:2px}.v96-b p{margin:4px 0 0;font-size:14px;line-height:1.75}.v96-civ{display:inline-block;font-size:12px;font-weight:700;color:#fff;background:var(--c);border-radius:8px;padding:0 7px}'
  + '@media (min-width:640px){.v96-it{display:grid;grid-template-columns:8em minmax(0,1fr);gap:10px}}'
  + 'body.dark .v96-it{background:linear-gradient(90deg,rgba(255,255,255,.04),transparent)}'
  + '</style>');
