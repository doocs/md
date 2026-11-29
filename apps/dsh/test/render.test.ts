/**
 * @description: 渲染管线单测（真实跑 doocs/md 的渲染器，不 mock）
 *
 * 主题样式表用源码目录（packages/shared/src/configs/theme-css）代替打包后的 theme/，
 * 所以测试不依赖构建产物。
 */

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'

const testDir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(testDir, `..`, `..`, `..`)

// 必须在 import ../src/render 之前设置：模块顶层会读这个变量
process.env.MD_WECHAT_THEME_DIR = path.join(repoRoot, `packages`, `shared`, `src`, `configs`, `theme-css`)

let render: typeof import('../src/render')

beforeAll(async () => {
  render = await import(`../src/render`)
})

describe(`renderArticle`, () => {
  it(`把 Markdown 渲染成带样式的 HTML`, async () => {
    const result = await render.renderArticle({ markdown: `# 标题\n\n正文 **粗体**` })

    expect(result.html).toContain(`style=`)
    expect(result.html).not.toContain(`<style`)
    expect(result.html).toContain(`<h1`)
    expect(result.readingTime.words).toBeGreaterThan(0)
    expect(result.warnings).toEqual([])
  })

  it(`转换 callout 提示块，而不是原样输出标记`, async () => {
    const result = await render.renderArticle({ markdown: `> [!NOTE] 提示\n> 内容` })

    expect(result.html).not.toContain(`[!NOTE]`)
    expect(result.html.length).toBeGreaterThan(0)
  })

  it(`未知主题回退到默认主题并给出警告`, async () => {
    const result = await render.renderArticle({ markdown: `# 标题`, theme: `not-a-theme` })

    expect(result.warnings.join(`\n`)).toContain(`not-a-theme`)
    expect(result.html).toContain(`style=`)
  })

  it(`透传主色与字号`, async () => {
    const result = await render.renderArticle({ markdown: `# 标题`, primaryColor: `#123456`, fontSize: `18px` })

    expect(result.html).toContain(`rgb(18, 52, 86)`)
    expect(result.html).toContain(`18px`)
  })

  it(`把引用改成 section，并把主题样式写进 style 属性`, async () => {
    const result = await render.renderArticle({ markdown: `> 引用\n\n[链接](https://example.com)` })

    expect(result.html).not.toContain(`<blockquote`)
    expect(result.html).toContain(`https://example.com`)
    expect(result.html).toMatch(/style="[^"]*font-size:\s*16px/)
  })

  it(`从主题目录发现内置主题`, () => {
    expect(render.listThemes()).toEqual(expect.arrayContaining([`default`, `grace`, `simple`]))
  })

  it(`保留 Mermaid 源码，而不是只留一个加载占位`, async () => {
    const result = await render.renderArticle({ markdown: `\`\`\`mermaid\ngraph TD\n  A --> B\n\`\`\`` })

    // 工具在 Node 里跑，没有浏览器补渲染，所以源码必须留在产物中
    expect(result.html).toContain(`<pre class="mermaid"`)
    expect(result.html).toContain(`A --&gt; B`)
    expect(result.html).not.toContain(`Loading Mermaid`)
  })

  it(`[toc] 大小写都能生成目录`, async () => {
    const result = await render.renderArticle({ markdown: `[toc]\n\n## 一\n\n## 二` })

    expect(result.html).toContain(`markdown-toc`)
  })
})
