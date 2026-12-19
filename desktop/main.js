// 熊寶倖存者 Windows 單機版
// 遊戲程式與素材都存在電腦裡，由電腦自己執行；開啟時到 GitHub 檢查新版，有就下載更新。
const {app, BrowserWindow, net, Menu, shell} = require('electron');
const http = require('node:http');
const PORT = 47615; // 固定埠：存檔（localStorage）跟著網址走，固定才不會不見
const path = require('node:path');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const AdmZip = require('adm-zip');

const SITE_URL = 'https://bearbabybaby-ai.github.io/bear-ro/';
const ASSET_BASE = 'https://bearbabybaby-ai.github.io/bear-ro-assets';
const ASSET_PARTS = 3, ASSET_SALT = 0;

// 背景（縮小、切到別的程式）也照常跑
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('ignore-gpu-blocklist');


const DATA = () => app.getPath('userData');
const BUNDLED = () => process.env.BEARRO_SITE || path.join(process.resourcesPath || __dirname, 'site');
const SITE_DIR = () => path.join(DATA(), 'site');
const ASSET_DIR = () => path.join(DATA(), 'assets');
let siteRoot = null;

function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } }
function siteVersion(dir) { const v = readJson(path.join(dir, 'desktop', 'version.json')); return v && v.v || ''; }

async function updateSite(win) {
  if (process.env.BEARRO_SITE) return false;
  try {
    const r = await net.fetch(SITE_URL + 'desktop/version.json?t=' + Date.now(), {cache: 'no-store'});
    if (!r.ok) return false;
    const remote = (await r.json()).v;
    const local = siteVersion(siteRoot);
    if (!remote || remote === local) return false;
    if (win) win.setTitle('熊寶倖存者　下載更新中…');
    const z = await net.fetch(SITE_URL + 'desktop/site.zip?v=' + encodeURIComponent(remote));
    if (!z.ok) return false;
    const buf = Buffer.from(await z.arrayBuffer());
    const tmp = path.join(DATA(), 'site-new');
    await fsp.rm(tmp, {recursive: true, force: true});
    new AdmZip(buf).extractAllTo(tmp, true);
    if (siteVersion(tmp) !== remote) throw Error('更新檔版本不符');
    await fsp.rm(SITE_DIR(), {recursive: true, force: true});
    await fsp.rename(tmp, SITE_DIR());
    siteRoot = SITE_DIR();
    return true;
  } catch (e) { console.warn('更新失敗', e); return false; }
}

function assetPart(rel) { let h = 2166136261 >>> 0; const s = ASSET_SALT + ':' + rel; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h % ASSET_PARTS; }
function assetUrl(rel, part) { return ASSET_BASE + ((part == null ? assetPart(rel) : part) + 1) + '/' + rel.split('/').map(encodeURIComponent).join('/'); }
const pending = new Map();
async function fetchAsset(rel, part) {
  const file = path.join(ASSET_DIR(), ...rel.split('/'));
  try { await fsp.access(file); return file; } catch {}
  if (pending.has(rel)) return pending.get(rel);
  const job = (async () => {
    const r = await net.fetch(assetUrl(rel, part));
    if (!r.ok) throw Error('素材 ' + r.status + ' ' + rel);
    const buf = Buffer.from(await r.arrayBuffer());
    await fsp.mkdir(path.dirname(file), {recursive: true});
    const tmp = file + '.part' + process.pid + Math.random().toString(36).slice(2);
    await fsp.writeFile(tmp, buf); await fsp.rename(tmp, file).catch(() => {});
    return file;
  })();
  pending.set(rel, job);
  try { return await job; } finally { pending.delete(rel); }
}

// 第一次開啟：另一條執行緒把全部素材下載到電腦（不卡視窗），之後完全不用網路
function prefetchAll(win) {
  let list = readJson(path.join(siteRoot, 'desktop', 'assets-list.json'));
  if (!list || !list.length) return;
  if (process.env.BEARRO_PREFETCH_LIMIT) list = list.slice(0, +process.env.BEARRO_PREFETCH_LIMIT);
  const {Worker} = require('node:worker_threads');
  const w = new Worker(path.join(__dirname, 'prefetch.js').replace('app.asar' + path.sep, 'app.asar.unpacked' + path.sep), {workerData: {list, dir: ASSET_DIR(), base: ASSET_BASE}});
  w.on('message', m => {
    if (!win || win.isDestroyed()) return;
    const pct = Math.floor(m.have * 100 / m.total);
    win.setTitle(m.have >= m.total ? '熊寶倖存者' : m.done ? '熊寶倖存者　素材 ' + pct + '%（下次開啟會接著下載）' : '熊寶倖存者　素材下載到電腦 ' + pct + '%（' + m.have + ' / ' + m.total + '）');
  });
  w.on('error', e => console.warn('素材下載', e));
}

