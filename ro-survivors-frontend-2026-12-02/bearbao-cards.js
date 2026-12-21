// 熊寶卡片（使用者提供的 bear_ro_cards.json）：編號、名稱、能力、備註、Lv1～Lv5 數值。
// 全部卡片：所有部位可裝、所有關卡掉落、同一種卡全身只算一張（取最高等級）。
export const CARD_ROWS = [
  [1, "蜂蜜罐卡", "擊殺回血 (HP)", "擊殺機率 30% 觸發", ["+30", "+60", "+100", "+150", "+220"]],
  [2, "肉球加速卡", "移速 / 脫戰額外", "脫戰 3 秒後啟用額外移速", ["+3% / +5%", "+5% / +8%", "+7% / +11%", "+9% / +14%", "+12% / +18%"]],
  [3, "眠貓卡", "每秒 HP / SP 恢復", "站立不動 3 秒後生效", ["1% / 1%", "1.5% / 1.5%", "2% / 2%", "2.5% / 2.5%", "3.5% / 3.5%"]],
  [4, "炭烤魚卡", "附加火傷", "普攻與物理技能附帶", ["+20", "+45", "+80", "+130", "+200"]],
  [5, "冰塊熊卡", "目標緩速／降攻速", "機率 15%，持續 3 秒", ["-10%", "-15%", "-20%", "-25%", "-30%"]],
  [6, "靜電兔卡", "雷電傷害／彈射數", "攻擊機率 12% 觸發", ["60 / 2 體", "100 / 2 體", "150 / 3 體", "210 / 3 體", "290 / 4 體"]],
  [7, "薄荷葉卡", "異常時間縮短", "受擊時機率 40% 觸發", ["-15%", "-22%", "-30%", "-38%", "-48%"]],
  [8, "閃亮鵝卡", "金幣掉落量", "僅限怪物直接掉落", ["+8%", "+15%", "+22%", "+30%", "+40%"]],
  [9, "磁鐵狐卡", "範圍 / 掉落率", "可與熊寶卡範圍疊加", ["+80 / +2%", "+120 / +4%", "+160 / +6%", "+200 / +8%", "+250 / +10%"]],
  [10, "木盾龜卡", "物防 / 遠傷減免", "持續生效", ["+10 / -4%", "+20 / -7%", "+32 / -10%", "+46 / -13%", "+65 / -17%"]],
  [11, "佔卜鴉卡", "魔攻 / 詠唱縮短", "持續生效", ["+12 / -3%", "+24 / -6%", "+38 / -9%", "+54 / -12%", "+75 / -16%"]],
  [12, "飛羽雀卡", "射程 / 暴擊率", "僅遠程武器生效", ["+20 / +2%", "+35 / +4%", "+50 / +6%", "+65 / +8%", "+85 / +11%"]],
  [13, "尖牙狼卡", "低血量增傷", "目標 HP < 40% 時生效", ["+8%", "+14%", "+20%", "+27%", "+35%"]],
  [14, "毒菇鹿卡", "中毒每秒傷害", "機率 20%，持續 5 秒", ["25", "50", "85", "130", "190"]],
  [15, "櫻花柴卡", "範圍回血量", "機率 10%，範圍 250", ["+40", "+80", "+130", "+190", "+270"]],
  [16, "發條鼠卡", "技能冷卻縮短", "不含裝備主動冷卻", ["-3%", "-6%", "-9%", "-12%", "-16%"]],
  [17, "大胃狸卡", "負重 / 藥水效果", "持續生效", ["+200 / +10%", "+400 / +18%", "+650 / +26%", "+950 / +35%", "+1300 / +45%"]],
  [18, "幽靈綿羊卡", "迴避 / 閃避回 SP", "閃避回 SP 冷卻 1 秒", ["+5 / +3", "+10 / +6", "+15 / +9", "+21 / +13", "+28 / +18"]],
  [19, "熔岩獾卡", "近戰反彈火傷", "反彈值依受擊原始傷害", ["10%", "16%", "22%", "29%", "36%"]],
  [20, "雪球企鵝卡", "周圍敵人緩速", "光環範圍 200", ["-6%", "-10%", "-14%", "-18%", "-23%"]],
  [21, "四葉兔卡", "LUK / 稀有掉落", "持續生效", ["+2 / +1%", "+4 / +2%", "+6 / +3.5%", "+8 / +5%", "+12 / +7%"]],
  [22, "戰鼓猴卡", "每秒攻速疊加 (上限)", "脫戰 4 秒歸零", ["+1% (10%)", "+1.5% (15%)", "+2% (20%)", "+2.5% (25%)", "+3% (30%)"]],
  [23, "抹茶蛙卡", "SP 自然恢復", "持續生效", ["+15%", "+28%", "+42%", "+58%", "+75%"]],
  [24, "岩石象卡", "暈眩／冰凍抗性", "持續生效", ["+15%", "+25%", "+35%", "+45%", "+60%"]],
  [25, "幻彩蝶卡", "技能 SP 消耗減少", "持續生效", ["-5%", "-9%", "-13%", "-17%", "-22%"]],
  [26, "迷你龍卡", "對 Boss 增傷", "持續生效", ["+5%", "+10%", "+15%", "+21%", "+28%"]],
  [27, "起司鼠卡", "雙倍獎勵機率", "寶箱與採集物生效", ["10%", "16%", "22%", "29%", "36%"]],
  [28, "雲朵羊駝卡", "範圍傷害減免", "持續生效", ["-6%", "-11%", "-16%", "-22%", "-28%"]],
  [29, "螢火蟲卡", "暗圖命中 / 視野", "僅夜間或暗屬性地圖", ["+8 / +15%", "+15 / +25%", "+22 / +35%", "+30 / +45%", "+40 / +60%"]],
  [30, "鐵錨蟹卡", "站樁物防提升", "固定免疫擊退效果", ["+12", "+24", "+38", "+54", "+75"]],
  [31, "骰子貓頭鷹卡", "隨機增傷上限", "每次攻擊 25% 機率骰點", ["-10% ~ +25%", "-10% ~ +35%", "-8% ~ +45%", "-5% ~ +58%", "0% ~ +75%"]],
  [32, "蒜頭野豬卡", "不死／惡魔增傷", "持續生效", ["+6%", "+12%", "+18%", "+25%", "+33%"]],
  [33, "浪花海豹卡", "水屬性附加傷害", "機率 18% 擊退 1 格", ["+30", "+60", "+100", "+150", "+220"]],
  [34, "絨毛熊卡", "最大 HP / 抗暴傷", "持續生效", ["+4% / -8%", "+8% / -14%", "+12% / -20%", "+17% / -26%", "+23% / -33%"]],
  [35, "拿鐵熊卡", "全屬性提升", "遠征前 180 秒生效", ["+2", "+3", "+5", "+7", "+10"]],
  [36, "餅乾犬卡", "疊加攻擊力 (上限)", "換圖時重置層數", ["+1 (20)", "+1.5 (30)", "+2 (40)", "+2.5 (50)", "+3 (60)"]],
  [37, "旋風鼬卡", "暴擊額外連擊機率", "連擊造成 60% 普攻傷害", ["12%", "18%", "24%", "30%", "38%"]],
  [38, "護身符貓卡", "致命魔傷減免", "冷卻 60 秒（隨等級 -5 秒）", ["-30%", "-40%", "-50%", "-60%", "-75%"]],
  [39, "伐木狸卡", "植物／昆蟲增傷", "持續生效", ["+6%", "+12%", "+18%", "+25%", "+33%"]],
  [40, "釣魚熊卡", "水生增傷 / 回血", "命中水生怪觸發（冷卻 2 秒）", ["+6% / +15", "+12% / +30", "+18% / +50", "+25% / +75", "+33% / +110"]],
  [41, "馬戲團狐卡", "閃避後暴擊率", "持續 3 秒", ["+12%", "+18%", "+25%", "+32%", "+40%"]],
  [42, "天線兔卡", "小地圖偵測半徑", "顯示菁英怪與寶箱", ["300", "450", "600", "800", "1000"]],
  [43, "磚塊河狸卡", "護盾值 (HP 比例)", "站立 2 秒獲得，冷卻 15 秒", ["8%", "12%", "16%", "21%", "26%"]],
  [44, "辣椒鳥卡", "殘血增傷 / 攻速", "每損失 20% HP 獲得一層", ["+10% / +6%", "+16% / +10%", "+22% / +14%", "+29% / +19%", "+38% / +25%"]],
  [45, "鏡面水母卡", "魔傷反彈比例", "受擊機率 25% 觸發", ["10%", "15%", "21%", "27%", "35%"]],
  [46, "午睡考拉卡", "每秒修復耐久/HP", "脫戰 5 秒後生效", ["+1 / +1%", "+1 / +1.5%", "+2 / +2%", "+2 / +2.5%", "+3 / +3%"]],
  [47, "八音盒鹿卡", "光環隊友攻 / 防", "光環範圍 300", ["+3% / +3%", "+5% / +5%", "+7% / +7%", "+9% / +9%", "+12% / +12%"]],
  [48, "招財貓卡", "結算額外金幣", "依遠征總獲得金幣計算", ["+5%", "+10%", "+15%", "+21%", "+28%"]],
  [49, "藥劑鼠卡", "藥後護盾 (HP 比例)", "持續 4 秒，冷卻 10 秒", ["5%", "8%", "11%", "14%", "18%"]],
  [50, "星光熊卡", "經驗值 / 升級衝擊", "升級對範圍 250 造成傷害", ["+5% / 150", "+9% / 260", "+13% / 390", "+18% / 540", "+24% / 720"]],
];
export const BB_BEAR = 990001, BB_CAT = 990002, CARD_ID = no => 990002 + no;
export const BB_CARDS = [BB_BEAR, BB_CAT, ...CARD_ROWS.map(r => CARD_ID(r[0]))];
export const CARD_TOP = id => id === BB_BEAR ? 0 : 4; // 可再合成幾次：Lv5 為止；熊寶卡沒有等級
const NOTE = { // 遊戲沒有的機制，卡片上照實標明
  3: "遊戲沒有 SP，只恢復 HP", 17: "遊戲沒有負重，只有藥水效果", 18: "遊戲沒有 SP，只有迴避", 23: "遊戲沒有 SP，目前不生效", 25: "遊戲沒有 SP，目前不生效",
  29: "遊戲攻擊必中，只有視野", 34: "怪物沒有暴擊，只有最大 HP", 46: "遊戲沒有耐久，只恢復 HP",
};
const nums = text => (text.replace(/[~,]/g, " ").match(/[+-]?\d+(\.\d+)?/g) || []).map(Number);
const VAL = Object.fromEntries(CARD_ROWS.map(r => [r[0], [[], ...r[4].map(nums)]]));
const pc = x => Math.abs(x) / 100;

