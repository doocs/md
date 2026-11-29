# @doocs/dsh-md

DeepSeek Harness plugin for [doocs/md](https://github.com/doocs/md). The sidebar entry **doocs/md** opens the WeChat Markdown editor. Agent tools: `md_wechat_render` and `md_wechat_options`.

## Install

Works in the desktop app and in the browser UI (`dsh web`). The two profiles are separate: install into the one you open.

`dsh` may not be on `PATH`. The desktop app ships it at `resources/runtime/cli/bin/dsh` (Windows: `dsh.cmd`). The same CLI starts the browser UI with `dsh web`.

```bash
dsh plugin --profile web add @doocs/dsh-md
dsh plugin --profile desktop add @doocs/dsh-md
```

Refresh the page (Ctrl+R). Restart the DeepSeek Harness process you are using once after the first install or an upgrade so the host module reloads. The sidebar entry is **doocs/md**.

Source: [doocs/md](https://github.com/doocs/md) (`apps/dsh`).
