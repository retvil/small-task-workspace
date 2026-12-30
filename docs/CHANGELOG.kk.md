# Өзгерістер

Бұл жобадағы барлық маңызды өзгерістер бұл файлда құжатталған.

Формат [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) негізделген,
бұл жоба [семантикалық нөсерлеуді](https://semver.org/) сақтайды.

Өзгерістер журналы негізгі тіл ретінде ағылшынша жүргізіледі. Аудармалар
`docs/CHANGELOG.<lang>.md` астында орналасқан (тілге бір файл).

## [0.1.0] - 2026-12-30

### Қосылды
- `small-task-workspace` скілі: off-project / ad-hoc MiMoCode сессиялары үшін
  реттелетін негізде оңайлап жасалған жеке тапсырма папкасын автоматты түрде құрайды.
- `smalltask.config.jsonc` (rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook).
- PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/ бар `assets/templates/`.
- `scripts/new-smalltask.ps1` (идемпотентті Windows fallback).
- `plugin/small-task-workspace.js` (MiMoCode плагин-хукі,
  `session.userQuery.pre` авто-триггері; 0.1.x-пен алдыңғы қарай үйлесімді).
- `evals/evals.json` (3 промпт + assertions), `evals/trigger_eval.json`
  (20 тригер қорытындысы).
- 12 тілдегі құжаттамалар (негіз EN README + `docs/` ішінде 11), LICENSE (MIT),
  CONTRIBUTING, GitHub Actions CI.

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
