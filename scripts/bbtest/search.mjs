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
await ev(() => document.getElementById('lobby-char').click()); await page.waitForTimeout(1500);
await ev(() => { const b = document.querySelector('#charpanel [data-tab="inv"]'); b && b.click(); }); await page.waitForTimeout(1200);
out('names', await ev(() => window.roCharById(window.roCurChar()).inventory.map(i => i.itemId)));
out('dbg', await ev(() => { const t = document.getElementById('cp-tab-inv'); let err = ''; try { window.bbGame.search(); } catch (e) { err = String(e); } return {tab: !!t, rects: t ? t.getClientRects().length : -1, cls: t && t.className, whbar: !!document.querySelector('.bb-whbar'), box: !!document.querySelector('.bb-search'), err, cells: document.querySelectorAll('#cp-inventory .item-cell').length}; }));
const box = page.locator('#cp-tab-inv .bb-search input');
out('boxInv', await box.count());
const first = await ev(() => { const el = document.querySelector('#cp-inventory .item-cell[data-uid]'); return el && el.dataset.uid; });
const q = await ev(u => { const c = window.roCharById(window.roCurChar()); const it = c.inventory.find(i => i.uid === u); const r = window.roGMItemSearch(String(it.itemId)).find(x => String(x[0]) === String(it.itemId) && x[2] !== 'card'); return r ? r[1].slice(0, 2) : ''; }, first);
out('query', q);
await box.fill(q); await page.waitForTimeout(800); await shot('bag-search');
out('invResult', await ev(() => ({vis: [...document.querySelectorAll('#cp-inventory .item-cell[data-uid]')].filter(e => e.style.display !== 'none').length, all: document.querySelectorAll('#cp-inventory .item-cell[data-uid]').length, note: document.querySelector('#cp-tab-inv .bb-search small').textContent})));
await box.fill(''); await page.waitForTimeout(600);
out('invClear', await ev(() => [...document.querySelectorAll('#cp-inventory .item-cell[data-uid]')].filter(e => e.style.display !== 'none').length));
await ev(() => { const b = document.querySelector('#charpanel [data-tab="cards"]'); b && b.click(); }); await page.waitForTimeout(1200);
const cbox = page.locator('#cp-tab-cards .bb-search input');
out('boxCards', await cbox.count());
await cbox.fill('波利'); await page.waitForTimeout(800); await shot('card-search');
out('cardResult', await ev(() => ({vis: [...document.querySelectorAll('#cp-cards .item-cell[data-card]')].filter(e => e.style.display !== 'none').map(e => e.dataset.card), all: document.querySelectorAll('#cp-cards .item-cell[data-card]').length, note: document.querySelector('#cp-tab-cards .bb-search small').textContent})));
out('logs', logs.slice(0, 20));
await browser.close();
