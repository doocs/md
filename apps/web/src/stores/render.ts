import type { RendererAPI } from '@md/shared/types'
import { postProcessHtml, renderMarkdown } from '@md/core/utils'
import { t } from '@/i18n/translate'
import { resolveAssetUrl } from '@/services/emoji/urlResolver'
import { useCustomComponentStore } from './customComponent'
import { useThemeStore } from './theme'
import { useUIStore } from './ui'

export interface RenderOptions {
  themeMode?: 'light' | 'dark'
  /** Bypass fingerprint skip (export / clipboard / forced refresh) */
  force?: boolean
  /** Reuse a PlantUML SVG already fetched for the other theme. */
  reusePlantUmlSvg?: boolean
}

/** Markdown rendering, HTML output, and heading extraction. */
export const useRenderStore = defineStore(`render`, () => {
  const output = ref(``)

  const readingTime = reactive({
    chars: 0,
    words: 0,
    minutes: 0,
  })

  const titleList = ref<{
    url: string
    title: string
    level: number
  }[]>([])

  let renderer: RendererAPI | null = null
  let lastOptionsFingerprint = ``
  let lastContent = ``
  let initPromise: Promise<RendererAPI> | null = null
  let pendingRender: { content: string, options?: RenderOptions } | null = null

  const getRenderer = () => renderer

  const buildDiagramMessages = () => ({
    mermaidLoading: t(`store.diagram.mermaidLoading`),
    mermaidError: t(`store.diagram.mermaidError`),
    plantumlLoading: t(`store.diagram.plantumlLoading`),
    plantumlError: t(`store.diagram.plantumlError`),
    infographicLoading: t(`store.diagram.infographicLoading`),
    infographicError: t(`store.diagram.infographicError`),
  })

  const buildCountMessages = () => ({
    // Keep placeholders; core replaces them with actual counts.
    summary: t(`store.count.summary`, {
      words: `{words}`,
      minutes: `{minutes}`,
    }),
  })

  const buildRenderMessages = () => ({
    footnoteTitle: t(`store.render.footnoteTitle`),
    sliderHint: t(`store.render.sliderHint`),
    unknownComponent: t(`store.render.unknownComponent`),
    katexLoading: t(`store.render.katexLoading`),
  })

  function buildComponentFingerprint(
    componentStore: ReturnType<typeof useCustomComponentStore>,
  ): string {
    return Object.keys(componentStore.registry)
      .sort()
      .map((name) => {
        const def = componentStore.registry[name]
        return [
          name,
          def.updatedAt ?? 0,
          def.template,
          JSON.stringify(def.props ?? []),
        ].join(`\u0002`)
      })
      .join(`\u0001`)
  }

  /** Fingerprint of render options only — content is compared by reference/equality separately. */
  function buildOptionsFingerprint(
    themeMode: 'light' | 'dark',
    themeStore: ReturnType<typeof useThemeStore>,
    componentStore: ReturnType<typeof useCustomComponentStore>,
  ): string {
    return [
      themeMode,
      themeStore.isCiteStatus ? `1` : `0`,
      themeStore.legend,
      themeStore.isCountStatus ? `1` : `0`,
      themeStore.isMacCodeBlock ? `1` : `0`,
      themeStore.isShowLineNumber ? `1` : `0`,
      buildComponentFingerprint(componentStore),
      t(`store.count.summary`, { words: `{words}`, minutes: `{minutes}` }),
      t(`store.render.footnoteTitle`),
      t(`store.render.sliderHint`),
      t(`store.render.unknownComponent`),
      t(`store.render.katexLoading`),
      t(`store.diagram.mermaidLoading`),
    ].join(`\u0001`)
  }

  /**
   * Inject heading anchor ids (`#0`, `#1`, …) used by outline navigation and
   * fill the title list from headings collected during render. Pure string
   * work — no DOM parse/serialize round-trip per render.
   */
  const extractTitles = (html: string): string => {
    const headings = renderer!.getHeadings()
    titleList.value = headings.map((heading, i) => ({
      url: `#${i}`,
      title: heading.text,
      level: heading.level,
    }))

    let i = 0
    return html.replace(/data-heading="true"/g, () => `data-heading="true" id="${i++}"`)
  }

  const render = (content: string, options?: RenderOptions) => {
    if (!renderer) {
      pendingRender = { content, options }
      return output.value
    }

    const themeStore = useThemeStore()
    const uiStore = useUIStore()
    const componentStore = useCustomComponentStore()
    const themeMode = options?.themeMode ?? (uiStore.isDark ? `dark` : `light`)
    const optionsFingerprint = buildOptionsFingerprint(themeMode, themeStore, componentStore)

    if (!options?.force && content === lastContent && optionsFingerprint === lastOptionsFingerprint)
      return output.value

    // isUseIndent / isUseJustify are applied via CSS variables, not renderer options
    renderer.reset({
      citeStatus: themeStore.isCiteStatus,
      legend: themeStore.legend,
      countStatus: themeStore.isCountStatus,
      isMacCodeBlock: themeStore.isMacCodeBlock,
      isShowLineNumber: themeStore.isShowLineNumber,
      themeMode,
      reusePlantUmlSvg: options?.reusePlantUmlSvg === true,
      components: componentStore.registry,
      diagramMessages: buildDiagramMessages(),
      countMessages: buildCountMessages(),
      renderMessages: buildRenderMessages(),
      assetResolver: resolveAssetUrl,
    })

    const { html: baseHtml, readingTime: readingTimeResult } = renderMarkdown(content, renderer)

    readingTime.chars = content.length
    readingTime.words = readingTimeResult.words
    readingTime.minutes = Math.ceil(readingTimeResult.minutes)

    output.value = extractTitles(postProcessHtml(baseHtml, readingTimeResult, renderer))

    lastContent = content
    lastOptionsFingerprint = optionsFingerprint

    return output.value
  }

  function flushPendingRender() {
    if (!pendingRender || !renderer)
      return
    const next = pendingRender
    pendingRender = null
    render(next.content, next.options)
  }

  /** Init renderer; theme CSS is injected via useThemeStore().applyCurrentTheme(). */
  const initRendererInstance = async (options?: {
    isMacCodeBlock?: boolean
    isShowLineNumber?: boolean
  }) => {
    initPromise ??= import(`@md/core/renderer`).then(({ initRenderer }) => {
      renderer = initRenderer(options || {})
      lastOptionsFingerprint = ``
      lastContent = ``
      return renderer
    }).catch((error) => {
      initPromise = null
      throw error
    })

    await initPromise
    flushPendingRender()
    return renderer
  }

  return {
    // State
    output,
    readingTime,
    titleList,

    // Actions
    initRendererInstance,
    getRenderer,
    render,
  }
})
