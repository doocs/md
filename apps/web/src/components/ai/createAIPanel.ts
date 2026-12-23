import type { AsyncComponentLoader, Component } from 'vue'
import { defineAsyncComponent } from 'vue'
import AIPanelError from './AIPanelError.vue'
import AIPanelLoading from './AIPanelLoading.vue'

const AI_PANEL_LOAD_ATTEMPTS = 2

export function createAIPanel(loader: AsyncComponentLoader<Component>) {
  return defineAsyncComponent({
    loader,
    loadingComponent: AIPanelLoading,
    errorComponent: AIPanelError,
    // Vue's default 200ms delay would leave the dialog blank before the spinner appears.
    delay: 0,
    onError(_error, retry, fail, attempts) {
      if (attempts <= AI_PANEL_LOAD_ATTEMPTS)
        retry()
      else
        fail()
    },
  })
}

export function prefetchAIPanels() {
  void import('./chat-box/AIAssistantPanel.vue')
  void import('./image-generator/AIImageGeneratorPanel.vue')
  void import('./video/AIVideoPanel.vue')
}
