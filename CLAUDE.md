# bear-ro（熊寶模式 RO Survivors）接手說明

- 修改前必讀雲端「熊熊綜合系統」資料夾的〈各系統總表 版本 進度 規格 命名〉：https://docs.google.com/document/d/17N-Wezr-6sV7zQcbIITkZcsy1E88XdRBzcF-VAFZckE
- 修改流程：先把要改的檔案原樣備份到「更新記錄」資料夾 → 修改 → 推上 GitHub → 更新總表與更新紀錄。
- 本程式庫是 Unknown-ai-game/ro-survivors-github-page 的 Fork，網頁由 GitHub Pages（Actions）發佈。
- 熊寶模式的改動在這幾處，其他檔案保持與原作同步：
  - ro-survivors-frontend-2026-12-02/index.html：首頁標題區塊（熊寶圖、熊寶 倖存者、熊寶模式・RO Survivors）、登入框標題「熊寶在吉芬等你」、載入 bearbao-mode.css／bearbao-mode.js
  - ro-survivors-frontend-2026-12-02/bearbao-mode.css：首頁淺橘配色、拿掉上方按鈕列（Discord/Wiki/Talents/News/語言）與底下聲明
  - ro-survivors-frontend-2026-12-02/bearbao-mode.js：第一次開啟預設繁體中文
  - ro-survivors-frontend-2026-12-02/app-icons/bearbao.png：熊寶圖
  - ro-survivors-frontend-2026-12-02/bearbao-chapters.js：第三～五章的關卡、怪物、首領技能、裝備、套裝、咖啡杯／魔法石的資料
  - ro-survivors-frontend-2026-12-02/bearbao-extra.js：周目、升星／洗鍊／附魔、品階 T0～T200、技能詞綴 1～5 種、拍賣所、套裝介面
  - ro-survivors-frontend-2026-12-02/build/main-B5fPZH1M.js、build/soul_linker-JI7_ZzFw.js：接上以上資料的小段修改
  - ro-survivors-frontend-2026-12-02/bearbao-cards.js：熊寶系列 152 張卡的數值與效果（來源 新增卡片/bear_ro_cards.json；卡號 990001～990052、51 號起 991051～991150）
  - 補卡圖：把「卡名.png」放進 新增卡片，執行 python3 scripts/import-bear-cards.py 與 npm run build:startup 再推送
  - 新章節素材檔名都以 bb_ 開頭（assets/sprites/bb、assets/bgm/bb_*、assets/stages/bb_*）
- 改到 assets/manifest.json、index.html 載入的程式或啟動圖示後，要執行 npm run build:startup（需要 cwebp）再推送。
- 原作每 20 分鐘自動同步（Auto Sync）；原作改到 index.html 時可能同步衝突，需手動合併並保留上述熊寶模式改動。
