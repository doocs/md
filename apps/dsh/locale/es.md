# doocs/md

Plugin de DeepSeek Harness para [doocs/md](https://github.com/doocs/md). La entrada **doocs/md** de la barra lateral abre el editor Markdown de WeChat. Herramientas del agente: `md_wechat_render` y `md_wechat_options`.

## Instalar

Funciona en la aplicación de escritorio y en la interfaz del navegador (`dsh web`). Los dos perfiles están separados: instálalo en el que abras.

`dsh` puede no estar en el `PATH`. La aplicación de escritorio lo incluye en `resources/runtime/cli/bin/dsh` (Windows: `dsh.cmd`). La misma CLI con `web` abre la interfaz del navegador.

```bash
dsh plugin --profile web add @doocs/dsh-md
dsh plugin --profile desktop add @doocs/dsh-md
```

Actualiza la página (Ctrl+R). Tras la primera instalación o una actualización, reinicia una vez el DeepSeek Harness que estés usando para que el módulo del host se vuelva a cargar. La entrada de la barra lateral es **doocs/md**.

Código fuente: [doocs/md](https://github.com/doocs/md) (`apps/dsh`).