// ---------- 能力直接加在角色身上的部分：n＝新等級、o＝已套用等級（不同等級的同一種卡只補差額） ----------
let run = null; // 正在計算能力的那一場遠征
export const cardRun = game => { run = game; };
const V = (no, L, i) => VAL[no][L]?.[i] ?? 0;
const D = (no, n, o, i) => Math.abs(V(no, n, i)) - Math.abs(V(no, o, i));
const cut = p => 1 / (1 - p) - 1;
const STAT = {
  2: (s, n, o) => s.speedMult += D(2, n, o, 0) / 100,
  10: (s, n, o) => s.armor += D(10, n, o, 0),
  11: (s, n, o) => { s.matk += D(11, n, o, 0); s.castHaste += cut(pc(V(11, n, 1))) - cut(pc(V(11, o, 1))); },
  17: (s, n, o) => s.potionMult += D(17, n, o, 1) / 100,
  18: (s, n, o) => s.flee += D(18, n, o, 0) / 100,
  21: (s, n, o) => { s.luk += D(21, n, o, 0); s.discovery += D(21, n, o, 1) / 100; },
  34: (s, n, o) => { const k = (1 + V(34, n, 0) / 100) / (1 + V(34, o, 0) / 100); if (s.ext.advancedJob) s.maxHpMultiplier *= k; else s.maxHp *= k; },
  35: (s, n, o) => { if (run && run.time < 180) for (const k of ["str", "agi", "vit", "int", "dex", "luk"]) s[k] += D(35, n, o, 0); },
  36: (s, n, o) => { const k = run?.bbc?.cookie ?? 0; s.atk += Math.min(V(36, n, 1), k * V(36, n, 0)) - Math.min(V(36, o, 1), k * V(36, o, 0)); },
  50: (s, n, o) => s.expMult += D(50, n, o, 0) / 100,
};
const cardBonus = (no, L) => ({
  apply: s => { const k = "bbc" + no, o = s.ext[k] ?? 0; if (L <= o) return; s.ext[k] = L; s.ext.bbcAny = 1; STAT[no]?.(s, L, o); },
  text: () => { const r = CARD_ROWS.find(x => x[0] === no); return `Lv${L}　${r[2]}：${r[4][L - 1]}（${r[3]}）` + (NOTE[no] ? `※${NOTE[no]}` : ""); },
});
const once = (key, value, text) => ({apply: s => { s.ext[key] = Math.max(s.ext[key] ?? 0, value); }, text: () => text});
const lvl = id => Math.min(5, 1 + Math.floor(id / 1e6));
function bonusOf(id) {
  const base = id % 1e6, L = lvl(id);
  if (base === BB_BEAR) return [once("bbPickup", 300, "自動撿取範圍 300 內的物品")];
  if (base === BB_CAT) return [once("bbCatRevive", L, `Lv${L}　受到致命傷害時直接攔截並恢復至滿血，每場遠征 ${L} 次`)];
  return [cardBonus(base - 990002, L)];
}
export function registerBearCards(define, cards) { for (const id of BB_CARDS) { define(id, null, "any", bonusOf(id)); cards[id].uniquePerCharacter = true; } }
export function levelBearCards(cards) { for (const base of BB_CARDS) for (let id = base + 1e6; cards[id]; id += 1e6) cards[id].bonuses = bonusOf(id); }

