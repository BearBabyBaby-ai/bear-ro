// 熊寶倖存者：熊寶自己加的遊戲功能（全部在本機計算，不連任何外部 AI 或 API）
// 周目 1–100、轉生師、卡片合成師、幸運商人（猜拳／樂透）、拍賣商人與 AI 冒險者買賣
(function () {
  'use strict';
  if (window.__bbGame) return; window.__bbGame = true;
  var KEY = 'bearbao-game.v1';
  var _gCache=null,_gDirty=false,_gTimer=0;
  function G(){ if(_gCache) return _gCache; try{_gCache=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){_gCache={};} return _gCache; }
  function S(g){ _gCache=g; _gDirty=true; clearTimeout(_gTimer); _gTimer=setTimeout(function(){ if(!_gDirty)return; _gDirty=false; try{localStorage.setItem(KEY,JSON.stringify(_gCache));}catch(e){} },800); }
  window.addEventListener('beforeunload',function(){ if(_gDirty&&_gCache) try{localStorage.setItem(KEY,JSON.stringify(_gCache));}catch(e){} });
  function upd(fn) { var g = G(); var r = fn(g); S(g); return r; }
  function curId() { var id = null; try { var c = window.roCurChar && window.roCurChar(); id = typeof c === 'string' ? c : c && c.id; } catch (e) {} if (!id) id = window.bbRunChar || null; return id || null; }
  function cur() { var id = curId(); if (!id) return null; try { return (window.roCharById && window.roCharById(id)) || null; } catch (e) { return null; } }
  function flush() { try { window.roFlushSave && window.roFlushSave(); } catch (e) {} }
  function fmt(n) { return Math.round(n || 0).toLocaleString('en-US'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  // 台灣時間
  function tw(d) { var x = new Date((d || Date.now()) + 8 * 3600e3); return {y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), h: x.getUTCHours(), mi: x.getUTCMinutes(), s: x.getUTCSeconds()}; }
  function twDate(t) { var x = tw(t); return x.y + '-' + String(x.m).padStart(2, '0') + '-' + String(x.d).padStart(2, '0'); }
  function twAt(date, h, mi) { var p = date.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2], h, mi) - 8 * 3600e3; }
  function addDays(date, n) { return twDate(twAt(date, 12, 0) + n * 864e5); }
  // 固定亂數（同一天、同一個人算出來都一樣）
  function hash(s) { var h = 2166136261 >>> 0; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function rng(seed) { var a = hash(seed); return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  function cnum(n) { if (n === 100) return '一百'; if (n < 10) return CN[n]; var t = Math.floor(n / 10), o = n % 10; return (t === 1 ? '' : CN[t]) + '十' + CN[o]; }

  // ---------- 帳號資料（卡普拉點數、背包、卡片） ----------
  function acc() { return window.bbAcc ? window.bbAcc.get() : null; }
  function kafra() { var a = acc(); return a ? a.kafra || 0 : 0; }
  function addKafra(n) { var a = acc(); if (!a) return false; if ((a.kafra || 0) + n < 0) return false; a.kafra = (a.kafra || 0) + n; window.bbAcc.set(a); flush(); return true; }
  function liveChar() { var c = cur(); if (!c) return null; try { window.bbAcc.fresh(c); } catch (e) {} c.cards = c.cards || {}; c.inventory = c.inventory || []; return c; }
  function saveChar(c) { try { window.bbAcc.save(c); } catch (e) { console.warn('熊寶存檔', e); } flush(); }
  function itemDef(id) { return (window.bbItems && window.bbItems[id]) || null; }
  var nameCache = {};
  function itemName(id, card) {
    var k = (card ? 'c' : 'i') + id; if (nameCache[k]) return nameCache[k];
    var n = null;
    try { var r = window.roGMItemSearch ? window.roGMItemSearch(String(id)) : []; for (var i = 0; i < r.length; i++) if (String(r[i][0]) === String(id) && (!!card === (r[i][2] === 'card'))) { n = r[i][1]; break; } if (!n && r[0] && String(r[0][0]) === String(id)) n = r[0][1]; } catch (e) {}
    if (!n) { var d = itemDef(id); n = d && (d.name || d.nameZh); }
    if (!n && card && window.bbTip) { var m = /<b>([^<]+)<\/b>/.exec(window.bbTip.card(+id) || ''); if (m) n = m[1].replace(/&amp;/g, '&'); }
    if (!n) return '#' + id;
    n = String(n).replace(/（卡片）$/, '');
    return (nameCache[k] = n);
  }

  // ---------- 對話框（淺色） ----------
  var CSS = '.bb-jh{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0 6px;text-align:center;font-weight:600}.bb-jh span{padding:4px;border-radius:8px}.r1{background:#ffe2c2}.r2{background:#dcf2d2}.r3{background:#e9e0fb}.r4{background:#ffdbe6}.bb-jtab{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:6px 4px;margin-top:6px}.bb-jtab th{padding:6px;border-radius:8px;font-weight:600;color:#4a3320}.bb-jtab td{vertical-align:middle;padding:0}.bb-jtab tr.gtop td{border-top:2px solid #f1d2ad;padding-top:6px}.bb-jb{display:flex;align-items:flex-start;gap:8px}.bb-jk{display:flex;flex-direction:column;gap:6px;flex:3}.bb-jb>.bb-jn{flex:1}.bb-jt>.bb-jb{padding:6px;border:1px solid #f1d2ad;border-radius:12px;background:#fffaf2}.bb-jn{display:flex;align-items:center;gap:6px;width:100%;min-height:40px;padding:4px 8px;border:1px solid #e8c49b;border-radius:10px;color:#4a3320;font:inherit;font-size:13px;cursor:pointer;text-align:left}.bb-jn img{width:26px;height:26px;object-fit:contain}.bb-jn i{width:26px;height:26px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:700;color:#c25e10;flex:none}.bb-jn.mine{border:2px solid #e0761d;box-shadow:0 0 0 2px #ffd3a6}.bb-jn.sel{outline:2px dashed #c25e10}.bb-jinfo{padding:8px 12px;border-radius:12px;border:1px solid #f1d2ad;font-size:13px;line-height:1.5}.bb-jinfo b{font-size:15px}#charselect #cp-jobtree{min-height:44px;width:100%}#charselect .select-window .btn-row.ro-action-row{grid-template-columns:1fr 1fr 1fr 1fr!important}' +
    '.bb-tip{cursor:help;display:inline-flex;align-items:center;gap:6px}.bb-tip:hover{text-decoration:underline dotted #d9a46b}.bb-ico{width:28px;height:28px;object-fit:contain;flex:none;image-rendering:pixelated}.bb-ico.card{width:24px;height:32px}.bb-tip:hover{color:#c25e10}.bb-tipbox{position:fixed!important;z-index:2147483600!important;pointer-events:none;max-width:360px}.bb-tipfuse{margin-top:6px;color:#e07a1f}' +
    '.bb-search{display:flex;align-items:center;gap:8px;margin:4px 0 6px}.bb-search input{flex:1;min-width:0;padding:5px 10px;border:1px solid #e0b98a;border-radius:10px;background:#fffaf2;color:#5a3a1a;font:inherit;font-size:13px}.bb-search small{color:#8a5a2a;white-space:nowrap}' +
    '#speed-btn{display:none!important}.bb-spd{display:inline-flex!important;align-items:center;gap:5px;pointer-events:auto;cursor:default}.bb-spd input{width:90px;accent-color:#f08a2c;cursor:pointer}.bb-spd b{min-width:30px;text-align:center}' +
    '#timer-box .hud-chips{flex-wrap:nowrap;pointer-events:auto}#timer-box .hud-chips>*{white-space:nowrap}#ro-drop-opts:empty{display:none!important}' +
    '.diff-row:has(.bb-num){grid-template-columns:1fr 110px 44px 72px}.diff-row input.bb-num{grid-column:4!important;grid-row:1!important;width:72px;padding:3px 5px;border:1px solid #e0b98a;border-radius:8px;background:#fffaf2;color:#5a3a1a;font:inherit;font-size:13px;text-align:center}' +
    '#bb-dlg{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(80,50,20,.25);font-family:inherit}' +
    '#bb-dlg .bb-box{background:#fffaf3;color:#4a3320;border:2px solid #f3b878;border-radius:14px;box-shadow:0 10px 30px rgba(120,70,20,.25);width:min(760px,96vw);max-height:92vh;display:flex;flex-direction:column;overflow:hidden}' +
    '#bb-dlg .bb-hd{background:linear-gradient(#ffb066,#ff9440);color:#fff;font-weight:700;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;font-size:17px}' +
    '#bb-dlg .bb-hd button{background:#fff;color:#e07020;border:0;border-radius:8px;padding:4px 10px;font-size:14px;cursor:pointer}' +
    '#bb-dlg .bb-bd{padding:12px 14px;overflow:auto;font-size:14px;line-height:1.6}' +
    '#bb-dlg .bb-ft{padding:10px 14px;display:flex;gap:8px;justify-content:flex-end;border-top:1px solid #f6dcc0;flex-wrap:wrap}' +
    '#bb-dlg button.bb-b{background:#fff;border:1.5px solid #f3b878;color:#c25f10;border-radius:9px;padding:6px 14px;font-size:14px;cursor:pointer;white-space:nowrap}' +
    '#bb-dlg button.bb-b.p{background:#ff9a4a;border-color:#ff8a30;color:#fff}' +
    '#bb-dlg button.bb-b:disabled{opacity:.45;cursor:default}' +
    '#bb-dlg .bb-card{background:#fff;border:1px solid #f6dcc0;border-radius:10px;padding:10px 12px;margin-bottom:10px}' +
    '#bb-dlg .bb-tabs{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap}' +
    '#bb-dlg .bb-tabs button{background:#fff;border:1.5px solid #f3b878;color:#c25f10;border-radius:9px;padding:6px 14px;cursor:pointer}' +
    '#bb-dlg .bb-tabs button.on{background:#ffe2c4}' +
    '#bb-dlg table{width:100%;border-collapse:collapse}#bb-dlg td,#bb-dlg th{padding:6px 6px;text-align:center;vertical-align:middle;border-bottom:1px solid #f6e4d0;white-space:nowrap}' +
    '#bb-dlg th{color:#9a6a40;font-weight:600}#bb-dlg .num{font-variant-numeric:tabular-nums}' +
    '#bb-dlg .big{font-size:20px;font-weight:700;color:#d86a10}#bb-dlg .mut{color:#9a7a5a;font-size:13px}' +
    '#bb-dlg .ball{display:inline-flex;width:38px;height:30px;margin:3px;border-radius:15px;border:1.5px solid #f3c99a;background:#fff;align-items:center;justify-content:center;cursor:pointer;user-select:none}' +
    '#bb-dlg .ball.on{background:#ff9a4a;color:#fff;border-color:#ff8a30}#bb-dlg .ball.win{background:#2e9d5b;color:#fff;border-color:#2e9d5b}' +
    '#bb-dlg input,#bb-dlg select{border:1.5px solid #f3c99a;border-radius:8px;padding:5px 8px;font-size:14px;background:#fff;color:#4a3320;max-width:100%}' +
    '#bb-dlg .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0}' +
    '#bb-dlg .ai{display:inline-block;background:#ff9a4a;color:#fff;border-radius:6px;padding:0 6px;font-size:12px;margin-left:4px}' +
    '#bb-dlg .ok{color:#2e9d5b}#bb-dlg .bad{color:#d0421b}' +
    '#bb-dlg .ilist{max-height:46vh;overflow:auto}' +
    '.bb-lap{margin:8px 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.bb-lap select{border:1.5px solid #f3c99a;border-radius:8px;padding:4px 8px;font-size:14px;background:#fff;color:#4a3320}.bb-lap small{color:#9a7a5a}' +
    '.item-cell{position:relative}.item-cell .bb-gs{position:absolute;left:1px;bottom:1px;font-size:9px;line-height:12px;padding:0 3px;border-radius:4px;background:rgba(255,255,255,.88);color:#c25f10;font-weight:700;pointer-events:none;white-space:nowrap}' +
    '.bb-whbar{display:flex;gap:8px;align-items:center;justify-content:flex-end;margin:4px 0}.bb-whbar button{background:#fff;border:1.5px solid #f3b878;color:#c25f10;border-radius:9px;padding:3px 12px;cursor:pointer;font-size:13px}.bb-whbar span{font-size:12px;color:#7a5a3a}' +
    '#lobby-shop,.vend-side,#vend-side,#ro-vend-side,.field-shop-side{display:none!important}' +
    '.bb-chips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.bb-chips button{background:#eef3fa;border:1px solid #c6d4e8;color:#345;border-radius:999px;padding:5px 14px;cursor:pointer;font:inherit}.bb-chips button.on{background:#4a76b8;border-color:#4a76b8;color:#fff}.bb-qdot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:-1px}.bb-mkt-search{width:100%;box-sizing:border-box;padding:8px 12px!important;border-radius:10px!important}'+'.bb-mkt{table-layout:fixed}.bb-mkt th,.bb-mkt td{overflow:hidden;text-overflow:ellipsis}.bb-mkt td:first-child,.bb-mkt th:first-child{text-align:left}.bb-mkt .bb-tip{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+'@media (max-width:600px){#bb-dlg .bb-box{width:100vw;max-height:100vh;border-radius:0}#bb-dlg td,#bb-dlg th{padding:5px 3px;font-size:13px;white-space:normal}#bb-dlg td .bb-b{display:block;margin:3px auto;padding:5px 8px}}';
  function css() { if (document.getElementById('bb-game-css')) return; var s = document.createElement('style'); s.id = 'bb-game-css'; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }
  var dlgOnClose = null;
  function dlg(title, html, buttons, onClose) {
    css(); close();
    var w = document.createElement('div'); w.id = 'bb-dlg';
    w.innerHTML = '<div class="bb-box"><div class="bb-hd"><span>◆ ' + esc(title) + '</span><button type="button" data-x>關閉</button></div><div class="bb-bd"></div><div class="bb-ft"></div></div>';
    w.querySelector('.bb-bd').innerHTML = html;
    var ft = w.querySelector('.bb-ft');
    (buttons || [{label: '關閉'}]).forEach(function (b) { var e = document.createElement('button'); e.type = 'button'; e.className = 'bb-b' + (b.primary ? ' p' : ''); e.textContent = b.label; if (b.disabled) e.disabled = true; e.onclick = function () { if (b.run) { if (b.run() !== false) close(); } else close(); }; ft.appendChild(e); });
    if (!ft.children.length) ft.remove();
    w.querySelector('[data-x]').onclick = close;
    w.addEventListener('keydown', function (e) { e.stopPropagation(); }, true);
    w.addEventListener('keyup', function (e) { e.stopPropagation(); }, true);
    w.addEventListener('mousedown', function (e) { if (e.target === w) close(); });
    document.body.appendChild(w); dlgOnClose = onClose || null;
    return w;
  }
  function close() { var w = document.getElementById('bb-dlg'); if (w) { w.remove(); var f = dlgOnClose; dlgOnClose = null; if (f) try { f(); } catch (e) {} } }
  function body() { var w = document.getElementById('bb-dlg'); return w && w.querySelector('.bb-bd'); }
  function toast(t) { try { var p = window.__bbPlaza; if (p && p.chat && p.chat.system) { p.chat.system(t); return; } } catch (e) {} }

  // ================= 周目 =================
  var LAP_MAX = 100;
  window.bbLapHp = function (n) { n = Math.max(1, Math.min(LAP_MAX, n | 0)); return 1 + 0.3 * (n - 1); };
  window.bbLapDmg = function (n) { n = Math.max(1, Math.min(LAP_MAX, n | 0)); return 1 + 0.15 * (n - 1); };
  window.bbLapPick = function (stage) {
    if (!stage || stage === 'training' || stage === 'tower' || stage === 'endless') return 1;
    if (window.bbDiffStage !== stage) return 1;
    var n = (G().lapSel || {})[stage] || 1; return Math.max(1, Math.min(LAP_MAX, n | 0));
  };
  function cleared(stage) { var c = cur(); var L = (G().laps || {})[c ? c.id : '-'] || {}; return L[stage] || []; }
  window.bbLapWin = function (world) {
    try {
      var stage = world && world.stageId, n = world && world.bbLap || 1, c = cur();
      if (!stage || !c || stage === 'training') return;
      upd(function (g) { g.laps = g.laps || {}; var L = g.laps[c.id] = g.laps[c.id] || {}; var a = L[stage] = L[stage] || []; if (a.indexOf(n) < 0) a.push(n); });
    } catch (e) {}
  };
  function lapUi() {
    var box = document.querySelector('#npc-text .diff');
    if (!box || box.querySelector('.bb-lap')) return;
    var stage = window.bbDiffStage; if (!stage) return;
    var sel = (G().lapSel || {})[stage] || 1, done = cleared(stage);
    var row = document.createElement('div'); row.className = 'bb-lap';
    var opts = ''; for (var i = 1; i <= LAP_MAX; i++) opts += '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + cnum(i) + '周目' + (done.indexOf(i) >= 0 ? '　已通關' : '') + '</option>';
    row.innerHTML = '<b>周目</b><select>' + opts + '</select><small></small>';
    var s = row.querySelector('select'), info = row.querySelector('small');
    function show() { var n = +s.value; info.textContent = '怪物 HP ×' + bbLapHp(n).toFixed(2) + '　傷害 ×' + bbLapDmg(n).toFixed(2); }
    s.onchange = function () { upd(function (g) { g.lapSel = g.lapSel || {}; g.lapSel[stage] = +s.value; }); show(); };
    s.addEventListener('keydown', function (e) { e.stopPropagation(); }, true);
    show(); box.insertBefore(row, box.firstChild);
  }

  // ================= 轉生師 =================
  var REB_PTS = 75, REB_MIN_LV = 70;
  function rebOf(c) { return c ? ((G().reb || {})[c.id] || 0) : 0; }
  window.bbStatBonus = function () { return REB_PTS * rebOf(cur()); };
  function perkAdd(k) { var a = {banish: 0, reroll: 0, focus: 0}; for (var i = 1; i <= k; i++) a[['banish', 'reroll', 'focus'][(i - 1) % 3]]++; return a; }
  window.bbPerks = function (p, stage) {
    try { if (!p || stage === 'tower' || stage === 'endless' || stage === 'training') return p; var a = perkAdd(rebOf(cur())); p.banish = (p.banish || 0) + a.banish; p.reroll = (p.reroll || 0) + a.reroll; p.focus = (p.focus || 0) + a.focus; } catch (e) {}
    return p;
  };
  function rebirthNpc() {
    var c = liveChar(); if (!c) return;
    var k = rebOf(c), nx = perkAdd(k + 1), now = perkAdd(k);
    var html = '<p>轉生之後，<b>Base Lv 會回到 1</b>、六圍重新分配，但會<b>多 75 點素質點</b>，每一局開始時也會多幾次<b>放逐、重抽、專注</b>（轉越多次越多；無限之塔不加）。職業、轉職、Job Lv、天賦、裝備、背包都會保留。</p>' +
      '<p>' + esc(c.name) + '：Base Lv <b>' + c.level + '</b>，已轉生 <b>' + k + '</b> 次（無上限，額外素質點 ' + fmt(k * REB_PTS) + '）。</p>' +
      '<p>轉生後總共會有 <b>' + fmt((k + 1) * REB_PTS) + '</b> 點額外素質點，每局 放逐 +' + nx.banish + '、重抽 +' + nx.reroll + '、專注 +' + nx.focus + '。</p>' +
      (c.level < REB_MIN_LV ? '<p class="bad">Base Lv ' + REB_MIN_LV + ' 以上才能轉生。</p>' : '');
    dlg('轉生師', html, [{label: '關閉'}, {label: '轉生', primary: true, disabled: c.level < REB_MIN_LV, run: function () {
      var cc = liveChar(); if (!cc || cc.level < REB_MIN_LV) return false;
      upd(function (g) { g.reb = g.reb || {}; g.reb[cc.id] = (g.reb[cc.id] || 0) + 1; });
      cc.level = 1; cc.exp = 0; cc.stats = {str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1};
      saveChar(cc);
      setTimeout(function () { dlg('轉生師', '<p>轉生完成！' + esc(cc.name) + ' 回到 Base Lv 1，已轉生 ' + rebOf(cc) + ' 次，素質點請到角色面板重新分配。</p>'); }, 50);
    }}]);
  }

  // ================= 卡片合成師 =================
  // 同一張卡、同一個等級湊數量合成高一級：原卡 → ·改 → ·改² … 沒有上限
  var FUSE_BASE = 9000000;           // 合成卡的卡號：原卡號 + 等級 × 9,000,000（不會撞到遊戲原本的卡號）
  var NEED = {normal: 6, mini: 5, mvp: 3};
  function cardKind(d) { var m = d && d.monster ? (window.roMobTbl || {})[d.monster] : null; if (m && m.boss === 'mvp') return 'mvp'; if (m && m.boss) return 'mini'; return 'normal'; }
  function fuseLv(id) { id = +id; return id >= FUSE_BASE ? Math.floor(id / FUSE_BASE) : 0; }
  function fuseBase(id) { id = +id; return id >= FUSE_BASE ? id % FUSE_BASE : id; }
  function fuseId(base, lv) { return lv ? base + lv * FUSE_BASE : base; }
  function supMark(lv) { if (!lv) return ''; var s = ['', '', '²', '³', '⁴', '⁵']; return lv <= 5 ? '·改' + (lv === 1 ? '' : s[lv]) : '·改⁵+' + (lv - 5); }
  function fuseMult(lv) { return 1 + 0.5 * lv; }
  function fuseFee(lv, kind) { var base = [50000, 100000, 200000, 400000, 600000][lv] ; if (lv >= 5) base = 800000 + 200000 * (lv - 5); var k = {normal: 0.1, mini: 0.2, mvp: 1}[kind]; return Math.round(base * k); }
  function scaleBonus(b, m) {
    if (Array.isArray(b)) return b.map(function (x) { return scaleBonus(x, m); });
    if (typeof b === 'number') return Number.isInteger(b) ? Math.round(b * m) : +(b * m).toFixed(4);
    if (b && typeof b === 'object') { var o = {}; for (var k in b) { var v = b[k]; o[k] = (typeof v === 'number' && !/^(id|tier|type|kind|slot|stack|max|cap|n)$/i.test(k)) ? scaleBonus(v, m) : (typeof v === 'object' ? scaleBonus(v, m) : v); } return o; }
    return b;
  }
  function ensureFused(id) {
    id = +id; var lv = fuseLv(id); if (!lv) return true;
    var D = window.bbCardDefs, de = window.bbCardDe; if (!D || !de) return false;
    if (D[id]) return true;
    var base = D[fuseBase(id)]; if (!base) return false;
    de(id, base.monster, base.compound, base.tier, scaleBonus(base.bonuses, fuseMult(lv)));
    try { var lib = window.roLib && window.roLib.lib, M = lib && lib.manifest && lib.manifest.items; var bi = M && M[fuseBase(id)]; if (M && bi && !M[id]) M[id] = Object.assign({}, bi, {name: (bi.name || '') + supMark(lv)}); } catch (e) {}
    nameCache['c' + id] = itemName(fuseBase(id), true) + supMark(lv);
    return true;
  }
  function ensureAllFused() {
    try {
      var a = acc(); if (a && a.cards) Object.keys(a.cards).forEach(ensureFused);
      (a && a.inventory || []).forEach(function (it) { (it.cards || []).forEach(function (c) { if (c) ensureFused(c); }); });
      var A = G().auc; if (A) (A.list || []).forEach(function (l) { if (l.card) ensureFused(l.card); });
    } catch (e) {}
  }
  function cardName(id) { id = +id; var lv = fuseLv(id); return itemName(fuseBase(id), true) + supMark(lv); }
  function fuseNpc(q, onlyEnough) {
    ensureAllFused();
    var c = liveChar(); if (!c) return;
    var cards = c.cards || {}, D = window.bbCardDefs || {}, rows = [];
    Object.keys(cards).forEach(function (id) {
      var n = cards[id] | 0; if (n <= 0) return; var b = fuseBase(id), lv = fuseLv(id), d = D[b]; if (!d) return;
      var kind = cardKind(d), need = NEED[kind], nm = cardName(id);
      if (q && nm.indexOf(q) < 0 && String(b).indexOf(q) < 0 && String(d.monster || '').indexOf(q) < 0) return;
      if (onlyEnough && n < need) return;
      rows.push({id: +id, n: n, lv: lv, need: need, kind: kind, nm: nm, fee: fuseFee(lv, kind), to: cardName(fuseId(b, lv + 1))});
    });
    rows.sort(function (x, y) { return (y.n >= y.need) - (x.n >= x.need) || x.nm.localeCompare(y.nm, 'zh-Hant') || x.lv - y.lv; });
    var html = '<div class="bb-card">卡普拉點數 <span class="big">' + fmt(kafra()) + '</span>　<span class="mut">累計合成 ' + fmt(G().fused || 0) + ' 張</span></div>' +
      '<div class="bb-card mut">把卡冊裡同一張卡、同一個等級的卡合成高一級的 ·改 卡（原卡 → ·改 → ·改² … → ·改⁵ → ·改⁵+1 …，<b>沒有上限</b>）。一般卡 6 張、小王卡 5 張、MVP 卡 3 張合成 1 張；效果每一級 +50%（·改 ×1.5、·改² ×2 …）。手續費（卡普拉點數，每合成 1 張）：原卡→·改 50,000、→·改² 100,000、→·改³ 200,000、→·改⁴ 400,000、→·改⁵ 600,000，之後每級 +200,000（一般卡 ×0.1、小王卡 ×0.2、MVP 卡 ×1）。一次只升一級。鑲在裝備上的卡不在卡冊裡，不會被用掉。</div>' +
      '<div class="row"><label><input type="checkbox" data-enough' + (onlyEnough ? ' checked' : '') + '> 只顯示張數夠的</label><input data-q placeholder="搜尋卡名、怪物、卡號" value="' + esc(q || '') + '" style="flex:1;min-width:160px"><span class="mut">' + rows.length + ' 種</span></div>' +
      '<div class="ilist"><table><tr><th>卡片</th><th>擁有／需要</th><th>合成後</th><th>每張手續費</th><th></th></tr>' +
      rows.map(function (r) { var ok = r.n >= r.need && kafra() >= r.fee; return '<tr><td>' + tipName({card: r.id}, r.nm) + '</td><td class="num">' + r.n + ' / ' + r.need + '</td><td>' + tipName({card: fuseId(fuseBase(r.id), r.lv + 1)}, r.to) + '　效果 ×' + fuseMult(r.lv + 1) + '</td><td class="num">' + fmt(r.fee) + '</td><td><button class="bb-b p" data-f="' + r.id + '"' + (ok ? '' : ' disabled') + '>合成 1 張</button> <button class="bb-b" data-fa="' + r.id + '"' + (ok ? '' : ' disabled') + '>全部合成</button></td></tr>'; }).join('') +
      (rows.length ? '' : '<tr><td colspan="5" class="mut">卡冊裡沒有可以合成的卡。</td></tr>') + '</table></div>';
    var w = dlg('卡片合成師', html, []);
    var qi = w.querySelector('[data-q]'), en = w.querySelector('[data-enough]');
    qi.onchange = function () { fuseNpc(qi.value.trim(), en.checked); };
    en.onchange = function () { fuseNpc(qi.value.trim(), en.checked); };
    w.querySelectorAll('[data-f],[data-fa]').forEach(function (b) { b.onclick = function () { doFuse(+(b.dataset.f || b.dataset.fa), !!b.dataset.fa); fuseNpc(qi.value.trim(), en.checked); }; });
  }
  function doFuse(id, all) {
    var c = liveChar(); if (!c) return;
    var D = window.bbCardDefs || {}, d = D[fuseBase(id)]; if (!d) return;
    var lv = fuseLv(id), kind = cardKind(d), need = NEED[kind], fee = fuseFee(lv, kind), made = 0;
    var to = fuseId(fuseBase(id), lv + 1); ensureFused(to);
    while ((c.cards[id] | 0) >= need) {
      if (!addKafra(-fee)) break;
      c.cards[id] -= need; if (!c.cards[id]) delete c.cards[id];
      c.cards[to] = (c.cards[to] | 0) + 1; made++;
      if (!all) break;
    }
    if (made) { saveChar(c); upd(function (g) { g.fused = (g.fused || 0) + made; }); }
  }

  // ================= 幸運商人：猜拳 =================
  var RPS_MIN = 10000, RPS_MAX = 100000, RPS_WINS = 10;
  var HAND = ['剪刀', '石頭', '布'];
  function rpsState() { var g = G(); var r = g.rps || {}; return r; }
  function luckyNpc(tab) { tab === 'lotto' ? lottoTab() : rpsTab(); }
  function luckyHead(on) { return '<div class="bb-tabs"><button data-t="rps"' + (on === 'rps' ? ' class="on"' : '') + '>猜拳</button><button data-t="lotto"' + (on === 'lotto' ? ' class="on"' : '') + '>樂透</button></div>'; }
  function bindLuckyTabs(w) { w.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { luckyNpc(b.dataset.t); }; }); }
  function rpsTab() {
    var r = rpsState(), today = twDate(), played = r.date === today && !r.live, live = r.live;
    var html = luckyHead('rps') + '<div class="mut">每天 1 局（台灣時間 0 點重算）。先下注，你出拳之後商人才出：贏了彩金翻倍，可以繼續或收手，最多 10 勝；平手重猜；輸了彩金歸零。</div>';
    if (live) {
      html += '<div class="bb-card"><div>下注 <b>' + fmt(live.bet) + '</b>　連勝 <b>' + live.wins + '</b>　目前彩金 <span class="big">' + fmt(live.pot) + '</span></div>' +
        (live.last ? '<div class="row">你出 <b>' + live.last[0] + '</b>，商人出 <b>' + live.last[1] + '</b>：<b class="' + (live.last[2] === '贏' ? 'ok' : live.last[2] === '輸' ? 'bad' : '') + '">' + live.last[2] + '</b></div>' : '') +
        '<div class="row">' + HAND.map(function (h, i) { return '<button class="bb-b p" data-h="' + i + '">' + h + '</button>'; }).join('') + (live.wins > 0 ? '<button class="bb-b" data-stop>收手（拿 ' + fmt(live.pot) + '）</button>' : '') + '</div></div>';
    } else {
      html += '<div class="bb-card"><div class="row">下注 <input type="number" data-bet min="' + RPS_MIN + '" max="' + RPS_MAX + '" step="1000" value="' + RPS_MIN + '" style="width:130px"> <span class="mut">10,000 ~ 100,000 點</span> <button class="bb-b" data-min>最低</button><button class="bb-b" data-max>最高</button><button class="bb-b p" data-go' + (played ? ' disabled' : '') + '>開始</button></div>' +
        '<div class="mut">連贏 10 次 = 下注 × 1,024。' + (played ? '今天已經玩過了，明天 0 點再來。' : '') + '　卡普拉點數 ' + fmt(kafra()) + '</div></div>';
    }
    var log = (r.log || []).slice(-20).reverse();
    html += '<div class="mut">紀錄</div><table><tr><th>日期</th><th>下注</th><th>連勝</th><th>拿到</th></tr>' + (log.length ? log.map(function (x) { return '<tr><td>' + x.date + '</td><td class="num">' + fmt(x.bet) + '</td><td class="num">' + x.wins + '</td><td class="num">' + fmt(x.got) + '</td></tr>'; }).join('') : '<tr><td colspan="4" class="mut">還沒有紀錄</td></tr>') + '</table>';
    var w = dlg('幸運商人', html, []); bindLuckyTabs(w);
    var bet = w.querySelector('[data-bet]');
    if (bet) {
      w.querySelector('[data-min]').onclick = function () { bet.value = RPS_MIN; };
      w.querySelector('[data-max]').onclick = function () { bet.value = RPS_MAX; };
      w.querySelector('[data-go]').onclick = function () {
        var b = Math.round(+bet.value); if (!(b >= RPS_MIN && b <= RPS_MAX)) { alertIn('下注要在 10,000 ~ 100,000 點之間'); return; }
        var rr = rpsState(); if (rr.date === twDate()) return;
        if (!addKafra(-b)) { alertIn('卡普拉點數不夠'); return; }
        upd(function (g) { g.rps = g.rps || {}; g.rps.date = twDate(); g.rps.live = {bet: b, pot: b, wins: 0}; });
        rpsTab();
      };
    }
    w.querySelectorAll('[data-h]').forEach(function (b) { b.onclick = function () { rpsPlay(+b.dataset.h); }; });
    var st = w.querySelector('[data-stop]'); if (st) st.onclick = function () { rpsEnd(true); };
  }
  function alertIn(t) { var b = body(); if (!b) return; var p = b.querySelector('.bb-alert'); if (!p) { p = document.createElement('div'); p.className = 'bb-alert bad'; b.insertBefore(p, b.firstChild); } p.textContent = t; }
  function rpsPlay(h) {
    var r = rpsState(), live = r.live; if (!live) return;
    var m = Math.floor(Math.random() * 3), res = h === m ? '平手' : ((h + 2) % 3 === m ? '贏' : '輸');
    if (res === '贏') { live.pot *= 2; live.wins++; } else if (res === '輸') { live.pot = 0; }
    live.last = [HAND[h], HAND[m], res];
    upd(function (g) { g.rps.live = live; });
    if (res === '輸') rpsEnd(false); else if (live.wins >= RPS_WINS) rpsEnd(true); else rpsTab();
  }
  function rpsEnd(collect) {
    var r = rpsState(), live = r.live; if (!live) return;
    var got = collect ? live.pot : 0; if (got) addKafra(got);
    upd(function (g) { g.rps.live = null; g.rps.log = (g.rps.log || []).concat([{date: g.rps.date, bet: live.bet, wins: live.wins, got: got}]).slice(-60); });
    rpsTab(); var b = body(); if (b && live.last) { var p = document.createElement('div'); p.className = 'bb-card'; p.innerHTML = '你出 <b>' + live.last[0] + '</b>，商人出 <b>' + live.last[1] + '</b>：' + (got ? '<b class="ok">拿到 ' + fmt(got) + ' 點</b>' : '<b class="bad">彩金歸零</b>'); b.insertBefore(p, b.children[2] || null); }
  }

  // ================= 幸運商人：樂透 =================
  var LT_PRICE = 1000, LT_MAX = 10000, LT_BATCH = 100, LT_BASE = 10000000, LT_N = 52, LT_PICK = 6;
  var LT_SHARE = [1 / 3, 1 / 7, 5 / 21, 2 / 7]; // 頭獎(6)、貳獎(5)、參獎(4)、肆獎(3)
  var LT_NAMES = ['頭獎（中 6 個）', '貳獎（中 5 個）', '參獎（中 4 個）', '肆獎（中 3 個）'];
  var AI_POOL = ['阿晴','凜冬','Kuro','小海豹','老K','夜櫻','蒼月','小熊軟糖','澎湖灣','風痕','星野','阿哲','Mika','雷恩','雪莉','大叔','小葵','黑貓','白狼','櫻桃','阿凱','Luna','鐵牛','小魚','月讀','阿翔','Nana','狂戰士','法師塔','弓箭手小林','祭司安安','盜賊阿飛','商人阿金','騎士團長','魔女莉莉'];
  function aiCount(){ var n=parseInt(localStorage.getItem('bbAiCount')||'35',10); return isFinite(n)?Math.max(0,Math.min(200,n)):35; }
  function aiNames() { var a = [], seen = {}; try { (window.__roNpc && window.__roNpc.npcs || []).forEach(function (n) { if (n && n.name && !seen[n.name]) { seen[n.name]=1; a.push(n.name); } }); } catch (e) {} AI_POOL.forEach(function(n){ if(!seen[n]){seen[n]=1;a.push(n);} }); var want=aiCount(); for(var i=a.length;i<want;i++) a.push('冒險者'+(i+1)); return a.slice(0,want); }
  function pick6(r) { var s = []; while (s.length < LT_PICK) { var x = 1 + Math.floor(r() * LT_N); if (s.indexOf(x) < 0) s.push(x); } return s.sort(function (a, b) { return a - b; }); }
  function aiTickets(date) { var names = aiNames(), out = []; names.forEach(function (n) { var r = rng('lt-ai:' + date + ':' + n), k = 20 + Math.floor(r() * 81); for (var i = 0; i < k; i++) out.push({who: n, nums: pick6(r)}); }); return out; }
  function winNums(date) { return pick6(rng('lt-draw:' + date + ':bearbao')); }
  function ltDay(g, date) { g.lt = g.lt || {}; g.lt.days = g.lt.days || {}; return g.lt.days[date] = g.lt.days[date] || {mine: []}; }
  function myCount(day) { var n = (day.mine || []).length; (day.batches || []).forEach(function (b) { n += b.n; }); return n; }
  function myTickets(date, day) { var out = (day.mine || []).slice(); (day.batches || []).forEach(function (b) { var r = rng('lt-me:' + date + ':' + b.seed); for (var i = 0; i < b.n; i++) out.push(pick6(r)); }); return out; }
  function matchN(a, b) { var n = 0; a.forEach(function (x) { if (b.indexOf(x) >= 0) n++; }); return n; }
  // 把開過獎的日子依序結算（AI 也會參與）；沒人中的獎金累積到下一天
  function ltSettle() {
    return upd(function (g) {
      g.lt = g.lt || {}; g.lt.days = g.lt.days || {};
      var now = Date.now(), today = twDate(), start = g.lt.start || today;
      if (!g.lt.start) g.lt.start = start;
      var d = g.lt.settledTo ? addDays(g.lt.settledTo, 1) : start, guard = 0, gained = 0;
      while (guard++ < 400) {
        if (twAt(d, 21, 0) > now) break;
        var day = g.lt.days[d] || {mine: []}, carry = g.lt.carry || [0, 0, 0, 0], ai = aiTickets(d), w = winNums(d);
        var mine = myTickets(d, day), sold = (ai.length + mine.length) * LT_PRICE;
        var pool = Math.floor(sold * 0.9) + LT_BASE, wins = [0, 0, 0, 0], myWin = [0, 0, 0, 0];
        ai.forEach(function (t) { var m = matchN(t.nums, w); if (m >= 3) wins[6 - m]++; });
        mine.forEach(function (t) { var m = matchN(t, w); if (m >= 3) { wins[6 - m]++; myWin[6 - m]++; } });
        var prize = [0, 0, 0, 0], next = [0, 0, 0, 0];
        for (var k = 0; k < 4; k++) { var amt = Math.floor(pool * LT_SHARE[k]) + (carry[k] || 0); if (wins[k]) prize[k] = Math.floor(amt / wins[k]); else next[k] = amt; }
        var got = 0; for (k = 0; k < 4; k++) got += myWin[k] * prize[k];
        if (mine.length || got) { day.count = mine.length; day.win = w; day.pool = pool; day.prize = prize; day.wins = wins; day.myWin = myWin; day.got = got; g.lt.days[d] = day; }
        g.lt.carry = next; g.lt.settledTo = d; gained += got;
        d = addDays(d, 1);
      }
      // 只留最近 40 天
      Object.keys(g.lt.days).sort().slice(0, -40).forEach(function (k) { delete g.lt.days[k]; });
      return gained;
    });
  }
  var ltSel = [];
  function lottoTab() {
    var gained = ltSettle(); if (gained) addKafra(gained);
    var g = G(), today = twDate(), now = Date.now(), cut = twAt(today, 20, 30), draw = twAt(today, 21, 0);
    var day = (g.lt && g.lt.days && g.lt.days[today]) || {mine: []}, selling = now < cut, bought = myCount(day), left = LT_MAX - bought;
    var ai = aiTickets(today), sold = (ai.length + bought) * LT_PRICE, pool = Math.floor(sold * 0.9) + LT_BASE, carry = (g.lt && g.lt.carry) || [0, 0, 0, 0];
    var sec = Math.max(0, Math.floor((cut - now) / 1000)), cd = Math.floor(sec / 3600) + ':' + String(Math.floor(sec / 60) % 60).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
    var state = selling ? '販售中' : (now < draw ? '已截止，21:00 開獎' : '已開獎');
    var html = luckyHead('lotto') + (gained ? '<div class="bb-card ok">樂透中獎，已入帳 ' + fmt(gained) + ' 卡普拉點數</div>' : '') +
      '<div class="bb-card">今日樂透 <b>' + today + '</b>　' + state + '<br>截止 20:30　開獎 21:00' + (selling ? '　截止倒數 <b>' + cd + '</b>' : '') + '<br>票價 <b>1,000</b> 卡普拉點　每人每天上限 <b>10,000</b> 張　今天已買 <b>' + fmt(bought) + '</b> 張、還能買 <b>' + fmt(left) + '</b> 張　<span class="mut">卡普拉點數 ' + fmt(kafra()) + '</span></div>' +
      '<div class="bb-card">彩池 <span class="big">' + fmt(pool) + '</span><div class="mut">彩池 = 當日銷售額的 90% + 每日起始獎金 10,000,000（AI 冒險者也會買：今天 ' + fmt(ai.length) + ' 張）</div>' +
      '<table><tr><th>獎別</th><th>預估總額</th></tr>' + LT_NAMES.map(function (n, k) { return '<tr><td>' + n + '</td><td class="num">' + fmt(Math.floor(pool * LT_SHARE[k]) + (carry[k] || 0)) + '</td></tr>'; }).join('') + '</table>' +
      '<div class="mut">累積：' + LT_NAMES.map(function (n, k) { return n.slice(0, 2) + ' ' + fmt(carry[k] || 0); }).join('，') + '</div></div>';
    if (selling) {
      var balls = ''; for (var i = 1; i <= LT_N; i++) balls += '<span class="ball' + (ltSel.indexOf(i) >= 0 ? ' on' : '') + '" data-n="' + i + '">' + String(i).padStart(2, '0') + '</span>';
      html += '<div class="bb-card">選號 已選 <b>' + ltSel.length + ' / 6</b><div>' + balls + '</div><div class="row"><button class="bb-b" data-rand>隨機選號</button><button class="bb-b" data-clr>清除</button><button class="bb-b p" data-one' + (ltSel.length === 6 && left >= 1 ? '' : ' disabled') + '>購買這組（1 張）</button></div>' +
        '<div class="row"><button class="bb-b p" data-b100' + (left >= LT_BATCH ? '' : ' disabled') + '>批次隨機購買 100 張（100,000 點）</button><span class="mut">號碼不列出，開獎時直接顯示中獎結果</span></div></div>';
    }
    var days = g.lt && g.lt.days ? Object.keys(g.lt.days).sort().reverse() : [];
    html += '<div class="mut">我的彩券</div><table><tr><th>日期</th><th>張數</th><th>開獎號碼</th><th>中獎</th><th>拿到</th></tr>' +
      (days.length ? days.map(function (d) { var x = g.lt.days[d]; return '<tr><td>' + d + '</td><td class="num">' + fmt(x.count != null ? x.count : myCount(x)) + '</td><td>' + (x.win ? x.win.map(function (n) { return String(n).padStart(2, '0'); }).join(' ') : '尚未開獎') + '</td><td>' + (x.myWin ? x.myWin.map(function (n, k) { return n ? LT_NAMES[k].slice(0, 2) + '×' + n : ''; }).filter(Boolean).join('、') || '沒中' : '') + '</td><td class="num">' + (x.got != null ? fmt(x.got) : '') + '</td></tr>'; }).join('') : '<tr><td colspan="5" class="mut">還沒有買過</td></tr>') + '</table>';
    var w = dlg('幸運商人', html, []); bindLuckyTabs(w);
    w.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { var n = +b.dataset.n, i = ltSel.indexOf(n); if (i >= 0) ltSel.splice(i, 1); else if (ltSel.length < 6) ltSel.push(n); lottoTab(); }; });
    var q = function (s) { return w.querySelector(s); };
    if (q('[data-rand]')) q('[data-rand]').onclick = function () { ltSel = pick6(Math.random); lottoTab(); };
    if (q('[data-clr]')) q('[data-clr]').onclick = function () { ltSel = []; lottoTab(); };
    function buy(list, batch) {
      var t2 = twDate(); if (Date.now() >= twAt(t2, 20, 30)) { lottoTab(); return; }
      var cnt = batch ? batch : list.length, have = myCount((((G().lt || {}).days || {})[t2]) || {});
      if (!cnt || have + cnt > LT_MAX) { alertIn('每人每天最多 10,000 張'); return; }
      if (!addKafra(-cnt * LT_PRICE)) { alertIn('卡普拉點數不夠'); return; }
      upd(function (g) { var d = ltDay(g, t2); if (batch) { d.batches = d.batches || []; d.batches.push({seed: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), n: batch}); } else d.mine = (d.mine || []).concat(list); if (!g.lt.start) g.lt.start = t2; });
      lottoTab(); var b = body(); if (b) { var p = document.createElement('div'); p.className = 'bb-card ok'; p.textContent = '已購買 ' + cnt + ' 張，花了 ' + fmt(cnt * LT_PRICE) + ' 點'; b.insertBefore(p, b.children[1] || null); }
    }
    if (q('[data-one]')) q('[data-one]').onclick = function () { if (ltSel.length !== 6) return; var s = ltSel.slice().sort(function (a, b) { return a - b; }); ltSel = []; buy([s], 0); };
    if (q('[data-b100]')) q('[data-b100]').onclick = function () { buy(null, LT_BATCH); };
  }

  // ================= 拍賣商人 + AI 冒險者 =================
  var SLOT_ZH = {weapon: '武器', armor: '鎧甲', shield: '盾牌', garment: '披肩', shoes: '鞋子', footgear: '鞋子', accessory: '飾品', headgear: '頭部', head: '頭部', head_top: '頭部', head_mid: '頭部', head_low: '頭部'};
  var QUAL = ['普通', '優良', '稀有', '史詩', '傳說'];
  function itemSlot(d) { if (!d) return ''; var s = d.slot || d.type || d.equip || d.loc || ''; if (Array.isArray(s)) s = s[0]; return String(s); }
  function itemTier(d) { return d && (d.tier || d.t) || 1; }
  function itemQual(it) { var q = it && (it.quality != null ? it.quality : it.q); if (typeof q === 'string') { var i = ['common', 'good', 'rare', 'epic', 'legendary'].indexOf(q); return i < 0 ? 0 : i; } return Math.max(0, Math.min(4, q | 0)); }
  function priceGuess(it, card) {
    if (card) { var d = (window.bbCardDefs || {})[fuseBase(card)], k = cardKind(d), base = {normal: 150, mini: 3400, mvp: 9000}[k] * Math.pow(1.35, (d && d.tier || 1) - 1); var lv = fuseLv(card); return Math.round(base * 1.7 * Math.pow(NEED[k], lv) / 100) * 100 || 1000; }
    var dd = itemDef(it.itemId), t = itemTier(dd), q = itemQual(it); return Math.round(800 * Math.pow(1.35, t - 1) * (1 + q * 1.2) * 1.7 / 100) * 100;
  }
  function aucData(g) { g.auc = g.auc || {list: [], buy: [], sold: [], seq: 1, aiAt: 0}; return g.auc; }
  // AI 冒險者：照時間打怪拿到東西就上架，也會買玩家上架的東西、接玩家的收購單；AI 最多只賣到 ·改5
  var AI_MAX_FUSE = 5;
  function aiPools() {
    var eq = [], cards = [];
    try { var I = window.bbItems || {}; Object.keys(I).forEach(function (id) { var d = I[id]; id = +id; if (!d || id >= 700000 || d.starter) return; if (itemName(id).charAt(0) === '#') return; if ((d.cardSlots != null || itemSlot(d)) && itemSlot(d) && SLOT_ZH[itemSlot(d)]) eq.push(id); }); } catch (e) {}
    try { var D = window.bbCardDefs || {}; Object.keys(D).forEach(function (id) { id = +id; if (id < FUSE_BASE && D[id] && D[id].bonuses && D[id].bonuses.length && itemName(id, true).charAt(0) !== '#') cards.push(id); }); } catch (e) {}
    return {eq: eq, cards: cards};
  }
  function aiTick() {
    if (!window.bbItems || !window.bbCardDefs) return;
    upd(function (g) {
      var A = aucData(g), now = Date.now(), H = 3600e3, from = Math.max(A.aiAt || 0, now - 24 * H), names = aiNames(), P = null;
      var hour = Math.floor(from / H) + 1, last = Math.floor(now / H);
      for (var h = hour; h <= last; h++) {
        P = P || aiPools(); if (!P.eq.length && !P.cards.length) break;
        names.forEach(function (n) {
          var r = rng('auc:' + h + ':' + n);
          // 打怪拿到的東西上架（每小時 0~2 件）
          var k = Math.floor(r() * 3);
          for (var i = 0; i < k; i++) {
            var key = h + ':' + n + ':' + i; if (A.keys && A.keys[key]) { r(); r(); r(); r(); continue; }
            var L = {id: A.seq++, seller: n, ai: true, at: h * H, qty: 1, key: key};
            if (r() < 0.55 && P.eq.length) { var id = P.eq[Math.floor(r() * P.eq.length)], it = window.bbMk ? window.bbMk(id) : {uid: 'ai' + A.seq, itemId: id, cards: []}; var q = r(); it.quality = q < 0.55 ? 0 : q < 0.8 ? 1 : q < 0.93 ? 2 : q < 0.99 ? 3 : 4; L.item = it; L.price = Math.round(priceGuess(it) * (0.8 + r() * 0.7) / 100) * 100; }
            else if (P.cards.length) { var c = P.cards[Math.floor(r() * P.cards.length)], lv = r() < 0.85 ? 0 : 1 + Math.floor(r() * AI_MAX_FUSE); if (lv > AI_MAX_FUSE) lv = AI_MAX_FUSE; L.card = fuseId(c, lv); L.price = Math.round(priceGuess(null, L.card) * (0.8 + r() * 0.7) / 100) * 100; }
            else continue;
            A.list.push(L); A.keys = A.keys || {}; A.keys[key] = h;
          }
          // 買玩家上架的東西（價格不超過估價 1.3 倍，每小時有機會）
          A.list.forEach(function (l) { if (l.ai || l.soldTo) return; var v = l.card ? priceGuess(null, l.card) : priceGuess(l.item); if (l.price <= v * 1.3 && r() < 0.12) { l.soldTo = n; l.soldAt = h * H; } });
          // 接玩家的收購單：AI 若有符合的上架品就賣給玩家
          (A.buy || []).forEach(function (b) { if (b.done || b.ai) return; var v = b.card ? priceGuess(null, b.card) : (b.itemId ? priceGuess({itemId: b.itemId}) : 0); if (v && b.price >= v * 0.9 && r() < 0.15) { b.done = n; b.doneAt = h * H; } });
        });
      }
      // 隨機新增：AI 打到東西就上架，每次開拍賣都隨機進新貨，不再固定同一批
      P = P || aiPools();
      if (names.length && (P.eq.length || P.cards.length)) {
        var fresh = 3 + Math.floor(Math.random() * Math.max(3, Math.min(10, Math.round(names.length / 4))));
        for (var fi = 0; fi < fresh; fi++) {
          var seller = names[Math.floor(Math.random() * names.length)];
          var NL = {id: A.seq++, seller: seller, ai: true, at: now - Math.floor(Math.random() * 60000), qty: 1, key: 'rnd:' + now + ':' + fi + ':' + Math.random().toString(36).slice(2, 8)};
          if (Math.random() < 0.55 && P.eq.length) { var nid = P.eq[Math.floor(Math.random() * P.eq.length)], nit2 = window.bbMk ? window.bbMk(nid) : {uid: 'ai' + A.seq, itemId: nid, cards: []}; var nq = Math.random(); nit2.quality = nq < 0.55 ? 0 : nq < 0.8 ? 1 : nq < 0.93 ? 2 : nq < 0.99 ? 3 : 4; NL.item = nit2; NL.price = Math.round(priceGuess(nit2) * (0.8 + Math.random() * 0.7) / 100) * 100; }
          else if (P.cards.length) { var nc = P.cards[Math.floor(Math.random() * P.cards.length)], nlv = Math.random() < 0.85 ? 0 : 1 + Math.floor(Math.random() * AI_MAX_FUSE); NL.card = fuseId(nc, Math.min(nlv, AI_MAX_FUSE)); NL.price = Math.round(priceGuess(null, NL.card) * (0.8 + Math.random() * 0.7) / 100) * 100; }
          else continue;
          A.list.push(NL);
        }
        // 舊的 AI 商品隨機被其他買家買走下架，拍賣所才會一直換新
        A.list = A.list.filter(function (l) { return !(l.ai && !l.buyer && now - l.at > 10 * 60e3 && Math.random() < 0.08); });
      }
      // AI 上架品放 48 小時；清掉太舊的
      A.list = A.list.filter(function (l) { return !(l.ai && (now - l.at > 48 * H || l.buyer)); }).slice(-400);
      if (A.keys) Object.keys(A.keys).forEach(function (k) { if (A.keys[k] < last - 50) delete A.keys[k]; });
      A.aiAt = now;
    });
  }
  function aucCollect() {
    // 玩家的東西被 AI 買走 → 點數入帳；收購單被接 → 東西入背包
    var got = 0, items = [], msgs = [];
    upd(function (g) {
      var A = aucData(g);
      A.list = A.list.filter(function (l) { if (!l.ai && l.soldTo) { got += l.price; msgs.push(l.soldTo + ' 買走了 ' + listName(l) + '（' + fmt(l.price) + ' 點）'); A.sold.push({at: l.soldAt, name: listName(l), price: l.price, buyer: l.soldTo}); return false; } return true; });
      (A.buy || []).forEach(function (b) { if (b.done && !b.paidOut) { b.paidOut = true; items.push(b); msgs.push(b.done + ' 接了你的收購：' + (b.card ? cardName(b.card) : itemName(b.itemId)) + '（' + fmt(b.price) + ' 點）'); } });
      A.buy = (A.buy || []).filter(function (b) { return !b.paidOut; });
      A.sold = A.sold.slice(-80);
    });
    if (got) addKafra(got);
    if (items.length) { var c = liveChar(); if (c) { items.forEach(function (b) { if (b.card) c.cards[b.card] = (c.cards[b.card] | 0) + 1; else if (window.bbMk) c.inventory.push(Object.assign(window.bbMk(b.itemId), {owner: c.id})); }); saveChar(c); } }
    return msgs;
  }
  function listName(l) { return l.card ? cardName(l.card) : itemName(l.item.itemId) + (l.item.refine ? ' +' + l.item.refine : ''); }
  function skillTextOf(o) { var t = ''; try { t += tipHtml(o).replace(/<[^>]+>/g, ' '); } catch (e) {} try { var d = o.card ? (window.bbCardDefs || {})[fuseBase(o.card)] : itemDef(o.item && o.item.itemId); t += ' ' + JSON.stringify(d || {}); } catch (e) {} return t; }
  function listKind(l) { if (l.card) return '卡片'; var d = itemDef(l.item.itemId) || {}, nm = itemName(l.item.itemId), st = skillTextOf({item: l.item});
    if (/pet|egg/i.test(String(d.type || d.slot || '')) || /寵物蛋|蛋$/.test(nm)) return '寵物蛋';
    if (/costume|fashion/i.test(String(d.type || d.slot || '')) || /時裝|造型/.test(nm)) return '時裝';
    if (SLOT_ZH[itemSlot(d)]) return /技能|skill/i.test(st) && (d.skill || d.skills || d.skillId) ? '技能' : '裝備';
    if (d.skill || d.skills || d.skillId || /技能書|技能卷|秘藥|祝福/.test(nm)) return '技能';
    if (/potion|consumable|usable/i.test(String(d.type || '')) || /藥水|藥劑|食物|料理|卷軸/.test(nm)) return '消耗品';
    return '材料'; }
  var aucF = {tab: 'browse', cat: '', slot: '', qual: '', tier: '', affix: '', affixKind: '', sort: 'new', mine: false, q: ''};
  var QUAL_COLOR = ['#6b7280', '#22c55e', '#3b82f6', '#a855f7', '#f97316'];
  function affixText(l) { var t = skillTextOf(l.card ? {card: l.card} : {item: l.item}); try { t += ' ' + JSON.stringify(l.item || {}); } catch (e) {} return t; }
  function aucNpc(tab) {
    if (tab) aucF.tab = tab;
    aiTick(); ensureAllFused(); var msgs = aucCollect();
    var head = '<div class="bb-card">卡普拉點數 <span class="big">' + fmt(kafra()) + '</span></div>' + (msgs.length ? '<div class="bb-card ok">' + msgs.map(esc).join('<br>') + '</div>' : '') +
      '<div class="bb-tabs">' + [['browse', '瀏覽'], ['sell', '上架'], ['mine', '我的拍賣'], ['buy', '收購']].map(function (t) { return '<button data-tab="' + t[0] + '"' + (aucF.tab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>';
    var html = head + ({browse: aucBrowse, sell: aucSell, mine: aucMine, buy: aucBuy}[aucF.tab])();
    var w = dlg('拍賣所', html, []);
    w.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { aucNpc(b.dataset.tab); }; });
    ({browse: bindBrowse, sell: bindSell, mine: bindMine, buy: bindBuy}[aucF.tab])(w);
  }
  function canUse(l) {
    var c = cur(); if (!c || l.card) return true; var d = itemDef(l.item.itemId); if (!d) return true;
    var jobs = d.jobs || d.job || d.classes; if (!jobs) return true; if (!Array.isArray(jobs)) jobs = [jobs];
    return jobs.some(function (j) { return j === c.job || j === c.promotion || j === 'all'; });
  }
  function aucBrowse() {
    var A = aucData(G()), L = A.list.filter(function (l) { return !l.soldTo && !l.buyer; });
    L = L.filter(function (l) {
      if (aucF.cat && listKind(l) !== aucF.cat) return false;
      if (aucF.slot && (l.card || SLOT_ZH[itemSlot(itemDef(l.item.itemId))] !== aucF.slot)) return false;
      if (aucF.qual !== '' && (l.card || itemQual(l.item) !== +aucF.qual)) return false;
      if (aucF.tier && (l.card ? ((window.bbCardDefs || {})[fuseBase(l.card)] || {}).tier : itemTier(itemDef(l.item.itemId))) != aucF.tier) return false;
      if (aucF.affix && affixText(l).indexOf(aucF.affix) < 0) return false;
      if (aucF.affixKind && affixText(l).indexOf(aucF.affixKind) < 0) return false;
      if (aucF.mine && !canUse(l)) return false;
      if (aucF.q) { var hay = (listName(l) + ' ' + listKind(l) + ' ' + affixText(l)).toLowerCase(); var toks = aucF.q.toLowerCase().split(/\s+/).filter(Boolean); for (var ti = 0; ti < toks.length; ti++) if (hay.indexOf(toks[ti]) < 0) return false; }
      return true;
    });
    L.sort(aucF.sort === 'low' ? function (a, b) { return a.price - b.price; } : aucF.sort === 'high' ? function (a, b) { return b.price - a.price; } : function (a, b) { return b.at - a.at; });
    var sel = function (k, opts) { return '<select data-f="' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(aucF[k]) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; };
    var chips = function (k, opts) { return '<div class="bb-chips">' + opts.map(function (o) { return '<button type="button" data-chip="' + k + '" data-v="' + o[0] + '"' + (String(aucF[k]) === String(o[0]) ? ' class="on"' : '') + '>' + (o[2] ? '<span class="bb-qdot" style="background:' + o[2] + '"></span>' : '') + o[1] + '</button>'; }).join('') + '</div>'; };
    return '<input class="bb-mkt-search" data-q placeholder="搜尋名稱、詞綴、卡片、技能…（空白隔開＝都要符合）" value="' + esc(aucF.q) + '">' +
      chips('cat', [['', '全部'], ['裝備', '裝備'], ['技能', '技能'], ['卡片', '卡片'], ['材料', '材料／轉蛋代幣'], ['寵物蛋', '寵物蛋'], ['時裝', '時裝'], ['消耗品', '消耗品']]) +
      chips('slot', [['', '全部'], ['武器', '武器'], ['頭部', '頭部'], ['鎧甲', '鎧甲'], ['盾牌', '盾牌'], ['披肩', '披肩'], ['鞋子', '鞋子'], ['飾品', '飾品']]) +
      chips('qual', [['', '全部品質']].concat(QUAL.map(function (q, i) { return [i, q, QUAL_COLOR[i]]; }))) +
      '<div class="row">' + sel('tier', [['', '全部 Tier'], [1, 'Tier 1'], [2, 'Tier 2'], [3, 'Tier 3'], [4, 'Tier 4'], [5, 'Tier 5']]) +
      sel('affix', [['', '全部詞綴'], ['攻擊', '攻擊'], ['防禦', '防禦'], ['生命', '生命'], ['魔力', '魔力'], ['暴擊', '暴擊'], ['速度', '速度'], ['技能', '技能']]) +
      sel('affixKind', [['', '全部詞綴種類'], ['武器', '武器詞綴'], ['防具', '防具詞綴'], ['飾品', '飾品詞綴'], ['卡片', '卡片詞綴'], ['技能', '技能詞綴']]) +
      sel('sort', [['low', '價格低→高'], ['high', '價格高→低'], ['new', '最新上架']]) +
      '<label><input type="checkbox" data-mineuse' + (aucF.mine ? ' checked' : '') + '> 只顯示我能用的</label></div>' +
       '<div class="ilist"><table class="bb-mkt"><colgroup><col style="width:42%"><col style="width:13%"><col style="width:17%"><col style="width:16%"><col style="width:12%"></colgroup><tr><th>物品</th><th>類別</th><th>賣家</th><th>價格</th><th></th></tr>' +
      L.slice(0, 200).map(function (l) { return '<tr><td>' + tipName(l.card ? {card: l.card} : {item: l.item}, listName(l), true) + (l.item && itemQual(l.item) ? '　<span class="mut">' + QUAL[itemQual(l.item)] + '</span>' : '') + '</td><td>' + listKind(l) + '</td><td>' + esc(l.seller) + (l.ai ? '<span class="ai">AI</span>' : '') + '</td><td class="num">' + fmt(l.price) + '</td><td>' + (l.ai ? '<button class="bb-b p" data-buyid="' + l.id + '"' + (kafra() >= l.price ? '' : ' disabled') + '>購買</button>' : '<span class="mut">我的</span>') + '</td></tr>'; }).join('') +
      (L.length ? '' : '<tr><td colspan="5" class="mut">目前沒有符合的商品</td></tr>') + '</table></div><div class="mut">共 ' + L.length + ' 件</div>';
  }
  function bindBrowse(w) {
    w.querySelectorAll('select[data-f]').forEach(function (s) { s.onchange = function () { aucF[s.dataset.f] = s.value; aucNpc(); }; });
    w.querySelectorAll('[data-chip]').forEach(function (b) { b.onclick = function () { var k = b.dataset.chip; aucF[k] = String(aucF[k]) === b.dataset.v ? '' : b.dataset.v; aucNpc(); }; });
    var m = w.querySelector('[data-mineuse]'); m.onchange = function () { aucF.mine = m.checked; aucNpc(); };
    var q = w.querySelector('[data-q]'); q.onchange = function () { aucF.q = q.value.trim(); aucNpc(); };
    w.querySelectorAll('[data-buyid]').forEach(function (b) { b.onclick = function () { aucBuyIt(+b.dataset.buyid); }; });
  }
  function aucBuyIt(id) {
    var A = aucData(G()), l = A.list.filter(function (x) { return x.id === id; })[0]; if (!l || l.buyer || l.soldTo) return aucNpc();
    var c = liveChar(); if (!c) return;
    if (!addKafra(-l.price)) { alertIn('卡普拉點數不夠'); return; }
    if (l.card) c.cards[l.card] = (c.cards[l.card] | 0) + 1; else { var nit = Object.assign({}, l.item, {uid: (window.bbMk ? window.bbMk(l.item.itemId).uid : 'b' + Date.now()), owner: c.id}); if (bagCount(c) >= BAG_MAX) whPut([nit]); else c.inventory.push(nit); }
    saveChar(c);
    upd(function (g) { var A2 = aucData(g); A2.list.forEach(function (x) { if (x.id === id) x.buyer = c.name; }); });
    aucNpc(); var b = body(); if (b) { var p = document.createElement('div'); p.className = 'bb-card ok'; p.textContent = '買到 ' + listName(l) + '，花了 ' + fmt(l.price) + ' 點'; b.insertBefore(p, b.firstChild); }
  }
  function myGoods() {
    var c = liveChar(); if (!c) return {eq: [], cards: []};
    var eqd = {}; try { Object.values(c.equipped || {}).forEach(function (u) { eqd[u] = 1; }); } catch (e) {}
    var eq = (c.inventory || []).filter(function (it) { return !eqd[it.uid] && !it.bound && !it.equippedOnce; });
    var cards = Object.keys(c.cards || {}).filter(function (k) { return c.cards[k] > 0; }).map(Number);
    return {eq: eq, cards: cards, c: c};
  }
  function aucSell() {
    var M = myGoods();
    return '<div class="mut">選背包裡沒有裝備中的物品或卡冊裡的卡，訂好價格上架。上架期間東西會先由拍賣所保管，取消就退回；被買走時點數自動入帳。</div>' +
      '<div class="ilist"><table><tr><th>物品</th><th>估價</th><th>價格</th><th></th></tr>' +
      M.eq.map(function (it) { var p = priceGuess(it); return '<tr><td>' + tipName({item: it}, itemName(it.itemId)) + (itemQual(it) ? '　<span class="mut">' + QUAL[itemQual(it)] + '</span>' : '') + '</td><td class="num">' + fmt(p) + '</td><td><input type="number" min="1" value="' + p + '" style="width:110px" data-p="i:' + it.uid + '"></td><td><button class="bb-b p" data-sell="i:' + it.uid + '">上架</button></td></tr>'; }).join('') +
      M.cards.map(function (id) { var p = priceGuess(null, id); return '<tr><td>' + tipName({card: id}, cardName(id)) + '　<span class="mut">×' + M.c.cards[id] + '</span></td><td class="num">' + fmt(p) + '</td><td><input type="number" min="1" value="' + p + '" style="width:110px" data-p="c:' + id + '"></td><td><button class="bb-b p" data-sell="c:' + id + '">上架</button></td></tr>'; }).join('') +
      (M.eq.length + M.cards.length ? '' : '<tr><td colspan="4" class="mut">沒有可以上架的東西</td></tr>') + '</table></div>';
  }
  function bindSell(w) {
    w.querySelectorAll('[data-sell]').forEach(function (b) { b.onclick = function () {
      var k = b.dataset.sell, price = Math.round(+w.querySelector('[data-p="' + k + '"]').value); if (!(price > 0)) return;
      var c = liveChar(); if (!c) return; var L = {seller: c.name, ai: false, at: Date.now(), qty: 1, price: price};
      if (k[0] === 'i') { var uid = k.slice(2), i = c.inventory.findIndex(function (x) { return x.uid === uid; }); if (i < 0) return; L.item = c.inventory.splice(i, 1)[0]; }
      else { var id = +k.slice(2); if (!(c.cards[id] > 0)) return; c.cards[id]--; if (!c.cards[id]) delete c.cards[id]; L.card = id; }
      saveChar(c); upd(function (g) { var A = aucData(g); L.id = A.seq++; A.list.push(L); });
      aucNpc('sell');
    }; });
  }
  function aucMine() {
    var A = aucData(G()), c = cur(), L = A.list.filter(function (l) { return !l.ai && !l.soldTo; });
    return '<div class="ilist"><table><tr><th>物品</th><th>價格</th><th>上架時間</th><th></th></tr>' +
      L.map(function (l) { var t = tw(l.at); return '<tr><td>' + tipName(l.card ? {card: l.card} : {item: l.item}, listName(l)) + '</td><td class="num">' + fmt(l.price) + '</td><td>' + t.m + '/' + t.d + ' ' + String(t.h).padStart(2, '0') + ':' + String(t.mi).padStart(2, '0') + '</td><td><button class="bb-b" data-cancel="' + l.id + '">取消</button></td></tr>'; }).join('') +
      (L.length ? '' : '<tr><td colspan="4" class="mut">目前沒有上架中的東西</td></tr>') + '</table></div>' +
      '<div class="mut">賣出紀錄</div><table><tr><th>時間</th><th>物品</th><th>買家</th><th>價格</th></tr>' + (A.sold || []).slice().reverse().slice(0, 30).map(function (s) { var t = tw(s.at); return '<tr><td>' + t.m + '/' + t.d + ' ' + String(t.h).padStart(2, '0') + ':' + String(t.mi).padStart(2, '0') + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.buyer) + '<span class="ai">AI</span></td><td class="num">' + fmt(s.price) + '</td></tr>'; }).join('') + '</table>';
  }
  function bindMine(w) {
    w.querySelectorAll('[data-cancel]').forEach(function (b) { b.onclick = function () {
      var id = +b.dataset.cancel, l = null; upd(function (g) { var A = aucData(g); var i = A.list.findIndex(function (x) { return x.id === id && !x.ai && !x.soldTo; }); if (i >= 0) l = A.list.splice(i, 1)[0]; });
      if (l) { var c = liveChar(); if (c) { if (l.card) c.cards[l.card] = (c.cards[l.card] | 0) + 1; else c.inventory.push(l.item); saveChar(c); } }
      aucNpc('mine');
    }; });
  }
  function aucBuy() {
    var A = aucData(G());
    return '<div class="mut">掛收購單：寫要收購的物品或卡片名稱、願意出的價格，點數先由拍賣所保管；AI 冒險者打到東西時會接單，東西自動進背包，取消就退回點數。</div>' +
      '<div class="row"><input data-bq placeholder="物品或卡片名稱／代號" style="flex:1;min-width:160px"><input type="number" data-bp placeholder="價格" min="1" style="width:120px"><button class="bb-b p" data-bgo>掛單</button></div><div data-bres class="mut"></div>' +
      '<table><tr><th>收購物品</th><th>價格</th><th>狀態</th><th></th></tr>' + (A.buy || []).map(function (b) { return '<tr><td>' + esc(b.card ? cardName(b.card) : itemName(b.itemId)) + '</td><td class="num">' + fmt(b.price) + '</td><td>' + (b.done ? '已成交' : '等待中') + '</td><td>' + (b.done ? '' : '<button class="bb-b" data-bcancel="' + b.id + '">取消</button>') + '</td></tr>'; }).join('') + ((A.buy || []).length ? '' : '<tr><td colspan="4" class="mut">沒有收購單</td></tr>') + '</table>';
  }
  function bindBuy(w) {
    var go = w.querySelector('[data-bgo]'); go.onclick = function () {
      var q = w.querySelector('[data-bq]').value.trim(), p = Math.round(+w.querySelector('[data-bp]').value), out = w.querySelector('[data-bres]');
      if (!q || !(p > 0)) { out.textContent = '請填名稱和價格'; return; }
      var r = []; try { r = window.roGMItemSearch ? window.roGMItemSearch(q) : []; } catch (e) {}
      var hit = r.filter(function (x) { return String(x[0]) === q || x[1] === q || x[1].replace(/（卡片）$/, '') === q; })[0] || (r.length === 1 ? r[0] : null);
      if (!hit) { out.textContent = r.length ? '符合的有 ' + r.length + ' 個，請寫完整名稱或代號：' + r.slice(0, 8).map(function (x) { return x[0] + ' ' + x[1]; }).join('、') : '找不到這個物品'; return; }
      if (!addKafra(-p)) { out.textContent = '卡普拉點數不夠'; return; }
      upd(function (g) { var A = aucData(g); var b = {id: A.seq++, price: p, at: Date.now()}; if (hit[2] === 'card') b.card = +hit[0]; else b.itemId = +hit[0]; A.buy.push(b); });
      aucNpc('buy');
    };
    w.querySelectorAll('[data-bcancel]').forEach(function (b) { b.onclick = function () {
      var id = +b.dataset.bcancel, back = 0; upd(function (g) { var A = aucData(g); A.buy = A.buy.filter(function (x) { if (x.id === id && !x.done) { back = x.price; return false; } return true; }); });
      if (back) addKafra(back); aucNpc('buy');
    }; });
  }


  // ================= 背包上限與倉庫 =================
  // 背包上限 500 格；倉庫每頁 500 格、共 100 頁（下拉切換）；背包超過 500 格時，多出來的自動放進倉庫，不會不見
  var BAG_MAX = 500, WH_PAGE = 500, WH_PAGES = 100, whPage = 1;
  function whData(g) { g.wh = g.wh || {pages: {}}; g.wh.pages = g.wh.pages || {}; return g.wh; }
  function equippedSet(c) { var s = {}; try { Object.values(c.equipped || {}).forEach(function (u) { if (u) s[u] = 1; }); } catch (e) {} return s; }
  function bagCount(c) { return (c.inventory || []).length; }
  function whPut(items) {
    var left = items.slice(), placed = 0;
    upd(function (g) { var W = whData(g); for (var p = 1; p <= WH_PAGES && left.length; p++) { var a = W.pages[p] = W.pages[p] || []; while (a.length < WH_PAGE && left.length) { a.push(left.shift()); placed++; } } });
    return {placed: placed, left: left};
  }
  function bagOverflow() {
    try {
      if (window.roGame && window.roGame()) return; // 關卡中不動背包
      var c = liveChar(); if (!c || bagCount(c) <= BAG_MAX) return;
      var eq = equippedSet(c), extra = [], keep = [], over = bagCount(c) - BAG_MAX;
      for (var i = c.inventory.length - 1; i >= 0; i--) { var it = c.inventory[i]; if (over > 0 && !eq[it.uid]) { extra.push(it); over--; } else keep.unshift(it); }
      if (!extra.length) return;
      var r = whPut(extra); if (r.left.length) keep = keep.concat(r.left);
      c.inventory = keep; saveChar(c);
      toast('背包超過 ' + BAG_MAX + ' 格，' + r.placed + ' 件已自動放進倉庫');
    } catch (e) { console.warn('熊寶背包', e); }
  }
  function whNpc(msg) {
    dlgOnClose = null;
    var c = liveChar(); if (!c) return;
    var W = whData(G()), page = W.pages[whPage] || [], eq = equippedSet(c);
    var opts = ''; for (var i = 1; i <= WH_PAGES; i++) opts += '<option value="' + i + '"' + (i === whPage ? ' selected' : '') + '>第 ' + i + ' 頁（' + ((W.pages[i] || []).length) + ' / ' + WH_PAGE + '）</option>';
    var bag = (c.inventory || []).filter(function (it) { return !eq[it.uid]; });
    var row = function (it, act, lab) { return '<tr><td>' + tipName({item: it}, itemName(it.itemId)) + (itemQual(it) ? '　<span class="mut">' + QUAL[itemQual(it)] + '</span>' : '') + (it.refine ? ' +' + it.refine : '') + '</td><td><button class="bb-b" data-' + act + '="' + esc(it.uid) + '">' + lab + '</button></td></tr>'; };
    var html = (msg ? '<div class="bb-card ok">' + esc(msg) + '</div>' : '') +
      '<div class="row"><b>倉庫</b><select data-pg>' + opts + '</select><span class="mut">背包 ' + bagCount(c) + ' / ' + BAG_MAX + ' 格</span></div>' +
      '<div class="row"><button class="bb-b" data-allin>背包全部存入這頁</button><button class="bb-b" data-allout>這頁全部取出</button></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:260px"><div class="mut">背包（裝備中的不列出）</div><div class="ilist"><table>' + (bag.length ? bag.map(function (it) { return row(it, 'in', '存入'); }).join('') : '<tr><td class="mut">背包是空的</td></tr>') + '</table></div></div>' +
      '<div style="flex:1;min-width:260px"><div class="mut">倉庫第 ' + whPage + ' 頁</div><div class="ilist"><table>' + (page.length ? page.map(function (it) { return row(it, 'out', '取出'); }).join('') : '<tr><td class="mut">這頁是空的</td></tr>') + '</table></div></div></div>';
    var w = dlg('倉庫', html, [], function () { if (!whReopen) return; whReopen = false; setTimeout(function () { try { var b = document.getElementById('lobby-char'); if (b) b.click(); setTimeout(function () { var t2 = document.querySelector('#charpanel [data-tab="inv"]'); if (t2) t2.click(); }, 400); } catch (e) {} }, 100); });
    w.querySelector('[data-pg]').onchange = function (e) { whPage = +e.target.value; whNpc(); };
    function moveIn(uids) {
      var cc = liveChar(), eqs = equippedSet(cc), take = [], room = WH_PAGE - ((whData(G()).pages[whPage] || []).length);
      cc.inventory = cc.inventory.filter(function (it) { if (room > 0 && uids.indexOf(it.uid) >= 0 && !eqs[it.uid]) { take.push(it); room--; return false; } return true; });
      if (!take.length) return whNpc('這頁已滿 ' + WH_PAGE + ' 格，請換一頁');
      upd(function (g) { var a = whData(g).pages[whPage] = whData(g).pages[whPage] || []; take.forEach(function (x) { a.push(x); }); });
      saveChar(cc); whNpc('存入 ' + take.length + ' 件');
    }
    function moveOut(uids) {
      var cc = liveChar(), room = BAG_MAX - bagCount(cc), got = [];
      if (room <= 0) return whNpc('背包已滿 ' + BAG_MAX + ' 格');
      upd(function (g) { var a = whData(g).pages[whPage] || []; whData(g).pages[whPage] = a.filter(function (it) { if (room > 0 && uids.indexOf(it.uid) >= 0) { got.push(it); room--; return false; } return true; }); });
      got.forEach(function (it) { cc.inventory.push(it); }); saveChar(cc); whNpc('取出 ' + got.length + ' 件');
    }
    w.querySelectorAll('[data-in]').forEach(function (b) { b.onclick = function () { moveIn([b.dataset.in]); }; });
    w.querySelectorAll('[data-out]').forEach(function (b) { b.onclick = function () { moveOut([b.dataset.out]); }; });
    w.querySelector('[data-allin]').onclick = function () { moveIn(bag.map(function (x) { return x.uid; })); };
    w.querySelector('[data-allout]').onclick = function () { moveOut(page.map(function (x) { return x.uid; })); };
  }
  // 開倉庫前先關角色面板，關倉庫後重新打開，背包畫面才會是最新的
  var whReopen = false;
  function closePanel() { try { var p = document.getElementById('charpanel'); if (!p) return; var b = [].slice.call(p.querySelectorAll('button')).filter(function (x) { return /返回/.test(x.textContent); })[0]; if (b) b.click(); } catch (e) {} }
  // 背包分頁上方加「倉庫」按鈕與格數
  function bagBar() {
    var tab = document.getElementById('cp-tab-inv'); if (!tab) return;
    var c = cur(); if (!c) return;
    var bar = tab.querySelector('.bb-whbar');
    if (!bar) { bar = document.createElement('div'); bar.className = 'bb-whbar'; bar.innerHTML = '<span></span><button type="button">倉庫</button>'; bar.querySelector('button').onclick = function () { closePanel(); whReopen = true; setTimeout(function () { whNpc(); }, 150); }; tab.insertBefore(bar, tab.firstChild); }
    var txt = '背包 ' + bagCount(c) + ' / ' + BAG_MAX + ' 格'; if (bar.firstChild.textContent !== txt) bar.firstChild.textContent = txt;
  }

  // ================= 廣場：加 NPC、拿掉露天商店與開店 =================
  var NPCS = [
    ['bb_auction', 'npc_noble', '拍賣商人', '和拍賣商人交談', -560, 470, 1, function () { aucNpc('browse'); }],
    ['bb_lucky', 'npc_jester', '幸運商人', '和幸運商人交談', -600, 610, 1, function () { luckyNpc('rps'); }],
    ['bb_fuse', 'npc_jeweler', '卡片合成師', '和卡片合成師交談', -560, 760, 2, function () { fuseNpc('', false); }],
    ['bb_rebirth', 'npc_bishop', '轉生師', '和轉生師交談', -330, 860, 0, rebirthNpc]
  ];
  function setupPlaza(plaza) {
    window.__bbPlaza = plaza;
    try {
      var have = {}; (plaza.npcs || []).forEach(function (n) { have[n.id] = 1; });
      NPCS.forEach(function (n) { if (!have[n[0]] && typeof plaza.addNpc === 'function') plaza.addNpc(n[0], n[1], n[2], n[3], n[4], n[5], n[6], n[7]); });
    } catch (e) { console.warn('熊寶 NPC', e); }
    try { var b = document.getElementById('lobby-shop'); if (b) b.remove(); } catch (e) {}
    try { var n = (window.__roNpc && window.__roNpc.npcs || []).length; } catch (e) {}
    ensureAllFused(); setTimeout(aiTick, 3000);
  }
  var attach;
  try {
    Object.defineProperty(window, 'roNpcAttach', {configurable: true, get: function () { return attach; }, set: function (v) {
      attach = function (plaza) { var r; try { r = v.apply(this, arguments); } finally { try { setupPlaza(plaza); } catch (e) {} } return r; };
    }});
  } catch (e) {}
  // 露天商店側欄（AI 擺攤）全部改由拍賣商人取代
  function hideStalls() {
    document.querySelectorAll('#lobby-ui *').forEach(function (el) {
      if (el.children.length > 6 || el.dataset.bbHidden) return;
      var t = (el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild.nodeValue : '') || '';
      if (/^\s*(露天商店|開店)\s*$/.test(t)) { var box = el.closest('aside, section, .panel, [class*=side], [class*=shop], [class*=vend]') || el; box.style.display = 'none'; box.dataset.bbHidden = '1'; }
    });
  }
  // 難度六條：拖曳之外右邊加數字輸入（與滑桿同步）
  function lootInfo() {
    try {
      // 戰利品顯示只留遠征難度區（.diff），拍賣等其他面板不顯示、殘留即移除
      document.querySelectorAll('[data-bb-loot-extra]').forEach(function (el) { if (!el.closest('#npc-text .diff')) el.remove(); });
      var diff = document.querySelector('#npc-text .diff'); if (!diff) return;
      var els = diff.querySelectorAll('*');
      var lootEl = null, extra = '';
      els.forEach(function (el) { var t = el.children.length ? '' : (el.textContent || ''); if (!lootEl && /戰利品\s*[×x]/.test(t)) lootEl = el; var m = /(掉寶[^<]*傳說率\s*[\d.]+%)/.exec(t); if (m && !extra) extra = m[1].trim(); });
      if (!extra) { var all = diff.innerText || ''; var m2 = /(掉寶\s*[×x][\d.]+[^\n]*傳說率\s*[\d.]+%)/.exec(all); if (m2) extra = m2[1].trim(); }
      if (lootEl && extra && (lootEl.parentNode.textContent || '').indexOf('傳說率') < 0) { var sp = document.createElement('span'); sp.setAttribute('data-bb-loot-extra', '1'); sp.textContent = '　' + extra; lootEl.parentNode.appendChild(sp); }
    } catch (e) {}
  }
  function diffNums() { lootInfo();
    var diffBox=document.querySelector('#npc-text .diff');
    if(diffBox && !diffBox.querySelector('[data-bb-ai-count]')){
      var row=document.createElement('div'); row.className='diff-row'; row.setAttribute('data-bb-ai-count','1');
      row.innerHTML='<label>AI 冒險者數量</label><input type="range" min="0" max="200" step="1" value="'+aiCount()+'"><b data-out>'+aiCount()+'</b>';
      var rngEl=row.querySelector('input'), out=row.querySelector('b');
      rngEl.addEventListener('input',function(){ out.textContent=rngEl.value; try{localStorage.setItem('bbAiCount',rngEl.value);}catch(e){} });
      diffBox.appendChild(row);
    }
    document.querySelectorAll('#npc-text .diff-row input[type=range]').forEach(function (r) {
      if (r.dataset.bbNum) return; r.dataset.bbNum = '1';
      var pct = (+r.step || 1) < 1, n = document.createElement('input');
      n.type = 'number'; n.className = 'bb-num'; n.min = pct ? Math.round(r.min * 100) : r.min; n.max = pct ? Math.round(r.max * 100) : r.max; n.step = pct ? 5 : (r.step || 1);
      var sync = function () { n.value = pct ? Math.round(r.value * 100) : r.value; };
      sync(); r.addEventListener('input', sync); r.addEventListener('change', sync);
      var apply = function () { var v = +n.value; if (!isFinite(v)) return sync(); r.value = pct ? v / 100 : v; r.dispatchEvent(new Event('input', {bubbles: true})); r.dispatchEvent(new Event('change', {bubbles: true})); };
      n.addEventListener('change', apply); n.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') { apply(); n.blur(); } }, true);
      ['keyup', 'keypress'].forEach(function (ev) { n.addEventListener(ev, function (e) { e.stopPropagation(); }, true); });
      n.addEventListener('click', function (e) { e.stopPropagation(); }); n.addEventListener('mousedown', function (e) { e.stopPropagation(); });
      (r.parentNode.querySelector('b[data-out], output') || r).after(n);
    });
  }
  // 職業樹：一轉到四轉一覽（角色選擇畫面的「職業樹」按鈕）
  var TIER_ZH = ['', '一轉', '二轉', '三轉', '四轉'];
  function jobIcon(id) { return ['assassin', 'blacksmith', 'knight', 'monk', 'rogue', 'sage', 'soul_linker', 'alchemist', 'bard', 'hunter', 'priest', 'star_gladiator', 'wizard', 'crusader', 'dancer'].indexOf(id) >= 0 ? 'assets/icons/job_' + id + '.png' : ''; }
  function jobRank(j) { return j.rank || (j.base ? 2 : 1); }

  // 三分支天賦樹：每職業 3 分支、點數分配、技能圖示/等級/前置
  var TALENT = {
    sword: [['武器','⚔️',[['狂擊',5],['怒爆',5],['劍術精通',3],['終極斬擊',1]]],['狂怒','🔥',[['暴怒',5],['嗜血',5],['狂戰意志',3],['不滅怒火',1]]],['守護','🛡️',[['護甲強化',5],['挑釁',5],['堅韌',3],['不朽壁壘',1]]]],
    mage: [['火焰','🔥',[['火球術',5],['火焰爆裂',5],['燃燒大地',3],['隕石術',1]]],['寒冰','❄️',[['冰箭',5],['冰封',5],['暴風雪',3],['絕對零度',1]]],['雷電','⚡',[['雷擊',5],['連鎖閃電',5],['雷霆領域',3],['天雷轟頂',1]]]],
    bow: [['射擊','🏹',[['精準射擊',5],['連射',5],['穿透箭',3],['箭雨',1]]],['陷阱','🪤',[['捕獸夾',5],['爆裂陷阱',5],['毒霧陷阱',3],['死亡陷阱',1]]],['野獸','🐺',[['馴獸',5],['野獸之心',5],['群狼召喚',3],['獸王降臨',1]]]],
    heal: [['神聖','✨',[['治癒術',5],['聖光彈',5],['群體治療',3],['復活術',1]]],['懲戒','☀️',[['懲擊',5],['神聖之火',5],['審判',3],['天堂之怒',1]]],['守護','🕊️',[['護盾術',5],['祝福',5],['聖域',3],['天使守護',1]]]],
    thief: [['刺殺','🗡️',[['背刺',5],['毒刃',5],['影襲',3],['致命一擊',1]]],['潛行','🌑',[['隱身',5],['疾跑',5],['煙霧彈',3],['暗影步',1]]],['毒術','☠️',[['塗毒',5],['毒爆',5],['劇毒領域',3],['萬毒歸宗',1]]]],
    merch: [['鍛造','🔨',[['鍛打',5],['精煉',5],['大師工藝',3],['神匠之錘',1]]],['貿易','💰',[['議價',5],['鑑定',5],['市場洞察',3],['富可敵國',1]]],['戰鬥','🪓',[['重錘',5],['旋風斧',5],['金幣投擲',3],['財富爆發',1]]]],
    def: [['攻擊','⚔️',[['強力打擊',5],['連擊',5],['破防',3],['終結技',1]]],['防禦','🛡️',[['格擋',5],['護甲',5],['堅韌',3],['不滅',1]]],['輔助','✨',[['加速',5],['回復',5],['鼓舞',3],['全隊祝福',1]]]]
  };
  function talentKey(j){ var n=(j.name||'')+(j.id||''); if(/劍|騎|十字|盧恩|帝國|皇家/.test(n))return'sword'; if(/法|巫|賢|咒|妖術|元素/.test(n))return'mage'; if(/弓|獵|遊俠|吟遊|舞|樂|風魔/.test(n))return'bow'; if(/祭|僧|主教|樞機/.test(n))return'heal'; if(/盜|刺|暗|忍/.test(n))return'thief'; if(/商|鐵|鍛|煉金/.test(n))return'merch'; return'def'; }
  function talentHtml(j){
    var branches=TALENT[talentKey(j)], store={};
    try{ store=JSON.parse(localStorage.getItem('bbTalent_'+j.id)||'{}'); }catch(e){}
    var total=50, used=0; Object.keys(store).forEach(function(k){ used+=store[k]||0; });
    var cols=branches.map(function(br,bi){
      var spent=0; br[2].forEach(function(sk,si){ spent+=store[bi+'-'+si]||0; });
      var nodes=br[2].map(function(sk,si){
        var lv=store[bi+'-'+si]||0, need=si*5, locked=spent<need, maxed=lv>=sk[1];
        return (si?'<div style="text-align:center;color:#7aa7d9;font-size:18px;line-height:1">↓</div>':'')+
        '<button data-talent="'+bi+'-'+si+'" '+(locked||maxed||used>=total?'disabled':'')+' title="'+esc(sk[0])+(locked?'（本分支投入 '+need+' 點開放）':'')+'" style="display:block;width:100%;padding:8px 4px;border-radius:10px;border:2px solid '+(lv?'#2e9e5b':'#c6d4e8')+';background:'+(locked?'#e5e7eb':'#fff')+';opacity:'+(locked?'.55':'1')+';cursor:pointer;font:inherit"><div style="font-size:26px">'+br[1]+'</div><div style="font-size:13px">'+esc(sk[0])+'</div><small>'+lv+' / '+sk[1]+(si===br[2].length-1?'　終極天賦':'')+'</small></button>';
      }).join('');
      return '<div style="flex:1;min-width:150px"><div style="background:linear-gradient(#7aa7d9,#4a76b8);color:#fff;border-radius:10px 10px 0 0;padding:8px;text-align:center">'+br[1]+' '+esc(br[0])+'　<small>'+spent+' 點</small></div><div style="border:1px solid #c6d4e8;border-top:0;border-radius:0 0 10px 10px;padding:10px;background:#f8fbff">'+nodes+'</div></div>';
    }).join('');
    return '<div style="margin-top:12px"><div style="background:#eef3fa;border-radius:10px;padding:10px 12px;margin-bottom:10px">'+total+' 點天賦點數（每 1 Job Lv 一點），可隨意分配到三條分支。已用 '+used+' / '+total+'　<button data-talent-reset style="float:right">重置</button></div><div style="display:flex;gap:12px;flex-wrap:wrap">'+cols+'</div><div class="mut" style="margin-top:8px">每個職業有 3 條分支；分支中每投入 5 點就會開放下一排。點技能加點。</div></div>';
  }
  function jobTree(pick) {
    var J = window.bbJobs ? window.bbJobs() : []; if (!J.length) return;
    var by = {}; J.forEach(function (j) { by[j.id] = j; });
    var kids = function (id) { return J.filter(function (j) { return j.base === id; }); };
    var c = cur(), mine = {};
    if (c) { for (var k in c) if (typeof c[k] === 'string' && by[c[k]]) { var x = by[c[k]]; while (x) { mine[x.id] = 1; x = by[x.base]; } } }
    var sel = pick && by[pick] ? by[pick] : (J.filter(function(j){return mine[j.id];}).sort(function(a,b){return jobRank(b)-jobRank(a);})[0] || roots0(J)); function roots0(J){ return J.filter(function(j){return !j.base;})[0]||J[0]; }
    var node = function (j) {
      var ic = jobIcon(j.id), r = jobRank(j);
      return '<button class="bb-jn r' + r + (mine[j.id] ? ' mine' : '') + (sel && sel.id === j.id ? ' sel' : '') + '" data-job="' + j.id + '">' + (ic ? '<img src="' + ic + '" alt="">' : '<i>' + esc((j.name || '').charAt(0)) + '</i>') + '<span>' + esc(j.name) + (j.nameF ? '／' + esc(j.nameF) : '') + '</span></button>';
    };
    // 每條路線一列，四個欄位等寬對齊上面的一、二、三、四轉
    var paths = [];
    var walk = function (j, path) { var ks = kids(j.id); var p2 = path.slice(); p2[jobRank(j)] = j; if (!ks.length) paths.push(p2); else ks.forEach(function (k) { walk(k, p2); }); };
    var roots = J.filter(function (j) { return !j.base; });
    var rows = '';
    roots.forEach(function (root) {
      var mine0 = paths.length; walk(root, []); var P = paths.slice(mine0);
      P.forEach(function (p, i) {
        rows += '<tr' + (i === 0 ? ' class="gtop"' : '') + '>';
        for (var r = 1; r <= 4; r++) {
          var j = p[r];
          if (j && i > 0 && P[i - 1][r] === j) continue; // 跟上一列同一個職業：已經用合併格子顯示
          var span = 1; if (j) while (i + span < P.length && P[i + span][r] === j) span++;
          rows += '<td' + (span > 1 ? ' rowspan="' + span + '"' : '') + '>' + (j ? node(j) : '') + '</td>';
        }
        rows += '</tr>';
      });
    });
    var head = '<tr>' + [1, 2, 3, 4].map(function (r) { return '<th class="r' + r + '">' + TIER_ZH[r] + '</th>'; }).join('') + '</tr>';
    var info = sel ? '<div class="bb-jinfo r' + jobRank(sel) + '"><b>' + esc(sel.name) + (sel.nameF ? '／' + esc(sel.nameF) : '') + '</b>　' + TIER_ZH[jobRank(sel)] + (sel.base && by[sel.base] ? '　由 ' + esc(by[sel.base].name) + ' 轉職' : '') + '<div>' + esc(sel.desc || '') + '</div><div class="mut">生命 ' + (sel.hp || '-') + '　移動 ' + (sel.speed || '-') + '</div></div>' : '<div class="bb-jinfo mut">點職業看說明；你目前走的路線用粗框標出。</div>';
    var w = dlg('職業樹', info + (sel ? talentHtml(sel) : '') + '<table class="bb-jtab">' + head + rows + '</table>', []);
    w.querySelectorAll('[data-job]').forEach(function (b) { b.onclick = function () { jobTree(b.dataset.job); }; });
    w.querySelectorAll('[data-talent]').forEach(function (b) { b.onclick = function () { var st={}; try{st=JSON.parse(localStorage.getItem('bbTalent_'+sel.id)||'{}');}catch(e){} st[b.dataset.talent]=(st[b.dataset.talent]||0)+1; try{localStorage.setItem('bbTalent_'+sel.id,JSON.stringify(st));}catch(e){} jobTree(sel.id); }; });
    var rb=w.querySelector('[data-talent-reset]'); if(rb) rb.onclick=function(){ try{localStorage.removeItem('bbTalent_'+sel.id);}catch(e){} jobTree(sel.id); };
  }
  // 物品說明：拍賣、倉庫清單滑過或點一下名稱，顯示跟遊戲裡一樣的說明
  var TIPS = {}, tipSeq = 0, tipBox = null, tipPin = null;
  var icoCache = {};
  function iconOf(o) {
    var key = o.card ? 'c' + fuseBase(o.card) : 'i' + (o.item && o.item.itemId);
    if (icoCache[key] !== undefined) return icoCache[key];
    var m = /<img[^>]+src="([^"]+)"/.exec(tipHtml(o.card ? {card: fuseBase(o.card)} : o) || '');
    return (icoCache[key] = m ? m[1] : '');
  }
  function tipName(o, label, noIcon) { var k = 't' + (++tipSeq); TIPS[k] = o; if (tipSeq % 2000 === 0) TIPS = {}; var ic = noIcon ? '' : iconOf(o); var fb = /吸血/.test(label) ? '🩸' : /護甲|盾/.test(label) ? '🛡️' : o.card ? '🃏' : '🎒'; return '<span class="bb-tip" data-ti="' + k + '">' + (noIcon ? '' : ic ? '<img class="bb-ico' + (o.card ? ' card' : '') + '" src="' + esc(ic) + '" alt="" onerror="this.outerHTML=\'<span class=bb-ico-fb>' + fb + '</span>\'">' : '<span class="bb-ico-fb">' + fb + '</span>') + esc(label) + '</span>'; }
  function tipHtml(o) {
    var T = window.bbTip; if (!T) return '';
    if (o.card) { var id = +o.card, lv = fuseLv(id), h = T.card(id) || T.card(fuseBase(id)); if (lv) h += '<div class="bb-tipfuse">卡片合成 ·改' + lv + '：效果 ×' + (1 + 0.5 * lv).toFixed(1) + '</div>'; return h; }
    if (o.item) return T.item(o.item) || '';
    return '';
  }
  function tipShow(el, x, y) {
    var o = TIPS[el.dataset.ti]; if (!o) return; var h = tipHtml(o); if (!h) return;
    if (!tipBox) { tipBox = document.createElement('div'); tipBox.className = 'tooltip item-tip bb-tipbox'; document.body.appendChild(tipBox); }
    tipBox.innerHTML = h; tipBox.style.display = 'block';
    var r = tipBox.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    var left = Math.min(x + 16, vw - r.width - 8), top = Math.min(y + 12, vh - r.height - 8);
    tipBox.style.left = Math.max(8, left) + 'px'; tipBox.style.top = Math.max(8, top) + 'px';
  }
  function tipHide() { if (tipBox) tipBox.style.display = 'none'; tipPin = null; }
  document.addEventListener('error', function (e) { var im = e.target; if (!im || im.tagName !== 'IMG' || im.dataset.bbFb) return; if (!im.closest || !im.closest('.item-cell,#cp-inventory,#cp-cards,.bb-tip')) return; im.dataset.bbFb = '1'; var sp = document.createElement('span'); sp.className = 'bb-ico-fb'; sp.textContent = '🎒'; sp.style.cssText = 'display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-size:28px'; im.replaceWith(sp); }, true);
  document.addEventListener('mouseover', function (e) { var el = e.target.closest && e.target.closest('.bb-tip'); if (el && !tipPin) tipShow(el, e.clientX, e.clientY); });
  document.addEventListener('mousemove', function (e) { var el = e.target.closest && e.target.closest('.bb-tip'); if (el && !tipPin) tipShow(el, e.clientX, e.clientY); });
  document.addEventListener('mouseout', function (e) { var el = e.target.closest && e.target.closest('.bb-tip'); if (el && !tipPin && !(e.relatedTarget && el.contains(e.relatedTarget))) tipHide(); });
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('.bb-tip');
    if (el) { e.stopPropagation(); if (tipPin === el) return tipHide(); tipShow(el, e.clientX, e.clientY); tipPin = el; return; }
    if (tipPin && !(tipBox && tipBox.contains(e.target))) tipHide();
  }, true);
  // 背包、卡片搜尋：打字篩選裝備或卡片（名稱；裝備也比對插的卡片）
  var bbQ = {inv: '', cards: ''};
  function searchBox(tab, key, grid) {
    var t = document.getElementById(tab); if (!t || t.classList.contains('hidden')) return null;
    var box = t.querySelector('.bb-search');
    if (!box) {
      box = document.createElement('div'); box.className = 'bb-search';
      box.innerHTML = '<input type="search" placeholder="' + (key === 'inv' ? '搜尋裝備／技能（名稱、技能或插的卡片）' : '搜尋卡片／技能') + '"><small></small>';
      var i = box.querySelector('input');
      i.value = bbQ[key];
      i.addEventListener('input', function () { bbQ[key] = i.value.trim(); applySearch(); });
      ['keydown', 'keyup', 'keypress'].forEach(function (ev) { i.addEventListener(ev, function (e) { e.stopPropagation(); }, true); });
      var g = document.getElementById(grid); if (g && g.parentNode) g.parentNode.insertBefore(box, g); else t.insertBefore(box, t.firstChild);
    }
    return box;
  }
  function applySearch() {
    var ib = searchBox('cp-tab-inv', 'inv', 'cp-inventory'), cb = searchBox('cp-tab-cards', 'cards', 'cp-cards');
    if (!ib && !cb) return;
    var c = cur();
    if (ib) {
      var q = bbQ.inv.toLowerCase(), byUid = {}, shown = 0, all = 0;
      if (q && c) (c.inventory || []).forEach(function (it) { var n = itemName(it.itemId) + ' ' + skillTextOf({item: it}); (it.cards || []).forEach(function (cd) { if (cd) n += ' ' + cardName(cd) + ' ' + skillTextOf({card: cd}); }); byUid[it.uid] = n.toLowerCase(); });
      document.querySelectorAll('#cp-inventory .item-cell[data-uid]').forEach(function (el) { all++; var ok = !q || (byUid[el.dataset.uid] || '').indexOf(q) >= 0; el.style.display = ok ? '' : 'none'; if (ok) shown++; });
      var t1 = q ? shown + ' / ' + all : ''; if (ib.querySelector('small').textContent !== t1) ib.querySelector('small').textContent = t1;
    }
    if (cb) {
      var q2 = bbQ.cards.toLowerCase(), s2 = 0, a2 = 0;
      document.querySelectorAll('#cp-cards .item-cell[data-card]').forEach(function (el) { a2++; var ok = !q2 || (cardName(el.dataset.card) + ' ' + skillTextOf({card: +el.dataset.card})).toLowerCase().indexOf(q2) >= 0; el.style.display = ok ? '' : 'none'; if (ok) s2++; });
      var t2 = q2 ? s2 + ' / ' + a2 : ''; if (cb.querySelector('small').textContent !== t2) cb.querySelector('small').textContent = t2;
    }
  }
  // 局內速度倍率：手動拖曳條（x1 也顯示）
  function spdBar() {
    var row = document.querySelector('#timer-box .hud-chips'); if (!row) return;
    var el = row.querySelector('.bb-spd');
    if (!el) {
      el = document.createElement('label'); el.className = 'chip bb-spd';
      el.innerHTML = '速度<input type="range" min="1" max="3" step="0.5" value="1"><b>x1</b>';
      var r = el.querySelector('input'), b = el.querySelector('b');
      r.addEventListener('input', function () { var v = window.bbSpeed ? window.bbSpeed(+r.value) : 1; b.textContent = 'x' + v; });
      ['keydown', 'keyup', 'keypress', 'pointerdown', 'mousedown', 'click'].forEach(function (ev) { r.addEventListener(ev, function (e) { e.stopPropagation(); }); });
      row.appendChild(el);
    }
    // 精簡掉落、拾取也放進同一行
    ['ro-lite', 'ro-lootmin'].forEach(function (id) { var x = document.getElementById(id); if (x && x.parentNode !== row) { x.style.pointerEvents = 'auto'; row.appendChild(x); } });
    var v = window.bbSpeedGet ? window.bbSpeedGet() : 1, r2 = el.querySelector('input');
    if (document.activeElement !== r2 && +r2.value !== v) r2.value = v;
    var t = 'x' + v; if (el.querySelector('b').textContent !== t) el.querySelector('b').textContent = t;
  }
  setInterval(function () { if (window.roGame && window.roGame()) try { spdBar(); } catch (e) {} }, 1000);
  // 角色選擇：把「職業樹」放到下方按鈕列（跟刪除角色同一列）
  function jobBtn() {
    var row = document.querySelector('#charselect .ro-action-row'); if (!row) return;
    var b = document.getElementById('cp-jobtree');
    if (b && b.parentNode === row) return;
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'cp-jobtree'; }
    b.className = 'ro-btn small'; b.textContent = '職業樹'; b.style.cssText = 'min-height:44px;width:100%';
    b.onclick = function () { jobTree(); };
    row.appendChild(b);
  }
  // 角色選擇：把「刪除角色」放到下方按鈕列（原本被擠到看不到）
  function delBtn() {
    var d = document.getElementById('btn-delete'), row = document.querySelector('#charselect .ro-action-row');
    if (!d || !row || d.parentNode === row) return;
    d.textContent = '刪除角色'; d.style.cssText = 'min-height:44px;width:100%'; row.insertBefore(d, row.firstChild);
  }
  // 減少 LAG：畫面變動合併處理，關卡中不做大廳掃描
  var moBusy = false;
  function moRun() {
    moBusy = false;
    var inRun = !!(window.roGame && window.roGame());
    lapUi(); diffNums();
    if (inRun) return;
    var now = Date.now(); if (now - stallAt > 3000) { stallAt = now; hideStalls(); }
    var cp = document.getElementById('charpanel'), open = cp && !cp.classList.contains('hidden');
    if (open) {
      var inv = document.getElementById('cp-tab-inv'); if (inv && !inv.classList.contains('hidden')) try { bagBar(); } catch (e) {}
      try { applySearch(); } catch (e) {}
    }
    try { document.querySelectorAll('#lobby-ui button,#charselect button').forEach(function(el){ if((el.textContent||'').trim()==='前往南門') el.remove(); }); } catch (e) {}
    try { delBtn(); } catch (e) {}
    try { jobBtn(); } catch (e) {}
    var s = document.getElementById('lobby-shop'); if (s) s.remove();
  }
  var stallAt = 0;
  var mo = new MutationObserver(function () { if (moBusy) return; moBusy = true; setTimeout(moRun, 1000); });
  function start() { css(); mo.observe(document.documentElement, {childList: true, subtree: true}); ensureAllFused(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  setInterval(function () { if (!(window.roGame && window.roGame())) ensureAllFused(); }, 15000);
  setInterval(bagOverflow, 5000);

  // ---------- 左下角：物品掉落頻道（取代聊天頻道） ----------
  (function () {
    var KEY = 'bearbao-droplog.v1', MAX = 200, QC = ['#6b4a2b', '#2e7d32', '#1565c0', '#7b3fb0', '#d9480f'];
    var list = []; try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
    var box, log, saveT = 0;
    function hhmm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
    function line(o) { var d = document.createElement('div'); d.className = 'bb-dl-l'; d.innerHTML = '<small>' + hhmm(o.t) + '</small> '; var b = document.createElement('span'); b.textContent = o.s; b.style.color = QC[o.q] || QC[0]; d.appendChild(b); return d; }
    function build() {
      if (box || !document.body) return;
      var st = document.createElement('style');
      st.textContent = '#lobby-chat,#run-chat,#chat-toggle{display:none!important}#bb-droplog{position:fixed;left:10px;bottom:10px;z-index:40;width:300px;max-height:190px;display:flex;flex-direction:column;background:rgba(255,250,242,.92);border:1px solid #f0c99a;border-radius:12px;box-shadow:0 4px 14px rgba(160,90,20,.15);font-size:12px;color:#5a3a1a;pointer-events:auto}#bb-droplog .bb-dl-h{display:flex;align-items:center;justify-content:space-between;padding:4px 10px;background:#ffe2c2;border-radius:12px 12px 0 0;font-weight:600}#bb-droplog .bb-dl-h button{border:0;background:none;color:#a24f0c;cursor:pointer;font:inherit;font-size:12px}#bb-droplog .bb-dl-b{overflow-y:auto;padding:4px 10px 6px;line-height:1.5}#bb-droplog .bb-dl-l small{color:#a07a55}#bb-droplog.min .bb-dl-b{display:none}#bb-droplog[hidden]{display:none!important}';
      document.head.appendChild(st);
      box = document.createElement('div'); box.id = 'bb-droplog';
      box.innerHTML = '<div class="bb-dl-h"><span>物品掉落</span><span><button type="button" data-a="c">清除</button> <button type="button" data-a="m">縮小</button></span></div><div class="bb-dl-b"></div>';
      log = box.querySelector('.bb-dl-b');
      box.querySelector('[data-a=c]').onclick = function () { list = []; log.innerHTML = ''; save(); };
      box.querySelector('[data-a=m]').onclick = function (e) { box.classList.toggle('min'); e.target.textContent = box.classList.contains('min') ? '展開' : '縮小'; };
      ['keydown', 'pointerdown', 'mousedown', 'click', 'wheel'].forEach(function (ev) { box.addEventListener(ev, function (e) { e.stopPropagation(); }); });
      list.forEach(function (o) { log.appendChild(line(o)); });
      document.body.appendChild(box); log.scrollTop = log.scrollHeight;
    }
    function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} }, 2000); }
    globalThis.bbDrop = function (s, q) {
      try {
        s = String(s == null ? '' : s).replace(/^¡/, '').replace(/!$/, ''); if (!s) return;
        var o = {t: Date.now(), s: s, q: +q || 0}; list.push(o); if (list.length > MAX) list.splice(0, list.length - MAX);
        build(); if (!log) return;
        var near = log.scrollHeight - log.scrollTop - log.clientHeight < 30;
        log.appendChild(line(o)); while (log.childNodes.length > MAX) log.removeChild(log.firstChild);
        if (near) log.scrollTop = log.scrollHeight;
        save();
      } catch (e) {}
    };
    // 只在廣場、遠征中顯示（角色選擇、建立角色時不擋按鈕）
    setInterval(function () { build(); if (!box) return; var on = !!((window.roCurChar && window.roCurChar()) || (window.roGame && window.roGame())); if (box.hidden === on) box.hidden = !on; }, 1000);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  })();
  window.bbGame = {jobTree: jobTree, search: applySearch, warehouse: whNpc, bagOverflow: bagOverflow, auction: aucNpc, lucky: luckyNpc, fuse: fuseNpc, rebirth: rebirthNpc, aiTick: aiTick, ltSettle: ltSettle};
})();
