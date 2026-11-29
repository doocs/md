/**
 * Type-check stand-in for the editor's WeChat SVG pass.
 *
 * Importing `apps/web/src/services/export/wechat-svg.ts` makes TypeScript 6
 * abort while checking this package. The bundler and the test runner resolve
 * `@md/wechat-svg` to that real module; this file is only what `tsc` sees.
 */

export function prepareDiagramSvgsForWeChat(_root: ParentNode): void {}

export function prepareMathFormulasForWeChat(_root: ParentNode): void {}

export function sanitizeSvgsForWeChat(_root: ParentNode): void {}