// ---------- 遠征中的效果 ----------
let X = null; // 由遊戲主程式提供：種族、屬性、扣血、護盾外觀
export const cardInit = api => { X = api; };
const rnd = () => Math.random();
const L = (g, no) => g.stats?.ext?.["bbc" + no] ?? 0;
const v = (g, no, i = 0) => V(no, L(g, no), i);
const p = (g, no, i = 0) => Math.abs(v(g, no, i)) / 100;
const S = g => g.bbc ??= {fight: -99, buff: {}, asp: 0, drum: 0, crit: -1, cookie: 0, gold: 0, basic: 0, fishAt: 0, guardAt: 0, brickAt: 0, potAt: 0, brick: 0, pot: 0, potUntil: 0, aura: 0, mint: -1, coffee: true};
export const cardSave = g => g.bbc ? {cookie: g.bbc.cookie, gold: g.bbc.gold} : undefined;
export const cardLoad = (g, d) => { if (d) { const s = S(g); s.cookie = +d.cookie || 0; s.gold = +d.gold || 0; } };
const ranged = g => !X.tags(g.basicAttack)?.includes("melee");

export const cardBuff = (g, key) => g.bbc?.buff[key] ?? 0;
export const rangeAdd = g => g.stats.ext.bbc12 && ranged(g) ? v(g, 12) : 0;
export const cooldownMult = (g, basic) => basic ? 1 / (1 + (g.bbc?.asp ?? 0)) : 1 - p(g, 16);
export const pickupAdd = g => v(g, 9);
export const dropMult = g => 1 + p(g, 9, 1);
export const zenyMult = g => 1 + p(g, 8);
export const radar = g => v(g, 42);
export const sightMult = g => 1 + p(g, 29, 1);
export const enemySlow = (g, e) => {
  let k = 1;
  if (e.bbSlowUntil > g.time) k *= 1 - e.bbSlow;
  if (e.bbAuraUntil > g.time) k *= 1 - e.bbAura;
  return k;
};
export const enemyAttackSlow = (g, e) => e.bbSlowUntil > g.time ? 1 - e.bbSlow : 1;
// 玩家身上的緩速、沉默：受擊時觸發薄荷葉卡就縮短；石化另外再乘岩石象卡的抗性
export const statusTime = (g, key) => (key === "slow" || key === "silence") && g.bbc?.mint === g.time ? 1 - p(g, 7) : 1;
export const petrifyTime = g => (1 - p(g, 24)) * (L(g, 7) && rnd() < .4 ? 1 - p(g, 7) : 1);

