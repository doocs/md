# doocs/md

Plugin do DeepSeek Harness para o [doocs/md](https://github.com/doocs/md). A entrada **doocs/md** na barra lateral abre o editor Markdown do WeChat. Ferramentas do agente: `md_wechat_render` e `md_wechat_options`.

## Instalar

Funciona na aplicação de secretária e na interface do navegador (`dsh web`). Os dois perfis são separados: instale no que for abrir.

O `dsh` pode não estar no `PATH`. A aplicação de secretária inclui-o em `resources/runtime/cli/bin/dsh` (Windows: `dsh.cmd`). A mesma CLI com `web` abre a interface do navegador.

```bash
dsh plugin --profile web add @doocs/dsh-md
dsh plugin --profile desktop add @doocs/dsh-md
```

Atualize a página (Ctrl+R). Depois da primeira instalação ou de uma atualização, reinicie uma vez o DeepSeek Harness que estiver a usar para o módulo do anfitrião voltar a carregar. A entrada na barra lateral é **doocs/md**.

Código-fonte: [doocs/md](https://github.com/doocs/md) (`apps/dsh`).
