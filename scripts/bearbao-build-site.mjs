// 熊寶模式：把私服程式（privserver-code 分支）＋熊寶覆蓋檔組成要發布的網站
// 用法：node scripts/bearbao-build-site.mjs <私服程式資料夾> <輸出資料夾>
import {readFile, writeFile, cp, rm, mkdir, readdir} from 'node:fs/promises';
import {join} from 'node:path';
const [SRC, OUT] = process.argv.slice(2);
if (!SRC || !OUT) throw Error('用法：node scripts/bearbao-build-site.mjs <私服程式資料夾> <輸出資料夾>');
const OVERLAY = new URL('../bearbao-site/', import.meta.url).pathname;
const V = Date.now().toString(36);
const SKIP = new Set(['mirror-files.tsv', 'mirror-report.md', 'bearbao-split.mjs', 'online-lobby.js', 'manifest.json', 'maps-packed.json', 'field-data.json', 'mobdefs-extra.json', '.git']);
await rm(OUT, {recursive: true, force: true}); await mkdir(OUT, {recursive: true});
for (const e of await readdir(SRC)) if (!SKIP.has(e)) await cp(join(SRC, e), join(OUT, e), {recursive: true});
await cp(OVERLAY, OUT, {recursive: true});
const map = JSON.parse(await readFile(join(SRC, 'bearbao-assets-map.json'), 'utf8'));
const fail = m => { console.error('組網站失敗：' + m); process.exit(1); };

// ---- index.html ----
let html = await readFile(join(SRC, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/g)].map(m => m[0]);
let removed = 0;
for (const s of scripts) {
  const inline = !/\ssrc=/.test(s.slice(0, s.indexOf('>')));
  // 會清掉存檔的程式、紅色錯誤框、連私服自己伺服器的大廳
  if ((inline && /localStorage\.removeItem/.test(s) && /reset|removeItem\(k\)/.test(s)) || (inline && /addEventListener\('error'/.test(s) && /2147483647/.test(s))) { html = html.replace(s, ''); removed++; }
  else if (/online-lobby\.js/.test(s)) { html = html.replace(s, `<script type="module" src="./bearbao-lobby.js?v=${V}"></script>`); removed++; }
}
if (!html.includes('bearbao-lobby.js')) fail('找不到原本的大廳程式位置');
if (/ro-player-reset|online-lobby/.test(html)) fail('還有清存檔或私服大廳程式');
// 只允許連熊寶自己的素材網站與熊寶的 Google 雲端程式，其他伺服器一律擋掉
const ASSET = 'https://bearbabybaby-ai.github.io';
const csp = ["default-src 'self'", "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com", `img-src 'self' data: blob: ${ASSET}`, `media-src 'self' data: blob: ${ASSET}`,
  `connect-src 'self' data: blob: ${ASSET} https://script.google.com https://script.googleusercontent.com https://fonts.googleapis.com https://fonts.gstatic.com`,
  "worker-src 'self' blob:", "frame-src 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join('; ');
const head = `<meta http-equiv="Content-Security-Policy" content="${csp}" />\n    <script src="./bearbao-mode.js?v=${V}"></script>`;
html = html.replace(/<meta charset="UTF-8"\s*\/?>/i, m => m + '\n    ' + head);
if (!html.includes('Content-Security-Policy')) fail('沒有加到連線限制');
html = html.replace(/<title>[\s\S]*?<\/title>/, '<title>熊寶倖存者</title>');
html = html.replace(/<meta (name|property)="(description|og:[a-z]+|twitter:[a-z]+)"[^>]*>\s*/g, '');
html = html.replace('</head>', `  <link rel="stylesheet" href="./bearbao-mode.css?v=${V}">\n  </head>`);
const logo = `<div class="sp-logo bb-logo"><div class="bb-logo-row"><img class="bb-bear" src="app-icons/bearbao.png" alt="熊寶" /><div class="bb-title"><span class="bb-big">熊寶</span><b class="bb-ribbon">倖存者</b></div></div><small class="bb-sub">熊寶模式・RO Survivors</small></div>`;
const before = html;
html = html.replace(/<div class="sp-logo">[\s\S]*?<div class="sp-tags">[\s\S]*?<\/div>\s*<\/div>/, logo);
if (html === before) fail('找不到首頁標題');
html = html.replace(/[\u200b-\u200d\u2060\ufeff]/g, '');
await writeFile(join(OUT, 'index.html'), html);

// ---- 難度滑桿（數量、傷害、HP、速度、事件）上限調到 5000（熊寶 12/19 要求）；獎勵算法不變 ----
const DIFF_MAX = 5000;
let diffPatched = 0;
for (const f of await readdir(join(OUT, 'build'))) {
  if (!f.endsWith('.js')) continue;
  const file = join(OUT, 'build', f);
  let js = await readFile(file, 'utf8');
  const at = js.indexOf("{'key':'count','name':'N\\xfamero\\x20de\\x20enemigos'") >= 0 ? js.indexOf("{'key':'count','name':'N\\xfamero\\x20de\\x20enemigos'") : js.indexOf("{'key':'count','name':'Número\\x20de\\x20enemigos'");
  if (at < 0) continue;
  const seg = js.slice(at, at + 1500);
  const m = /=\((\w+),(\w+)\)=>\2\?\1\[[^\]]+\]:\1\[[^\]]+\]/.exec(seg);
  if (!m) continue;
  js = js.slice(0, at) + seg.replace(m[0], `=(${m[1]},${m[2]})=>${DIFF_MAX}`) + js.slice(at + 1500);
  await writeFile(file, js); diffPatched++;
}
if (!diffPatched) console.warn('注意：找不到難度滑桿上限，這次沒調');

