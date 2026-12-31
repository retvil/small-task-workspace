# 📦 small-task-workspace

Un skill de agente que otorga a cada sesión **fuera de proyecto / ad-hoc** de MiMoCode su propia carpeta de tarea aislada bajo una raíz configurable (por defecto `<rootDir>\<slug>\`), para que los planes, archivos temporales, descargas, scripts y fixtures no se filtren a `AppData`, `C:\Users\*` o las raíces de proyectos ajenos.

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ Qué hace

- ⚡ **Una carpeta predecible por tarea** — cada sesión fuera de proyecto recibe `<rootDir>\<slug>\` con `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, `artifacts/` listos.
- 🎯 **Totalmente configurable** — un solo `smalltask.config.jsonc` controla raíz, reglas de slug, plantillas, índice y disparadores. Mover a otra máquina = editar ese archivo, sin cambiar código.
- 🔍 **Disparador automático** — adaptadores universales para MiMoCode,
  OpenCode y Claude Code (`plugin/mimo.js`, `plugin/opencode.js`,
  `plugin/claude-code.js`) sobre el núcleo compartido
  `plugin/smalltask-core.js`; un agente nuevo = un adaptador fino sobre
  el mismo núcleo.
- 🧪 **Replanteo PS1 universal** — `scripts/new-smalltask.ps1 <slug>`
  hace lo mismo de forma idempotente para cualquier agente sin hook
  conectado.
- 🛑 **Dentro de proyecto = sin efecto** — si el cwd está dentro de un proyecto real (`<offProjectRoots>\<Project>\`), el skill se niega a crear nada y dice trabajar en ese proyecto.
- 📋 **Indexado** — cada tarea añade una fila a `<rootDir>\<indexFile>` (por defecto `<rootDir>\README.md`): `slug | created | status | cwd`.

## 📖 Cómo usarlo

```
"un script rápido para comprobar la disponibilidad de modelos, estoy en Downloads" → auto: Other\check-model-availability\
"tarea pequeña: convierte CSV a JSON, fuera de proyecto"                          → auto: Other\csv-to-json\
/skill small-task-workspace                                                       → invocación manual si el hook está apagado
powershell scripts\new-smalltask.ps1 <slug>                                       → replanteo PS1, idempotente
```

El agente lee la configuración, extrae un slug kebab-case del texto de la tarea, crea la carpeta + plantillas, la indexa, muestra la ruta y (si `memoryRule=auto`) la registra en las notas de sesión.

## 🔧 Configuración

Edita `smalltask.config.jsonc` (junto a este archivo):

| Campo | Por defecto | Controla |
|---|---|---|
| `rootDir` | `<rootDir>` | Carpeta padre de los directorios de tarea |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | Límites de longitud del slug |
| `collisionSuffix` | `YYYYMMDD` | Se añade en colisión de slug |
| `templateDir` | `assets/templates` | Archivos copiados a cada tarea |
| `indexFile` | `README.md` | Tabla índice dentro de `rootDir` |
| `offProjectRoots` | `["<offProjectRoots>"]` | cwd fuera de todas estas raíces = fuera de proyecto |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — registrar la ruta en notes.md |
| `autoHook` | `true` | Activar el disparador automático del plugin |

## 🚀 Instalación

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

o copia/crea un symlink del repo en `.mimocode/skills/` de tu proyecto.

Luego **registra el plugin una vez** — MiMoCode 0.1.18 NO autodetecta `.mimocode/skills/*/plugin/`:

```
mimo plugin "<ruta-al-skill>/plugin/smalltask-workspace"     # ambito de proyecto
mimo plugin -g "<ruta-al-skill>/plugin/smalltask-workspace"  # global
```

Eso escribe la entrada en `.mimocode/mimocode.json`. Sin ese paso, MiMoCode no carga el adaptador y el auto-disparador nunca se ejecuta. Si reinstalas / vuelves a copiar la carpeta del skill, repite el comando — la inscripción vive en `.mimocode/mimocode.json`, no en la carpeta.

## ❓ FAQ

**¿Por qué solo fuera de proyecto?** El trabajo de proyecto vive en su repo (historial, `.git`, herramientas). El skill evita que las sesiones fuera de proyecto dispersen archivos en el perfil y en proyectos ajenos.

**El hook no se disparó.** Hay adaptadores universales para
MiMoCode/OpenCode/Claude Code y un replanteo PS1 universal para los
demás. Llama `/small-task-workspace` manualmente o ejecuta
`scripts\new-smalltask.ps1 <slug>`.

**¿Es idempotente?** Sí. Volver a ejecutar para un slug existente solo refresca la fila del índice; en colisión se añade el sufijo de fecha, sin sobrescribir.

## 🤝 Contribución

- Errores / funciones — [GitHub Issues](https://github.com/retvil/small-task-workspace/issues).
- Traducciones — en `docs/README.<lang>.md` y `docs/CHANGELOG.<lang>.md`.
- Dev/test/eval workflow — ver `CONTRIBUTING.md`.

## 💖 Autor y soporte

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**Crypto:**

- ₿ BTC: `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON: `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20): `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20): `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL): `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 Licencia

MIT — ver [LICENSE](LICENSE).
