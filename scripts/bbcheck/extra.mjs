// 熊寶：實測職業樹、背包 GS／500 格、倉庫、拍賣、標示、難度輸入框、速度輸入框、拿掉存檔按鈕
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1366, height: 820}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack||e).slice(0, 900)));
page.on('console', m => { if (m.type() === 'error') logs.push(m.text().slice(0, 200)); });
let n = 0; const shot = async name => writeFileSync('shot-' + String(++n).padStart(2, '0') + '-' + name + '.jpg', await page.screenshot({type: 'jpeg', quality: 60}));
const ev = (f, a) => page.evaluate(f, a).catch(e => 'ERR ' + e.message);
const vis = sel => ev(s => [...document.querySelectorAll(s)].filter(e => e.offsetParent || e.getClientRects().length).map(e => (e.innerText || e.id).trim().slice(0, 40)), sel);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
// 測試用：當作已登入（不建立真的帳號）
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(e => out('warn', 'play ' + e.message));
await page.waitForTimeout(3000);
await page.click('#btn-create').catch(e => out('warn', 'create ' + e.message)); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbtest').catch(e => out('warn', 'name ' + e.message));
await page.click('#cc-ok').catch(e => out('warn', 'ok ' + e.message)); await page.waitForTimeout(2500);
await shot('charselect');
out('vendorBtn', await ev(() => { const b = document.getElementById('btn-vendor'); return b ? getComputedStyle(b).display : 'none-el'; }));
out('saveButtons', await vis('#save-copy-code,#save-paste-code,#save-export,#save-import,#save-history'));
out('jobBtn', await vis('#bb-jobtree-btn'));
await page.click('#bb-jobtree-btn').catch(e => out('warn', 'jobtree ' + e.message));
await page.waitForTimeout(1200);
await shot('jobtree');
out('jobtree', await ev(() => { const t = document.querySelector('.bb-jtab'); if (!t) return 'none'; return {rows: t.querySelectorAll('tr').length, heads: [...t.querySelectorAll('th')].map(x => x.innerText), nodes: t.querySelectorAll('.bb-jn').length, skillIcons: t.querySelectorAll('.bb-jn .sk img').length, brokenIcons: [...t.querySelectorAll('img')].filter(i => !i.src || i.src.endsWith('/') ).length, info: (document.querySelector('.bb-jinfo') || {}).innerText?.slice(0, 120)}; }));
await page.click('.bb-jn.r2').catch(() => {}); await page.waitForTimeout(800); await shot('jobtree-pick');
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click());
// 進廣場
await page.click('#btn-play').catch(e => out('warn', 'start ' + e.message));
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.cur()))) break; }
await page.waitForTimeout(5000);
out('lobbyButtons', await vis('#lobby-actions button'));
// 放 520 件裝備到背包，看 500 格上限與自動放倉庫
out('seed', await ev(() => { const g = globalThis.bbG; const s = g.Pt(); const ids = Object.values(g.Ae).filter(d => !d.starter).map(d => d.id); for (let i = 0; i < 520; i++) { const id = ids[i % ids.length]; s.inventory.push({...g.Lh(id, g.ig(id, i % 5)), quality: i % 5, tier: 1 + i % 5, affixes: g.Sh(i % 5, 1 + i % 5, id, 'swordsman') || []}); } s.kafra = 50000000; g.Yo(s); try { g.YI(g.cur()); } catch {} return s.inventory.length; }));
await page.waitForTimeout(7000);
out('afterOverflow', await ev(() => ({bag: globalThis.bbG.Pt().inventory.filter(i => !i.owner).length, wh: Object.values(globalThis.bbExtra.data.wh.pages).reduce((a, p) => a + p.length, 0)})));
out('marks', await ev(() => { const m = globalThis.bbExtra.marks(); return {gear: Object.keys(m.gear).length, card: Object.keys(m.card).length, mvpGear: Object.values(m.gear).filter(x => x === 3).length}; }));
// 背包
await page.keyboard.press('c').catch(() => {}); await page.waitForTimeout(500); await ev(() => document.getElementById('lobby-char')?.click());
await page.waitForTimeout(2000);
await ev(() => { const t = [...document.querySelectorAll('#charpanel [data-tab], #charpanel .tab, #charpanel button')].find(b => /背包|Inventario|Bag/.test(b.innerText)); t && t.click(); });
await page.waitForTimeout(1500);
await shot('bag');
out('bag', await ev(() => ({cells: document.querySelectorAll('#charpanel .item-cell').length, gs: document.querySelectorAll('#charpanel .item-cell .bb-gs').length, marks: document.querySelectorAll('#charpanel .item-cell .bb-mark').length, count: (document.getElementById('bb-bagcount') || {}).innerText})));
await page.keyboard.press('Escape'); await page.waitForTimeout(800);
await ev(() => { document.querySelectorAll('.overlay.menu:not(.hidden)').forEach(o => { const c = o.querySelector('.close, [data-close], .ro-close'); c && c.click(); }); });
// 倉庫
await ev(() => globalThis.bbExtra.warehouse()); await page.waitForTimeout(1500); await shot('warehouse');
out('warehouse', await ev(() => ({pages: document.querySelectorAll('#bb-dlg [data-page] option').length, rows: document.querySelectorAll('#bb-dlg .bb-it').length, gs: document.querySelectorAll('#bb-dlg .bb-it .bb-gsb').length, firstOpt: document.querySelector('#bb-dlg [data-page] option')?.innerText})));
await ev(() => document.querySelector('#bb-dlg [data-out]')?.click()); await page.waitForTimeout(800);
out('whOut', await ev(() => ({bag: globalThis.bbG.Pt().inventory.filter(i => !i.owner).length, wh: Object.values(globalThis.bbExtra.data.wh.pages).reduce((a, p) => a + p.length, 0)})));
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click());
// 拍賣
await ev(() => globalThis.bbExtra.auction()); await page.waitForTimeout(2500); await shot('auction');
out('auction', await ev(() => ({chips: [...document.querySelectorAll('#bb-dlg [data-f]')].map(b => b.innerText.trim()), selects: [...document.querySelectorAll('#bb-dlg [data-sel]')].map(s => s.options[0].text), usable: !!document.querySelector('#bb-dlg [data-usable]'), rows: document.querySelectorAll('#bb-dlg .bb-it').length, note: document.querySelector('#bb-dlg .bb-note')?.innerText, tags: document.querySelectorAll('#bb-dlg .bb-tag').length})));
out('aucSorts', await ev(() => [...document.querySelectorAll('#bb-dlg [data-sel="sort"] option')].map(o => o.text)));
out('aucKinds', await ev(() => [...document.querySelectorAll('#bb-dlg [data-sel="affk"] option')].map(o => o.text)));
for (const v of ['gs', 'up', 'end']) { await ev(v => { const s = document.querySelector('#bb-dlg [data-sel="sort"]'); s.value = v; s.dispatchEvent(new Event('change')); }, v); await page.waitForTimeout(700);
  out('sort_' + v, await ev(() => [...document.querySelectorAll('#bb-dlg .bb-it')].slice(0, 5).map(x => x.querySelector('.bb-gsb')?.innerText + ' ' + (x.querySelector('small')?.innerText.match(/剩.*/)?.[0] || '')))); }
