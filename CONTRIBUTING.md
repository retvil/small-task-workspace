# Contributing

## Dev / test / eval workflow

The skill lives in this repo as the **source of truth**; installed copies in
`.mimocode/skills/` are derived (copy or symlink). All changes happen here.

1. **Edit** the skill core (`SKILL.md`, `smalltask.config.jsonc`,
   `assets/`, `scripts/`, `plugin/`).
2. **Local evals (fast).** For quick iteration without subagents, read
   `SKILL.md`, then follow it to complete each prompt in `evals/evals.json`
   by hand and check the assertions.
3. **Full evals (CI-grade).** With subagents available, spawn a with-skill run
   **and** a baseline run for each test case in the same turn; capture
   `total_tokens` / `duration_ms` into `timing.json`; grade each run against
   its assertions into `grading.json`; aggregate into `benchmark.json`;
   generate the review with the skill-creator `generate_review.py`
   (`--static` in headless/Windows). Iterate until pass rate ≥ 0.9.
4. **Trigger accuracy.** Review `evals/trigger_eval.json` (should / should-not
   queries) and tune the YAML `description` so real off-project tasks trigger
   and on-project tasks don't.
5. **CHANGELOG.** Bump the version and add an entry under the new
   `## [X.Y.Z] - YYYY-MM-DD` block (ASCII hyphen, newest-first). Keep the 11
   `docs/CHANGELOG.<lang>.md` translations in sync.
6. **Commit** with a conventional message (feat/fix/docs/chore + scope).

## CI

`.github/workflows/ci.yml` runs on push + manual dispatch: checkout, fast
evals, trigger-eval, skill-creator benchmark, a `pass_rate ≥ 0.9` gate, and a
`.skill` packaging artifact on release.

## Translations

Translations go under `docs/` — `README.<lang>.md` and `CHANGELOG.<lang>.md`,
one file per language. The English files (`README.md`, `CHANGELOG.md`) are the
primary source of truth; port changes into the 11 translations.

## Rules

- Keep the skill portable: no hardcoded paths in code or `SKILL.md` body —
  those live in `smalltask.config.jsonc`.
- Keep `SKILL.md` under ~500 lines and imperative; explain *why* more than
  "MUST".
- `.skill-workspace/` is runtime output and is git-ignored; never commit it.
