# 変更履歴

このプロジェクトの重要な変更はすべてこのファイルに記録されています。

形式は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) に基づいており、
このプロジェクトは [セマンティックバージョニング](https://semver.org/) に準拠しています。

変更履歴は英語を主言語として管理されます。翻訳は
`docs/CHANGELOG.<lang>.md`（言語ごとに 1 ファイル）にあります。

## [0.2.0] - 2026-12-30

### 変更
- **エージェント非依存のユニバーサル設計。** タスク分離ロジックはすべて
  共通コア `plugin/smalltask-core.js`（設定読み込み、プロジェクト外検出、
  slug、workspace 作成）に集約。エージェント別のアダプタは薄い独立層：
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    （`session.userQuery.pre`）、`plugin/smalltask-workspace.js`
    を経て再エクスポート。
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    （`ctx.session.hook("prompt")` + `ctx.location.directory`）。
  - `plugin/claude-code.js` — Claude Code の `UserPromptSubmit` フック
    （stdin JSON、workspace コンテキスト行を追加コンテキストとして出力）。
- **実際の回帰を修正：** 最初の CommonJS プラグイン草案
  （`module.exports = {id, server}` + `process.stdout.write()`）は
  どのホスト SDK とも適合せず、新しい MiMoCode セッションの起動を壊していた。
  全アダプタは各ホストの実モジュール表準に合わせて書き直し、
  MiMoCode セッションはクリーンに起動するようになった（`mimo run` で検証済み）。
- ドキュメント（12 言語）を「MiMoCode のみ」から「MiMoCode / OpenCode /
  Claude Code + 任意のエージェント（PS1 フォールバック）」に更新。
  README にエージェント別のインストール手順と「新しいエージェントの追加方法」
  FAQ を追加。

### 追加
- SKILL.md + README へのエージェント別接続手順（MiMoCode、OpenCode
  `plugins[]`、Claude Code `UserPromptSubmit` フック、ユニバーサル PS1
  フォールバック）。

### 備考
- ユニバーサル PS1 フォールバック（`scripts/new-smalltask.ps1 <slug>`）は
  変更なし。フック未接続のエージェント向けの可搬パスとして継続。
- Windows ESM ドライブ文字列修正：`smalltask-core.js` が
  `new URL(import.meta.url).pathname`（`/Y:/…` → `Y:\…`）を正規化し、
  Windows の Node が実際のスキルルートを解決するよう対応。

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

## [0.1.0] - 2026-12-30

### 追加
- スキル `small-task-workspace`：プロジェクト外 / ad-hoc の MiMoCode セッション用
  に、設定可能なルートの配下で独立したタスクフォルダを自動的に作成。
- `smalltask.config.jsonc`（rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook）。
- `assets/templates/`（PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/）。
- `scripts/new-smalltask.ps1`（冪等的な Windows フォールバック）。
- `plugin/small-task-workspace.js`（MiMoCode プラグインフック、
  `session.userQuery.pre` 自動トリガー；0.1.x 向前互換）。
- `evals/evals.json`（3 プロンプト + アサーション）、`evals/trigger_eval.json`
  （トリガー 20 件）。
- 12 言語のドキュメント（ルート EN README + `docs/` に 11 言語）、
  LICENSE（MIT）、CONTRIBUTING、GitHub Actions CI。

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