await ev(() => { const s = document.querySelector('#bb-dlg [data-sel="affk"]'); s.value = '力量'; s.dispatchEvent(new Event('change')); }); await page.waitForTimeout(700);
out('kindStr', await ev(() => ({note: document.querySelector('#bb-dlg .bb-note')?.innerText, first: [...document.querySelectorAll('#bb-dlg .bb-it small')].slice(0, 3).map(x => x.innerText)})));
await shot('auction-kind');
await ev(() => { const s = document.querySelector('#bb-dlg [data-sel="affk"]'); s.value = 'all'; s.dispatchEvent(new Event('change')); const t = document.querySelector('#bb-dlg [data-sel="sort"]'); t.value = 'asc'; t.dispatchEvent(new Event('change')); }); await page.waitForTimeout(700);
out('aucGs', await ev(() => ({rows: document.querySelectorAll('#bb-dlg .bb-it').length, gs: document.querySelectorAll('#bb-dlg .bb-it .bb-gsb').length, sample: [...document.querySelectorAll('#bb-dlg .bb-it .bb-gsb')].slice(0, 4).map(x => x.innerText)})));
await ev(() => document.querySelector('#bb-dlg [data-f="cat"][data-v="card"]')?.click()); await page.waitForTimeout(800);
out('aucCards', await ev(() => ({rows: document.querySelectorAll('#bb-dlg .bb-it').length, gs: document.querySelectorAll('#bb-dlg .bb-it .bb-gsb').length, fx: document.querySelectorAll('#bb-dlg .bb-it .fx').length, empty: [...document.querySelectorAll('#bb-dlg .bb-it .fx')].filter(x => !x.innerText.trim()).length, sample: [...document.querySelectorAll('#bb-dlg .bb-it .nm')].slice(0, 3).map(x => x.innerText.replace(/\n/g, ' | '))})));
await shot('auction-cards');
await ev(() => document.querySelector('#bb-dlg [data-f="cat"][data-v="all"]')?.click()); await page.waitForTimeout(800);
const k0 = await ev(() => globalThis.bbG.Pt().kafra);
await ev(() => document.querySelector('#bb-dlg [data-buy]:not([disabled])')?.click()); await page.waitForTimeout(800);
out('buy', {before: k0, after: await ev(() => globalThis.bbG.Pt().kafra)});
await ev(() => document.querySelector('#bb-dlg [data-f="qual"][data-v="4"]')?.click()); await page.waitForTimeout(800);
out('aucLegend', await ev(() => document.querySelector('#bb-dlg .bb-note')?.innerText));
await page.fill('#bb-dlg [data-search]', '劍').catch(() => {}); await page.waitForTimeout(800);
out('aucSearch', await ev(() => document.querySelector('#bb-dlg .bb-note')?.innerText));
await page.hover('#bb-dlg .bb-it .nm').catch(() => {}); await page.waitForTimeout(500); await shot('auction-tip');
out('tip', await ev(() => { const t = document.getElementById('bb-tip'); return t ? t.style.display + ' ' + t.innerText.slice(0, 60) : 'none'; }));
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click());
out('npcs', await ev(() => { const g = globalThis.bbG; const p = g.plaza && g.plaza(); return p ? p.npcs.filter(n => n.id.startsWith('bb_')).map(n => n.name) : 'no plaza'; }));
await ev(() => { const p = globalThis.bbG.plaza(); p.npcs.find(n => n.id === 'bb_jobmaster')?.onTalk(); }); await page.waitForTimeout(800);
out('jobmasterDlg', await ev(() => document.querySelector('#bb-dlg')?.innerText.slice(0, 200)));
await shot('jobmaster');
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click());
await ev(() => { const p = globalThis.bbG.plaza(); p.npcs.find(n => n.id === 'bb_auction')?.onTalk(); }); await page.waitForTimeout(800);
out('auctionNpcDlg', await ev(() => document.querySelector('#bb-dlg .bb-head')?.innerText));
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click());
await shot('plaza-npcs');
// 難度視窗
out('diffOpen', await ev(() => { const g = globalThis.bbG; const id = Object.keys(g.pt).find(k => !g.pt[k].story && !g.pt[k].arena && !g.pt[k].season); g.openDiff(g.cur(), id); return id; }));
await page.waitForTimeout(1500);
out('diff', await ev(() => ({ranges: [...document.querySelectorAll('#npc-text .diff-row input[type=range]')].map(r => r.max), nums: document.querySelectorAll('#npc-text .diff-row .bb-num').length, pace: !!document.querySelector('#npc-text [data-pace]'), speedBtns: document.querySelectorAll('#npc-text [data-speed]').length})));
await page.fill('#npc-text .diff-row .bb-num', '10000').catch(e => out('warn', 'num ' + e.message)); await page.press('#npc-text .diff-row .bb-num', 'Enter').catch(() => {});
await page.fill('#npc-text [data-pace]', '15').catch(e => out('warn', 'pace ' + e.message)); await page.press('#npc-text [data-pace]', 'Tab').catch(() => {});
await page.waitForTimeout(600); await shot('difficulty');
out('diffAfter', await ev(() => ({first: document.querySelector('#npc-text .diff-row input[type=range]')?.value, out: document.querySelector('#npc-text .diff-row b')?.innerText, pace: document.querySelector('#npc-text [data-pace]')?.value})));
out('logs', logs.slice(0, 20));
await browser.close();
