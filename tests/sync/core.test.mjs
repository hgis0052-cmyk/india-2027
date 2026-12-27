// 同步核心的單元測試：STATE ↔ 紀錄、三方合併
import fs from 'fs'; import path from 'path'; import vm from 'vm';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const mod = { exports: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src/boot/sync-core.js'), 'utf8'), { module: mod, self: undefined });
const C = mod.exports;
let pass = 0, fail = 0;
const ck = (n, ok, info = '') => { if (ok) pass++; else fail++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok || !info ? '' : '  → ' + String(typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 400))); };
// App 真正的 STATE 預設值（從原始碼取出）
const src = fs.readFileSync(path.join(ROOT, 'src/app/base', fs.readdirSync(path.join(ROOT, 'src/app/base')).find(f => f.startsWith('007-'))), 'utf8');
const lit = src.slice(src.indexOf('let STATE = ') + 12, src.indexOf('\n};', src.indexOf('let STATE = ')) + 2);
const DEF = vm.runInNewContext('(' + lit + ')');
ck('取出 App 的 STATE 預設值（' + Object.keys(DEF).length + ' 個欄位）', Object.keys(DEF).length > 60);
// 1. 每個欄位名稱都能轉成雲端類別再轉回來
const bad = Object.keys(DEF).filter(f => !C.LOCAL[f] && C.colOf(f) === null);
ck('所有要同步的欄位都有合法的類別名稱', bad.length === 0, bad);
// 2. 一份接近真實的資料
const S = JSON.parse(JSON.stringify(DEF));
Object.assign(S, {
  expenses: [{ id: 'seed-flight-eva-2027', name: '預設機票', twd: 12345, paid: true }, { id: 'e1', name: '午餐', twd: 190, cur: 'INR' }, { id: 'e2', name: '嘟嘟車', twd: 80 }],
  notes: { d01: '抵達德里', d02: '' }, done: { 'd01-0': true, 'd01-1': false },
  hotelStatus: { h1: { paid: false, freeCancel: '2/1', confirmed: true } },
  flowJournal: { jun: { d01: '均大的流日' }, zi: { d01: '姿大的流日', d02: '姿大 2' }, shared: { d01: '共同' } },
  journal: { d01: { jun: { mood: '好' }, zi: { mood: '累' }, joint: { learned: '一起學' } }, d02: { jun: {}, zi: {}, joint: {} } },
  highlights: [{ id: 'h1', k: 'book:jun:1', text: '重點' }], albumNotes: [{ date: '2027-02-24', city: '德里', text: '第一天' }],
  customPack: ['頭燈', '轉接頭'], rates: { INR: 0.38, USD: 31 }, ratesDate: '2026-12-27', travelers: 2, theme: 'dark', deviceName: '均大的手機',
  medCard: { jun: { blood: 'O' }, zi: {} }, bookV81: { jun: { read: { c1: true } } }, keyTimes: { expenses: 'x' },
  ['x'.repeat(5)]: 1, custom: { d03: [{ t: '10:00', text: '自訂' }] }, buddhaStudyV70: { a: 1 }
});
S.notes['很長的鍵'.repeat(60)] = '長鍵';
const F = C.flatten(S, 'jun');
const recs = Object.values(F.recs);
ck('姿大的私人內容不會出現在均大的紀錄裡', !recs.some(r => r.space === 'zi') && F.foreign === 3, { foreign: F.foreign });
ck('均大的私人日誌進均大的私人空間', recs.some(r => r.space === 'jun' && r.col === 'st:flow_journal' && r.data.v === '均大的流日'));
ck('共同流日進共同空間', recs.some(r => r.space === 'shared' && r.col === 'st:flow_journal' && r.data.v === '共同'));
ck('舊版日誌：joint 進共同空間、jun 進均大空間', recs.some(r => r.space === 'shared' && r.col === 'st:journal' && r.key === 'd01' && r.data.p === 'joint') && recs.some(r => r.space === 'jun' && r.col === 'st:journal' && r.key === 'd01'));
ck('畫重點進登入者自己的空間', recs.some(r => r.space === 'jun' && r.col === 'st:highlights' && r.key === 'h1'));
ck('花費一筆一列、在共同空間', recs.filter(r => r.col === 'st:expenses' && r.space === 'shared').length === 3);
ck('顯示設定、裝置名稱不上傳', !recs.some(r => /theme|device_name|key_times|big/.test(r.col)));
ck('醫療卡在共同空間（兩人都看得到）', recs.some(r => r.space === 'shared' && r.col === 'st:med_card' && r.key === 'jun'));
ck('空白內容不建立紀錄', !recs.some(r => r.col === 'st:notes' && r.key === 'd02'));
ck('超過長度的鍵改用代號，原本的鍵存在內容裡', recs.some(r => r.col === 'st:notes' && r.key.startsWith('h~') && r.data.k && r.data.k.length > 180));
ck('所有紀錄的鍵長度都在 1–200', recs.every(r => r.key.length >= 1 && r.key.length <= 200));
ck('所有類別名稱都符合資料庫規則', recs.every(r => /^[a-z][a-z0-9_:-]{0,63}$/.test(r.col)));
// 3. 放回空白 STATE：和原本一樣（不含只在本機的、空白的、對方私人的）
const T = {}; recs.forEach(r => C.apply(T, r));
const want = JSON.parse(JSON.stringify(S));
for (const k of Object.keys(want)) if (C.LOCAL[k]) delete want[k];
want.flowJournal = { jun: { d01: '均大的流日' }, shared: { d01: '共同' } };
want.journal = { d01: { jun: { mood: '好' }, joint: { learned: '一起學' } } };
want.medCard = { jun: { blood: 'O' } };
const prune = o => { if (Array.isArray(o)) return o.map(prune); if (o && typeof o === 'object') { const r = {}; for (const k of Object.keys(o)) { const v = prune(o[k]); if (!C.isEmpty(v)) r[k] = v; } return r; } return o; };
const a = C.stable(prune(T)), b = C.stable(prune(want));
ck('拆開再放回：資料完全相同', a === b, a.length + ' vs ' + b.length + ' ' + [...Object.keys(prune(want))].filter(k => C.stable(prune(want)[k]) !== C.stable(prune(T)[k])).join(','));
const F2 = C.flatten(T, 'jun');
ck('放回後再拆開：紀錄一模一樣', Object.keys(F2.recs).length === recs.length && Object.keys(F.recs).every(k => F2.recs[k] && C.cmpOf(F2.recs[k].data) === C.cmpOf(F.recs[k].data)));
ck('鍵的順序不同仍視為相同', C.stable({ a: 1, b: { c: 2, d: 3 } }) === C.stable({ b: { d: 3, c: 2 }, a: 1 }));
// 4. 清單：新增、刪除、另一筆
const L = { expenses: [{ id: 'a', n: 1 }, { id: 'b', n: 2 }] };
C.apply(L, { space: 'shared', col: 'st:expenses', key: 'c', data: { v: { id: 'c', n: 3 }, i: 1 } });
ck('雲端新增的一筆放回原本的位置', L.expenses.map(x => x.id).join() === 'a,c,b');
C.apply(L, { space: 'shared', col: 'st:expenses', key: 'a', data: { v: { id: 'a', n: 9 } } });
ck('雲端修改的一筆原地更新', L.expenses[0].n === 9 && L.expenses.length === 3);
C.apply(L, { space: 'shared', col: 'st:expenses', key: 'b', data: { v: { id: 'b' } }, deleted: true });
ck('雲端刪除的一筆移除', L.expenses.map(x => x.id).join() === 'a,c');
C.apply(L, { space: 'shared', col: 'st:expenses', key: 'a~1a2b3c4d', data: { v: { id: 'a', n: 1 } } });
ck('「兩個都保留」的另一筆成為獨立的一筆（新編號）', L.expenses.length === 3 && L.expenses.some(x => x.id === 'a~1a2b3c4d' && x.n === 1) && L.expenses.some(x => x.id === 'a' && x.n === 9));
const W = { customPack: ['a'] }; C.apply(W, { space: 'shared', col: 'st:custom_pack', key: '#', data: { v: [] }, deleted: true });
ck('整份清單被刪除時變成空清單，不會變成別的型別', Array.isArray(W.customPack) && W.customPack.length === 0);
// 5. 三方合併
let m = C.merge3({ paid: false, note: '' }, { paid: true, note: '' }, { paid: false, note: '已付訂金' });
ck('兩人改同一筆的不同欄位：自動合併', m.ok && m.v.paid === true && m.v.note === '已付訂金', m);
m = C.merge3({ twd: 100 }, { twd: 120 }, { twd: 150 });
ck('兩人改同一個欄位成不同值：不自動合併（要你選）', !m.ok);
m = C.merge3('A', 'A', 'B');
ck('只有雲端改：採用雲端', m.ok && m.v === 'B');
m = C.merge3('A', undefined, 'A');
ck('這台裝置刪除、雲端沒改：刪除', m.ok && m.v === undefined);
m = C.merge3('A', undefined, 'B');
ck('這台裝置刪除、雲端改了：不自動處理（要你選）', !m.ok);
m = C.merge3(undefined, 'X', 'Y');
ck('兩台裝置各自新增同一個鍵、內容不同：要你選', !m.ok);
m = C.merge3(undefined, undefined, 'Y');
ck('只有雲端有：採用雲端', m.ok && m.v === 'Y');
m = C.merge3([{ date: '1', t: 'a' }], [{ date: '2', t: 'b' }, { date: '1', t: 'a' }], [{ date: '1', t: 'a' }, { date: '3', t: 'c' }]);
ck('沒有編號的清單：兩台裝置新增的都留下', m.ok && m.v.length === 3 && ['a', 'b', 'c'].every(t => m.v.some(x => x.t === t)), m);
m = C.merge3(['頭燈', '轉接頭'], ['頭燈'], ['頭燈', '轉接頭', '雨衣']);
ck('沒有編號的清單：一邊刪除、一邊新增，都照做', m.ok && C.stable(m.v.slice().sort()) === C.stable(['雨衣', '頭燈'].sort()), m);
m = C.merge3([{ id: 'a', s: 0 }, { id: 'b', s: 0 }], [{ id: 'a', s: 1 }, { id: 'b', s: 0 }], [{ id: 'a', s: 0 }, { id: 'b', s: 2 }, { id: 'c', s: 0 }]);
ck('有編號的清單：逐項合併', m.ok && m.v.length === 3 && m.v.find(x => x.id === 'a').s === 1 && m.v.find(x => x.id === 'b').s === 2, m);
m = C.merge3({ a: { x: 1 } }, { a: { x: 1 }, b: 2 }, { a: { x: 3 } });
ck('巢狀內容也能合併', m.ok && m.v.a.x === 3 && m.v.b === 2, m);
// 6. 不同人登入
const Z = C.flatten(S, 'zi');
ck('姿大登入：姿大的私人日誌進姿大的空間、均大的不上傳', Object.values(Z.recs).some(r => r.space === 'zi' && r.data.v === '姿大的流日') && !Object.values(Z.recs).some(r => r.space === 'jun'));
ck('姿大登入：畫重點進姿大自己的空間', Object.values(Z.recs).some(r => r.space === 'zi' && r.col === 'st:highlights'));
// 7. 自己的閱讀進度、只屬於這台裝置的部分
m = C.mergeField('readProg', { c1: { pct: 10 } }, { c1: { pct: 40 } }, { c1: { pct: 30 } });
ck('自己的閱讀進度在兩支手機不同：取讀得比較多的', m.ok && m.v.c1.pct === 40, m);
m = C.mergeField('notes', { d1: 'a' }, { d1: 'b' }, { d1: 'c' });
ck('共同筆記的文字不同：仍然要你選', !m.ok);
const RV = C.flatten({ readV81: { recent: ['x'], pos: { a: 300 }, fav: { a: true } } }, 'jun');
ck('閱讀捲動位置與最近頁面只留在這台裝置，書籤會同步', Object.values(RV.recs).length === 1 && Object.values(RV.recs)[0].key === 'fav');
const RT = { readV81: { recent: [], pos: { a: 1 }, fav: {} } }; C.apply(RT, { space: 'jun', col: 'st:read_v81', key: 'pos', data: { v: { a: 999 } } });
ck('雲端來的資料不會改掉這台裝置的閱讀位置', RT.readV81.pos.a === 1);
// 8. 公開模式的訪客（不指定是誰）
const G = C.flatten(S, '*');
ck('訪客：兩人的日誌都會同步到各自的空間，沒有「對方的私人紀錄」', G.foreign === 0 && Object.values(G.recs).some(r => r.space === 'zi' && r.data.v === '姿大的流日') && Object.values(G.recs).some(r => r.space === 'jun' && r.data.v === '均大的流日'));
ck('訪客：閱讀進度、畫重點只留在這台裝置', !Object.values(G.recs).some(r => /highlights|read_prog|book_v81/.test(r.col) && r.space !== 'jun' && r.space !== 'zi') && !Object.values(G.recs).some(r => r.col === 'st:highlights'));
console.log(`\n${fail} fail / ${pass + fail}`);
process.exit(fail ? 1 : 0);
