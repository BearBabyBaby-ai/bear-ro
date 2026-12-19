// 熊寶倖存者：在真的瀏覽器（軟體 3D）實測熊寶新功能，截圖印在紀錄裡
import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const URL = process.env.SITE || 'http://127.0.0.1:8080/';
const W = +(process.env.VW || 1280), H = +(process.env.VH || 720);
const out = (k, v) => console.log('@@' + k + ' ' + (typeof v === 'string' ? v : JSON.stringify(v)));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const page = await browser.newPage({viewport: {width: W, height: H}});
const logs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ' ' + m.text().slice(0, 300)); });
page.on('pageerror', e => logs.push('pageerror ' + String(e).slice(0, 400)));
let n = 0;
async function shot(name) { const b = await page.screenshot({type: 'jpeg', quality: 50}); writeFileSync('shot-' + String(++n).padStart(2, '0') + '-' + name + '.jpg', b); }
const ev = (f, a) => page.evaluate(f, a).catch(e => 'ERR ' + e.message);
await page.goto(URL, {waitUntil: 'load'}); await page.waitForTimeout(4000);
await page.goto(URL, {waitUntil: 'load'});
await page.waitForFunction(() => { const b = document.querySelector('#sp-play'); return b && !b.disabled; }, null, {timeout: 120000}).catch(() => out('warn', 'play not ready'));
await page.click('#sp-play').catch(e => out('warn', 'play ' + e.message));
await page.waitForTimeout(3000);
const createBtn = page.getByRole('button', {name: /建立角色|Create character|Crear/});
if (await createBtn.isEnabled().catch(() => false)) {
  await createBtn.click(); await page.waitForTimeout(1500);
  await page.getByRole('button', {name: /隨機|Random|Aleatorio/}).click().catch(() => {});
  await page.waitForTimeout(500);
  await page.getByRole('button', {name: /^(建立|Create|Crear)$/}).click().catch(e => out('warn', 'create ' + e.message));
  await page.waitForTimeout(2000);
}
await page.getByRole('button', {name: /^(開始遊戲|Play|Jugar)$/}).last().click().catch(e => out('warn', 'start ' + e.message));
for (let i = 0; i < 30; i++) { await page.waitForTimeout(4000); if (await ev(() => !!window.__bbPlaza)) break; }
await page.waitForTimeout(6000);
await shot('plaza');
await ev(() => { try { window.__bbPlaza.moveTo(1520, 2700); } catch (e) {} });
await page.waitForTimeout(9000);
await shot('plaza-npcs');
out('npcs', await ev(() => (window.__bbPlaza.npcs || []).map(n => n.id + ':' + n.name + '@' + Math.round(n.x) + ',' + Math.round(n.y))));
out('hooks', await ev(() => ({acc: !!window.bbAcc, mk: !!window.bbMk, items: window.bbItems ? Object.keys(window.bbItems).length : 0, cards: window.bbCardDefs ? Object.keys(window.bbCardDefs).length : 0, stall: !!document.getElementById('lobby-shop')})));
out('samples', await ev(() => { const I = window.bbItems || {}, ids = Object.keys(I).slice(0, 3); const D = window.bbCardDefs || {}; return {items: ids.map(i => i + ' ' + JSON.stringify(I[i]).slice(0, 300)), card: JSON.stringify(D[4001] || D[Object.keys(D)[0]]).slice(0, 400)}; }));
// 測試資料：給卡普拉點數與卡片
out('seed', await ev(() => { const a = window.bbAcc.get(); a.kafra = 5000000; window.bbAcc.set(a); const c = window.roCharById(typeof window.roCurChar()==='string'?window.roCurChar():window.roCurChar().id); window.bbAcc.fresh(c); c.cards = c.cards || {}; c.cards[4001] = 13; window.bbAcc.save(c); return window.bbAcc.get().kafra + ' cards ' + JSON.stringify(window.bbAcc.get().cards); }));
// 拍賣：讓 AI 補 24 小時的貨
await ev(() => { const g = JSON.parse(localStorage.getItem('bearbao-game.v1') || '{}'); g.auc = g.auc || {list: [], buy: [], sold: [], seq: 1}; g.auc.aiAt = Date.now() - 24 * 3600e3; localStorage.setItem('bearbao-game.v1', JSON.stringify(g)); });
await ev(() => window.bbGame.auction('browse')); await page.waitForTimeout(800); await shot('auction-browse');
out('auction', await ev(() => document.querySelector('#bb-dlg .bb-bd').textContent.slice(0, 900)));
await ev(() => { const b = document.querySelector('#bb-dlg [data-buyid]:not([disabled])'); b && b.click(); }); await page.waitForTimeout(600); await shot('auction-bought');
await ev(() => window.bbGame.auction('sell')); await page.waitForTimeout(500); await shot('auction-sell');
await ev(() => { const b = document.querySelector('#bb-dlg [data-sell^="c:"]'); b && b.click(); }); await page.waitForTimeout(500);
await ev(() => window.bbGame.auction('mine')); await page.waitForTimeout(500); await shot('auction-mine');
await ev(() => window.bbGame.auction('buy')); await page.waitForTimeout(500); await shot('auction-buy');
// 幸運商人
await ev(() => window.bbGame.lucky('rps')); await page.waitForTimeout(500); await shot('rps');
await ev(() => document.querySelector('#bb-dlg [data-go]').click()); await page.waitForTimeout(400);
await ev(() => document.querySelector('#bb-dlg [data-h="1"]').click()); await page.waitForTimeout(400); await shot('rps-play');
out('rps', await ev(() => document.querySelector('#bb-dlg .bb-bd').textContent.slice(0, 500)));
await ev(() => window.bbGame.lucky('lotto')); await page.waitForTimeout(500);
await ev(() => document.querySelector('#bb-dlg [data-b100]').click()); await page.waitForTimeout(500);
await ev(() => document.querySelector('#bb-dlg [data-rand]').click()); await page.waitForTimeout(300);
await ev(() => document.querySelector('#bb-dlg [data-one]').click()); await page.waitForTimeout(500); await shot('lotto');
out('lottoSettle', await ev(() => { const g = JSON.parse(localStorage.getItem('bearbao-game.v1')); const t = Object.keys(g.lt.days)[0]; const d = g.lt.days[t]; const gl = JSON.parse(JSON.stringify(g)); gl.lt.days[t]; return {stored: JSON.stringify(d).length, batches: (d.batches||[]).length, mine: (d.mine||[]).length}; }));
out('lotto', await ev(() => document.querySelector('#bb-dlg .bb-bd').textContent.slice(0, 900)));
// 樂透：模擬昨天買了 1,000 張，看開獎結算
out('lottoDraw', await ev(() => { const g = JSON.parse(localStorage.getItem('bearbao-game.v1')); const y = new Date(Date.now() + 8 * 3600e3 - 864e5).toISOString().slice(0, 10); g.lt.start = y; delete g.lt.settledTo; g.lt.days[y] = {mine: [], batches: [{seed: 'test', n: 1000}]}; localStorage.setItem('bearbao-game.v1', JSON.stringify(g)); window.bbGame.lucky('lotto'); const rows = [...document.querySelectorAll('#bb-dlg table')].pop().innerText; return rows.slice(0, 400); }));
await page.waitForTimeout(400); await shot('lotto-draw');
// 素質無上限：Lv 99 角色把 STR 設 150 看角色面板
await ev(() => { const c = window.roCharById(window.roCurChar()); window.bbAcc.fresh(c); c.level = 99; c.stats.str = 150; window.bbAcc.save(c); document.querySelector('#bb-dlg [data-x]') && document.querySelector('#bb-dlg [data-x]').click(); document.getElementById('lobby-char') && document.getElementById('lobby-char').click(); });
await page.waitForTimeout(1500); await shot('charpanel');
out('charStats', await ev(() => { const el = document.querySelector('#charpanel'); return el ? el.innerText.slice(0, 500) : 'no panel'; }));
await ev(() => { const b = document.querySelector('#charpanel .close, #charpanel [data-close], #charpanel button.x'); b && b.click(); document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape'})); });
await page.waitForTimeout(500);
// 卡片合成師
await ev(() => window.bbGame.fuse('', false)); await page.waitForTimeout(500); await shot('fuse');
await ev(() => document.querySelector('#bb-dlg [data-fa]:not([disabled])') && document.querySelector('#bb-dlg [data-fa]:not([disabled])').click()); await page.waitForTimeout(500); await shot('fuse-done');
out('fuse', await ev(() => document.querySelector('#bb-dlg .bb-bd').innerText.slice(0, 600)));
out('fusedDef', await ev(() => JSON.stringify(window.bbCardDefs[4001 + 9000000] || null).slice(0, 400)));
// 轉生師
await ev(() => { const c = window.roCharById(typeof window.roCurChar()==='string'?window.roCurChar():window.roCurChar().id); window.bbAcc.fresh(c); c.level = 80; window.bbAcc.save(c); });
await ev(() => window.bbGame.rebirth()); await page.waitForTimeout(500); await shot('rebirth');
await ev(() => { const b = [...document.querySelectorAll('#bb-dlg .bb-ft button')].find(x => x.textContent === '轉生'); b && b.click(); }); await page.waitForTimeout(800); await shot('rebirth-done');
out('rebirth', await ev(() => { const c = window.roCharById(typeof window.roCurChar()==='string'?window.roCurChar():window.roCurChar().id); return {lv: c.level, stats: c.stats, bonus: window.bbStatBonus()}; }));
await ev(() => { const x = document.querySelector('#bb-dlg [data-x]'); x && x.click(); });
// 周目：開關卡難度視窗
out('stageOpen', await ev(() => { try { window.roStartStage(window.roCharById(typeof window.roCurChar()==='string'?window.roCurChar():window.roCurChar().id), 'prontera'); return 'ok'; } catch (e) { return String(e); } }));
await page.waitForTimeout(2500); await shot('difficulty');
out('lapUi', await ev(() => { const s = document.querySelector('.bb-lap select'); return s ? {opts: s.options.length, first: s.options[0].text, last: s.options[s.options.length - 1].text, stage: window.bbDiffStage} : 'none ' + window.bbDiffStage; }));
await ev(() => { const s = document.querySelector('.bb-lap select'); if (s) { s.value = '3'; s.dispatchEvent(new Event('change')); } });
await page.waitForTimeout(300); await shot('difficulty-lap3');
out('startBtn', await ev(() => { const b = document.querySelector('#npc-options .ro-btn.primary'); if (b) { const t = b.textContent; b.click(); return t; } return 'none'; }));
for (let i = 0; i < 15; i++) { await page.waitForTimeout(3000); if (await ev(() => !!(window.roGame && window.roGame() && window.roGame().state))) break; }
await page.waitForTimeout(5000); await shot('run');
out('perkdbg', await ev(() => ({fn: typeof window.bbPerks, test: JSON.stringify(window.bbPerks({banish: 0, reroll: 0, focus: 0}, 'prontera')), cur: (typeof window.roCurChar()), curId: (window.roCurChar() && (window.roCurChar().id || window.roCurChar())), reb: JSON.stringify(JSON.parse(localStorage.getItem('bearbao-game.v1')).reb), g: localStorage.getItem('bearbao-game.v1').slice(0, 200)})));
out('statCap', await ev(() => { const c = window.roCharById(window.bbRunChar); return 'ok'; }));
out('run', await ev(() => { const w = window.roGame && window.roGame(); return w ? {perksMax: w.perksMax, stage: w.stageId, lap: w.bbLap, mobHp: w.mobHp, mobDmg: w.mobDmg, maxSkills: w.maxSkills, perks: w.perksLeft} : null; }));
out('lapWin', await ev(() => { const w = window.roGame(); window.bbLapWin(w); return {charId: window.bbRunChar, laps: JSON.stringify(JSON.parse(localStorage.getItem('bearbao-game.v1')).laps)}; }));
out('logs', logs.slice(0, 60));
await browser.close();
