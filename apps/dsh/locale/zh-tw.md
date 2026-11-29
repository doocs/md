# doocs/md

DeepSeek Harness 外掛，內嵌 [doocs/md](https://github.com/doocs/md)。側邊欄入口 **doocs/md** 開啟微信 Markdown 編輯器。Agent 工具：`md_wechat_render`、`md_wechat_options`。

## 安裝

桌面版和瀏覽器裡的 Web 版（`dsh web`）都可以用。兩個 profile 互不相通，請裝到你實際開啟的那一邊。

`dsh` 可能不在 `PATH` 上。桌面版自帶命令列：`resources/runtime/cli/bin/dsh`（Windows 是 `dsh.cmd`）。同一條命令加上 `web` 就是啟動瀏覽器介面。

```bash
dsh plugin --profile web add @doocs/dsh-md
dsh plugin --profile desktop add @doocs/dsh-md
```

重新整理頁面（Ctrl+R）。首次安裝或升級後，請重啟一次你正在用的 DeepSeek Harness，讓宿主模組重新載入。側邊欄入口是 **doocs/md**。

原始碼：[doocs/md](https://github.com/doocs/md)（`apps/dsh`）。
