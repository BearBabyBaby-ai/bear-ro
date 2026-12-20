// 熊寶：轉蛋機位置
import {chromium} from 'playwright';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
setTimeout(() => { console.log('@@hardtimeout'); process.exit(0); }, 400000);
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1366, height: 820}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack || e).slice(0, 500)));
const shot = async name => { const b = await page.screenshot({type: 'jpeg', quality: 60}); console.log('@@img ' + name + ' 0 ' + b.toString('base64')); };
const ev = (f, a) => Promise.race([page.evaluate(f, a).catch(e => 'ERR ' + e.message), new Promise(r => setTimeout(() => r('TIMEOUT'), 20000))]);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(() => {}); await page.waitForTimeout(3000);
await page.click('#btn-create').catch(() => {}); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbb5').catch(() => {});
await page.click('#cc-ok').catch(() => {}); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(() => {});
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.plaza()))) break; }
await page.waitForTimeout(3000);
out('npcs', await ev(() => (globalThis.bbG.plaza().npcs || []).filter(n => /postman|bb_jobmaster|bb_wh|bb_gacha/.test(n.id)).map(n => [n.id, Math.round(n.x), Math.round(n.y)])));
await ev(() => { const p = globalThis.bbG.plaza(), n = (p.npcs || []).find(x => x.id === 'bb_wh'), q = (p.npcs || []).find(x => x.id === 'bb_gacha'); if (n && q && p.player) { p.player.x = n.x + 60; p.player.y = (n.y + q.y) / 2; } });
await page.waitForTimeout(2500); await shot('gacha-pos');
await ev(() => (globalThis.bbG.plaza().npcs || []).find(x => x.id === 'bb_gacha')?.onTalk?.()); await page.waitForTimeout(800);
out('dlg', await ev(() => document.querySelector('#bb-dlg .bb-head span')?.innerText));
out('logs', logs.slice(0, 10));
await browser.close().catch(() => {}); process.exit(0);
