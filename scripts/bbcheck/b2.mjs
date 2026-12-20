// 熊寶：實測鐵匠升星／洗鍊、轉蛋機
import {chromium} from 'playwright';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
setTimeout(() => { console.log('@@hardtimeout'); process.exit(0); }, 600000);
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1366, height: 820}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack || e).slice(0, 500)));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ' ' + m.text().slice(0, 200)); });
const shot = async name => { const b = await page.screenshot({type: 'jpeg', quality: 60}); console.log('@@img ' + name + ' 0 ' + b.toString('base64')); };
const ev = (f, a) => Promise.race([page.evaluate(f, a).catch(e => 'ERR ' + e.message), new Promise(r => setTimeout(() => r('TIMEOUT'), 20000))]);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(e => out('warn', 'play ' + e.message)); await page.waitForTimeout(3000);
await page.click('#btn-create').catch(e => out('warn', 'create ' + e.message)); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbb2').catch(() => {});
await page.click('#cc-ok').catch(e => out('warn', 'ok ' + e.message)); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(e => out('warn', 'start ' + e.message));
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.plaza()))) break; }
await page.waitForTimeout(4000);
// 給 50 萬卡普拉點數測試
await ev(() => { const g = globalThis.bbG, s = g.Pt(); s.kafra = 500000; g.Yo(s); });
out('gachaNpc', await ev(() => { const n = (globalThis.bbG.plaza().npcs || []).find(x => x.id === 'bb_gacha'); return n ? {x: Math.round(n.x), y: Math.round(n.y)} : 'none'; }));
await ev(() => { const p = globalThis.bbG.plaza(), n = (p.npcs || []).find(x => x.id === 'bb_gacha'); if (n && p.player) { p.player.x = n.x + 50; p.player.y = n.y + 80; } });
await page.waitForTimeout(2500); await shot('plaza-gacha');
await ev(() => (globalThis.bbG.plaza().npcs || []).find(x => x.id === 'bb_gacha')?.onTalk?.()); await page.waitForTimeout(1000);
out('gachaDlg', await ev(() => document.querySelector('#bb-dlg .bb-head span')?.innerText));
const k0 = await ev(() => globalThis.bbG.Pt().kafra), n0 = await ev(() => globalThis.bbG.Pt().inventory.length);
for (let i = 0; i < 5; i++) { await ev(() => document.querySelector('#bb-dlg [data-spin]')?.click()); await page.waitForTimeout(500); }
out('gacha', {kafraBefore: k0, kafraAfter: await ev(() => globalThis.bbG.Pt().kafra), invBefore: n0, invAfter: await ev(() => globalThis.bbG.Pt().inventory.length), msg: await ev(() => document.querySelector('#bb-dlg .bb-body')?.innerText.slice(0, 400))});
await shot('gacha');
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click());
// 鐵匠
await ev(() => (globalThis.bbG.plaza().npcs || []).find(x => x.id === 'smith')?.onTalk?.()); await page.waitForTimeout(1500);
out('smithBtn', await ev(() => !!document.getElementById('bb-upgrade')));
await shot('smith');
await ev(() => document.getElementById('bb-upgrade')?.click()); await page.waitForTimeout(1000);
await ev(() => document.querySelector('#bb-dlg [data-pick]')?.click()); await page.waitForTimeout(500);
const pick = await ev(() => document.querySelector('#bb-dlg [data-pick]')?.dataset.pick);
const it = () => ev(u => { const x = globalThis.bbG.Pt().inventory.find(i => i.uid === u); return x ? {star: x.star || 0, name: globalThis.bbG.ea(x), q: x.quality, aff: JSON.stringify(x.affixes).slice(0, 160), stat: JSON.stringify(globalThis.bbG.Ri(x)).slice(0, 160)} : null; }, pick);
out('item0', await it());
for (let i = 0; i < 6; i++) { await ev(() => document.querySelector('#bb-dlg [data-go]')?.click()); await page.waitForTimeout(300); }
out('afterStar', {item: await it(), kafra: await ev(() => globalThis.bbG.Pt().kafra), msg: await ev(() => document.querySelector('#bb-dlg .bb-body')?.innerText.slice(0, 200))});
await shot('star');
await ev(() => document.querySelector('#bb-dlg [data-tab="aff"]')?.click()); await page.waitForTimeout(400);
await ev(u => [...document.querySelectorAll('#bb-dlg [data-pick]')].find(b => b.dataset.pick === u)?.click() || document.querySelector('#bb-dlg [data-pick]')?.click(), pick); await page.waitForTimeout(400);
const affPick = await ev(() => document.querySelector('#bb-dlg [data-pick][style*="fff1dd"]')?.dataset.pick);
const before = await ev(u => JSON.stringify(globalThis.bbG.Pt().inventory.find(i => i.uid === u)?.affixes), affPick);
await ev(() => document.querySelector('#bb-dlg [data-go]')?.click()); await page.waitForTimeout(500);
out('reroll', {before, after: await ev(u => JSON.stringify(globalThis.bbG.Pt().inventory.find(i => i.uid === u)?.affixes), affPick), msg: await ev(() => document.querySelector('#bb-dlg .bb-body')?.innerText.slice(0, 160))});
await shot('reroll');
await ev(() => document.querySelector('#bb-dlg [data-tab="leg"]')?.click()); await page.waitForTimeout(400);
out('legList', await ev(() => document.querySelectorAll('#bb-dlg [data-pick]').length));
await ev(() => document.querySelector('#bb-dlg [data-pick]')?.click()); await page.waitForTimeout(300);
await ev(() => document.querySelector('#bb-dlg [data-go]')?.click()); await page.waitForTimeout(400);
out('leg', await ev(() => document.querySelector('#bb-dlg .bb-body')?.innerText.slice(0, 160)));
await shot('leg');
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click());
await ev(() => { const g = globalThis.bbG; const id = Object.keys(g.pt).find(k => !g.pt[k].story && !g.pt[k].arena && !g.pt[k].season); g.openDiff(g.cur(), id); });
await page.waitForTimeout(1500);
await ev(() => [...document.querySelectorAll('#npc-dialog button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
await page.waitForTimeout(20000);
out('run', await ev(() => { const W = globalThis.bbG.run(); return W ? {time: Math.round(W.time), state: W.state} : 'no run'; }));
await shot('run');
out('logs', logs.filter(l => !/preload|ServiceWorker|startup assets/.test(l)).slice(0, 20));
await browser.close().catch(() => {});
process.exit(0);