// ---- sw.js：素材改向熊寶的三個素材網站拿 ----
let sw = await readFile(join(SRC, 'sw.js'), 'utf8');
const patch = `// 熊寶模式：assets/ 底下的檔案改向熊寶的素材網站拿（${map.parts} 份）
const BEARBAO = ${JSON.stringify({salt: map.salt, parts: map.parts, base: map.base})};
const bbScope = new URL(self.registration.scope);
function bbPart(path) { let h = 2166136261 >>> 0; const s = BEARBAO.salt + ':' + path; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h % BEARBAO.parts; }
function bbRemote(u) {
  const url = new URL(u, bbScope);
  if (url.origin !== bbScope.origin || !url.pathname.startsWith(bbScope.pathname + 'assets/')) return null;
  const rel = decodeURIComponent(url.pathname.slice(bbScope.pathname.length));
  return BEARBAO.base + (bbPart(rel) + 1) + '/' + rel.split('/').map(encodeURIComponent).join('/') + url.search;
}
const bbFetch = self.fetch.bind(self);
self.fetch = (input, init) => {
  const u = typeof input === 'string' ? input : input && input.url;
  const r = u && bbRemote(u);
  if (!r) return bbFetch(input, init);
  const opt = {cache: (init && init.cache) || (typeof input !== 'string' && input.cache) || 'default', signal: init && init.signal};
  const range = typeof input !== 'string' && input.headers && input.headers.get('range');
  if (range) opt.headers = {range};
  return bbFetch(r, opt);
};
// 音樂（Range 分段）原本直接走網路，這裡也轉去素材網站
self.addEventListener('fetch', (e) => { if (e.request.method === 'GET' && e.request.headers.has('range') && bbRemote(e.request.url)) e.respondWith(self.fetch(e.request)); });
`;
const nl = sw.indexOf('\n');
sw = sw.slice(0, nl + 1) + patch + sw.slice(nl + 1);
sw = sw.replace(/'ro-(assets-[^']+)'/, (m, a) => `'ro-${a}-bearbao'`);
sw = sw.replace("if (url.pathname === SCOPE.pathname + 'online-lobby.js') { e.respondWith(networkFirst(req, SHELL)); return; }", '');
await writeFile(join(OUT, 'sw.js'), sw);

// ---- 安裝名稱 ----
try { const m = JSON.parse(await readFile(join(OUT, 'app-manifest.json'), 'utf8')); m.name = '熊寶倖存者'; m.short_name = '熊寶倖存者'; delete m.description; await writeFile(join(OUT, 'app-manifest.json'), JSON.stringify(m, null, 1)); } catch {}
await writeFile(join(OUT, '.nojekyll'), '');
console.log(`網站組好：難度上限調整 ${diffPatched} 個檔，拿掉 ${removed} 段程式，素材分 ${map.parts} 份（salt ${map.salt}）`);
