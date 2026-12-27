/* ===== V6.2 第一批 · 流日靈魂探索閱讀介面（2/23–2/28 已完成文章）===== */
let v62Tab="deep73", v62Mode="night";
const V62_TABS=[["summary","今日摘要"],["astro","占星依據"],["deep","靈魂深讀"],["india","印度智慧"],["shared","雙人探索"],["journal","靈魂日誌"]];
const V62_MODES=[["morning","晨間"],["noon","午間"],["night","夜間完整"]];
/* V7.3 第六批：三種閱讀模式（原午間內容併入晨間模式） */
V62_MODES.length=0; V62_MODES.push(["morning","晨間 3 分鐘"],["night","深度靈性閱讀"],["journal","夜間覺察紀錄"]);

function v62Has(d){ return !!(d && typeof V62_ESSAYS!=="undefined" && V62_ESSAYS[d.date]); }
function v62Ps(a){ return (a||[]).map(p=>'<p>'+esc(p)+'</p>').join(""); }
function v62Kw(list){ return (list||[]).map(k=>'<span class="tag">'+esc(k)+'</span>').join(" "); }
function v62Geo(d, who){
  const p=d.profiles[who];
  const asp=(p.selected_aspects||[]).map(a=>'<li>'+esc(planetZh(a.transit))+' '+esc(a.aspect)+' 本命'+esc(planetZh(a.natal))+'：實際角距 '+Number(a.actual_angle).toFixed(2)+'°，偏差 '+Number(a.orb).toFixed(2)+'°（'+(Number(a.orb)>2.5?'08:00 時超過本站行運相位 2.5° 的標準，月亮移動快，當天另一個時間較精確':'在本站行運相位 2.5° 的標準內')+'）</li>').join("")
    || '<li class="muted">今日無符合容許度的主要相位，如實保留。</li>';
  return '<ul>'+asp+'</ul>'+(p.moon_aspect_note?'<p class="muted">'+esc(p.moon_aspect_note)+'</p>':'');
}
function v62Tabs(d){
  const T=(d&&v73Has(d,"jun"))?[["deep73","深度版"]].concat(V62_TABS):V62_TABS;
  return '<div class="flow-tabs" role="tablist" aria-label="文章分頁">'+T.map(([k,l])=>'<button role="tab" aria-selected="'+(v62Tab===k)+'" class="'+(v62Tab===k?'primary':'')+'" data-v62-tab="'+k+'">'+l+'</button>').join("")+'</div>';
}
function v62Modes(){
  return '<div class="row" style="margin:8px 0;flex-wrap:wrap" aria-label="閱讀模式">'+V62_MODES.map(([k,l])=>'<button class="'+(v62Mode===k?'primary':'')+'" data-v62-mode="'+k+'">'+l+'</button>').join("")+'</div>';
}
/* V7.3 第四批｜深度靈魂文章（Day 07–09）
   星象依據：統一星盤資料層（Swiss Ephemeris Moshier；熱帶黃道、Placidus；行運對本命容許度 2.5°；快照為印度時間 08:00，精確時刻另列）。
   文中所列相位為「選定重點」，不代表當天沒有其他相位；完整相位見同頁「本日星盤資料」。原始 V6.2 文章完整保留。 */
/*@@PRIVATE:V73_DEEP.010@@*/

/* V7.3 第四批｜共同文章補充段落（Day 07–09） */
/*@@PRIVATE:V73_SHARED_ADD.011@@*/

Object.keys(V73_SHARED_ADD).forEach(dt=>{ const sh=V73_DEEP[dt]&&V73_DEEP[dt].shared; if(sh) V73_SHARED_ADD[dt].forEach(x=>{ if(!sh.layers.some(y=>y.h===x.h)) sh.layers.push(x); }); });
/* V7.3 第四批｜深度靈魂文章（Day 10–11） */
/*@@PRIVATE:V73_DEEP_B2.012@@*/

/* V7.3 第四批｜深度靈魂文章（Day 12–13） */
/*@@PRIVATE:V73_DEEP_B3.013@@*/

