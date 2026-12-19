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
out('hud', await ev(() => { const sp = document.getElementById('speed-btn'), a = document.getElementById('ro-lite'), b = document.getElementById('ro-lootmin'); const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return {speed: sp.className + ' ' + sp.textContent, lite: [ra.top, ra.left, ra.width], loot: [rb.top, rb.left, rb.width, b.className], dir: getComputedStyle(document.getElementById('ro-drop-opts')).flexDirection}; }));
await ev(() => { const c = document.getElementById('ro-lite-cb'); c && !c.checked && c.click(); });
await page.waitForTimeout(500); await shot('run-lite');
out('row', await ev(() => { const t = id => Math.round(document.getElementById(id).getBoundingClientRect().top); return {kills: t('kills'), lite: t('ro-lite'), loot: t('ro-lootmin'), spd: Math.round(document.querySelector('.bb-spd').getBoundingClientRect().top), sameRow: document.getElementById('ro-lite').parentNode.className}; }));
out('hud2', await ev(() => { const a = document.getElementById('ro-lite').getBoundingClientRect(), b = document.getElementById('ro-lootmin').getBoundingClientRect(); return {liteTop: a.top, lootTop: b.top, lootLeft: b.left, liteRight: a.right, loot: document.getElementById('ro-lootmin').className}; }));
await page.evaluate(() => { const b = document.querySelector('#timer-box'); }).catch(() => {});
const hb = await page.locator('#timer-box').boundingBox().catch(() => null);
if (hb) { const b = await page.screenshot({type: 'jpeg', quality: 70, clip: {x: Math.max(0, hb.x - 80), y: hb.y, width: hb.width + 160, height: hb.height + 10}}); writeFileSync('shot-' + String(++n).padStart(2, '0') + '-hud.jpg', b); }
out('spd', await ev(() => { const r = document.querySelector('.bb-spd input'); if (!r) return 'no bar'; const a = [document.querySelector('.bb-spd').innerText, window.bbSpeedGet()]; r.value = 2.5; r.dispatchEvent(new Event('input', {bubbles: true})); return a.concat([document.querySelector('.bb-spd').innerText, window.bbSpeedGet()]); }));
await page.waitForTimeout(3000);
out('spdTime', await ev(() => new Promise(res => { const a = window.roGame().time, s = performance.now(); setTimeout(() => res({gameSec: +(window.roGame().time - a).toFixed(2), realSec: +((performance.now() - s) / 1000).toFixed(2)}), 3000); })));
if (hb) { const b = await page.screenshot({type: 'jpeg', quality: 70, clip: {x: Math.max(0, hb.x - 80), y: hb.y, width: hb.width + 160, height: hb.height + 10}}); writeFileSync('shot-' + String(++n).padStart(2, '0') + '-hud-spd.jpg', b); }
await ev(() => { const r = document.querySelector('.bb-spd input'); r.value = 1; r.dispatchEvent(new Event('input', {bubbles: true})); });
// 背景執行：切到別的分頁
const t0 = await ev(() => ({t: window.roGame().time, st: window.roGame().state}));
await ev(() => { window.__raf = window.requestAnimationFrame; window.requestAnimationFrame = () => 0; Object.defineProperty(document, 'hidden', {configurable: true, get: () => true}); Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => 'hidden'}); document.dispatchEvent(new Event('visibilitychange')); });
await page.waitForTimeout(10000);
const t1 = await ev(() => ({t: window.roGame().time, st: window.roGame().state}));
out('background', {before: t0, after10s: t1});
await ev(() => { delete document.hidden; delete document.visibilityState; window.requestAnimationFrame = window.__raf; document.dispatchEvent(new Event('visibilitychange')); });
await page.waitForTimeout(1500);
out('back', await ev(() => ({t: window.roGame().time, st: window.roGame().state, paused: !document.getElementById('pause') || document.getElementById('pause').className})));
// LAG：每秒畫面數
out('fps', await ev(() => new Promise(r => { let f = 0; const s = performance.now(); const k = () => { f++; if (performance.now() - s < 3000) requestAnimationFrame(k); else r(Math.round(f / 3)); }; requestAnimationFrame(k); })));
out('logs', logs.slice(0, 40));
await browser.close();
