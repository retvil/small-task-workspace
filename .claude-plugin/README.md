# small-task-workspace — Claude Code plugin manifest

This file is the Claude Code plugin manifest for the small-task-workspace
skill. It registers a `UserPromptSubmit` hook that runs the Claude Code
adapter (`plugin/claude-code.js`) — which delegates to the shared,
agent-agnostic core (`plugin/smalltask-core.js`).

## How it works

When you submit a prompt in Claude Code, the hook command fires:

```
node <CLAUDE_PLUGIN_ROOT>/plugin/claude-code.js
```

`claude-code.js` reads the hook's stdin JSON (which contains `cwd`, `prompt`,
`session_id`, etc.), calls `smalltask-core.js`'s `run()`, and if the cwd is
off-project, creates the per-task workspace and prints the context line to
stdout. Claude Code's `UserPromptSubmit` hook treats that stdout as
additional context injected into the model's next turn.

The hook **always exits 0** so it can never block a Claude Code turn.

## Install

Claude Code discovers plugins via marketplaces. To use this one locally:

```bash
# From the repo root:
claude plugin marketplace add <path-to-this-repo>
claude plugin install small-task-workspace
```

Or, if you already have the plugin dir in `~/.claude/plugins/`:

```bash
claude plugin install small-task-workspace
```

## Configuration

The hook reads `smalltask.config.jsonc` next to `SKILL.md` (resolved via
`CLAUDE_PLUGIN_ROOT`). Edit that file to change `rootDir`,
`offProjectRoots`, slug rules, etc. See the root `README.md` and `SKILL.md`
for the full field reference.

## Uninstall

```bash
claude plugin disable small-task-workspace   # or
claude plugin remove small-task-workspace
```
