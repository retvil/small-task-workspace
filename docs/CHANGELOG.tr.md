# Günlük

Bu projedeki tüm önemli değişiklikler bu dosyada belgelenmiştir.

Biçim [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/) temel alınarak
oluşturulmuş olup bu proje [Anlamsal Sürümlenme](https://semver.org/)
kurallarına uyar.

Değişiklik günlüğü ana dil olarak İngilizce'de tutulur. Çeviriler
`docs/CHANGELOG.<lang>.md` altında bulunur (dil başına bir dosya).


## [0.2.1] - 2026-12-31

### Düzeltildi
- **MiMoCode 0.1.18 PluginModule dışa aktarımı.** `plugin/mimo.js` artık eski `events` biçimi yerine `PluginModule` biçimini (`{ id, server: (input) => Hooks }`) dışa aktarır. Eski biçimde MiMoCode paketi yüklerdi ama `session.userQuery.pre` kancası hiç tetiklenmezdi — proje dışı oturumlar workspace oluşturmuyordu.
- **MiMoCode oturum CWD.** Kancık, oturumun çalışma dizinini `process.cwd()` yerine `input.directory` (`PluginInput`) üzerinden okur — MiMoCode worker sürecinde bu, MiMoCode kurulum dizinidir.
- **Düzen bağımsız `skillRoot()`** `smalltask-core.js` içinde: yapılandırmayı hem düz MiMoCode eklenti pakette (`<pkg>/smalltask-core.js`), hem de repo düzeninde (`<root>/plugin/`) işaretçi dosyalarla çözümler.
- **Açık MiMoCode kaydı:** `mimo plugin "<path>/plugin/smalltask-workspace"` (`.mimocode/mimocode.json` yazar). MiMoCode 0.1.18 `.mimocode/skills/*/plugin/`'i otomatik algılamaz. Belgeleme güncellendi.

### Eklendi
- Çapraz platform shell yedeği `scripts/new-smalltask.sh` (bash + POSIX araçları) — macOS/Linux için PS1 yedeğinin aynısı.

[0.2.1]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.1

## [0.2.0] - 2026-12-30

### Değiştirildi
- **Evrensel, ajandan bağımsız tasarım.** Görev yalıtımı mantığı artık
  tek bir paylaşılan çekirdekte (`plugin/smalltask-core.js`: yapılandırma
  okuma, proje dışı algılama, slug, çalışma alanı oluşturma).
  Ajent başına uyarlayıcılar ince ve izole:
  - `plugin/mimo.js` — MiMoCode `@mimo-ai/plugin@0.1.6`
    (`session.userQuery.pre`), `plugin/smalltask-workspace.js`
    üzerinden yeniden dışa aktarılır.
  - `plugin/opencode.js` — OpenCode 2.x `@opencode/plugin`
    (`ctx.session.hook("prompt")` + `ctx.location.directory`).
  - `plugin/claude-code.js` — Claude Code `UserPromptSubmit` kancası
    (stdin JSON, çalışma alanı bağlam satırını ek bağlam olarak yazar).
- **Gerçek bir gerileme düzeltildi:** orijinal CommonJS eklenti taslağı
  (`module.exports = {id, server}` + `process.stdout.write()`) hiçbir
  host SDK ile eşleşmiyordu ve yeni MiMoCode oturum başlatmalarını
  bozuyordu. Tüm uyarlayıcılar artık hostlarının gerçek modül yüzlerine
  göre yeniden yazıldı; MiMoCode oturumları yine temiz başlıyor
  (`mimo run` ile doğrulandı).
- Dokümantasyon (12 dil) "yalnızca MiMoCode"tan "MiMoCode / OpenCode /
  Claude Code + PS1 geri düşümüyle herhangi bir ajan"a güncellendi;
  README'ye ajan başına kurulum talimatları ve "yeni ajan nasıl
  eklenir" SSS'si eklendi.

### Eklendi
- SKILL.md + README içinde ajan başına bağlantı talimatları (MiMoCode,
  OpenCode `plugins[]`, Claude Code `UserPromptSubmit` kancası,
  evrensel PS1 geri düşümü).

### Notlar
- Evrensel PS1 geri düşümü (`scripts/new-smalltask.ps1 <slug>`)
  değişmedi; bağlı kancası olmayan herhangi bir ajan için
  taşınabilir yol olarak kalmaya devam ediyor.
- Windows ESM sürücü harfi düzeltmesi: `smalltask-core.js` artık
  `new URL(import.meta.url).pathname`'i normalleştiriyor
  (`/Y:/…` → `Y:\…`), böylece Windows'ta Node gerçek skill
  kökünü çözüyor.

[0.2.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.2.0

## [0.1.0] - 2026-12-30

### Eklendi
- `small-task-workspace` yeteneği: proje dışı / geçici MiMoCode oturumları için
  yapılandırılabilir bir kök altında yalıtılmış bir görev klasörü otomatik oluşturur.
- `smalltask.config.jsonc` (rootDir, slugStyle, templateDir, indexFile,
  offProjectRoots, memoryRule, autoHook).
- `assets/templates/` (PLAN.md, PROGRESS.md, .skills/, .tmp/, artifacts/ ile).
- `scripts/new-smalltask.ps1` (Windows'ta kararlı geri düşüm).
- `plugin/small-task-workspace.js` (MiMoCode eklenti kancası,
  `session.userQuery.pre` otomatik tetikleyici; 0.1.x ile ileriye uyumlu).
- `evals/evals.json` (3 istem + asyonsiyonlar), `evals/trigger_eval.json`
  (20 tetikleyici sorgusu).
- 12 dilli dokümantasyon (kök EN README + `docs/` içinde 11), LICENSE (MIT),
  CONTRIBUTING, GitHub Actions CI.

[0.1.0]: https://github.com/retvil/small-task-workspace/releases/tag/v0.1.0
