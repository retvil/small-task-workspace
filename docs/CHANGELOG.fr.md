# Journal des modifications

Toutes les modifications notables de ce projet sont documentées dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/),
et ce projet respecte le [versionnage sémantique](https://semver.org/).

Le journal est maintenu en anglais comme langue principale. Les traductions
se trouvent dans `docs/CHANGELOG.<lang>.md` (un fichier par langue).


## [0.2.1] - 2026-12-31

### Corrigé
- **Export de PluginModule MiMoCode 0.1.18.** `plugin/mimo.js` exporte désormais la forme `PluginModule` (`{ id, server: (input) => Hooks }`) au lieu de l'ancienne forme `events`. L'ancienne forme faisait charger le paquet par MiMoCode mais le hook `session.userQuery.pre` ne se déclenchait jamais, de sorte que les sessions hors projet ne créaient aucun workspace.
- **CWD de session MiMoCode.** Le hook lit le répertoire de travail de la session depuis `input.directory` (`PluginInput`), et non `process.cwd()` — dans le processus worker de MiMoCode, c'est le répertoire d'installation de MiMoCode.
- **`skillRoot()` indépendant du layout** dans `smalltask-core.js` : résout la config aussi bien dans le paquet plat du plugin MiMoCode (`<pkg>/smalltask-core.js`) que dans le layout du dépôt (`<root>/plugin/`) via des fichiers marqueurs.
- **Enregistrement explicite MiMoCode :** `mimo plugin "<path>/plugin/smalltask-workspace"` (écrit dans `.mimocode/mimocode.json`). MiMoCode 0.1.18 ne détecte pas automatiquement `.mimocode/skills/*/plugin/`. Documentation mise à jour.

### Ajouté
- Fallback de shell cross-plateforme `scripts/new-smalltask.sh` (bash + outils POSIX), miroir du fallback PS1 pour macOS/Linux.

[0.2.1]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.1

## [0.2.0] - 2026-12-30

### Modifié
- **Design universel, agnostique de l'agent.** La logique d'isolement de
  tâche réside désormais dans un noyau partagé unique
  `plugin/smalltask-core.js` (chargement de la config, détection hors
  projet, slug, création du workspace). Les adaptateurs par agent sont
  fins et isolés :
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    (`session.userQuery.pre`), réexporté via
    `plugin/smalltask-workspace.js`.
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    (`ctx.session.hook("prompt")` + `ctx.location.directory`).
  - `plugin/claude-code.js` — hook `UserPromptSubmit` de Claude Code
    (JSON sur stdin, émet la ligne de contexte du workspace comme
    contexte supplémentaire).
- **Régression réelle corrigée :** le premier brouillon de plugin
  CommonJS (`module.exports = {id, server}` + `process.stdout.write()`)
  ne correspondait à aucune SDK hôte et cassait le démarrage des
  nouvelles sessions MiMoCode. Tous les adaptateurs ont été réécrits
  contre la surface de module réelle de chaque hôte ; les sessions
  MiMoCode démarrent à nouveau proprement (vérifié via `mimo run`).
- Documentation (12 langues) passée de « MiMoCode-only » à « MiMoCode /
  OpenCode / Claude Code + tout agent via repli PS1 » ; le README ajoute
  les branchements d'installation par agent et une FAQ « comment ajouter
  un nouvel agent ».

### Ajouté
- Instructions de branchement par agent dans SKILL.md + README (MiMoCode,
  `plugins[]` d'OpenCode, hook `UserPromptSubmit` de Claude Code, repli
  PS1 universel).

### Remarques
- Le repli PS1 universel (`scripts/new-smalltask.ps1 <slug>`) est
  inchangé et reste le chemin portable pour tout agent sans hook branché.
- Fix de la lettre de lecteur ESM sous Windows : `smalltask-core.js`
  normalise désormais `new URL(import.meta.url).pathname`
  (`/Y:/…` → `Y:\…`) afin que Node sous Windows résolve la vraie racine
  du skill.

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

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
