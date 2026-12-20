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
await page.fill('#cc-name', 'bbb14').catch(() => {});
await page.click('#cc-ok').catch(() => {}); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(() => {});
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.plaza()))) break; }
await page.waitForTimeout(3000);
await ev(() => { const g = globalThis.bbG; g.openDiff(g.cur(), 'payon_cave'); }); await page.waitForTimeout(1500);
await ev(() => [...document.querySelectorAll('#npc-dialog button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
await page.waitForTimeout(12000);
out('run', await ev(() => { const W = globalThis.bbG.run(); return W ? {stage: W.stageId, p: [Math.round(W.player.x), Math.round(W.player.y)]} : 'no run'; }));

out('setup', await ev(() => { const W = globalThis.bbG.run(); W.player.maxHp = W.player.hp = 1e9; W.bbHits = []; W.hurtPlayer = (d, s, f) => { W.bbHits.push([Math.round(d), Math.round(W.player.x), Math.round(W.player.y)]); }; W.bbBells = []; const of = W.fx3d.bind(W); W.fx3d = (x, y, o) => { if (o && 'bell' in o) W.bbBells.push({x, y, o, t: W.time}); return of(x, y, o); }; return {bounds: W.bounds, mapW: W.map.width, mapH: W.map.height, speed: W.classDef.speed, mobs: W.enemies.length}; }));
// 統計：全圖隨機位置選鐘＋直線走過去
out('stat', await ev(() => {
  const W = globalThis.bbG.run(), w = W.walk, B = W.bounds, Sp = 150;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let cells = 0, outB = 0, tries = 0, fail = 0, nospot = 0, bellOut = 0; const ex = [];
  const cw = (B.x1 + B.x0) , ch = (B.y1 + B.y0);
  for (let y = 0; y < ch; y += 32) for (let x = 0; x < cw; x += 32) if (w.walkable(x, y) && w.reachable(x, y)) { cells++; if (x < B.x0 || x > B.x1 || y < B.y0 || y > B.y1) outB++; }
  const spd = W.classDef.speed;
  for (let k = 0; k < 400; k++) {
    let ax, ay; do { ax = Math.random() * cw; ay = Math.random() * ch; } while (!(w.walkable(ax, ay) && w.reachable(ax, ay) && ax > B.x0 && ax < B.x1 && ay > B.y0 && ay < B.y1));
    let bx = ax, by = ay, ok = false;
    const bbIn=(M,E)=>w.walkable(M,E)&&w.reachable(M,E); const cov=(M,E)=>{let c=0,a=0;for(let yy=-Sp;yy<=Sp;yy+=24)for(let xx=-Sp;xx<=Sp;xx+=24){if(xx*xx+yy*yy>(Sp-4)*(Sp-4))continue;a++,bbIn(M+xx,E+yy)&&c++}return c/a}; const line=(M,E)=>{const D=Math.hypot(M-ax,E-ay),N=Math.ceil(D/24);for(let j=1;j<N;j++){const f=j/N;if(!w.walkable(ax+(M-ax)*f,ay+(E-ay)*f))return false}return true}; let best=-1; for (let v = 0; v < 240; v++) { const a = Math.random() * Math.PI * 2, r = (v<160?380:300) + Math.random() * 240, M = ax + Math.cos(a) * r, E = ay + Math.sin(a) * r; if(!bbIn(M,E))continue; const cv=cov(M,E); if(cv>=1&&(v>=120||line(M,E))){bx=M;by=E;ok=true;break} if(cv>best){best=cv;bx=M;by=E;ok=true} } if(best>-1&&best<1)window.bbPartial=(window.bbPartial||0)+1;
    tries++; if (!ok) { nospot++; continue; }
    if (bx < B.x0 || bx > B.x1 || by < B.y0 || by > B.y1) bellOut++;
    let px = ax, py = ay; const dt = 1 / 60;
    for (let s = 0; s < 9 * 60; s++) { const dx = bx - px, dy = by - py, d = Math.hypot(dx, dy); if (d < 40) break; let mx = Math.abs(dx) > 20 ? Math.sign(dx) : 0, my = Math.abs(dy) > 20 ? Math.sign(dy) : 0; const n = Math.hypot(mx, my) || 1; mx /= n; my /= n; let nx = clamp(px + mx * spd * dt, B.x0, B.x1), ny = clamp(py + my * spd * dt, B.y0, B.y1); [px, py] = w.resolve(px, py, nx, ny); }
    const fd = Math.hypot(bx - px, by - py);
    if (fd >= Sp - 4) { fail++; if (ex.length < 8) ex.push({aim: [Math.round(ax), Math.round(ay)], bell: [Math.round(bx), Math.round(by)], end: [Math.round(px), Math.round(py)], left: Math.round(fd)}); }
  }
  return {partial: window.bbPartial||0, cells, outB, tries, nospot, bellOut, fail, ex, spd};
}));
// 實際：不清怪，月夜貓兩階段
out('spawn', await ev(() => { const W = globalThis.bbG.run(), p = W.player; const b = W.spawnBoss('moonlight', p.x + 200, p.y); b.hp = b.maxHp * 0.6; W.bbBoss = b; return !!b; }));
async function walkTo(idx, label) {
  for (let i = 0; i < 20; i++) { await page.waitForTimeout(1000); const n = await ev(i => globalThis.bbG.run().bbBells.length > i, idx); if (n === true) break; }
  for (let i = 0; i < 60; i++) {
    const st = await ev(i => { const W = globalThis.bbG.run(), B = W.bbBells[i], p = W.player; if (!B) return 'nobell'; return {dx: B.x - p.x, dy: B.y - p.y, d: Math.hypot(B.x - p.x, B.y - p.y)}; }, idx);
    if (typeof st !== 'object' || st.d < 50) break;
    const keys = []; if (st.dx > 20) keys.push('ArrowRight'); if (st.dx < -20) keys.push('ArrowLeft'); if (st.dy > 20) keys.push('ArrowDown'); if (st.dy < -20) keys.push('ArrowUp');
    for (const k of keys) await page.keyboard.down(k); await page.waitForTimeout(200); for (const k of keys) await page.keyboard.up(k);
  }
  out(label + 'near', await ev(i => { const W = globalThis.bbG.run(), B = W.bbBells[i], p = W.player; return B ? {bell: [Math.round(B.x), Math.round(B.y)], d: Math.round(Math.hypot(B.x - p.x, B.y - p.y)), mobsNear: W.enemies.filter(e => !e.dead && Math.hypot(e.x - B.x, e.y - B.y) < 150).length, fx: W.fx.length} : 'nobell'; }, idx));
  await shot(label);
}
await walkTo(0, 'b1');
await page.waitForTimeout(11000);
out('b1end', await ev(() => { const W = globalThis.bbG.run(), B = W.bbBells[0], p = W.player; return {d: Math.round(Math.hypot(p.x - B.x, p.y - B.y)), big: W.bbHits.filter(h => h[0] >= 999)}; }));
out('phase2', await ev(() => { const W = globalThis.bbG.run(), b = W.bbBoss; b.hp = b.maxHp * 0.3; return true; }));
for (let i = 0; i < 6; i++) { await page.waitForTimeout(1000); const n = await ev(() => globalThis.bbG.run().bbBells.length > 1); if (n === true) break; }
await page.waitForTimeout(2000);
out('cat', await ev(() => { const W = globalThis.bbG.run(); const c = W.enemies.find(e => e.def.id === 'cat_o_nine_tail' && !e.dead); if (c) { c.dead = true; W.bbCat = [Math.round(c.x), Math.round(c.y)]; } return W.bbCat || 'nocat'; }));
await walkTo(1, 'b2');
await page.waitForTimeout(25000);
out('b2end', await ev(() => { const W = globalThis.bbG.run(), B = W.bbBells[1], p = W.player; return B ? {d: Math.round(Math.hypot(p.x - B.x, p.y - B.y)), sealed: B.o.sealed, big: W.bbHits.filter(h => h[0] >= 999)} : 'nobell'; }));
out('logs', logs.slice(0, 10));
await browser.close().catch(() => {}); process.exit(0);
