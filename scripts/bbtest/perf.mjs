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


// 量畫面順暢度：每秒幾格、最長一格多少毫秒（邊走路邊量）
const measure = async (label) => {
  const pos = () => ev(() => { const m = /\w+_plaza \((\d+), (\d+)\)/.exec(document.body.innerText); return m ? m[1] + ',' + m[2] : 'none'; });
  const p0 = await pos();
  await ev(() => { window.__fr = []; let last = performance.now(); const f = t => { window.__fr.push(t - last); last = t; if (window.__fr.length < 100000) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
  for (const k of keys) { await page.keyboard.down(k); await page.waitForTimeout(2000); await page.keyboard.up(k); }
  const p1 = await pos(); out(label + 'Pos', p0 + ' -> ' + p1);
  out(label, await ev(() => { const a = window.__fr.splice(0); const tot = a.reduce((x, y) => x + y, 0); const s = a.slice().sort((x, y) => y - x); return {fps: Math.round(a.length * 1000 / tot), worst: s.slice(0, 5).map(Math.round), over100: a.filter(x => x > 100).length, frames: a.length}; }));
};
await measure('fpsEmpty');
// 放進大量資料：倉庫 100 頁 × 200 件、拍賣 3000 筆、背包 600 件（超過 500 會自動移到倉庫）
out('seed', await ev(() => {
  const t0 = performance.now();
  const ids = [1104, 1105, 2301, 2101, 2401, 2501, 5127];
  const mk = i => ({...window.bbMk(ids[i % ids.length]), uid: 'u' + i + Math.random().toString(36).slice(2)});
  const get = window.bbStore ? window.bbStore.get : () => JSON.parse(localStorage.getItem('bearbao-game.v1') || '{}');
  const set = window.bbStore ? window.bbStore.set : g => localStorage.setItem('bearbao-game.v1', JSON.stringify(g));
  const g = get(); g.wh = g.wh || {}; g.wh.pages = {};
  for (let p = 1; p <= 100; p++) { const a = []; for (let k = 0; k < 200; k++) a.push(mk(p * 1000 + k)); g.wh.pages[p] = a; }
  g.auc = g.auc || {}; g.auc.list = []; for (let k = 0; k < 3000; k++) g.auc.list.push({id: 'a' + k, item: mk(900000 + k), price: 1000 + k, ai: k % 2 === 0, t: Date.now()});
  try { set(g); } catch (e) { return 'set ' + e.message; }
  const c = window.roCharById(window.roCurChar()); window.bbAcc.fresh(c); for (let k = 0; k < 600; k++) c.inventory.push({...mk(500000 + k), owner: c.id}); window.bbAcc.save(c);
  return {ms: Math.round(performance.now() - t0), bytes: JSON.stringify(get()).length, ls: (localStorage.getItem('bearbao-game.v1') || '').length};
}));
await page.waitForTimeout(3000);
await measure('fpsBig1');
await page.waitForTimeout(6000);
await measure('fpsBig2');
out('after', await ev(() => { const c = window.roCharById(window.roCurChar()); return {bag: c.inventory.length, wh1: ((window.bbStore ? window.bbStore.get() : JSON.parse(localStorage.getItem('bearbao-game.v1'))).wh.pages[1] || []).length}; }));
out('logs', logs.slice(0, 15));
await browser.close();