/*@@PRIVATE:x.014@@*/
/* V7.3 第四批｜共同文章補充段落（Day 10–13） */
const V73_SHARED_ADD_B2 = {
"2027-03-04": [
 {h:"共同的記憶", p:"這段從瓦拉納西到菩提伽耶的路，兩千五百多年前也有人走過：一位離開苦行同伴的修行者，在恆河平原與比哈爾的村落之間往返。你們今天走在類似的土地上，雖然坐在車裡，看見的卻可能是同樣的田野與河流。可以一起想像：如果那位修行者坐在車窗外的某棵樹下，他會看見兩個什麼樣的旅人經過？這個想像不需要答案，只是讓這段路多一層共同的記憶。"}],
"2027-03-05": [
 {h:"個人自由與共同生命", p:"菩提樹下的覺悟，是一個人獨自完成的；但佛陀覺悟之後，第一件事是去找那五位同伴。這個順序很有意思：內在的轉變需要獨處，而它的意義，常常在與他人的關係中被完成。今天在菩提伽耶，兩人可以各自有一段獨處的時間，然後在傍晚相聚，交換彼此在獨處中得到的東西。"}],
"2027-03-06": [
 {h:"個人自由與共同生命", p:"今天的行程有女神廟、毗濕奴神廟、各國佛寺，晚上還有濕婆的節慶。兩人可能被不同的地方吸引：一個人在薩蒂女神廟前停留很久，另一個人在佛寺的安靜中感到自在。不需要每一站都一起感受同樣的東西。共同的生活，包括允許對方在某些地方走得比較慢、在某些地方先離開。"}],
"2027-03-07": [
 {h:"個人自由與共同生命", p:"抵達德里之後，北印度的旅程告一段落，果阿的安排仍待確認。在這個「之間」的時刻，兩人可能對接下來的期待不同：一個人想好好休息，一個人想先把果阿的交通與住宿確認好。兩種需要都合理。可以約定一個簡單的分工：今晚誰負責確認明天的交通，誰負責準備晚餐，讓兩個人都有空間做自己需要的事。"}]
};

Object.keys(V73_SHARED_ADD_B2).forEach(dt=>{ const sh=V73_DEEP[dt]&&V73_DEEP[dt].shared; if(sh) V73_SHARED_ADD_B2[dt].forEach(x=>{ if(!sh.layers.some(y=>y.h===x.h)) sh.layers.splice(sh.layers.length-1,0,x); }); });
/* V7.3 第四批｜深度靈魂文章（Day 01–03） */
/*@@PRIVATE:V73_DEEP_B4.015@@*/

/*@@PRIVATE:x.016@@*/
/* V7.3 第四批｜深度靈魂文章（Day 04–06） */
/*@@PRIVATE:V73_DEEP_B5.017@@*/

/*@@PRIVATE:x.018@@*/
/* V7.3 第四批｜深度靈魂文章（Day 14–17，果阿候選日） */
/*@@PRIVATE:V73_DEEP_B6.019@@*/

/*@@PRIVATE:x.020@@*/
/* V7.3 第四批｜深度靈魂文章（Day 18–22，果阿候選日與返程） */
/*@@PRIVATE:V73_DEEP_B7.021@@*/

/*@@PRIVATE:x.022@@*/
/* V7.3 第四批｜共同文章補充段落（Day 01–03） */
const V73_SHARED_ADD_B3 = {
"2027-02-23": [
 {h:"陪伴彼此的內在成長", p:"旅程的第一天，兩個人都帶著各自的期待與擔心。一個人也許擔心行程是否順利，另一個人也許擔心自己是否適應得了。這些擔心不需要在今天被解決，只需要被說出來。陪伴彼此的成長，從第一天就可以開始：不是替對方解決問題，而是讓對方知道，他的擔心有人聽見。今晚可以各自說一個擔心，對方只回答一句：我知道了，我們一起。"}],
"2027-02-24": [
 {h:"陪伴彼此的內在成長", p:"在迦梨女神廟這樣強烈的地方，兩人可能會有完全不同的感受：一個人被震撼，另一個人覺得不安，或者覺得什麼都沒有。沒有一種感受是正確的。陪伴對方，是允許他的感受和你不同，並且好奇：是什麼讓你這樣感覺？今天傍晚可以互相分享，在哪一個地方，你最想停下來，又在哪一個地方，你最想快點離開。"}],
"2027-02-25": [
 {h:"愛與依附", p:"在舊德里的人潮中，兩人很容易被沖散。牽著手或約好會合點，是很實際的安全措施，也是一種安靜的親密：在一座陌生又擁擠的城市裡，知道有一個人在找你、等你。依附在這裡不是負擔，而是一種讓人能放心探索的基礎。心理學常說，安全的依附讓人更敢走向外面的世界；今天在這條擁擠的街上，這句話很具體。"},
 {h:"陪伴彼此的內在成長", p:"耆那教的鳥類醫院，照顧受傷的鳥直到牠們能再飛。這個畫面可以帶回兩人之間：在一段關係中，每個人都會有受傷、需要被照顧的時候，也會有痊癒、想要飛走去探索的時候。好的陪伴，是在對方受傷時照顧他，在對方想飛時讓他飛，並且相信他會回來。今天在車上，可以想一想：最近，對方比較需要被照顧，還是比較需要被放飛？"}]
};

Object.keys(V73_SHARED_ADD_B3).forEach(dt=>{ const sh=V73_DEEP[dt]&&V73_DEEP[dt].shared; if(sh) V73_SHARED_ADD_B3[dt].forEach(x=>{ if(!sh.layers.some(y=>y.h===x.h)) sh.layers.splice(sh.layers.length-1,0,x); }); });
