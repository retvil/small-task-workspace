# 📦 small-task-workspace

Un skill agentique qui offre à chaque session **hors-projet / ad hoc** de MiMoCode un dossier de tâche isolé sous une racine configurable (par défaut `<rootDir>\<slug>\`), afin que plans, fichiers temporaires, téléchargements, scripts et fixtures ne fuitent ni dans `AppData`, ni dans `C:\Users\*`, ni dans les racines de projets étrangers.

[![Release](https://img.shields.io/github/v-release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ Ce qu'il fait

- ⚡ **Un dossier prévisible par tâche** — chaque session hors projet reçoit `<rootDir>\<slug>\` avec `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, `artifacts/` prêts à l'emploi.
- 🎯 **Entièrement configurable** — un seul `smalltask.config.jsonc` pilote racine, règles de slug, modèles, index et déclencheurs. Migrer vers une autre machine = éditer ce fichier, sans changer le code.
- 🔍 **Déclencheur auto** — adaptateurs universels pour MiMoCode,
  OpenCode et Claude Code (`plugin/mimo.js`, `plugin/opencode.js`,
  `plugin/claude-code.js`) sur le noyau partagé
  `plugin/smalltask-core.js` ; un nouvel agent = un adaptateur fin sur
  le même noyau.
- 🧪 **Repli PS1 universel** — `scripts/new-smalltask.ps1 <slug>` fait
  de même, de façon idempotente, pour tout agent sans hook branché.
- 🛑 **Sur-projet = sans effet** — si le cwd est dans un vrai projet (`<offProjectRoots>\<Project>\`), le skill refuse de créer quoi que ce soit et dit de travailler dans ce projet.
- 📋 **Indexé** — chaque tâche ajoute une ligne dans `<rootDir>\<indexFile>` (par défaut `<rootDir>\README.md`) : `slug | created | status | cwd`.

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
| `rootDir` | `<rootDir>` | Dossier parent des dossiers de tâche |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | Limites de longueur du slug |
| `collisionSuffix` | `YYYYMMDD` | Ajouté en cas de collision de slug |
| `templateDir` | `assets/templates` | Fichiers copiés dans chaque tâche |
| `indexFile` | `README.md` | Tableau index dans `rootDir` |
| `offProjectRoots` | `["<offProjectRoots>"]` | cwd hors de tous ces racines = hors projet |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — consigner le chemin dans notes.md |
| `autoHook` | `true` | Activer le déclencheur auto du plugin |

## 🚀 Installation

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

ou copiez/symbolez le repo dans `.mimocode/skills/` de votre projet.

Puis **enregistrez le plugin une fois** — MiMoCode 0.1.18 ne détecte PAS automatiquement `.mimocode/skills/*/plugin/` :

```
mimo plugin "<chemin-vers-le-skill>/plugin/smalltask-workspace"     # scope projet
mimo plugin -g "<chemin-vers-le-skill>/plugin/smalltask-workspace"  # global
```

Cela écrit l’entrée dans `.mimocode/mimocode.json`. Sans cette étape, MiMoCode ne charge pas l’adaptateur et le déclencheur auto ne se déclenche jamais. En cas de réinstallation / recopie du dossier skill, répétez la commande — l’enregistrement vit dans `.mimocode/mimocode.json`, pas dans le dossier.

## ❓ FAQ

**Pourquoi seulement hors projet ?** Le travail projet vit dans son dépôt (historique, `.git`, outillage). Le skill empêche les sessions hors projet d'éparpiller des fichiers dans le profil et les projets étrangers.

**Le hook n'a pas déclenché.** Des adaptateurs universels existent pour
MiMoCode/OpenCode/Claude Code, et un repli PS1 universel pour tous les
autres. Appelez `/small-task-workspace` manuellement ou exécutez
`scripts\new-smalltask.ps1 <slug>`.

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
