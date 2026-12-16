import type { DiagramMessages } from '@md/shared/types'
import type { MarkedExtension, Token } from 'marked'
import type { PlantUMLToken } from '../types/marked-tokens'
import type { DiagramThemeMode } from './diagram-theme'
import { deflateSync } from 'fflate'
import { asDiagramToken, asTextTokenRenderer, isCodeToken } from '../types/marked-tokens'
import {
  diagramStateAttr,
  isSvgMarkup,
  MD_DIAGRAM_STATE,
  MD_DIAGRAM_STATE_ATTR,
  resolveDiagramMessages,
} from '../utils/asyncDiagramState'
import { simpleHash } from '../utils/basicHelpers'
import { blockScanLimit, findAtLineStart } from '../utils/scan'
import { createSVGCache } from '../utils/svgCache'
import { diagramCacheThemeSuffix, injectPlantUmlTheme, resolveDiagramThemeMode } from './diagram-theme'

const svgCache = createSVGCache(50)

const PLANTUML_ID_PREFIX = `plantuml-`

/**
 * Node has no document to patch after the fetch. These promises resolve to the
 * finished diagram HTML; `inlinePendingPlantUml` swaps them into the markup
 * before the article is returned.
 */
const pendingInlines = new Map<string, Promise<string>>()

/**
 * Browser preview re-parses the whole article while a diagram is still loading.
 * One fetch per cache key; a later pass writes the SVG into the current node.
 */
const pendingBrowserInlines = new Map<string, Promise<void>>()

function plantUmlElementId(cacheKey: string): string {
  return `${PLANTUML_ID_PREFIX}${cacheKey}`
}

/** Plain enough to come out of the sanitizer byte for byte, so it can be found again. */
function pendingPlaceholder(id: string): string {
  return `<div data-plantuml-pending="${id}"></div>`
}

/** Replace PlantUML placeholders with the SVG fetched for this render. */
export async function inlinePendingPlantUml(html: string): Promise<string> {
  const ids = [...html.matchAll(/<div data-plantuml-pending="([0-9a-z]+)"><\/div>/g)].map(match => match[1])
  if (ids.length === 0)
    return html

  const rendered = new Map<string, string>()
  await Promise.all([...new Set(ids)].map(async (id) => {
    const task = pendingInlines.get(id)
    if (!task)
      return
    rendered.set(id, await task)
  }))

  let result = html
  for (const [id, svgHtml] of rendered) {
    pendingInlines.delete(id)
    result = result.split(pendingPlaceholder(id)).join(svgHtml)
  }
  return result
}

export interface PlantUMLOptions {
  /** @default 'https://www.plantuml.com/plantuml' */
  serverUrl?: string
  /** @default 'svg' */
  format?: `svg` | `png`
  /** @default 'plantuml-diagram' */
  className?: string
  /** Inline SVG for WeChat and other environments that block external images. @default false */
  inlineSvg?: boolean
  /**
   * Custom styles
   */
  styles?: {
    container?: Record<string, string | number>
  }
  /** Async diagram messages (Web injects per locale) */
  getDiagramMessages?: () => DiagramMessages | undefined
  /** Diagram light/dark theme (same as Infographic) */
  getThemeMode?: () => DiagramThemeMode | undefined
  /**
   * When the active theme has no cached SVG, use the other theme's SVG
   * instead of requesting the PlantUML server again.
   */
  reuseCachedSvg?: () => boolean
}

/** PlantUML 6-bit encoding per https://plantuml.com/text-encoding */
function encode6bit(b: number): string {
  if (b < 10) {
    return String.fromCharCode(48 + b)
  }
  b -= 10
  if (b < 26) {
    return String.fromCharCode(65 + b)
  }
  b -= 26
  if (b < 26) {
    return String.fromCharCode(97 + b)
  }
  b -= 26
  if (b === 0) {
    return `-`
  }
  if (b === 1) {
    return `_`
  }
  return `?`
}

