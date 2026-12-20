import {chromium} from 'playwright';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
setTimeout(() => { console.log('@@hardtimeout'); process.exit(0); }, 600000);
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1366, height: 820}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack || e).slice(0, 600)));
const shot = async name => { const b = await page.screenshot({type: 'jpeg', quality: 55}); console.log('@@img ' + name + ' 0 ' + b.toString('base64')); };
const ev = (f, a) => Promise.race([page.evaluate(f, a).catch(e => 'ERR ' + e.message), new Promise(r => setTimeout(() => r('TIMEOUT'), 60000))]);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(() => {}); await page.waitForTimeout(3000);
await page.click('#btn-create').catch(() => {}); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbb12').catch(() => {});
await page.click('#cc-ok').catch(() => {}); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(() => {});
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.plaza()))) break; }
await page.waitForTimeout(3000);
await ev(() => { const g = globalThis.bbG; g.openDiff(g.cur(), 'payon_cave'); }); await page.waitForTimeout(1500);
await ev(() => [...document.querySelectorAll('#npc-dialog button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
await page.waitForTimeout(12000);
out('run', await ev(() => { const W = globalThis.bbG.run(); return W ? {stage: W.stageId, p: [Math.round(W.player.x), Math.round(W.player.y)]} : 'no run'; }));
// 無敵、清怪、捕捉鐘
out('setup', await ev(() => { const W = globalThis.bbG.run(); W.player.maxHp = W.player.hp = 1e9; const oh = W.hurtPlayer.bind(W); W.bbHits = []; W.hurtPlayer = (d, s, f) => { W.bbHits.push([Math.round(d), f, Math.round(W.player.x), Math.round(W.player.y)]); }; W.bbBells = []; const of = W.fx3d.bind(W); W.fx3d = (x, y, o) => { if (o && 'bell' in o) W.bbBells.push({x, y, o}); return of(x, y, o); }; W.enemies.forEach(e => { if (!e.def.boss) e.dead = true; }); const p = W.player; const b = W.spawnBoss('moonlight', p.x + 200, p.y); b.hp = b.maxHp * 0.6; W.bbBoss = b; return {boss: !!b, hp: b && b.hp}; }));
for (let i = 0; i < 20; i++) { await page.waitForTimeout(1000); const n = await ev(() => globalThis.bbG.run().bbBells.length); if (n) break; }
out('bell', await ev(() => { const W = globalThis.bbG.run(), B = W.bbBells[0]; if (!B) return 'no bell'; const p = W.player, w = W.walk; const grid = []; for (let dy = -150; dy <= 150; dy += 30) { let row = ''; for (let dx = -150; dx <= 150; dx += 30) { const x = B.x + dx, y = B.y + dy; row += Math.hypot(dx, dy) > 150 ? ' ' : (w.walkable(x, y) ? (w.reachable(x, y) ? 'o' : 'r') : '#'); } grid.push(row); } return {bell: [Math.round(B.x), Math.round(B.y)], player: [Math.round(p.x), Math.round(p.y)], dist: Math.round(Math.hypot(p.x - B.x, p.y - B.y)), grid}; }));
// 用鍵盤走向鐘
for (let i = 0; i < 40; i++) {
  const st = await ev(() => { const W = globalThis.bbG.run(), B = W.bbBells[0], p = W.player; return {dx: B.x - p.x, dy: B.y - p.y, d: Math.hypot(B.x - p.x, B.y - p.y)}; });
  if (typeof st !== 'object' || st.d < 60) break;
  const keys = []; if (st.dx > 20) keys.push('ArrowRight'); if (st.dx < -20) keys.push('ArrowLeft'); if (st.dy > 20) keys.push('ArrowDown'); if (st.dy < -20) keys.push('ArrowUp');
  for (const k of keys) await page.keyboard.down(k); await page.waitForTimeout(250); for (const k of keys) await page.keyboard.up(k);
}
await shot('bell');
await page.waitForTimeout(9000);
out('end', await ev(() => { const W = globalThis.bbG.run(), B = W.bbBells[0], p = W.player; return {dist: Math.round(Math.hypot(p.x - B.x, p.y - B.y)), hits: W.bbHits.slice(-5), path: null}; }));
await shot('after');
out('logs', logs.slice(0, 10));
await browser.close().catch(() => {}); process.exit(0);
