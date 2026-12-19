import assert from 'node:assert/strict'
import { test } from 'node:test'
import { generatePages } from '../scripts/generate-pages.mjs'

test('static pages use video previews without the retired article demo', async () => {
  const pages = await generatePages({ refresh: false, base: '/' })
  assert.equal(pages.has('demo/index.html'), false)
  const home = pages.get('index.html')
  for (const name of ['workflow', 'themes', 'market', 'ai'])
    assert.ok(home.includes(`/videos/${name}-dark.mp4`))
  for (const html of pages.values())
    assert.doesNotMatch(html, /article-frame|\/demo\/|data-demo-controls|theme-tryout/)
})

test('subpath base prefixes internal links and media without double prefixing', async () => {
  const pages = await generatePages({ refresh: false, base: '/site/' })
  const home = pages.get('index.html')
  assert.ok(home.includes('href="/site/"'))
  assert.ok(home.includes('href="/site/#features"'))
  assert.ok(home.includes('href="/site/blog/"'))
  assert.ok(home.includes('src="/site/images/home.webp"'))
  assert.ok(home.includes('src="/site/videos/workflow-dark.mp4"'))
  assert.ok(pages.get('404.html').includes('href="/site/"'))
  for (const html of pages.values())
    assert.doesNotMatch(html, /\/site\/site\//)
})