/** Append 3 bytes to the encoded string (PlantUML text encoding). */
function append3bytes(b1: number, b2: number, b3: number): string {
  const c1 = b1 >> 2
  const c2 = ((b1 & 0x3) << 4) | (b2 >> 4)
  const c3 = ((b2 & 0xF) << 2) | (b3 >> 6)
  const c4 = b3 & 0x3F
  let r = ``
  r += encode6bit(c1 & 0x3F)
  r += encode6bit(c2 & 0x3F)
  r += encode6bit(c3 & 0x3F)
  r += encode6bit(c4 & 0x3F)
  return r
}

/** PlantUML custom base64 encoding per https://plantuml.com/text-encoding */
function encode64(data: string): string {
  let r = ``
  for (let i = 0; i < data.length; i += 3) {
    if (i + 2 === data.length) {
      r += append3bytes(data.charCodeAt(i), data.charCodeAt(i + 1), 0)
    }
    else if (i + 1 === data.length) {
      r += append3bytes(data.charCodeAt(i), 0, 0)
    }
    else {
      r += append3bytes(data.charCodeAt(i), data.charCodeAt(i + 1), data.charCodeAt(i + 2))
    }
  }
  return r
}

/** Spread of a large Uint8Array throws and the encoder then emits a huge URL. */
function bytesToBinaryString(bytes: Uint8Array): string {
  let result = ``
  const stride = 0x8000
  for (let i = 0; i < bytes.length; i += stride)
    result += String.fromCharCode(...bytes.subarray(i, i + stride))
  return result
}

/** Deflate compress per PlantUML spec (fflate, level 9). */
function performDeflate(input: string): string {
  try {
    const inputBytes = new TextEncoder().encode(input)

    const compressed = deflateSync(inputBytes, { level: 9 })

    return bytesToBinaryString(compressed)
  }
  catch (error) {
    console.warn(`Deflate compression failed:`, error)
    return input
  }
}

/** Encode PlantUML: UTF-8 → Deflate → PlantUML base64 */
function encodePlantUML(plantumlCode: string): string {
  try {
    const deflated = performDeflate(plantumlCode)

    return encode64(deflated)
  }
  catch (error) {
    console.warn(`PlantUML encoding failed, using fallback:`, error)
    const utf8Bytes = new TextEncoder().encode(plantumlCode)
    const base64 = btoa(bytesToBinaryString(utf8Bytes))
    return `~1${base64.replace(/\+/g, `-`).replace(/\//g, `_`).replace(/=/g, ``)}`
  }
}

type ResolvedPlantUMLOptions = Required<Omit<PlantUMLOptions, 'getDiagramMessages' | 'getThemeMode' | 'reuseCachedSvg'>> & Pick<PlantUMLOptions, 'getDiagramMessages' | 'getThemeMode' | 'reuseCachedSvg'>

function generatePlantUMLUrl(code: string, options: Pick<ResolvedPlantUMLOptions, 'serverUrl' | 'format'>): string {
  const encoded = encodePlantUML(code)
  const formatPath = options.format === `svg` ? `svg` : `png`
  return `${options.serverUrl}/${formatPath}/${encoded}`
}

/**
 * Render PlantUML diagram
 */
function resolvePlantUmlCode(code: string, themeMode?: DiagramThemeMode): string {
  return injectPlantUmlTheme(code, themeMode)
}

function buildPlantUmlCacheKey(code: string, themeMode?: DiagramThemeMode): string {
  return simpleHash(`${code}-${diagramCacheThemeSuffix(themeMode)}`)
}

function wrapPlantUmlSvgHtml(svgContent: string, options: ResolvedPlantUMLOptions, isError = false): string {
  return createPlantUMLHTML(``, options, svgContent, isError)
}

function readPlantUmlCachedHtml(cacheKey: string, options: ResolvedPlantUMLOptions): string | null {
  const cached = svgCache.get(cacheKey)
  if (!cached)
    return null
  if (isSvgMarkup(cached))
    return wrapPlantUmlSvgHtml(cached, options)
  return cached
}

function readPlantUmlSvgForOtherTheme(code: string, themeMode?: DiagramThemeMode): string | null {
  const other: DiagramThemeMode = resolveDiagramThemeMode(themeMode) === `dark` ? `light` : `dark`
  const cached = svgCache.get(buildPlantUmlCacheKey(code, other))
  return cached && isSvgMarkup(cached) ? cached : null
}

