// 熊寶RO：第三～五章關卡、怪物、首領招式、裝備套裝，以及熊寶卡／咖啡貓卡／咖啡杯／魔法石
// 關卡強度、波次與首領招式為熊寶自訂；名稱以繁體中文為鍵，其他語言沿用中文名稱。

// ---------- 怪物 ----------
// [id, 圖, 名稱, 等級, 種族, 屬性, 體型, 半徑, 速度]；血量、傷害依等級換算
const MOB = [
  // 第三章 天津
  ["bb_miyabi", "miyabi_doll", "雅人形", 70, "demon", "shadow", "medium", 15, 112], ["bb_kasa", "kasa", "傘妖", 70, "formless", "fire", "medium", 17, 118],
  ["bb_shinobi", "shinobi", "忍者怨靈", 71, "demihuman", "shadow", "medium", 15, 146], ["bb_toad", "poison_toad", "毒蟾蜍", 71, "animal", "poison", "medium", 18, 96], ["bb_karakasa", "karakasa", "唐傘怪", 72, "formless", "neutral", "small", 14, 128],
  // 吉芬尼亞
  ["bb_fakeangel", "false_angel", "偽天使", 73, "angel", "holy", "small", 14, 120], ["bb_incubus", "incubus", "夢魔", 74, "demon", "shadow", "medium", 16, 130],
  ["bb_succubus", "succubus", "魅魔", 74, "demon", "shadow", "medium", 16, 134], ["bb_violy", "violy", "薇奧莉", 75, "demihuman", "neutral", "medium", 16, 104], ["bb_deleter", "deleter", "天空殲滅者", 75, "dragon", "fire", "medium", 18, 126],
  // 托爾火山
  ["bb_salamander", "salamander", "沙羅曼達", 77, "formless", "fire", "large", 20, 106], ["bb_kaho", "kaho", "鬼火", 76, "demon", "fire", "medium", 14, 136],
  ["bb_magmaring", "magmaring", "岩漿波利", 76, "formless", "fire", "small", 13, 116], ["bb_lavagolem", "lava_golem", "熔岩巨石怪", 78, "formless", "fire", "large", 22, 80], ["bb_explosion", "explosion", "爆炎蝙蝠", 77, "animal", "fire", "small", 13, 150],
  // 達納托斯之塔
  ["bb_darkframe", "dark_frame", "黑暗畫框", 79, "demon", "shadow", "medium", 16, 110], ["bb_plasma", "plasma", "電漿", 79, "formless", "ghost", "small", 13, 130],
  ["bb_solace", "lady_solace", "慰藉", 80, "angel", "holy", "medium", 16, 112], ["bb_shelter", "mistress_of_shelter", "庇護", 80, "angel", "holy", "medium", 15, 124], ["bb_retribution", "baroness_of_retribution", "報復", 81, "demon", "shadow", "medium", 16, 128],
  // 第四章 朱諾遺跡
  ["bb_dimik", "dimik", "迪米克", 83, "formless", "wind", "medium", 16, 122], ["bb_venatu", "venatu", "貝納圖", 83, "formless", "neutral", "medium", 16, 116],
  ["bb_archdam", "archdam", "亞克達姆", 84, "demihuman", "neutral", "large", 20, 102], ["bb_photon", "photon_cannon", "光子砲", 84, "formless", "wind", "medium", 15, 60],
  // 齊爾的機械工廠
  ["bb_aliot", "aliot", "愛麗俄", 86, "demihuman", "neutral", "large", 18, 110], ["bb_alicel", "alicel", "愛麗瑟", 86, "demihuman", "neutral", "medium", 16, 120],
  ["bb_aliza", "aliza", "愛麗莎", 87, "demihuman", "neutral", "medium", 15, 126], ["bb_constant", "constant", "康斯坦特", 87, "formless", "shadow", "small", 13, 148],
  // 生體工學研究所
  ["bb_egnigem", "egnigem_cenia", "伊格尼姆", 89, "demihuman", "fire", "medium", 15, 128], ["bb_armeyer", "armeyer_dinze", "亞美爾", 89, "demihuman", "earth", "medium", 15, 116], ["bb_errende", "errende_ebecee", "艾蓮德", 89, "demihuman", "holy", "medium", 15, 112],
  ["bb_wickebine", "wickebine_tres", "薇可賓", 90, "demihuman", "poison", "medium", 15, 150], ["bb_kavach", "kavach_icarus", "卡巴奇", 90, "demihuman", "wind", "medium", 15, 126], ["bb_laurell", "laurell_weinder", "羅瑞爾", 90, "demihuman", "ghost", "medium", 15, 110],
  // 第五章 索格拉特沙漠
  ["bb_sandman", "sandman", "泥人", 93, "formless", "earth", "medium", 16, 104], ["bb_hode", "hode", "蚯蚓", 93, "animal", "earth", "medium", 17, 100],
  ["bb_scorpion", "scorpion", "毒蠍", 94, "insect", "fire", "small", 14, 134], ["bb_frilldora", "frilldora", "傘蜥", 94, "animal", "fire", "medium", 17, 124], ["bb_desertwolf", "desert_wolf", "沙漠之狼", 95, "animal", "fire", "medium", 17, 146],
  // 螞蟻地獄
  ["bb_andre", "andre", "工蟻", 95, "insect", "earth", "small", 13, 118], ["bb_deniro", "deniro", "紅蟻", 95, "insect", "earth", "small", 13, 124], ["bb_vitata", "vitata", "蜜蟻", 96, "insect", "earth", "small", 15, 96], ["bb_giearth", "giearth", "地精", 96, "demon", "earth", "small", 14, 130],
  // 人面獅身像
  ["bb_requiem", "requiem", "安魂者", 97, "demihuman", "shadow", "medium", 15, 122], ["bb_marduk", "marduk", "馬爾杜克", 97, "demihuman", "fire", "large", 17, 112], ["bb_pasana", "pasana", "巴薩那", 98, "demihuman", "fire", "medium", 17, 132], ["bb_mimic", "mimic", "邪惡箱", 98, "formless", "neutral", "medium", 15, 152], ["bb_verit", "c5_verit", "腐屍王", 98, "undead", "undead", "medium", 16, 98],
  // 次元裂縫
  ["bb_nightterror", "nightmare_terror", "七彩夢魘", 99, "demon", "shadow", "large", 20, 138], ["bb_minidemon", "mini_demon", "狂暴小惡魔", 99, "demon", "fire", "small", 14, 144], ["bb_seeker", "seeker", "探尋者", 99, "formless", "wind", "small", 14, 126], ["bb_wraith", "wraith", "惡靈", 99, "undead", "undead", "medium", 16, 116],
];
// 首領：[id, 圖, 名稱, 等級, 種族, 屬性, 體型, 半徑, 速度, 血量(百萬), 傷害, 放大, 級別]
const BOSS = [
  ["bb_tengu", "tengu", "天狗", 72, "demon", "earth", "large", 34, 112, 2.9, 128, 1.2, "mini"], ["bb_nymph", "evil_nymph", "邪惡精靈", 73, "demon", "shadow", "medium", 30, 116, 3.3, 134, 1.35, "mini"], ["bb_samurai", "samurai_specter", "武士亡靈", 74, "demihuman", "shadow", "large", 40, 116, 7.2, 172, 1.2, "mvp"],
  ["bb_incubus_lord", "incubus_duke", "夢魔公爵", 75, "demon", "shadow", "medium", 30, 120, 3.7, 138, 1.35, "mini"], ["bb_succubus_lady", "succubus_duchess", "魅魔女爵", 75, "demon", "shadow", "medium", 30, 120, 3.7, 138, 1.35, "mini"], ["bb_randgris", "valkyrie_randgris", "女武神 蘭特克力斯", 77, "angel", "holy", "large", 42, 114, 8.4, 182, 1.15, "mvp"],
  ["bb_lavaking", "lava_golem_king", "熔岩巨像", 78, "formless", "fire", "large", 36, 88, 4.6, 150, 1.25, "mini"], ["bb_fireimp", "fire_imp", "火焰小鬼王", 78, "demon", "fire", "small", 28, 132, 4.2, 144, 1.7, "mini"], ["bb_ifrit", "ifrit", "伊夫利特", 80, "formless", "fire", "large", 44, 112, 9.8, 194, 1.1, "mvp"],
  ["bb_odium", "odium_of_thanatos", "達納托斯的憎恨", 81, "undead", "ghost", "medium", 32, 112, 5.0, 154, 1.3, "mini"], ["bb_despero", "despero_of_thanatos", "達納托斯的絕望", 81, "undead", "ghost", "medium", 32, 112, 5.0, 154, 1.3, "mini"], ["bb_thanatos", "memory_of_thanatos", "達納托斯的記憶", 82, "demon", "ghost", "large", 44, 114, 11.5, 206, 1.15, "mvp"],
  ["bb_monemus", "monemus", "莫內慕斯", 84, "formless", "neutral", "large", 34, 80, 5.8, 162, 1.2, "mini"], ["bb_apocalipse", "apocalipse", "阿修羅機械戰士", 85, "formless", "neutral", "large", 34, 110, 6.2, 168, 1.25, "mini"], ["bb_vesper", "vesper", "貝思波", 86, "animal", "holy", "large", 42, 124, 13.5, 218, 1.15, "mvp"],
  ["bb_rsx", "rsx_0806", "RSX-0806", 87, "formless", "neutral", "large", 38, 100, 6.8, 174, 1.1, "mini"], ["bb_gemini", "gemini_s58", "雙子星-S58", 88, "formless", "water", "medium", 32, 118, 6.8, 174, 1.3, "mini"], ["bb_kiel", "kiel_d01", "齊爾-D-01", 89, "formless", "shadow", "medium", 38, 128, 15.5, 230, 1.15, "mvp"],
  ["bb_howard", "whitesmith_howard", "神工匠 浩爾得", 90, "demihuman", "earth", "medium", 30, 118, 7.6, 182, 1.25, "mini"], ["bb_eremes", "assassin_cross_eremes", "十字刺客 艾勒梅斯", 91, "demihuman", "poison", "medium", 30, 140, 8.4, 188, 1.25, "mini"], ["bb_seyren", "lord_knight_seyren", "騎士領主 賽依連", 92, "demihuman", "fire", "medium", 36, 126, 18, 244, 1.3, "mvp"],
  ["bb_margaretha", "high_priest_margaretha", "神官 瑪嘉雷特", 92, "demihuman", "holy", "medium", 30, 112, 8.6, 186, 1.25, "mini"], ["bb_cecil", "sniper_cecil", "神射手 迪文", 92, "demihuman", "wind", "medium", 30, 126, 8.8, 194, 1.25, "mini"], ["bb_kathryne", "high_wizard_kathryne", "超魔導師 凱特莉娜", 93, "demihuman", "ghost", "medium", 36, 116, 20, 256, 1.3, "mvp"],
  ["bb_colossus", "sandman_colossus", "沙漠巨像", 95, "formless", "earth", "large", 34, 96, 9.6, 200, 1.35, "mini"], ["bb_wolfalpha", "desert_wolf_alpha", "沙漠之狼首領", 95, "animal", "fire", "large", 32, 148, 9.4, 204, 1.5, "mini"], ["bb_phreeoni", "phreeoni", "皮里恩", 96, "animal", "neutral", "large", 42, 108, 22.5, 268, 1.1, "mvp"],
  ["bb_antcaptain", "soldier_ant_captain", "兵蟻隊長", 97, "insect", "earth", "large", 32, 126, 10.4, 210, 1.4, "mini"], ["bb_purplemaya", "maya_purple", "狂暴蟻后", 97, "insect", "earth", "large", 36, 112, 11.2, 216, .95, "mini"], ["bb_maya", "maya", "蟻后", 98, "insect", "earth", "large", 44, 108, 25, 282, 1.1, "mvp"],
  ["bb_anubis", "anubis", "安畢斯", 98, "demihuman", "undead", "large", 36, 108, 12, 222, 1.2, "mini"], ["bb_amonra", "amon_ra", "古埃及王", 99, "demihuman", "earth", "large", 38, 70, 13, 228, 1.05, "mini"], ["bb_pharaoh", "pharaoh", "法老王", 99, "demihuman", "shadow", "large", 42, 118, 28, 296, 1.15, "mvp"],
  ["bb_incarnation", "morocc_incarnation_1", "魔王化身", 99, "demon", "shadow", "large", 36, 122, 14, 236, 1.2, "mini"], ["bb_trueincarnation", "morocc_incarnation_true", "魔王化身・真", 99, "demon", "shadow", "large", 38, 122, 15.5, 244, 1.2, "mini"], ["bb_morocc", "wounded_morocc", "受傷的魔王莫洛克", 99, "demon", "shadow", "large", 48, 110, 34, 316, 1.05, "mvp"],
];
const LV = lv => (lv - 64) / 35;
export const CH_MONSTERS = [
  ...MOB.map(([id, , name, level, , , size, radius, speed]) => ({
    id, name, sprite: id, level, speed, radius,
    hp: Math.round((size === "large" ? 4600 : size === "medium" ? 3500 : 2800) * (1 + LV(level))),
    damage: Math.round(39 * (1 + .5 * LV(level))), exp: Math.round(20 * (1 + .9 * LV(level))),
  })),
  ...BOSS.map(([id, , name, level, , , , radius, speed, hp, damage, scale, boss]) => ({
    id, name, sprite: id, level, speed, radius, scale, boss, damage, hp: Math.round(hp * 1e6),
    exp: Math.round(boss === "mvp" ? 4400 + 120 * (level - 74) : 1800 + 60 * (level - 72)), ...(boss === "mvp" ? {lootRolls: 2} : {}),
  })),
];
export const CH_SPRITES = Object.fromEntries([...MOB, ...BOSS].map(([id, file]) => [id, file]));
export const CH_TRAITS = Object.fromEntries([...MOB, ...BOSS].map(([id, , , , race, element, size]) => [id, [race, element, size]]));

