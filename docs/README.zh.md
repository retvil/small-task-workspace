# 📦 small-task-workspace

一个代理技能，为每个**项目外 / 临时**的 MiMoCode 会话在可配置根目录（默认 `<rootDir>\<slug>\`）下创建一个隔离的任务文件夹，使计划、临时文件、下载、脚本和测试数据不会泄漏到 `AppData`、`C:\Users\*` 或无关的项目根目录。

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ 功能

- ⚡ **每个任务一个可预测的文件夹** — 每个项目外会话都会获得 `<rootDir>\<slug>\`，内含现成的 `PLAN.md`、`PROGRESS.md`、`.skills/`、`.tmp/`、`artifacts/`。
- 🎯 **完全可配置** — 一个 `smalltask.config.jsonc` 控制根目录、slug 规则、模板、索引和触发器。迁移到另一台机器 = 编辑该文件，无需改动代码。
- 🔍 **自动触发** — 共享核心 `plugin/smalltask-core.js` + 薄代理适配器（`plugin/mimo.js` / `plugin/opencode.js` / `plugin/claude-code.js`），通用覆盖 MiMoCode / OpenCode / Claude Code。MiMoCode 在 `session.userQuery.pre` 上触发，检测项目外的 cwd，创建工作区并向代理提供一行上下文。未接钩子的代理也可用 `scripts/new-smalltask.ps1 <slug>` 作为通用 PS1 回退幂等完成（新代理 = 对共享核心写一个薄适配器）。
- 🧪 **Windows 回退** — 当钩子未接入（旧版 MiMoCode 等）时，`scripts/new-smalltask.ps1 <slug>` 幂等地完成相同工作。对所有未接钩子的代理均为通用回退。
- 🛑 **项目内 = 无操作** — 若 cwd 在真实项目内（`<offProjectRoots>\<Project>\`），技能拒绝创建任何东西并提示在该项目内工作。
- 📋 **索引化** — 每个任务向 `<rootDir>\<indexFile>`（默认 `<rootDir>\README.md`）追加一行：`slug | created | status | cwd`。

## 📖 使用方法

```
"快速脚本检查模型可用性，我在 Downloads"  → 自动: Other\check-model-availability\
"小任务: 把 CSV 转成 JSON，不在项目里"     → 自动: Other\csv-to-json\
/skill small-task-workspace                → 钩子关闭时手动调用
powershell scripts\new-smalltask.ps1 <slug> → PS1 回退，幂等
```

代理会：读取配置，从任务文本推导 kebab-case slug，创建文件夹 + 模板，建立索引，打印路径，并在（`memoryRule=auto` 时）记录到会话笔记。

## 🔧 配置

编辑 `smalltask.config.jsonc`（与本文件同目录）：

| 字段 | 默认 | 控制 |
|---|---|---|
| `rootDir` | `<rootDir>` | 任务文件夹的父目录 |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | slug 长度限制 |
| `collisionSuffix` | `YYYYMMDD` | slug 冲突时追加 |
| `templateDir` | `assets/templates` | 复制到每个任务的文件 |
| `indexFile` | `README.md` | `rootDir` 内的索引表 |
| `offProjectRoots` | `["<offProjectRoots>"]` | cwd 在这些根之外 = 项目外 |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — 把路径写入 notes.md |
| `autoHook` | `true` | 启用插件自动触发 |

## 🚀 安装

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

或把 repo 复制/symlink 到你的项目 `.mimocode/skills/`。

然后 **注册 plugin 一次** — MiMoCode 0.1.18 不自动发现 `.mimocode/skills/*/plugin/`:

```
mimo plugin "<到-skill-的路径>/plugin/smalltask-workspace"     # 项目范围
mimo plugin -g "<到-skill-的路径>/plugin/smalltask-workspace"  # 全局
```

这会把条目写入 `.mimocode/mimocode.json`。若缺这一步，MiMoCode 不会加载适配器，自动触发永远不会执行。重新安装 / 重拷 skill 目录后请重跑该命令 — 注册存在 `.mimocode/mimocode.json`，不在目录内。

## ❓ 常见问题

**为什么只用于项目外？** 项目工作属于它的 repo（历史、`.git`、工具）。该技能防止项目外会话把文件散落在用户配置文件和无关项目中。

**钩子没有触发。** MiMoCode 0.1.x 只提供插件钩子（文件钩子自 0.38.9 起）。手动调用 `/small-task-workspace`，或运行对所有代理通用的 `scripts\new-smalltask.ps1 <slug>`。要接入新代理，只需针对共享核心（`plugin/smalltask-core.js`）写一个薄适配器。

**幂等吗？** 是。对已有 slug 重新运行只刷新索引行；冲突时追加日期后缀，不会覆盖。

## 🤝 贡献

- 缺陷 / 功能 — [GitHub Issues](https://github.com/retvil/small-task-workspace/issues)。
- 翻译 — 放入 `docs/README.<lang>.md` 和 `docs/CHANGELOG.<lang>.md`。
- 开发/测试/评估流程 — 见 `CONTRIBUTING.md`。

## 💖 作者与支持

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**加密货币：**

- ₿ BTC: `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON: `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20): `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20): `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL): `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 许可证

MIT — 见 [LICENSE](LICENSE)。
