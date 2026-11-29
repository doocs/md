import { serviceOptions } from '@md/shared/configs'
import {
  DEFAULT_SERVICE_KEY,
  DEFAULT_SERVICE_MAX_TOKEN,
  DEFAULT_SERVICE_TEMPERATURE,
  DEFAULT_SERVICE_TYPE,
} from '@md/shared/constants'
import { resolveEndpointUrl } from '@/composables/useAIFetch'
import { parseOpenAIModelIds, resolveModelSelection } from '@/lib/ai-models'
import { store } from '@/storage'

/** AI service configuration: provider, model, temperature, API keys. */
export const useAIConfigStore = defineStore(`AIConfig`, () => {
  const type = store.reactive<string>(`openai_type`, DEFAULT_SERVICE_TYPE)

  const temperature = store.reactive<number>(`openai_temperature`, DEFAULT_SERVICE_TEMPERATURE)

  const maxToken = store.reactive<number>(`openai_max_token`, DEFAULT_SERVICE_MAX_TOKEN)

  const endpoint = ref<string>(``)

  const model = ref<string>(``)

  const builtinModels = ref<string[]>([])

  const apiKey = ref<string>(DEFAULT_SERVICE_KEY)

  let builtinModelsRequest = 0

  async function refreshBuiltinModels() {
    const requestId = ++builtinModelsRequest
    const capturedType = type.value
    if (capturedType !== DEFAULT_SERVICE_TYPE)
      return

    try {
      const res = await fetch(resolveEndpointUrl(endpoint.value, `models`))
      if (!res.ok || requestId !== builtinModelsRequest || type.value !== capturedType)
        return
      const ids = parseOpenAIModelIds(await res.json())
      if (requestId !== builtinModelsRequest || type.value !== capturedType)
        return
      builtinModels.value = ids
      const selected = resolveModelSelection(model.value, ids)
      if (selected !== model.value)
        model.value = selected
    }
    catch {
      // Keep a previously saved model usable when the catalog is unreachable.
    }
  }

  // Capture type on load to avoid async race overwriting a newer selection
  Promise.resolve().then(async () => {
    const capturedType = type.value
    const value = await store.get(`openai_key_${capturedType}`)
    if (type.value === capturedType) {
      apiKey.value = value || DEFAULT_SERVICE_KEY
    }
  })

  watch(
    type,
    async (newType) => {
      const svc = serviceOptions.find(s => s.value === newType) ?? serviceOptions[0]

      endpoint.value = svc.endpoint

      const saved = await store.get(`openai_model_${newType}`) || ``
      model.value = resolveModelSelection(saved, newType === DEFAULT_SERVICE_TYPE ? [] : svc.models)

      await store.set(`openai_model_${newType}`, model.value)

      const keyValue = await store.get(`openai_key_${newType}`)
      apiKey.value = keyValue || DEFAULT_SERVICE_KEY

      if (newType === DEFAULT_SERVICE_TYPE)
        void refreshBuiltinModels()
      else
        builtinModels.value = []
    },
    { immediate: true },
  )

  watch(apiKey, async (val) => {
    if (type.value !== DEFAULT_SERVICE_TYPE) {
      await store.set(`openai_key_${type.value}`, val)
    }
  })

  watch(model, async (val) => {
    await store.set(`openai_model_${type.value}`, val)
  })

  const reset = async () => {
    type.value = DEFAULT_SERVICE_TYPE
    temperature.value = DEFAULT_SERVICE_TEMPERATURE
    maxToken.value = DEFAULT_SERVICE_MAX_TOKEN

    model.value = ``
    builtinModels.value = []

    await Promise.all(
      serviceOptions.map(async ({ value }) => {
        await store.remove(`openai_key_${value}`)
        await store.remove(`openai_model_${value}`)
      }),
    )

    if (type.value === DEFAULT_SERVICE_TYPE)
      void refreshBuiltinModels()
  }

  return {
    type,
    endpoint,
    model,
    builtinModels,
    temperature,
    maxToken,
    apiKey,
    reset,
  }
})

export default useAIConfigStore
