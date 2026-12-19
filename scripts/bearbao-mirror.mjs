// 熊寶模式：整批下載私服網站（只在 GitHub 自動流程中執行）
import {mkdir, writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
const ORIGIN = process.env.SRC || 'https://ro-friends.kzsv2wygfg.workers.dev/';
const OUT = process.env.OUT || 'mirror';
const seen = new Set(), queue = [], failed = [], sizes = new Map();
const EXT = /\.(js|mjs|css|json|png|jpg|jpeg|gif|webp|svg|mp3|ogg|wav|bin|pack|wasm|html|txt|ico|woff2?|glb|gltf|ttf|webm|mp4|atlas|fnt|gnd|rsw|gat|rsm|spr|act|pal|bmp|tga|xml|lub|lua)$/i;
function add(path) {
  path = path.replace(/^\.?\//, '').replace(/[?#].*$/, '');
  if (!path || /^(https?:|data:|blob:)/.test(path) || path.includes('..') || path.length > 300) return;
  if (!EXT.test(path) || seen.has(path)) return;
  seen.add(path); queue.push(path);
}
function scan(path, text) {
  const dir = path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : '';
  const re = /["'`]((?:\.\/|\/)?[A-Za-z0-9_@%+\-./\u4e00-\u9fff]+\.[A-Za-z0-9]{2,5})(?:\?[^"'`]*)?["'`]/g;
  let m;
  while ((m = re.exec(text))) {
    const p = m[1].replace(/^\.?\//, '');
    add(p);
    if (dir) add(dir + p);
    if (!p.startsWith('assets/')) add('assets/' + p);
    if (!p.includes('/')) add('build/' + p);
  }
  for (const m3 of text.matchAll(/url\(\s*['"]?([^'")]+?)['"]?\s*\)/g)) {
    const u = m3[1]; if (/^(data:|https?:|#)/.test(u)) continue;
    const parts = (dir + u).split('/'), outp = [];
    for (const s of parts) { if (s === '..') outp.pop(); else if (s && s !== '.') outp.push(s); }
    add(outp.join('/'));
  }
  for (const m2 of text.matchAll(new RegExp(ORIGIN.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '([^"\'`\\s)]+)', 'g'))) add(m2[1]);
}
async function get(path) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(ORIGIN + encodeURI(path));
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(String(r.status));
      const ct = r.headers.get('content-type') || '';
      const buf = Buffer.from(await r.arrayBuffer());
      // 不存在的路徑會回首頁
      if (ct.includes('text/html') && !/\.html$/i.test(path)) return null;
      return buf;
    } catch (e) { if (i === 3) throw e; await new Promise(r => setTimeout(r, 1500 * (i + 1))); }
  }
}
['index.html', 'sw.js', 'splash/geffen.jpg', 'splash/geffen-mask.svg', 'status.json', 'assets/manifest.json', 'assets/maps-packed.json', 'assets/field-data.json', 'assets/mobdefs-extra.json',
 'app-manifest.json', 'talents.html', 'legal.html', 'credits.html', 'release.json', 'favicon.ico'].forEach(add);
async function worker() {
  while (queue.length) {
    const path = queue.shift();
    try {
      const buf = await get(path);
      if (!buf) { failed.push(path); continue; }
      const file = join(OUT, path);
      await mkdir(dirname(file), {recursive: true});
      await writeFile(file, buf);
      sizes.set(path, buf.length);
      if (/\.(js|mjs|css|json|html)$/i.test(path) && buf.length < 20e6) {
        const text = buf.toString('utf8');
        scan(path, text);
        if (path === 'sw.js') { const b = /atob\('([^']+)'\)/.exec(text); if (b) try { for (const [f] of JSON.parse(Buffer.from(b[1], 'base64').toString())) add(f); } catch {} }
        // 沒打包的地圖：程式會組出這些檔名，原始碼裡找不到
        { const mm = /^assets\/maps\/([^/]+)\/map\.json$/.exec(path); if (mm) for (const f of ['models.bin', 'models.json', 'ambient.json', 'altitude.bin', 'atlas.png', 'cells.bin', 'heights.bin', 'light.png', 'minimap.png', 'shadow.png', 'walk.bin', 'walls.bin', 'water.bin', 'water.png', 'water.json', 'effects.json', 'sounds.json', 'lights.json', ...Array.from({length: 32}, (_, i) => 'water/w' + i + '.jpg')]) add('assets/maps/' + mm[1] + '/' + f); }
        if (path === 'assets/maps-packed.json') { try { const j = JSON.parse(text); for (const n of (Array.isArray(j) ? j : Object.keys(j))) add('assets/maps/' + n + '.pack'); } catch {} }
        if (/\.json$/i.test(path)) { try { JSON.stringify(JSON.parse(text), (k, v) => { if (typeof v === 'string' && EXT.test(v)) { add(v); add('assets/' + v.replace(/^\.?\//, '')); if (dir(path)) add(dir(path) + v.replace(/^\.?\//, '')); } return v; }); } catch {} }
      }
    } catch (e) { failed.push('ERR ' + path + ' ' + e.message); }
  }
}
function dir(p) { return p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : ''; }
for (let round = 0; round < 8 && queue.length; round++) await Promise.all(Array.from({length: 24}, worker));
let total = 0; const byDir = new Map();
for (const [p, s] of sizes) { total += s; const d = p.split('/').slice(0, 2).join('/'); byDir.set(d, (byDir.get(d) || 0) + s); }
// 真正缺的：只算 assets/ 底下、且沒有其他寫法成功的
const realMiss = failed.filter(f => f.startsWith('ERR ') || (f.startsWith('assets/') && !sizes.has(f)));
const errs = failed.filter(f => f.startsWith('ERR '));
const missDir = new Map(); for (const f of realMiss) { const d = f.replace(/^ERR /, '').split('/').slice(0, 2).join('/'); missDir.set(d, (missDir.get(d) || 0) + 1); }
const mb = n => (n / 1048576).toFixed(1) + ' MB';
const lines = [`# 私服下載結果`, `檔案數：${sizes.size}，總大小：${mb(total)}，嘗試失敗：${failed.length}，assets 底下找不到：${realMiss.length}，連線錯誤：${errs.length}`, '', '| 資料夾 | 大小 |', '|---|---|',
  ...[...byDir].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([d, s]) => `| ${d} | ${mb(s)} |`), '', '找不到（依資料夾）：',
  ...[...missDir].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([d, n]) => `- ${d} ${n}`), '', '連線錯誤（前 30）：', ...errs.slice(0, 30).map(f => '- ' + f),
  '', 'assets 找不到範例（前 60）：', ...realMiss.filter(f => !f.startsWith('ERR')).slice(0, 60).map(f => '- ' + f)];
await writeFile('mirror-report.md', lines.join('\n'));
await writeFile(join(OUT, 'mirror-files.tsv'), [...sizes].sort().map(([p, s]) => p + '\t' + s).join('\n') + '\n');
console.log(lines.join('\n'));