function extra(g, e, amount, part, color, element, own) {
  if (e.dead || e.removed || amount <= 0) return;
  const a = X.limit(g, e, Math.max(1, Math.round(amount * (element ? X.element(element, e.def.id) : 1))));
  if (!(a > 0)) return;
  g.logDamage(undefined, part, a, e.hp);
  if (e.def.boss === "mvp" && !e.trap) g.mvpDealt += a;
  X.hurt(g, e, a);
  if (g.fxRoom()) g.addNumber(a, e.x + 16, e.y - 12, 50 * (e.def.scale ?? 1), color, 1.2);
  if (e.hp <= 0 && !own) g.killEnemy(e);
}

export function cardDamage(g, e, hit) {
  const x = g.stats.ext; if (!x.bbcAny || hit.final) return 1;
  let m = 1;
  if (x.bbc13 && e.hp < e.maxHp * .4) m *= 1 + p(g, 13);
  if (x.bbc26 && e.def.boss) m *= 1 + p(g, 26);
  if (x.bbc31 && rnd() < .25) { const lo = v(g, 31), hi = v(g, 31, 1); m *= 1 + (lo + rnd() * (hi - lo)) / 100; }
  if (x.bbc32 || x.bbc39 || x.bbc40) {
    const race = X.race(e.def.id);
    if (race === "undead" || race === "demon") m *= 1 + p(g, 32);
    if (race === "plant" || race === "insect") m *= 1 + p(g, 39);
    if (race === "fish") m *= 1 + p(g, 40);
  }
  return m;
}
export function cardHit(g, e, damage, hit, crit) {
  const x = g.stats.ext; if (!x.bbcAny || !(damage > 0)) return;
  const s = S(g); s.fight = g.time;
  if (hit.final) return;
  const basic = hit.src === g.basicAttack;
  if (basic && !crit) s.basic = damage;
  if (x.bbc4 && (basic || X.tags(hit.src)?.includes("physical"))) extra(g, e, v(g, 4), "炭烤魚卡", 0xff7a2e, "fire", true);
  if (x.bbc33) { extra(g, e, v(g, 33), "浪花海豹卡", 0x4fb7ff, "water", true); if (rnd() < .18) g.applyStatus(e, {knock: 90, fromX: g.player.x, fromY: g.player.y}); }
  if (x.bbc37 && crit && rnd() < p(g, 37)) extra(g, e, (s.basic || damage) * .6, "旋風鼬卡", 0xd8f7c4, null, true);
  if (x.bbc5 && rnd() < .15) { e.bbSlow = p(g, 5); e.bbSlowUntil = g.time + 3; }
  if (x.bbc14 && rnd() < .2) { g.dotSeen = true; g.addPoison(e, "bbc14", "毒菇鹿卡", v(g, 14), 5); }
  if (x.bbc15 && rnd() < .1) { g.healPlayer(v(g, 15)); if (g.coop) g.shareParty({heal: v(g, 15), area: [g.player.x, g.player.y, 250]}); }
  if (x.bbc40 && g.time >= s.fishAt && X.race(e.def.id) === "fish") { s.fishAt = g.time + 2; g.healPlayer(v(g, 40, 1)); }
  if (x.bbc6 && rnd() < .12) {
    const near = g.enemiesInRadius(e.x, e.y, 260).filter(o => o !== e && !o.dead).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)).slice(0, v(g, 6, 1));
    X.bolt(g, e, near);
    extra(g, e, v(g, 6), "靜電兔卡", 0xffe14a, "wind", true);
    for (const o of near) extra(g, o, v(g, 6), "靜電兔卡", 0xffe14a, "wind");
  }
}
export function cardKill(g) {
  const x = g.stats.ext; if (!x.bbcAny || g.player.dead) return;
  if (x.bbc1 && rnd() < .3) g.healPlayer(v(g, 1));
  if (x.bbc36) { const s = S(g); if (s.cookie * v(g, 36) < v(g, 36, 1)) { s.cookie++; s.dirty = true; } }
}
export const cardDodge = g => { if (g.stats.ext.bbc41) S(g).crit = g.time + 3; };

