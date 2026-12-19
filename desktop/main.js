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
app.commandLine.appendSwitch('ignore-gpu-blocklist'); // 保留：拿掉可能讓部分 Windows 內顯被封鎖、改用軟體渲染反而更卡
app.commandLine.appendSwitch('enable-gpu-rasterization');
if (process.env.BEARRO_DISABLE_GPU) app.disableHardwareAcceleration(); // 排查用：設 BEARRO_DISABLE_GPU=1 可 A/B 測試是否 GPU 驅動造成卡頓


const DATA = () => app.getPath('userData');
const BUNDLED = () => process.env.BEARRO_SITE || path.join(process.resourcesPath || __dirname, 'site');
const SITE_DIR = () => path.join(DATA(), 'site');
const ASSET_DIR = () => path.join(DATA(), 'assets');
let siteRoot = null;

function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } }
function siteVersion(dir) { const v = readJson(path.join(dir, 'desktop', 'version.json')); return v && v.v || ''; }

async function updateSite(win, onDownload) {
  if (process.env.BEARRO_SITE) return false;
  try {
    const r = await net.fetch(SITE_URL + 'desktop/version.json?t=' + Date.now(), {cache: 'no-store'});
    if (!r.ok) return false;
    const remote = (await r.json()).v;
    const local = siteVersion(siteRoot);
    if (!remote || remote === local) return false;
    if (onDownload) onDownload();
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
    statCache.clear(); assetMiss.clear(); // 換了新版程式，舊的檔案資訊/缺檔記錄作廢
    return true;
  } catch (e) { console.warn('更新失敗', e); return false; }
}

function assetPart(rel) { let h = 2166136261 >>> 0; const s = ASSET_SALT + ':' + rel; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h % ASSET_PARTS; }
function assetUrl(rel, part) { return ASSET_BASE + ((part == null ? assetPart(rel) : part) + 1) + '/' + rel.split('/').map(encodeURIComponent).join('/'); }
const pending = new Map();
const assetMiss = new Map(); // rel -> 到期時間：缺檔短期記住，立刻回失敗、不重複重試。HTTP/1.1 每主機只有 6 條連線，幾個缺檔請求掛著重試會擋住後面全部素材（新人物進場卡住無法移動的主因）
const statCache = new Map(); // rel -> {file, size, etag}：記住檔案大小/版本標籤，同一素材不再每次 stat（Windows 防毒逐檔掃描時差距很大）
function rememberFile(rel, file, st) { statCache.set(rel, {file, size: st.size, etag: '"' + st.size.toString(36) + '-' + Math.floor(st.mtimeMs).toString(36) + '"'}); }
async function fetchAsset(rel, part) {
  const missUntil = assetMiss.get(rel);
  if (missUntil && missUntil > Date.now()) throw Error('素材暫時缺失 ' + rel);
  const file = path.join(ASSET_DIR(), ...rel.split('/'));
  const cached = statCache.get(rel);
  if (cached && cached.file === file) return file;
  try { const st = await fsp.stat(file); if (st.isFile()) { rememberFile(rel, file, st); return file; } } catch {}
  if (pending.has(rel)) return pending.get(rel);
  const job = (async () => {
    // 只重試 1 次、每次最多等 8 秒：缺檔/斷線要快點失敗讓遊戲繼續，不能無限掛著（舊版 5 次重試且無逾時，最壞掛數分鐘）
    let buf = null, err = null;
    for (let i = 0; i < 2 && !buf; i++) {
      if (i) await new Promise(ok => setTimeout(ok, 300));
      try {
        const r = await net.fetch(assetUrl(rel, part), {signal: AbortSignal.timeout(8000)});
        if (r.status === 404) throw Object.assign(Error('素材 404 ' + rel), {stop: true});
        if (!r.ok) { err = Error('素材 ' + r.status + ' ' + rel); continue; }
        buf = Buffer.from(await r.arrayBuffer());
      } catch (e) { err = e; if (e.stop) break; }
    }
    if (!buf) { assetMiss.set(rel, Date.now() + 30000); throw err || Error('素材下載失敗 ' + rel); }
    await fsp.mkdir(path.dirname(file), {recursive: true});
    const tmp = file + '.part' + process.pid + Math.random().toString(36).slice(2);
    await fsp.writeFile(tmp, buf); await fsp.rename(tmp, file).catch(() => {});
    assetMiss.delete(rel);
    try { rememberFile(rel, file, await fsp.stat(file)); } catch { statCache.delete(rel); }
    return file;
  })();
  pending.set(rel, job);
  try { return await job; } finally { pending.delete(rel); }
}

