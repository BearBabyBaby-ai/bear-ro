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
for (const tab of ['背包', '卡片', '裝備']) {
  await ev(t => { const b = [...document.querySelectorAll('#charpanel button, #charpanel [role=tab], #charpanel .tab')].find(x => x.textContent.trim() === t); b && b.click(); }, tab);
  await page.waitForTimeout(1200); await shot('cp-' + tab);
  out('html-' + tab, await ev(() => { const p = document.querySelector('#charpanel'); return p ? p.innerHTML.replace(/\s+/g, ' ').slice(0, 3000) : 'none'; }));
}
await ev(() => { const b = document.querySelector('#charpanel [data-tab="inv"]'); b && b.click(); }); await page.waitForTimeout(800); await shot('cp-bag-gs');
await ev(() => document.querySelector('.bb-whbar button').click()); await page.waitForTimeout(600); await shot('warehouse');
await ev(() => document.querySelector('#bb-dlg [data-allin]').click()); await page.waitForTimeout(600); await shot('warehouse-in');
await ev(() => { const s = document.querySelector('#bb-dlg [data-pg]'); s.value = '2'; s.dispatchEvent(new Event('change')); }); await page.waitForTimeout(400); await shot('warehouse-p2');
await ev(() => document.querySelector('#bb-dlg [data-x]').click()); await page.waitForTimeout(2000); await shot('bag-after');
out('bagCells', await ev(() => document.querySelectorAll('#cp-tab-inv .item-cell').length + ' / inv ' + window.roCharById(window.roCurChar()).inventory.length));
await ev(() => document.querySelector('.bb-whbar button').click()); await page.waitForTimeout(400);
out('whPages', await ev(() => Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem('bearbao-game.v1')).wh.pages).map(([k, v]) => [k, v.length]))));
// 背包超過 500：塞 520 件，看自動放進倉庫
out('overflow', await ev(async () => { document.querySelector('#bb-dlg [data-x]').click(); document.querySelector('#charpanel .ro-btn') ; const c = window.roCharById(window.roCurChar()); window.bbAcc.fresh(c); for (let i = 0; i < 520; i++) c.inventory.push({...window.bbMk(1104), owner: c.id}); window.bbAcc.save(c); window.bbGame.bagOverflow(); const c2 = window.roCharById(window.roCurChar()); return {bag: c2.inventory.length, wh: Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem('bearbao-game.v1')).wh.pages).map(([k, v]) => [k, v.length]))}; }));
await browser.close();
