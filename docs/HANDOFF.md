# us-1099-tax 接手紀錄

## 專案定位與地區標記
- **分類**：(A) 類硬法規／硬格式地區限定 App
- **地區代碼（ISO 3166-1 alpha-2）**：`US`（公開清單 `webApps` 收錄時須標記 `data-region="US"`）
- **目前版本狀態**：`v001 · Beta`（僅提供 US 當地美式英文 `en` UI；公開清單 `tools/directory-names.json` 已填齊 18 語系簡短名稱並註明適用美國）
- **裝置與使用情境**：全裝置工具（行動裝置單手直向優先＋桌機雙欄對照），核心操作為輸入預估年淨利與單筆收款金額，即時算出每筆應撥出稅金比例、Safe Harbor 100%/110% 季度目標與 IRS 1040-ES 截止日，免登入、免上傳、支援 `Ctrl+S` / `⌘S` 離線單檔。
- **分享按鈕配置（R053）**：屬於帶參數試算工具，主頁放置唯一強調色「Copy tax plan」按鈕（行動端支援 `navigator.share`、桌機自動降級複製摘要），「？」說明頁頂端放置「Copy link with current numbers」複製 `#net=...` 參數連結。

## 預覽編號與檔案分工
- `version.js`：`const RELEASE = 'v001';`（頁首顯示 `v001 · Beta by TaiOne`）
- `tax.js`：純計算模組（2026 IRS 15.3% SE 稅 / 92.35% 稅基 / $184,500 社安上限 / 2026 聯邦標準扣除與級距 / Safe Harbor 90% vs 100%/110% / Form 1040-ES 四季截止日）
- `app.js`：狀態管理、防禦性 `localStorage`（`schemaVersion: 1`）、4.2 秒可點擊 Undo 重設（Top Layer `popover="manual"`）、Hash 參數還原、複製與全域錯誤逃生出口
- `offline.html`：由 `node tools/prepare-preview.mjs` 建置之可攜離線單檔（含 `tax.js`、`app.js`、`locales.js`、`version.js` 與完整 MIT License）

## 本機預覽、測試與發布指令
```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ..\webapp-kit\tools\stability-lint.mjs us-1099-tax --strict
node ..\webapp-kit\tools\stability-smoke.mjs us-1099-tax
node tools/preview.mjs
```

## 已測項目與結果（2026-12-26）
- `node --test tools/verify.mjs`：20/20 PASS（含 `tax.js` 15.3% SE 稅、92.35% 稅基、$184,500 社安稅上限、Safe Harbor 100%/110% 與 IRS 季度死線精算、單檔離線一致性、SW 快取隔離、GoatCounter 隱私隔離、18 語系 `tools/directory-names.json` 驗證）。
- `node ..\webapp-kit\tools\stability-lint.mjs us-1099-tax --strict`：PASS（0 error(s), 0 warn(s)）。
- `node ..\webapp-kit\tools\stability-smoke.mjs us-1099-tax`：PASS（5/5 gates：clean-load、corrupt-storage、3 viewports overflow、offline-mode、rapid-clicks）。
- Headless Edge CDP E2E（桌面 `1280×800`＋手機 `390×844`）：21/21 可見互動控件 `elementFromPoint` Hit-Test 通過、零裁切、手機按鈕 ≥ 44px、`localStorage` 重載還原、Reset 4.2s Undo、`dialog` + Top Layer `popover="manual"` Toast、`file://offline.html` 互動均通過。

## 共用測試清單與公開目錄狀態
- **Local 清單（`catalog.local`）**：已執行 `node tools/catalog.mjs --add us-1099-tax "1099 Tax Splitter"` 登記完成。
- **GitHub 公開目錄（`webApps`）**：尚未建倉推送（受限於 `gh-throttle.mjs` 冷卻中），待下方一鍵補推完成後會自動排入 `directory_queue`，收錄時須帶 `data-region="US"`。

## GitHub 儲存庫、Pages 與一鍵補推指令
- 目標儲存庫：`peterkuo/us-1099-tax`（public, `main` root GitHub Pages）
- 目標網址：`https://peterkuo.github.io/us-1099-tax/`
- **冷卻狀態（2026-12-26）**：`gh-throttle.mjs status` 回報 `createRepository` 處於全域冷卻中，原因為 `GitHub createRepository secondary rate limit`（由 `jp-noshi-guide-dev` 記錄），解鎖時間為 **`2026-12-26T05:41:21.142Z`（台北時間 13:41:21）**。本次保留乾淨本機 `main` commit，未重試建倉。
- **冷卻解除後一鍵補推指令**（在 `C:\projects\webApp` 執行）：
```powershell
cd C:\projects\webApp
$t = node .\webapp-kit\tools\gh-throttle.mjs acquire --wait 90 --owner us-1099-tax-dev | ConvertFrom-Json
if (-not $t.acquired) { throw "Throttle still cooling down until $($t.cooldownUntil)" }
gh repo create peterkuo/us-1099-tax --public --description "US 1099 Quarterly Estimated Tax Calculator (IRS 1040-ES & 15.3% SE tax, 100% offline)" --homepage "https://peterkuo.github.io/us-1099-tax/" --source .\us-1099-tax --remote origin --push
gh api -X POST repos/peterkuo/us-1099-tax/pages -f build_type=legacy -f "source[branch]=main" -f "source[path]=/"
node .\webapp-kit\tools\publish-app.mjs us-1099-tax --publish --queue
```
> 注：若 `gh repo create` 後尚未將 `Beta` 與 `data-region="US"` 寫入 `webApps`，請通知 `webApps` 公關窗口在 `flush` 時補上 `data-region="US"` 與低調 `Beta` 標籤。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T08:53:45.563Z
- **GitHub 儲存庫**：https://github.com/peterkuo/us-1099-tax（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/us-1099-tax/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs us-1099-tax --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
