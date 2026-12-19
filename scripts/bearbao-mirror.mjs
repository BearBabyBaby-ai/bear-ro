// 熊寶模式：整批下載私服網站（只在 GitHub 自動流程中執行），算出大小
import {mkdir, writeFile, stat} from 'node:fs/promises';
import {dirname, join} from 'node:path';
const ORIGIN = process.env.SRC || 'https://ro-friends.kzsv2wygfg.workers.dev/';
const OUT = process.env.OUT || 'mirror';
const seen = new Set(), queue = [], failed = [], sizes = new Map();
const EXT = /\.(js|mjs|css|json|png|jpg|jpeg|gif|webp|svg|mp3|ogg|wav|bin|pack|wasm|html|txt|ico|woff2?|glb|gltf|ttf|webm|mp4|atlas|fnt)$/i;
function add(path) {
  path = path.replace(/^\.\//, '').replace(/[?#].*$/, '');
  if (!path || path.startsWith('http') || path.startsWith('data:') || path.includes('..') || path.length > 300) return;
  if (!EXT.test(path)) return;
  if (seen.has(path)) return;
  seen.add(path); queue.push(path);
}
function scan(path, text) {
  const dir = path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : '';
  const re = /["'`]((?:\.\/)?[A-Za-z0-9_@%+\-./\u4e00-\u9fff]+\.[A-Za-z0-9]{2,5})(?:\?[^"'`]*)?["'`]/g;
  let m;
  while ((m = re.exec(text))) {
    const p = m[1];
    add(p);
    if (!p.startsWith('/') && dir) add(dir + p.replace(/^\.\//, ''));
    if (path.startsWith('build/') && !p.includes('/')) add('build/' + p.replace(/^\.\//, ''));
  }
  for (const m2 of text.matchAll(new RegExp(ORIGIN.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '([^"\'`\\s)]+)', 'g'))) add(m2[1]);
}
async function get(path) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(ORIGIN + encodeURI(path));
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(String(r.status));
      return Buffer.from(await r.arrayBuffer());
    } catch (e) { if (i === 2) throw e; await new Promise(r => setTimeout(r, 1000 * (i + 1))); }
  }
}
['index.html', 'sw.js', 'assets/manifest.json', 'assets/maps-packed.json', 'assets/field-data.json', 'assets/mobdefs-extra.json',
 'app-manifest.json', 'talents.html', 'legal.html', 'credits.html', 'online-lobby.js', 'ro-bots.js', 'release.json', 'favicon.ico'].forEach(add);
async function worker() {
  while (queue.length) {
    const path = queue.shift();
    try {
      const buf = await get(path);
      if (!buf) { failed.push('404 ' + path); continue; }
      const file = join(OUT, path);
      await mkdir(dirname(file), {recursive: true});
      await writeFile(file, buf);
      sizes.set(path, buf.length);
      if (/\.(js|mjs|css|json|html)$/i.test(path) && buf.length < 20e6) {
        const text = buf.toString('utf8');
        scan(path, text);
        if (path === 'sw.js') { const b = /atob\('([^']+)'\)/.exec(text); if (b) for (const [f] of JSON.parse(Buffer.from(b[1], 'base64').toString())) add(f); }
        if (path === 'assets/maps-packed.json') { try { for (const n of JSON.parse(text)) add('assets/maps/' + n + '.pack'); } catch {} }
        if (path === 'assets/manifest.json') { try { const m = JSON.parse(text); JSON.stringify(m, (k, v) => { if (typeof v === 'string') add('assets/' + v); return v; }); } catch {} }
      }
    } catch (e) { failed.push('ERR ' + path + ' ' + e.message); }
  }
}
for (let round = 0; round < 6 && queue.length; round++) await Promise.all(Array.from({length: 24}, worker));
let total = 0; const byDir = new Map();
for (const [p, s] of sizes) { total += s; const d = p.split('/').slice(0, 2).join('/'); byDir.set(d, (byDir.get(d) || 0) + s); }
const mb = n => (n / 1048576).toFixed(1) + ' MB';
const lines = [`# 私服下載結果`, `檔案數：${sizes.size}，總大小：${mb(total)}，失敗：${failed.length}`, '', '| 資料夾 | 大小 |', '|---|---|',
  ...[...byDir].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([d, s]) => `| ${d} | ${mb(s)} |`), '', '最大檔案：',
  ...[...sizes].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([p, s]) => `- ${p} ${mb(s)}`), '', '失敗（前 40）：', ...failed.slice(0, 40).map(f => '- ' + f)];
await writeFile('mirror-report.md', lines.join('\n'));
console.log(lines.join('\n'));
