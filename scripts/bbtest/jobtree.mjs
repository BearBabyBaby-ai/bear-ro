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
await ev(() => { window.bbJobTreeOn = true; }); await page.waitForTimeout(500); await ev(() => document.getElementById('lobby-char').click()); for (let i = 0; i < 10; i++) { await page.waitForTimeout(500); if (await ev(() => !!document.getElementById('cp-jobtree'))) break; await ev(() => document.body.appendChild(document.createElement('i'))); }
await shot('charpanel-btn');
out('btn', await ev(() => !!document.getElementById('cp-jobtree')));
await ev(() => { const b = document.getElementById('cp-jobtree'); if (b) b.click(); else window.bbGame.jobTree(); }); await page.waitForTimeout(800); await shot('jobtree');
await ev(() => { const b = document.querySelector('#bb-dlg [data-job="rune_knight"]'); b && b.click(); }); await page.waitForTimeout(600); await shot('jobtree-rune');
await ev(() => { const d = document.querySelector('#bb-dlg .bb-bd'); if (d) d.scrollTop = 99999; }); await page.waitForTimeout(400); await shot('jobtree-bottom');
out('nodes', await ev(() => document.querySelectorAll('#bb-dlg [data-job]').length));
await ev(() => { const x = document.querySelector('#bb-dlg [data-x]'); x && x.click(); const b = [...document.querySelectorAll('#charpanel button')].find(x => /返回/.test(x.textContent)); b && b.click(); });
await page.waitForTimeout(800);
await ev(() => { const b = [...document.querySelectorAll('button')].find(x => /切換角色/.test(x.textContent)); b && b.click(); });
await page.waitForTimeout(1500); await shot('charselect-del');
await ev(() => document.getElementById('btn-delete').click()); await page.waitForTimeout(800); await shot('del-confirm');
out('delDialog', await ev(() => (document.querySelector('#npc-text') || {}).innerText || document.body.innerText.match(/刪除[^\n]{0,60}/)?.[0]));
await browser.close();
