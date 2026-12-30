# Journal des modifications

Toutes les modifications notables de ce projet sont documentées dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/),
et ce projet respecte le [versionnage sémantique](https://semver.org/).

Le journal est maintenu en anglais comme langue principale. Les traductions
se trouvent dans `docs/CHANGELOG.<lang>.md` (un fichier par langue).

## [0.1.0] - 2026-12-30

### Ajouté
- Skill `small-task-workspace` : crée automatiquement un dossier de tâche
  isolé sous une racine configurable pour les sessions hors projet / ad hoc
  de MiMoCode.
- `smalltask.config.jsonc` (rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook).
- `assets/templates/` avec PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/.
- `scripts/new-smalltask.ps1` (repli Windows idempotent).
- `plugin/smalltask-workspace.js` (hook de plugin MiMoCode,
  déclencheur auto `session.userQuery.pre` ; compatible avec 0.1.x).
- `evals/evals.json` (3 prompts + assertions), `evals/trigger_eval.json`
  (20 requêtes de déclenchement).
- Documentation en 12 langues (README racine EN + 11 dans `docs/`),
  LICENSE (MIT), CONTRIBUTING, CI GitHub Actions.

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
