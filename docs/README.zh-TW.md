# 📦 small-task-workspace

一個代理技能，為每個**專案外 / 臨時**的 MiMoCode 工作階段在可設定根目錄（預設 `<rootDir>\<slug>\`）下建立一個隔離的任務資料夾，使計畫、暫存檔案、下載、腳本與測試資料不會洩漏到 `AppData`、`C:\Users\*` 或無關的專案根目錄。

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ 功能

- ⚡ **每個任務一個可預測的資料夾** — 每個專案外工作階段都會取得 `<rootDir>\<slug>\`，內含現成的 `PLAN.md`、`PROGRESS.md`、`.skills/`、`.tmp/`、`artifacts/`。
- 🎯 **完全可設定** — 一個 `smalltask.config.jsonc` 控制根目錄、slug 規則、範本、索引與觸發器。遷移到另一部機器 = 編輯該檔案，無需改動程式碼。
- 🔍 **自動觸發** — 共享核心 `plugin/smalltask-core.js` + 薄代理適配器（`plugin/mimo.js` / `plugin/opencode.js` / `plugin/claude-code.js`），通用覆蓋 MiMoCode / OpenCode / Claude Code。MiMoCode 在 `session.userQuery.pre` 上觸發，偵測專案外的 cwd，建立工作區並向代理提供一行上下文。未接鉤子的代理可用 `scripts/new-smalltask.ps1 <slug>` 作為通用 PS1 後備以冪等方式完成（新代理 = 對共享核心寫一個薄適配器）。
- 🧪 **Windows 後備** — 當鉤子未接上（舊版 MiMoCode 等）時，`scripts/new-smalltask.ps1 <slug>` 以冪等方式完成相同作業。對所有未接鉤子的代理均為通用後備。
- 🛑 **專案內 = 無操作** — 若 cwd 在真實專案內（`<offProjectRoots>\<Project>\`），技能拒絕建立任何東西並提示在該專案內工作。
- 📋 **已索引** — 每個任務向 `<rootDir>\<indexFile>`（預設 `<rootDir>\README.md`）追加一行：`slug | created | status | cwd`。

## 📖 使用方法

```
「快速腳本檢查模型可用性，我在 Downloads」  → 自動: Other\check-model-availability\
「小任務: 把 CSV 轉成 JSON，不在專案裡」     → 自動: Other\csv-to-json\
/skill small-task-workspace                → 鉤子關閉時手動呼叫
powershell scripts\new-smalltask.ps1 <slug> → PS1 後備，冪等
```

代理會：讀取設定、從任務文字推導 kebab-case slug、建立資料夾 + 範本、建立索引、印出路徑，並在（`memoryRule=auto` 時）記入工作階段筆記。

## 🔧 設定

編輯 `smalltask.config.jsonc`（與本檔案同目錄）：

| 欄位 | 預設 | 控制 |
|---|---|---|
| `rootDir` | `<rootDir>` | 任務資料夾的父目錄 |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | slug 長度限制 |
| `collisionSuffix` | `YYYYMMDD` | slug 衝突時附加 |
| `templateDir` | `assets/templates` | 複製到每個任務的檔案 |
| `indexFile` | `README.md` | `rootDir` 內的索引表 |
| `offProjectRoots` | `["<offProjectRoots>"]` | cwd 在這些根之外 = 專案外 |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — 把路徑寫入 notes.md |
| `autoHook` | `true` | 啟用外掛自動觸發 |

## 🚀 安裝

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

或將 repo 複製/symlink 到你的專案 `.mimocode/skills/`。

然後 **註冊 plugin 一次** — MiMoCode 0.1.18 不會自動偵測 `.mimocode/skills/*/plugin/`:

```
mimo plugin "<到-skill-的路徑>/plugin/smalltask-workspace"     # 專案範圍
mimo plugin -g "<到-skill-的路徑>/plugin/smalltask-workspace"  # 全域
```

這會把條目寫入 `.mimocode/mimocode.json`。若缺這一步，MiMoCode 不會載入適配器，自動觸發永遠不會發動。重新安裝 / 重拷 skill 資料夾後請重跑該指令 — 註冊存在 `.mimocode/mimocode.json`，不在資料夾內。

## ❓ 常見問題

**為什麼只用於專案外？** 專案工作屬於它的 repo（歷史、`.git`、工具）。該技能防止專案外工作階段把檔案散落在使用者設定檔與無關專案中。

**鉤子沒有觸發。** MiMoCode 0.1.x 只提供外掛鉤子（檔案鉤子自 0.38.9 起）。手動呼叫 `/small-task-workspace`，或執行對所有代理通用的 `scripts\new-smalltask.ps1 <slug>`。要接上新的代理，只需針對共享核心（`plugin/smalltask-core.js`）寫一個薄適配器。

**冪等嗎？** 是。對既有 slug 重新執行只會刷新索引列；衝突時附加日期後綴，不會覆寫。

## 🤝 貢獻

- 缺陷 / 功能 — [GitHub Issues](https://github.com/retvil/small-task-workspace/issues)。
- 翻譯 — 放入 `docs/README.<lang>.md` 與 `docs/CHANGELOG.<lang>.md`。
- 開發/測試/評估流程 — 見 `CONTRIBUTING.md`。

## 💖 作者與支援

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**加密貨幣：**

- ₿ BTC: `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON: `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20): `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20): `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL): `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 授權

MIT — 見 [LICENSE](LICENSE)。
