# @doocs/dsh-md

## 0.3.1

### Patch Changes

- [#2112](https://github.com/doocs/md/pull/2112) [`7888f76`](https://github.com/doocs/md/commit/7888f76e44b3d0bd30049a4cd241e1bf7607b829) Thanks [@yanglbme](https://github.com/yanglbme)! - Remove the plugin panel title bar and refresh button so the embedded editor fills the panel.

## 0.3.0

### Minor Changes

- Ship the latest AI panel updates, including the loading state for chat, image, and video panels.

### Patch Changes

- Restore AI composer focus ring corners, space the AI chat description from quick commands, and pick up the patched domutils dependency used when inlining WeChat styles.

## 0.2.0

### Minor Changes

- Add AI video generation from articles, prompts, and images.

### Patch Changes

- Ship editor and renderer fixes since the last release, including the restored AI toolbar handle and sparkle icon, unified AI sidebar labels, footnote preview jumps, PlantUML export reuse, and safer Markdown sanitizing.

## 0.1.1

### Patch Changes

- [#2042](https://github.com/doocs/md/pull/2042) [`e8e60ad`](https://github.com/doocs/md/commit/e8e60addd224dbd17e283f6110552bfb00e6dfb5) Thanks [@yanglbme](https://github.com/yanglbme)! - `md_wechat_render` now returns the same inlined HTML as the editor Copy button. Formulas, Mermaid, PlantUML, and infographics are rendered to SVG, and code blocks default to the github-dark highlight theme. Plugin detail pages follow the DeepSeek Harness language.

## 0.1.0

### Minor Changes

- [#2035](https://github.com/doocs/md/pull/2035) [`5867b7f`](https://github.com/doocs/md/commit/5867b7fb17b19ae7ca33611e410464e74e95540e) Thanks [@yanglbme](https://github.com/yanglbme)! - Initial release of the DeepSeek Harness plugin. The sidebar entry is doocs/md, and `dsh plugin add @doocs/dsh-md` installs the WeChat Markdown editor plus the `md_wechat_render` and `md_wechat_options` tools.
