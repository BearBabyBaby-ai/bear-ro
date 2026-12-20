// 熊寶：實測設定裡的自動賣出、背包與礦石商人搜尋、出戰左下角傳說裝備與卡片
import {chromium} from 'playwright';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
setTimeout(() => { console.log('@@hardtimeout'); process.exit(0); }, 600000);
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1366, height: 820}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack || e).slice(0, 500)));
const shot = async name => { const b = await page.screenshot({type: 'jpeg', quality: 60}); console.log('@@img ' + name + ' 0 ' + b.toString('base64')); };
const ev = (f, a) => Promise.race([page.evaluate(f, a).catch(e => 'ERR ' + e.message), new Promise(r => setTimeout(() => r('TIMEOUT'), 20000))]);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(e => out('warn', 'play ' + e.message)); await page.waitForTimeout(3000);
await page.click('#btn-create').catch(e => out('warn', 'create ' + e.message)); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbb4').catch(() => {});
await page.click('#cc-ok').catch(e => out('warn', 'ok ' + e.message)); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(e => out('warn', 'start ' + e.message));
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.plaza()))) break; }
await page.waitForTimeout(3000);
out('npcs', await ev(() => (globalThis.bbG.plaza().npcs || []).filter(n => /librarian|postman|bb_jobmaster|bb_wh|bb_gacha/.test(n.id)).map(n => [n.id, Math.round(n.x), Math.round(n.y)])));
await ev(() => { const p = globalThis.bbG.plaza(), n = (p.npcs || []).find(x => x.id === 'bb_wh'); if (n && p.player) { p.player.x = n.x; p.player.y = n.y + 110; } }); await page.waitForTimeout(2500); await shot('npcs');
// 加幾件測試裝備
await ev(() => { const g = globalThis.bbG, st = g.Pt(); for (let i = 0; i < 12; i++) st.kafra = 500000; g.Yo(st); });
await ev(() => { const s = globalThis.bbExtra; for (let i = 0; i < 6; i++) s.gachaSpin(); });
// 選項 > 遊戲
await ev(() => document.getElementById('lobby-options')?.click()); await page.waitForTimeout(800);
await ev(() => document.querySelector('[data-opt-tab="game"]')?.click()); await page.waitForTimeout(800);
out('optRow', await ev(() => document.getElementById('bb-opt-sell')?.innerText));
await ev(() => [...document.querySelectorAll('[data-bbsell]')].find(b => b.dataset.bbsell === '2')?.click()); await page.waitForTimeout(300);
out('optSaved', await ev(() => ({ls: localStorage.getItem('ro-survivors:battle-auto-sell'), active: document.querySelector('#bb-opt-sell .active')?.innerText})));
await shot('options');
await ev(() => document.getElementById('opt-close')?.click()); await page.waitForTimeout(500);
// 背包搜尋
await ev(() => document.getElementById('lobby-char')?.click()); await page.waitForTimeout(1200);
await ev(() => document.querySelector('#charpanel [data-tab="inv"]')?.click()); await page.waitForTimeout(1500);
const bagState = () => ev(() => ({search: !!document.getElementById('bb-bag-q'), skillHidden: getComputedStyle(document.getElementById('cp-inv-skills')).display, cells: document.querySelectorAll('#cp-inventory .item-cell').length}));
out('bag0', await bagState());
const firstName = await ev(() => { const st = globalThis.bbG.Pt(); const it = st.inventory.find(i => !i.owner); return it ? globalThis.bbG.ea(it) : ''; });
await page.fill('#bb-bag-q', firstName.slice(0, 2)); await page.waitForTimeout(900);
out('bagSearch', {q: firstName.slice(0, 2), ...(await bagState())});
await page.fill('#bb-bag-q', 'zzzz不存在'); await page.waitForTimeout(900);
out('bagNone', await bagState());
await shot('bag-search');
await page.fill('#bb-bag-q', ''); await page.waitForTimeout(900);
await ev(() => document.getElementById('cp-back')?.click()); await page.waitForTimeout(800);
// 礦石商人搜尋
await ev(() => (globalThis.bbG.plaza().npcs || []).find(x => x.id === 'vendor')?.onTalk?.()); await page.waitForTimeout(1500);
await ev(() => [...document.querySelectorAll('#shop .tab-btn')].find(b => /賣|Vender|sell/i.test(b.innerText) || b.dataset.shop === 'sell')?.click()); await page.waitForTimeout(1000);
const shopState = () => ev(() => ({search: !!document.getElementById('bb-shop-q'), skillHidden: document.getElementById('shop-skills') ? getComputedStyle(document.getElementById('shop-skills')).display : 'none', cells: document.querySelectorAll('#shop-items .item-cell').length}));
out('shop0', await shopState());
if (await ev(() => !!document.getElementById('bb-shop-q'))) { await page.fill('#bb-shop-q', 'zzzz不存在'); await page.waitForTimeout(900); out('shopNone', await shopState()); }
await shot('shop');
await ev(() => document.querySelector('#shop .ro-btn[id$="close"], #shop-close')?.click()); await page.keyboard.press('Escape'); await page.waitForTimeout(500);
// 出戰，塞一件傳說與一張 MVP 卡、一張普通卡
await ev(() => { const g = globalThis.bbG; const id = Object.keys(g.pt).find(k => !g.pt[k].story && !g.pt[k].arena && !g.pt[k].season); g.openDiff(g.cur(), id); });
await page.waitForTimeout(1500);
await ev(() => [...document.querySelectorAll('#npc-dialog button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
await page.waitForTimeout(12000);
out('battleSell', await ev(() => ({btn: !!document.querySelector('#battle-controls [data-key="autoSell"], #battle-controls .battle-sell'), autoSell: globalThis.bbG.run()?.autoSell, labels: [...document.querySelectorAll('#battle-controls button')].map(b => b.innerText.trim()).filter(Boolean)})));
out('inject', await ev(() => { const g = globalThis.bbG, W = g.run(); const gear = Object.keys(g.Ae).map(Number).find(id => g.Ae[id].slot && !g.Ae[id].starter); W.runLoot.push({id: gear, quality: 4, affixes: [], ilvl: 10, tier: 1}); const ids = Object.keys(g.Zt).map(Number); const mvp = ids.find(id => /mvp/.test(globalThis.bbMark(0, id))), boss = ids.find(id => /"bb-mark boss"/.test(globalThis.bbMark(0, id))), norm = ids.find(id => !globalThis.bbMark(0, id)); W.runCards.push(...[mvp, boss, norm].filter(Boolean)); return {gear, mvp, boss, norm}; }));
await page.waitForTimeout(2000);
out('feed', await ev(() => document.getElementById('bb-feed')?.innerText));
await shot('run-feed');
out('logs', logs.slice(0, 20));
await browser.close().catch(() => {});
process.exit(0);
