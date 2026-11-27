# Project status — DOTA PRO LAB 1.0.0

## Что готово

- Bare React Native 0.88.1 + React 19.3.0 + TypeScript 5.9.2, навигация React Navigation 7.
- Все разделы: Home, Profile, Hero Pool, Training (Situation Trainer, Item Builder, Draft Trainer, Pro Player Mode, Training Dashboard), AI Coach (локальный), Analytics, OpenDota, Schedule.
- Схема выровнена с обязательными сущностями: `MMRHistory`, `TrainingErrors`, `AICoach` (миграция v5 копирует строки и только затем убирает старые таблицы).
- SQLite через OP-SQLite 19.0.6, миграции v1–v5, 18 таблиц.
- Нативный iOS-проект в репозитории: `ios/DotaProLab.xcodeproj`, схема `DotaProLab`, `Podfile`,
  `AppDelegate.swift`, `SceneDelegate.swift`, `Info.plist`, `PrivacyInfo.xcprivacy`.
- Bundle Identifier `com.dotaprolab.mobile`, Display Name `DOTA PRO LAB`, iPhone-only, портрет,
  IPHONEOS_DEPLOYMENT_TARGET 15.1, `ITSAppUsesNonExemptEncryption = false`.
- Набор иконок 20–1024 pt из брендового арта, кастомный LaunchScreen с логотипом на почти чёрном фоне.
- Единый workflow `.github/workflows/Build IPA.yml` (копия — `Build IPA.yml` в корне).

## Проверено локально (Linux)

| Проверка | Команда | Результат |
|---|---|---|
| Установка зависимостей | `npm ci` | ok |
| TypeScript | `npx tsc --noEmit` | 0 ошибок |
| SQLite-миграции | `python3 scripts/validate-sql-migrations.py` | `PASS: migrations v1–v5 applied; 18 expected tables present` |
| Metro Release-бандл iOS | `npx react-native bundle --platform ios --dev false --minify true` | ok, 3.4 МБ, 15 ассетов |
| YAML workflow | `yaml.safe_load` | валиден |
| Скрипты workflow | `shellcheck -s bash` | 0 замечаний |
| Поиск и распаковка ZIP | симуляция шага 2 на итоговом архиве | ok |
| Схема/сборка/упаковка/проверка IPA | симуляция шагов 9–12 (stub Xcode) | ok, IPA с `Payload/*.app/{Info.plist,main.jsbundle,Assets.car}` |
| XML/plist/asset catalog | парсер plistlib и ElementTree | валидно, все файлы иконок на месте |

## Не проверено (нужен macOS)

- `pod install` и `xcodebuild archive` в этой среде выполнить нельзя: Linux, без Xcode.
- Первая настоящая компиляция произойдёт на macOS-раннере GitHub Actions при запуске workflow.
  Об успехе будет свидетельствовать созданный Release с настоящим `DOTA_PRO_LAB.ipa`.
- Установка через Sideloadly не может быть выполнена здесь — требуется iPhone и Apple ID.

## Известные ограничения

- IPA неподписанный: подпись выполняет Sideloadly вашим Apple ID.
- Бесплатный Apple ID: приложение работает 7 дней на одну подпись.
- OpenDota зависит от публичного API; при лимитах показываются состояния ошибки, не выдуманные данные.
