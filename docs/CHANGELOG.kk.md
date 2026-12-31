# Өзгерістер

Бұл жобадағы барлық маңызды өзгерістер бұл файлда құжатталған.

Формат [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) негізделген,
бұл жоба [семантикалық нөсерлеуді](https://semver.org/) сақтайды.

Өзгерістер журналы негізгі тіл ретінде ағылшынша жүргізіледі. Аудармалар
`docs/CHANGELOG.<lang>.md` астында орналасқан (тілге бір файл).


## [0.2.1] - 2026-12-31

### Түзетілді
- **MiMoCode 0.1.18 PluginModule экспорт.** `plugin/mimo.js` енді `events` формасының орнына `PluginModule` формасын (`{ id, server: (input) => Hooks }`) экспорттайды. Ескі формада MiMoCode пакетті жүктегенімен, `session.userQuery.pre` хук ешқашан іске қосылмаған — жоба сыртқы сессиялар workspace жасамаған.
- **MiMoCode сессия CWD.** Хук сессияның жұмыс папкасын `process.cwd()` емес, `input.directory` (`PluginInput`) арқылы оқиды — MiMoCode worker-процесінде бұл MiMoCode орнату папасы.
- **Layout-әлеумет `skillRoot()`** `smalltask-core.js`-те: қосушыны қоса алғызды — MiMoCode қоспашасының жазық пакетінде (`<pkg>/smalltask-core.js`) де, репо-құрылымында (`<root>/plugin/`) де маркер-файлдар арқылы.
- **MiMoCode тіркелуі нақты:** `mimo plugin "<path>/plugin/smalltask-workspace"` (`.mimocode/mimocode.json`-ға жазады). MiMoCode 0.1.18 `.mimocode/skills/*/plugin/`-ді автоайқындамайды.

### Қосылды
- Кросплатформалық shell fallback `scripts/new-smalltask.sh` (bash + POSIX құралдары) — macOS/Linux-ке PS1 fallback-ті қайталайды.

[0.2.1]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.1

## [0.2.0] - 2026-12-30

### Өзгертілді
- **Универсалды, агентке тәуелсіз жоба.** Тапсырма оқшаулау логикасы енді
  бір ортақ ядро `plugin/smalltask-core.js`-да жатыр
  (конфиг оқу, off-project анықтау, slug, workspace құру). Әр агентке
  арналған адаптерлер жұқа және оқшауланған:
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    (`session.userQuery.pre`), `plugin/smalltask-workspace.js`
    арқылы қайта экспортталған.
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    (`ctx.session.hook("prompt")` + `ctx.location.directory`).
  - `plugin/claude-code.js` — Claude Code `UserPromptSubmit` хукі
    (stdin JSON, workspace контекст жолын қосымша контекст ретінде береді).
- **Шын регресс дұсталды:** бастапқы CommonJS плагин жобасы
  (`module.exports = {id, server}` + `process.stdout.write()`) ешқандай
  host SDK-ға сәйкес келмей, жаңа MiMoCode сессияларының іске қосуын
  бұзған. Барлық адаптерлер әр host-тың нақты модуль бетіне қайта жазылды;
  MiMoCode сессиялары таза іске қосылды (`mimo run` арқылы расталды).
- Құжаттамалар (12 тіл) «тек MiMoCode»-ден «MiMoCode / OpenCode /
  Claude Code + кез келген агент PS1 fallback арқылы» жаңартылды;
  README-ге әр агентке орнатуды (wiring) және «жаңа агент қосуды» FAQ
  қосылды.

### Қосылды
- SKILL.md + README-де агент бойынша орнату нұсқаулары (MiMoCode,
  OpenCode `plugins[]`, Claude Code `UserPromptSubmit` хукі,
  универсалды PS1 fallback).

### Ескертулер
- Универсалды PS1 fallback (`scripts/new-smalltask.ps1 <slug>`)
  өзгеріссіз қалды — хукі қосылмаған кез келген агент үшін
  портативті жол ретінде қала береді.
- Windows ESM диск әріптерін дұлату: `smalltask-core.js` енді
  `new URL(import.meta.url).pathname`-ді нормализациялайды
  (`/Y:/…` → `Y:\…`), Windows-тағы Node шын скил түбін табуы үшін.

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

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
