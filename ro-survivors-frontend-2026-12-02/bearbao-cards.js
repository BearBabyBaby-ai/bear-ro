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
  [51, "棉花狼卡", "對野獸系怪物增傷", "持續生效", ["+8%", "+14%", "+20%", "+27%", "+35%"]],
  [52, "布丁獅卡", "受到火傷後短時間增加攻擊力", "持續 6 秒，冷卻 10 秒", ["+15", "+30", "+50", "+75", "+110"]],
  [53, "麻糬虎卡", "近戰普攻有機率擊退並暈眩", "冷卻 4 秒", ["8% / 0.5s", "11% / 0.7s", "14% / 0.9s", "18% / 1.1s", "22% / 1.4s"]],
  [54, "焦糖豹卡", "施法後短時間提升移動速度", "持續 2.5 秒，冷卻 5 秒", ["+8%", "+12%", "+16%", "+21%", "+27%"]],
  [55, "果醬狐卡", "單挑周圍無其他敵人的目標時增傷", "判定半徑 200", ["+10%", "+16%", "+23%", "+31%", "+40%"]],
  [56, "甜甜圈浣熊卡", "擊殺菁英怪時額外掉落寶箱機率", "每場遠征最多觸發 3 次", ["4%", "7%", "10%", "14%", "18%"]],
  [57, "奶昔獾卡", "免疫中毒與沉默機率", "持續生效", ["20%", "32%", "45%", "60%", "78%"]],
  [58, "泡泡獺卡", "在沙灘／海洋地圖水屬性抗性與魔攻", "持續生效", ["+10% / +10", "+18% / +20", "+26% / +32", "+35% / +48", "+46% / +68"]],
  [59, "餅乾狸卡", "對護盾值造成額外破壞傷害", "PvE 與菁英怪有效", ["+25%", "+40%", "+58%", "+78%", "+105%"]],
  [60, "香草鼬卡", "在陰影／地城中降低怪物索敵半徑", "脫戰時生效", ["-15%", "-24%", "-33%", "-43%", "-55%"]],
  [61, "草莓刺蝟卡", "受到近戰攻擊時有固定機率反彈刺傷", "機率 40% 觸發", ["35", "75", "130", "200", "290"]],
  [62, "葡萄蝠卡", "攻擊時無視敵方部分迴避值", "持續生效", ["10", "18", "28", "40", "55"]],
  [63, "彈跳袋鼠卡", "免疫地形減速效果並提升閃避距離", "持續生效", ["+10%", "+16%", "+22%", "+30%", "+40%"]],
  [64, "棉花糖熊卡", "每 10 秒自動清除自身 1 個低階減益", "不含暈眩與冰凍", ["10s", "8.5s", "7s", "5.5s", "4s"]],
  [65, "鬆餅樹懶卡", "站立不動超過 1 秒獲得閃避加成", "移動後重置", ["+8", "+14", "+21", "+29", "+38"]],
  [66, "方糖馬卡", "進入遠征首場戰鬥時全員移速提升", "持續 12 秒", ["+12%", "+18%", "+24%", "+32%", "+42%"]],
  [67, "條紋奶昔斑馬卡", "側向或後退移動時速度提升", "持續生效", ["+10%", "+16%", "+22%", "+30%", "+40%"]],
  [68, "彩虹獨角獸卡", "受到治療效果時額外增加回復量", "持續生效", ["+6%", "+11%", "+17%", "+24%", "+32%"]],
  [69, "楓糖麋鹿卡", "秋季／森林地圖閃避與移速提升", "持續生效", ["+6 / +4%", "+11 / +7%", "+16 / +10%", "+22 / +14%", "+30 / +19%"]],
  [70, "起司羊卡", "裝備耐久度消耗速度大幅降低", "持續生效", ["-15%", "-26%", "-38%", "-50%", "-65%"]],
  [71, "捲毛綿羊卡", "成功格擋時反彈固定物理傷害", "冷卻 0.5 秒", ["40", "85", "145", "225", "330"]],
  [72, "鮮奶牛卡", "物理攻擊力提升但命中略降", "持續生效", ["+18 / -4", "+35 / -6", "+55 / -8", "+80 / -10", "+115 / -12"]],
  [73, "可可水牛卡", "受到來自背後的傷害減少", "持續生效", ["-10%", "-16%", "-22%", "-30%", "-38%"]],
  [74, "沙丁駱駝卡", "在沙漠／火山地圖每秒回血", "非戰鬥時效果翻倍", ["+12", "+24", "+40", "+60", "+90"]],
  [75, "高鈣長頸鹿卡", "與目標距離越遠傷害越高（每 100 距離）", "最高疊加 5 層", ["+2%", "+3%", "+4%", "+5.5%", "+7%"]],
  [76, "粉紅豬豬卡", "藥水重量減少且採集速度加快", "持續生效", ["-10% / +10%", "-18% / +18%", "-26% / +26%", "-35% / +35%", "-45% / +45%"]],
  [77, "果凍河馬卡", "受到暴擊時傷害轉為普通傷害的機率", "持續生效", ["20%", "32%", "45%", "60%", "78%"]],
  [78, "軟糖犀牛卡", "對體型「大型」怪物額外增傷", "持續生效", ["+7%", "+13%", "+19%", "+26%", "+35%"]],
  [79, "羽毛雕卡", "對飛行系怪物命中與增傷", "持續生效", ["+10 / +6%", "+18 / +12%", "+26 / +18%", "+36 / +25%", "+48 / +33%"]],
  [80, "月亮鴞卡", "夜間戰鬥時攻擊速度與迴避提升", "僅夜間生效", ["+4% / +5", "+7% / +9", "+10% / +14", "+14% / +20", "+19% / +27"]],
  [81, "天鵝絨卡", "隊友使用治療技能時效果提升", "光環範圍 300", ["+5%", "+9%", "+14%", "+20%", "+28%"]],
  [82, "蜜桃鶴卡", "施放輔助技能時降低周圍敵人命中", "範圍 250，持續 4 秒", ["-6", "-11", "-16", "-22", "-30"]],
  [83, "亮片孔雀卡", "每 6 秒自動獲得一層強化攻魔狀態", "持續 3 秒", ["+10", "+20", "+34", "+52", "+75"]],
  [84, "糖果鸚鵡卡", "每 30 秒隨機獲得一種小幅增益", "持續 15 秒", ["+5%", "+8%", "+12%", "+16%", "+22%"]],
  [85, "雪白鴿卡", "復活時額外恢復 HP 與 SP", "不與其他復活無敵衝突", ["+10%", "+18%", "+26%", "+35%", "+46%"]],
  [86, "烤餅火雞卡", "坐下休息時 HP/SP 恢復速度", "站立不動 2 秒亦享一半效果", ["+30%", "+55%", "+85%", "+120%", "+160%"]],
  [87, "早安雞卡", "白天時每秒恢復微量 SP", "夜間無效", ["+2", "+4", "+7", "+10", "+15"]],
  [88, "冰棒企鵝卡", "冰屬性／雪原地圖中防禦力與抗凍提升", "持續生效", ["+12 / +12%", "+24 / +22%", "+38 / +32%", "+55 / +44%", "+78 / +58%"]],
  [89, "圓滾滾鳥卡", "遠征中首次進入安全區恢復 SP", "每場遠征重置", ["25%", "38%", "52%", "68%", "85%"]],
  [90, "微風鷗卡", "風屬性地圖中移動速度與射程提升", "持續生效", ["+6% / +15", "+10% / +25", "+15% / +35", "+20% / +50", "+26% / +70"]],
  [91, "黑芝麻鴉卡", "對暗屬性與不死系受到的傷害減免", "持續生效", ["-8%", "-14%", "-20%", "-27%", "-35%"]],
  [92, "鵝絨枕卡", "組隊人數每增加 1 人提升經驗獲取", "上限 5 人", ["+2%", "+3.5%", "+5%", "+7%", "+9.5%"]],
  [93, "鯊魚糖卡", "攻擊時有機率同時對旁邊 1 體造成濺射", "濺射範圍 100", ["20% dmg", "30% dmg", "42% dmg", "55% dmg", "70% dmg"]],
  [94, "海鹽鯨卡", "召喚物／寵物的攻擊力與 HP 提升", "持續生效", ["+8%", "+15%", "+23%", "+32%", "+44%"]],
  [95, "浪花豚卡", "技能命中超過 3 名敵人時回復 SP", "冷卻 3 秒", ["+10", "+18", "+28", "+40", "+55"]],
  [96, "豆花豹卡", "對水屬性怪物造成額外傷害", "持續生效", ["+7%", "+13%", "+19%", "+26%", "+34%"]],
  [97, "章魚燒卡", "被包圍（周圍>=3敵）時反彈傷害", "範圍 150", ["12%", "18%", "25%", "33%", "42%"]],
  [98, "Q彈魷卡", "遠程攻擊有機率彈回並造成二次傷害", "二次傷害為 50%", ["10%", "15%", "20%", "26%", "33%"]],
  [99, "甜蝦蝦卡", "攻擊體型「中型」怪物時命中與傷害", "持續生效", ["+6 / +5%", "+12 / +9%", "+18 / +14%", "+25 / +20%", "+34 / +27%"]],
  [100, "蟹黃包卡", "對自身施放的護盾數值額外提升", "持續生效", ["+8%", "+14%", "+21%", "+29%", "+38%"]],
  [101, "氣球豚卡", "受近戰攻擊後自身附帶火焰氣場（每秒傷）", "持續 4 秒，範圍 120", ["20", "40", "65", "95", "135"]],
  [102, "小丑糖卡", "暴擊時有機率隨機降低 1 個技能冷卻 1 秒", "冷卻 3 秒", ["10%", "15%", "20%", "26%", "33%"]],
  [103, "鯛魚燒卡", "連續移動 3 秒後下次攻擊附帶風傷", "冷卻 5 秒", ["50", "95", "150", "220", "310"]],
  [104, "果凍母卡", "免疫麻痺並將雷屬性傷害減免", "持續生效", ["-10%", "-18%", "-26%", "-35%", "-46%"]],
  [105, "珍珠螺卡", "對惡魔系怪物受到的魔法傷害減免", "持續生效", ["-10%", "-16%", "-23%", "-31%", "-40%"]],
  [106, "彩糖珊卡", "在戶外陽光地圖 HP 自然恢復提升", "持續生效", ["+20%", "+35%", "+52%", "+72%", "+96%"]],
  [107, "龍蝦捲卡", "普攻每第 5 下必為暴擊或增傷", "換目標不重置計數", ["+20%", "+32%", "+45%", "+60%", "+80%"]],
  [108, "星星海星卡", "傳送門讀條時間縮短", "持續生效", ["-20%", "-32%", "-44%", "-56%", "-70%"]],
  [109, "抹茶鱷卡", "每損失 10% HP 增加暴擊傷害", "最多計算至損失 70% HP", ["+3%", "+5%", "+7%", "+9.5%", "+12%"]],
  [110, "小綠龜卡", "每秒自然回復 HP 上限固定比例", "戰鬥中減半", ["0.3%", "0.5%", "0.8%", "1.1%", "1.5%"]],
  [111, "變色糖卡", "站在原地施法時魔法傷害提升", "移動即解除", ["+6%", "+11%", "+17%", "+24%", "+32%"]],
  [112, "絲帶蛇卡", "在洞穴或沼澤地圖中毒抗性提升", "持續生效", ["+18%", "+30%", "+44%", "+58%", "+75%"]],
  [113, "迷你暴龍卡", "技能傷害大幅提升但消耗 SP 增加", "持續生效", ["+10% / +8%", "+16% / +10%", "+23% / +12%", "+31% / +15%", "+40% / +18%"]],
  [114, "豆豆腕龍卡", "受致死傷並復活時生成一層防護盾", "持續 5 秒", ["10% HP", "16% HP", "22% HP", "30% HP", "40% HP"]],
  [115, "荷葉蛙卡", "脫離戰鬥後每秒增加移動速度上限", "受擊即重置", ["+15%", "+22%", "+30%", "+38%", "+48%"]],
  [116, "雲朵龍卡", "擊殺遠征最終 Boss 時額外獲得寶石機率", "每場一次", ["8%", "14%", "21%", "29%", "38%"]],
  [117, "粉蝶蝶卡", "閃避成功後下次技能冷卻減少", "冷卻 4 秒", ["-0.5s", "-0.8s", "-1.1s", "-1.5s", "-2.0s"]],
  [118, "毛球蠶卡", "減少裝備被怪物破壞／卸除的機率", "持續生效", ["25%", "40%", "55%", "72%", "90%"]],
  [119, "蜜糖蜂卡", "採集藥草或礦石時有機率多獲得 1 個", "持續生效", ["12%", "20%", "28%", "38%", "50%"]],
  [120, "紅點瓢蟲卡", "攻擊時隨機附帶四元素之一的小額傷害", "機率 30% 觸發", ["25", "50", "85", "130", "190"]],
  [121, "草笛蟀卡", "每完成 1 次遠征小目標回復微量 HP", "不含重複任務", ["+60", "+110", "+180", "+260", "+360"]],
  [122, "蕾絲蛛卡", "降低受到的音波／咆哮類控制時間", "持續生效", ["-20%", "-32%", "-44%", "-58%", "-72%"]],
  [123, "小甜蠍卡", "對體型「小型」怪物造成額外傷害", "持續生效", ["+7%", "+13%", "+19%", "+26%", "+35%"]],
  [124, "嗡嗡蚊卡", "免疫致盲效果並增加遠程命中", "持續生效", ["+8", "+15", "+23", "+32", "+44"]],
  [125, "亮晶晶蠅卡", "賣出戰利品給商店時價格提升", "僅限 NPC 商店", ["+4%", "+7%", "+11%", "+16%", "+22%"]],
  [126, "軟糖蟲卡", "負重超過 50% 時仍可維持正常回血率", "減輕超重懲罰", ["50%", "65%", "80%", "90%", "100%"]],
  [127, "金龜龜卡", "擊殺目標時引發小範圍爆炸傷害", "範圍 150，機率 25%", ["80", "140", "220", "320", "450"]],
  [128, "小強強卡", "受火屬性攻擊時機率滅除自身灼燒", "冷卻 5 秒", ["30%", "45%", "60%", "75%", "95%"]],
  [129, "香蕉猴卡", "開啟上鎖寶箱時無需消耗普通鑰匙機率", "不含特殊活動箱", ["15%", "25%", "36%", "48%", "62%"]],
  [130, "可可猩卡", "當物理攻擊與魔法攻擊相近時雙攻提升", "差距需小於 20%", ["+12", "+24", "+40", "+60", "+88"]],
  [131, "橘子猩卡", "製作藥水或合成道具時成功/雙倍機率", "僅限非主線製作", ["+6%", "+11%", "+17%", "+24%", "+32%"]],
  [132, "松果栗卡", "商店刷新費用降低", "持續生效", ["-10%", "-18%", "-26%", "-35%", "-45%"]],
  [133, "雪球兔卡", "命中已減速敵人時暴擊率提升", "持續生效", ["+6%", "+11%", "+16%", "+22%", "+30%"]],
  [134, "起司鼠鼠卡", "遠征中每 100 金幣提供微量攻擊力(上限)", "上限依等級計算", ["+10 ATK", "+18 ATK", "+28 ATK", "+40 ATK", "+55 ATK"]],
  [135, "肉球靈貓卡", "周圍 300 範圍內無隊友時全傷害提升", "單人探索特化", ["+6%", "+11%", "+17%", "+24%", "+32%"]],
  [136, "月光狼狼卡", "與最近 1 名隊友距離 200 內時雙防提升", "雙人連動效果", ["+15", "+28", "+45", "+66", "+92"]],
  [137, "閃電雕雕卡", "技能命中時有機率引發額外墜擊傷", "機率 8%，冷卻 6 秒", ["90", "160", "250", "360", "500"]],
  [138, "星星鴞鴞卡", "偵測並在地圖標記最近 1 隻 Boss 方向", "僅遠征有效", ["1200", "1800", "2500", "3500", "全圖"]],
  [139, "櫻花狐狐卡", "同時裝備 3 張以上特定主題卡時全屬性", "需搭配其他卡片", ["+1", "+2", "+3", "+5", "+7"]],
  [140, "小火鳳卡", "擊殺灼燒目標時將火焰擴散給周圍敵人", "繼承剩餘時間", ["半徑 120", "半徑 160", "半徑 210", "半徑 270", "半徑 340"]],
  [141, "冰晶龍龍卡", "暴擊傷害提升但基礎攻擊略微下降", "持續生效", ["+14% / -3%", "+22% / -4%", "+32% / -5%", "+44% / -6%", "+58% / -7%"]],
  [142, "銀河角獸卡", "釋放終極／大招技能時無消耗或返還 SP", "冷卻 15 秒", ["10%", "16%", "22%", "30%", "40%"]],
  [143, "水晶熊熊卡", "遠征限時倒數額外延長", "需在進場前裝備", ["+15s", "+30s", "+45s", "+65s", "+90s"]],
  [144, "招財喵喵卡", "受到恐懼／混亂效果時機率直接免疫", "持續生效", ["25%", "40%", "55%", "70%", "88%"]],
  [145, "小柴柴卡", "獲得的職業經驗值額外提升", "僅影響職業等級", ["+5%", "+9%", "+14%", "+20%", "+27%"]],
  [146, "玉石龜龜卡", "攻擊機械／無形系怪物時無視防禦", "持續生效", ["8%", "14%", "21%", "29%", "38%"]],
  [147, "彩虹雀雀卡", "直線型範圍技能寬度／判定略微增加", "持續生效", ["+8%", "+14%", "+20%", "+28%", "+38%"]],
  [148, "小石獅卡", "回城後下次遠征初始護盾", "持續 60 秒或被擊破", ["5% HP", "8% HP", "12% HP", "16% HP", "22% HP"]],
  [149, "海寶鯨卡", "周圍有隱藏寶箱或陷阱時發出提示", "被動偵測", ["範圍 250", "範圍 380", "範圍 520", "範圍 680", "範圍 880"]],
  [150, "甜夢蝶卡", "同時裝備主題卡時額外加成", "光環範圍 400", ["+1", "+2", "+3", "+4", "+6"]],
];
export const BB_BEAR = 990001, BB_CAT = 990002, CARD_ID = no => no <= 50 ? 990002 + no : 991000 + no; // 51 起避開咖啡杯、魔法石的 990101、990102
export const BB_CARDS = [BB_BEAR, BB_CAT, ...CARD_ROWS.map(r => CARD_ID(r[0]))];
export const CARD_TOP = id => id === BB_BEAR ? 0 : 4; // 可再合成幾次：Lv5 為止；熊寶卡沒有等級
const NOTE = { // 遊戲沒有的機制，卡片上照實標明
  3: "遊戲沒有 SP，只恢復 HP", 17: "遊戲沒有負重，只有藥水效果", 18: "遊戲沒有 SP，只有迴避", 23: "遊戲沒有 SP，目前不生效", 25: "遊戲沒有 SP，目前不生效",
  29: "遊戲攻擊必中，只有視野", 34: "怪物沒有暴擊，只有最大 HP", 46: "遊戲沒有耐久，只恢復 HP",
};
// V5 的卡片各有獨立效果，沒有對應機制的項目只顯示原設定與限制。
const unavailable = {
  59:"怪物護盾",62:"怪物迴避",63:"地形減速與閃避位移",
  70:"裝備耐久",76:"負重與採集",77:"怪物暴擊",79:"飛行種族與命中",80:"日夜判定",
  82:"怪物命中",87:"SP",88:"冰雪地圖",89:"SP",90:"風屬性地圖",94:"寵物攻擊與血量",
  95:"SP",108:"傳送門讀條",118:"裝備破壞或卸除",119:"採集",121:"遠征小目標分類",122:"音波控制分類",
  124:"致盲與命中",125:"NPC 戰利品收購",126:"超重懲罰",128:"玩家灼燒",129:"普通鑰匙",
  131:"藥水或道具合成",132:"付費商店刷新",142:"SP",144:"恐懼或混亂",147:"直線技能寬度分類"
};
for (const [id, why] of Object.entries(unavailable)) NOTE[id] = '本模式未支援' + why + '，目前不生效';
Object.assign(NOTE, {
  60:"降低地城中一般怪物主動追蹤距離",146:"僅穿透無形系怪物的防禦減傷",
  52:"依攻擊來源的火屬性判定",57:"本模式僅支援沉默免疫",58:"沉船及海岸地圖",
  64:"依等級間隔清除緩速或沉默",65:"每點閃避按 1% 計",69:"斐揚林地與森林迷宮",
  71:"成功觸發時鐘守衛時反彈",72:"攻擊必中，只增加物攻",74:"金字塔、沙漠與火山地圖",
  81:"提升範圍內隊友的直接治療量",85:"無 SP，滿血復活時不溢補",86:"只支援站立回血",
  93:"原設定未提供機率，暫不觸發",99:"攻擊必中，只增加傷害",100:"適用卡片護盾及堡壘",
  104:"本模式僅支援風雷屬性減傷",106:"依戶外地圖判定",107:"第 5 下普攻增加傷害",
  112:"本模式未支援玩家中毒，目前不生效",113:"本模式沒有 SP，只增加技能傷害",
  115:"脫戰後每秒增加 1%，以上列數值為上限",116:"最終首領額外掉落一顆經驗寶石",
  134:"每 100 金幣加 1 點物攻",136:"雙防以護甲及防禦值計算",
  139:"以同動物分類的不同卡片計算，包含此卡",143:"適用遠征首領倒數",
  148:"遠征開始時觸發一次",149:"偵測附近寶箱或陷阱",150:"同動物分類卡片提供全屬性加成"
});
const theme = [129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150];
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
STAT[72] = (s,n,o) => s.atk += D(72,n,o,0);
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
  return [cardBonus(base < 991000 ? base - 990002 : base - 991000, L)];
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
const savedFields = ["start","startUntil","revive","reviveUntil","nextCd","lionEnd","cookie","gold","started","sprint","chests","finalRolled","startShield","fifth","fight","cleanAt","windAt","lionAt","strikeAt","tigerAt","clownAt","dodgeAt"];
export const cardSave = g => g.bbc ? Object.fromEntries(savedFields.map(k=>[k,g.bbc[k]])) : undefined;
export function cardLoad(g,d) {
  if (!d) return;
  const s=S(g);
  for(const k of savedFields) if (Number.isFinite(d[k]) || typeof d[k]==="boolean") s[k]=d[k];
}
const ranged = g => !X.tags(g.basicAttack)?.includes("melee");

