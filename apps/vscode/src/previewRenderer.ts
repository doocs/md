import type { BuiltinThemeName } from '@md/shared/configs/theme'
import { inlinePendingPlantUml } from '@md/core/extensions'
import { initRenderer } from '@md/core/renderer'
import { generateCSSVariables } from '@md/core/theme'
import { modifyHtmlContent } from '@md/core/utils'
import { baseCSSContent, isBuiltinThemeName, themeMap } from '@md/shared/configs/theme'
import { css } from './css'

export interface PreviewOptions {
  markdown: string
  primaryColor: string
  fontFamily: string
  fontSize: string
  theme: BuiltinThemeName | string
  countStatus: boolean
  isMacCodeBlock: boolean
  citeStatus: boolean
}

export async function buildPreviewHtml(options: PreviewOptions): Promise<string> {
  const renderer = initRenderer({
    countStatus: options.countStatus,
    isMacCodeBlock: options.isMacCodeBlock,
    citeStatus: options.citeStatus,
    legend: `none`,
  })

  // Node has no document to fill the placeholder, so the SVG is fetched here.
  const html = await inlinePendingPlantUml(modifyHtmlContent(options.markdown, renderer))

  const variables = generateCSSVariables({
    primaryColor: options.primaryColor,
    fontFamily: options.fontFamily,
    fontSize: options.fontSize,
    isUseIndent: false,
    isUseJustify: false,
  })

  const themeName: BuiltinThemeName = isBuiltinThemeName(options.theme) ? options.theme : `default`
  const themeCSS = themeMap[themeName]
  const completeCss = `${variables}\n\n${baseCSSContent}\n\n${themeCSS}\n\n${css}`

  return wrapHtmlTag(html, completeCss)
}

function wrapHtmlTag(html: string, cssText: string) {
  // The preview is static markup. Scripts stay off, and this policy is what
  // the webview enforces if a rendered fragment still contains a URL.
  const csp = `default-src 'none'; style-src 'unsafe-inline'; img-src https: data: blob:; font-src https: data:`
  return `<html><head><meta charset="utf-8" /><meta http-equiv="Content-Security-Policy" content="${csp}" /><style>${cssText}</style></head><body style="margin:0;background:#f4f4f5;"><div style="width: 375px; margin: auto;padding:20px;background:white;position: relative;min-height: 100%;margin: 0 auto;padding: 20px;font-size: 14px;box-sizing: border-box;outline: none;transition: all 300ms ease-in-out;word-wrap: break-word;">${html}</div></body></html>`
}
