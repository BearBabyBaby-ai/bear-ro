// 熊寶倖存者：在真的瀏覽器（軟體 3D）實測熊寶新功能，截圖印在紀錄裡
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const URL = process.env.SITE || 'http://127.0.0.1:8080/';
const W = +(process.env.VW || 1280), H = +(process.env.VH || 720);
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const page = await browser.newPage({viewport: {width: W, height: H}});
const logs = [];
const bad = new Set(); page.on('response', r => { if (r.status() >= 400) bad.add(r.status() + ' ' + r.url().replace(/^https?:\/\/[^/]+/, '')); });
page.on('requestfailed', r => bad.add('FAIL ' + (r.failure() && r.failure().errorText) + ' ' + r.url().slice(0, 160)));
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
for (let i = 0; i < 30; i++) { await page.waitForTimeout(4000); if (await ev(() => !!window.__bbPlaza)) break; }
for (let i = 0; i < 30; i++) { if (await ev(() => !!(window.roCurChar && window.roCurChar()))) break; await page.waitForTimeout(3000); }
await page.waitForTimeout(3000); await shot('plaza');
out('cur', await ev(() => String(window.roCurChar && window.roCurChar())));
const cid = () => (typeof window.roCurChar() === 'string' ? window.roCurChar() : window.roCurChar().id);
out('stageOpen', await ev(`(()=>{try{window.roStartStage(window.roCharById((${cid.toString()})()),'prontera');return 'ok'}catch(e){return String(e)}})()`));
await page.waitForTimeout(2500); await shot('difficulty');
out('rows', await ev(() => [...document.querySelectorAll('#npc-text .diff-row')].map(r => r.innerText.replace(/\s+/g, ' ') + ' | num=' + (r.querySelector('.bb-num') ? r.querySelector('.bb-num').value : 'none') + ' range=' + (r.querySelector('input[type=range]') || {}).value)));
// 數字輸入 300 → 滑桿跟著變
await page.locator('#npc-text .diff-row .bb-num').first().fill('300', {timeout: 8000}).catch(e => out('warn', 'fill ' + e.message));
await page.locator('#npc-text .diff-row .bb-num').first().press('Enter', {timeout: 8000}).catch(() => {});
await page.waitForTimeout(400);
out('afterNum', await ev(() => { const r = document.querySelector('#npc-text .diff-row'); return r.innerText.replace(/\s+/g, ' ') + ' range=' + r.querySelector('input[type=range]').value + ' num=' + r.querySelector('.bb-num').value; }));
// 拖滑桿 → 數字跟著變
out('afterRange', await ev(() => { const r = document.querySelectorAll('#npc-text .diff-row')[1]; const g = r.querySelector('input[type=range]'); g.value = 2; g.dispatchEvent(new Event('input', {bubbles: true})); return r.innerText.replace(/\s+/g, ' ') + ' num=' + r.querySelector('.bb-num').value; }));
await shot('difficulty-num');
out('loot', await ev(() => { const r = document.querySelectorAll('#npc-text .diff-row')[3].querySelector('.bb-num'); r.value = 12550; r.dispatchEvent(new Event('change', {bubbles: true})); return [...document.querySelectorAll('#npc-text .diff-row')].map(x => x.innerText.replace(/\s+/g, ' ')).join(' / ') + ' || ' + (document.querySelector('#npc-text').innerText.match(/戰利品[^\n]*/) || [''])[0]; }));
await page.waitForTimeout(300); await shot('difficulty-loot');
await ev(() => { const s = [...document.querySelectorAll('#npc-text [data-speed]')]; s.length && s[0].click(); const b = document.querySelector('#npc-text [data-bank="1"]'); b && b.click(); const r = document.querySelectorAll('#npc-text .diff-row .bb-num'); r.forEach(x => { x.value = 100; x.dispatchEvent(new Event('change', {bubbles: true})); }); });
out('speedOpts', await ev(() => [...document.querySelectorAll('#npc-text [data-speed]')].map(b => b.textContent + (b.classList.contains('active') ? '*' : ''))));
out('start', await ev(() => { const b = document.querySelector('#npc-options .ro-btn.primary'); if (b) { b.click(); return b.textContent; } return 'none'; }));
for (let i = 0; i < 40; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(window.roGame && window.roGame() && window.roGame().state === 'playing'))) break; }
await page.waitForTimeout(6000); await shot('run');
out('state', await ev(() => window.roGame() && window.roGame().state));
await page.waitForTimeout(20000);
out('broken', await ev(() => [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0 && i.src).map(i => i.src.replace(location.origin, '')).slice(0, 50)));
out('runItems', await ev(() => [...document.querySelectorAll('#hud img, .run-items img, [class*=item] img')].slice(0, 30).map(i => i.src.replace(location.origin, '') + ':' + i.naturalWidth)));
out('bad', [...bad].slice(0, 60));
await browser.close();
