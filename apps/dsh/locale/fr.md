# doocs/md

Plugin DeepSeek Harness pour [doocs/md](https://github.com/doocs/md). L’entrée **doocs/md** de la barre latérale ouvre l’éditeur Markdown WeChat. Outils de l’agent : `md_wechat_render` et `md_wechat_options`.

## Installer

Fonctionne dans l’application de bureau et dans l’interface navigateur (`dsh web`). Les deux profils sont distincts : installez le plugin dans celui que vous ouvrez.

`dsh` peut être absent du `PATH`. L’application de bureau le fournit dans `resources/runtime/cli/bin/dsh` (Windows : `dsh.cmd`). La même CLI avec `web` ouvre l’interface navigateur.

```bash
dsh plugin --profile web add @doocs/dsh-md
dsh plugin --profile desktop add @doocs/dsh-md
```

Actualisez la page (Ctrl+R). Après la première installation ou une mise à jour, redémarrez une fois le DeepSeek Harness que vous utilisez pour que le module hôte se recharge. L’entrée de la barre latérale est **doocs/md**.

Source : [doocs/md](https://github.com/doocs/md) (`apps/dsh`).