export const cardBuff = (g, key) => g.bbc?.buff[key] ?? 0;
export const rangeAdd = g => g.stats.ext.bbc12 && ranged(g) ? v(g, 12) : 0;
export const cooldownMult = (g, basic) => basic ? 1 / (1 + (g.bbc?.asp ?? 0)) : 1 - p(g, 16);
export const pickupAdd = g => v(g, 9);
export const dropMult = g => 1 + p(g, 9, 1);
export const zenyMult = g => 1 + p(g, 8);
export const skillCrit = (g, hit, enemy) => L(g,133) && enemy && slowed(g,enemy) ? p(g,133) : 0;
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
  if (e.dead || e.removed || e.hp<=0 || !(amount>0)) return;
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
  return m*v5Damage(g,e,hit);
}
export function cardHit(g, e, damage, hit, crit) {
  const x = g.stats.ext; if (!x.bbcAny || !(damage > 0)) return;
  const s = S(g); firstFight(g);
  if (hit.final) return;
  const basic = hit.src === g.basicAttack;
  if (basic && !crit) s.basic = damage;
  if (x.bbc4 && (basic || X.tags(hit.src)?.includes("physical"))) extra(g, e, v(g, 4), "炭烤魚卡", 0xff7a2e, "fire", true);
  if (x.bbc33) { extra(g, e, v(g, 33), "浪花海豹卡", 0x4fb7ff, "water", true); if (rnd() < .18) g.applyStatus(e, {knock: 90, fromX: g.player.x, fromY: g.player.y}); }
  if (x.bbc37 && crit && rnd() < p(g, 37)) extra(g, e, (s.basic || damage) * .6, "旋風鼬卡", 0xd8f7c4, null, true);
  if (x.bbc5 && rnd() < .15) { e.bbSlow = p(g, 5); e.bbSlowUntil = g.time + 3; }
  if (x.bbc14 && rnd() < .2) { g.dotSeen = true; g.addPoison(e, "bbc14", "毒菇鹿卡", v(g, 14), 5); }
  if (x.bbc15 && rnd() < .1) { g.healPlayer(v(g, 15)); if (g.coop) g.shareParty({heal: v(g, 15), area: [g.player.x, g.player.y, 250]}); }
  v5Hit(g,e,damage,hit,crit,s,basic);
  if (x.bbc40 && g.time >= s.fishAt && X.race(e.def.id) === "fish") { s.fishAt = g.time + 2; g.healPlayer(v(g, 40, 1)); }
  if (x.bbc6 && rnd() < .12) {
    const near = g.enemiesInRadius(e.x, e.y, 260).filter(o => o !== e && !o.dead).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)).slice(0, v(g, 6, 1));
    X.bolt(g, e, near);
    extra(g, e, v(g, 6), "靜電兔卡", 0xffe14a, "wind", true);
    for (const o of near) extra(g, o, v(g, 6), "靜電兔卡", 0xffe14a, "wind");
  }
}
export function cardKill(g,e) {
  const x = g.stats.ext; if (!x.bbcAny || g.player.dead) return;
  v5Kill(g,e);
  if (x.bbc1 && rnd() < .3) g.healPlayer(v(g, 1));
  if (x.bbc36) { const s = S(g); if (s.cookie * v(g, 36) < v(g, 36, 1)) { s.cookie++; s.dirty = true; } }
}
export function cardDodge(g) {
  if (g.stats.ext.bbc41) S(g).crit = g.time + 3;
  if (L(g,117) && g.time>=(S(g).dodgeAt??0)) { const s=S(g); s.dodgeAt=g.time+4; s.nextCd=Math.abs(v(g,117)); }
}

