// 熊寶：周目、改卡實測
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
await page.fill('#cc-name', 'bbb8').catch(() => {});
await page.click('#cc-ok').catch(() => {}); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(() => {});
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.plaza()))) break; }
await page.waitForTimeout(3000);
out('cardlv', await ev(() => { const g = globalThis.bbG, CL = globalThis.bbCardLv; if (!CL) return 'no bbCardLv'; const v = Object.keys(g.Zt).filter(k => +k >= 1e6).length; return {variants: v, name1: g.jt(4001 + 1e6), name5: g.jt(4001 + 5e6), nameMvp: g.jt(4147 + 10e6), img: g.menuCard(4001 + 3e6) === g.menuCard(4001), gs: [g.Wl(4001, 'novice'), g.Wl(4001 + 1e6, 'novice'), g.Wl(4001 + 5e6, 'novice')], cls: [CL.cls(4001), CL.cls(4147)]}; }));
out('npc', await ev(() => (globalThis.bbG.plaza().npcs || []).map(n => n.id).filter(x => /bb_/.test(x))));
// 合成：給 13 張波利卡、2,000,000 點
await ev(() => { const g = globalThis.bbG, s = g.Pt(); s.cards[4001] = 13; s.kafra = 2000000; g.Yo(s); });
await ev(() => globalThis.bbLaps.cardSynth());
await page.waitForTimeout(800);
await shot('synth1');
await ev(() => document.querySelector('#bb-dlg [data-syn="4001"]')?.click()); await page.waitForTimeout(500);
await ev(() => document.querySelector('#bb-dlg [data-syn="4001"]')?.click()); await page.waitForTimeout(500);
await shot('synth2');
out('synth', await ev(() => { const s = globalThis.bbG.Pt(); return {c4001: s.cards[4001], c1004001: s.cards[1004001], kafra: s.kafra, msg: document.querySelector('#bb-dlg .bb-body')?.innerText.slice(0, 300)}; }));
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click());
// 周目列：打開遠征
await ev(() => globalThis.bbOpenExp(globalThis.bbG.cur().id)); await page.waitForTimeout(1500);
out('laps0', await ev(() => document.getElementById('bb-laps')?.innerText));
out('mvpcls', await ev(() => [globalThis.bbCardLv.cls(4147), globalThis.bbCardLv.cls(4121), globalThis.bbG.jt(4147 + 10e6)]));
await shot('exp1');
// 假裝第一章打完一周目，再看
out('keys', await ev(() => Object.keys(localStorage)));
await ev(() => { const g = globalThis.bbG, id = g.cur().id; for (const k of Object.keys(localStorage)) { if (!/characters/.test(k)) continue; try { const a = JSON.parse(localStorage.getItem(k)); if (!Array.isArray(a)) continue; for (const c of a) if (c.id === id) { c.bbLaps = {0: 1}; c.stagesCleared = g.We.map(s => s.id); } localStorage.setItem(k, JSON.stringify(a)); } catch {} } globalThis.bbHl = () => 99999; });
out('cur', await ev(() => ({laps: globalThis.bbG.cur().bbLaps, open: globalThis.bbLaps.lapOpen(globalThis.bbG.cur(), 0)})));
await page.waitForTimeout(800);
out('laps1', await ev(() => document.getElementById('bb-laps')?.innerText));
await ev(() => document.querySelector('#bb-laps [data-lap="2"]')?.click()); await page.waitForTimeout(600);
out('laps2', await ev(() => document.getElementById('bb-laps')?.innerText));
await shot('exp2');
out('pick', await ev(() => { const g = globalThis.bbG; const W = {stageId: 'prontera'}; return {lap: globalThis.bbLapPick(W), last: globalThis.bbLastLap, gs: globalThis.bbHl(g.cur()), gate2: globalThis.bbLaps.lapGate(g.We[0], 2)}; }));
// 出發看怪的血量倍率（用 1 周目 vs 2 周目 同關 setDifficulty）
out('run', await ev(() => { const g = globalThis.bbG, c = g.cur(); const s = JSON.parse(localStorage.getItem('bb-lap:' + c.id) || '{}'); return s; }));
await ev(() => document.querySelector('#stages .ro-btn:not([disabled])') && [...document.querySelectorAll('#stages button')].find(b => /關閉/.test(b.innerText))?.click());
await page.waitForTimeout(800);
await ev(() => { const g = globalThis.bbG; g.openDiff(g.cur(), 'prontera'); });
await page.waitForTimeout(1500);
await ev(() => [...document.querySelectorAll('#npc-dialog button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
await page.waitForTimeout(12000);
out('runlap', await ev(() => { const W = globalThis.bbG.run(); if (!W) return 'no run'; return {stage: W.stageId, lap: W.bbLap, mobHp: W.mobHp, mobDmg: W.mobDmg, tier: W.itemTier(), maxSkills: W.player?.maxSkills ?? W.maxSkills, slots: document.querySelectorAll('#skillbar .slot, #skillbar > *').length}; }));
await ev(() => { const W = globalThis.bbG.run(); W.runCards.push(4033, 4033, 4033 + 1e6, 4001, 4033); });
await page.waitForTimeout(1500);
out('feed', await ev(() => document.getElementById('bb-feed')?.innerText));
await shot('run');
out('logs', logs.slice(0, 15));
await browser.close().catch(() => {}); process.exit(0);
