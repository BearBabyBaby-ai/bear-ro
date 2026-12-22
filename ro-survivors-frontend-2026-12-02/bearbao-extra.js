// 熊寶功能：職業樹、背包 500 格、倉庫 50 頁、拍賣所、首領／MVP／小王標示、難度輸入框
// 全部在玩家自己的瀏覽器裡計算，不連任何外部伺服器
import { glastAdvancement } from "./standalone-glast-heim-story.js";
import { advancedSkillsFor } from "./standalone-advanced-skills.js";
import { BB_ENCHANT, BB_STONES, BB_STONE_DROP, setOf, setCount, setText, stageSets } from "./bearbao-chapters.js";
import { BB_CARDS } from "./bearbao-cards.js";

const G = () => globalThis.bbG;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);
const fmt = n => Math.round(n || 0).toLocaleString("en-US");
const BAG_MAX = 500, WH_PAGES = 50, WH_PAGE = 500;
const QN = ["普通", "優良", "稀有", "史詩", "傳說"], QC = ["#6b7280", "#22b04a", "#3b82f6", "#a855f7", "#f97316"];

// ---------- 樣式（淺色） ----------
const css = document.createElement("style");
css.textContent = `
.item-cell{position:relative}
.item-cell .bb-gs{position:absolute;left:1px;bottom:1px;padding:0 3px;border-radius:4px;background:#fff8ecd9;color:#a24f0c;font:700 9px/13px sans-serif;pointer-events:none}
.bb-mark{position:absolute;right:1px;top:1px;padding:0 3px;border-radius:4px;color:#fff;font:700 9px/13px sans-serif;pointer-events:none}
.bb-mark.mvp{background:#e03131}.bb-mark.mini{background:#f08c00}.bb-mark.boss{background:#7048e8}
.bb-tag{display:inline-block;margin-left:4px;padding:0 5px;border-radius:5px;color:#fff;font-size:11px;line-height:16px}
.bb-gsb{display:inline-block;margin-left:4px;padding:0 5px;border-radius:5px;background:#fff1dc;color:#a24f0c;border:1px solid #f3c48b;font-size:11px;line-height:15px}
#bb-dlg .bb-it .fx{display:block;color:#5a6b2a;font-size:12px}
.bb-tag.mvp{background:#e03131}.bb-tag.mini{background:#f08c00}.bb-tag.boss{background:#7048e8}
#bb-dlg{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(120,70,20,.22);font-family:"Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif}
#bb-dlg .bb-box{background:#fffaf3;color:#4a3320;border:2px solid #f3b878;border-radius:14px;box-shadow:0 10px 30px rgba(120,70,20,.25);width:min(1000px,96vw);max-height:92vh;display:flex;flex-direction:column;overflow:hidden}
#bb-dlg .bb-head{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;background:linear-gradient(#ffc58f,#ff9a4a);color:#fff;font-size:18px;font-weight:700;text-shadow:1px 1px 0 #b0601f}
#bb-dlg .bb-head button{border:0;background:#fff;color:#c25e10;border-radius:8px;padding:4px 12px;font:inherit;font-size:14px;cursor:pointer;text-shadow:none}
#bb-dlg .bb-body{padding:12px 16px;overflow:auto}
#bb-dlg .bb-btn{font:inherit;font-size:14px;padding:5px 12px;border-radius:999px;border:1px solid #e8c49b;background:#fff;color:#7a4520;cursor:pointer}
#bb-dlg .bb-btn.on{background:#f08a2c;border-color:#f08a2c;color:#fff}
#bb-dlg .bb-btn.p{background:#f08a2c;border-color:#c8681f;color:#fff}
#bb-dlg .bb-btn:disabled{opacity:.45;cursor:default}
#bb-dlg .bb-row{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
#bb-dlg select,#bb-dlg input[type=text],#bb-dlg input[type=number]{font:inherit;font-size:14px;padding:5px 8px;border:1px solid #e0b98a;border-radius:10px;background:#fff;color:#5a3a1a}
#bb-dlg .bb-search{width:100%;box-sizing:border-box;padding:8px 12px!important;border-width:2px!important}
#bb-dlg .bb-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px;margin-top:8px}
#bb-dlg .bb-it{display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid #f1d2ad;border-radius:10px;background:#fff}
#bb-dlg .bb-it img{width:36px;height:36px;object-fit:contain;image-rendering:pixelated;flex:none}
#bb-dlg .bb-it .nm{flex:1;min-width:0;font-size:13px;line-height:1.35}
#bb-dlg .bb-it .nm small{display:block;color:#9a6a3a}
#bb-dlg .bb-it .pr{text-align:right;font-size:13px;white-space:nowrap}
#bb-dlg .bb-note{color:#9a6a3a;font-size:13px;margin:6px 0}
#bb-dlg .bb-kafra{font-size:15px;margin-bottom:6px}
#bb-tip{position:fixed;z-index:2147483600;pointer-events:none;max-width:340px}
.bb-jtab{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:6px 4px}
.bb-jtab th{padding:6px;border-radius:8px;font-weight:700;color:#4a3320}
.bb-jtab td{vertical-align:middle;padding:0}
.bb-jtab tr.gtop td{border-top:2px solid #f1d2ad;padding-top:6px}
.bb-jtab .r1{background:#ffe2c2}.bb-jtab .r2{background:#dcf2d2}.bb-jtab .r3{background:#e9e0fb}.bb-jtab .r4{background:#ffdcea}
.bb-jn .ji{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#fff;border:1px solid #f1d2ad;font-size:12px;color:#a24f0c}
.bb-jn{display:block;width:100%;padding:5px 8px;border:1px solid #e8c49b;border-radius:10px;color:#4a3320;font:inherit;font-size:13px;cursor:pointer;text-align:left}
.bb-jn .jt{display:flex;align-items:center;gap:6px;font-weight:700}.bb-jn .jt img{width:24px;height:24px;object-fit:contain}
.bb-jn .sk{display:flex;flex-wrap:wrap;gap:2px;margin-top:4px}.bb-jn .sk img{width:20px;height:20px;border-radius:4px;background:#fff;border:1px solid #f1d2ad}
.bb-jn.mine{border:2px solid #e0761d;box-shadow:0 0 0 2px #ffd3a6}.bb-jn.sel{outline:2px dashed #c25e10}
.bb-jinfo{padding:8px 12px;border-radius:12px;border:1px solid #f1d2ad;font-size:13px;line-height:1.5;margin-bottom:8px}
.bb-jinfo .sks{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:6px;margin-top:6px}
.bb-jinfo .sks div{display:flex;gap:6px;align-items:flex-start;background:#fff;border:1px solid #f1d2ad;border-radius:8px;padding:5px}
.bb-jinfo .sks img{width:28px;height:28px;flex:none}
#bb-jobtree-btn{margin-left:8px}
.diff-row:has(.bb-num){grid-template-columns:1fr 110px 44px 76px}
.diff-row input.bb-num{grid-column:4!important;grid-row:1!important;width:76px;padding:3px 5px;border:1px solid #e0b98a;border-radius:8px;background:#fffaf2;color:#5a3a1a;font:inherit;font-size:13px;text-align:center}
#cp-inv-skills,#shop-skills{display:none!important}
.bb-search-inv{display:block;width:100%;box-sizing:border-box;margin:4px 0 8px;padding:6px 10px;border:1px solid #c9d3ee;border-radius:10px;font:inherit;font-size:14px;background:#fff;color:#2c3a66}
#bb-feed{position:fixed;left:12px;bottom:150px;z-index:40;width:260px;max-height:42vh;overflow:auto;background:rgba(255,250,243,.93);border:2px solid #f3b878;border-radius:12px;padding:6px 8px;font:13px "Microsoft JhengHei",sans-serif;color:#4a3320;pointer-events:auto}
#bb-feed .bb-fh{font-weight:700;color:#a24f0c;margin-bottom:4px}
#bb-feed .bb-fd{display:flex;align-items:center;gap:6px;padding:2px 4px;border-radius:8px;margin:2px 0}
#bb-feed .bb-fd img{width:24px;height:24px;object-fit:contain}
#bb-feed .bb-fd span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#bb-feed .bb-fd span.bb-tag{flex:none}
#bb-feed .bb-fd i{font-style:normal;color:#8a6a4a;font-size:12px}
#bb-feed .bb-fd b.bb-n{flex:none;color:#a24f0c;font-size:13px}
#bb-feed .bb-fd.mvp{background:#ffe3e3;border:1px solid #e03131}
#bb-feed .bb-fd.boss{background:#ece5ff;border:1px solid #7048e8}
#bb-feed .bb-fd.mini{background:#fff1db;border:1px solid #f08c00}
#bb-bagcount{margin:4px 0;color:#a24f0c;font-size:13px;font-weight:700}
`;
document.head.appendChild(css);

// ---------- 共用對話框 ----------
function dlg(title, html) {
  close();
  const w = document.createElement("div"); w.id = "bb-dlg";
  w.innerHTML = `<div class="bb-box"><div class="bb-head"><span>${esc(title)}</span><button type="button" data-x>關閉</button></div><div class="bb-body">${html}</div></div>`;
  w.addEventListener("click", e => { if (e.target === w || e.target.closest("[data-x]")) close(); });
  for (const ev of ["keydown", "keyup", "keypress"]) w.addEventListener(ev, e => { if (e.key === "Escape") close(); e.stopPropagation(); }, true);
  document.body.appendChild(w);
  return w.querySelector(".bb-body");
}
function close() { const d = document.getElementById("bb-dlg"); d?.remove(); hideTip(); if (d?.dataset.wh) whReopen(); }
function toast(msg) {
  const t = document.createElement("div");
  t.textContent = msg; t.style.cssText = "position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:2147483646;background:#fff6ea;color:#7a4520;border:2px solid #f3b878;border-radius:12px;padding:10px 18px;font:15px 'Microsoft JhengHei',sans-serif;box-shadow:0 6px 18px rgba(160,90,20,.2)";
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}

// ---------- 首領／MVP／小王 ----------
let markCache = null;
function marks() {
  if (markCache) return markCache;
  const g = G(); if (!g) return {gear: {}, card: {}};
  const rank = b => b === "mvp" ? 3 : b === "mini" ? 2 : b ? 1 : 0;
  const gear = {}, card = {};
  for (const [mon, list] of Object.entries(g.qi || {})) {
    const m = g.Xe[mon] || g.Xe[mon.replace(/_t$/, "")]; const r = rank(m && m.boss); if (!r) continue;
    for (const d of list) if (g.Ae[d.id] && (gear[d.id] || 0) < r) gear[d.id] = r;
  }
  for (const [id, c] of Object.entries(g.Zt || {})) { const m = c.monster && g.Xe[c.monster]; const r = rank(m && m.boss); if (r) card[id] = r; }
  return markCache = {gear, card};
}
const MARK = ["", "boss", "mini", "mvp"], MARK_ZH = ["", "首領", "小王", "MVP"];
function markOf(itemId, cardId) { const M = marks(); return cardId ? M.card[cardId % 1e6] || 0 : M.gear[itemId] || 0; }
globalThis.bbMark = (itemId, cardId) => { const r = markOf(itemId, cardId); return r ? `<span class="bb-mark ${MARK[r]}">${MARK_ZH[r]}</span>` : ""; };
const tagOf = (itemId, cardId) => { const r = markOf(itemId, cardId); return r ? `<span class="bb-tag ${MARK[r]}">${MARK_ZH[r]}</span>` : ""; };

// ---------- 帳號倉庫資料（存在瀏覽器的資料庫，不受 5MB 限制） ----------
const DB = "bearbao-store", STORE = "kv";
let dbp = null;
function db() { return dbp ??= new Promise((ok, bad) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error); }); }
async function kvGet(k) { const d = await db(); return new Promise(ok => { const r = d.transaction(STORE).objectStore(STORE).get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(undefined); }); }
async function kvSet(k, v) { const d = await db(); return new Promise(ok => { const t = d.transaction(STORE, "readwrite"); t.objectStore(STORE).put(v, k); t.oncomplete = () => ok(true); t.onerror = () => ok(false); }); }
const data = {wh: null, auc: null};
async function loadData() {
  data.wh = (await kvGet("wh")) || {pages: {}};
  data.auc = (await kvGet("auc")) || {day: "", list: [], mine: []};
}
const saveWh = () => kvSet("wh", data.wh);
const saveAuc = () => kvSet("auc", data.auc);
const ready = loadData();

function stash() { return G().Pt(); }
function putStash(s) { const g = G(); g.Yo(s); const c = g.cur(); if (c) try { g.YI(c); } catch {} }
function curChar() { try { return G().cur(); } catch { return null; } }
function isEquipped(uid) { const c = curChar(); return !!c && Object.values(c.equipped || {}).includes(uid); }
function anyEquipped(uid) { try { return (G().st && JSON.parse(localStorage.getItem("ro-survivors.characters.v1") || "[]")).some(ch => Object.values(ch.equipped || {}).includes(uid)); } catch { return isEquipped(uid); } }
function inRun() { const r = document.getElementById("hud"); return !!(r && !r.classList.contains("hidden") && r.offsetParent); }