// ---------- 關卡 ----------
// ch：章；step：強度階（接在生體工學研究所之後，每階怪物強度 ×1.12）
const S = (ch, id, name, place, map, levels, gsMin, pool, bosses) => ({ch, id, name, place, map, levels, gsMin, pool, bosses});
// 出發點：主要可走區域內、周圍空曠的格子
const START = {"bb_amatsu": [167, 153], "bb_gefenia": [150, 152], "bb_thor": [147, 147], "bb_thanatos_tower": [58, 126], "bb_juperos": [72, 178], "bb_kielfactory": [125, 125], "bb_biolab3": [140, 184], "bb_biolab4": [72, 140], "bb_sograt": [200, 208], "bb_anthell": [130, 226], "bb_sphinx": [94, 131], "bb_rift": [194, 109]};
const LIST = [
  S(3, "bb_amatsu", "天津", "櫻花島", "amatsu", "70–74", 600, ["bb_miyabi", "bb_kasa", "bb_shinobi", "bb_toad", "bb_karakasa"], ["bb_tengu", "bb_nymph", "bb_samurai"]),
  S(3, "bb_gefenia", "吉芬尼亞", "吉芬地下遺跡", "gefenia01", "73–77", 650, ["bb_fakeangel", "bb_incubus", "bb_succubus", "bb_violy", "bb_deleter"], ["bb_incubus_lord", "bb_succubus_lady", "bb_randgris"]),
  S(3, "bb_thor", "托爾火山", "火山內部", "thor_v03", "76–80", 700, ["bb_magmaring", "bb_kaho", "bb_salamander", "bb_explosion", "bb_lavagolem"], ["bb_lavaking", "bb_fireimp", "bb_ifrit"]),
  S(3, "bb_thanatos_tower", "達納托斯之塔", "高塔七樓", "tha_t07", "79–82", 750, ["bb_darkframe", "bb_plasma", "bb_solace", "bb_shelter", "bb_retribution"], ["bb_odium", "bb_despero", "bb_thanatos"]),
  S(4, "bb_juperos", "朱諾遺跡", "古代都市中樞", "juperos_02", "83–86", 850, ["bb_dimik", "bb_venatu", "bb_archdam", "bb_photon"], ["bb_monemus", "bb_apocalipse", "bb_vesper"]),
  S(4, "bb_kielfactory", "齊爾的機械工廠", "工廠內部", "kh_dun02", "86–89", 920, ["bb_aliot", "bb_alicel", "bb_aliza", "bb_constant"], ["bb_rsx", "bb_gemini", "bb_kiel"]),
  S(4, "bb_biolab3", "生體工學研究所 3 樓", "封鎖區", "lhz_dun03", "89–92", 1000, ["bb_egnigem", "bb_wickebine", "bb_armeyer", "bb_errende"], ["bb_howard", "bb_eremes", "bb_seyren"]),
  S(4, "bb_biolab4", "研究所最深處", "核心實驗室", "lhz_dun03", "90–93", 1080, ["bb_kavach", "bb_laurell", "bb_egnigem", "bb_errende"], ["bb_margaretha", "bb_cecil", "bb_kathryne"]),
  S(5, "bb_sograt", "索格拉特沙漠", "沙漠南部", "moc_fild17", "93–96", 1200, ["bb_sandman", "bb_hode", "bb_scorpion", "bb_frilldora", "bb_desertwolf"], ["bb_colossus", "bb_wolfalpha", "bb_phreeoni"]),
  S(5, "bb_anthell", "螞蟻地獄", "地底巢穴", "anthell02", "95–98", 1300, ["bb_andre", "bb_deniro", "bb_vitata", "bb_giearth"], ["bb_antcaptain", "bb_purplemaya", "bb_maya"]),
  S(5, "bb_sphinx", "人面獅身像", "最底層", "in_sphinx5", "97–99", 1400, ["bb_requiem", "bb_marduk", "bb_pasana", "bb_mimic", "bb_verit"], ["bb_anubis", "bb_amonra", "bb_pharaoh"]),
  S(5, "bb_rift", "次元裂縫", "魔王封印地", "moc_fild22", "99–99", 1550, ["bb_nightterror", "bb_minidemon", "bb_seeker", "bb_wraith"], ["bb_incarnation", "bb_trueincarnation", "bb_morocc"]),
];
const waves = p => { const at = i => p[i % p.length]; return [
  {from: 0, to: 90, pool: [at(0), at(1), at(2)], perSecond: 1.5, maxAlive: 68},
  {from: 90, to: 180, pool: [at(1), at(2), at(3), at(0)], perSecond: 2.2, maxAlive: 105},
  {from: 180, to: 360, pool: [at(2), at(3), at(4), at(1)], perSecond: 3, maxAlive: 150},
  {from: 360, to: 540, pool: [at(3), at(4), at(0), at(2)], perSecond: 3.7, maxAlive: 200},
  {from: 540, to: 720, pool: [...p], perSecond: 4.3, maxAlive: 230},
]; };
export const CH_STAGES = Object.fromEntries(LIST.map((s, i) => [s.id, {
  map: s.map, bgm: s.id, runLength: 720, mvpTime: 180, jobCap: 100, jobExp: 4.4 + .15 * i, mobExp: 3 + .15 * i, preload: ["fx_pyramid_blackbubble"],
  start: START[s.id], waves: waves(s.pool), bosses: s.bosses.map((id, k) => ({t: 180 * (k + 1), id})),
  mobCurve: {like: "payon_cave", mult: 1.3 * 1.15 * 1.1 * 1.12 ** (8 + i), hpMult: 1.1},
  ramp: {hp: .104, damage: .3, gems: .25, full: 450, early: {hp: .24, until: 60}},
  climb: 2.059, hpClimb: 2.091, mobHp: .791, mobAtk: .857, mobDmg: .75, gemExp: 1.38,
}]));
export const CH_CARDS = LIST.map((s, i) => ({id: s.id, name: s.name, place: s.place, levels: s.levels, tier: 4, gsMin: s.gsMin, after: i ? LIST[i - 1].id : "biolab_b1"}));
export const CH_MAP_NAMES = Object.fromEntries(LIST.filter(s => s.map !== "anthell02").map(s => [s.map, s.name]));
// 每章最後一關，分頁在這裡換章
export const CH_LAST = new Set([..."345"].map(c => LIST.filter(s => s.ch === +c).at(-1).id));

