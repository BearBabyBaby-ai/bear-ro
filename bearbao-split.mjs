// 熊寶模式：把 assets 分到三個素材程式庫（與 sw 用同一個算法）
import {readFile, writeFile} from 'node:fs/promises';
const OUT = process.env.OUT || 'mirror';
const PARTS = 3, LIMIT = 850 * 1048576;
export function part(salt, path) { let h = 2166136261 >>> 0; const s = salt + ':' + path; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h % PARTS; }
const rows = (await readFile(OUT + '/mirror-files.tsv', 'utf8')).trim().split('\n').map(l => l.split('\t')).filter(([p]) => p.startsWith('assets/'));
let best = null;
for (let salt = 0; salt < 2000; salt++) {
  const tot = Array(PARTS).fill(0);
  for (const [p, s] of rows) tot[part(salt, p)] += +s;
  const max = Math.max(...tot);
  if (!best || max < best.max) best = {salt, max, tot};
  if (max < LIMIT) break;
}
const map = {salt: best.salt, parts: PARTS, base: 'https://bearbabybaby-ai.github.io/bear-ro-assets', prefix: 'assets/', sizesMB: best.tot.map(t => +(t / 1048576).toFixed(1))};
await writeFile(OUT + '/bearbao-assets-map.json', JSON.stringify(map, null, 1));
console.log('分配：', JSON.stringify(map));
if (best.max >= 1000 * 1048576) { console.error('有一份超過 1000 MB，要多開程式庫'); process.exit(1); }