// ---------- 背包 500 格：超過自動放進倉庫 ----------
function bagOverflow() {
  if (!G() || !data.wh || inRun()) return;
  const s = stash(); const bag = s.inventory.filter(i => !i.owner);
  if (bag.length <= BAG_MAX) return;
  let over = bag.length - BAG_MAX; const move = [];
  // 從最舊的開始放進倉庫，剛撿到的（新的）留在背包
  for (const pass of [0, 1]) for (let i = 0; i < s.inventory.length && over > 0; i++) {
    const it = s.inventory[i]; if (it.owner || anyEquipped(it.uid) || it.safe || move.includes(it)) continue;
    if (pass === 0 && (it.isNew || (it.quality || 0) >= 4)) continue;
    move.push(it); over--;
  }
  const placed = whPut(move); if (!placed.length) return;
  const ids = new Set(placed.map(i => i.uid));
  s.inventory = s.inventory.filter(i => !ids.has(i.uid)); putStash(s); saveWh();
  toast(`背包超過 ${BAG_MAX} 格，最舊的 ${placed.length} 件已自動放進倉庫`);
}
function whPut(items) {
  const placed = [];
  for (let p = 1; p <= WH_PAGES && items.length; p++) {
    const a = data.wh.pages[p] ||= [];
    while (a.length < WH_PAGE && items.length) { const it = items.shift(); a.push(it); placed.push(it); }
  }
  return placed;
}
function bagWhBtn(b) {
  if (b.querySelector("button")) return;
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "ro-btn small"; btn.textContent = "倉庫"; btn.style.marginLeft = "10px";
  btn.onclick = () => { whBack = true; document.getElementById("cp-back")?.click(); setTimeout(warehouse, 150); };
  b.appendChild(btn);
}
let whBack = false;
function whReopen() { if (!whBack) return; whBack = false; setTimeout(() => { document.getElementById("lobby-char")?.click(); setTimeout(() => document.querySelector('#charpanel [data-tab="inv"]')?.click(), 400); }, 100); }
function bagCount() { const el = document.getElementById("cp-tab-inv") || document.querySelector("#charpanel .inv-grid")?.parentNode; if (!el || el.classList.contains("hidden") || !G()) return; let b = document.getElementById("bb-bagcount"); if (!b) { b = document.createElement("div"); b.id = "bb-bagcount"; el.prepend(b); } const n = stash().inventory.filter(i => !i.owner).length; const t = `背包 ${fmt(n)} / ${BAG_MAX} 格`; let sp = b.querySelector("span"); if (!sp) { b.textContent = ""; sp = document.createElement("span"); b.appendChild(sp); } if (sp.textContent !== t) sp.textContent = t; bagWhBtn(b); }

// ---------- 物品說明（滑過或點一下） ----------
let tip = null;
function showTip(html, x, y) { if (!html) return; tip ??= Object.assign(document.createElement("div"), {id: "bb-tip"}); tip.className = "tooltip"; tip.innerHTML = html; document.body.appendChild(tip); const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.min(innerWidth - w - 8, x + 14) + "px"; tip.style.top = Math.min(innerHeight - h - 8, y + 14) + "px"; tip.style.display = "block"; }
function hideTip() { if (tip) tip.style.display = "none"; }
function bindTips(root, lookup) {
  root.querySelectorAll("[data-tip]").forEach(el => {
    const html = () => lookup(el.dataset.tip);
    el.addEventListener("mouseenter", e => showTip(html(), e.clientX, e.clientY));
    el.addEventListener("mousemove", e => tip && tip.style.display === "block" && showTip(html(), e.clientX, e.clientY));
    el.addEventListener("mouseleave", hideTip);
  });
}
const itemTip = it => { try { return G().gl(it, "", curChar()); } catch { return ""; } };
const cardTip = id => { try { return G().rd(+id); } catch { return ""; } };
function gsItem(it) { try { const c = curChar(); return Math.round(G().Xo(it, c ? c.job : "novice", c) || 0); } catch { return 0; } }
function gsCard(id) { try { const c = curChar(); return Math.round(G().Wl(+id, c ? c.job : "novice") || 0); } catch { return 0; } }
const fxCache = {};
function cardFx(id) {
  if (fxCache[id] !== undefined) return fxCache[id];
  const d = document.createElement("div"); d.innerHTML = cardTip(id);
  const box = d.querySelector(".tip-item > div") || d; box.querySelector("b")?.remove();
  const lines = []; for (const el of box.children) { const parts = el.children.length ? [...el.children].map(x => x.textContent.replace(/\s+/g, " ").trim()).filter(Boolean) : [el.textContent.replace(/\s+/g, " ").trim()]; const t = parts.join("、").replace(/^插入:\s*/, "插槽："); if (t && !/同名卡片效果只計一次/.test(t)) lines.push(t); }
  if (!lines.length) { const t = box.textContent.replace(/\s+/g, " ").trim(); if (t) lines.push(t); }
  return fxCache[id] = lines.join("　");
}
const itemName = it => { try { return G().ea(it); } catch { return G().kt(it.itemId); } };

// ---------- 篩選（跟背包一樣，技能項目不放） ----------
const CATS = [["all", "全部"], ["gear", "裝備"], ["card", "卡片"], ["mat", "材料／轉蛋代幣"], ["egg", "寵物蛋"], ["cos", "時裝"], ["use", "消耗品"]];
const SLOTS = [["all", "全部"], ["weapon", "武器"], ["head", "頭部"], ["armor", "鎧甲"], ["shield", "盾牌"], ["garment", "披肩"], ["shoes", "鞋子"], ["acc", "飾品"]];
const slotGroup = s => s?.startsWith("head") ? "head" : s;
function filterBar(F) {
  const chips = (list, key) => list.map(([v, n]) => `<button class="bb-btn${F[key] === v ? " on" : ""}" data-f="${key}" data-v="${v}">${n}</button>`).join("");
  const q = [["all", "全部品質"], ...QN.map((n, i) => [String(i), `<span style="color:${QC[i]}">●</span> ${n}`])];
  return `<input class="bb-search" type="text" data-search placeholder="搜尋名稱、詞綴、卡片…（空白隔開＝都要符合）" value="${esc(F.q)}">
  <div class="bb-row">${chips(CATS, "cat")}</div>
  ${F.cat === "gear" || F.cat === "all" ? `<div class="bb-row">${chips(SLOTS, "slot")}</div><div class="bb-row">${chips(q, "qual")}</div>` : ""}
  <div class="bb-row">
    <select data-sel="tier"><option value="all">全部 Tier</option>${Array.from({length: 201}, (_, t) => t).map(t => `<option value="${t}"${String(F.tier) === String(t) ? " selected" : ""}>Tier ${t}</option>`).join("")}</select>
    <select data-sel="aff"><option value="all">全部詞綴</option>${(F.affs || []).map(a => `<option value="${esc(a)}"${F.aff === a ? " selected" : ""}>${esc(a)}</option>`).join("")}</select>
    <select data-sel="affk"><option value="all">全部詞綴種類</option><optgroup label="一般詞綴有">${(F.kinds || []).map(a => `<option value="${esc(a)}"${F.affk === a ? " selected" : ""}>${esc(a)}</option>`).join("")}</optgroup><optgroup label="其他"><option value="無詞綴"${F.affk === "無詞綴" ? " selected" : ""}>沒有詞綴</option></optgroup></select>
    <select data-sel="sort">${[["asc", "價格低→高"], ["desc", "價格高→低"], ["gs", "戰力高→低"], ["up", "比身上強最多"], ["new", "最新上架"], ["end", "快結束"]].map(([v, n]) => `<option value="${v}"${F.sort === v ? " selected" : ""}>${n}</option>`).join("")}</select>
    <label class="bb-btn" style="border-radius:10px"><input type="checkbox" data-usable${F.usable ? " checked" : ""}> 只顯示我能用的</label>
  </div>`;
}
function affText(it) { try { return G().collectionAffix ? "" : (it.affixes || []).map(a => typeof a === "string" ? a : a.name || a.id || "").join(" "); } catch { return ""; } }
function affList(it) { const t = itemTip(it); const m = []; const div = document.createElement("div"); div.innerHTML = t; div.querySelectorAll(".tip-affix,.affix,li").forEach(e => m.push(e.textContent.trim())); return m.filter(Boolean); }
function matches(F, e) {
  // e: {kind, item?, card?, name, price}
  if (F.cat !== "all" && e.kind !== F.cat) return false;
  if (e.kind === "gear") {
    const d = G().Ae[e.item.itemId] || {};
    if (F.slot !== "all" && slotGroup(d.slot) !== F.slot) return false;
    if (F.qual !== "all" && String(e.item.quality || 0) !== F.qual) return false;
    if (F.tier !== "all" && String(e.item.tier ?? 1) !== String(F.tier)) return false;
    if (F.affk === "無詞綴" && (e.item.affixes || []).length) return false;
    if (F.affk !== "all" && F.affk !== "無詞綴" && !e.affs.some(a => affKind(a) === F.affk)) return false;
    if (F.aff !== "all" && !e.affs.includes(F.aff)) return false;
    if (F.usable) { const c = curChar(); if (c && !G().Ao(c, d)) return false; }
  } else if (F.slot !== "all" || F.qual !== "all" || F.tier !== "all" || F.aff !== "all" || F.affk !== "all") return false;
  if (F.q.trim()) { const hay = (e.name + " " + e.affs.join(" ") + " " + (e.extra || "")).toLowerCase(); if (!F.q.toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.includes(w))) return false; }
  return true;
}
function bindFilters(body, F, redraw) {
  body.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { F[b.dataset.f] = b.dataset.v; if (b.dataset.f === "cat" && b.dataset.v !== "gear" && b.dataset.v !== "all") { F.slot = "all"; F.qual = "all"; } redraw(); });
  body.querySelectorAll("[data-sel]").forEach(s => s.onchange = () => { F[s.dataset.sel] = s.value; redraw(); });
  const u = body.querySelector("[data-usable]"); if (u) u.onchange = () => { F.usable = u.checked; redraw(); };
  const q = body.querySelector("[data-search]"); if (q) { q.oninput = () => { F.q = q.value; clearTimeout(q._t); q._t = setTimeout(() => redraw(true), 250); }; }
}
const newF = () => ({q: "", cat: "all", slot: "all", qual: "all", tier: "all", aff: "all", affk: "all", sort: "asc", usable: false, affs: []});

