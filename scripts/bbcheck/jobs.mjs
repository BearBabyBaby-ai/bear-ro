// 熊寶：實測三轉、四轉（職業資料、職業樹、職業大師轉職、出戰能動）
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1366, height: 820}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack || e).slice(0, 700)));
page.on('console', m => { if (m.type() === 'error' || /職業登錄失敗|三轉|四轉/.test(m.text())) logs.push(m.type() + ' ' + m.text().slice(0, 300)); });
let n = 0; const shot = async name => writeFileSync('shot-' + String(++n).padStart(2, '0') + '-' + name + '.jpg', await page.screenshot({type: 'jpeg', quality: 60}));
const ev = (f, a) => page.evaluate(f, a).catch(e => 'ERR ' + e.message);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(e => out('warn', 'play ' + e.message)); await page.waitForTimeout(3000);
out('registry', await ev(() => ({j3: (window.RO_J3_JOBS || []).map(j => j.id), j4: (window.RO_J4_JOBS || []).map(j => j.id), err3: window.RO_J3_ERR, err4: window.RO_J4_ERR, dp: Object.keys(window.bbDp || {}).filter(k => (window.RO_J4_JOBS || []).some(j => j.id === k)).length})));
await page.click('#btn-create').catch(e => out('warn', 'create ' + e.message)); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbjob').catch(e => out('warn', 'name ' + e.message));
await page.click('#cc-ok').catch(e => out('warn', 'ok ' + e.message)); await page.waitForTimeout(2500);
await page.click('#bb-jobtree-btn').catch(e => out('warn', 'jobtree ' + e.message)); await page.waitForTimeout(1200);
out('jobtree', await ev(() => { const t = document.querySelector('.bb-jtab'); return t ? {heads: [...t.querySelectorAll('th')].map(x => x.innerText), r3: [...t.querySelectorAll('.bb-jn.r3')].map(x => x.innerText.trim().split('\n')[0]).slice(0, 40), r4: [...t.querySelectorAll('.bb-jn.r4')].map(x => x.innerText.trim().split('\n')[0]).slice(0, 40), r4skills: [...t.querySelectorAll('.bb-jn.r4 .sk img')].length} : 'none'; }));
await page.click('.bb-jn.r4').catch(() => {}); await page.waitForTimeout(800); await shot('jobtree4');
out('jobtree4info', await ev(() => document.querySelector('.bb-jinfo')?.innerText.slice(0, 300)));
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click());
await page.click('#btn-play').catch(e => out('warn', 'start ' + e.message));
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.cur()))) break; }
await page.waitForTimeout(4000);
// 當成已完成二轉（騎士）、Base 120、Job 70、通關哥布靈王座
out('setup', await ev(() => { const g = globalThis.bbG, c = g.cur(); c.job = 'knight'; c.promotion = 'knight'; c.level = 120; c.jobLevel = 70; c.stagesCleared = [...new Set([...(c.stagesCleared || []), 'goblin_throne'])]; g.io(c); return {job: c.job, promo: c.promotion, rank: g._e('knight').rank}; }));
out('jm3call', await ev(() => { try { globalThis.bbExtra.jobMaster(); return 'ok ' + document.getElementById('bb-dlg')?.innerHTML.length; } catch (e) { return 'ERR ' + e.stack.slice(0, 500); } })); await page.waitForTimeout(800); await shot('jobmaster3');
out('jm3', await ev(() => document.querySelector('#bb-dlg')?.innerText.slice(0, 400)));
await ev(() => { const b = document.querySelector('#bb-dlg [data-promo="rune_knight"]'); b?.click(); b?.click(); }); await page.waitForTimeout(2500);
out('after3', await ev(() => { const c = globalThis.bbG.cur(); return {job: c.job, promo: c.promotion, jobLevel: c.jobLevel}; }));
await ev(() => { const c = globalThis.bbG.cur(); c.jobLevel = 70; globalThis.bbG.io(c); });
out('jm4call', await ev(() => { try { globalThis.bbExtra.jobMaster(); return 'ok'; } catch (e) { return 'ERR ' + e.stack.slice(0, 500); } })); await page.waitForTimeout(800);
out('jm4', await ev(() => document.querySelector('#bb-dlg')?.innerText.slice(0, 400)));
await ev(() => { const b = document.querySelector('#bb-dlg [data-promo="dragon_knight"]'); b?.click(); b?.click(); }); await page.waitForTimeout(2500);
out('after4', await ev(() => { const c = globalThis.bbG.cur(); return {job: c.job, jobLevel: c.jobLevel, cap: globalThis.bbG.Wi(c.job, c), baseCap: globalThis.bbG.bbCap(c)}; }));
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click());
await page.waitForTimeout(1500); await shot('plaza-dk');
// 角色面板天賦頁
await ev(() => document.getElementById('lobby-char')?.click()); await page.waitForTimeout(1200);
await ev(() => document.querySelector('#charpanel [data-tab="talents"]')?.click()); await page.waitForTimeout(1200);
await shot('talents-dk');
out('talents', await ev(() => ({title: document.getElementById('cp-title')?.innerText, trees: document.querySelectorAll('#cp-trees .tree, #cp-trees [class*=tree]').length, text: document.getElementById('cp-trees')?.innerText.slice(0, 200)})));
await ev(() => document.getElementById('cp-back')?.click()); await page.waitForTimeout(800);
// 在廣場走動
const pos0 = await ev(() => { const p = globalThis.bbG.plaza()?.player; return p ? [Math.round(p.x), Math.round(p.y)] : null; });
await page.keyboard.down('ArrowRight'); await page.waitForTimeout(1500); await page.keyboard.up('ArrowRight');
const pos1 = await ev(() => { const p = globalThis.bbG.plaza()?.player; return p ? [Math.round(p.x), Math.round(p.y)] : null; });
out('walk', {pos0, pos1});
// 出戰
const st = await ev(() => { const g = globalThis.bbG; const id = Object.keys(g.pt).find(k => !g.pt[k].story && !g.pt[k].arena && !g.pt[k].season); g.openDiff(g.cur(), id); return id; });
await page.waitForTimeout(1500);
await ev(() => [...document.querySelectorAll('#npc-dialog button, #npc-text ~ * button, .npc-buttons button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
await page.waitForTimeout(12000); await shot('run-start');
out('nan', await ev(() => { const W = globalThis.bbG.run(); if (!W) return 'no run'; const found = []; const scan = (o, path, d) => { if (!o || d > 2) return; for (const k of Object.keys(o)) { let v; try { v = o[k]; } catch { continue; } if (typeof v === 'number' && !Number.isFinite(v)) found.push(path + '.' + k); else if (v && typeof v === 'object' && !Array.isArray(v) && d < 2 && !(v instanceof Node)) scan(v, path + '.' + k, d + 1); } }; const keys = Object.keys(W); scan(W.player, 'player', 0); scan(W.stats, 'stats', 0); for (const k of keys) { const v = W[k]; if (typeof v === 'number' && !Number.isFinite(v)) found.push('W.' + k); } const sk = (W.skills || W.player?.skills || []); return {found: found.slice(0, 40), keys: keys.slice(0, 60), skills: Array.isArray(sk) ? sk.map(x => x?.id || x?.def?.id).slice(0, 10) : typeof sk}; }));
out('run', await ev(() => ({hud: !!document.getElementById('hud')?.offsetParent, lvl: document.querySelector('#hud')?.innerText.slice(0, 120)})));
await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(2000); await page.keyboard.up('ArrowLeft');
await page.waitForTimeout(15000); await shot('run-8s');
out('run2', await ev(() => ({hud: !!document.getElementById('hud')?.offsetParent, text: document.querySelector('#hud')?.innerText.slice(0, 160)})));
out('logs', logs.slice(0, 25));
await browser.close();
