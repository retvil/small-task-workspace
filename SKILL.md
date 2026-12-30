---
name: small-task-workspace
description: >
  Create an isolated per-task workspace under a configurable root (default
  Y:\SDProject\Other\<slug>) for off-project / ad-hoc MiMoCode sessions, so
  that plans, temp files, downloads, scripts, and fixtures never leak into
  AppData, C:\Users\*, or foreign project roots. Auto-triggers via the
  MiMoCode plugin hook on `session.userQuery.pre` when the session cwd is
  outside any configured offProjectRoots. Use this skill whenever the user
  starts a small task outside a real project, says "мелкая задача вне
  проекта", "ad-hoc", "вне Y:\SDProject", "скрипт куда-нибудь временно", or
  when the session cwd is NOT under Y:\SDProject\<Project>\. Falls back to
  the /small-task-workspace manual invocation or
  scripts\new-smalltask.ps1 <slug> if the plugin hook is not connected.
---

# small-task-workspace

Isolate off-project work into a per-task folder so the session leaves no
junk in the user profile or in unrelated projects.

## When to use / when NOT

**Use** when the session is **off-project**: the working directory is NOT
inside any `offProjectRoots\<Project>\` (default `Y:\SDProject\<Project>\`).
This is an ad-hoc, "small task" session — a script to throw away, a one-off
scrape, a plan that has no owning repo.

**Do NOT use** when the work belongs to a real project (cwd is under
`Y:\SDProject\<X>\` or any other project root): do the work there, where its
history, its `.git`, and its tooling live. Creating a stray `Other\` folder
for project work fragments that project's state.

**Why the split matters:** the failure mode this skill prevents is the agent
silently dropping caches, models, temp files, and plans into
`C:\Users\...\AppData` or into the root of some project — accumulating "junk
in the system disk" and polluting repos that have nothing to do with the
task. Every artifact of an off-project session goes to one predictable,
per-task folder instead.

## Three levels (auto → manual → fallback)

1. **Auto (preferred):** the plugin hook (`plugin/smalltask-workspace.js`)
   fires on `session.userQuery.pre`. If the cwd is off-project and
   `autoHook` is true, it creates the workspace and prints the context line
   for you. You (the agent) get a `OFF-PROJECT WORKSPACE: ...` reminder in
   context and just use that folder.
2. **Manual:** if the hook did not fire (older MiMoCode, or hook disabled),
   invoke this skill directly (`/small-task-workspace`). It performs the same
   steps.
3. **Fallback:** if the skill itself can't run, execute the bundled script:
   `powershell <skill-dir>\scripts\new-smalltask.ps1 <slug>`. It is
   idempotent and does exactly one thing: create the folder + templates +
   index row.

Pick the highest level available; never all three.

## Configuration

All knobs live in `smalltask.config.jsonc` next to this file. The defaults
suit this machine; change them to move the skill to another environment —
the code has no hardcoded paths.

| Field | Default | What it controls |
|---|---|---|
| `rootDir` | `Y:\SDProject\Other` | Folder that receives one subfolder per task |
| `slugStyle` | `kebab-case` | How the task name is slugged (`kebab-case` \| `snake`) |
| `slugMaxWords` | `5` | Max words kept in the slug (2..N) |
| `slugMaxLen` | `30` | Max slug length |
| `collisionSuffix` | `YYYYMMDD` | Appended when `<rootDir>\<slug>` already exists |
| `templateDir` | `assets/templates` | Files copied into each new task folder |
| `indexFile` | `README.md` | Index table inside `rootDir` listing all tasks |
| `offProjectRoots` | `["Y:\SDProject"]` | A cwd outside every `<root>\<Project>` is off-project |
| `memoryRule` | `auto` | `auto` writes `smalltask_workspace=<path>` to notes.md; `manual`/`off` skip |
| `autoHook` | `true` | Enable the plugin-hook auto-trigger |

Read this file first in every workflow; it is the single source of truth.

## Workflow

1. **Read config.** Load `smalltask.config.jsonc` to resolve `rootDir`,
   slug rules, `templateDir`, `indexFile`, `offProjectRoots`, `memoryRule`.
2. **Derive the slug** from the task text: keep the 2..`slugMaxWords` most
   meaningful words, join per `slugStyle`, trim to `slugMaxLen`. Do not use
   the literal `rootDir` from the config in any user-facing text — refer to
   it as `<rootDir>` so the skill stays portable. If `<rootDir>\<slug>`
   already exists, append `collisionSuffix` (the date) to make it unique.
3. **Create the workspace:** `mkdir <rootDir>\<slug>\` and copy every entry
   from `templateDir` into it (files as-is, `null`-style entries as empty
   dirs with a `.gitkeep`).
4. **Index it:** append one row to `<rootDir>\<indexFile>` — a table with
   columns `slug | created | status=open | cwd`.
5. **Announce it:** print the context line
   `OFF-PROJECT WORKSPACE: <rootDir>\<slug>\ — plans/skills/temp files go
   here, not to AppData or project roots.` so the rest of the session knows
   where to write.
6. **Memory (if `memoryRule=auto`):** record
   `smalltask_workspace=<rootDir>\<slug>` in the session notes so the path
   survives compaction/restart.

All subsequent plans, scripts, downloads, fixtures, and temp files for this
session go inside that folder.

## Verification

After step 3: the folder exists with `PLAN.md` and `PROGRESS.md`. After
step 4: the new row is in `<rootDir>\<indexFile>`. After step 5: the context
line has been emitted. For the **on-project** case, verify that a new folder
was **not** created under `rootDir` — the skill must be a no-op there.

## Fallback command

`powershell <skill-dir>\scripts\new-smalltask.ps1 <slug>` — run this when the
plugin hook is not connected or the skill is unavailable. It reads the same
`smalltask.config.jsonc`, creates the folder, copies templates, and updates
the index. It is idempotent: re-running for an existing slug only refreshes
the index row.

## Bundled resources

- Templates live in `assets/templates/` (`PLAN.md`, `PROGRESS.md`,
  `.skills/`, `.tmp/`, `artifacts/`) — referenced, not duplicated here.
- The Windows fallback is `scripts/new-smalltask.ps1`.
- The auto-trigger hook is `plugin/smalltask-workspace.js`.
- The config is `smalltask.config.jsonc` in this directory.