// ---------- 拍賣所 ----------
const AUC_N = 360, AUC_MAX = 100000;
const STAT = {STR: "力量", AGI: "敏捷", VIT: "體力", INT: "智力", DEX: "靈巧", LUK: "幸運"};
function affKind(a) { let t = String(a).replace(/[★☆]/g, "").replace(/[+\-−]?\d+(\.\d+)?%?/g, "").replace(/\s+/g, " ").trim(); t = STAT[t.toUpperCase()] || t; return t.replace(/^[:：、,\s]+|[:：、,\s]+$/g, ""); }
function kindsOf(entries) { const k = new Set(); entries.forEach(e => e.affs.forEach(a => { const x = affKind(a); if (x) k.add(x); })); const order = Object.values(STAT); return [...k].sort((a, b) => { const ia = order.indexOf(a), ib = order.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, "zh-Hant"); }); }
function equippedGs() { const c = curChar(), m = {}; if (!c) return m; const inv = stash().inventory; for (const uid of Object.values(c.equipped || {})) { const it = inv.find(i => i.uid === uid); if (!it) continue; const sl = (G().Ae[it.itemId] || {}).slot; const v = gsItem(it); m[sl] = m[sl] === undefined ? v : Math.min(m[sl], v); } return m; }
function gain(e, eq) { if (e.kind !== "gear") return -1e9; const sl = (G().Ae[e.item.itemId] || {}).slot; return gsItem(e.item) - (eq[sl] || 0); }
function endOf(e) { if (e.sellAt) return e.sellAt; if (e.ends) return e.ends; let h = 0; for (const ch of String(e.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const m = /^a(\d{4}-\d{2}-\d{2})/.exec(String(e.id)); const d0 = new Date((m ? m[1] : today()) + "T00:00:00+08:00").getTime(); return d0 + 24 * 3600e3 + (h % (24 * 60)) * 60e3; }
function leftText(t) { const m = Math.max(0, Math.round((t - Date.now()) / 60e3)); return m >= 60 ? `剩 ${Math.floor(m / 60)} 小時 ${m % 60} 分` : `剩 ${m} 分`; }
function sortEntries(list, F) {
  const gsOf = e => e.kind === "gear" ? gsItem(e.item) : gsCard(e.card);
  const eq = F.sort === "up" ? equippedGs() : null;
  const f = {desc: (a, b) => b.price - a.price, gs: (a, b) => gsOf(b) - gsOf(a), up: (a, b) => gain(b, eq) - gain(a, eq), new: (a, b) => String(b.id).localeCompare(String(a.id)), end: (a, b) => endOf(a) - endOf(b)}[F.sort] || ((a, b) => a.price - b.price);
  return list.sort(f);
}
function today() { const d = new Date(Date.now() + 8 * 3600e3); return d.toISOString().slice(0, 10); }
function rng(seed) { let h = 2166136261; for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
function genAuction() {
  const g = G(), slot = Math.floor((Date.now() + 8 * 3600e3) / (3 * 3600e3)), day = today() + "-" + (slot % 8); if (data.auc.slot === slot && data.auc.list.length) return;
  const r = rng("bearbao-auc-" + slot), gearIds = Object.values(g.Ae).filter(d => !d.starter).map(d => d.id), cardIds = Object.keys(g.Zt).map(Number).filter(id => !BB_CARDS.includes(id % 1e6));
  const jobs = ["swordsman", "mage", "archer", "acolyte", "thief", "merchant"], names = ["阿光", "小美", "波利獵人", "金苔蘚", "米勒", "凱特", "露娜", "雷歐", "小熊", "阿呆", "風之子", "夜貓"];
  const list = (data.auc.list || []).filter(l => !l.bought);
  for (let i = 0; i < AUC_N; i++) {
    const who = names[Math.floor(r() * names.length)];
    if (r() < 0.75) {
      const id = gearIds[Math.floor(r() * gearIds.length)], qr = r(), quality = qr < .45 ? 0 : qr < .75 ? 1 : qr < .9 ? 2 : qr < .98 ? 3 : 4, tier = 1 + Math.floor(r() * 5);
      const job = jobs[Math.floor(r() * jobs.length)];
      let affixes = []; try { affixes = g.Sh(quality, tier, id, job) || []; } catch {}
      const item = {...g.Lh(id, g.ig(id, quality)), quality, affixes, tier, ilvl: tier * 10};
      let base = 100; try { base = g.Kd(item) || 100; } catch {}
      list.push({id: "a" + day + "-" + slot + "-" + i, ends: 0, kind: "gear", item, price: Math.round(base * (3 + r() * 9)), who});
    } else {
      const card = cardIds[Math.floor(r() * cardIds.length)]; let base = 200; try { base = g.Vd(card) || 200; } catch {}
      list.push({id: "a" + day + "-" + slot + "-" + i, ends: 0, kind: "card", card, price: Math.round(base * (3 + r() * 9)), who});
    }
  }
  if (list.length > AUC_MAX) list.splice(0, list.length - AUC_MAX);
  data.auc.slot = slot; data.auc.day = day; data.auc.list = list; saveAuc();
}
function aucEntry(l) {
  if (l.kind === "card") { const n = G().jt(l.card); return {...l, name: n, affs: [], extra: cardFx(l.card), icon: G().menuCard(l.card)}; }
  return {...l, name: itemName(l.item), affs: affList(l.item), icon: G().Ee(l.item.itemId)};
}
function settleMine() {
  // AI 冒險者會買走你上架的東西（上架後 3～40 分鐘）
  const now = Date.now(); let got = 0, n = 0;
  for (const m of data.auc.mine) if (!m.sold && now >= m.sellAt) { m.sold = now; got += m.price; n++; }
  if (n) { const s = stash(); s.kafra = (s.kafra || 0) + got; putStash(s); saveAuc(); toast(`拍賣成交 ${n} 件，收到 ${fmt(got)} 卡普拉點數`); }
}
let aucTab = "browse", aucF = newF(), aucPage = 0;
async function auction() {
  await ready; if (!G()) return; genAuction(); settleMine();
  const body = dlg("拍賣所（市場篩選照背包）", "");
  const draw = (keepFocus) => {
    const s = stash();
    let entries;
    if (aucTab === "browse") entries = data.auc.list.filter(l => !l.bought).map(aucEntry);
    else if (aucTab === "sell") entries = s.inventory.filter(i => !i.owner && !anyEquipped(i.uid)).map(it => { let base = 100; try { base = G().Kd(it) || 100; } catch {} return {id: it.uid, kind: "gear", item: it, price: base * 5, name: itemName(it), affs: affList(it), icon: G().Ee(it.itemId)}; })
      .concat(Object.entries(s.cards || {}).filter(([, n]) => n > 0).map(([id, n]) => { let base = 200; try { base = G().Vd(+id) || 200; } catch {} return {id: "c" + id, kind: "card", card: +id, qty: n, price: base * 5, name: G().jt(+id), affs: [], icon: G().menuCard(+id)}; }));
    else entries = data.auc.mine.map(m => m.kind === "card" ? {...m, name: G().jt(m.card), affs: [], icon: G().menuCard(m.card)} : {...m, name: itemName(m.item), affs: affList(m.item), icon: G().Ee(m.item.itemId)});
    const allAffs = new Set(); entries.forEach(e => e.affs.forEach(a => allAffs.add(a))); aucF.affs = [...allAffs].sort(); aucF.kinds = kindsOf(entries);
    let shown = entries.filter(e => matches(aucF, e));
    sortEntries(shown, aucF);
    const per = 120, pages = Math.max(1, Math.ceil(shown.length / per)); if (aucPage >= pages) aucPage = 0;
    const view = shown.slice(aucPage * per, aucPage * per + per);
    const tabs = [["browse", "瀏覽"], ["sell", "上架"], ["mine", "我的拍賣"]].map(([v, n]) => `<button class="bb-btn${aucTab === v ? " on" : ""}" data-tab="${v}">${n}</button>`).join("");
    const row = e => {
      const q = e.kind === "gear" ? e.item.quality || 0 : 0, color = e.kind === "gear" ? QC[q] : "#7a4520";
      const gs = e.kind === "gear" ? gsItem(e.item) : gsCard(e.card);
    const sub = e.kind === "gear" ? `${QN[q]} · Tier ${e.item.tier ?? 1}${e.affs.length ? " · " + esc(e.affs.slice(0, 2).join("、")) : ""}` : `卡片${e.qty ? " × " + e.qty : ""}`;
    const fx = e.kind === "card" ? `<span class="fx">${esc(cardFx(e.card))}</span>` : "";
      const tipKey = e.kind === "card" ? "c" + e.card : "i" + e.id;
      let act = "";
      if (aucTab === "browse") act = `<button class="bb-btn p" data-buy="${e.id}"${(s.kafra || 0) < e.price ? " disabled" : ""}>買</button>`;
      else if (aucTab === "sell") act = `<input type="number" min="1" value="${Math.round(e.price)}" data-price="${e.id}" style="width:96px"><button class="bb-btn p" data-sell="${e.id}">上架</button>`;
      else act = e.sold ? `<b style="color:#2f9e44">已售出</b>` : `<button class="bb-btn" data-cancel="${e.id}">下架</button>`;
      return `<div class="bb-it"><img src="${e.icon}" alt="" data-tip="${tipKey}"><div class="nm" data-tip="${tipKey}"><b style="color:${color}">${esc(e.name)}</b><span class="bb-gsb">GS ${fmt(gs)}</span>${tagOf(e.kind === "gear" ? e.item.itemId : 0, e.kind === "card" ? e.card : 0)}${fx}<small>${sub}${aucTab === "browse" ? " · 賣家 " + esc(e.who) : aucTab === "mine" && !e.sold ? " · " + leftText(endOf(e)) : ""}</small></div><div class="pr">${aucTab === "sell" ? "" : fmt(e.price) + " 點<br>"}${act}</div></div>`;
    };
    const pager = pages > 1 ? `<div class="bb-row"><button class="bb-btn" data-pg="-1"${aucPage ? "" : " disabled"}>上一頁</button><span class="bb-note">第 ${aucPage + 1} / ${pages} 頁</span><button class="bb-btn" data-pg="1"${aucPage < pages - 1 ? "" : " disabled"}>下一頁</button></div>` : "";
    body.innerHTML = `<div class="bb-kafra">卡普拉點數 <b>${fmt(s.kafra)}</b></div><div class="bb-row">${tabs}</div>${filterBar(aucF)}
      <div class="bb-note">符合 ${fmt(shown.length)} / 全部 ${fmt(entries.length)}${aucTab === "browse" ? "　每天台灣時間 0 點換一批" : aucTab === "sell" ? "　上架後 AI 冒險者 3～40 分鐘內會買走" : ""}</div>
      ${pager}<div class="bb-list">${view.map(row).join("") || '<div class="bb-note">沒有符合的東西。</div>'}</div>${pager}`;
    const look = {}; view.forEach(e => { look[e.kind === "card" ? "c" + e.card : "i" + e.id] = e; });
    bindTips(body, k => { const e = look[k]; return !e ? "" : e.kind === "card" ? cardTip(e.card) : itemTip(e.item); });
    bindFilters(body, aucF, () => { aucPage = 0; draw(true); });
    body.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { aucTab = b.dataset.tab; aucPage = 0; draw(); });
    body.querySelectorAll("[data-pg]").forEach(b => b.onclick = () => { aucPage += +b.dataset.pg; draw(); });
    body.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => {
      const l = data.auc.list.find(x => x.id === b.dataset.buy); const st = stash(); if (!l || l.bought || (st.kafra || 0) < l.price) return;
      st.kafra -= l.price;
      if (l.kind === "card") st.cards[l.card] = (st.cards[l.card] || 0) + 1;
      else st.inventory.push({...l.item, uid: G().Lh(l.item.itemId).uid, isNew: true});
      l.bought = true; putStash(st); saveAuc(); toast(`買到了：${l.kind === "card" ? G().jt(l.card) : itemName(l.item)}`); draw(); setTimeout(bagOverflow, 300);
    });
    body.querySelectorAll("[data-sell]").forEach(b => b.onclick = () => {
      const id = b.dataset.sell, price = Math.max(1, Math.round(+body.querySelector(`[data-price="${CSS.escape(id)}"]`).value || 0)), st = stash();
      const sellAt = Date.now() + (3 + Math.random() * 37) * 60e3;
      if (id.startsWith("c") && !st.inventory.some(i => i.uid === id)) { const card = +id.slice(1); if (!(st.cards[card] > 0)) return; st.cards[card]--; if (!st.cards[card]) delete st.cards[card]; data.auc.mine.push({id: "m" + Date.now() + Math.random().toString(36).slice(2, 6), kind: "card", card, price, sellAt}); }
      else { const it = st.inventory.find(i => i.uid === id); if (!it || anyEquipped(it.uid)) return; st.inventory = st.inventory.filter(i => i.uid !== id); data.auc.mine.push({id: "m" + Date.now() + Math.random().toString(36).slice(2, 6), kind: "gear", item: it, price, sellAt}); }
      putStash(st); saveAuc(); toast("已上架"); draw();
    });
    body.querySelectorAll("[data-cancel]").forEach(b => b.onclick = () => {
      const i = data.auc.mine.findIndex(m => m.id === b.dataset.cancel); if (i < 0 || data.auc.mine[i].sold) return;
      const m = data.auc.mine.splice(i, 1)[0], st = stash();
      if (m.kind === "card") st.cards[m.card] = (st.cards[m.card] || 0) + 1; else st.inventory.push(m.item);
      putStash(st); saveAuc(); toast("已下架，放回背包"); draw();
    });
    if (keepFocus) { const q = body.querySelector("[data-search]"); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
  };
  draw();
}

// ---------- 倉庫 50 頁 × 500 格 ----------
let whPage = 1, whF = newF();
async function warehouse() {
  await ready; if (!G()) return;
  const body = dlg("倉庫", ""); body.closest("#bb-dlg").dataset.wh = "1";
  const draw = (keepFocus) => {
    const s = stash(), page = data.wh.pages[whPage] || [], total = Object.values(data.wh.pages).reduce((a, p) => a + p.length, 0);
    const bag = s.inventory.filter(i => !i.owner);
    const ent = it => ({id: it.uid, kind: "gear", item: it, price: 0, name: itemName(it), affs: affList(it), icon: G().Ee(it.itemId)});
    const pe = page.map(ent), be = bag.filter(i => !anyEquipped(i.uid)).map(ent);
    const allAffs = new Set(); pe.concat(be).forEach(e => e.affs.forEach(a => allAffs.add(a))); whF.affs = [...allAffs].sort(); whF.kinds = kindsOf(pe.concat(be));
    const ps = sortEntries(pe.filter(e => matches(whF, e)), whF), bs = sortEntries(be.filter(e => matches(whF, e)), whF);
    const opts = Array.from({length: WH_PAGES}, (_, i) => i + 1).map(p => `<option value="${p}"${p === whPage ? " selected" : ""}>第 ${p} 頁（${(data.wh.pages[p] || []).length} / ${WH_PAGE}）</option>`).join("");
    const row = (e, act) => { const q = e.item.quality || 0; return `<div class="bb-it"><img src="${e.icon}" alt="" data-tip="${e.id}"><div class="nm" data-tip="${e.id}"><b style="color:${QC[q]}">${esc(e.name)}</b><span class="bb-gsb">GS ${fmt(gsItem(e.item))}</span>${tagOf(e.item.itemId, 0)}<small>${QN[q]} · Tier ${e.item.tier ?? 1}${e.affs.length ? " · " + esc(e.affs.slice(0, 2).join("、")) : ""}</small></div><div class="pr">${act}</div></div>`; };
    body.innerHTML = `<div class="bb-row"><select data-page>${opts}</select><span class="bb-note">倉庫共 ${fmt(total)} / ${fmt(WH_PAGES * WH_PAGE)} 格　背包 ${fmt(bag.length)} / ${BAG_MAX} 格</span>
      <button class="bb-btn" data-all-out>這頁全部拿出來</button><button class="bb-btn" data-all-in>符合的全部放進這頁</button></div>${filterBar({...whF, cat: whF.cat})}
      <h4 style="margin:10px 0 4px">倉庫第 ${whPage} 頁（符合 ${ps.length} / ${pe.length}）</h4><div class="bb-list">${ps.map(e => row(e, `<button class="bb-btn p" data-out="${e.id}">拿出</button>`)).join("") || '<div class="bb-note">這頁沒有符合的東西。</div>'}</div>
      <h4 style="margin:14px 0 4px">背包（符合 ${bs.length} / ${be.length}，穿在身上的不列）</h4><div class="bb-list">${bs.map(e => row(e, `<button class="bb-btn" data-in="${e.id}">放進倉庫</button>`)).join("") || '<div class="bb-note">背包沒有符合的東西。</div>'}</div>`;
    const look = {}; pe.concat(be).forEach(e => look[e.id] = e);
    bindTips(body, k => look[k] ? itemTip(look[k].item) : "");
    bindFilters(body, whF, () => draw(true));
    body.querySelector("[data-page]").onchange = e => { whPage = +e.target.value; draw(); };
    const out = uids => { const st = stash(), set = new Set(uids); const pg = data.wh.pages[whPage] || []; const room = BAG_MAX - st.inventory.filter(i => !i.owner).length; const take = pg.filter(i => set.has(i.uid)).slice(0, Math.max(0, room)); if (!take.length) { toast(`背包已滿 ${BAG_MAX} 格`); return; } const tk = new Set(take.map(i => i.uid)); data.wh.pages[whPage] = pg.filter(i => !tk.has(i.uid)); st.inventory.push(...take); putStash(st); saveWh(); draw(); };
    const put = uids => { const st = stash(), set = new Set(uids); const pg = data.wh.pages[whPage] ||= []; const room = WH_PAGE - pg.length; const move = st.inventory.filter(i => set.has(i.uid) && !i.owner && !anyEquipped(i.uid)).slice(0, Math.max(0, room)); if (!move.length) { toast("這頁已滿，換一頁"); return; } const mv = new Set(move.map(i => i.uid)); pg.push(...move); st.inventory = st.inventory.filter(i => !mv.has(i.uid)); putStash(st); saveWh(); draw(); };
    body.querySelectorAll("[data-out]").forEach(b => b.onclick = () => out([b.dataset.out]));
    body.querySelectorAll("[data-in]").forEach(b => b.onclick = () => put([b.dataset.in]));
    body.querySelector("[data-all-out]").onclick = () => out(ps.map(e => e.id));
    body.querySelector("[data-all-in]").onclick = () => put(bs.map(e => e.id));
    if (keepFocus) { const q = body.querySelector("[data-search]"); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
  };
  draw();
}

// ---------- 職業樹（角色選擇頁） ----------
const TIER = ["", "一轉", "二轉", "三轉", "四轉"];
function jobIcon(j) { const g = G(); if (j.rank === 2) return g.re.icons.get("job_" + j.id) || ""; if (j.rank >= 3) return ""; const s = g.we[j.start]; return (s && g.re.icons.get(s.icon)) || ""; }
function skillsOf(j) {
  const g = G();
  const ids = j.rank >= 3 ? (window.bbDp?.[j.id] || []) : (g.Rc[j.id] ?? g.ug[j.id] ?? []);
  return ids.filter(id => g.we[id]).map(id => { const s = g.we[id]; let desc = ""; try { desc = typeof s.desc === "function" ? s.desc(1) : s.desc || ""; } catch {} return {name: s.name, desc, icon: g.re.icons.get(s.icon) || ""}; });
}
function jobName(j, gender = "m") { try { return G().La(j, gender); } catch { return j.name || j.id; } }
function allJobs() {
  const g = G(); const J = [];
  for (const b of g.Wt) J.push({...b, rank: 1, name: jobName(b)});
  for (const p of g.za) J.push({...p, rank: 2, name: jobName(p), nameF: p.nameF ? jobName(p, "f") : ""});
  for (const L of [window.RO_J3_JOBS, window.RO_J4_JOBS]) for (const x of L || []) if (!J.some(y => y.id === x.id)) J.push({...x, name: jobName(x), nameF: x.nameF ? jobName(x, "f") : ""});
  return J;
}
function selectedCharJob() { const el = document.querySelector("#slots .sel, #slots .selected, #slots [aria-selected=true]"); const id = el?.dataset?.id || el?.dataset?.char; try { const c = (id && G().st(id)) || curChar(); return c ? [c.job, c.advancedJob].filter(Boolean) : []; } catch { return []; } }
function jobTree(pick) {
  const g = G(); if (!g) return; const J = allJobs(), by = Object.fromEntries(J.map(j => [j.id, j]));
  const mine = {}; for (const id of selectedCharJob()) { let x = by[id]; while (x) { mine[x.id] = 1; x = by[x.base]; } }
  const sel = (pick && by[pick]) || J.filter(j => mine[j.id]).sort((a, b) => b.rank - a.rank)[0] || J[0];
  const kids = id => J.filter(j => j.base === id);
  const node = j => { const ic = jobIcon(j), sk = skillsOf(j); return `<button class="bb-jn r${j.rank}${mine[j.id] ? " mine" : ""}${sel.id === j.id ? " sel" : ""}" data-job="${j.id}"><span class="jt">${ic ? `<img src="${ic}" alt="">` : `<i class="ji">${esc((j.name || "").charAt(0))}</i>`}${esc(j.name)}${j.nameF && j.nameF !== j.name ? "／" + esc(j.nameF) : ""}</span><span class="sk">${sk.map(s => `<img src="${s.icon}" title="${esc(s.name)}" alt="">`).join("")}</span></button>`; };
  let rows = "";
  for (const root of J.filter(j => j.rank === 1)) {
    const P = []; const walk = (j, path) => { const p2 = path.slice(); p2[j.rank] = j; const ks = kids(j.id); if (!ks.length) P.push(p2); else ks.forEach(k => walk(k, p2)); }; walk(root, []);
    P.forEach((p, i) => {
      rows += `<tr${i === 0 ? ' class="gtop"' : ""}>`;
      for (let r = 1; r <= 4; r++) { const j = p[r]; if (j && i > 0 && P[i - 1][r] === j) continue; let span = 1; if (j) while (i + span < P.length && P[i + span][r] === j) span++; rows += `<td${span > 1 ? ` rowspan="${span}"` : ""}>${j ? node(j) : ""}</td>`; }
      rows += "</tr>";
    });
  }
  const sk = skillsOf(sel);
  const info = `<div class="bb-jinfo r${sel.rank}"><b style="font-size:16px">${esc(sel.name)}</b>　${TIER[sel.rank]}${sel.base && by[sel.base] ? "　由 " + esc(by[sel.base].name) + " 轉職" : ""}${sel.desc ? `<div>${esc(sel.desc)}</div>` : ""}${sel.hp ? `<div style="color:#9a6a3a">生命 ${sel.hp}　移動 ${sel.speed}</div>` : ""}
    <div class="sks">${sk.map(s => `<div><img src="${s.icon}" alt=""><span><b>${esc(s.name)}</b><br><small>${esc(String(s.desc).replace(/<[^>]+>/g, ""))}</small></span></div>`).join("") || '<span class="bb-note">沒有技能資料</span>'}</div></div>`;
  const body = dlg("職業樹", info + `<table class="bb-jtab"><tr>${[1, 2, 3, 4].map(r => `<th class="r${r}">${TIER[r]}</th>`).join("")}</tr>${rows}</table>`);
  body.querySelectorAll("[data-job]").forEach(b => b.onclick = () => jobTree(b.dataset.job));
}

// ---------- 難度六條：拖曳之外加輸入框 ----------
// 第六條 刷關等級：Lv 1～10000，拖曳或輸入；底下「一般怪裝備」跟著變
function farmGear() {
  const o = globalThis.bbDiffO, D = globalThis.bbDr; if (!o || !D) return;
  const f2 = x => x.toLocaleString("zh-TW", {maximumFractionDigits: 2});
  const set = (k, t) => { const el = document.querySelector(`#npc-text [data-out="${k}"]`); if (el && el.textContent !== t) el.textContent = t; };
  set("drop", "×" + f2(Math.round(D(o) * (1 + .1 * ((o.farm || 1) - 1)) * 100) / 100));
  set("mobgear", "×" + f2(Math.round(D(o) * 2 * (o.farm || 1) * 100) / 100));
  if (globalThis.bbLegRate) set("legend", (Math.round(globalThis.bbLegRate(o) * 1000) / 10).toLocaleString("zh-TW", {maximumFractionDigits: 1}) + "%");
}
setInterval(() => { try { if (document.querySelector('#npc-text [data-out="mobgear"]')) farmGear(); } catch {} }, 250);
function farmRow() {
  const r = document.querySelector("#npc-text .diff-row input[data-farm]");
  if (!r || r.dataset.bbNum) return; r.dataset.bbNum = "1";
  const o = globalThis.bbDiffO, b = r.parentNode.querySelector('b[data-out="farm"]');
  const n = document.createElement("input"); n.type = "number"; n.className = "bb-num"; n.min = 1; n.max = 10000; n.step = 1;
  const set = v => { v = Math.min(10000, Math.max(1, Math.round(Number(v) || 1))); if (o) o.farm = v; r.value = v; n.value = v; if (b) b.textContent = "Lv " + v; farmGear(); };
  set(r.value);
  r.addEventListener("input", () => set(r.value)); r.addEventListener("change", () => set(r.value));
  n.addEventListener("change", () => set(n.value));
  n.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { set(n.value); n.blur(); } }, true);
  for (const ev of ["keyup", "keypress", "click", "mousedown", "pointerdown"]) n.addEventListener(ev, e => e.stopPropagation(), true);
  (b || r).after(n);
  const box = document.querySelector("#npc-text .diff");
  if (box && !box.dataset.bbFarm) { box.dataset.bbFarm = "1"; for (const ev of ["input", "change", "click"]) box.addEventListener(ev, () => setTimeout(farmGear, 0)); }
}
function diffNums() {
  farmRow();
  document.querySelectorAll(".diff-row input[type=range]:not([data-farm])").forEach(r => {
    if (r.dataset.bbNum) return; r.dataset.bbNum = "1";
    const n = document.createElement("input"); n.type = "number"; n.className = "bb-num"; n.min = Math.round(r.min * 100); n.max = Math.round(r.max * 100); n.step = 5;
    const sync = () => { n.value = Math.round(r.value * 100); }; sync(); r.addEventListener("input", sync); r.addEventListener("change", sync);
    const apply = () => { const v = +n.value; if (!isFinite(v)) return sync(); r.value = Math.min(+r.max, Math.max(+r.min, v / 100)); r.dispatchEvent(new Event("input", {bubbles: true})); r.dispatchEvent(new Event("change", {bubbles: true})); sync(); };
    n.addEventListener("change", apply);
    n.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") { apply(); n.blur(); } }, true);
    for (const ev of ["keyup", "keypress", "click", "mousedown", "pointerdown"]) n.addEventListener(ev, e => e.stopPropagation(), true);
    (r.parentNode.querySelector("b[data-out], output") || r).after(n);
  });
}

// ---------- 按鈕：角色選擇加「職業樹」，廣場加「倉庫」「拍賣所」 ----------
function buttons() {
  const title = document.querySelector("#charselect .ro-title");
  if (title && !document.getElementById("bb-jobtree-btn")) { const b = document.createElement("button"); b.type = "button"; b.id = "bb-jobtree-btn"; b.className = "ro-btn small"; b.textContent = "職業樹"; b.onclick = e => { e.stopPropagation(); jobTree(); }; title.appendChild(b); }
  const acts = document.getElementById("lobby-actions");
  if (acts && !document.getElementById("bb-wh-btn")) {
    const mk = (id, t, fn) => { const b = document.createElement("button"); b.className = "ro-btn"; b.id = id; b.type = "button"; b.textContent = t; b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
    acts.prepend(mk("bb-auc-btn", "拍賣所", auction)); acts.prepend(mk("bb-wh-btn", "倉庫", warehouse));
  }
}

// ---------- 廣場 NPC：拍賣商人、職業大師 ----------
globalThis.bbPlazaNpcs = plaza => {
  if (!plaza || typeof plaza.addNpc !== "function") return;
  const have = new Set((plaza.npcs || []).map(n => n.id));
  if (!have.has("bb_auction")) plaza.addNpc("bb_auction", "npc_noble", "拍賣商人", "和拍賣商人交談", -560, 470, 1, () => auction());
  if (!have.has("bb_jobmaster")) plaza.addNpc("bb_jobmaster", "npc_bishop", "職業大師", "和職業大師交談", -83, 910, 0, () => jobMaster());
  if (!have.has("bb_wh")) plaza.addNpc("bb_wh", "npc_kafra", "倉庫", "和倉庫管理員交談", 45, 910, 0, () => warehouse());
  if (!have.has("bb_gacha")) plaza.addNpc("bb_gacha", "npc_gacha", "轉蛋機", "轉轉蛋", 45, 526, 0, () => gacha());
  if (!have.has("bb_synth")) plaza.addNpc("bb_synth", "npc_jeweler", "卡片合成師", "和卡片合成師交談", 173, 526, 0, () => globalThis.bbLaps?.cardSynth());
};
function curJobId(c) { return c.promotion ?? c.job; }
function jobReq(c, j, rank) {
  const g = G(), cur = curJobId(c); let cap = 50; try { cap = g.Wi(cur, c); } catch {}
  const need = rank === 3 ? Math.min({kagerou: 70, rebellion: 70}[j.id] ?? 50, cap) : Math.min(70, cap);
  const lv = rank === 3 ? 70 : 120;
  return [{ok: c.level >= lv, text: `Base Lv ${lv}（目前 ${c.level}）`}, {ok: (c.jobLevel || 1) >= need, text: `${esc(jobName(g._e(cur), c.look?.gender))} Job Lv ${need}（目前 ${c.jobLevel || 1}）`}, {ok: (c.stagesCleared || []).includes("goblin_throne"), text: "通關「哥布靈王座」"}];
}
function promote(id, j, rank) {
  const g = G(), c = g.st(id); if (!c || !jobReq(c, j, rank).every(r => r.ok)) return;
  c.job = j.id; delete c.promotion; delete c.spec; delete c.advancedJob; c.jobLevel = 1; c.jobExp = 0;
  g.io(c); try { g.tc(id); } catch {}
  close(); toast(`轉職成功！現在是 ${jobName(j, c.look?.gender)}`);
  setTimeout(() => jobMaster(), 400);
}
function jobMaster() {
  const c = curChar(); if (!c) return;
  const g = G(), cur = curJobId(c), gender = c.look?.gender || "m", rank = g._e(cur)?.rank ?? 1;
  const fit = L => (L || []).filter(j => j.base === cur && (!j.promotionGender || j.promotionGender === gender));
  const next = rank === 2 ? fit(window.RO_J3_JOBS) : rank === 3 ? fit(window.RO_J4_JOBS) : [];
  const nr = rank + 1;
  let html = `<p style="font-size:16px;margin:4px 0 10px">你現在是 <b>${esc(jobName(g._e(cur), gender))}</b>（${TIER[rank] || ""}）。</p>`;
  if (next.length) {
    html += `<p class="bb-note">${TIER[nr]}的條件（達成後在這裡轉職，Job Lv 從 1 重新開始，原本的天賦保留）：</p>`;
    for (const j of next) { const req = jobReq(c, j, nr), ok = req.every(r => r.ok);
      html += `<div class="bb-it" style="display:block"><b>${esc(jobName(j, gender))}</b>　${TIER[nr]}<ul style="margin:4px 0 6px 18px;padding:0">${req.map(r => `<li style="color:${r.ok ? "#2f9e44" : "#d9480f"}">${r.ok ? "✔" : "✘"} ${r.text}</li>`).join("")}</ul><button class="bb-btn p" data-promo="${j.id}"${ok ? "" : " disabled"}>轉職成 ${esc(jobName(j, gender))}</button></div>`; }
  } else html += `<p class="bb-note">${rank >= 4 ? "你已經是四轉職業了，繼續精進吧！" : rank < 2 ? "先完成二轉，再回來找我。" : "這個職業沒有下一轉。"}</p>`;
  html += `<p class="bb-note" style="margin-top:10px">二轉以上三種專精全部開放，到天賦頁直接加點，不用選擇。</p>
<div class="bb-row" style="justify-content:flex-end;margin-top:8px"><button class="bb-btn" data-tree>看職業樹</button></div>`;
  const body = dlg("職業大師", html);
  body.querySelectorAll("[data-promo]").forEach(b => b.onclick = () => { const j = next.find(x => x.id === b.dataset.promo); if (!j) return; if (b.dataset.sure) return promote(c.id, j, nr); b.dataset.sure = "1"; b.textContent = `確定轉職成 ${jobName(j, gender)}？再按一次`; });
  body.querySelector("[data-tree]").onclick = () => jobTree();
}
let busy = false;
const mo = new MutationObserver(() => { if (busy) return; busy = true; setTimeout(() => { busy = false; try { buttons(); diffNums(); bagCount(); smithBtn(); optSell(); invSearch(); } catch (e) { console.warn("熊寶功能", e); } }, 250); });
mo.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ["class"]});
buttons();
setInterval(() => { try { bagOverflow(); if (data.auc) settleMine(); } catch (e) { console.warn("熊寶背包", e); } }, 5000);
globalThis.bbExtra = {lootFeed, optSell, upgrade, gacha, gachaSpin, jobMaster, promote, jobReq,cardFx, gsItem, gsCard, jobTree, warehouse, auction, bagOverflow, marks: () => marks(), data, allJobs, skillsOf};
// ---------- 鐵匠：升星 / 洗鍊 ----------
const STAR_MAX = 10, STAR_RATE = [100, 90, 80, 70, 60, 50, 40, 35, 30, 25];
const starCost = n => 2000 * (n + 1);      // 從 n 星升到 n+1 星要的卡普拉點數
const REROLL_COST = 3000, LEG_COST = 10000;
let upTab = "star", upSel = null, upMsg = "";
function gearOf(it) { const d = G().Ae[it.itemId]; return d && d.slot && !d.starter && !it.owner; }
function charJob() { const c = curChar(); return c ? (c.promotion ?? c.job) : "novice"; }
function newAffixes(it) { const g = G(); const tier = it.tier ?? g.En(it) ?? 1; return g.Sh(it.quality || 0, tier, it.itemId, charJob()); }
function upgrade() {
  const g = G(); if (!g) return;
  const body = dlg("升星 / 洗鍊 / 附魔", "");
  const draw = () => {
    const st = stash(), list = st.inventory.filter(gearOf).filter(it => upTab !== "leg" || (it.quality || 0) >= 4).filter(it => upTab !== "aff" || (it.affixes || []).length);
    if (upSel && !list.some(i => i.uid === upSel)) upSel = null;
    const it = list.find(i => i.uid === upSel);
    const tabs = [["star", "升星"], ["leg", "洗鍊（傳說）"], ["aff", "洗鍊詞條"], ["ench", "附魔"]].map(([k, t]) => `<button class="bb-btn${upTab === k ? " on" : ""}" data-tab="${k}">${t}</button>`).join("");
    const row = i => { const q = i.quality || 0; return `<div class="bb-it${i.uid === upSel ? " sel" : ""}" data-pick="${i.uid}" style="cursor:pointer${i.uid === upSel ? ";background:#fff1dd" : ""}"><img src="${g.Ee(i.itemId)}" alt=""><div class="nm"><b style="color:${QC[Math.min(4, q)]}">${esc(g.ea(i))}</b><span class="bb-gsb">GS ${fmt(gsItem(i))}</span><small>${QN[Math.min(4, q)]} · Tier ${i.tier ?? 1}${i.star ? " · ★" + i.star : ""}</small></div></div>`; };
    let detail = '<div class="bb-note">從左邊選一件裝備。</div>';
    if (it) {
      const s = it.star || 0;
      let info = "", btn = "";
      if (upTab === "star") {
        info = s >= STAR_MAX ? `已經 ★${STAR_MAX}（最高）` : `★${s} → ★${s + 1}　成功率 ${STAR_RATE[s]}%　花費 ${fmt(starCost(s))} 卡普拉點數<br>每顆星裝備數值 +5%，失敗只扣點數、星數不變。`;
        btn = s >= STAR_MAX ? "" : `<button class="bb-btn p" data-go>升星</button>`;
      } else if (upTab === "leg") {
        info = `重新抽這件傳說裝備的全部詞條（含傳說效果）　花費 ${fmt(LEG_COST)} 卡普拉點數`;
        btn = `<button class="bb-btn p" data-go>洗鍊</button>`;
      } else if (upTab === "ench") {
        info = "咖啡杯與魔法石各可成功一次，兩種效果可以並存；失敗只消耗附魔物，不算次數。"; btn = enchantHtml(it, st);
      } else {
        info = `重新抽一般詞條，傳說的技能效果保留　花費 ${fmt(REROLL_COST)} 卡普拉點數`;
        btn = `<button class="bb-btn p" data-go>洗鍊詞條</button>`;
      }
      detail = `<div class="tooltip" style="position:static;display:block;max-width:none">${itemTip(it)}</div><div class="bb-note" style="margin:8px 0">${info}</div>${btn}`;
    }
    body.innerHTML = `<div class="bb-row">${tabs}<span class="bb-note" style="margin-left:auto">卡普拉點數 <b>${fmt(st.kafra)}</b></span></div>${upMsg ? `<div class="bb-note" style="color:#a24f0c;font-weight:700;margin:6px 0">${esc(upMsg)}</div>` : ""}
      <div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap"><div class="bb-list" style="flex:1;min-width:300px;max-height:60vh;overflow:auto">${list.map(row).join("") || '<div class="bb-note">沒有可以處理的裝備。</div>'}</div><div style="flex:1;min-width:300px">${detail}</div></div>`;
    body.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { upTab = b.dataset.tab; upMsg = ""; draw(); });
    body.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => { upSel = b.dataset.pick; upMsg = ""; draw(); });
    body.querySelectorAll("[data-ench]").forEach(b => b.onclick = () => { upMsg = enchantDo(it.uid, +b.dataset.ench); draw(); });
    const go = body.querySelector("[data-go]");
    if (go && it) go.onclick = () => {
      const st2 = stash(), x = st2.inventory.find(i => i.uid === it.uid); if (!x) return;
      const s = x.star || 0, cost = upTab === "star" ? starCost(s) : upTab === "leg" ? LEG_COST : REROLL_COST;
      if ((st2.kafra || 0) < cost) { upMsg = "卡普拉點數不夠"; return draw(); }
      st2.kafra -= cost;
      if (upTab === "star") {
        if (Math.random() * 100 < STAR_RATE[s]) { x.star = s + 1; upMsg = `升星成功：★${x.star}`; } else upMsg = `升星失敗，維持 ★${s}`;
      } else if (upTab === "leg") {
        x.affixes = newAffixes(x); upMsg = "洗鍊完成";
      } else {
        const keep = (x.affixes || []).filter(a => a.stat === "skill");
        const fresh = newAffixes(x).filter(a => a.stat !== "skill");
        x.affixes = [...fresh, ...keep]; upMsg = "洗鍊詞條完成";
      }
      putStash(st2); draw();
    };
  };
  draw();
}
function smithBtn() {
  const row = document.querySelector("#smith .btn-row"); if (!row || row.querySelector("#bb-upgrade")) return;
  const b = document.createElement("button"); b.className = "ro-btn"; b.id = "bb-upgrade"; b.textContent = "升星 / 洗鍊 / 附魔"; b.onclick = upgrade;
  const sp = row.querySelector(".spacer"); sp ? sp.before(b) : row.appendChild(b);
  if (!row.querySelector("#bb-cardsell")) { const c = document.createElement("button"); c.className = "ro-btn"; c.id = "bb-cardsell"; c.textContent = "批次販售卡片"; c.onclick = () => cardSellAll(); b.after(c); }
}

