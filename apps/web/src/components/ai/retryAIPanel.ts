import type { InjectionKey } from 'vue'

export const retryAIPanelKey: InjectionKey<() => void> = Symbol(`retryAIPanel`)
