# Сборка iOS и устройство workflow

## Что происходит в GitHub Actions

Workflow `.github/workflows/Build IPA.yml` — единственный. Он запускается на `macos-26`
(Xcode 26, Node 22) при любом push и вручную (`workflow_dispatch`).

1. **Поиск архива.** Берёт `*.zip` из корня репозитория, проверяет `unzip -t`, ищет внутри
   `package.json` (глубина до 6 уровней) и выбирает архив проекта. Список архивов и SHA-256
   печатаются в лог; сам ZIP в репозитории не изменяется.
2. **Распаковка и корень проекта.** Распаковка в `$RUNNER_TEMP/dpl`, снятие единственной
   обёрточной папки, поиск `package.json` по уровням вложенности (глубина 1–4). Проверяется
   наличие `package-lock.json`, `index.js`, `App.tsx`, `tsconfig.json`, `ios/Podfile`, `*.xcodeproj`.
3. **Зависимости.** `npm ci` строго по lock-файлу (несовпадение = падение, а не «зелёная галочка»).
4. **TypeScript.** `npx tsc --noEmit` без отключения проверок.
5. **SQLite.** `scripts/validate-sql-migrations.py` применяет миграции v1–v5 к временной базе
   и проверяет набор таблиц и ключ матчей, привязанный к аккаунту.
6. **Metro.** Release-бандл для iOS собирается до Xcode: ошибки импортов всплывают раньше и с понятным текстом.
7. **CocoaPods.** `pod install` в `ios/` (при сбое — повтор с `--repo-update`), проверка `Podfile.lock`.
8. **Workspace и схема.** `xcodebuild -list -json`, схема `DotaProLab` (fallback — первая не-`Pods`).
   В `ios/.xcode.env.local` записывается `NODE_BINARY`, чтобы build-фазы Xcode нашли Node.
9. **Archive.** Release Archive для `generic/platform=iOS` с
   `CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" DEVELOPMENT_TEAM=""`.
   Лог Xcode пишется в `$RUNNER_TEMP/xcodebuild.log` и прикладывается артефактом при падении.
10. **IPA.** `Payload/DotaProLab.app` → zip → `DOTA_PRO_LAB.ipa` в корне рабочей копии.
11. **Проверка IPA.** Внутри обязаны быть `Payload/*.app/Info.plist`, `main.jsbundle`, `Assets.car`;
    `CFBundleIdentifier = com.dotaprolab.mobile`, `CFBundleDisplayName = DOTA PRO LAB`.
12. **Публикация.** Артефакт `DOTA_PRO_LAB-ipa-<N>` (30 дней) и GitHub Release с IPA
    (тег `v1.0.0-build.<N>`), создаваемый встроенным `GITHUB_TOKEN` (`permissions: contents: write`).

## Почему IPA неподписанный

Подпись требует сертификата Apple и provisioning profile, то есть платного аккаунта разработчика
и регистрации устройства. Workflow намеренно не просит этих данных: архив собирается без подписи,
а Sideloadly подписывает его вашим Apple ID на вашем компьютере. Такой IPA нельзя установить
«как есть» — только через Sideloadly/AltStore.

## Требования среды

- macOS-раннер с Xcode 26 (RN 0.88 требует Xcode ≥ 26). Образ `macos-26`; если GitHub переименует
  образ, поменяйте одну строку `runs-on:` в workflow.
- Node 22.14 задаётся `actions/setup-node@v4`.
- Сеть раннера: npm registry, CocoaPods CDN, GitHub (Hermes tarball).

## Локальные проверки (Linux/macOS)

```bash
npm ci
npx tsc --noEmit
python3 scripts/validate-sql-migrations.py
npx react-native bundle --entry-file index.js --platform ios --dev false \
  --bundle-output /tmp/main.jsbundle --assets-dest /tmp/assets
python3 -c "import yaml;yaml.safe_load(open('.github/workflows/Build IPA.yml'))"
```

## Если сборка упала

1. Actions → упавший запуск → шаг с красным крестом.
2. Скачайте артефакт `xcodebuild-log-<N>` и откройте `xcodebuild.log` — ищите `error:`.
3. Типовые причины: изменился Bundle Identifier; архив не содержит `ios/`; `pod install` не смог
   скачать спек (перезапуск обычно помогает).

## Изменение версии

`MARKETING_VERSION` и `CURRENT_PROJECT_VERSION` в `ios/DotaProLab.xcodeproj/project.pbxproj`
(в двух конфигурациях). Тег релиза формируется из `github.run_number`.
