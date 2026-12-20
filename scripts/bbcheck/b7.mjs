// 熊寶：六條對掉寶的實際效果（同一場、同一隻怪，換難度各丟 3000 次）
import {chromium} from 'playwright';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
setTimeout(() => { console.log('@@hardtimeout'); process.exit(0); }, 600000);
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1366, height: 820}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack || e).slice(0, 500)));
const shot = async name => { const b = await page.screenshot({type: 'jpeg', quality: 55}); console.log('@@img ' + name + ' 0 ' + b.toString('base64')); };
const ev = (f, a) => Promise.race([page.evaluate(f, a).catch(e => 'ERR ' + e.message), new Promise(r => setTimeout(() => r('TIMEOUT'), 60000))]);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(() => {}); await page.waitForTimeout(3000);
await page.click('#btn-create').catch(() => {}); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbb7').catch(() => {});
await page.click('#cc-ok').catch(() => {}); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(() => {});
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.plaza()))) break; }
await page.waitForTimeout(3000);
await ev(() => { const g = globalThis.bbG; const id = Object.keys(g.pt).find(k => !g.pt[k].story && !g.pt[k].arena && !g.pt[k].season); g.openDiff(g.cur(), id); });
await page.waitForTimeout(1500);
const cfgs = [['全部100% Lv1', 1, 1], ['全部300% Lv1', 3, 1], ['全部2000% Lv1', 20, 1], ['全部10000% Lv1', 100, 1], ['全部100% Lv50', 1, 50], ['全部2000% Lv50', 20, 50]];
const shown = [];
for (const [name, v, f] of cfgs) {
  for (const k of ['count', 'damage', 'hp', 'speed', 'events']) { await page.locator(`#npc-text .diff-row:has(input[data-key="${k}"]) .bb-num`).fill(String(v * 100)); await page.keyboard.press('Enter'); await page.waitForTimeout(100); }
  await page.locator('#npc-text .bb-farm .bb-num').fill(String(f)); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
  shown.push([name, await ev(() => document.querySelector('#npc-text .diff-reward')?.innerText)]);
}
out('shown', shown);
await shot('dialog');
await ev(() => [...document.querySelectorAll('#npc-dialog button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
await page.waitForTimeout(10000);
out('sim', await ev(cfgs => {
  const g = globalThis.bbG, W = g.run(); if (!W) return 'no run';
  const mob = W.enemies.find(e => !e.dead && !e.def.boss && g.qi[e.def.id]?.length) || {def: g.Xe[Object.keys(g.qi).find(k => g.Xe[k] && !g.Xe[k].boss)]};
  const bossId = Object.keys(g.qi).find(k => g.Xe[k]?.boss === 'mvp' && !g.Xe[k].gearRollChance);
  const boss = {def: {...g.Xe[bossId], lootRolls: 1}, x: W.player.x, y: W.player.y};
  mob.x = W.player.x; mob.y = W.player.y;
  const orig = W.dropPickup.bind(W); let n = 0, leg = 0; W.dropPickup = (kind, x, y, v, id, q) => { if (kind === 'loot') { n++; if (q >= 4) leg++; } };
  const res = [];
  for (const [name, v, f] of cfgs) {
    W.difficulty = {...W.difficulty, count: v, damage: v, hp: v, speed: v, events: v, farm: f};
    const mult = globalThis.bbDr(W.difficulty);
    n = 0; leg = 0; for (let i = 0; i < 3000; i++) { W.mobLoot = 0; W.dropEnemyGear(mob, 0, mult, 1); } const mobN = n, mobLeg = leg;
    n = 0; leg = 0; for (let i = 0; i < 3000; i++) W.dropEnemyGear(boss, 2, mult, 1); const bossN = n;
    res.push({name, mult: +mult.toFixed(2), 一般怪每3000隻掉裝備: mobN, 其中傳說: mobLeg, 傳說比例: mobN ? +(mobLeg / mobN * 100).toFixed(1) : 0, 首領每3000隻掉裝備: bossN});
  }
  W.dropPickup = orig;
  return {mob: mob.def.id, boss: bossId, res};
}, cfgs));
out('logs', logs.slice(0, 10));
await browser.close().catch(() => {}); process.exit(0);