// ---------- 轉蛋機：每次 10,000 卡普拉點數 ----------
const GACHA_COST = 10000, GACHA_W = [40, 30, 18, 9, 3]; // 普通 優良 稀有 史詩 傳說
let gachaLog = [];
function gachaPool() { const g = G(); return Object.keys(g.Ae).map(Number).filter(id => { const d = g.Ae[id]; return d && d.slot && !d.starter && !d.season && !d.story; }); }
function gachaTier() { const g = G(), c = curChar(); let t = 1; for (const s of g.We) if (!s.season && (c?.stagesCleared || []).includes(s.id)) t = Math.max(t, s.tier || 1); return t; }
function gachaSpin() {
  const g = G(), st = stash();
  if ((st.kafra || 0) < GACHA_COST) return null;
  const pool = gachaPool(); if (!pool.length) return null;
  let r = Math.random() * GACHA_W.reduce((a, b) => a + b, 0), q = 0; for (; q < GACHA_W.length - 1; q++) { r -= GACHA_W[q]; if (r < 0) break; }
  const id = pool[Math.floor(Math.random() * pool.length)], tier = 1 + Math.floor(Math.random() * gachaTier());
  const stage = g.We.find(s => !s.season && s.tier === tier);
  const it = {...g.Lh(id, g.ig(id, q)), quality: q, affixes: g.Sh(q, tier, id, charJob()), ilvl: stage ? g.Ch(stage.id) : 10, tier, isNew: true};
  st.kafra -= GACHA_COST; st.inventory.push(it); putStash(st);
  return it;
}
function gacha(msg = "") {
  const g = G(); if (!g) return;
  const st = stash();
  const body = dlg("轉蛋機", "");
  const row = i => { const q = i.quality || 0; return `<div class="bb-it"><img src="${g.Ee(i.itemId)}" alt=""><div class="nm"><b style="color:${QC[q]}">${esc(g.ea(i))}</b><span class="bb-gsb">GS ${fmt(gsItem(i))}</span><small>${QN[q]} · Tier ${i.tier ?? 1}</small></div></div>`; };
  body.innerHTML = `<div class="bb-row"><span class="bb-note">每轉 1 次花 ${fmt(GACHA_COST)} 卡普拉點數，抽到的裝備直接放進背包。</span><span class="bb-note" style="margin-left:auto">卡普拉點數 <b>${fmt(st.kafra)}</b></span></div>
    <div style="text-align:center;margin:14px 0"><button class="bb-btn p" data-spin style="font-size:17px;padding:10px 34px"${(st.kafra || 0) < GACHA_COST ? " disabled" : ""}>轉 1 次<br><small>${fmt(GACHA_COST)} 點</small></button> <button class="bb-btn p" data-spin100 style="font-size:17px;padding:10px 34px"${(st.kafra || 0) < GACHA_COST ? " disabled" : ""}>轉 100 次<br><small>${fmt(GACHA_COST * 100)} 點</small></button></div>
    ${msg ? `<div class="bb-note" style="color:#a24f0c;font-weight:700;text-align:center">${esc(msg)}</div>` : ""}
    <div class="bb-list">${gachaLog.map(row).join("")}</div>`;
  body.querySelector("[data-spin100]").onclick = () => { const got = []; for (let k = 0; k < 100; k++) { const it = gachaSpin(); if (!it) break; got.push(it); } if (!got.length) return gacha("卡普拉點數不夠"); gachaLog = got.slice().reverse().concat(gachaLog).slice(0, 100); const cnt = QN.map((n, q) => [n, got.filter(i => (i.quality || 0) === q).length]).filter(x => x[1]).map(x => x[0] + " " + x[1]).join("、"); gacha(`轉了 ${got.length} 次：${cnt}${got.length < 100 ? "（點數用完）" : ""}`); };
  body.querySelector("[data-spin]").onclick = () => { const it = gachaSpin(); if (!it) return gacha("卡普拉點數不夠"); gachaLog.unshift(it); gachaLog = gachaLog.slice(0, 20); gacha(`抽到：${g.ea(it)}（${QN[it.quality]}）`); };
}

