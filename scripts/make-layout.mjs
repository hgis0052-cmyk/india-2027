// 由 private/ 產生 src/app/private-layout.json：每段私人內容的長度（不含內容本身），
// 以及舊版 V9.0-b1 頁面的 SHA-256。App 用它從舊版離線檔案裡切出私人內容並上傳到資料庫。
import fs from 'fs'; import path from 'path';
import { ROOT } from './assemble.mjs';
const P = path.join(ROOT, 'private');
const tokens = JSON.parse(fs.readFileSync(path.join(P, 'tokens.json'), 'utf8'));
const len = {};
for (const f of fs.readdirSync(path.join(P, 'statements'))) len[f.replace(/\.js$/, '')] = fs.readFileSync(path.join(P, 'statements', f), 'utf8').length;
for (const [id, v] of Object.entries(tokens)) len[id] = v.length;
const legacySha = fs.readFileSync(path.join(P, 'legacy-sha256.txt'), 'utf8').split(/\s+/)[0];
fs.writeFileSync(path.join(ROOT, 'src/app/private-layout.json'), JSON.stringify({ note: '私人內容的長度（UTF-16 字元數），不含內容', legacySha, length: len }, null, 1) + '\n');
console.log('private-layout.json', Object.keys(len).length, '段');
