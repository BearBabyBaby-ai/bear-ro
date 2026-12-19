// 熊寶倖存者 Windows 單機版：用 Electron 實際開程式測試
import {_electron as electron} from 'playwright';
import {writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const electronPath = createRequire(process.cwd() + '/desktop/package.json')('electron');
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const app = await electron.launch({executablePath: electronPath, args: ['desktop/main.js', '--no-sandbox'], env: {...process.env}});
app.process().stdout.on('data', d => console.log('main', String(d).slice(0, 300)));
app.process().stderr.on('data', d => console.log('mainerr', String(d).slice(0, 300)));
const page = await app.firstWindow();
const cloud = []; page.on('request', r => { if (/script\.google|bearbao-cloud/.test(r.url())) cloud.push(r.url().slice(0, 100)); });
await new Promise(r => setTimeout(r, 5000));
out('windows', await app.evaluate(({BrowserWindow}) => BrowserWindow.getAllWindows().map(w => w.webContents.getURL())).catch(e => 'ERR ' + e.message.slice(0, 200)));
out('proto', await app.evaluate(async ({net}) => { try { const r = await net.fetch('http://127.0.0.1:47615/bearbao-mode.js'); const t = await r.text(); return r.status + ' ' + r.headers.get('content-type') + ' ' + t.length + ' ' + t.slice(0, 120); } catch (e) { return 'ERR ' + e.message; } }).catch(e => 'ERR ' + e.message.slice(0, 200)));
const logs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ' ' + m.text().slice(0, 250)); });
page.on('pageerror', e => logs.push('pageerror ' + String(e).slice(0, 300)));
page.on('console', m => console.log('console', m.type(), m.text().slice(0, 200)));
page.on('requestfailed', r => console.log('reqfail', r.url().slice(0, 150), r.failure() && r.failure().errorText));
page.on('response', r => { if (r.status() >= 400) console.log('resp', r.status(), r.url().slice(0, 150)); });
let n = 0;
const shot = async name => { const b = await page.screenshot({type: 'jpeg', quality: 50}); writeFileSync('shot-' + String(++n).padStart(2, '0') + '-' + name + '.jpg', b); };
const ev = (f, a) => page.evaluate(f, a).catch(e => 'ERR ' + e.message);
await page.waitForTimeout(2500);
await shot('updater');
out('updaterUrl', page.url());
out('prog', await app.evaluate(async ({net}) => { try { return await (await net.fetch('http://127.0.0.1:47615/bb-progress.json')).text(); } catch (e) { return 'ERR ' + e.message; } }).catch(e => 'ERR'));
out('responsive', await app.evaluate(({BrowserWindow}) => { const w = BrowserWindow.getAllWindows()[0]; const b = w.getBounds(); w.setBounds({...b, x: b.x + 5}); return JSON.stringify(w.getBounds()); }).catch(e => 'ERR ' + e.message));
for (let i = 0; i < 40; i++) { if (/index\.html/.test(page.url())) break; await page.waitForTimeout(3000); }
out('afterUpdater', page.url());
await page.waitForTimeout(8000);
out('url', page.url());
for (let i = 0; i < 18; i++) { if (await ev(() => { const b = document.querySelector('#sp-play'); return !!(b && !b.disabled); }) === true) break; await page.waitForTimeout(5000); }
out('ready', await ev(() => ({len: document.documentElement.outerHTML.length, script0: document.scripts[0] && (document.scripts[0].src || document.scripts[0].text.slice(0, 200)), rs: document.readyState, scripts: document.scripts.length, res: performance.getEntriesByType('resource').map(e => e.name.slice(0, 80) + ' ' + Math.round(e.duration)).slice(0, 30)})));
await shot('blank');
out('content', (await page.content().catch(e => 'ERR ' + e.message)).slice(0, 500));
out('splashState', await ev(() => ({title: document.title, load: (document.querySelector('#loading') || {}).innerText, sw: 'serviceWorker' in navigator, body: document.body.innerText.slice(0, 300)})));
await shot('splash');
out('offline', await ev(() => ({authed: document.documentElement.classList.contains('ro-authenticated'), box: (document.querySelector('.bb-account') || {}).innerText, tabs: [...document.querySelectorAll('[data-sp-tab]')].filter(t => t.offsetParent).map(t => t.innerText)})));
out('info', await app.evaluate(({app}) => ({name: app.getName(), data: app.getPath('userData')})));
await page.click('#sp-play', {timeout: 3000}).catch(() => {});
await page.waitForTimeout(3000);
const createBtn = page.getByRole('button', {name: /建立角色|Create character|Crear/});
if (await createBtn.isEnabled().catch(() => false)) {
  await createBtn.click(); await page.waitForTimeout(1500);
  await page.getByRole('textbox').first().fill('bbtest' + Date.now() % 10000).catch(e => out('warn', 'name ' + e.message));
  await page.waitForTimeout(500);
  await page.getByRole('button', {name: /^(建立|Create|Crear)$/}).click().catch(e => out('warn', 'create ' + e.message));
  await page.waitForTimeout(2000);
}
await page.getByRole('button', {name: /^(開始遊戲|Play|Jugar)$/}).last().click().catch(e => out('warn', 'start ' + e.message));
for (let i = 0; i < 40; i++) { await page.waitForTimeout(4000); if (await ev(() => !!(window.roCurChar && window.roCurChar()))) break; }
await page.waitForTimeout(8000); await shot('plaza');
out('plaza', await ev(() => ({cur: String(window.roCurChar && window.roCurChar()), npcs: (window.__bbPlaza && window.__bbPlaza.npcs || []).length, game: !!window.bbGame})));
out('stage', await ev(() => { try { const id = window.roCurChar(); window.roStartStage(window.roCharById(typeof id === 'string' ? id : id.id), 'prontera'); return 'ok'; } catch (e) { return String(e); } }));
await page.waitForTimeout(2500);
await ev(() => { const b = document.querySelector('#npc-text [data-bank="1"]'); b && b.click(); const s = document.querySelector('#npc-options .ro-btn.primary'); s && s.click(); });
for (let i = 0; i < 40; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(window.roGame && window.roGame() && window.roGame().state === 'playing'))) break; }
await page.waitForTimeout(6000); await shot('run');
out('run', await ev(() => window.roGame() && {state: window.roGame().state, t: window.roGame().time}));
out('droplogLobby', await ev(() => { const b = document.getElementById('bb-droplog'); return b ? b.hidden : 'none'; }));
out('droplog', await ev(() => { globalThis.bbDrop && globalThis.bbDrop('¡測試掉落物!', 3); const b = document.getElementById('bb-droplog'); const c = document.getElementById('lobby-chat'), rc = document.getElementById('run-chat'); return {box: !!b, lines: b ? b.querySelectorAll('.bb-dl-l').length : 0, last: b ? b.innerText.slice(-60) : '', chatHidden: [c, rc].map(x => x ? getComputedStyle(x).display : 'none'), rect: b ? JSON.stringify(b.getBoundingClientRect()) : ''}; }));
await shot('droplog');
// 視窗縮小（背景）10 秒，遊戲照跑
const t0 = await ev(() => window.roGame().time);
await app.evaluate(({BrowserWindow}) => BrowserWindow.getAllWindows()[0].minimize());
await new Promise(r => setTimeout(r, 10000));
const t1 = await ev(() => window.roGame().time);
await app.evaluate(({BrowserWindow}) => BrowserWindow.getAllWindows()[0].restore());
out('minimized10s', {before: t0, after: t1});
out('assetsOnDisk', await app.evaluate(async ({app}) => { const r = process.mainModule.require; const fs = r('node:fs'); const path = r('node:path'); let n = 0, bytes = 0; const walk = d => { for (const e of fs.readdirSync(d, {withFileTypes: true})) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { n++; bytes += fs.statSync(p).size; } } }; try { walk(path.join(app.getPath('userData'), 'assets')); } catch {} return {files: n, MB: Math.round(bytes / 1e6)}; }));
out('titleAfter', await app.evaluate(({BrowserWindow}) => BrowserWindow.getAllWindows()[0].getTitle()));
out('mainResponsive', await app.evaluate(() => { const t = Date.now(); return 'ok ' + (Date.now() - t); }));
await page.waitForTimeout(20000);
out('title', await app.evaluate(({BrowserWindow}) => BrowserWindow.getAllWindows()[0].getTitle()));
out('cloud', cloud);
out('logs', logs.slice(0, 30));
await app.close();
