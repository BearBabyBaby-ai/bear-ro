// 熊寶：打王吸物、掉落物顯示開關、鐵匠批次賣卡
import {chromium} from 'playwright';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
setTimeout(() => { console.log('@@hardtimeout'); process.exit(0); }, 600000);
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1366, height: 820}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack || e).slice(0, 500)));
page.on('console', m => { if (m.type() === 'error') logs.push('console ' + m.text().slice(0, 300)); });
const shot = async name => { const b = await page.screenshot({type: 'jpeg', quality: 55}); console.log('@@img ' + name + ' 0 ' + b.toString('base64')); };
const ev = (f, a) => Promise.race([page.evaluate(f, a).catch(e => 'ERR ' + e.message), new Promise(r => setTimeout(() => r('TIMEOUT'), 60000))]);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(() => {}); await page.waitForTimeout(3000);
await page.click('#btn-create').catch(() => {}); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbb9').catch(() => {});
await page.click('#cc-ok').catch(() => {}); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(() => {});
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.plaza()))) break; }
await page.waitForTimeout(3000);
// 設定
await ev(() => document.getElementById('lobby-options')?.click() || document.getElementById('btn-options')?.click());
await page.waitForTimeout(1200);
await ev(() => [...document.querySelectorAll('#opt-tabs button, #opt-tabs [data-tab]')].find(b => /遊戲/.test(b.innerText))?.click());
await page.waitForTimeout(1500);
out('opt', await ev(() => document.getElementById('bb-opt-hide')?.innerText));
await ev(() => document.querySelector('#bb-opt-hide [data-bbhide="zeny"]')?.click()); await page.waitForTimeout(300);
await ev(() => document.querySelector('#bb-opt-hide [data-bbhide="q0"]')?.click()); await page.waitForTimeout(300);
out('opt2', await ev(() => ({ls: localStorage.getItem('bb-drop-hide'), active: [...document.querySelectorAll('#bb-opt-hide [data-bbhide]')].map(b => b.innerText + (b.classList.contains('active') ? '開' : '關'))})));
await ev(() => document.getElementById('bb-opt-hide')?.scrollIntoView());
await shot('options');
await ev(() => document.getElementById('opt-close')?.click()); await page.waitForTimeout(800);
// 鐵匠批次賣卡
await ev(() => { const g = globalThis.bbG, s = g.Pt(); s.cards[4001] = 5; s.cards[4033] = 3; s.cards[4147] = 1; s.kafra = 1000; g.Yo(s); });
await ev(() => globalThis.bbLaps.cardSellAll()); await page.waitForTimeout(600);
await ev(() => document.querySelector('#bb-dlg [data-all]')?.click()); await page.waitForTimeout(400);
await ev(() => { const i = document.querySelector('#bb-dlg [data-k="4147"]'); i.value = 0; i.dispatchEvent(new Event('change')); }); await page.waitForTimeout(400);
await shot('cardsell1');
const before = await ev(() => { const s = globalThis.bbG.Pt(); return {k: s.kafra, p4001: globalThis.bbG.Vd(4001), p4033: globalThis.bbG.Vd(4033)}; });
await ev(() => document.querySelector('#bb-dlg [data-sell]')?.click()); await page.waitForTimeout(600);
out('cardsell', {before, after: await ev(() => { const s = globalThis.bbG.Pt(); return {k: s.kafra, c4001: s.cards[4001], c4033: s.cards[4033], c4147: s.cards[4147], msg: document.querySelector('#bb-dlg .bb-body')?.innerText.slice(0, 200)}; })});
await shot('cardsell2');
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click());
// 出戰：顯示開關、打王吸物
await ev(() => { const g = globalThis.bbG; g.openDiff(g.cur(), 'prontera'); }); await page.waitForTimeout(1500);
await ev(() => [...document.querySelectorAll('#npc-dialog button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
await page.waitForTimeout(12000);
out('spawn', await ev(() => { const W = globalThis.bbG.run(); if (!W) return 'no run'; const p = W.player; W.dropPickup('zeny', p.x + 600, p.y, 50); W.dropPickup('loot', p.x - 600, p.y, 0, 1101, 0); W.dropPickup('loot', p.x, p.y + 500, 0, 1101, 4); W.dropPickup('chest', p.x, p.y - 500, 0); W.dropPickup('card', p.x + 500, p.y + 400, 0, 4001, 0); W.bbTest = W.pickups.slice(-5); return W.bbTest.map(i => i.kind + ':' + (i.quality ?? '')); }));
await page.waitForTimeout(1500);
out('vis', await ev(() => { const W = globalThis.bbG.run(); return W.bbTest.map(i => ({k: i.kind, q: i.quality, visible: i.view?.visible, dead: i.dead})); }));
await shot('field');
out('vac0', await ev(() => { const W = globalThis.bbG.run(), p = W.player; W.closeAt = W.time + 40; W.lootUntil = W.closeAt; return W.bbTest.map(i => Math.round(Math.hypot(i.x - p.x, i.y - p.y))); }));
await page.waitForTimeout(4000);
out('vac1', await ev(() => { const W = globalThis.bbG.run(), p = W.player; return {dist: W.bbTest.map(i => i.dead ? 'dead' : Math.round(Math.hypot(i.x - p.x, i.y - p.y))), zeny: W.zeny, loot: W.runLoot.length, cards: W.runCards.length}; }));
await shot('after');
out('logs', logs.slice(0, 15));
await browser.close().catch(() => {}); process.exit(0);
