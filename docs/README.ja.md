# 📦 small-task-workspace

**プロジェクト外 / ad-hoc** の MiMoCode セッションごとに、設定可能なルート（既定 `<rootDir>\<slug>\`）配下の独立したタスクフォルダを割り当てるエージェントスキル。計画、一時ファイル、ダウンロード、スクリプト、フィクスチャが `AppData`、`C:\Users\*`、または他のプロジェクトのルートに漏れないようにします。

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ 概要

- ⚡ **タスクごとに1つの予測可能なフォルダ** — プロジェクト外の各セッションは、`PLAN.md`・`PROGRESS.md`・`.skills/`・`.tmp/`・`artifacts/` 入りの `<rootDir>\<slug>\` を受け取ります。
- 🎯 **完全設定可能** — 単一の `smalltask.config.jsonc` がルート、slug ルール、テンプレート、インデックス、トリガーを制御。別マシンへの移動はこのファイルの編集のみで、コードは変更不要。
- 🔍 **自動トリガー** — 共通コア `plugin/smalltask-core.js` + 薄いエージェント別アダプタ（`plugin/mimo.js` / `plugin/opencode.js` / `plugin/claude-code.js`）で MiMoCode / OpenCode / Claude Code にまたがって動作。MiMoCode は `session.userQuery.pre` で発火し、プロジェクト外の cwd を検出し、workspace を作成してエージェントにコンテキスト行を渡します。フックが未接続のエージェントでも `scripts/new-smalltask.ps1 <slug>` が汎用 PS1 フォールバックとして冪等的に同作業を行います（新規エージェント = 共通コアへの薄いアダプタ 1 つ）。
- 🧪 **Windows フォールバック** — フックが未接続（古い MiMoCode 等）でも `scripts/new-smalltask.ps1 <slug>` が同作業を冪等的に行います。フック未接続の全エージェントで汎用フォールバックとして機能します。
- 🛑 **プロジェクト内は no-op** — cwd が実プロジェクト（`<offProjectRoots>\<Project>\`）内にある場合、スキルは何も作成せず、そのプロジェクトで作業するよう指示します。
- 📋 **インデックス** — 各タスクが `<rootDir>\<indexFile>`（既定 `<rootDir>\README.md`）に `slug | created | status | cwd` の行を追加します。

## 📖 使い方

```
"モデルの利用可否を調べるスクリプトを、Downloads で"   → 自動: Other\check-model-availability\
"小タスク: CSV を JSON に変換、プロジェクト外"          → 自動: Other\csv-to-json\
/skill small-task-workspace                             → フックが無効なら手動呼び出し
powershell scripts\new-smalltask.ps1 <slug>             → PS1 フォールバック、冪等的
```

エージェントは設定を読み、タスク文字列から kebab-case の slug を導出し、フォルダ＋テンプレートを生成してインデックス化し、パスを出力します（`memoryRule=auto` の場合はセッションノートにも記録）。

## 🔧 設定

`smalltask.config.jsonc`（このファイルの横）を編集：

| 項目 | 既定 | 制御内容 |
|---|---|---|
| `rootDir` | `<rootDir>` | タスクディレクトリの親フォルダ |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | slug の長さ制限 |
| `collisionSuffix` | `YYYYMMDD` | slug 衝突時に付加 |
| `templateDir` | `assets/templates` | 各タスクにコピーするファイル |
| `indexFile` | `README.md` | `rootDir` 内のインデックス表 |
| `offProjectRoots` | `["<offProjectRoots>"]` | これら全ルートの外 = プロジェクト外 |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — notes.md にパスを記録 |
| `autoHook` | `true` | プラグイン自動トリガーの有効化 |

## 🚀 インストール

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

またはリポジトリをプロジェクトの `.mimocode/skills/` にコピー／symlink。

その後 **プラグインを一度だけ登録** — MiMoCode 0.1.18 は `.mimocode/skills/*/plugin/` を自動検出しません:

```
mimo plugin "<skillへのパス>/plugin/smalltask-workspace"     # プロジェクトスコープ
mimo plugin -g "<skillへのパス>/plugin/smalltask-workspace"  # グローバル
```

これで `.mimocode/mimocode.json` にエントリが書かれます。この手順を飛ばすと MiMoCode はアダプタを読み込まず、オートトリガーが発火しません。skill フォルダの再インストール / 再コピー後はコマンドを再実行してください — 登録は `.mimocode/mimocode.json` にあり、フォルダ内ではありません。

## ❓ FAQ

**なぜプロジェクト外のみ？** プロジェクト作業はそのリポジトリ（履歴、`.git`、ツール）の中で行うべき。このスキルはプロジェクト外セッションがファイルをプロファイルや他プロジェクトに散らばらせるのを防ぎます。

**フックが発火しない。** MiMoCode 0.1.x はプラグインフックのみ提供（ファイルフックは 0.38.9 以降）。`/small-task-workspace` を手動呼び出しするか、全エージェントで汎用 `scripts\new-smalltask.ps1 <slug>` を実行してください。新しいエージェントを接続するには、共通コア（`plugin/smalltask-core.js`）に対する薄いアダプタ 1 つを書くだけです。

**冪等？** はい。既存 slug の再実行はインデックス行のみを更新。衝突時は日付サフィックスを付加し上書きしません。

## 🤝 貢献

- バグ／機能 — [GitHub Issues](https://github.com/retvil/small-task-workspace/issues)。
- 翻訳 — `docs/README.<lang>.md` と `docs/CHANGELOG.<lang>.md`。
- Dev/test/eval ワークフロー — `CONTRIBUTING.md` を参照。

## 💖 著者とサポート

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**Crypto:**

- ₿ BTC: `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON: `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20): `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20): `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL): `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 ライセンス

MIT — [LICENSE](LICENSE) を参照。
