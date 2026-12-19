// 熊寶倖存者 Windows 單機版
// 遊戲程式與素材都存在電腦裡，由電腦自己執行；開啟時到 GitHub 檢查新版，有就下載更新。
const {app, BrowserWindow, protocol, net, Menu, shell} = require('electron');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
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

protocol.registerSchemesAsPrivileged([{scheme: 'bearro', privileges: {standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true}}]);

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
  if (fs.existsSync(file)) return file;
  if (pending.has(rel)) return pending.get(rel);
  const job = (async () => {
    const r = await net.fetch(assetUrl(rel, part));
    if (!r.ok) throw Error('素材 ' + r.status + ' ' + rel);
    const buf = Buffer.from(await r.arrayBuffer());
    await fsp.mkdir(path.dirname(file), {recursive: true});
    const tmp = file + '.part' + process.pid + Math.random().toString(36).slice(2);
    await fsp.writeFile(tmp, buf); await fsp.rename(tmp, file);
    return file;
  })();
  pending.set(rel, job);
  try { return await job; } finally { pending.delete(rel); }
}

// 第一次開啟：背景把全部素材下載到電腦，之後完全不用網路
async function prefetchAll(win) {
  const list = readJson(path.join(siteRoot, 'desktop', 'assets-list.json'));
  if (!list || !list.length) return;
  let done = 0, need = list.filter(([rel]) => !fs.existsSync(path.join(ASSET_DIR(), ...rel.split('/'))));
  const total = need.length; if (!total) return;
  let i = 0;
  const worker = async () => { while (i < need.length) { const [rel, , part] = need[i++]; try { await fetchAsset(rel, part); } catch {} done++; if (win && !win.isDestroyed() && (done % 20 === 0 || done === total)) win.setTitle(done === total ? '熊寶倖存者' : '熊寶倖存者　素材下載到電腦 ' + Math.floor(done * 100 / total) + '%'); } };
  await Promise.all(Array.from({length: 6}, worker));
}

const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.bin': 'application/octet-stream', '.webmanifest': 'application/manifest+json'};
async function send(file) {
  const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const r = await net.fetch(pathToFileURL(file).toString());
  return new Response(r.body, {status: 200, headers: {'content-type': type}});
}

function handler() {
  protocol.handle('bearro', async (req) => {
    const u = new URL(req.url);
    if (process.env.BEARRO_DEBUG) console.log('serve', req.url);
    let rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    if (!rel || rel.endsWith('/')) rel += 'index.html';
    if (rel.split('/').includes('..')) return new Response('', {status: 400});
    if (rel === 'sw.js') return new Response('', {status: 404}); // 單機版不用網頁背景程式
    try {
      if (rel.startsWith('assets/')) return await send(await fetchAsset(rel));
      for (const root of [siteRoot, BUNDLED()]) { const f = path.join(root, ...rel.split('/')); if (fs.existsSync(f) && fs.statSync(f).isFile()) return await send(f); }
      return new Response('', {status: 404});
    } catch (e) { return new Response(String(e.message || e), {status: 502}); }
  });
}

async function main() {
  await app.whenReady();
  Menu.setApplicationMenu(null);
  const local = SITE_DIR();
  siteRoot = fs.existsSync(path.join(local, 'index.html')) && siteVersion(local) && (process.env.BEARRO_SITE ? false : true) ? local : BUNDLED();
  handler();
  const win = new BrowserWindow({width: 1366, height: 820, minWidth: 900, minHeight: 600, title: '熊寶倖存者', backgroundColor: '#fdf6ec', icon: path.join(__dirname, 'icon.png'),
    webPreferences: {backgroundThrottling: false, contextIsolation: true, nodeIntegration: false, spellcheck: false}});
  win.on('page-title-updated', e => e.preventDefault());
  if (process.env.BEARRO_DEBUG) { win.webContents.on('console-message', (e, ...a) => console.log('page', JSON.stringify(a).slice(0, 300))); win.webContents.on('did-fail-load', (e, c, d, u) => console.log('failload', c, d, u)); win.webContents.on('render-process-gone', (e, d) => console.log('gone', JSON.stringify(d))); }
  win.webContents.setWindowOpenHandler(({url}) => { if (/^https?:/.test(url)) shell.openExternal(url); return {action: 'deny'}; });
  win.webContents.on('before-input-event', (e, inp) => { if (inp.type === 'keyDown' && inp.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  const updated = await updateSite(win);
  win.setTitle('熊寶倖存者');
  await win.loadURL('bearro://app/index.html');
  if (updated) win.webContents.executeJavaScript("console.log('熊寶單機版：已更新到最新版')").catch(() => {});
  if (!process.env.BEARRO_NOPREFETCH) prefetchAll(win).catch(() => {});
}
app.on('window-all-closed', () => app.quit());
main();