// ---------- 設定 > 遊戲：自動賣出（原本在戰鬥右側的「賣出」移到這裡） ----------
const SELL_KEY = "ro-survivors:battle-auto-sell";
function sellGet() { try { const v = localStorage.getItem(SELL_KEY); return v == null || v === "" ? null : +v; } catch { return null; } }
function sellSet(q) { try { q == null ? localStorage.removeItem(SELL_KEY) : localStorage.setItem(SELL_KEY, String(q)); } catch {} const W = G()?.run?.(); if (W) W.autoSell = q; }
function optSell() {
  const scaleBtn = document.querySelector("#options [data-scale], .opt-row [data-scale]"); if (!scaleBtn) return;
  const host = scaleBtn.closest(".opt-row"); if (!host || host.parentNode.querySelector("#bb-opt-sell")) return;
  const row = document.createElement("div"); row.className = "opt-row"; row.id = "bb-opt-sell";
  const draw = () => {
    const cur = sellGet();
    const opts = [[null, "關閉"], ...[...QN, "聖物"].map((n, i) => [i, i ? n + "以下" : n])];
    row.innerHTML = `<span><b>自動賣出</b><small>出戰撿到這個品質以下的裝備，存檔時自動賣給礦石商人；卡片不賣，傳說與聖物裝備只有選「聖物以下」才賣</small></span><div class="seg opt-seg">${opts.map(([q, n]) => `<button class="ro-btn small${cur === q ? " active" : ""}" data-bbsell="${q ?? ""}">${n}</button>`).join("")}</div>`;
    row.querySelectorAll("[data-bbsell]").forEach(b => b.onclick = () => { sellSet(b.dataset.bbsell === "" ? null : +b.dataset.bbsell); draw(); });
  };
  draw(); host.after(row);
}

