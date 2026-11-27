# DOTA PRO LAB — Personal Esports Training Academy

Нативное iOS-приложение на **bare React Native 0.88.1** (без Expo, EAS Build и Expo Token).
Приложение — персональная академия подготовки игрока Dota 2: тренировки решений, закупки,
драфты, аналитика матчей, OpenDota-интеграция, локальный AI Coach и SQLite-хранилище.

- Bundle Identifier: `com.dotaprolab.mobile`
- Display Name: `DOTA PRO LAB`
- Минимальная iOS: 15.1, iPhone, портретная ориентация

## Что внутри

| Раздел | Содержимое |
|---|---|
| Home | Приветствие, аватар, никнейм, MMR и прогресс к цели, winrate, матчи, серия, расписание, задания |
| Profile | Никнейм, MMR, целевой MMR, позиции (3/4/5), пул героев, настройки тренировок |
| Hero Pool | Chaos Knight, Skywrath Mage, добавление героев, WR/KDA/GPM/XPM, уровень владения, сильные и слабые стороны |
| Training | Situation Trainer, Item Builder, Draft Trainer, Pro Player Mode, Training Dashboard |
| AI Coach | Локальный строгий тренер: проверка решений, разбор ошибок, повтор слабых мест; работает без API-ключей |
| Analytics | История матчей, KDA/GPM/XPM, winrate по героям и позициям, MMR Tracker, динамика неделя/месяц/всё время |
| OpenDota | Поиск игрока по Steam ID, матчи, аналитика, кэш, обработка ошибок и лимитов |
| Schedule | Расписание тренировок и отдыха, история, выполненные задания, рекомендации, учёт усталости |

Все пользовательские данные хранятся локально в SQLite (OP-SQLite 19.0.6) через
адаптер, сохраняющий исходный API приложения.

## Стек

React Native 0.88.1 · React 19.3.0 · TypeScript 5.9.2 · React Navigation 7 ·
OP-SQLite 19.0.6 · Gesture Handler · Safe Area Context · Screens · SVG · Lucide.

## Структура

```text
app/                 Экраны: tabs, training, analytics, onboarding
src/
  components/        Общие UI-компоненты и токены типографики
  constants/         Тема (почти чёрный фон, фиолетовый и красный акценты)
  db/                Адаптер OP-SQLite, провайдер, репозитории, миграции v1–v5
  features/          OpenDota, тренировки, коучинг, игровые данные
  navigation/        React Navigation и хуки совместимости маршрутов
  types/             Общие типы
ios/                 Нативный iOS-проект (Xcode project, Podfile, схема DotaProLab)
assets/              Иконка и splash-арт
scripts/             Проверка SQL-миграций
docs/                Инструкции по GitHub, сборке, Sideloadly, модели данных
.github/workflows/   Единый workflow сборки IPA
Build IPA.yml        Копия workflow для вставки в GitHub
```

## Локальная разработка

```bash
npm ci
npx tsc --noEmit
python3 scripts/validate-sql-migrations.py
npx react-native start          # Metro
cd ios && pod install && open DotaProLab.xcworkspace   # только macOS
```

## Сборка IPA через GitHub Actions

Полный IPA собирается на macOS-раннере GitHub. Пошаговая инструкция для браузера:
[`docs/GITHUB_UPLOAD_STEPS.md`](docs/GITHUB_UPLOAD_STEPS.md).
Как устроена сборка и что именно проверяется: [`docs/IOS_BUILD.md`](docs/IOS_BUILD.md).
Установка на iPhone: [`docs/SIDELOADLY.md`](docs/SIDELOADLY.md).

Коротко: загрузите в корень нового репозитория архив `DOTA_PRO_LAB_FINAL_GITHUB_READY.zip`
(распаковывать не нужно), создайте файл `.github/workflows/Build IPA.yml` и вставьте в него
содержимое `Build IPA.yml`. Workflow сам распакует архив, поставит зависимости, проверит
TypeScript и миграции, соберёт нативный app, упакует неподписанный IPA и приложит его к Release.

## Ограничения, о которых нужно знать

- Сборка возможна только на macOS: Xcode и CocoaPods недоступны на Linux/Windows.
- IPA собирается **неподписанным**. Установить его можно только после подписи вашим Apple ID
  через Sideloadly; бесплатный Apple ID даёт 7 дней работы, платный Developer Program — 1 год.
- OpenDota работает по публичному HTTPS API без ключа; при лимитах и отсутствии данных
  приложение показывает состояние ошибки, а не выдуманные матчи.
- AI Coach работает локально (эвристики и правила). Удалённый провайдер подключается только
  через собственный HTTPS-прокси в `src/features/training/coachProvider.ts`; ключи в бандл не кладутся.
