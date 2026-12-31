# Registro de cambios

Todos los cambios notables de este proyecto están documentados en este archivo.

El formato se basa en [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/),
y este proyecto cumple con [versionado semántico](https://semver.org/).

El registro se mantiene en inglés como idioma principal. Las traducciones
están en `docs/CHANGELOG.<lang>.md` (un archivo por idioma).


## [0.2.1] - 2026-12-31

### Corregido
- **Exporto PluginModule de MiMoCode 0.1.18.** `plugin/mimo.js` ahora exporta la forma `PluginModule` (`{ id, server: (input) => Hooks }`) en lugar de la antigua forma `events`. La forma antigua hacía que MiMoCode cargara el paquete pero el hook `session.userQuery.pre` nunca se disparara, de modo que las sesiones fuera de proyecto no creaban workspace.
- **CWD de sesión en MiMoCode.** El hook lee el directorio de trabajo de la sesión de `input.directory` (`PluginInput`), no de `process.cwd()` — en el proceso worker de MiMoCode, esto es el directorio de instalación de MiMoCode.
- **`skillRoot()` agnóstico de layout** en `smalltask-core.js`: resuelve la configuración tanto en el paquete plano del plugin de MiMoCode (`<pkg>/smalltask-core.js`) como en el layout del repo (`<root>/plugin/`) mediante archivos marcadores.
- **Registro explícito de MiMoCode:** `mimo plugin "<path>/plugin/smalltask-workspace"` (escribe en `.mimocode/mimocode.json`). MiMoCode 0.1.18 no autodetecta `.mimocode/skills/*/plugin/`. Documentación actualizada.

### Añadido
- Fallback de shell cross-plataforma `scripts/new-smalltask.sh` (bash + herramientas POSIX), espejo del fallback PS1 para macOS/Linux.

[0.2.1]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.1

## [0.2.0] - 2026-12-30

### Cambiado
- **Diseño universal, agnóstico de agente.** La lógica de aislamiento de
  tareas ahora vive en un único núcleo compartido
  `plugin/smalltask-core.js` (carga de config, detección fuera de
  proyecto, slug, creación del workspace). Los adaptadores por agente son
  finos y aislados:
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    (`session.userQuery.pre`), reexportado vía
    `plugin/smalltask-workspace.js`.
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    (`ctx.session.hook("prompt")` + `ctx.location.directory`).
  - `plugin/claude-code.js` — hook `UserPromptSubmit` de Claude Code
    (JSON en stdin, emite la línea de contexto del workspace como
    contexto adicional).
- **Corregida una regresión real:** el primer borrador de plugin CommonJS
  (`module.exports = {id, server}` + `process.stdout.write()`) no
  coincidía con ninguna SDK del host y rompía el arranque de nuevas
  sesiones de MiMoCode. Todos los adaptadores se reescribieron contra la
  superficie de módulo real de cada host; las sesiones de MiMoCode
  arrancan de nuevo limpiamente (verificado con `mimo run`).
- La documentación (12 idiomas) pasó de «solo MiMoCode» a «MiMoCode /
  OpenCode / Claude Code + cualquier agente vía replanteo PS1»; el README
  añade el cableado de instalación por agente y una FAQ de «cómo añadir
  un agente nuevo».

### Añadido
- Instrucciones de cableado por agente en SKILL.md + README (MiMoCode,
  `plugins[]` de OpenCode, hook `UserPromptSubmit` de Claude Code,
  replanteo PS1 universal).

### Notas
- El replanteo PS1 universal (`scripts/new-smalltask.ps1 <slug>`) no
  cambia y sigue siendo la vía portable para cualquier agente sin hook
  conectado.
- Arreglo de letra de unidad ESM en Windows: `smalltask-core.js` ahora
  normaliza `new URL(import.meta.url).pathname` (`/Y:/…` → `Y:\…`) para
  que Node en Windows resuelva la raíz real del skill.

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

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