// ---------- 自動賣出：品階 T0～T200；傳說裝備一律不賣 ----------
const SELL_TIER_KEY = "bb-sell-tier";
function sellTierGet() { try { const v = localStorage.getItem(SELL_TIER_KEY); return v == null || v === "" ? null : +v; } catch { return null; } }
globalThis.bbWantSell = (game, quality, tier) => {
  if (!Number.isInteger(quality) || quality < 0 || quality > 5) return false;
  const ql = game?.autoSell, tl = sellTierGet();
  const qOn = Number.isInteger(ql) && ql >= 0, tOn = Number.isInteger(tl) && tl >= 0;
  if (quality >= 4 && !(qOn && ql >= 5)) return false; // 傳說、聖物：只有選「聖物以下」才賣
  if (!qOn && !tOn) return false;
  return (!qOn || quality <= ql) && (!tOn || (Number(tier) || 0) <= tl);
};
function optSellTier() {
  const sell = document.getElementById("bb-opt-sell"); if (!sell || sell.parentNode.querySelector("#bb-opt-selltier")) return;
  const row = document.createElement("div"); row.className = "opt-row"; row.id = "bb-opt-selltier";
  const draw = () => {
    const cur = sellTierGet();
    row.innerHTML = `<span><b>自動賣出（品階）</b><small>出戰撿到這個品階以下的裝備自動賣出（T0～T200）；和上面的品質一起設定時，兩個都符合才賣；傳說裝備不賣</small></span><div class="seg opt-seg"><button class="ro-btn small${cur == null ? " active" : ""}" data-bbselloff>關閉</button><label>T <input type="number" min="0" max="200" step="1" placeholder="輸入" value="${cur ?? ""}"> 以下</label></div>`;
    const save = v => { try { v == null ? localStorage.removeItem(SELL_TIER_KEY) : localStorage.setItem(SELL_TIER_KEY, String(v)); } catch {} draw(); };
    row.querySelector("[data-bbselloff]").onclick = () => save(null);
    const box = row.querySelector("input"); box.onkeydown = e => e.stopPropagation(); box.onchange = () => save(box.value === "" ? null : Math.max(0, Math.min(200, Math.round(+box.value) || 0)));
  };
  draw(); sell.after(row);
}
setInterval(() => { try { optSellTier(); } catch {} }, 500);

// ---------- 設定 > 遊戲：遠征掉落物顯示開關 ----------
const HIDE_KEY = "bb-drop-hide";
const HIDE_OPTS = [["zeny", "金幣"], ["chest", "寶箱"], ["q0", "白"], ["q1", "綠"], ["q2", "藍"], ["q3", "紫"], ["q4", "傳說"]];
function hideGet() { try { return JSON.parse(localStorage.getItem(HIDE_KEY) || "{}") || {}; } catch { return {}; } }
let hideCache = hideGet();
function hideApply() { hideCache = hideGet(); const any = Object.values(hideCache).some(Boolean); globalThis.bbDropHide = any ? p => { if (p.kind === "zeny") return !!hideCache.zeny; if (p.kind === "chest") return !!hideCache.chest; if (p.kind === "loot" || (p.kind === "drop" && !p.value)) return !!hideCache["q" + Math.max(0, Math.min(4, p.quality || 0))]; return false; } : (p => false); }
hideApply();
function optHide() {
  const sell = document.getElementById("bb-opt-sell"); if (!sell || sell.parentNode.querySelector("#bb-opt-hide")) return;
  const row = document.createElement("div"); row.className = "opt-row"; row.id = "bb-opt-hide";
  const draw = () => {
    const H = hideGet();
    row.innerHTML = `<span><b>遠征掉落物顯示</b><small>關掉的種類在遠征地上不顯示，照樣撿得到</small></span><div class="seg opt-seg">${HIDE_OPTS.map(([k, n]) => `<button class="ro-btn small${H[k] ? "" : " active"}" data-bbhide="${k}">${n}</button>`).join("")}</div>`;
    row.querySelectorAll("[data-bbhide]").forEach(b => b.onclick = () => { const H2 = hideGet(); H2[b.dataset.bbhide] = !H2[b.dataset.bbhide]; localStorage.setItem(HIDE_KEY, JSON.stringify(H2)); hideApply(); draw(); });
  };
  draw(); sell.after(row);
}
setInterval(() => { try { optHide(); } catch {} }, 500);

// ---------- 鐵匠：批次販售卡片 ----------
function cardSellAll(msg = "") {
  const g = G(); if (!g) return;
  const st = stash(), pick = cardSellAll.pick || (cardSellAll.pick = new Map());
  const list = Object.entries(st.cards || {}).map(([id, n]) => ({id: +id, n})).filter(x => x.n > 0 && g.Zt[x.id]).sort((a, b) => a.id % 1e6 - b.id % 1e6 || a.id - b.id);
  for (const [id, k] of [...pick]) { const have = st.cards[id] || 0; if (!have) pick.delete(id); else if (k > have) pick.set(id, have); }
  const price = id => { try { return g.Vd(id) || 0; } catch { return 0; } };
  const total = [...pick].reduce((t, [id, k]) => t + price(id) * k, 0), cnt = [...pick.values()].reduce((a, b) => a + b, 0);
  const body = dlg("鐵匠：批次販售卡片", "");
  body.innerHTML = `<div class="bb-row"><span class="bb-note">勾選要賣的卡片和張數，賣得的卡普拉點數直接入帳。鑲在裝備上的卡不會列出。</span><span class="bb-note" style="margin-left:auto">卡普拉點數 <b>${fmt(st.kafra)}</b></span></div>
    <div class="bb-row"><button class="bb-btn" data-all>全部選取</button><button class="bb-btn" data-none>全部取消</button><span class="bb-note" style="margin-left:auto">已選 <b>${fmt(cnt)}</b> 張，共 <b>${fmt(total)}</b> 點</span><button class="bb-btn p" data-sell${cnt ? "" : " disabled"}>賣出</button></div>
    ${msg ? `<div class="bb-note" style="color:#a24f0c;font-weight:700;text-align:center">${esc(msg)}</div>` : ""}
    <div class="bb-list">${list.map(x => { const r = markOf(0, x.id), k = pick.get(x.id) || 0; return `<div class="bb-it"><input type="checkbox" data-ck="${x.id}"${k ? " checked" : ""}><img src="${g.menuCard(x.id)}" alt=""><div class="nm"><b>${esc(g.jt(x.id))}</b>${r ? `<span class="bb-tag ${MARK[r]}">${MARK_ZH[r]}卡</span>` : ""}<small>有 ${fmt(x.n)} 張 · 每張 ${fmt(price(x.id))} 點</small></div><input type="number" class="bb-num" min="0" max="${x.n}" value="${k}" data-k="${x.id}" style="width:64px"></div>`; }).join("") || '<div class="bb-note">沒有可以賣的卡片。</div>'}</div>`;
  const redraw = () => cardSellAll();
  body.querySelector("[data-all]").onclick = () => { list.forEach(x => pick.set(x.id, x.n)); redraw(); };
  body.querySelector("[data-none]").onclick = () => { pick.clear(); redraw(); };
  body.querySelectorAll("[data-ck]").forEach(c => c.onchange = () => { const id = +c.dataset.ck, x = list.find(y => y.id === id); c.checked ? pick.set(id, x.n) : pick.delete(id); redraw(); });
  body.querySelectorAll("[data-k]").forEach(c => c.onchange = () => { const id = +c.dataset.k, x = list.find(y => y.id === id), v = Math.max(0, Math.min(x.n, Math.floor(+c.value || 0))); v ? pick.set(id, v) : pick.delete(id); redraw(); });
  body.querySelector("[data-sell]").onclick = () => {
    const s2 = stash(); let got = 0, n = 0;
    for (const [id, k] of pick) { const have = s2.cards[id] || 0, q = Math.min(have, k); if (!q) continue; s2.cards[id] = have - q; if (s2.cards[id] <= 0) delete s2.cards[id]; got += price(id) * q; n += q; }
    s2.kafra = (s2.kafra || 0) + got; putStash(s2); pick.clear();
    cardSellAll(`賣出 ${fmt(n)} 張卡片，得到 ${fmt(got)} 卡普拉點數`);
  };
}

