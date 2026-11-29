# doocs/md

DeepSeek-Harness-Plugin für [doocs/md](https://github.com/doocs/md). Der Eintrag **doocs/md** in der Seitenleiste öffnet den WeChat-Markdown-Editor. Agenten-Werkzeuge: `md_wechat_render` und `md_wechat_options`.

## Installieren

Läuft in der Desktop-App und in der Browser-Oberfläche (`dsh web`). Die beiden Profile sind getrennt: installiere das Plugin in dem Profil, das du öffnest.

`dsh` liegt möglicherweise nicht auf dem `PATH`. Die Desktop-App liefert es unter `resources/runtime/cli/bin/dsh` (Windows: `dsh.cmd`). Dieselbe CLI mit `web` startet die Browser-Oberfläche.

```bash
dsh plugin --profile web add @doocs/dsh-md
dsh plugin --profile desktop add @doocs/dsh-md
```

Lade die Seite neu (Strg+R). Starte das DeepSeek Harness, das du benutzt, nach der ersten Installation oder einem Upgrade einmal neu, damit das Host-Modul neu geladen wird. Der Eintrag in der Seitenleiste heißt **doocs/md**.

Quelltext: [doocs/md](https://github.com/doocs/md) (`apps/dsh`).
