# doocs/md

[doocs/md](https://github.com/doocs/md) 向けの DeepSeek Harness プラグインです。サイドバーの **doocs/md** から微信 Markdown エディターを開きます。エージェントツールは `md_wechat_render` と `md_wechat_options` です。

## インストール

デスクトップアプリと、ブラウザで開く Web 版（`dsh web`）の両方で使えます。二つの profile は別々なので、実際に開く方へインストールしてください。

`dsh` は `PATH` にないことがあります。デスクトップ版に同梱の CLI は `resources/runtime/cli/bin/dsh`（Windows は `dsh.cmd`）です。同じ CLI に `web` を付けるとブラウザ画面が起動します。

```bash
dsh plugin --profile web add @doocs/dsh-md
dsh plugin --profile desktop add @doocs/dsh-md
```

ページを再読み込みします（Ctrl+R）。初回インストールまたはアップグレードのあと、使っている DeepSeek Harness を一度再起動してホストモジュールを読み直してください。サイドバーの項目は **doocs/md** です。

ソース: [doocs/md](https://github.com/doocs/md)（`apps/dsh`）。
