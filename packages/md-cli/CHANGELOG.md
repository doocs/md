# @doocs/md-cli

## 2.1.5

### Patch Changes

- [#2048](https://github.com/doocs/md/pull/2048) [`7903e60`](https://github.com/doocs/md/commit/7903e60d50204fb1e841ed2eff2b053d98784e89) Thanks [@yanglbme](https://github.com/yanglbme)! - Fix uploads to uniCloud storage (`spaceId` / `clientSecret`): the image was never sent, so the returned link pointed to a file that did not exist. A failed upload now falls back to the local file link.

## 2.1.4

### Patch Changes

- [#2001](https://github.com/doocs/md/pull/2001) [`9915a8e`](https://github.com/doocs/md/commit/9915a8e89b6bb7a2959133b3cdebb1e43b808d3d) Thanks [@zeevenn](https://github.com/zeevenn)! - Automate CLI versioning, changelog generation, and npm publishing with Changesets.
