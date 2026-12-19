// 熊寶模式：在 GitHub 自動流程用真的瀏覽器（軟體 3D）進遊戲，印出遊戲接口與截圖（排查用）
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const URL = process.env.SITE || 'https://bearbabybaby-ai.github.io/bear-ro/';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const page = await browser.newPage({viewport: {width: 1280, height: 720}});
const logs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ' ' + m.text().slice(0, 300)); });
page.on('pageerror', e => logs.push('pageerror ' + String(e).slice(0, 300)));
page.on('response', r => { if (r.status() >= 400) logs.push('http ' + r.status() + ' ' + r.url()); });
await page.addInitScript(() => {
  const prev = Object.getOwnPropertyDescriptor(window, 'roNpcAttach');
  let fn;
  Object.defineProperty(window, 'roNpcAttach', {configurable: true, get() { return fn; }, set(v) { fn = function (plaza) { window.__probePlaza = plaza; return v.apply(this, arguments); }; }});
});
async function shot(name) { const b = await page.screenshot({type: 'jpeg', quality: 45}); writeFileSync('shot-' + name + '.jpg', b); out('shot', name + ' ' + b.length); }
await page.goto(URL, {waitUntil: 'load'});
await page.waitForTimeout(4000);
await page.goto(URL, {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await shot('splash');
await page.click('#sp-play').catch(e => out('warn', 'click play ' + e.message));
await page.waitForTimeout(3000);
await shot('select');
// 沒角色就建立
const hasChar = await page.evaluate(() => !!document.querySelector('.char-card:not(.empty), [class*=slot]:not([class*=empty])'));
const createBtn = page.getByRole('button', {name: /建立角色|Create character|Crear/});
if (await createBtn.isEnabled().catch(() => false)) {
  await createBtn.click(); await page.waitForTimeout(1500);
  await page.getByRole('button', {name: /隨機|Random|Aleatorio/}).click().catch(() => {});
  await page.waitForTimeout(500);
  await page.getByRole('button', {name: /^(建立|Create|Crear)$/}).click().catch(e => out('warn', 'create ' + e.message));
  await page.waitForTimeout(2000);
}
await shot('select2');
await page.getByRole('button', {name: /^(開始遊戲|Play|Jugar)$/}).last().click().catch(e => out('warn', 'start ' + e.message));
for (let i = 0; i < 24; i++) { await page.waitForTimeout(5000); if (await page.evaluate(() => !!window.__probePlaza)) break; }
await page.waitForTimeout(8000);
await shot('plaza');
const info = await page.evaluate(() => {
  const r = {};
  r.ro = Object.keys(window).filter(k => /^ro|^RO/.test(k)).sort().map(k => [k, typeof window[k], typeof window[k] === 'function' ? String(window[k]).slice(0, 240) : (window[k] && typeof window[k] === 'object' ? Object.keys(window[k]).slice(0, 40).join(',') : String(window[k]).slice(0, 80))]);
  const p = window.__probePlaza;
  if (p) { r.plaza = Object.keys(p).map(k => k + ':' + typeof p[k]); r.plazaNet = p.net ? Object.keys(p.net).join(',') : null; r.plazaOn = p.net && p.net.on ? Object.keys(p.net.on).join(',') : null; }
  try { const c = window.roCurChar && window.roCurChar(); r.curChar = c ? Object.keys(c).map(k => k + ':' + (typeof c[k] === 'object' ? JSON.stringify(c[k]).slice(0, 160) : String(c[k]).slice(0, 60))) : null; } catch (e) { r.curCharErr = String(e); }
  r.ls = Object.keys(localStorage).map(k => k + ' ' + (localStorage.getItem(k) || '').length);
  try { const chars = JSON.parse(localStorage.getItem('ro-survivors.characters.v1')); const c0 = Array.isArray(chars) ? chars[0] : (chars && (chars.list || chars.characters || Object.values(chars)[0])); r.charKeys = c0 ? Object.keys(c0).map(k => k + ':' + JSON.stringify(c0[k]).slice(0, 140)) : JSON.stringify(chars).slice(0, 400); } catch (e) { r.charErr = String(e); }
  try { const a = JSON.parse(localStorage.getItem('ro-survivors.account.v1')); r.account = Object.keys(a).map(k => k + ':' + JSON.stringify(a[k]).slice(0, 140)); } catch (e) { r.accErr = String(e); }
  r.labels = [...document.querySelectorAll('#lobby-ui *')].filter(e => e.children.length === 0 && e.textContent.trim()).slice(0, 120).map(e => e.tagName + '#' + e.id + '.' + e.className + ' ' + e.textContent.trim().slice(0, 40));
  return r;
});
for (const [k, v] of Object.entries(info)) out(k, v);
out('logs', logs.slice(0, 80));
await browser.close();