// ---------- 首領招式 ----------
export function chBossSkills({K, slash, burst, rain, leap, dash, blink, summon, rings, repeat, spin}) {
  const kit = (el, add) => ({
    blade: [K("連環斬", 5, 290, slash(285, .85, 1000, 2.2)), K("疾衝", 8, 560, dash(540, 90, 1000, 2.2)), spin("旋風斬", 10, 4)],
    beast: [K("猛撲", 7, 480, leap(110, 1100, 2.2)), K("狂奔", 9, 600, repeat(3, .9, dash(460, 90, 850, 1.8))), K("震地", 11, 280, burst(255, 1450, 2.4))],
    caster: [K("落雷", 7, 650, rain(7, 80, 1100, .22, 220, 1.8, el)), K("爆發", 10, 290, burst(260, 1400, 2.4, el)), K("瞬移突襲", 9, 620, blink(150, 1150, 2.1))],
    giant: [K("重擊", 6, 310, slash(305, 1, 1100, 2.4)), K("震波", 12, 620, rings([160, 320, 480], 1.25, 2200, 2)), K("落石", 9, 650, rain(6, 86, 1200, .25, 210, 1.8, "dust"))],
  });
  const add = (id, type, el, minion, n = 3) => [id, [...kit(el)[type], ...(minion ? [K("召集手下", 18, 700, summon(minion, n))] : [])]];
  return Object.fromEntries([
    add("bb_tengu", "beast", "dust"), add("bb_nymph", "caster", "holy"), add("bb_samurai", "blade", "slash", "bb_shinobi"),
    add("bb_incubus_lord", "caster", "dark"), add("bb_succubus_lady", "caster", "dark"), add("bb_randgris", "blade", "holy", "bb_fakeangel"),
    add("bb_lavaking", "giant", "fire"), add("bb_fireimp", "caster", "fire"), add("bb_ifrit", "caster", "fire", "bb_kaho", 4),
    add("bb_odium", "caster", "dark"), add("bb_despero", "blade", "dark"), add("bb_thanatos", "blade", "dark", "bb_darkframe"),
    add("bb_monemus", "giant", "gold"), add("bb_apocalipse", "giant", "gold"), add("bb_vesper", "beast", "holy", "bb_dimik"),
    add("bb_rsx", "giant", "gold"), add("bb_gemini", "caster", "water"), add("bb_kiel", "caster", "dark", "bb_alicel"),
    add("bb_howard", "giant", "gold"), add("bb_eremes", "blade", "venom"), add("bb_seyren", "blade", "slash", "bb_egnigem"),
    add("bb_margaretha", "caster", "holy"), add("bb_cecil", "caster", "slash"), add("bb_kathryne", "caster", "fire", "bb_laurell"),
    add("bb_colossus", "giant", "dust"), add("bb_wolfalpha", "beast", "slash"), add("bb_phreeoni", "beast", "dust", "bb_scorpion", 4),
    add("bb_antcaptain", "beast", "dust"), add("bb_purplemaya", "caster", "venom"), add("bb_maya", "caster", "dust", "bb_deniro", 5),
    add("bb_anubis", "caster", "holy"), add("bb_amonra", "caster", "gold"), add("bb_pharaoh", "caster", "dark", "bb_verit", 4),
    add("bb_incarnation", "blade", "dark"), add("bb_trueincarnation", "caster", "dark"), add("bb_morocc", "giant", "dark", "bb_minidemon", 5),
  ]);
}

