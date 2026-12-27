<div align="center">

<a href="https://i.ibb.co/w9nQRCG/1111.png"><img src=".github/yemax.svg" width="128" height="128" alt="Логотип YeMax"></a>

# YeMax Web

**Неофициальное расширение для MAX Web в браузерах на Chromium**

[![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](manifest.json)
[![JavaScript](https://img.shields.io/badge/JavaScript-20232A?style=for-the-badge&logo=javascript)](content/)
[![Web Crypto](https://img.shields.io/badge/Web_Crypto-AES--256--GCM-167D68?style=for-the-badge)](#шифрование)

[![Версия](https://img.shields.io/github/v/release/Team-YeMax/web?style=flat-square)](https://github.com/Team-YeMax/web/releases/latest)
[![Загрузки](https://img.shields.io/github/downloads/Team-YeMax/web/total?style=flat-square)](https://github.com/Team-YeMax/web/releases)
[![Звёзды](https://img.shields.io/github/stars/Team-YeMax/web?style=flat-square)](https://github.com/Team-YeMax/web/stargazers)
[![Сборка](https://img.shields.io/github/actions/workflow/status/Team-YeMax/web/release.yml?style=flat-square)](https://github.com/Team-YeMax/web/actions/workflows/release.yml)
[![Лицензия](https://img.shields.io/github/license/Team-YeMax/web?style=flat-square)](https://github.com/Team-YeMax/web/blob/main/LICENSE)

**[Скачать ZIP](https://github.com/Team-YeMax/web/releases/latest/download/yemax-browser.zip)** · [Установка](#установка) · [Возможности](#возможности) · [YeMax Desktop](https://github.com/Team-YeMax/desktop)

[Telegram](https://t.me/YeMaxMod) · [Поддержка](https://t.me/YeMaxSupportBot) · [Помочь проекту](https://pay.cloudtips.ru/p/26052c7e)

</div>

---


## Возможности

Откройте «Йеменю» в [MAX Web](https://web.max.ru/), чтобы выбрать, что изменить в мессенджере.

| Раздел | Что можно настроить |
| --- | --- |
| Оформление | Выбрать акцентный цвет и шрифт, изменить скругление аватарок и порядок вкладок. |
| Приватность | По отдельности включить блокировку рекламы и аналитики. |
| История | Включить локальное сохранение удалённых сообщений и открыть архив. |
| Переписка | Включить шифрование текста в выбранном чате с помощью замка у поля ввода. |

## Значки и плагины

В **Йеменю → Внешний вид → Наборы значков** по умолчанию выбран Solar. Чтобы вернуть исходные значки, выберите MAX. Для своего набора нажмите **Добавить набор**, откройте файл `.yeicons` и нажмите на его название. Для недостающих значков можно выбрать Solar или MAX. Набор поддерживает 471 имя из Android. Элементы веб-интерфейса, которые не удалось сопоставить по имени или подписи, сохраняют исходный вид.

В **Йеменю → Плагины** добавьте файл `.yeaddon` API 1. Проверьте команды и разрешения, подтвердите установку и включите плагин. Команды можно проверить в карточке плагина или ввести в чате через `/`. Введите команду с аргументами и нажмите Enter или кнопку отправки. Нажатие на подсказку тоже запускает команду и сразу отправляет результат в чат. При ошибке команда остаётся в поле ввода.

Устанавливайте плагины из доверенных источников. Плагин с разрешением internet может передать аргументы и собственные данные внешнему сервису. Сетевые запросы ограничены публичными адресами HTTPS и возможностями браузера. При удалении плагина его настройки и данные удаляются из профиля браузера.

## Установка

1. Скачайте [**yemax-browser.zip**](https://github.com/Team-YeMax/web/releases/latest/download/yemax-browser.zip) и распакуйте в постоянную папку.
2. Откройте `chrome://extensions` в Chrome или `edge://extensions` в Edge.
3. Включите **Режим разработчика** и нажмите **Загрузить распакованное расширение**.
4. Выберите папку, в которой лежит `manifest.json`. Обновите вкладку [MAX Web](https://web.max.ru/).

Для других браузеров на Chromium см. [подробную инструкцию](INSTALL.md).

### Обновление

В «Йеменю» нажмите **Проверить обновления** → **Обновить**. Браузер скачает ZIP. Распакуйте его поверх прежних файлов, перезагрузите расширение на странице управления расширениями и обновите вкладку MAX.

## Шифрование

С версии 1.11.7 YeMax Web отправляет сообщения в формате YM1, совместимом с YeMax Android и Desktop. У обоих собеседников должен быть одинаковый секретный ключ. Включите замок в чате перед отправкой.

> [!WARNING]
> Ключ `@YeMaxMod` общедоступен. Замените его своим и передайте собеседнику по защищённому каналу.

<details>
<summary>Ключи, длина сообщения и совместимость</summary>

- Введите до 32 ключей, по одному на строку. Каждый ключ содержит от 1 до 256 печатных ASCII-символов без пробелов.
- Первый ключ используется для отправки. При чтении расширение пробует все ключи из списка.
- В одном сообщении помещается до 2953 байт UTF-8. Кириллица и эмодзи занимают больше одного байта на символ.
- Web и Desktop продолжают читать старые сообщения Web с четырьмя частями YM1. Сохраните прежний ключ для доступа к этой переписке.

</details>

## Разработка

Для локального запуска клонируйте репозиторий и загрузите его корневую папку как распакованное расширение. Компиляция не требуется.

| Файл | Назначение |
| --- | --- |
| [manifest.json](manifest.json) | Версия, разрешения и порядок загрузки скриптов |
| [background.js](background.js) | Фоновые задачи и проверка обновлений |
| [content/](content/) | Интерфейс «Йеменю», оформление и шифрование |
| [archive.js](archive.js) | Локальный архив сообщений |
| [rules/](rules/) | Правила фильтрации запросов |

### Как выходит релиз

Увеличьте `version` в [manifest.json](manifest.json) и отправьте коммит в `main`. Обычный пуш в ветку не запускает сборку. Для выпуска создайте на нужном коммите новый тег вида `vX.Y.Z` и отправьте его на GitHub. Номер после `v` должен совпадать с версией проекта.

Пример для версии `1.11.9`

```bash
git tag v1.11.9
git push origin v1.11.9
```

[GitHub Actions](.github/workflows/release.yml) проверит JavaScript и опубликует `yemax-browser.zip` в Releases. Перенос или удаление тега не запускает сборочные задания.

## Лицензия

[AGPL-3.0](LICENSE) © TeamYe
