// 熊寶：六條實際效果量測（同一關：全部 100% 對比 全部拉高）
import {chromium} from 'playwright';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
setTimeout(() => { console.log('@@hardtimeout'); process.exit(0); }, 840000);
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1366, height: 820}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack || e).slice(0, 500)));
const shot = async name => { const b = await page.screenshot({type: 'jpeg', quality: 55}); console.log('@@img ' + name + ' 0 ' + b.toString('base64')); };
const ev = (f, a) => Promise.race([page.evaluate(f, a).catch(e => 'ERR ' + e.message), new Promise(r => setTimeout(() => r('TIMEOUT'), 20000))]);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(() => {}); await page.waitForTimeout(3000);
await page.click('#btn-create').catch(() => {}); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbb6').catch(() => {});
await page.click('#cc-ok').catch(() => {}); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(() => {});
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.plaza()))) break; }
await page.waitForTimeout(3000);
async function trial(label, vals, farm) {
  await ev(() => { const g = globalThis.bbG; const id = Object.keys(g.pt).find(k => !g.pt[k].story && !g.pt[k].arena && !g.pt[k].season); g.openDiff(g.cur(), id); });
  await page.waitForTimeout(1500);
  const keys = ['count', 'damage', 'hp', 'speed', 'events'];
  for (const k of keys) { await page.locator(`#npc-text .diff-row:has(input[data-key="${k}"]) .bb-num`).fill(String(vals)); await page.keyboard.press('Enter'); await page.waitForTimeout(150); }
  await page.locator('#npc-text .bb-farm .bb-num').fill(String(farm)); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  out(label + '-dialog', await ev(() => document.querySelector('#npc-text .diff-reward')?.innerText));
  await ev(() => [...document.querySelectorAll('#npc-dialog button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
  await page.waitForTimeout(8000);
  // 無敵、自動選卡，讓測試跑完
  await ev(() => { const W = globalThis.bbG.run(); W.autoPick = true; W.autoChest = true; W.player.hp = 1e9; W.stats && (W.stats.maxHp = 1e9); });
  const samples = [];
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(5000);
    samples.push(await ev(() => { const W = globalThis.bbG.run(); if (!W) return null; W.player.hp = 1e9; const alive = W.enemies.filter(e => !e.dead); return {t: Math.round(W.time), alive: alive.length, kills: W.kills ?? W.killCount, loot: W.runLoot.length, mobLoot: W.mobLoot, hpAvg: Math.round(alive.reduce((a, e) => a + e.maxHp, 0) / (alive.length || 1)), dmgAvg: Math.round(alive.reduce((a, e) => a + (e.damage || 0), 0) / (alive.length || 1)), spd: alive.length ? +(alive.reduce((a, e) => a + e.def.speed * e.speedMult, 0) / alive.length).toFixed(1) : 0, state: W.state}; }));
    await ev(() => { const W = globalThis.bbG.run(); if (W && W.state === 'levelup') document.querySelector('.lu-card, .levelup-card, #levelup button')?.click(); });
  }
  out(label, {diff: await ev(() => { const W = globalThis.bbG.run(); return W ? {d: W.difficulty, mobHp: W.mobHp, mobDmg: W.mobDmg, eliteEvery: W.eliteEvery, hordeEvery: W.hordeEvery} : null; }), samples});
  await shot(label);
  await ev(() => { const W = globalThis.bbG.run(); if (W) { W.player.hp = 0; W.player.dead = true; } });
  await page.waitForTimeout(4000);
  await ev(() => [...document.querySelectorAll('button')].find(b => /返回|回到|廣場|Volver/.test(b.innerText) && b.offsetParent)?.click());
  await page.waitForTimeout(8000);
  for (let i = 0; i < 10; i++) { if (await ev(() => !!globalThis.bbG.plaza() && !globalThis.bbG.run())) break; await ev(() => [...document.querySelectorAll('button')].find(b => /返回|回到|廣場|確定|Volver|Aceptar/.test(b.innerText) && b.offsetParent)?.click()); await page.waitForTimeout(3000); }
}
await trial('low', 100, 1);
await trial('high', 2000, 50);
out('logs', logs.slice(0, 10));
await browser.close().catch(() => {}); process.exit(0);
