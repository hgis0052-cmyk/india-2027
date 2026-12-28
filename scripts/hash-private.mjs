// 由 private/tokens.json 與 private/check-key.txt 產生 scripts/private-hashes.json（只含加密鑰的雜湊，不含原文）
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import { ROOT } from './assemble.mjs';
const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'private/tokens.json'), 'utf8'));
// 只存在私人資料庫、不是 @@TOKEN 的私人字串（例如 V10.0 國內航班號），放在 private/hash-extra.json
const extraP = path.join(ROOT, 'private/hash-extra.json');
const extra = fs.existsSync(extraP) ? JSON.parse(fs.readFileSync(extraP, 'utf8')) : [];
const vals = Object.values(tokens).concat(extra).filter(v => v.length <= 40).map(v => v.replace(/ /g, ''));
const key = fs.readFileSync(path.join(ROOT, 'private/check-key.txt'), 'utf8').trim();
const set = [...new Set(vals)].map(v => crypto.createHmac('sha256', key).update(v).digest('hex')).sort();
fs.writeFileSync(path.join(ROOT, 'scripts/private-hashes.json'), JSON.stringify({ note: '私人字串的 HMAC-SHA256（密鑰不在倉庫裡），供 check-private.mjs 比對；原文只在 private/tokens.json（不進 Git）', hmac: set }, null, 1) + '\n');
console.log('寫入', set.length, '個雜湊');
