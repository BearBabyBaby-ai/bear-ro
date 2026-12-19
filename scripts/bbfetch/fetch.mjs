// 從 HANS 私服下載三轉、四轉需要的人物圖與技能特效（只下載清單內的檔案）
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {dirname, join} from 'node:path';
const BASE = process.env.BASE || 'https://ro.hans-webgametw.com/';
const OUT = process.argv[2] || 'out';
const list = (await readFile('scripts/bbfetch/list.txt', 'utf8')).split('\n').filter(Boolean);
let ok = 0, bad = [];
const q = list.slice();
async function worker() { while (q.length) { const p = q.shift(); try { const r = await fetch(BASE + p); if (!r.ok) throw Error(r.status); const b = Buffer.from(await r.arrayBuffer()); await mkdir(dirname(join(OUT, p)), {recursive: true}); await writeFile(join(OUT, p), b); ok++; } catch (e) { bad.push(p + ' ' + e.message); } } }
await Promise.all(Array.from({length: 16}, worker));
console.log('@@fetch ok', ok, 'bad', bad.length); console.log('@@bad', JSON.stringify(bad.slice(0, 30)));
