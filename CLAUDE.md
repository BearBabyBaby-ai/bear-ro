# bear-ro（熊寶模式 RO Survivors）接手說明

- 修改前必讀雲端「熊熊綜合系統」資料夾的〈各系統總表 版本 進度 規格 命名〉：https://docs.google.com/document/d/17N-Wezr-6sV7zQcbIITkZcsy1E88XdRBzcF-VAFZckE
- 修改流程：先把要改的檔案原樣備份到「更新記錄」資料夾 → 修改 → 推上 GitHub → 更新總表與更新紀錄。
- 本程式庫是 Unknown-ai-game/ro-survivors-github-page 的 Fork，網頁由 GitHub Pages（Actions）發佈。
- 熊寶模式的改動只在這幾處，其他檔案保持與原作同步：
  - ro-survivors-frontend-2026-12-02/index.html：首頁標題區塊（熊寶圖、熊寶 倖存者、熊寶模式・RO Survivors）、登入框標題「熊寶在吉芬等你」、載入 bearbao-mode.css／bearbao-mode.js
  - ro-survivors-frontend-2026-12-02/bearbao-mode.css：首頁淺橘配色、拿掉上方按鈕列（Discord/Wiki/Talents/News/語言）與底下聲明
  - ro-survivors-frontend-2026-12-02/bearbao-mode.js：第一次開啟預設繁體中文
  - ro-survivors-frontend-2026-12-02/app-icons/bearbao.png：熊寶圖
- 原作每 20 分鐘自動同步（Auto Sync）；原作改到 index.html 時可能同步衝突，需手動合併並保留上述熊寶模式改動。

## 2026-12-19 換成私服整套（熊寶要求「整套換過來」）
- 發布的網站＝`privserver-code` 分支（私服程式，由「熊寶 私服整套下載」每天自動抓）＋ `bearbao-site/`（熊寶覆蓋檔），由 `scripts/bearbao-build-site.mjs` 組合，`.github/workflows/pages.yml` 發布。舊的 `ro-survivors-frontend-2026-12-02/` 不再發布。
- 素材 `assets/` 分三份放在 BearBabyBaby-ai/bear-ro-assets1～3（各自的 GitHub 網頁），分法在 `privserver-code` 分支的 `bearbao-assets-map.json`（salt＋FNV 雜湊），網站的 `sw.js` 依同一算法轉去讀。三個素材程式庫每天自動同步。
- 組網站時會：拿掉私服清存檔程式、紅色錯誤框、私服大廳（online-lobby.js，連私服自己的伺服器）；加連線限制（只准連熊寶素材網站與熊寶 Google 雲端程式）；換熊寶標題與配色。
- 帳號：`bearbao-site/bearbao-lobby.js`，帳號名稱＋密碼，資料只送熊寶的 Google 雲端程式（網址填在 `bearbao-site/bearbao-cloud.json` 的 gasUrl），程式本體在雲端 WebOS/bear-ro 資料夾「bear-ro帳號伺服器v2.gs」。
