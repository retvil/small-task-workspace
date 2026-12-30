# 変更履歴

このプロジェクトの重要な変更はすべてこのファイルに記録されています。

形式は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/) に基づいており、
このプロジェクトは [セマンティックバージョニング](https://semver.org/) に準拠しています。

変更履歴は英語を主言語として管理されます。翻訳は
`docs/CHANGELOG.<lang>.md`（言語ごとに 1 ファイル）にあります。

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