// 開啟時先更新：檢查遊戲新版 → 把全部素材下載到電腦（另一條執行緒，不卡視窗）→ 完成才進登入畫面
const prog = {stage: 'check', have: 0, total: 0, fail: 0, bytes: 0, need: 0, done: false};
let goGame = null;
let gameStarted = false; // 進遊戲後不再跳更新，更新按鈕只在登入前出現
function prefetchAll() {
  return new Promise(resolve => {
    let list = readJson(path.join(siteRoot, 'desktop', 'assets-list.json'));
    if (!list || !list.length) return resolve();
    if (process.env.BEARRO_PREFETCH_LIMIT) list = list.slice(0, +process.env.BEARRO_PREFETCH_LIMIT);
    const {Worker} = require('node:worker_threads');
    const w = new Worker(path.join(__dirname, 'prefetch.js').replace('app.asar' + path.sep, 'app.asar.unpacked' + path.sep), {workerData: {list, dir: ASSET_DIR(), base: ASSET_BASE}});
    prog.stage = 'assets';
    let lastMsg = Date.now();
    const watchdog = setInterval(() => { // 下載執行緒掛住（例如連線無逾時）不能永遠擋在更新畫面：45 秒沒進度就先進遊戲，缺的素材進場時即時補
      if (Date.now() - lastMsg > 45000) { clearInterval(watchdog); try { w.terminate(); } catch {} prog.done = true; assetMiss.clear(); resolve(); }
    }, 5000);
    w.on('message', m => { lastMsg = Date.now(); Object.assign(prog, m); if (m.done) { clearInterval(watchdog); assetMiss.clear(); statCache.clear(); resolve(); } });
    w.on('error', e => { clearInterval(watchdog); console.warn('素材下載', e); prog.fail = prog.fail || 1; prog.done = true; resolve(); });
  });
}
const UPDATER = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>熊寶倖存者</title><style>
body{margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(160deg,#fff7ea,#ffe9cf);font-family:"Microsoft JhengHei","PingFang TC",sans-serif;color:#5a3a1a}
.box{width:min(560px,90vw);background:#fffdf8;border:2px solid #f3c18d;border-radius:22px;box-shadow:0 12px 40px rgba(200,120,40,.18);padding:30px 34px;text-align:center}
img{width:120px;height:120px;border-radius:26px}h1{margin:10px 0 4px;font-size:28px;color:#e0761d}.st{margin:14px 0 10px;font-size:17px}
.bar{height:22px;background:#fde7cc;border-radius:12px;overflow:hidden;border:1px solid #f3c18d}.bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffb35c,#f08a2c);transition:width .3s}
.sub{margin-top:8px;font-size:14px;color:#9a6a3a;min-height:20px}.btns{margin-top:16px;display:none;gap:10px;justify-content:center}
button{font:inherit;font-size:16px;padding:8px 22px;border-radius:12px;border:1px solid #f0a35a;background:#fff3e3;color:#a24f0c;cursor:pointer}button.p{background:#f08a2c;color:#fff;border-color:#f08a2c}
</style></head><body><div class="box"><img src="/bb-icon.png" alt=""><h1>熊寶倖存者</h1><div class="st" id="st">檢查遊戲更新…</div><div class="bar"><i id="bar"></i></div><div class="sub" id="sub"></div>
<div class="btns" id="btns"><button id="retry">重新下載沒成功的</button><button class="p" id="go">先進遊戲</button></div></div>
<script>
const f=n=>n.toLocaleString('en-US'),mb=b=>(b/1048576).toFixed(0)+' MB';
async function tick(){try{const p=await (await fetch('/bb-progress.json?'+Date.now())).json();
if(p.stage==='check'){st.textContent='檢查遊戲更新…';bar.style.width='3%';}
else if(p.stage==='site'){st.textContent='下載遊戲新版…';bar.style.width='6%';}
else{const pct=p.total?Math.floor(p.have*100/p.total):0;bar.style.width=pct+'%';
st.textContent=p.done?(p.fail?'有 '+f(p.fail)+' 個素材沒下載成功':'更新完成，進入遊戲…'):(p.need?'下載遊戲素材到電腦 '+pct+'%':'檢查電腦裡的素材…');
sub.textContent=p.total?f(p.have)+' / '+f(p.total)+' 個'+(p.bytes?'　本次已下載 '+mb(p.bytes):''):'';
btns.style.display=p.done&&p.fail?'flex':'none';}}catch(e){}setTimeout(tick,400)}
retry.onclick=()=>fetch('/bb-retry');go.onclick=()=>fetch('/bb-go');tick();
</script></body></html>`;

// 有新版安裝檔：遊戲執行中跳出提示，下載好讓熊寶自己點安裝
const REPO_API = 'https://api.github.com/repos/BearBabyBaby-ai/bear-ro/releases?per_page=10';
const inst = {ver: '', url: '', name: '', state: 'none', got: 0, size: 0, file: ''};
const vnum = v => String(v).replace(/^\D+/, '').split('.').map(n => +n || 0);
const newer = (a, b) => { const x = vnum(a), y = vnum(b); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
async function checkInstaller(win) {
  try {
    const r = await net.fetch(REPO_API, {headers: {accept: 'application/vnd.github+json', 'user-agent': 'BearRO-Desktop'}});
    if (!r.ok) return;
    const rel = (await r.json()).find(x => /^desktop-v/.test(x.tag_name) && !x.draft && (x.assets || []).some(a => /\.exe$/i.test(a.name)));
    if (!rel) return;
    const ver = rel.tag_name.replace('desktop-v', '');
    if (!newer(ver, app.getVersion()) || inst.ver === ver) return;
    const a = rel.assets.find(x => /\.exe$/i.test(x.name));
    Object.assign(inst, {ver, url: a.browser_download_url, name: a.name, size: a.size, state: 'ready', got: 0, file: ''});
    showBanner(win);
  } catch (e) { console.warn('檢查新版', e); }
}
function showBanner(win) {
  if (gameStarted || !win || win.isDestroyed() || inst.state === 'none') return; // 只在遊戲外／登入前出現，遊戲內不跳
  win.webContents.executeJavaScript(`(function(){var b=document.getElementById('bb-upd');if(!b){b=document.createElement('div');b.id='bb-upd';b.style.cssText='position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#fffaf2;border:2px solid #f3b878;border-radius:14px;box-shadow:0 8px 24px rgba(160,90,20,.25);padding:12px 16px;font:14px "Microsoft JhengHei",sans-serif;color:#5a3a1a;max-width:320px';document.body.appendChild(b);}
var go=function(u){fetch(u).then(function(){setTimeout(tick,300)})};
function tick(){fetch('/bb-inst.json?'+Date.now()).then(function(r){return r.json()}).then(function(s){var mb=function(n){return (n/1048576).toFixed(0)+' MB'};
if(s.state==='ready'){b.innerHTML='<b>有新版 '+s.ver+'</b><div style="margin:6px 0">安裝檔 '+mb(s.size)+'，下載後由你自己安裝。</div><button id="bb-ud">下載更新安裝檔</button> <button id="bb-ux">稍後</button>';}
else if(s.state==='downloading'){b.innerHTML='<b>下載新版 '+s.ver+'</b><div style="margin:6px 0">'+Math.floor(s.got*100/(s.size||1))+'%（'+mb(s.got)+' / '+mb(s.size)+'）</div>';setTimeout(tick,700);}
else if(s.state==='done'){b.innerHTML='<b>新版 '+s.ver+' 已下載</b><div style="margin:6px 0">檔案在「下載」資料夾。點安裝會關閉遊戲並開始安裝。</div><button id="bb-ur">安裝</button> <button id="bb-uf">開啟資料夾</button> <button id="bb-ux">稍後</button>';}
else if(s.state==='fail'){b.innerHTML='<b>新版下載失敗</b><div style="margin:6px 0">可以再試一次。</div><button id="bb-ud">重新下載</button> <button id="bb-ux">稍後</button>';}
b.querySelectorAll('button').forEach(function(x){x.style.cssText='font:inherit;padding:5px 12px;border-radius:10px;border:1px solid #f0a35a;background:'+(x.id==='bb-ux'?'#fff3e3':'#f08a2c')+';color:'+(x.id==='bb-ux'?'#a24f0c':'#fff')+';cursor:pointer;margin-right:4px'});
var q=function(id){return b.querySelector('#'+id)};if(q('bb-ud'))q('bb-ud').onclick=function(){go('/bb-inst-dl')};if(q('bb-ur'))q('bb-ur').onclick=function(){go('/bb-inst-run')};if(q('bb-uf'))q('bb-uf').onclick=function(){go('/bb-inst-dir')};if(q('bb-ux'))q('bb-ux').onclick=function(){b.remove();go('/bb-inst-dismiss')};})}
tick();})();`).catch(() => {});
}
async function downloadInstaller() {
  if (inst.state === 'downloading' || !inst.url) return;
  inst.state = 'downloading'; inst.got = 0;
  try {
    const file = path.join(app.getPath('downloads'), inst.name);
    const r = await net.fetch(inst.url);
    if (!r.ok || !r.body) throw Error(String(r.status));
    const tmp = file + '.part';
    const out = fs.createWriteStream(tmp);
    const reader = r.body.getReader();
    for (;;) { const {done, value} = await reader.read(); if (done) break; inst.got += value.length; if (!out.write(Buffer.from(value))) await new Promise(ok => out.once('drain', ok)); }
    await new Promise(ok => out.end(ok));
    await fsp.rename(tmp, file).catch(async () => { await fsp.rm(file, {force: true}); await fsp.rename(tmp, file); });
    inst.file = file; inst.state = 'done';
  } catch (e) { console.warn('下載安裝檔', e); inst.state = 'fail'; }
}

let iconBuf = null;
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8', '.bin': 'application/octet-stream', '.webmanifest': 'application/manifest+json'};
async function serve(req, res) {
  try {
    const u = new URL(req.url, 'http://127.0.0.1');
    let rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    if (!rel || rel.endsWith('/')) rel += 'index.html';
    if (process.env.BEARRO_DEBUG) console.log('serve', rel);
    if (rel.split('/').includes('..')) { res.writeHead(400, {'cache-control': 'no-store'}); return res.end(); }
    if (rel === 'bb-updater.html') { res.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'}); return res.end(UPDATER); }
    if (rel === 'bb-progress.json') { res.writeHead(200, {'content-type': 'application/json', 'cache-control': 'no-store'}); return res.end(JSON.stringify(prog)); }
    if (rel === 'bb-icon.png') { if (!iconBuf) iconBuf = fs.readFileSync(path.join(__dirname, 'icon.png')); res.writeHead(200, {'content-type': 'image/png', 'cache-control': 'public, max-age=604800'}); return res.end(iconBuf); }
    if (rel === 'bb-inst.json') { res.writeHead(200, {'content-type': 'application/json', 'cache-control': 'no-store'}); return res.end(JSON.stringify({ver: inst.ver, state: inst.state, got: inst.got, size: inst.size})); }
    if (rel === 'bb-inst-dismiss') { res.writeHead(200); res.end('ok'); inst.state = 'none'; if (prog.done && !prog.fail && goGame) goGame(); return; }
    if (rel === 'bb-inst-dl') { res.writeHead(200); res.end('ok'); downloadInstaller(); return; }
    if (rel === 'bb-inst-dir') { res.writeHead(200); res.end('ok'); if (inst.file) shell.showItemInFolder(inst.file); return; }
    if (rel === 'bb-inst-run') { res.writeHead(200); res.end('ok'); if (inst.file) shell.openPath(inst.file).then(() => setTimeout(() => app.quit(), 1500)); return; }
    if (rel === 'bb-go') { res.writeHead(200); res.end('ok'); if (goGame) goGame(); return; }
    if (rel === 'bb-retry') { res.writeHead(200); res.end('ok'); if (prog.done && prog.fail) { prog.done = false; prog.fail = 0; prefetchAll().then(() => { if (!prog.fail && goGame) goGame(); }); } return; }
    if (rel === 'sw.js') { res.writeHead(404, {'cache-control': 'no-store'}); return res.end(); } // 單機版不用網頁背景程式
    let file = null;
    if (rel.startsWith('assets/')) file = await fetchAsset(rel);
    else {
      const cached = statCache.get(rel);
      if (cached) file = cached.file;
      else for (const root of [siteRoot, BUNDLED()]) { const f = path.join(root, ...rel.split('/')); const st = await fsp.stat(f).catch(() => null); if (st && st.isFile()) { file = f; rememberFile(rel, f, st); break; } }
    }
    if (!file) { res.writeHead(404, {'cache-control': 'no-store'}); return res.end(); } // 錯誤回應絕不快取，免得缺檔被瀏覽器記住、補齊了還讀不到
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const meta = statCache.get(rel);
    const size = meta && meta.file === file ? meta.size : (await fsp.stat(file)).size;
    const etag = meta && meta.file === file ? meta.etag : null;
    // 素材長期快取（7 天）：瀏覽器直接用快取、不再逐檔問本機伺服器（舊版全部 no-cache 又沒版本標籤，每張圖每次都要重讀硬碟）。
    // 程式檔 no-cache + ETag：每次確認但沒改就回 304 空回應，更新後不會用到舊版。手動重新整理時素材也會帶 ETag 確認，換過的圖會更新。
    const cache = rel.startsWith('assets/') ? 'public, max-age=604800' : 'no-cache';
    if (etag && req.headers['if-none-match'] === etag) { res.writeHead(304, {etag, 'cache-control': cache}); return res.end(); }
    const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
    if (range) {
      const start = range[1] ? +range[1] : 0, end = range[2] ? Math.min(+range[2], size - 1) : size - 1;
      res.writeHead(206, {'content-type': type, 'content-range': `bytes ${start}-${end}/${size}`, 'accept-ranges': 'bytes', 'content-length': end - start + 1, 'cache-control': cache, ...(etag ? {etag} : {})});
      return fs.createReadStream(file, {start, end}).pipe(res);
    }
    res.writeHead(200, {'content-type': type, 'content-length': size, 'accept-ranges': 'bytes', 'cache-control': cache, ...(etag ? {etag} : {})});
    fs.createReadStream(file).pipe(res);
  } catch (e) { try { res.writeHead(502, {'cache-control': 'no-store'}); res.end(String(e.message || e)); } catch {} }
}
function startServer() {
  return new Promise((ok, bad) => {
    const srv = http.createServer(serve);
    srv.keepAliveTimeout = 65000; // 連線保持久一點，素材逐檔載入時重用同一條連線，不反覆建連線
    srv.headersTimeout = 66000;
    srv.requestTimeout = 0;
    srv.on('connection', s => s.setNoDelay(true));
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
  win.setTitle('熊寶倖存者');
  await win.loadURL('http://127.0.0.1:' + PORT + '/bb-updater.html');
  let started = false;
  goGame = () => { if (started || win.isDestroyed()) return; started = true; gameStarted = true; win.loadURL('http://127.0.0.1:' + PORT + '/index.html'); };
  win.webContents.on('did-finish-load', () => { if (!started) showBanner(win); }); // 登入前更新畫面才顯示更新按鈕
  const instCheck = checkInstaller(win); // 開啟時、進遊戲前檢查新版，遊戲內不再檢查、不跳更新
  prog.stage = 'check';
  await updateSite(win, () => { prog.stage = 'site'; });
  win.setTitle('熊寶倖存者');
  if (!process.env.BEARRO_NOPREFETCH) await prefetchAll();
  await Promise.race([instCheck, new Promise(ok => setTimeout(ok, 5000))]);
  prog.done = true;
  if (inst.state !== 'none') showBanner(win); // 有新版：停在登入前畫面等選擇下載或稍後，稍後才進遊戲
  else if (!prog.fail) goGame();
}
app.on('window-all-closed', () => app.quit());
main();
