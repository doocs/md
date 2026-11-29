<script setup lang="ts">
import { Info } from '@lucide/vue'
import { DEFAULT_SERVICE_TYPE } from '@md/shared/constants'
import AIModelPicker from '@/components/ai/AIModelPicker.vue'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { PasswordInput } from '@/components/ui/password-input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { buildAIHeaders, resolveEndpointUrl, useAIFetch } from '@/composables/useAIFetch'
import { useDiscoverAIModels } from '@/composables/useDiscoverAIModels'
import { useLocalizedAIServiceOptions } from '@/composables/useLocalizedAIServices'
import { buildImageGenerationBody, imageQualityOptions, imageSizeOptions, supportsImageStyle } from '@/lib/ai-image-request'
import useAIImageConfigStore from '@/stores/aiImageConfig'

const emit = defineEmits([`saved`])

const AIImageConfigStore = useAIImageConfigStore()
const { type, endpoint, model, apiKey, size, quality, style } = storeToRefs(AIImageConfigStore)
const { t } = useI18n()

const { loading, fetchJSON } = useAIFetch()
const testResult = ref(``)
const {
  discoveredModels,
  discovering,
  canDiscover,
  discover,
  resetDiscovered,
} = useDiscoverAIModels({
  endpoint,
  apiKey,
  serviceType: type,
  kind: `image`,
})
const localizedAIServices = useLocalizedAIServiceOptions()

const currentService = computed(
  () => localizedAIServices.value.imageServiceOptions.find(s => s.value === type.value)
    || localizedAIServices.value.imageServiceOptions[0],
)

watch(type, () => {
  testResult.value = ``
})

watch(model, () => {
  testResult.value = ``
})

watch(endpoint, () => {
  testResult.value = ``
})

function saveConfig() {
  if (!endpoint.value.trim() || !model.value.trim()) {
    testResult.value = t('ai.imageConfig.incompleteConfig')
    return
  }

  if (type.value !== DEFAULT_SERVICE_TYPE && !apiKey.value.trim()) {
    testResult.value = t('ai.imageConfig.apiKeyRequired')
    return
  }

  try {
    void new URL(endpoint.value)
  }
  catch {
    testResult.value = t('ai.imageConfig.invalidEndpoint')
    return
  }

  testResult.value = t('ai.imageConfig.saved')
  emit(`saved`)
}

function clearConfig() {
  resetDiscovered()
  AIImageConfigStore.reset()
  testResult.value = t('ai.imageConfig.cleared')
}

async function testConnection() {
  testResult.value = ``
  loading.value = true

  const headers = buildAIHeaders(apiKey.value, type.value)

  try {
    const url = resolveEndpointUrl(endpoint.value, `image`)

    const payload = buildImageGenerationBody({
      model: model.value,
      prompt: `test connection`,
      size: size.value,
      quality: quality.value,
      style: style.value,
    })

    const res = await fetchJSON(url, headers, payload)

    if (res.ok) {
      testResult.value = t('ai.imageConfig.connectionSuccess')
    }
    else {
      testResult.value = t('ai.imageConfig.connectionFailed', { message: `${res.status} ${res.errorText}` })
    }
  }
  catch (error) {
    testResult.value = t('ai.imageConfig.connectionFailed', { message: (error as Error).message })
  }
  finally {
    loading.value = false
  }
}

async function discoverModels() {
  testResult.value = ``
  const message = await discover()
  if (message)
    testResult.value = message
}

const sizeOptions = computed(() => imageSizeOptions(model.value).map(option => ({
  value: option.value,
  label: option.labelKey ? t(option.labelKey) : option.value,
})))

const qualityOptions = computed(() => imageQualityOptions(model.value).map(option => ({
  value: option.value,
  label: t(option.labelKey),
})))

const showImageStyle = computed(() => supportsImageStyle(model.value))

const styleOptions = computed(() => [
  { label: t('ai.imageConfig.styleNatural'), value: `natural` },
  { label: t('ai.imageConfig.styleVivid'), value: `vivid` },
])
</script>

