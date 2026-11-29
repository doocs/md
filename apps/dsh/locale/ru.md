# doocs/md

Плагин DeepSeek Harness для [doocs/md](https://github.com/doocs/md). Пункт **doocs/md** на боковой панели открывает Markdown-редактор WeChat. Инструменты агента: `md_wechat_render` и `md_wechat_options`.

## Установка

Работает в настольном приложении и в браузерном интерфейсе (`dsh web`). Профили разделены: ставьте плагин в тот, который открываете.

`dsh` может отсутствовать в `PATH`. Настольное приложение поставляет его в `resources/runtime/cli/bin/dsh` (Windows: `dsh.cmd`). Та же CLI с аргументом `web` запускает браузерный интерфейс.

```bash
dsh plugin --profile web add @doocs/dsh-md
dsh plugin --profile desktop add @doocs/dsh-md
```

Обновите страницу (Ctrl+R). После первой установки или обновления один раз перезапустите тот DeepSeek Harness, которым пользуетесь, чтобы модуль хоста загрузился заново. Пункт боковой панели — **doocs/md**.

Исходный код: [doocs/md](https://github.com/doocs/md) (`apps/dsh`).
