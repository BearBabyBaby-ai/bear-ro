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
  await page.getByRole('button', {name: /隨機|Random|Aleatorio/}).click().catch(() => {});
  await page.waitForTimeout(500);
  await page.getByRole('button', {name: /^(建立|Create|Crear)$/}).click().catch(e => out('warn', 'create ' + e.message));
  await page.waitForTimeout(2000);
}
await page.getByRole('button', {name: /^(開始遊戲|Play|Jugar)$/}).last().click().catch(e => out('warn', 'start ' + e.message));
for (let i = 0; i < 30; i++) { await page.waitForTimeout(4000); if (await ev(() => !!window.__bbPlaza)) break; }
await page.waitForTimeout(6000);

await ev(() => { const c = window.roCharById(window.roCurChar()); window.bbAcc.fresh(c); for (const id of [1104, 1105, 2301, 2101, 2401, 2501, 5127]) c.inventory.push({...window.bbMk(id), owner: c.id}); c.cards[4001] = 3; c.cards[4004] = 2; window.bbAcc.save(c); });
out('names', await ev(() => ({c4118: window.bbGame && window.bbTip ? (window.bbTip.card(4118) || '').replace(/<[^>]+>/g, ' ').slice(0, 120) : 'no tip'})));
await ev(() => { const g = JSON.parse(localStorage.getItem('bearbao-game.v1') || '{}'); g.auc = g.auc || {list: [], buy: [], sold: [], seq: 1}; g.auc.aiAt = Date.now() - 24 * 3600e3; g.auc.list.push({id: 99999, seller: '測試', ai: true, at: Date.now(), qty: 1, price: 100, card: 4118 + 9000000}); localStorage.setItem('bearbao-game.v1', JSON.stringify(g)); });
await ev(() => window.bbGame.auction('browse')); await page.waitForTimeout(800);
out('fusedName', await ev(() => [...document.querySelectorAll('#bb-dlg .bb-tip')].map(e => e.textContent).filter(t => /4118|·改/.test(t)).slice(0, 3)));
const tips = page.locator('#bb-dlg .bb-tip');
out('tipCount', await tips.count());
out('icons', await ev(() => { const im = [...document.querySelectorAll('#bb-dlg .bb-ico')]; return {n: im.length, loaded: im.filter(i => i.complete && i.naturalWidth > 0).length, src: im.slice(0, 2).map(i => i.src.slice(-50))}; }));
await shot('auction-icons');
for (const i of [0, 1]) {
  await tips.nth(i).hover(); await page.waitForTimeout(400);
  out('hover' + i, await ev(() => { const b = document.querySelector('.bb-tipbox'); return b ? b.style.display + ' ' + b.innerText.replace(/\s+/g, ' ').slice(0, 200) : 'none'; }));
  await shot('hover' + i);
}
await tips.nth(2).click(); await page.waitForTimeout(400);
out('click', await ev(() => { const b = document.querySelector('.bb-tipbox'); return b ? b.style.display + ' ' + b.innerText.replace(/\s+/g, ' ').slice(0, 200) : 'none'; }));
await shot('click');
const f = page.locator('#bb-dlg .bb-tip', {hasText: '·改'}).first();
if (await f.count()) { await f.hover(); await page.waitForTimeout(400); out('fusedTip', await ev(() => document.querySelector('.bb-tipbox').innerText.replace(/\s+/g, ' ').slice(0, 250))); await shot('fused'); }
await ev(() => window.bbGame.warehouse()); await page.waitForTimeout(600);
const wt = page.locator('#bb-dlg .bb-tip').first();
if (await wt.count()) { await wt.hover(); await page.waitForTimeout(400); out('whTip', await ev(() => document.querySelector('.bb-tipbox').innerText.replace(/\s+/g, ' ').slice(0, 200))); await shot('warehouse-tip'); }
out('logs', logs.slice(0, 15));
await browser.close();
