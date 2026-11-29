# doocs/md

DeepSeek Harness 插件，内嵌 [doocs/md](https://github.com/doocs/md)。侧边栏入口 **doocs/md** 打开微信 Markdown 编辑器。Agent 工具：`md_wechat_render`、`md_wechat_options`。

## 安装

桌面版和浏览器里的 Web 版（`dsh web`）都可以用。两个 profile 互不相通，装到你实际打开的那一边。

`dsh` 可能不在 `PATH` 上。桌面版自带命令行：`resources/runtime/cli/bin/dsh`（Windows 是 `dsh.cmd`）。同一条命令加 `web` 就是启动浏览器界面。

```bash
dsh plugin --profile web add @doocs/dsh-md
dsh plugin --profile desktop add @doocs/dsh-md
```

刷新页面（Ctrl+R）。首次安装或升级后，重启一次你正在用的 DeepSeek Harness，让宿主模块重新加载。侧边栏入口是 **doocs/md**。

源码：[doocs/md](https://github.com/doocs/md)（`apps/dsh`）。
