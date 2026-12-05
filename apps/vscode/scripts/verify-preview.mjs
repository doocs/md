/**
 * Verify bundled previewRenderer.js can render HTML in Node.
 */
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)
const { buildPreviewHtml } = require(path.join(__dirname, `..`, `dist`, `previewRenderer.js`))

const options = {
  primaryColor: `#000000`,
  fontFamily: `sans-serif`,
  fontSize: `16px`,
  theme: `default`,
  countStatus: false,
  isMacCodeBlock: false,
  citeStatus: false,
}

const html = await buildPreviewHtml({
  ...options,
  markdown: `# Test\n\n[link](https://example.com)`,
})

if (!html.includes(`Test`) || !html.includes(`example.com`)) {
  throw new Error(`previewRenderer output missing expected content`)
}
if (!html.includes(`Content-Security-Policy`) || html.includes(`<script`)) {
  throw new Error(`previewRenderer should ship a script-free page`)
}

const previousFetch = globalThis.fetch
globalThis.fetch = async () => ({
  ok: true,
  text: async () => `<svg xmlns="http://www.w3.org/2000/svg"><text>plant</text></svg>`,
})
try {
  const plant = await buildPreviewHtml({
    ...options,
    markdown: `\`\`\`plantuml\n@startuml\nA -> B\n@enduml\n\`\`\``,
  })
  if (plant.includes(`data-plantuml-pending`) || !plant.includes(`<svg`)) {
    throw new Error(`PlantUML placeholder was not replaced with the fetched SVG`)
  }
}
finally {
  globalThis.fetch = previousFetch
}

console.log(`✓ previewRenderer.js renders HTML in Node`)