function rememberPlantUmlSvg(cacheKey: string, svgContent: string) {
  if (isSvgMarkup(svgContent))
    svgCache.set(cacheKey, svgContent)
}

function writePlantUmlElement(el: HTMLElement, svgContent: string) {
  const isError = !isSvgMarkup(svgContent)
  el.innerHTML = svgContent
  el.setAttribute(MD_DIAGRAM_STATE_ATTR, isError ? MD_DIAGRAM_STATE.error : MD_DIAGRAM_STATE.ready)
}

function loadPlantUmlSvg(
  code: string,
  options: ResolvedPlantUMLOptions,
  themeMode: DiagramThemeMode | undefined,
  errorMessage: string,
): Promise<string> {
  const imageUrl = generatePlantUMLUrl(resolvePlantUmlCode(code, themeMode), options)
  return fetchSvgContent(imageUrl, errorMessage)
}

/**
 * After a preview DOM replace, write a finished SVG into the placeholder that
 * the in-flight fetch could not see yet.
 */
export function hydratePendingPlantUmlDiagrams(root: ParentNode) {
  root.querySelectorAll<HTMLElement>(`.plantuml-diagram`).forEach((el) => {
    if (el.querySelector(`svg, img`))
      return
    if (el.getAttribute(MD_DIAGRAM_STATE_ATTR) === MD_DIAGRAM_STATE.error)
      return
    const id = el.id
    if (!id?.startsWith(PLANTUML_ID_PREFIX))
      return
    const cached = svgCache.get(id.slice(PLANTUML_ID_PREFIX.length))
    if (!cached)
      return
    writePlantUmlElement(el, cached)
  })
}

function scheduleBrowserPlantUml(
  cacheKey: string,
  options: ResolvedPlantUMLOptions,
  code: string,
  themeMode: DiagramThemeMode | undefined,
  errorMessage: string,
) {
  if (pendingBrowserInlines.has(cacheKey))
    return

  const task = loadPlantUmlSvg(code, options, themeMode, errorMessage)
    .then((svgContent) => {
      rememberPlantUmlSvg(cacheKey, svgContent)
      if (typeof document === `undefined`)
        return
      const el = document.getElementById(plantUmlElementId(cacheKey))
      if (el)
        writePlantUmlElement(el, svgContent)
    })
    .catch((error: unknown) => {
      console.warn(`Failed to inline PlantUML SVG:`, error)
    })
    .finally(() => {
      pendingBrowserInlines.delete(cacheKey)
    })

  pendingBrowserInlines.set(cacheKey, task)
}

function renderPlantUMLDiagram(
  token: Pick<PlantUMLToken, 'text'>,
  options: ResolvedPlantUMLOptions,
  cacheKey: string,
): string {
  const { text: code } = token
  const messages = resolveDiagramMessages(options.getDiagramMessages?.())
  const themeMode = options.getThemeMode?.()

  if (options.inlineSvg && options.format === `svg`) {
    // Node, CLI, and agent tools have no document. Fetch the SVG and let the
    // caller inline it, instead of writing the source or touching `document`.
    // Encode only when starting the fetch so a refresh during load skips deflate.
    if (typeof document === `undefined`) {
      let task = pendingInlines.get(cacheKey)
      if (!task) {
        task = loadPlantUmlSvg(code, options, themeMode, messages.plantumlError).then((svgContent) => {
          rememberPlantUmlSvg(cacheKey, svgContent)
          return wrapPlantUmlSvgHtml(svgContent, options, !isSvgMarkup(svgContent))
        })
        pendingInlines.set(cacheKey, task)
      }
      return pendingPlaceholder(cacheKey)
    }

    scheduleBrowserPlantUml(cacheKey, options, code, themeMode, messages.plantumlError)

    const containerStyles = options.styles.container
      ? Object.entries(options.styles.container)
          .map(([key, value]) => `${key.replace(/([A-Z])/g, `-$1`).toLowerCase()}: ${value}`)
          .join(`; `)
      : ``

    return `<div id="${plantUmlElementId(cacheKey)}" class="${options.className}" style="${containerStyles}" ${diagramStateAttr(MD_DIAGRAM_STATE.loading)}>
      <div style="color: #666; font-style: italic;">${messages.plantumlLoading}</div>
    </div>`
  }

  const imageUrl = generatePlantUMLUrl(resolvePlantUmlCode(code, themeMode), options)
  return createPlantUMLHTML(imageUrl, options)
}

