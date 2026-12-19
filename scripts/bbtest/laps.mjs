// 熊寶倖存者：在真的瀏覽器（軟體 3D）實測熊寶新功能，截圖印在紀錄裡
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const URL = process.env.SITE || 'http://127.0.0.1:8080/';
const W = +(process.env.VW || 1280), H = +(process.env.VH || 720);
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const page = await browser.newPage({viewport: {width: W, height: H}});
const logs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ' ' + m.text().slice(0, 300)); });
page.on('pageerror', e => logs.push('pageerror ' + String(e).slice(0, 400)));
let n = 0;
async function shot(name) { const b = await page.screenshot({type: 'jpeg', quality: 50}); writeFileSync('shot-' + String(++n).padStart(2, '0') + '-' + name + '.jpg', b); }
const ev = (f, a) => page.evaluate(f, a).catch(e => 'ERR ' + e.message);
await page.goto(URL, {waitUntil: 'load'}); await page.waitForTimeout(4000);
await page.goto(URL, {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await page.click('#sp-play').catch(e => out('warn', 'play ' + e.message));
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
for (let i = 0; i < 30; i++) { await page.waitForTimeout(4000); if (await ev(() => !!window.__bbPlaza)) break; }
await page.waitForTimeout(6000);

await ev(() => { const c = window.roCharById(window.roCurChar()); window.bbAcc.fresh(c); for (const id of [1104, 1105, 2301, 2101, 2401, 2501, 5127]) c.inventory.push({...window.bbMk(id), owner: c.id}); c.cards[4001] = 3; c.cards[4004] = 2; window.bbAcc.save(c); });
const open = async st => { await ev(s => { const id = window.roCurChar(); window.roStartStage(window.roCharById(typeof id === 'string' ? id : id.id), s); }, st); await page.waitForTimeout(2000); };
const close = () => ev(() => { const b = [...document.querySelectorAll('#npc-options .ro-btn')].find(x => !x.classList.contains('primary')); b && b.click(); });
await open('prontera'); await shot('lap-new');
out('lapNew', await ev(() => [...document.querySelectorAll('.bb-lap option')].map(o => o.text)));
await close(); await page.waitForTimeout(500);
await ev(() => { const id = window.roCurChar(); const g = JSON.parse(localStorage.getItem('bearbao-game.v1') || '{}'); g.laps = g.laps || {}; g.laps[id] = {prontera: [1, 2, 3]}; localStorage.setItem('bearbao-game.v1', JSON.stringify(g)); });
await open('prontera'); await shot('lap-3cleared');
out('lap3', await ev(() => [...document.querySelectorAll('.bb-lap option')].map(o => o.text)));
await close(); await page.waitForTimeout(500);
out('sewerBefore', await ev(() => window.bbPrevOk ? 'fn' : 'nofn'));
await open('sewer'); await shot('sewer-locked');
out('sewerLocked', await ev(() => (document.querySelector('#npc-text') || {}).innerText.slice(0, 300) + ' | start=' + !!document.querySelector('#npc-options .ro-btn.primary:not([disabled])')));
await close(); await page.waitForTimeout(500);
await ev(() => { const id = window.roCurChar(); const g = JSON.parse(localStorage.getItem('bearbao-game.v1')); g.laps[id] = {prontera: [1, 2, 3, 4, 5, 6]}; localStorage.setItem('bearbao-game.v1', JSON.stringify(g)); });
await open('sewer'); await shot('sewer-open');
out('sewerOpen', await ev(() => (document.querySelector('#npc-text') || {}).innerText.slice(0, 300) + ' | start=' + !!document.querySelector('#npc-options .ro-btn.primary:not([disabled])')));
out('logs', logs.slice(0, 20));
await browser.close();
