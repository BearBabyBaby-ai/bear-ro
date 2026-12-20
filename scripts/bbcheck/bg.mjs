// 熊寶：實測背景執行（分頁切走時戰鬥照常進行）與廣場不再 5 分鐘踢出
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const ctx = await browser.newContext({viewport: {width: 1366, height: 820}});
const page = await ctx.newPage();
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack || e).slice(0, 500)));
const shot = async name => { const b = await page.screenshot({type: 'jpeg', quality: 55}); writeFileSync('bg-' + name + '.jpg', b); console.log('@@img ' + name + ' 0 ' + b.toString('base64')); };
const ev = (f, a) => page.evaluate(f, a).catch(e => 'ERR ' + e.message);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(e => out('warn', 'play ' + e.message)); await page.waitForTimeout(3000);
await page.click('#btn-create').catch(e => out('warn', 'create ' + e.message)); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbbg').catch(() => {});
await page.click('#cc-ok').catch(e => out('warn', 'ok ' + e.message)); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(e => out('warn', 'start ' + e.message));
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.plaza()))) break; }
await page.waitForTimeout(3000);
// 廣場放著不動 5 分 40 秒，看會不會跳「暫離」
await page.waitForTimeout(340000);
out('idle', await ev(() => ({plaza: !!globalThis.bbG.plaza(), dlg: document.getElementById('npc-dialog')?.classList.contains('hidden') === false ? document.getElementById('npc-text')?.innerText.slice(0, 120) : 'none'})));
await shot('plaza-after-idle');
// 出戰
await ev(() => { const g = globalThis.bbG; const id = Object.keys(g.pt).find(k => !g.pt[k].story && !g.pt[k].arena && !g.pt[k].season); g.openDiff(g.cur(), id); });
await page.waitForTimeout(1500);
await ev(() => [...document.querySelectorAll('#npc-dialog button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
await page.waitForTimeout(12000);
const st = () => ev(() => { const W = globalThis.bbG.run(); return W ? {time: Math.round(W.time * 10) / 10, state: W.state, hidden: document.hidden, kills: W.kills ?? W.killCount ?? null, bg: globalThis.bbBg?.count()} : 'no run'; });
out('before', await st());
await shot('run-before');
// 切到另一個分頁 30 秒
const other = await ctx.newPage(); await other.goto('about:blank'); await other.bringToFront();
await other.waitForTimeout(1500);
out('hidden', await st());
await other.waitForTimeout(30000);
out('after30', await st());
await page.bringToFront(); await page.waitForTimeout(2000);
out('back', await st());
await shot('run-back');
out('logs', logs.slice(0, 20));
await browser.close();