const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.bin': 'application/octet-stream', '.webmanifest': 'application/manifest+json'};
async function serve(req, res) {
  try {
    const u = new URL(req.url, 'http://127.0.0.1');
    let rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    if (!rel || rel.endsWith('/')) rel += 'index.html';
    if (process.env.BEARRO_DEBUG) console.log('serve', rel);
    if (rel.split('/').includes('..')) { res.writeHead(400); return res.end(); }
    if (rel === 'sw.js') { res.writeHead(404); return res.end(); } // 單機版不用網頁背景程式
    let file = null;
    if (rel.startsWith('assets/')) file = await fetchAsset(rel);
    else for (const root of [siteRoot, BUNDLED()]) { const f = path.join(root, ...rel.split('/')); const st = await fsp.stat(f).catch(() => null); if (st && st.isFile()) { file = f; break; } }
    if (!file) { res.writeHead(404); return res.end(); }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const size = (await fsp.stat(file)).size, range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (range) {
      const start = range[1] ? +range[1] : 0, end = range[2] ? Math.min(+range[2], size - 1) : size - 1;
      res.writeHead(206, {'content-type': type, 'content-range': `bytes ${start}-${end}/${size}`, 'accept-ranges': 'bytes', 'content-length': end - start + 1});
      return fs.createReadStream(file, {start, end}).pipe(res);
    }
    res.writeHead(200, {'content-type': type, 'content-length': size, 'accept-ranges': 'bytes', 'cache-control': 'no-cache'});
    fs.createReadStream(file).pipe(res);
  } catch (e) { try { res.writeHead(502); res.end(String(e.message || e)); } catch {} }
}
function startServer() {
  return new Promise((ok, bad) => {
    const srv = http.createServer(serve);
    srv.once('error', bad);
    srv.listen(PORT, '127.0.0.1', () => ok(srv));
  });
}

async function main() {
  if (!app.requestSingleInstanceLock()) { app.quit(); return; }
  app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  await app.whenReady();
  Menu.setApplicationMenu(null);
  const local = SITE_DIR();
  siteRoot = fs.existsSync(path.join(local, 'index.html')) && siteVersion(local) && (process.env.BEARRO_SITE ? false : true) ? local : BUNDLED();
  try { await startServer(); } catch (e) { const {dialog} = require('electron'); dialog.showErrorBox('熊寶倖存者', '熊寶倖存者已經開著了（或埠 ' + PORT + ' 被占用）。'); app.quit(); return; }
  const win = new BrowserWindow({width: 1366, height: 820, minWidth: 900, minHeight: 600, title: '熊寶倖存者', backgroundColor: '#fdf6ec', icon: path.join(__dirname, 'icon.png'),
    webPreferences: {backgroundThrottling: false, contextIsolation: true, nodeIntegration: false, spellcheck: false}});
  win.webContents.setUserAgent(win.webContents.getUserAgent() + ' BearRODesktop');
  win.on('page-title-updated', e => e.preventDefault());
  if (process.env.BEARRO_DEBUG) { win.webContents.on('console-message', (e, ...a) => console.log('page', JSON.stringify(a).slice(0, 300))); win.webContents.on('did-fail-load', (e, c, d, u) => console.log('failload', c, d, u)); win.webContents.on('render-process-gone', (e, d) => console.log('gone', JSON.stringify(d))); }
  win.webContents.setWindowOpenHandler(({url}) => { if (/^https?:/.test(url)) shell.openExternal(url); return {action: 'deny'}; });
  win.webContents.on('before-input-event', (e, inp) => { if (inp.type === 'keyDown' && inp.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  const updated = await updateSite(win);
  win.setTitle('熊寶倖存者');
  await win.loadURL('http://127.0.0.1:' + PORT + '/index.html');
  if (updated) win.webContents.executeJavaScript("console.log('熊寶單機版：已更新到最新版')").catch(() => {});
  if (!process.env.BEARRO_NOPREFETCH) prefetchAll(win);
}
app.on('window-all-closed', () => app.quit());
main();