<template>
  <div class="space-y-4 max-w-full">
    <div class="font-medium">
      {{ t('ai.imageConfig.title') }}
    </div>

    <div>
      <Label class="mb-1 block text-sm font-medium">{{ t('ai.imageConfig.provider') }}</Label>
      <Select v-model="type">
        <SelectTrigger class="w-full">
          <SelectValue>
            {{ currentService.label }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="option in localizedAIServices.imageServiceOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div>
      <Label class="mb-1 block text-sm font-medium">{{ t('ai.imageConfig.apiEndpoint') }}</Label>
      <input
        v-model="endpoint"
        type="url"
        class="w-full mt-1 rounded-md border bg-background p-2 transition-colors focus:border-primary focus:ring-2 focus:ring-primary"
        :placeholder="t('ai.imageConfig.apiEndpointPlaceholder')"
        :readonly="type !== 'custom'"
      >
    </div>

    <div v-if="type !== 'default'">
      <Label class="mb-1 block text-sm font-medium">{{ t('ai.imageConfig.apiKey') }}</Label>
      <PasswordInput
        v-model="apiKey"
        class="w-full mt-1 focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
        :placeholder="t('ai.imageConfig.apiKeyPlaceholder')"
      />
    </div>

    <div>
      <Label class="mb-1 block text-sm font-medium">{{ t('ai.imageConfig.model') }}</Label>
      <AIModelPicker
        v-model="model"
        :preset-models="currentService.models"
        :discovered-models="discoveredModels"
        :placeholder="t('ai.imageConfig.modelPlaceholder')"
        :select-placeholder="t('ai.imageConfig.selectModel')"
        :discover-label="t('ai.imageConfig.discoverModels')"
        :discovering-label="t('ai.imageConfig.discoveringModels')"
        :need-config-label="t('ai.imageConfig.discoverModelsNeedConfig')"
        :discovering="discovering"
        :can-discover="canDiscover"
        :show-discover="type !== DEFAULT_SERVICE_TYPE"
        @discover="discoverModels"
      />
    </div>

    <div>
      <Label class="mb-1 block text-sm font-medium">{{ t('ai.imageConfig.imageSize') }}</Label>
      <Select v-model="size">
        <SelectTrigger class="w-full">
          <SelectValue>
            {{ sizeOptions.find(opt => opt.value === size)?.label || size }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="option in sizeOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div v-if="qualityOptions.length > 0">
      <Label class="mb-1 block text-sm font-medium">{{ t('ai.imageConfig.imageQuality') }}</Label>
      <Select v-model="quality">
        <SelectTrigger class="w-full">
          <SelectValue>
            {{ qualityOptions.find(opt => opt.value === quality)?.label || quality }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="option in qualityOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div v-if="showImageStyle">
      <Label class="mb-1 block text-sm font-medium">{{ t('ai.imageConfig.imageStyle') }}</Label>
      <Select v-model="style">
        <SelectTrigger class="w-full">
          <SelectValue>
            {{ styleOptions.find(opt => opt.value === style)?.label || style }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="option in styleOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div v-if="type === 'default'" class="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-md text-sm">
      <Info class="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
      <div class="text-blue-700 dark:text-blue-300">
        <p class="font-medium">
          {{ t('ai.imageConfig.defaultServiceTitle') }}
        </p>
        <p>{{ t('ai.imageConfig.defaultServiceDesc') }}</p>
      </div>
    </div>

    <div v-else-if="type === 'custom'" class="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-950/30 rounded-md text-sm">
      <Info class="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
      <div class="text-orange-700 dark:text-orange-300">
        <p class="font-medium">
          {{ t('ai.imageConfig.customServiceTitle') }}
        </p>
        <p>{{ t('ai.imageConfig.customServiceDesc') }}</p>
        <p class="mt-1 text-xs">
          {{ t('ai.imageConfig.endpointExample') }}
        </p>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <Button
        type="button"
        class="flex-1 min-w-[100px]"
        @click="saveConfig"
      >
        {{ t('ai.imageConfig.saveConfig') }}
      </Button>
      <Button
        variant="outline"
        type="button"
        class="flex-1 min-w-[80px]"
        @click="clearConfig"
      >
        {{ t('common.clear') }}
      </Button>
      <Button
        size="sm"
        variant="outline"
        class="flex-1 min-w-[100px]"
        :disabled="loading"
        @click="testConnection"
      >
        {{ loading ? t('common.testing') : t('common.testConnection') }}
      </Button>
    </div>

    <div v-if="testResult" class="mt-1 text-xs text-gray-500">
      {{ testResult }}
    </div>
  </div>
</template>