// 受傷：kind 為 melee 近身、shot 遠程、skill 怪物技能、area 地面與爆炸；raw 為減傷前傷害
export function cardHurt(g, amount, by) {
  const x = g.stats.ext, s = g.bbc; if (!x.bbcAny || !(amount > 0)) return amount;
  const st = s ?? S(g), h = g.bbBlow ?? {}, far = h.kind === "shot" || h.kind === "skill" && by && Math.hypot(by.x - g.player.x, by.y - g.player.y) > 150;
  const magic = h.kind === "skill" || h.kind === "shot" && by && X.elementOf(by.def.id) !== "neutral";
  firstFight(g);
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
  l=v5Hurt(g,by,h,magic,st,l);
  l = Math.max(1, Math.round(l));
  for (const k of ["pot", "brick", "start", "revive"]) {
    if (!(st[k] > 0) || st[k+"Until"] <= g.time) continue;
    const a = Math.min(l, st[k]); st[k] -= a; l -= a;
    g.addNumber(a, g.player.x - 12, g.player.y, 100, 0x7fd4ff, 1.2);
  }
  return l;
}
function shield(g, key, amount, secs) {
  const s = S(g); s[key] = Math.round(amount*cardShield(g));
  s[key+"Until"] = secs ? g.time+secs : Infinity;
  X.bubble(g, () => s[key] > 0 && s[key+"Until"] > g.time ? 1 : 0);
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
export const cardGold = (g, n) => { if ((L(g,48)||L(g,134)) && n>0) { const s=S(g); s.gold+=n; if(L(g,134)&&s.gold%100<n) s.dirty=true; } };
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
  if (mate("bbcTheme")!==(s.theme??0)) {s.theme=mate("bbcTheme");s.dirty=true;}
  if ((!x.bbcAny && !s.dirty && !s.theme && !mate("bbcSprint")) || g.player.dead) return;
  const heal = (x.bbc3 && g.stillTime >= 3 ? p(g, 3) : 0) + (x.bbc46 && idle >= 5 ? p(g, 46, 1) : 0);
  v5Tick(g,dt,s,x,b,idle,mate);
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


const onMap = (g, maps) => maps.includes(g?.script?.map);
const sea = g => onMap(g, ["sunken", "sunken_deck", "byalan_field"]);
const forest = g => onMap(g, ["pay_fild08", "payon_field", "prt_maze02"]);
const dry = g => onMap(g, ["pyramid", "in_sphinx5", "moc_fild17", "moc_fild22", "thor_v03"]);
const outdoor = g => forest(g) || onMap(g, ["prt_fild08", "prontera_field", "byalan_field", "geffen_field", "gef_fild08", "gef_fild09_sur", "gef_fild10", "goblin_camp", "moc_fild17", "moc_fild22", "amatsu"]);
const live = e => !e.dead && !e.removed && e.hp > 0;
const near = (g,e,r) => g.enemiesInRadius(e.x,e.y,r).filter(a=>a!==e && live(a));
const distance = (g,e) => Math.hypot(e.x-g.player.x,e.y-g.player.y);
const slowed = (g,e) => e.slowUntil>g.time || e.freezeUntil>g.time || e.chillUntil>g.time || enemySlow(g,e)<1;
const mateNear = (g,r) => {
  for (const m of g.coop?.mates?.values?.() ?? []) if (m.avatar?.player && !m.down && distance(g,m.avatar)<=r) return true;
  return false;
};
function firstFight(g) {
  const s=S(g);
  if (L(g,66) && !s.started) {
    s.started=true; s.sprint=g.time+12;
    if (g.coop) g.shareParty({buffs:[["bbcSprint",p(g,66),12]]});
  }
  s.started=true; s.fight=g.time;
}
export function cardCast(g,w) {
  if (w.id===g.basicAttack) return;
  if (L(g,54)) S(g).quick=g.time+2.5;
  const s=g.bbc;
  if (s?.nextCd) { w.timer=Math.max(0,w.timer-s.nextCd); s.nextCd=0; }
}
export function cardRevive(g) {
  if (L(g,85)) g.hp=Math.min(g.stats.maxHp,g.hp+g.stats.maxHp*p(g,85));
  if (L(g,114)) shield(g,"revive",g.stats.maxHp*p(g,114),5);
}
export function cardBlock(g,e) {
  if (L(g,71) && e && live(e) && g.time >= (S(g).counterAt??0)) {
    S(g).counterAt=g.time+.5;
    extra(g,e,v(g,71),"捲毛綿羊卡",0xf4c98b);
  }
}
export const cardHeal = g => (1+p(g,68))*(1+(g.buffs?.get("bbcHeal")?.until>g.time?g.buffs.get("bbcHeal").value:0));
export function cardHidden(g,e,radius,distance) {
  return L(g,60)>0 && !e.def.boss && !e.def.t3 && g.time-(g.bbc?.fight??-99)>=4 &&
    onMap(g,["payon_cave","prt_sewer","pyramid","gef_dun01","anthell02","c_tower2","lhz_dun01","gl_chyard","gefenia01","in_sphinx5","juperos_02","kh_dun02","lhz_dun03","tha_t07"]) &&
    distance>radius*(1-p(g,60));
}
export const cardGuard = (g,e) => L(g,146) && X.race(e.def.id)==="formless" ? 1-p(g,146) : 1;
export const cardJob = g => 1+p(g,145);
export const cardShield = g => 1+p(g,100);
export const cardTime = g => v(g,143);
export const cardSilence = g => L(g,57) && rnd()<p(g,57);
export const cardMove = (g,x,y) => L(g,67) && (x||y) && x*g.player.facingX+y*g.player.facingY<=0 ? 1+p(g,67) : 1;
export function cardMark(g) {
  if (!L(g,138)) return null;
  let best=null, d=L(g,138)===5 ? Infinity : v(g,138);
  for(const e of g.enemies) if (e.def.boss && live(e) && distance(g,e)<=d) { best=e; d=distance(g,e); }
  return best;
}
function v5Damage(g,e,hit) {
  const x=g.stats.ext, s=S(g), basic=hit.src===g.basicAttack;
  let m=1;
  if (x.bbc51 && X.race(e.def.id)==="brute") m*=1+p(g,51);
  if (x.bbc55 && !near(g,e,200).length) m*=1+p(g,55);
  if (x.bbc75) m*=1+p(g,75)*Math.min(5,Math.floor(distance(g,e)/100));
  if (x.bbc78 || x.bbc99 || x.bbc123) {
    const size=X.size(e.def.id);
    if (size==="large") m*=1+p(g,78);
    if (size==="medium") m*=1+p(g,99,1);
    if (size==="small") m*=1+p(g,123);
  }
  if (x.bbc96 && X.elementOf(e.def.id)==="water") m*=1+p(g,96);
  if (x.bbc107 && basic && (s.fifth??0)===4) m*=1+p(g,107);
  if (x.bbc111 && !g.player.moving && X.tags(hit.src)?.includes("magic")) m*=1+p(g,111);
  if (x.bbc113 && hit.src && !basic) m*=1+p(g,113);
  if (x.bbc135 && !mateNear(g,300)) m*=1+p(g,135);
  return m;
}
function v5Hit(g,e,damage,hit,crit,s,basic) {
  const x=g.stats.ext;
  if (basic && x.bbc107) s.fifth=((s.fifth??0)+1)%5;
  if (x.bbc53 && basic && !ranged(g) && live(e) && g.time>=(s.tigerAt??0) && rnd()<p(g,53)) {
    s.tigerAt=g.time+4; g.applyStatus(e,{knock:90,fromX:g.player.x,fromY:g.player.y,stun:v(g,53,1),stunChance:1});
  }
  if (x.bbc102 && crit && g.time>=(s.clownAt??0) && rnd()<p(g,102)) {
    const list=g.weapons.filter(w=>w.id!==g.basicAttack && w.timer>0);
    if(list.length) { const w=list[Math.floor(rnd()*list.length)]; w.timer=Math.max(0,w.timer-1); s.clownAt=g.time+3; }
  }
  if (!live(e)) return;
  if (x.bbc98 && (basic?ranged(g):X.tags(hit.src)?.some(k=>k==="projectile"||k==="ranged_strike")) && rnd()<p(g,98))
    extra(g,e,damage*.5,"Q彈魷卡",0x66ccff,null,true);
  if (x.bbc103 && s.windReady && g.time>=(s.windAt??0)) {
    s.windReady=false; s.walked=0; s.windAt=g.time+5; extra(g,e,v(g,103),"鯛魚燒卡",0x88ffcc,"wind",true);
  }
  if (x.bbc120 && rnd()<.3) extra(g,e,v(g,120),"紅點瓢蟲卡",0xffad72,["wind","fire","water","earth"][Math.floor(rnd()*4)],true);
  if (x.bbc137 && hit.src && !basic && g.time>=(s.strikeAt??0) && rnd()<.08) {
    s.strikeAt=g.time+6; extra(g,e,v(g,137),"閃電雕雕卡",0xffe67c,null,true);
  }
}
function v5Kill(g,e) {
  if (!e || g.coop?.replica) return;
  const x=g.stats.ext,s=S(g);
  if (x.bbc56 && e.elite && (s.chests??0)<3 && rnd()<p(g,56)) {
    s.chests=(s.chests??0)+1; g.dropPickup("chest",e.x+16,e.y,0);
  }
  if (x.bbc116 && !s.finalRolled && e.def.boss && g.script?.bosses?.at(-1)?.id===e.def.id && g.nextBoss>=g.script.bosses.length) {
    s.finalRolled=true; if(rnd()<p(g,116)) g.dropGem(e.x,e.y,1);
  }
  if (x.bbc140 && e.burnUntil>g.time && e.burnDps>0) {
    const left=e.burnUntil-g.time;
    for(const a of near(g,e,v(g,140))) g.ignite(a,e.burnDps*left,e.burnSrc,true,left);
  }
  if(x.bbc127 && !s.exploding && rnd()<.25) {
    s.exploding=true;
    try { for (const a of near(g,e,150)) extra(g,a,v(g,127),"金龜龜卡",0xffde52); }
    finally { s.exploding=false; }
  }
}

function v5Hurt(g,by,h,magic,s,l) {
  if (!by?.def || h.fixed) return l;
  const x=g.stats.ext,el=X.elementOf(by.def.id), race=X.race(by.def.id);
  if (x.bbc52 && el==="fire" && g.time>=(s.lionAt??0)) {
    s.lionAt=g.time+10; s.lionEnd=g.time+6; s.dirty=true;
  }
  if (el==="water" && x.bbc58 && sea(g)) l*=1-p(g,58);
  if (el==="wind") l*=1-p(g,104);
  if (el==="shadow" || el==="undead" || race==="undead") l*=1-p(g,91);
  if (magic && race==="demon") l*=1-p(g,105);
  const a=g.player;
  if (x.bbc73 && (by.x-a.x)*a.facingX+(by.y-a.y)*a.facingY<0) l*=1-p(g,73);
  if (h.kind==="melee") {
    if (x.bbc61 && live(by) && rnd()<.4) extra(g,by,v(g,61),"草莓刺蝟卡",0xff8090);
    if (x.bbc101) { if (!(s.flameEnd>g.time)) s.flameAt=g.time+1; s.flameEnd=g.time+4; }
  }
  if(x.bbc97 && live(by) && near(g,a,150).length>=3) extra(g,by,l*p(g,97),"章魚燒卡",0xffbb66);
  return l;
}
const attributes = ["str","agi","vit","int","dex","luk"];
export function cardStats(g,t) {
  const x=t.ext;
  if (!x.bbcAny && !g.bbc?.theme) return;
  const s=S(g), val=(n,i=0)=>V(n,x["bbc"+n]??0,i);
  if (x.bbc52 && s.lionEnd>g.time) t.atk+=val(52);
  if (x.bbc58 && sea(g)) t.matk+=val(58,1);
  if (x.bbc69 && forest(g)) {t.flee+=val(69)/100;t.speedMult+=val(69,1)/100;}
  if (x.bbc83 && s.peacock) { t.atk+=val(83); t.matk+=val(83); }
  if (x.bbc130 && Math.abs(t.atk-t.matk)<Math.max(t.atk,t.matk)*.2) {t.atk+=val(130);t.matk+=val(130);}
  if (x.bbc134) t.atk+=Math.min(val(134),Math.floor(s.gold/100));
  if (x.bbc139 || x.bbc150 || s.theme) {
    const count=theme.filter(n=>x["bbc"+n]).length;
    const bonus=(count>=3?val(139):0)+Math.max(s.theme??0,count>=2?val(150):0);
    for(const k of attributes) t[k]+=bonus;
  }
  if (x.bbc141) { t.critMult+=val(141)/100; t.atk*=1+val(141,1)/100; }
}
export const cardRegen = g => 1+(g.stillTime>=2?p(g,86)*.5:0)+(L(g,106)&&outdoor(g)?p(g,106):0);
export const cardExperience = g => 1+p(g,92)*Math.min(4,g.coop?.mates?.size??0);
function v5Tick(g,dt,s,x,b,idle,mate) {
  if (x.bbc148 && !s.startShield) {
    s.startShield=true;
    if (g.time<60) shield(g,"start",g.stats.maxHp*p(g,148),60-g.time);
  }
  if (x.bbc64 && g.time>=(s.cleanAt??v(g,64))) {
    s.cleanAt=g.time+v(g,64);
    for(const [k,f] of g.buffs) if (f.until>g.time && /^(slow|silence)(:|$)/.test(k)) {g.buffs.delete(k);break;}
  }
  if (s.lionEnd && g.time>=s.lionEnd) {s.lionEnd=0;s.dirty=true;}
  if (x.bbc83) {
    const on=g.time>=6 && g.time%6<3;
    if (!!s.peacock!==on) {s.peacock=on;s.dirty=true;}
  }
  if (x.bbc84 && g.time>=(s.randomAt??30)) {
    s.randomAt=g.time+30; s.randomEnd=g.time+15;
    s.random=["speed","damage","crit","reduction"][Math.floor(rnd()*4)];
  }
  b.flee=x.bbc65 && g.stillTime>1?p(g,65):0;
  b.speed+=Math.max(s.sprint>g.time?p(g,66):0,mate("bbcSprint"))+(s.quick>g.time?p(g,54):0);
  if (x.bbc115 && s.started) b.speed+=Math.min(p(g,115),Math.max(0,Math.floor(idle-3))*.01);
  if (s.randomEnd>g.time) b[s.random]+=p(g,84);
  b.trueSight=p(g,109)*Math.min(7,Math.max(0,Math.floor((1-g.hp/g.stats.maxHp)*10+1e-9)));
  if(x.bbc103) {s.walked=g.player.moving?(s.walked??0)+dt:0;if(s.walked>=3) s.windReady=true;}
  if(x.bbc74 && dry(g)) g.trickleHeal(v(g,74)*(idle>=4?2:1)*dt);
  if(x.bbc110) g.trickleHeal(g.stats.maxHp*p(g,110)*(idle>=4?1:.5)*dt);
  if(x.bbc101 && s.flameAt<=s.flameEnd && g.time>=s.flameAt && g.time<=s.flameEnd+.25) {
    s.flameAt+=1;
    for(const e of near(g,g.player,120)) extra(g,e,v(g,101),"氣球豚卡",0xff6e38,"fire");
  }
  if(g.coop && g.time>=(s.shareAt??0) && (x.bbc81||x.bbc150)) {
    s.shareAt=g.time+1;
    const area=r=>[g.player.x,g.player.y,r];
    if(x.bbc81) g.shareParty({area:area(300),buffs:[["bbcHeal",p(g,81),1.5]]});
    if(x.bbc150 && theme.some(n=>n!==150&&x["bbc"+n])) g.shareParty({area:area(400),buffs:[["bbcTheme",v(g,150),1.5]]});
  }
  b.def=0;
  if (x.bbc136 && mateNear(g,200)) {b.armor+=v(g,136);b.def=v(g,136);}
  if (x.bbc149 && g.time>=(s.sonarAt??0)) {
    s.sonarAt=g.time+1;
    const r=v(g,149), found=g.pickups?.some(a=>!a.dead&&a.kind==="chest"&&distance(g,a)<=r)||g.enemies?.some(a=>!a.dead&&a.trap&&distance(g,a)<=r);
    if (found && !s.found) g.events.onAnnounce("海寶鯨卡：附近有寶箱或陷阱");
    s.found=found;
  }
}