// ---------- 套裝 ----------
// pieces：每一格任一件即可；bonus：件數 → 能力
export const CH_SETS = [
  {id: "tsukuyomi", name: "月詠套裝", pieces: [[5142], [2327], [2645], [2747]], bonus: [[2, {agi: 4, luk: 4}], [3, {flee: .04, crit: .03}], [4, {dmg: .1}]]},
  {id: "sabbath", name: "魔宴套裝", pieces: [[5072, 5066], [5068], [2536], [2647], [2432]], bonus: [[2, {int: 4, dex: 3}], [3, {dmg: .05}], [4, {boss: .06}], [5, {dmg: .05}]]},
  {id: "ifrit", name: "炎魔套裝", pieces: [[5420], [5421], [2344], [2554], [2683]], bonus: [[2, {str: 4, vit: 3}], [3, {hpPct: .06}], [4, {dmg: .06}], [5, {dmg: .04, critDmg: .08}]]},
  {id: "thanatos", name: "冥府套裝", pieces: [[5502, 5371, 5482, 2290], [15000], [2425], [2732, 2728, 2638], [18505]], bonus: [[2, {crit: .03}], [3, {critDmg: .1}], [4, {dmg: .06}], [5, {dmg: .04, boss: .08}]]},
  {id: "fallenknight", name: "墮落騎士團套裝", pieces: [[5162], [2319, 2315], [2266], [2408]], bonus: [[2, {str: 5, vit: 5}], [3, {hpPct: .08, dmg: .04}], [4, {dmg: .1, boss: .08}]]},
  {id: "sanddynasty", name: "沙之王朝套裝", pieces: [[5166], [2388], [2577], [2459], [2675]], bonus: [[2, {crit: .05}], [3, {critDmg: .15}], [4, {dmg: .12, boss: .08}], [5, {dmg: .1, boss: .08}]]},
];
const SET_TXT = {str: v => `STR +${v}`, agi: v => `AGI +${v}`, vit: v => `VIT +${v}`, int: v => `INT +${v}`, dex: v => `DEX +${v}`, luk: v => `LUK +${v}`, dmg: v => `傷害 +${pct(v)}`, crit: v => `暴擊率 +${pct(v)}`, critDmg: v => `暴擊傷害 +${pct(v)}`, flee: v => `閃避 +${pct(v)}`, hpPct: v => `最大 HP +${pct(v)}`, boss: v => `對頭目與菁英的傷害 +${pct(v)}`};
const pct = v => Math.round(v * 1000) / 10 + "%";
const SET_ADD = {dmg: "damageMult", crit: "critChance", critDmg: "critMult", flee: "flee", boss: "bossEliteMult"};
export const setText = b => Object.entries(b).map(([k, v]) => SET_TXT[k](v)).join("、");
export const setOf = id => CH_SETS.find(s => s.pieces.some(p => p.includes(+id)));
export function setCount(set, itemIds) { return set.pieces.filter(p => p.some(id => itemIds.has(id))).length; }
export function setBonuses(itemIds) {
  const out = [], ids = new Set(itemIds);
  for (const s of CH_SETS) { const n = setCount(s, ids); for (const [need, b] of s.bonus) if (n >= need) out.push(b); }
  return out;
}
export function applySet(stats, b) { for (const [k, v] of Object.entries(b)) if (k === "hpPct") stats.maxHp *= 1 + v; else { const f = SET_ADD[k] ?? k; stats[f] = (stats[f] ?? 0) + v; } }