// 受傷：kind 為 melee 近身、shot 遠程、skill 怪物技能、area 地面與爆炸；raw 為減傷前傷害
export function cardHurt(g, amount, by) {
  const x = g.stats.ext, s = g.bbc; if (!x.bbcAny || !(amount > 0)) return amount;
  const st = s ?? S(g), h = g.bbBlow ?? {}, far = h.kind === "shot" || h.kind === "skill" && by && Math.hypot(by.x - g.player.x, by.y - g.player.y) > 150;
  const magic = h.kind === "skill" || h.kind === "shot" && by && X.elementOf(by.def.id) !== "neutral";
  st.fight = g.time;
  let l = amount;
  if (!h.fixed) {
    if (far) l *= 1 - p(g, 10, 1);
    if (h.kind === "skill" || h.kind === "area") l *= 1 - p(g, 28);
  }
  if (x.bbc38 && magic && g.hp - l <= 0 && g.time >= st.guardAt) { st.guardAt = g.time + 60 - 5 * (L(g, 38) - 1); l *= 1 - p(g, 38); g.events.onAnnounce("護身符貓卡：減免致命魔法傷害"); }
  if (by && !by.dead) {
    if (x.bbc19 && h.kind === "melee") extra(g, by, h.raw * p(g, 19), "熔岩獾卡", 0xff7a2e, "fire");
    if (x.bbc45 && magic && rnd() < .25) extra(g, by, h.raw * p(g, 45), "鏡面水母卡", 0xc79bff);
  }
  if (x.bbc7 && rnd() < .4) { st.mint = g.time; for (const k of ["slow", "silence"]) { const b = g.buffs.get(k); if (b?.until > g.time) b.until = g.time + (b.until - g.time) * (1 - p(g, 7)); } }
  l = Math.max(1, Math.round(l));
  for (const k of ["pot", "brick"]) {
    if (!(st[k] > 0) || k === "pot" && st.potUntil <= g.time) continue;
    const a = Math.min(l, st[k]); st[k] -= a; l -= a;
    g.addNumber(a, g.player.x - 12, g.player.y, 100, 0x7fd4ff, 1.2);
  }
  return l;
}
function shield(g, key, amount, secs) {
  const s = S(g); s[key] = Math.round(amount);
  if (key === "pot") s.potUntil = g.time + secs;
  X.bubble(g, () => s[key] > 0 && (key !== "pot" || s.potUntil > g.time) ? 1 : 0);
}
export function cardPotion(g) { const s = S(g); if (L(g, 49) && g.time >= s.potAt) { s.potAt = g.time + 10; shield(g, "pot", g.stats.maxHp * p(g, 49), 4); } }
export function cardChest(g) {
  if (!L(g, 27) || rnd() >= p(g, 27)) return;
  const list = g.rollChest(); if (!list.length) return;
  const e = list[Math.floor(rnd() * list.length)];
  g.runItems.choose(e); g.events.onLoot("起司鼠卡：多得一件 " + g.runItemName(e.slot, e.item), e.quality);
}
export function cardLevelUp(g) {
  if (!L(g, 50) || g.player.dead) return;
  X.ring(g, 250);
  for (const e of g.enemiesInRadius(g.player.x, g.player.y, 250)) extra(g, e, v(g, 50, 1), "星光熊卡", 0xffe98a);
}
export const cardGold = (g, n) => { if (L(g, 48) && n > 0) S(g).gold += n; };
// 金幣只在單場內使用，結算的額外金幣直接換成同數量的卡普拉點數
export function cardSettle(g) { const s = g?.bbc; if (!s || s.paid || !L(g, 48)) return 0; s.paid = true; return Math.round(s.gold * p(g, 48)); }

