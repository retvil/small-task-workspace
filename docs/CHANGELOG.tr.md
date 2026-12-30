# Günlük

Bu projedeki tüm önemli değişiklikler bu dosyada belgelenmiştir.

Biçim [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/) temel alınarak
oluşturulmuş olup bu proje [Anlamsal Sürümlenme](https://semver.org/)
kurallarına uyar.

Değişiklik günlüğü ana dil olarak İngilizce'de tutulur. Çeviriler
`docs/CHANGELOG.<lang>.md` altında bulunur (dil başına bir dosya).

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
