# Как получить IPA: 11 шагов в браузере

Ничего не нужно устанавливать локально, распаковывать архив или запускать PowerShell.
Всё выполняется на виртуальном macOS-раннере GitHub Actions.

## 1. Скачайте архив

`DOTA_PRO_LAB_FINAL_GITHUB_READY.zip` — это весь проект: JS/TS-код, нативный iOS-проект,
ресурсы, `package-lock.json`, workflow.

## 2. Создайте репозиторий

GitHub → **New repository** → имя (например `dota-pro-lab`) → **Public** или **Private** →
Create repository. Не добавляйте README и .gitignore, чтобы не было лишних коммитов.

## 3. Загрузите ZIP в корень

На странице репозитория: **Add file → Upload files** → перетащите ZIP в корень →
**Commit changes**. Распаковывать не нужно: workflow делает это сам.

## 4–7. Добавьте workflow

1. **Add file → Create new file**.
2. В поле имени введите ровно: `.github/workflows/Build IPA.yml`
   (начните с `.github/` — GitHub сам создаст папки).
3. Вставьте целиком содержимое файла `Build IPA.yml` из архива.
4. **Commit changes**.

Коммит запускает workflow автоматически (триггеры: любой push и ручной запуск).

## 8. Откройте Actions

Вкладка **Actions** → слева **Build IPA** → откройте запуск «Build unsigned iOS IPA».

Первая сборка идёт 25–45 минут: Node-зависимости, `pod install` (скачивание Hermes и pod-спеков),
Release Archive, упаковка IPA, публикация Release.

## 9. Дождитесь успеха

Зелёная галочка = IPA собран. Если шаг красный — скачайте артефакт
`xcodebuild-log-<номер>`: там полный лог Xcode, а в тексте ошибки указано, какой шаг упал.

## 10. Скачайте IPA

Раздел **Releases** (справа на главной репозитория) → релиз
`DOTA PRO LAB 1.0.0 (build N)` → файл `DOTA_PRO_LAB.ipa`.
Резервная копия всегда лежит в **Actions → запуск → Artifacts**.

## 11. Установите через Sideloadly

См. [`SIDELOADLY.md`](SIDELOADLY.md).

## Частые вопросы

- **Нужны ли секреты, Apple Developer Team ID, сертификаты?** Нет. Подпись не выполняется,
  IPA собирается неподписанным, подписывает его Sideloadly вашим Apple ID.
- **Нужен ли Expo Token / EAS?** Нет, проект не использует Expo.
- **Можно ли загрузить файлы вручную вместо ZIP?** Нужен именно ZIP в корне: workflow ищет
  архив, распаковывает его во временную папку раннера и не меняет сам архив в репозитории.
- **Сколько архивов можно держать в корне?** Один проект. Если архивов несколько, workflow
  выберет содержащий `package.json`; при неоднозначности остановится с понятным сообщением.
- **Где изменить Bundle Identifier?** `ios/DotaProLab.xcodeproj/project.pbxproj` и
  `ios/DotaProLab/Info.plist` (Display Name). После изменения ZIP нужно загрузить заново.
