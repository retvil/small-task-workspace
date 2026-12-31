# Dziennik zmian

Wszystkie istotne zmiany w tym projekcie są udokumentowane w tym pliku.

Format opiera się na [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/),
a projekt ten przestrzega [semantycznego wersjonowania](https://semver.org/).

Dziennik zmian prowadzony jest w języku angielskim jako głównym. Tłumaczenia
znajdują się w `docs/CHANGELOG.<lang>.md` (jeden plik na język).


## [0.2.1] - 2026-12-31

### Poprawiono
- **Eksport PluginModule MiMoCode 0.1.18.** `plugin/mimo.js` eksportuje teraz formę `PluginModule` (`{ id, server: (input) => Hooks }`) zamiast starego formatu `events`. Stary format powodował, że MiMoCode ładował pakiet, ale hook `session.userQuery.pre` nigdy się nie wywoływał — sesje spoza projektu nie tworzyły workspace.
- **CWD sesji MiMoCode.** Hook czyta katalog roboczy sesji z `input.directory` (`PluginInput`), a nie `process.cwd()` — w procesie worker MiMoCode jest to katalog instalacji MiMoCode.
- **Niezależne od układu `skillRoot()`** w `smalltask-core.js`: rozwiązuje konfigurację zarówno w płaskim pakiecie pluginu MiMoCode (`<pkg>/smalltask-core.js`), jak i w układzie repo (`<root>/plugin/`) za pomocą plików markerów.
- **Jawna rejestracja MiMoCode:** `mimo plugin "<path>/plugin/smalltask-workspace"` (zapisuje w `.mimocode/mimocode.json`). MiMoCode 0.1.18 nie wykrywa automatycznie `.mimocode/skills/*/plugin/`. Dokumentacja zaktualizowana.

### Dodano
- Międzyplatformowy fallback shell `scripts/new-smalltask.sh` (bash + narzędzia POSIX) — lustrzane odbicie fallbacku PS1 dla macOS/Linux.

[0.2.1]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.1

## [0.2.0] - 2026-12-30

### Zmieniono
- **Uniwersalny, agnostyczny względem agenta projekt.** Logika izolacji
  zadań znajduje się teraz w pojedynczym wspólnym rdzeniu
  `plugin/smalltask-core.js` (wczytywanie konfiguracji, wykrywanie na
  zewnątrz projektu, slug, tworzenie workspace). Adaptery per-agent są
  cienkie i odizolowane:
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    (`session.userQuery.pre`), wyeksportowany ponownie przez
    `plugin/smalltask-workspace.js`.
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    (`ctx.session.hook("prompt")` + `ctx.location.directory`).
  - `plugin/claude-code.js` — hook `UserPromptSubmit` Claude Code
    (JSON na stdin, wypuszcza wiersz kontekstu workspace jako dodatkowy
    kontekst).
- **Poprawiono prawdziwą regresję:** oryginalny szkic pluginu CommonJS
  (`module.exports = {id, server}` + `process.stdout.write()`) nie
  pasował do żadnej SDK hosta i psuł uruchamianie nowych sesji
  MiMoCode. Wszystkie adaptery zostały przepisane pod prawdziwą
  powierzchnię modułu każdego hosta; sesje MiMoCode znowu startują
  czysto (zweryfikowane przez `mimo run`).
- Dokumentacja (12 języków) zaktualizowana z „tylko MiMoCode" na
  „MiMoCode / OpenCode / Claude Code + dowolny agent przez rezerwę PS1";
  README zawiera instalację per agent i FAQ „jak dodać nowego agenta".

### Dodano
- Instrukcje podłączenia per agent w SKILL.md + README (MiMoCode,
  `plugins[]` OpenCode, hook `UserPromptSubmit` Claude Code, uniwersalna
  rezerwa PS1).

### Uwagi
- Uniwersalna rezerwa PS1 (`scripts/new-smalltask.ps1 <slug>`) jest
  niezmieniona i pozostaje przenośną ścieżką dla dowolnego agenta bez
  podłączonego hooka.
- Naprawa litera dysku ESM w Windows: `smalltask-core.js` normalizuje
  teraz `new URL(import.meta.url).pathname` (`/Y:/…` → `Y:\…`), dzięki
  czemu Node na Windows rozwiązuje prawdziwy rdzeń skilla.

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

## [0.1.0] - 2026-12-30

### Dodano
- Skill `small-task-workspace`: automatycznie tworzy izolowany folder zadania
  pod konfigurowalnym rdzeniem dla sesji poza projektem / ad-hoc MiMoCode.
- `smalltask.config.jsonc` (rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook).
- `assets/templates/` z PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/.
- `scripts/new-smalltask.ps1` (potęgowe rezerwa Windows).
- `plugin/small-task-workspace.js` (hook pluginu MiMoCode,
  automatyczny wyzwalacz `session.userQuery.pre`; zgodny w przód z 0.1.x).
- `evals/evals.json` (3 prompty + asercje), `evals/trigger_eval.json`
  (20 zapytań wyzwalaczy).
- Dokumentacja w 12 językach (README EN w rdzeniu + 11 w `docs/`),
  LICENSE (MIT), CONTRIBUTING, CI GitHub Actions.

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
