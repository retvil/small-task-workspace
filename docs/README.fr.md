# 📦 small-task-workspace

Un skill agentique qui offre à chaque session **hors-projet / ad hoc** de MiMoCode un dossier de tâche isolé sous une racine configurable (par défaut `Y:\SDProject\Other\<slug>\`), afin que plans, fichiers temporaires, téléchargements, scripts et fixtures ne fuitent ni dans `AppData`, ni dans `C:\Users\*`, ni dans les racines de projets étrangers.

[![Release](https://img.shields.io/github/v-release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ Ce qu'il fait

- ⚡ **Un dossier prévisible par tâche** — chaque session hors projet reçoit `<rootDir>\<slug>\` avec `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, `artifacts/` prêts à l'emploi.
- 🎯 **Entièrement configurable** — un seul `smalltask.config.jsonc` pilote racine, règles de slug, modèles, index et déclencheurs. Migrer vers une autre machine = éditer ce fichier, sans changer le code.
- 🔍 **Déclencheur auto** — un hook plugin MiMoCode (`plugin/smalltask-workspace.js`) s'exécute sur `session.userQuery.pre`, détecte le cwd hors projet, crée le workspace et fournit une ligne de contexte à l'agent.
- 🧪 **Repli Windows** — `scripts/new-smalltask.ps1 <slug>` fait pareil, de façon idempotente, quand le hook n'est pas branché (anciens MiMoCode).
- 🛑 **Sur-projet = sans effet** — si le cwd est dans un vrai projet (`Y:\SDProject\<Project>\`), le skill refuse de créer quoi que ce soit et dit de travailler dans ce projet.
- 📋 **Indexé** — chaque tâche ajoute une ligne dans `<rootDir>\<indexFile>` (par défaut `Y:\SDProject\Other\README.md`) : `slug | created | status | cwd`.

## 📖 Utilisation

```
"petit script pour vérifier la disponibilité des modèles, je suis dans Downloads" → auto : Other\check-model-availability\
"petite tâche : convertir CSV en JSON, hors projet"                              → auto : Other\csv-to-json\
/skill small-task-workspace                                                      → appel manuel si le hook est désactivé
powershell scripts\new-smalltask.ps1 <slug>                                      → repli PS1, idempotent
```

L'agent lit la config, déduit un slug kebab-case du texte de la tâche, crée le dossier + modèles, indexe, affiche le chemin, et (si `memoryRule=auto`) le consigne dans les notes de session.

## 🔧 Configuration

Éditez `smalltask.config.jsonc` (à côté de ce fichier) :

| Champ | Défaut | Contrôle |
|---|---|---|
| `rootDir` | `Y:\SDProject\Other` | Dossier parent des dossiers de tâche |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | Limites de longueur du slug |
| `collisionSuffix` | `YYYYMMDD` | Ajouté en cas de collision de slug |
| `templateDir` | `assets/templates` | Fichiers copiés dans chaque tâche |
| `indexFile` | `README.md` | Tableau index dans `rootDir` |
| `offProjectRoots` | `["Y:\SDProject"]` | cwd hors de tous ces racines = hors projet |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — consigner le chemin dans notes.md |
| `autoHook` | `true` | Activer le déclencheur auto du plugin |

## 🚀 Installation

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

ou copiez/symbolez le repo dans `.mimocode/skills/` de votre projet.

## ❓ FAQ

**Pourquoi seulement hors projet ?** Le travail projet vit dans son dépôt (historique, `.git`, outillage). Le skill empêche les sessions hors projet d'éparpiller des fichiers dans le profil et les projets étrangers.

**Le hook n'a pas déclenché.** MiMoCode 0.1.x ne fournit que des hooks plugin (hooks fichier dès 0.38.9+). Appelez `/small-task-workspace` manuellement ou exécutez `scripts\new-smalltask.ps1 <slug>`.

**Idempotent ?** Oui. Relancer pour un slug existant ne fait que rafraîchir la ligne d'index ; en collision, le suffixe de date est ajouté sans écrasement.

## 🤝 Contribution

- Bugs / features — [GitHub Issues](https://github.com/retvil/small-task-workspace/issues).
- Traductions — dans `docs/README.<lang>.md` et `docs/CHANGELOG.<lang>.md`.
- Dev/test/eval workflow — voir `CONTRIBUTING.md`.

## 💖 Auteur & support

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**Crypto :**

- ₿ BTC : `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON : `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20) : `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20) : `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL) : `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 Licence

MIT — voir [LICENSE](LICENSE).
