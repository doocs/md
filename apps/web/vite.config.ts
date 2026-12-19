import type { Plugin, ProxyOptions } from 'vite'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { visualizer } from 'rollup-plugin-visualizer'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { defineConfig, loadEnv } from 'vite'
import { VitePluginRadar } from 'vite-plugin-radar'
import vueDevTools from 'vite-plugin-vue-devtools'

import { utoolsLocalAssetsPlugin } from './plugins/vite-plugin-utools-local-assets.ts'
import { videoMediaPlugin } from './plugins/vite-plugin-video-media.ts'

const isNetlify = process.env.SERVER_ENV === `NETLIFY`
const isUTools = process.env.SERVER_ENV === `UTOOLS`
const isTauri = process.env.SERVER_ENV === `TAURI`
const isCfWorkers = process.env.CF_WORKERS === `1`
const isCfPages = process.env.CF_PAGES === `1`

const base = isNetlify || isCfWorkers || isCfPages || isTauri ? `/` : isUTools ? `./` : `/md/`

const vueuseAutoImportExclusions = new Set([`toRefs`, `utils`, `toRef`, `toValue`])

/**
 * unplugin-auto-import's @vueuse/core preset still imports shared helpers from
 * @vueuse/core. VueUse 15 moved those helpers to @vueuse/shared.
 */
function vueuseAutoImports() {
  const requireFromWeb = createRequire(import.meta.url)
  const requireFromCore = createRequire(requireFromWeb.resolve(`@vueuse/core/package.json`))
  const metadataPath = requireFromCore.resolve(`@vueuse/metadata/index.json`)
  const { functions } = JSON.parse(readFileSync(metadataPath, `utf8`)) as {
    functions: Array<{ name: string, package: string, alias?: string[] }>
  }
  const imports: Record<string, string[]> = {
    '@vueuse/core': [],
    '@vueuse/shared': [],
  }
  for (const fn of functions) {
    if (fn.package !== `core` && fn.package !== `shared`)
      continue
    const names = [fn.name, ...(fn.alias ?? [])].filter(name =>
      name.length >= 4 && !vueuseAutoImportExclusions.has(name),
    )
    imports[`@vueuse/${fn.package}`].push(...names)
  }
  return imports
}

const cloudflarePlugin = isCfWorkers
  ? (await import(`@cloudflare/vite-plugin`)).cloudflare()
  : undefined

/**
 * Only force-split heavy / cache-friendly libs.
 * Do NOT assign every node_modules package to its own chunk — that can pull shared
 * runtime helpers (e.g. __vitePreload) into large optional vendors like @aws-sdk,
 * forcing them onto the critical path.
 */
function manualChunks(id: string): string | undefined {
  if (!id.includes(`node_modules`))
    return

  // Fence language packs stay lazy via dynamic import() in codeLanguages.ts
  if (id.includes(`@codemirror/lang-`) && !id.includes(`@codemirror/lang-markdown`))
    return

  // Core CodeMirror stack; keep together for caching.
  // Only core @lezer packages belong here — language grammars (@lezer/cpp,
  // @lezer/python, …) must follow their lazy LanguageDescription.load() chunks.
  if (id.includes(`codemirror`))
    return `codemirror`
  if (/[\\/]@lezer[\\/](?:common|lr|highlight|markdown|html)[\\/]/.test(id))
    return `codemirror`

  // prettier / highlight are large and already loaded via dedicated entry points
  if (id.includes(`prettier`))
    return `prettier`
  // Match the package root only: `*-highlight.js` files (e.g. @antv/infographic's
  // select-highlight.js) would otherwise drag their dep subgraph onto the entry.
  if (/[\\/]node_modules[\\/]highlight\.js[\\/]/.test(id))
    return `highlight`

  // Do not force-chunk mermaid / aws-sdk / etc.
  // Dynamic import() already creates async chunks; naming them here can suck
  // shared helpers into those vendors and pull them onto the critical path.

  // Vue core ecosystem together to avoid circular chunk dependencies
  if (
    id.includes(`/@vue/`)
    || id.includes(`/@vue+`)
    || id.includes(`/node_modules/vue/`)
    || id.includes(`/node_modules/pinia/`)
    || id.includes(`\\node_modules\\vue\\`)
    || id.includes(`\\node_modules\\pinia\\`)
  ) {
    return `vendor_vue`
  }

  if (id.includes(`@vueuse`))
    return `vendor_vueuse`
}

/**
 * Local dev requests reach md-api through this proxy, so they are same-origin
 * and do not depend on md-api's CORS allowlist (which may not include every
 * local host). `MD_API_URL` in `src/services/account/config.ts` targets the
 * same prefix.
 */
function mdApiProxy(env: Record<string, string>): Record<string, ProxyOptions> | undefined {
  const target = (env.VITE_MD_API_URL || env.VITE_SYNC_API_URL || ``).replace(/\/$/, ``)
  if (!target)
    return undefined
  try {
    const { protocol } = new URL(target)
    if (protocol !== `http:` && protocol !== `https:`)
      return undefined
  }
  catch {
    return undefined
  }
  return {
    '/md-api': {
      target,
      changeOrigin: true,
      rewrite: path => path.replace(/^\/md-api/, ``),
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())

  return {
    base,
    envPrefix: [`VITE_`, `CF_`],
    plugins: [
      vue({
        template: {
          compilerOptions: {
            isCustomElement: tag => tag === `math-field`,
          },
        },
      }),
      isCfWorkers && cloudflarePlugin,
      tailwindcss(),
      mode === `development` && env.VITE_VUE_DEVTOOLS === `true` && vueDevTools({
        launchEditor: env.VITE_LAUNCH_EDITOR ?? `code`,
      }),
      !isUTools && !isTauri && VitePluginRadar({
        analytics: { id: `G-7NZL3PZ0NK` },
      }),
      ...(process.env.ANALYZE === `true`
        ? [visualizer({ emitFile: true, filename: `stats.html` }) as Plugin]
        : []),
      AutoImport({
        imports: [`vue`, `pinia`, vueuseAutoImports(), `vue-i18n`],
        dirs: [`./src/stores`, `./src/lib/toast`, `./src/composables`],
      }),
      Components({
        resolvers: [],
      }),
      isUTools && utoolsLocalAssetsPlugin(),
      videoMediaPlugin(),
    ],
    resolve: {
      alias: { '@': fileURLToPath(new URL(`./src`, import.meta.url)) },
      dedupe: [`@codemirror/state`, `@codemirror/view`],
    },
    // Pre-bundle CJS deps that live behind lazily-mounted components; otherwise
    // the dev server discovers them on first interaction and force-reloads the page.
    optimizeDeps: {
      include: [`diff-match-patch`, `pinyin-pro`],
    },
    dev: { sourcemap: { css: true } },
    server: { proxy: mdApiProxy(env) },
    build: {
      rolldownOptions: {
        onwarn(warning, warn) {
          // @vueuse/core /* #__PURE__ */ placement triggers INVALID_ANNOTATION; ignore
          if (warning.code === `INVALID_ANNOTATION` && warning.message?.includes(`@vueuse/core`))
            return
          warn(warning)
        },
        output: {
          chunkFileNames: `static/js/md-[name]-[hash].js`,
          entryFileNames: `static/js/md-[name]-[hash].js`,
          assetFileNames: `static/[ext]/md-[name]-[hash].[ext]`,
          manualChunks,
        },
      },
      // Mermaid is lazy-loaded (~2.15 MB minified); keep limit above that chunk
      chunkSizeWarningLimit: 2500,
    },
  }
})
