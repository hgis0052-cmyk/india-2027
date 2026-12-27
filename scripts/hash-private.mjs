// 由 private/tokens.json 產生 scripts/private-hashes.json（只含雜湊，不含原文）
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import { ROOT } from './assemble.mjs';
const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'private/tokens.json'), 'utf8'));
const vals = Object.values(tokens).filter(v => v.length <= 40).map(v => v.replace(/ /g, ''));
const set = [...new Set(vals)].map(v => crypto.createHash('sha256').update(v).digest('hex')).sort();
fs.writeFileSync(path.join(ROOT, 'scripts/private-hashes.json'), JSON.stringify({ note: '私人字串的 SHA-256，供 check-private.mjs 比對；原文只在 private/tokens.json（不進 Git）', sha256: set }, null, 1) + '\n');
console.log('寫入', set.length, '個雜湊');