async function fetchSvgContent(svgUrl: string, errorMessage: string): Promise<string> {
  try {
    const response = await fetch(svgUrl)
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    const svgContent = await response.text()
    // Drop fixed SVG dimensions for responsive layout
    return svgContent
      .replace(/(<svg[^>]*)\swidth="[^"]*"/g, `$1`)
      .replace(/(<svg[^>]*)\sheight="[^"]*"/g, `$1`)
      .replace(/(<svg[^>]*style="[^"]*?)width:[^;]*;?/g, `$1`)
      .replace(/(<svg[^>]*style="[^"]*?)height:[^;]*;?/g, `$1`)
      // "none" squashes diagrams when only one axis is constrained in preview / WeChat
      .replace(/preserveAspectRatio="none"/g, `preserveAspectRatio="xMidYMid meet"`)
  }
  catch (error) {
    console.warn(`Failed to fetch SVG content from ${svgUrl}:`, error)
    return `<div style="color: #666; font-style: italic;">${errorMessage}</div>`
  }
}

function createPlantUMLHTML(
  imageUrl: string,
  options: ResolvedPlantUMLOptions,
  svgContent?: string,
  isError = false,
): string {
  const containerStyles = options.styles.container
    ? Object.entries(options.styles.container)
        .map(([key, value]) => `${key.replace(/([A-Z])/g, `-$1`).toLowerCase()}: ${value}`)
        .join(`; `)
    : ``

  if (svgContent) {
    const state = isError ? MD_DIAGRAM_STATE.error : MD_DIAGRAM_STATE.ready
    return `<div class="${options.className}" style="${containerStyles}" ${diagramStateAttr(state)}>
      ${svgContent}
    </div>`
  }

  return `<div class="${options.className}" style="${containerStyles}" ${diagramStateAttr(MD_DIAGRAM_STATE.ready)}>
    <img src="${imageUrl}" alt="PlantUML Diagram" style="max-width: 100%; height: auto;" />
  </div>`
}

/** PlantUML marked extension */
export function markedPlantUML(options: PlantUMLOptions = {}): MarkedExtension {
  const resolvedOptions: ResolvedPlantUMLOptions = {
    serverUrl: options.serverUrl || `https://www.plantuml.com/plantuml`,
    format: options.format || `svg`,
    className: options.className || `plantuml-diagram`,
    inlineSvg: options.inlineSvg || false,
    getDiagramMessages: options.getDiagramMessages,
    getThemeMode: options.getThemeMode,
    reuseCachedSvg: options.reuseCachedSvg,
    styles: {
      container: {
        textAlign: `center`,
        margin: `16px 8px`,
        overflowX: `auto`,
        ...options.styles?.container,
      },
    },
  }

  return {
    extensions: [
      {
        name: `plantuml`,
        level: `block`,
        start(src: string) {
          return findAtLineStart(src, '```plantuml', blockScanLimit(src))
        },
        tokenizer(src: string) {
          const match = /^```plantuml\r?\n([\s\S]*?)\r?\n```/.exec(src)

          if (match) {
            const [raw, code] = match
            return {
              type: `plantuml`,
              raw,
              text: code.trim(),
            }
          }
        },
        renderer: asTextTokenRenderer((token: PlantUMLToken) => {
          const themeMode = resolvedOptions.getThemeMode?.()
          const cacheKey = buildPlantUmlCacheKey(token.text, themeMode)

          const cached = readPlantUmlCachedHtml(cacheKey, resolvedOptions)
          if (cached)
            return cached

          if (resolvedOptions.reuseCachedSvg?.()) {
            const reused = readPlantUmlSvgForOtherTheme(token.text, themeMode)
            if (reused)
              return wrapPlantUmlSvgHtml(reused, resolvedOptions)
          }

          return renderPlantUMLDiagram(token, resolvedOptions, cacheKey)
        }),
      },
    ],
    walkTokens(token: Token) {
      if (isCodeToken(token) && token.lang === `plantuml`) {
        asDiagramToken<PlantUMLToken>(token, `plantuml`)
      }
    },
  }
}
