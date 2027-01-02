# dsh-hs-classify

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-hs-classify` 是一款面向報關員與商品歸類員的 DeepSeek Harness（DSH）純本機唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的商品歸類台帳（表頭聲明稅則版本，每個商品項一行），依據隨包規則庫 `rules/hs-classify.yaml`（`HC-001`–`HC-006`）逐行核對 10 位商品編號形態、章/品目/子目逐級前綴關係、歸類依據填寫、表頭稅則版本聲明、項號唯一性及品名佔位符殘留，輸出精確到行與欄的複核差異清單。

![dsh-hs-classify 工具卡片截圖](docs/assets/dsh-hs-classify-tool-card-2026-12-13.png)

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile <name> add dsh-hs-classify
```

### 裝完後第一句試試

> 用自帶範例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*(自帶範例路徑：`samples/quickstart/input/HC-001-unsafe.json`，零準備直接可測)*

2. 在 profile patch 中啟用外掛（預設自動載入隨包 `rules/hs-classify.yaml`）：

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
```

3. 驗證外掛已載入並執行範例（需先執行 `pnpm run build` 生成 `lib/`）：

```sh
node samples/quickstart/run.mjs
```

範例輸出摘要為 `hs_classify: 2 issue(s) — error 0, warn 2, info 0` 與 `skipped: 0`（對應 `samples/quickstart/expected/result.json`）。解除安裝請執行 `dsh plugin --profile <name> remove dsh-hs-classify`。

## 核心能力

- **六條規則覆蓋編號與層級自洽**：核對 10 位數字商品編號（`HC-001`）、章/品目/子目（2/4/6 位）逐級前綴一致性（`HC-002`）、歸類依據填寫（`HC-003`）、表頭稅則版本聲明（`HC-004`）、項號唯一性（`HC-005`）與品名範本佔位符排查（`HC-006`）。
- **寬容欄名與部分匯出相容**：欄名比對不分大小寫並忽略空格、底線與連字號，同時保留原始欄名；缺欄不會崩潰，而是轉為差異或顯式 `skipped`。
- **不靜默跳過與引文守衛**：`HC-003` 逐字引用國務院令第 392 號並標為 `direct`；其餘 5 條如實註明原文未取得並將嚴重級封頂在 `warn`。
- **純本機唯讀輸出**：不修改原件、不連網、不呼叫模型，回傳結構化 `issues`、`skipped`、`clean`、`execution` 與讀取提示 `warnings`。

## 工作原理

外掛將台帳表頭與逐行資料解析為結構化記錄，沿 2 / 4 / 6 / 10 位編碼階梯核對前綴層級，並結合 `rules/hs-classify.yaml` 分流輸出 `issues[]` 與 `skipped[]`，由 `buildView()` 渲染為 Markdown 或 JSON 報告。

![dsh-hs-classify 核對層級與流程](docs/assets/dsh-hs-classify-flow-v5-light.svg)

## 指令、工具與介面

- **工具**：`hs_classify`（接受 `file` 檔案路徑或 `material` 內聯 JSON/YAML 文字；完整參數見 [docs/configuration.md](docs/configuration.md)）。
- **介面**：直接透過 DSH 宿主工具卡片渲染，不註冊額外命令或客戶端插槽。

## 配置

外掛級設定支援 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 與 `timeoutMs`；規則級參數支援調整編號正則 `pattern`、層級欄 `components`、表頭必填欄位 `fields` 與佔位符詞表 `terms`。詳見 [docs/configuration.md](docs/configuration.md)。

```yaml
- insert:
    - id: dsh-hs-classify
      name: dsh-hs-classify
      config:
        onlyRules: [HC-001, HC-002]
        skipNotes: 按本機構實施細則複核
```

## 安全邊界、權限與已知限制

- **執行權限**：純本機唯讀 ESM 外掛，`network: false`、`writes: []`，無連網、無遙測、不改寫使用者原件。
- **歸類業務邊界**：僅核對編號形態與章/品目/子目前綴結構，不查詢進出口稅則、章註或海關預裁定，亦不作出定性歸類結論。
- **證據等級說明**：僅 `HC-003` 標為 `direct`，其餘 5 條為封頂 `warn` 的線索提示；若年度稅則調整編號位數，需同步更新規則庫中的 `pattern`。

## 相容性

- **宿主與執行環境**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）、Node.js `^24.22.3 || >=26.13.1`、`pnpm@11.28.5`。
- **變更紀錄**：見 [CHANGELOG.md](CHANGELOG.md)。

## 擴充與進階

- **適配年度稅則與自訂表頭**：複製 `rules/hs-classify.yaml`，按需調整 `HC-001` 的 `pattern`、`HC-004` 的 `fields` 或 `HC-006` 的 `terms`，透過 `rulesFile` 載入即可。
- **批次預篩**：搭配 `onlyRules` 聚焦核心格式規則，快速預篩大批量歸類底稿。

## FAQ

**報告中 `issues` 為 0 是否代表台帳完全沒問題？**
不一定。請先檢視 `skipped` 清單：缺欄、全空欄或停用的規則會明確記入 `skipped`，僅當 `skipped` 亦為空時才代表全部規則均已執行且無差異。

**台帳缺少 `basis`（歸類依據）欄會如何處理？**
`HC-003` 不會靜默通過，而是在 `skipped` 中註明缺少 `basis` 欄。

**同一商品分兩行申報且項號相同會觸發提示嗎？**
會。`HC-005` 要求台帳內 `itemNo` 唯一（忽略空白字元），請為每行分配獨立項號。

## 生態與互操作

本外掛屬於 PerryLink 維護的 DeepSeek Harness 外掛家族，可與 `dsh-hs-candidate`、`dsh-customs-doc-check`、`dsh-export-ctl-check`、`dsh-lc-doc-check` 協同使用。完整家族目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行類型檢查、單元測試、引文守衛（`check:citations`）、README 同步校驗、自包含校驗與鎖檔案檢查。本專案採用 [Apache-2.0](LICENSE) 授權條款。