// ---------- 背包、礦石商人：拿掉技能篩選，改用搜尋（名稱、詞綴、技能都搜得到） ----------
const qCache = new Map();
function itemHay(it) { const k = it.uid + ":" + (it.star || 0) + ":" + JSON.stringify(it.affixes || []).length; if (qCache.has(k)) return qCache.get(k); const d = document.createElement("div"); d.innerHTML = itemTip(it); const t = (itemName(it) + " " + d.textContent).replace(/\s+/g, " ").toLowerCase(); qCache.set(k, t); return t; }
function makeQ(text) { const w = text.toLowerCase().split(/\s+/).filter(Boolean); return w.length ? it => { const h = itemHay(it); return w.every(x => h.includes(x)); } : null; }
function searchBox(id, before, key, redraw) {
  const grid = document.getElementById(before); if (!grid || document.getElementById(id)) return;
  const q = document.createElement("input"); q.id = id; q.type = "text"; q.className = "bb-search bb-search-inv"; q.placeholder = "搜尋名稱、詞綴、技能…（空白隔開＝都要符合）";
  q.value = globalThis[key + "s"] || "";
  q.oninput = () => { clearTimeout(q._t); q._t = setTimeout(() => { globalThis[key + "s"] = q.value; globalThis[key] = makeQ(q.value); try { redraw()?.(); } catch {} }, 250); };
  for (const ev of ["keydown", "keyup", "keypress"]) q.addEventListener(ev, e => e.stopPropagation(), true);
  grid.before(q);
}
function invSearch() {
  searchBox("bb-bag-q", "cp-inventory", "bbBagQ", () => globalThis.bbBagRedraw);
  searchBox("bb-shop-q", "shop-items", "bbShopQ", () => globalThis.bbShopRedraw);
}

// ---------- 出戰中左下角：傳說裝備與卡片（MVP、首領卡特別標示） ----------
function lootFeed() {
  let box = document.getElementById("bb-feed");
  const W = G()?.run?.();
  const hud = document.getElementById("hud");
  if (!W || W.state === "over" || !hud || hud.classList.contains("hidden")) { if (box) box.remove(); return; }
  const g = G(), grp = new Map(); let total = 0;
  const add = (k, row) => { total++; const o = grp.get(k); if (o) { o.n++; grp.delete(k); grp.set(k, o); } else grp.set(k, {n: 1, row}); };
  (W.runLoot || []).forEach(l => { if ((l.quality || 0) >= 4) add("g" + l.id + ":" + l.quality, n => `<div class="bb-fd q"><img src="${g.Ee(l.id)}" alt=""><span style="color:${QC[4]}">${esc(g.kt(l.id))}</span><b class="bb-n">×${n}</b><i>${QN[Math.min(4, l.quality)]}</i></div>`); });
  (W.runCards || []).filter(c => c != null).forEach(c => { const id = +(c.id ?? c); const r = markOf(0, id); add("c" + id, n => `<div class="bb-fd c${r ? " " + MARK[r] : ""}"><img src="${g.menuCard(id)}" alt=""><span>${esc(g.jt(id))}</span><b class="bb-n">×${n}</b>${r ? `<span class="bb-tag ${MARK[r]}">${MARK_ZH[r]}卡</span>` : "<i>卡片</i>"}</div>`); });
  if (!grp.size) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement("div"); box.id = "bb-feed"; document.body.appendChild(box); }
  const rows = [...grp.values()].map(o => o.row(o.n));
  const html = `<div class="bb-fh">本場傳說裝備與卡片（${total}）</div>${rows.slice(-30).reverse().join("")}`;
  if (box.innerHTML !== html) box.innerHTML = html;
}
setInterval(() => { try { lootFeed(); } catch {} }, 1000);

// 背景執行：分頁切走或視窗縮小時，瀏覽器會停掉畫面更新，改用背景計時讓遊戲照常進行。
// 每次更新後至少留同樣長的空檔給瀏覽器，不會把電腦拖住。
(() => {
  let bgN = 0, next = 0;
  const tick = () => {
    if (!document.hidden) return;
    const now = performance.now(); if (now < next) return;
    const tk = G()?.app?.()?.ticker;
    if (!tk) return;
    try { tk.update(now); bgN++; } catch (e) { console.warn("熊寶背景", e); }
    const used = performance.now() - now; next = performance.now() + Math.max(60, used);
  };
  let w = null;
  try {
    const src = "let t=0;onmessage=e=>{clearInterval(t);if(e.data)t=setInterval(()=>postMessage(1),50)}";
    w = new Worker(URL.createObjectURL(new Blob([src], {type: "text/javascript"})));
    w.onmessage = tick;
  } catch { w = null; }
  let iv = 0;
  const sync = () => {
    if (w) w.postMessage(document.hidden ? 1 : 0);
    else { clearInterval(iv); iv = document.hidden ? setInterval(tick, 50) : 0; }
  };
  document.addEventListener("visibilitychange", sync);
  sync();
  globalThis.bbBg = {count: () => bgN, tick};
})();

// ---------- 周目（一～六周目）：照 HANS 規則，每章打倒最後一關 MVP 才開下一周目 ----------
const LAP_N = ["一周目", "二周目", "三周目", "四周目", "五周目", "六周目"];
const LAP_K = {hp: [1, 1.55, 2.4, 4.2, 8, 16], dmg: [1, 1.3, 1.7, 2.4, 3.5, 5.3], exp: [1, 1, 1.25, 1.5, 1.75, 2], loot: [1, 1.5, 1.75, 2, 2, 2], gate: [1, 1.12, 1.27, 1.48, 1.75, 2.04]};
globalThis.bbLapK = L => { const i = Math.max(1, Math.min(6, L)) - 1; return {hp: LAP_K.hp[i], dmg: LAP_K.dmg[i], exp: LAP_K.exp[i], loot: LAP_K.loot[i]}; };
function lapPages() { try { return globalThis.bbExpPages ? globalThis.bbExpPages() : []; } catch { return []; } }
function lapChapter(stageId) { const g = G(); const i = g.We.findIndex(s => s.id === stageId); return lapPages().findIndex(p => p.includes(i)); }
function lapLastStage(ch) { const p = lapPages()[ch]; return p && p.length ? G().We[p[p.length - 1]] : null; }
function lapSelKey(c) { return "bb-lap:" + (c?.id || ""); }
function lapSel(c) { try { return JSON.parse(localStorage.getItem(lapSelKey(c)) || "{}"); } catch { return {}; } }
function lapCleared(c, ch) { const last = lapLastStage(ch); let n = (c?.bbLaps || {})[ch] || 0; if (!n && last && (c?.stagesCleared || []).includes(last.id)) n = 1; return n; }
function lapOpen(c, ch) { return Math.min(6, lapCleared(c, ch) + 1); }
function lapGate(stage, L) { if (!stage || L <= 1) return stage?.gsMin || 0; const g = G(), ch = lapChapter(stage.id), P = lapPages()[ch] || [], k = P.indexOf(g.We.indexOf(stage)), R = lapLastStage(ch); if (k < 0 || !R) return stage.gsMin || 0; const f = ((Math.min(6, L) - 2) * P.length + k + 1) / (P.length * 5); return Math.max(stage.gsMin || 0, Math.ceil((R.gsMin || 0) * Math.pow(4.976, f))); }
function lapGs(c) { try { return Math.round(globalThis.bbHl(c)); } catch { return 0; } }
function lapFor(c, stage) {
  const ch = lapChapter(stage.id); if (ch < 0) return 1;
  let L = Math.min(lapSel(c)[ch] || 1, lapOpen(c, ch));
  const gs = lapGs(c); while (L > 1 && gs < lapGate(stage, L)) L--;
  return L;
}
globalThis.bbLapPick = W => {
  try {
    if (!W || W.coop || W.isStory || W.endless || W.pvp || W.script?.arena || W.stageId === "endless") { globalThis.bbLastLap = null; return 1; }
    const g = G(), c = curChar(), stage = g.We.find(s => s.id === W.stageId);
    if (!c || !stage || stage.season) { globalThis.bbLastLap = null; return 1; }
    const L = lapFor(c, stage);
    globalThis.bbLastLap = {stage: stage.id, lap: L, ch: lapChapter(stage.id)};
    return L;
  } catch { return 1; }
};
globalThis.bbLapRec = (a, e) => {
  const r = globalThis.bbLastLap; if (!r || r.stage !== e.stage) return;
  const g = G(), bosses = g.pt[e.stage]?.bosses || []; const mvp = bosses[bosses.length - 1]?.id;
  if (!mvp || !(e.mvps || []).includes(mvp)) return;
  // 二周目起每一周目各自記錄打過的關卡（一周目沿用原本的過關紀錄）
  if (r.lap > 1) { a.bbLapClear = a.bbLapClear || {}; const list = a.bbLapClear[r.lap] = a.bbLapClear[r.lap] || []; if (!list.includes(e.stage)) list.push(e.stage); }
  const last = lapLastStage(r.ch); if (!last || last.id !== e.stage) return;
  a.bbLaps = a.bbLaps || {}; a.bbLaps[r.ch] = Math.max(a.bbLaps[r.ch] || 0, r.lap);
};
// 關卡清單：選二周目以上時，「已通關」只看該周目有沒有打過
function lapMarks(c, ch, L) {
  const P = lapPages()[ch] || [], done = (c?.bbLapClear || {})[L] || [], g = G();
  for (const card of document.querySelectorAll("#stg-list .stg-card")) {
    const i = +card.dataset.i; if (!P.includes(i)) continue;
    const st = card.querySelector(".stg-state"); if (!st) continue;
    if (card.dataset.bbOrig == null) card.dataset.bbOrig = card.classList.contains("cleared") ? "1" : card.classList.contains("open") ? "0" : "x";
    const orig = card.dataset.bbOrig; if (orig === "x") continue;
    const cleared = L > 1 ? done.includes(g.We[i]?.id) : orig === "1", text = cleared ? "✓ 已通關" : "可挑戰";
    card.classList.toggle("cleared", cleared); card.classList.toggle("open", !cleared);
    if (st.textContent !== text) st.textContent = text;
  }
}
function lapRow() {
  const win = document.getElementById("stages"), pager = document.getElementById("stg-pages");
  if (!win || win.classList.contains("hidden") || !pager) return;
  const g = G(), c = curChar(); if (!g || !c) return;
  const sel = document.querySelector("#stg-list .stg-card.sel"); if (!sel) return;
  const stage = g.We[+sel.dataset.i]; if (!stage) return;
  const ch = lapChapter(stage.id);
  let row = document.getElementById("bb-laps");
  if (ch < 0 || stage.season) { if (row) row.remove(); return; }
  if (!row) { row = document.createElement("div"); row.id = "bb-laps"; const host = pager.parentElement && pager.parentElement !== win ? pager.parentElement : pager; host.after(row); }
  const open = lapOpen(c, ch), gs = lapGs(c), cur = lapFor(c, stage), S = lapSel(c), want = Math.min(S[ch] || 1, open);
  const k = globalThis.bbLapK(cur);
  lapMarks(c, ch, want);
  const btns = LAP_N.map((n, i) => { const L = i + 1, lock = L > open, low = !lock && gs < lapGate(stage, L); return `<button type="button" class="ro-btn${L === want ? " sel" : ""}" data-lap="${L}"${lock ? " disabled" : ""} title="${lock ? `先打倒第 ${ch + 1} 章最後一關的 MVP（${LAP_N[i - 1] || ""}）` : `需要 GS ${fmt(lapGate(stage, L))}`}">${n}${lock ? "" : low ? `<small>GS ${fmt(lapGate(stage, L))}</small>` : ""}</button>`; }).join("");
  const info = `<div class="bb-lapinfo">${LAP_N[cur - 1]}${cur > 1 ? `：怪物血量 ×${k.hp}、傷害 ×${k.dmg}、經驗 ×${k.exp}、裝備掉落 ×${k.loot}、裝備與卡片掉落為「${globalThis.bbCardLv?.SFX[Math.min(5, cur - 1) - 1] || ""}」` : "：原本的關卡"}${want > cur ? `　（GS ${fmt(gs)}，未達 ${LAP_N[want - 1]} 的 GS ${fmt(lapGate(stage, want))}，用 ${LAP_N[cur - 1]} 出發）` : ""}</div>`;
  const html = `<div class="bb-lapbtns">${btns}</div>${info}`;
  if (row.dataset.h !== html) { row.dataset.h = html; row.innerHTML = html; row.querySelectorAll("[data-lap]").forEach(b => b.onclick = () => { const s = lapSel(c); s[ch] = +b.dataset.lap; localStorage.setItem(lapSelKey(c), JSON.stringify(s)); lapRow(); }); }
}
setInterval(() => { try { lapRow(); } catch (e) { console.warn("周目", e); } }, 300);

