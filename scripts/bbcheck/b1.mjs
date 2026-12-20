// 熊寶：實測背景執行、職業大師位置、倉庫 NPC 與背包「倉庫」按鈕
import {chromium} from 'playwright';
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1366, height: 820}});
const logs = []; page.on('pageerror', e => logs.push('pageerror ' + String(e.stack || e).slice(0, 500)));
const shot = async name => { const b = await page.screenshot({type: 'jpeg', quality: 60}); console.log('@@img ' + name + ' 0 ' + b.toString('base64')); };
const ev = (f, a) => Promise.race([page.evaluate(f, a).catch(e => 'ERR ' + e.message), new Promise(r => setTimeout(() => r('TIMEOUT'), 20000))]);
setTimeout(() => { console.log('@@hardtimeout'); process.exit(0); }, 900000);
await page.goto('http://127.0.0.1:8080/', {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await ev(() => { document.documentElement.classList.add('ro-authenticated'); document.querySelectorAll('[data-sp-pane]').forEach(p => p.classList.toggle('hidden', p.dataset.spPane !== 'guest')); });
await page.waitForTimeout(500);
await page.click('#sp-play').catch(e => out('warn', 'play ' + e.message)); await page.waitForTimeout(3000);
await page.click('#btn-create').catch(e => out('warn', 'create ' + e.message)); await page.waitForTimeout(1500);
await page.fill('#cc-name', 'bbb1').catch(() => {});
await page.click('#cc-ok').catch(e => out('warn', 'ok ' + e.message)); await page.waitForTimeout(2500);
await page.click('#btn-play').catch(e => out('warn', 'start ' + e.message));
for (let i = 0; i < 30; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(globalThis.bbG && globalThis.bbG.plaza()))) break; }
await page.waitForTimeout(4000);
out('selfName', await ev(() => { const l = document.querySelector('.lobby-name.self'); return l ? {text: l.textContent, guest: l.classList.contains('guest'), after: getComputedStyle(l, '::after').content} : 'none'; }));
out('npcs', await ev(() => (globalThis.bbG.plaza().npcs || []).filter(n => /librarian|bb_jobmaster|bb_wh|bb_auction/.test(n.id)).map(n => ({id: n.id, x: Math.round(n.x ?? n.sprite?.x ?? n.c?.x ?? 0), y: Math.round(n.y ?? n.sprite?.y ?? n.c?.y ?? 0), keys: Object.keys(n).slice(0, 12)}))));
// 走到圖書館員附近拍照
await ev(() => { const p = globalThis.bbG.plaza(), l = (p.npcs || []).find(n => n.id === 'librarian'); const pl = p.player; if (l && pl) { const x = l.x ?? l.sprite?.x, y = l.y ?? l.sprite?.y; if (x != null) { pl.x = x + 60; pl.y = y + 90; } } });
await page.waitForTimeout(2500); await shot('plaza-librarian');
await ev(() => { const g = globalThis.bbG, st = g.Pt(); for (let i = 0; i < 3; i++) { const it = JSON.parse(JSON.stringify(st.inventory[0])); it.uid = 'bbtest' + i; delete it.owner; st.inventory.push(it); } g.Yo(st); });
// 背包分頁的倉庫按鈕
await ev(() => document.getElementById('lobby-char')?.click()); await page.waitForTimeout(1200);
await ev(() => document.querySelector('#charpanel [data-tab="inv"]')?.click()); await page.waitForTimeout(1500);
out('bagbar', await ev(() => document.getElementById('bb-bagcount')?.innerText));
await shot('bag-tab');
await ev(() => document.querySelector('#bb-bagcount button')?.click()); await page.waitForTimeout(1500);
out('whOpen', await ev(() => ({dlg: document.querySelector('#bb-dlg .bb-head span')?.innerText, bagRows: document.querySelectorAll('#bb-dlg [data-in]').length})));
const n0 = await ev(() => globalThis.bbG.Pt().inventory.length);
await ev(() => document.querySelector('#bb-dlg [data-in]')?.click()); await page.waitForTimeout(800);
out('putIn', {before: n0, after: await ev(() => globalThis.bbG.Pt().inventory.length), whRows: await ev(() => document.querySelectorAll('#bb-dlg [data-out]').length)});
await shot('warehouse');
await ev(() => document.querySelector('#bb-dlg [data-out]')?.click()); await page.waitForTimeout(800);
out('takeOut', await ev(() => globalThis.bbG.Pt().inventory.length));
await ev(() => document.querySelector('#bb-dlg [data-x]')?.click()); await page.waitForTimeout(2000);
out('reopen', await ev(() => ({panel: (() => { const p = document.getElementById('charpanel'); return !!p && getComputedStyle(p).display !== 'none' && !p.classList.contains('hidden'); })(), inv: !document.getElementById('cp-tab-inv')?.classList.contains('hidden')})));
await ev(() => document.getElementById('cp-back')?.click()); await page.waitForTimeout(800);
// 倉庫 NPC 對話
out('npcTalk', await ev(() => { const n = (globalThis.bbG.plaza().npcs || []).find(x => x.id === 'bb_wh'); if (!n) return 'no npc'; return Object.keys(n).join(','); return document.querySelector('#bb-dlg .bb-head span')?.innerText || 'no dlg'; }));
await ev(() => globalThis.bbExtra.warehouse()); await page.waitForTimeout(1500); out('npcDlg', await ev(() => document.querySelector('#bb-dlg .bb-head span')?.innerText)); await ev(() => document.querySelector('#bb-dlg [data-x]')?.click()); await page.waitForTimeout(500);
// 出戰後模擬切到背景
await ev(() => { const g = globalThis.bbG; const id = Object.keys(g.pt).find(k => !g.pt[k].story && !g.pt[k].arena && !g.pt[k].season); g.openDiff(g.cur(), id); });
await page.waitForTimeout(1500);
await ev(() => [...document.querySelectorAll('#npc-dialog button')].find(b => /前往野外|出發|Ir al campo/.test(b.innerText))?.click());
await page.waitForTimeout(12000);
const st = () => ev(() => { const W = globalThis.bbG.run(); return W ? {time: Math.round(W.time * 10) / 10, state: W.state, paused: document.getElementById('pause')?.offsetParent ? 1 : 0, hidden: document.hidden, bg: globalThis.bbBg?.count()} : 'no run'; });
out('before', await st());
// 瀏覽器在背景會停掉畫面更新：把分頁設成隱藏、停掉畫面更新，看遊戲還走不走
await ev(() => { Object.defineProperty(document, 'hidden', {configurable: true, get: () => true}); Object.defineProperty(document, 'visibilityState', {configurable: true, get: () => 'hidden'}); document.dispatchEvent(new Event('visibilitychange')); globalThis.bbG.app().ticker.stop(); });
await page.waitForTimeout(1000); out('hidden1', await st());
await page.waitForTimeout(20000); out('hidden21', await st());
await ev(() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); globalThis.bbG.app().ticker.start(); });
await page.waitForTimeout(3000); out('back', await st());
await shot('run-back');
out('logs', logs.slice(0, 20));
await browser.close();
