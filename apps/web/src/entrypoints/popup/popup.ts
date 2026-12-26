import { createApp } from 'vue'
import { detectInitialLocale } from '@/i18n/detect'
import { setAppI18n, setupI18n } from '@/i18n/index'
import App from './App.vue'

import '@/assets/index.css'
import '@/assets/less/theme.less'

async function main() {
  const i18n = await setupI18n(detectInitialLocale())
  setAppI18n(i18n)
  document.documentElement.lang = detectInitialLocale()
  document.title = (i18n.global.t as (key: string) => string)(`meta.title`)
  createApp(App).use(i18n).mount(`#app`)
}

void main()
