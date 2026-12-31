# 📦 small-task-workspace

Ajan yeteneği, her **proje dışı / geçici** MiMoCode oturumuna yapılandırılabilir bir kök altında (varsayılan `<rootDir>\<slug>\`) yalıtılmış bir görev klasörü verir; böylece planlar, geçici dosyalar, indirmeler, betikler ve sabitleyiciler `AppData`'ya, `C:\Users\*`'a veya yabancı proje köklerine sızamaz.

[![Release](https://img.shields.io/github/v/release/retvil/small-task-workspace?sort=date)](https://github.com/retvil/small-task-workspace/releases)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![Skill](https://img.shields.io/badge/skill-small-task-workspace-blue)](SKILL.md)
[![Clients](https://img.shields.io/badge/clients-MiMoCode%20%7C%20OpenCode%20%7C%20Cline-purple)](SKILL.md)

[🇬🇧 English](../README.md) | [🇷🇺 Русский](README.ru.md) | [🇺🇦 Українська](README.uk.md) | [🇰🇿 Қазақша](README.kk.md) | [🇩🇪 Deutsch](README.de.md) | [🇫🇷 Français](README.fr.md) | [🇪🇸 Español](README.es.md) | [🇯🇵 日本語](README.ja.md) | [🇵🇱 Polski](README.pl.md) | [🇹🇷 Türkçe](README.tr.md) | [🇨🇳 中文](README.zh.md) | [🇹🇼 繁體中文](README.zh-TW.md)

## ✨ Ne yapar

- ⚡ **Görev başına tek öngörülebilir klasör** — her proje dışı oturum, hazır `PLAN.md`, `PROGRESS.md`, `.skills/`, `.tmp/`, `artifacts/` içeren `<rootDir>\<slug>\` alır.
- 🎯 **Tamamen yapılandırılabilir** — tek bir `smalltask.config.jsonc` kök, slug kuralları, şablonlar, dizin ve tetikleyicileri yönetir. Başka bir makineye taşıma = bu dosyayı düzenleme, kod değişikliği yok.
- 🌐 **Tüm ajanslar için evrensel** — tek bir paylaşılan, ajandan bağımsız
  çekirdek `plugin/smalltask-core.js` ve ince ajan başına uyarlayıcılar:
  `mimo.js` (MiMoCode), `opencode.js` (OpenCode 2.x),
  `claude-code.js` (Claude Code `UserPromptSubmit` kancası). Yeni ajan =
  aynı çekirdeğe karşı tek ince uyarlayıcı — mantık kopyalanmaz.
- 🔍 **Otomatik tetikleme** — her ajanın yerel olayı, cwd proje dışında
  olduğunda çalışma alanını otomatik oluşturur (oturum başına
  dedup'lu).
- 🧪 **Herhangi bir ajan için PS1 geri düşümü** — `scripts/new-smalltask.ps1 <slug>`
  kanca bağlı değilse aynı işi kararlı biçimde yapar.
- 🛑 **Proje içi = etki yok** — cwd gerçek bir projenin içindeyse (`<offProjectRoots>\<Project>\`), yetenek hiçbir şey oluşturmayı reddeder ve orada çalışmanızı söyler.
- 📋 **Dizinlenmiş** — her görev `<rootDir>\<indexFile>`'e (varsayılan `<rootDir>\README.md`) `slug | created | status | cwd` satırı ekler.

## 📖 Kullanım

```
"model kullanılabilirliğini kontrol eden hızlı bir betik, Downloads'tayım" → oto: Other\check-model-availability\
"küçük görev: CSV'yi JSON'a çevir, proje dışı"                             → oto: Other\csv-to-json\
/skill small-task-workspace                                                → kanca kapalıysa elle çağrı
powershell scripts\new-smalltask.ps1 <slug>                                → PS1 geri düşümü, kararlı
```

Ajant: yapılandırmayı okur, görev metninden kebab-case bir slug türetir, klasörü + şablonları oluşturur, dizinler, yolu yazdırır ve (`memoryRule=auto` ile) oturum notlarına kaydeder.

## 🔧 Yapılandırma

`smalltask.config.jsonc`'i (bu dosyanın yanında) düzenleyin:

| Alan | Varsayılan | Yönetir |
|---|---|---|
| `rootDir` | `<rootDir>` | Görev klasörlerinin ana klasörü |
| `slugStyle` | `kebab-case` | `kebab-case` \| `snake` |
| `slugMaxWords` / `slugMaxLen` | `5` / `30` | Slug uzunluk sınırları |
| `collisionSuffix` | `YYYYMMDD` | Slug çakışmasında eklenir |
| `templateDir` | `assets/templates` | Her göreve kopyalanan dosyalar |
| `indexFile` | `README.md` | `rootDir` içindeki dizin tablosu |
| `offProjectRoots` | `["<offProjectRoots>"]` | Bu köklerin tamamının dışında cwd = proje dışı |
| `memoryRule` | `auto` | `auto`\|`manual`\|`off` — yolu notes.md'ye yaz |
| `autoHook` | `true` | Eklenti otomatik tetikleyicisini etkinleştir |

## 🚀 Kurulum

**MiMoCode (yerel, önerilir):**

```
npx skills add retvil/small-task-workspace --skill small-task-workspace
```

ya da repoyu projenizin `.mimocode/skills/` içine kopyalayın/symlink yapın.

Ardından **eklentiyi bir kez kaydedin** — MiMoCode 0.1.18 `.mimocode/skills/*/plugin/` yolunu OTOMATIK algılamaz:

```
mimo plugin "<skill-ye-yol>/plugin/smalltask-workspace"     # proje kapsami
mimo plugin -g "<skill-ye-yol>/plugin/smalltask-workspace"  # genel
```

Bu, kalemi `.mimocode/mimocode.json` içine yazar. Bu adım olmadan MiMoCode adaptörü yüklemez ve auto-tetik asla çalışmaz. Skill klasörünü yeniden kurduğunuzda / kopyaladığınızda komutu tekrarlayın — kayıt `.mimocode/mimocode.json` içindedir, klasörde değil.
Yetenek `/small-task-workspace` verir; MiMoCode uyarlayıcısı
(`plugin/smalltask-workspace.js` → `mimo.js`) onu otomatik tetikler.

**OpenCode:** yapılandırmayı eklenti dizinine yönlendirin:

```jsonc
// ~/.config/opencode/opencode.jsonc
{ "plugins": [ { "package": "<path-to-this-skill>/plugin" } ] }
```

**Claude Code:** `UserPromptSubmit` kancasını kaydedin:

```jsonc
// ~/.claude/settings.json (veya .claude-plugin/plugin.json)
{ "hooks": { "UserPromptSubmit": [ { "hooks": [
  { "type": "command", "command": "node <path-to-this-skill>/plugin/claude-code.js", "timeout": 30 }
] } ] } }
```

**Herhangi bir ajan / kanca yoksa:** `powershell scripts\new-smalltask.ps1 <slug>`.

## ❓ SSS

**Neden yalnızca proje dışı?** Proje çalışması kendi deposunda (geçmiş, `.git`, araçlar) olmalıdır. Yetenek, proje dışı oturumların dosyaları profil ve yabancı projelere saçmasını engeller.

**Kanca tetiklenmedi.** Ajanınız için doğru uyarlayıcının bağlı olduğundan
emin olun (bkz. **Kurulum**). Değilse `/small-task-workspace`'i elle
çağırın veya `scripts\new-smalltask.ps1 <slug>` çalıştırın.

**Yeni bir ajan (Cursor, Cline, …) için destek nasıl eklenir?** `plugin/`
içinde o ajanın yerel kancası/olayını `smalltask-core.js`
(`run(text, cwd, cfg)`) üzerine haritalayan tek ince bir uyarlayıcı
yazın. Çekirdek veya yapılandırma değişikliği gerekmez.

**Kararlı mı?** Evet. Mevcut bir slug için tekrar çalıştırmak yalnızca dizin satırını tazeler; çakışmada tarih eklenir, üzerine yazılmaz.

## 🤝 Katkı

- Hatalar / özellikler — [GitHub Issues](https://github.com/retvil/small-task-workspace/issues).
- Çeviriler — `docs/README.<lang>.md` ve `docs/CHANGELOG.<lang>.md`.
- Geliştirme/test/değerlendirme akışı — `CONTRIBUTING.md`'ye bakın.

## 💖 Yazar ve destek

**Alex "Nod33Eset" Myasoedov** · [GitHub](https://github.com/retvil) · [sdinc.dev](https://sdinc.dev)

**Kripto:**

- ₿ BTC: `bc1qunld3rsp37qf5gg69aune50y0qqkd0eugg7j97`
- 💎 TON: `UQDmvr4SKOxSION3Yky6aOgzAnCDXySPuAbG4EKJa5JUT7tC`
- 💵 USDT (TRC20): `TBPJSSLu1mUcX54g9UyxUohYGf2fuRvbwd`
- 💵 USDT (ERC20): `0x25CAED3776Ef5b18E03392bC5b254Bbd78E8180C`
- 💵 USDT (SOL): `3qgN5z291CEcj2FUi2Zza5DioxKgNw72kC7P52pCcTrG`

## 📄 Lisans

MIT — [LICENSE](LICENSE)'e bakın.