// ---------- 卡片合成師（改卡）：照 HANS 規則，同一張卡同一階數張合成高一階 ----------
const SYN_NEED = {normal: 6, mini: 5, mvp: 3};
const SYN_FEE = [50000, 100000, 200000, 400000, 600000, 800000, 1000000, 1200000, 1400000, 1500000];
function synList() { const st = stash(), CL = globalThis.bbCardLv; return Object.entries(st.cards || {}).map(([id, n]) => ({id: +id, n})).filter(x => x.n > 0 && G().Zt[x.id] && CL && CL.lv(x.id) < CL.top(x.id)); }
function synDo(id) {
  const st = stash(), CL = globalThis.bbCardLv, cls = CL.cls(CL.base(id)), need = SYN_NEED[cls], L = CL.lv(id) + 1, fee = SYN_FEE[L - 1];
  if (L > CL.top(id)) return "已經是最高階";
  if ((st.cards[id] || 0) < need) return `張數不夠（要 ${need} 張）`;
  if ((st.kafra || 0) < fee) return "卡普拉點數不夠";
  const to = CL.base(id) + L * 1e6;
  st.cards[id] -= need; if (st.cards[id] <= 0) delete st.cards[id];
  st.cards[to] = (st.cards[to] || 0) + 1; st.kafra -= fee; putStash(st);
  return "合成成功：" + G().jt(to);
}
function cardSynth(msg = "") {
  const g = G(); if (!g || !globalThis.bbCardLv) return;
  const st = stash(), CL = globalThis.bbCardLv;
  const body = dlg("卡片合成師（改卡）", "");
  const rows = synList().sort((a, b) => CL.base(a.id) - CL.base(b.id) || a.id - b.id).map(x => {
    const cls = CL.cls(CL.base(x.id)), need = SYN_NEED[cls], L = CL.lv(x.id) + 1, fee = SYN_FEE[L - 1], to = CL.base(x.id) + L * 1e6, m = CL.MK[cls][L - 1], m0 = L > 1 ? CL.MK[cls][L - 2] : 1;
    const ok = x.n >= need && (st.kafra || 0) >= fee;
    return `<div class="bb-it"><img src="${g.menuCard(x.id)}" alt=""><div class="nm"><b>${esc(g.jt(x.id))}</b><small>有 ${fmt(x.n)} 張 · ${need} 張合成 1 張「${esc(g.jt(to))}」· ${CL.bear(x.id) ? `Lv${L} → Lv${L + 1}` : `效果 ×${m0} → ×${m}`} · ${fmt(fee)} 點</small></div><button class="bb-btn p" data-syn="${x.id}"${ok ? "" : " disabled"}>合成</button></div>`;
  });
  body.innerHTML = `<div class="bb-row"><span class="bb-note">同一種、同一階的卡：一般卡 6 張、小王卡 5 張、MVP 卡 3 張合成 1 張高一階的卡。一般卡與小王卡最高改⁵+3，MVP 卡最高改⁵+5；熊寶系列卡最高改⁴（Lv5），熊寶卡沒有等級、不用合成。鑲在裝備上的卡不算。</span><span class="bb-note" style="margin-left:auto">卡普拉點數 <b>${fmt(st.kafra)}</b></span></div>
    ${msg ? `<div class="bb-note" style="color:#a24f0c;font-weight:700;text-align:center">${esc(msg)}</div>` : ""}
    <div class="bb-list">${rows.join("") || '<div class="bb-note">卡冊裡沒有可以合成的卡。</div>'}</div>`;
  body.querySelectorAll("[data-syn]").forEach(b => b.onclick = () => cardSynth(synDo(+b.dataset.syn)));
}
globalThis.bbLaps = {cardSellAll, hideApply, lapFor, lapOpen, lapCleared, lapGate, lapChapter, cardSynth, synDo, synList};
(() => { const st = document.createElement("style"); st.textContent = `#bb-laps{margin:6px 0 4px}#bb-laps{width:100%;box-sizing:border-box}#bb-laps .bb-lapbtns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}#bb-laps .ro-btn{min-width:0;white-space:nowrap}#bb-laps .ro-btn.sel{background:#f3b878;color:#5a2d00;border-color:#d9822b}#bb-laps .ro-btn small{display:block;font-size:11px;color:#a24f0c}#bb-laps .bb-lapinfo{margin-top:4px;font-size:12px;color:#7a4520}`; document.head.appendChild(st); })();

// ---------- 遠征裝備掉落：品階 T0～T200，每件 1～5 種技能詞綴（可不同職業） ----------
globalThis.bbDropTier = () => Math.floor(Math.random() * 201);
let skillJobs = null;
function jobIds() { return skillJobs ??= Object.keys(G().Rc).filter(j => j !== "novice"); }
globalThis.bbAddSkills = (affixes, tier, id, job) => {
  try {
    const g = G(), jobs = jobIds(), out = (affixes || []).filter(a => a.stat !== "skill"), want = 1 + Math.floor(Math.random() * 5), seen = new Set();
    for (let k = 0; k < 120 && seen.size < want; k++) { const a = (g.Sh(4, Math.max(4, tier), 0, k ? jobs[Math.floor(Math.random() * jobs.length)] : job) || []).find(a => a.stat === "skill" && a.skill && !seen.has(a.skill)); if (a) { seen.add(a.skill); out.push(a); } }
    return seen.size ? out : affixes;
  } catch { return affixes; }
};

// ---------- 咖啡杯、魔法石：每場遠征各 5% 機率掉落 1 個，附魔在鐵匠 ----------
globalThis.bbStoneDrop = (W, e) => {
  if (!W.bbStones) W.bbStones = BB_STONES.filter(() => Math.random() < BB_STONE_DROP).map(id => ({id, at: 20 + Math.random() * 160}));
  for (const s of W.bbStones) if (!s.got && (W.time >= s.at || e.def.boss === "mvp")) {
    s.got = 1; const st = stash(); st.materials[s.id] = (st.materials[s.id] || 0) + 1; putStash(st);
    try { W.events.onAnnounce(`獲得附魔物「${BB_ENCHANT[s.id].name}」！已放進背包的材料`); } catch {}
  }
};
let enchSkills = null;
function enchPool() {
  if (enchSkills) return enchSkills;
  const g = G(), ids = new Set();
  for (const j of Object.keys(g.Rc)) if (j !== "novice") for (const id of g.Rc[j] || []) ids.add(id);
  for (const t of Object.values(g.It || {})) if (t.learn) ids.add(t.learn);
  return enchSkills = [...ids].filter(id => g.we[id]?.create && g.we[id].name && !id.startsWith("atk_"));
}
function enchantDo(uid, id) {
  const st = stash(), it = st.inventory.find(i => i.uid === uid), E = BB_ENCHANT[id]; if (!it || !E) return "";
  if (it.bbEnch?.[E.key]) return `這件已經有${E.name}附魔了`;
  if ((st.materials[id] || 0) < 1) return `${E.name}不夠`;
  st.materials[id]--; if (st.materials[id] <= 0) delete st.materials[id];
  let msg = `附魔失敗，消耗 1 個${E.name}（裝備不會損壞）`;
  if (Math.random() * 100 < E.rate) {
    let v = 1;
    if (E.key === "skill") { const c = curChar(); let own = new Set(); try { own = new Set(G().VE(c.promotion ?? c.job, G().yg(c).learned).map(x => x.id)); } catch {} const P = enchPool(), Q = P.filter(s => !own.has(s)), L = Q.length ? Q : P; v = L[Math.floor(Math.random() * L.length)]; }
    it.bbEnch = {...it.bbEnch, [E.key]: v};
    msg = E.key === "skill" ? `附魔成功！獲得技能「${G().we[v].name}」` : "附魔成功！每秒恢復 100 HP";
  }
  putStash(st); return msg;
}
function enchantHtml(it, st) {
  const g = G();
  return BB_STONES.map(id => { const E = BB_ENCHANT[id], n = st.materials?.[id] || 0, has = it.bbEnch?.[E.key];
    return `<div class="bb-it"><img src="${g.Ee(id)}" alt=""><div class="nm"><b>${E.name}</b><small>${has ? `已附魔：${E.key === "skill" ? `技能「${esc(g.we[has]?.name ?? has)}」` : "每秒恢復 100 HP"}` : `${E.key === "skill" ? "隨機獲得 1 個職業技能" : "每秒恢復 100 HP"} · 成功率 ${E.rate}% · 持有 ${n} 個`}</small></div><button class="bb-btn p" data-ench="${id}"${has || !n ? " disabled" : ""}>${has ? "已完成" : "附魔"}</button></div>`; }).join("");
}

// ---------- 裝備套裝：裝備說明與遠征關卡顯示 ----------
const ownedIds = () => { const s = new Set(); try { stash().inventory.forEach(i => s.add(i.itemId)); Object.values(data.wh?.pages || {}).forEach(p => p.forEach(i => s.add(i.itemId))); } catch {} return s; };
globalThis.bbSetTip = (itemId, character) => {
  const s = setOf(itemId); if (!s) return ""; const c = character || curChar(); let n = 0;
  try { const inv = stash().inventory; n = setCount(s, new Set(Object.values(c?.equipped || {}).map(u => inv.find(i => i.uid === u)?.itemId))); } catch {}
  return `<div class="bb-settip"><b>${s.name}（穿戴 ${n}／${s.pieces.length}）</b>${s.bonus.map(([k, b]) => `<div class="${n >= k ? "on" : ""}">${k} 件：${setText(b)}</div>`).join("")}</div>`;
};
globalThis.bbStageSets = stageId => {
  const L = stageSets(stageId); if (!L.length) return ""; const g = G(), own = ownedIds();
  return `<div class="stg-sec bb-sets"><div class="box-title">套裝部件（這一關掉得到 ${L.length} 套）</div>${L.map(s => `<div class="bb-set"><div class="bb-seth"><b>${s.name}</b><span>帳號已有 ${setCount(s, own)}／${s.pieces.length}</span></div><div class="bb-setp">${s.pieces.map((p, i) => `<span class="${s.here[i] ? "here" : ""}${p.some(id => own.has(id)) ? " own" : ""}"><img src="${g.Ee(p[0])}" alt="">${p.map(id => esc(g.kt(id))).join("／")}</span>`).join("")}</div><div class="bb-setb">${s.bonus.map(([k, b]) => `<span>${k} 件：${setText(b)}</span>`).join("")}</div></div>`).join("")}<div class="bb-note">綠框是這一關會掉的部件，打勾是帳號已經有的。</div></div>`;
};
(() => { const st = document.createElement("style"); st.textContent = `.bb-settip{margin-top:6px;padding-top:5px;border-top:1px dashed #9ccc9c;font-size:12px;color:#8a8f98}.bb-settip b{color:#2f8f46}.bb-settip .on{color:#2f8f46;font-weight:700}
.bb-sets{background:#f1fbf3!important;border:1.5px solid #3aa356!important}.bb-set{padding:6px 0;border-top:1px dashed #b9dfc2}.bb-seth{display:flex;justify-content:space-between;color:#1f6b35}.bb-setp{display:flex;flex-wrap:wrap;gap:6px;margin:5px 0}.bb-setp span{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border:1px solid #cfd6df;border-radius:999px;background:#fff;color:#7b8594;font-size:13px}.bb-setp img{width:20px;height:20px}.bb-setp .here{border-color:#2f9e4d;color:#1f5130}.bb-setp .own::before{content:"✓";color:#2f9e4d}.bb-setb{display:flex;flex-wrap:wrap;gap:3px 14px;font-size:12px;color:#3f5a48}.bb-sets .bb-note{font-size:12px;color:#5f7a67}
#shop-tiers{max-height:74px;overflow:auto}.bb-tiersel{padding:3px 8px;border:1px solid #cfd8e6;border-radius:8px;background:#fff;color:#33507a;font:inherit}#bb-opt-selltier input{width:80px;padding:4px 6px;text-align:center;border:1px solid #cfd8e6;border-radius:8px;background:#fff;color:#33507a;font:inherit}`; document.head.appendChild(st); })();

// ---------- 設定 > 遊戲：特效開啟／關閉 ----------
const FX_KEY = "bb-fx-off";
function fxApply() { try { globalThis.bbFxOff = localStorage.getItem(FX_KEY) === "1"; } catch { globalThis.bbFxOff = false; } }
fxApply();
function optFx() {
  const sell = document.getElementById("bb-opt-sell"); if (!sell || sell.parentNode.querySelector("#bb-opt-fx")) return;
  const row = document.createElement("div"); row.className = "opt-row"; row.id = "bb-opt-fx";
  const draw = () => {
    const off = !!globalThis.bbFxOff;
    row.innerHTML = `<span><b>特效</b><small>關閉後，出戰中技能與命中的特效不顯示</small></span><div class="seg opt-seg"><button class="ro-btn small${off ? "" : " active"}" data-bbfx="0">開啟</button><button class="ro-btn small${off ? " active" : ""}" data-bbfx="1">關閉</button></div>`;
    row.querySelectorAll("[data-bbfx]").forEach(b => b.onclick = () => { try { localStorage.setItem(FX_KEY, b.dataset.bbfx); } catch {} fxApply(); draw(); });
  };
  draw(); sell.before(row);
}
setInterval(() => { try { optFx(); } catch {} }, 500);
