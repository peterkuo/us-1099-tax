# us-1099-tax 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes us-1099-tax`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- App 交付內容修改後先核對 origin/main，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`、共用庫 `stability-lint.mjs us-1099-tax` 與 `stability-smoke.mjs us-1099-tax`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有需求與例外

- **地區限定分類**：本專案屬於 **(A) 硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）為 **`US`**（公開清單標記 `data-region="US"`），綁定美國 IRS Form 1040-ES / Schedule SE 自僱稅（15.3% / 92.35% 稅基）、Safe Harbor 100%/110% 規則與 2026 年度美式聯邦稅率級距／標準扣除額／社安稅上限（$184,500）。
- **語系專案例外（Beta 期）**：依 `v001 · Beta` 核准定位，UI 介面僅提供目標地區美式英文（`en` / en-US 拼字與 IRS 術語），頂列移除 `#language` 下拉選單以守住 80/20 極簡首屏；公開清單用的 `tools/directory-names.json` 仍維持完整 18 語系簡短名稱（均標註美國／US），待日後轉正式版再視需要評估補齊多語 UI。
- **標記與免責底線**：頁首顯示低調 `v001 · Beta by TaiOne`（不可點擊純文字）；結果區與「？」說明頁須保留清楚免責聲明（「Local estimate only for reference — not formal legal or tax advice」）及所依據之 2026 IRS 常數來源。
- **分享歸類（R053）**：屬於帶參數試算工具，主頁保留「Copy tax plan」主動作按鈕，「？」內提供「Copy link with current numbers」直達參數網址複製（hash `#net=...`，不上傳或寫入 GoatCounter）。