export function cardTick(g, dt) {
  const x = g.stats.ext; if (!x.bbcAny && !g.bbc && !g.coop) return;
  const s = S(g), idle = g.time - s.fight, b = s.buff, missing = Math.floor((1 - g.hp / g.stats.maxHp) * 5 + 1e-9);
  s.drum = x.bbc22 && idle < 4 ? Math.min(p(g, 22, 1), s.drum + p(g, 22) * dt) : 0;
  s.asp = s.drum + missing * p(g, 44, 1);
  b.speed = x.bbc2 && idle >= 3 ? p(g, 2, 1) : 0;
  b.crit = (x.bbc12 && ranged(g) ? p(g, 12, 1) : 0) + (s.crit > g.time ? p(g, 41) : 0);
  b.armor = x.bbc30 && g.stillTime > .5 ? v(g, 30) : 0;
  const mate = k => { const f = g.buffs.get(k); return f && f.until > g.time ? f.value : 0; };
  b.damage = missing * p(g, 44) + Math.max(p(g, 47), mate("bbcAtk"));
  b.reduction = Math.max(p(g, 47, 1), mate("bbcDef"));
  if (!x.bbcAny || g.player.dead) return;
  const heal = (x.bbc3 && g.stillTime >= 3 ? p(g, 3) : 0) + (x.bbc46 && idle >= 5 ? p(g, 46, 1) : 0);
  if (heal) g.trickleHeal(g.stats.maxHp * heal * dt);
  if (x.bbc43 && g.stillTime >= 2 && g.time >= s.brickAt) { s.brickAt = g.time + 15; shield(g, "brick", g.stats.maxHp * p(g, 43)); }
  if ((s.aura -= dt) <= 0) {
    s.aura = .25;
    if (x.bbc20) for (const e of g.enemiesInRadius(g.player.x, g.player.y, 200)) { e.bbAura = p(g, 20); e.bbAuraUntil = g.time + .4; }
    if (x.bbc47 && g.coop && g.time >= (s.songAt ?? 0)) { s.songAt = g.time + 1; g.shareParty({area: [g.player.x, g.player.y, 300], buffs: [["bbcAtk", p(g, 47), 1.6], ["bbcDef", p(g, 47, 1), 1.6]]}); }
  }
  if (x.bbc35 && s.coffee && g.time >= 180) { s.coffee = false; s.dirty = true; }
  if (s.dirty && g.time >= (s.calcAt ?? 0)) { s.dirty = false; s.calcAt = g.time + 1; g.recomputeStats(); }
}