// 套裝裝備（新）：部位與基礎能力，名稱、圖示在素材清單
export const CH_ITEMS = [
  [5142, "head_top", {agi: 2}], [2327, "armor", {hp: 60}], [2645, "acc", {luk: 3}], [2747, "acc", {flee: .03}],
  [5072, "head_top", {int: 2}], [5066, "head_top", {int: 2}], [5068, "head_mid", {cast: .04}], [2536, "garment", {dr: .03}], [2647, "acc", {int: 3}], [2432, "shoes", {hp: 40}],
  [5420, "head_top", {str: 2}], [5421, "head_mid", {crit: .02}], [2344, "armor", {hp: 70}], [2554, "garment", {dr: .03}], [2683, "acc", {str: 3}],
  [5502, "head_top", {int: 2}], [5371, "head_top", {crit: .02}], [5482, "head_top", {str: 2}], [2290, "head_top", {luk: 2}], [15000, "armor", {hp: 80}], [2425, "shoes", {spd: .04}], [2732, "acc", {crit: .03}], [2728, "acc", {str: 3}], [2638, "acc", {dr: .02}], [18505, "head_low", {flee: .02}],
  [5162, "head_top", {vit: 3}], [2319, "armor", {hp: 70}], [2315, "armor", {armor: 3}], [2266, "head_low", {hp: 30}], [2408, "shoes", {spd: .04}],
  [5166, "head_top", {crit: .03}], [2388, "armor", {hp: 90}], [2577, "garment", {flee: .03}], [2459, "shoes", {spd: .05}], [2675, "acc", {dmg: .05}],
];
// 每關會掉的套裝部件：[怪物, 裝備, 掉率]，其餘裝備沿用同等級怪物的掉落表
const piece = (id, rate) => ({id, rate});
export const CH_GEAR = {
  bb_miyabi: [piece(2327, 8)], bb_kasa: [piece(2747, 8)], bb_tengu: [piece(5142, 200)], bb_nymph: [piece(2327, 150), piece(2747, 150)], bb_samurai: [piece(2645, 250), piece(5142, 150)],
  bb_incubus: [piece(5072, 8), piece(2432, 6)], bb_succubus: [piece(5066, 8), piece(5068, 6)], bb_incubus_lord: [piece(5072, 150), piece(2647, 150)], bb_succubus_lady: [piece(5066, 150), piece(2647, 150)], bb_randgris: [piece(2536, 250), piece(5068, 150), piece(2432, 150)],
  bb_salamander: [piece(2344, 8)], bb_kaho: [piece(5421, 6)], bb_lavaking: [piece(2344, 150), piece(2554, 150)], bb_fireimp: [piece(5421, 150), piece(2683, 150)], bb_ifrit: [piece(5420, 250), piece(2683, 150), piece(2554, 150)],
  bb_darkframe: [piece(2290, 6), piece(2425, 6)], bb_retribution: [piece(5482, 6), piece(2638, 6)], bb_odium: [piece(5502, 150), piece(2732, 150)], bb_despero: [piece(5371, 150), piece(2728, 150)], bb_thanatos: [piece(15000, 250), piece(18505, 200), piece(2425, 150)],
  bb_monemus: [piece(2315, 200)], bb_apocalipse: [piece(2408, 200)], bb_vesper: [piece(5162, 250), piece(2408, 150)], bb_rsx: [piece(2315, 200)], bb_gemini: [piece(2266, 200)], bb_kiel: [piece(2319, 250), piece(2266, 150)],
  bb_howard: [piece(2408, 200)], bb_eremes: [piece(2266, 200)], bb_seyren: [piece(2319, 250), piece(5162, 150)], bb_margaretha: [piece(5162, 200)], bb_cecil: [piece(2408, 200)], bb_kathryne: [piece(2266, 200), piece(2319, 200), piece(5162, 200)],
  bb_colossus: [piece(2459, 200)], bb_wolfalpha: [piece(2459, 200)], bb_phreeoni: [piece(2459, 300), piece(2577, 100)], bb_antcaptain: [piece(2577, 200)], bb_purplemaya: [piece(2675, 200)], bb_maya: [piece(2577, 250), piece(2675, 250)],
  bb_anubis: [piece(5166, 200)], bb_amonra: [piece(2388, 200)], bb_pharaoh: [piece(5166, 250), piece(2388, 250)], bb_incarnation: [piece(2459, 150), piece(2675, 150)], bb_trueincarnation: [piece(5166, 150), piece(2577, 150)], bb_morocc: [piece(5166, 150), piece(2388, 150), piece(2577, 150), piece(2459, 150), piece(2675, 150)],
};
export function chGearTable(table) {
  const mob = Object.entries(table).filter(([k]) => /^(ygnizem|whikebain|kavac|armaia|erend|rawrel|punk|rideword|clock|alarm|elder)$/.test(k)).map(([, v]) => v);
  const boss = ["lab_knight", "lab_priest", "lab_wizard", "lab_blacksmith", "lab_assassin", "lab_hunter", "timeholder", "doppelganger", "dark_lord"].map(k => table[k]).filter(Boolean);
  const out = {};
  CH_MONSTERS.forEach((m, i) => { const src = m.boss ? boss : mob; out[m.id] = [...(src.length ? src[i % src.length] : []), ...(CH_GEAR[m.id] ?? [])].map(r => ({...r})); });
  return out;
}
export const CH_BOSS_STAGE = Object.fromEntries(LIST.flatMap(s => [...s.pool, ...s.bosses].map(id => [id, s.id])));
export const stageSets = stageId => { const s = LIST.find(x => x.id === stageId); if (!s) return []; const ids = new Set([...s.pool, ...s.bosses].flatMap(m => (CH_GEAR[m] ?? []).map(r => r.id))); return CH_SETS.filter(t => t.pieces.some(p => p.some(id => ids.has(id)))).map(t => ({...t, here: t.pieces.map(p => p.some(id => ids.has(id)))})); };

