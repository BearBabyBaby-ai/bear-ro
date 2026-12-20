// 熊寶：實測難度視窗第六條「刷關等級」與「掉寶（首領）· 一般怪裝備」，原本五條不動
import {chromium} from 'playwright';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1366, height: 820}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack || e).slice(0, 500)));
const shot = async (name, el) => { const b = el ? await page.locator(el).first().screenshot({type: 'jpeg', quality: 70}).catch(() => page.screenshot({type: 'jpeg', quality: 60})) : await page.screenshot({type: 'jpeg', quality: 60}); console.log('@@img ' + name + ' 0 ' + b.toString('base64')); };
const ev = (f, a) => Promise.race([page.evaluate(f, a).catch(e => 'ERR ' + e.message), new Promise(r => setTimeout(() => r('TIMEOUT'), 20000))]);
setTimeout(() => { console.log('@@hardtimeout'); process.exit(0); }, 600000);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(e => out('warn', 'play ' + e.message)); await page.waitForTimeout(3000);
await page.click('#btn-create').catch(e => out('warn', 'create ' + e.message)); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbdiff').catch(() => {});
await page.click('#cc-ok').catch(e => out('warn', 'ok ' + e.message)); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(e => out('warn', 'start ' + e.message));
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.cur()))) break; }
await page.waitForTimeout(4000);
const stage = await ev(() => { const g = globalThis.bbG; const id = Object.keys(g.pt).find(k => !g.pt[k].story && !g.pt[k].arena && !g.pt[k].season); g.openDiff(g.cur(), id); return id; });
await page.waitForTimeout(2000);
const rows = () => ev(() => [...document.querySelectorAll('#npc-text .diff-row')].map(r => { const i = r.querySelector('input[type=range]'); return {name: r.querySelector('span')?.innerText, min: i?.min, max: i?.max, step: i?.step, value: i?.value, out: r.querySelector('b[data-out]')?.innerText, box: r.querySelector('.bb-num')?.value}; }));
const reward = () => ev(() => document.querySelector('#npc-text .diff-reward')?.innerText);
out('stage', stage); out('rows', await rows()); out('reward', await reward());
await shot('dialog-open', '#npc-dialog');
// 拖曳第六條到約 25% 位置
const box = await page.locator('#npc-text input[data-farm]').boundingBox();
if (box) { await page.mouse.move(box.x + 2, box.y + box.height / 2); await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.25, box.y + box.height / 2, {steps: 8}); await page.mouse.up(); }
await page.waitForTimeout(400);
out('afterDrag', {farm: (await rows())[5], reward: await reward()});
await shot('dialog-drag', '#npc-dialog');
const cbox = await page.locator('#npc-text .diff-row input[data-key="count"]').boundingBox();
if (cbox) { await page.mouse.move(cbox.x + 2, cbox.y + cbox.height / 2); await page.mouse.down(); await page.mouse.move(cbox.x + cbox.width * 0.1, cbox.y + cbox.height / 2, {steps: 6}); await page.mouse.up(); }
await page.waitForTimeout(600);
out('afterDragCount', {count: (await rows())[0], reward: await reward()});
await shot('dialog-count', '#npc-dialog');
// 第六條輸入框輸入 5000
await page.locator('#npc-text .bb-farm .bb-num').fill('5000'); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
out('afterType', {farm: (await rows())[5], reward: await reward()});
// 第一條（敵人數量）輸入 300，看掉寶一起變、第一條照原本
await page.locator('#npc-text .diff-row').first().locator('.bb-num').fill('300'); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
out('afterCount', {rows: await rows(), reward: await reward()});
await shot('dialog-typed', '#npc-dialog');
await ev(() => [...document.querySelectorAll('#npc-dialog button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
await page.waitForTimeout(15000);
out('run', await ev(() => { const W = globalThis.bbG.run(); return W ? {state: W.state, time: Math.round(W.time), farm: W.difficulty?.farm, count: W.difficulty?.count, mobLoot: W.mobLoot} : 'no run'; }));
await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(2000); await page.keyboard.up('ArrowLeft');
await page.waitForTimeout(20000);
out('slots', await ev(() => { const W = globalThis.bbG.run(); return W ? {max: W.maxSkills, shown: document.querySelectorAll('#hud .skill-slot, #skills .skill-slot, .skill-slot').length} : 'no run'; }));
out('run2', await ev(() => { const W = globalThis.bbG.run(); return W ? {state: W.state, time: Math.round(W.time), mobLoot: W.mobLoot, loot: (W.runLoot || []).length} : 'no run'; }));
await shot('run');
out('saved', await ev(() => JSON.parse(localStorage.getItem('ro-survivors.difficulty.v1') || 'null')));
out('logs', logs.slice(0, 20));
await browser.close().catch(() => {});
process.exit(0);
