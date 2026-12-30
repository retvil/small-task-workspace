# Registro de cambios

Todos los cambios notables de este proyecto están documentados en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/),
y este proyecto cumple con [versionado semántico](https://semver.org/).

El registro se mantiene en inglés como idioma principal. Las traducciones
están en `docs/CHANGELOG.<lang>.md` (un archivo por idioma).

## [0.1.0] - 2026-12-30

### Añadido
- Skill `small-task-workspace`: crea automáticamente un directorio de tarea
  aislado bajo una raíz configurable para sesiones fuera de proyecto / ad hoc
  de MiMoCode.
- `smalltask.config.jsonc` (rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook).
- `assets/templates/` con PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/.
- `scripts/new-smalltask.ps1` (replanteo de Windows idempotente).
- `plugin/small-task-workspace.js` (hook de plugin de MiMoCode,
  disparador automático `session.userQuery.pre`; compatible con 0.1.x).
- `evals/evals.json` (3 prompts + aserciones), `evals/trigger_eval.json`
  (20 consultas de disparo).
- Documentación en 12 idiomas (README raíz EN + 11 en `docs/`),
  LICENSE (MIT), CONTRIBUTING, CI de GitHub Actions.

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