// ---------- 熊寶卡、咖啡貓卡、咖啡杯、魔法石 ----------
export const BB_BEAR = 990001, BB_CAT = 990002, BB_CARDS = [BB_BEAR, BB_CAT];
export const BB_COFFEE = 990101, BB_STONE = 990102, BB_STONES = [BB_COFFEE, BB_STONE];
export const BB_ENCHANT = {[BB_COFFEE]: {key: "coffee", name: "咖啡杯", rate: 10, desc: "附魔用：成功率 10%，成功後每秒恢復 100 HP。每個部位限成功一次，可與魔法石並存。"}, [BB_STONE]: {key: "skill", name: "魔法石", rate: 15, desc: "附魔用：成功率 15%，成功時隨機獲得 1 個職業技能。每個部位限成功一次，可與咖啡杯並存。"}};
export const BB_STONE_DROP = .05;
// 全身同一種卡只算一張（不疊加），階級不同時取最高的一張
const once = (key, value, text) => ({apply: (s, n) => { s.ext[key] = Math.max(s.ext[key] ?? 0, value * n); }, text: n => text(value * n)});
const bearBonus = () => once("bbPickup", 300, v => `自動撿取範圍 ${Math.round(v)} 內的物品`);
const catBonus = uses => once("bbCatRevive", uses, () => `受到致命傷害時直接攔截並恢復至滿血，每場遠征 ${uses} 次`);
export function registerBearCards(define, cards) {
  define(BB_BEAR, null, "any", [bearBonus()]); define(BB_CAT, null, "any", [catBonus(1)]);
  cards[BB_BEAR].uniquePerCharacter = cards[BB_CAT].uniquePerCharacter = true;
}
// 改卡每升 1 級，咖啡貓卡多 1 次（不是乘倍率）
export function levelCatCards(cards) { for (let L = 1; cards[BB_CAT + L * 1e6]; L++) cards[BB_CAT + L * 1e6].bonuses = [catBonus(1 + L)]; }
