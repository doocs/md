<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { providers } from '@/lib/video/providers'
import { useVideoStore } from '@/stores/aiVideo'

defineProps<{ credentials: boolean }>()
defineEmits<{ done: [] }>()
const { t } = useI18n()
const { services, settings, preset, speech, provider } = storeToRefs(useVideoStore())

function changeEndpoint(config: { endpoint: string, apiKey: string }, value: string | number) {
  if (config.endpoint !== value) {
    config.apiKey = ``
    config.endpoint = String(value).trim()
  }
}
</script>

<template>
  <div class="space-y-4">
    <div class="grid grid-cols-2 gap-3">
      <label>
        {{ t('ai.video.config') }}
        <select v-model="services.provider">
          <option v-for="(service, key) in providers" :key="key" :value="key">
            {{ key === 'custom' ? t('ai.video.custom') : service.name }}
          </option>
        </select>
      </label>
      <label>
        {{ t('ai.config.modelName') }}
        <Input :key="provider" v-model="settings.model" list="video-models" :placeholder="t('ai.config.modelPlaceholder')" />
        <datalist id="video-models">
          <option v-for="model in preset.models" :key="model" :value="model" />
        </datalist>
      </label>
    </div>
    <div v-if="!credentials" class="flex flex-wrap gap-3">
      <label v-if="preset.durations.length" class="flex-1">
        {{ t('ai.video.duration') }}
        <select v-model="settings.duration">
          <option v-for="n in preset.durations" :key="n" :value="n">
            {{ t('ai.video.seconds', { n }) }}
          </option>
        </select>
      </label>
      <label v-if="preset.ratios.length" class="flex-1">
        {{ t('ai.video.ratio') }}
        <select v-model="settings.ratio">
          <option v-for="ratio in preset.ratios" :key="ratio" :value="ratio">
            {{ ratio }}
          </option>
        </select>
      </label>
      <label v-if="preset.resolutions.length" class="flex-1">
        {{ t('ai.video.resolution') }}
        <select v-model="settings.resolution">
          <option v-for="size in preset.resolutions" :key="size" :value="size">
            {{ size }}
          </option>
        </select>
      </label>
    </div>
    <template v-else>
      <div :key="provider" class="space-y-3">
        <label>
          {{ t('ai.config.apiEndpoint') }}
          <Input :model-value="settings.endpoint" type="url" @update:model-value="changeEndpoint(settings, $event)" />
        </label>
        <label>
          {{ t('ai.config.apiKey') }} {{ provider === 'kling' ? '(JWT)' : '' }}
          <Input v-model="settings.apiKey" type="password" autocomplete="off" />
        </label>
      </div>
      <h3 class="border-t pt-4 font-semibold">
        {{ t('ai.video.speech') }}
      </h3>
      <label>
        {{ t('ai.config.apiEndpoint') }}
        <Input :model-value="speech.endpoint" type="url" @update:model-value="changeEndpoint(speech, $event)" />
      </label>
      <label>
        {{ t('ai.config.apiKey') }}
        <Input v-model="speech.apiKey" type="password" autocomplete="off" />
      </label>
      <div class="grid grid-cols-2 gap-3">
        <label>{{ t('ai.config.modelName') }}<Input v-model="speech.model" /></label>
        <label>{{ t('ai.video.voice') }}<Input v-model="speech.voice" /></label>
      </div>
      <p class="text-xs text-muted-foreground">
        {{ t('ai.video.configHint') }}
      </p>
      <Button class="w-full" @click="$emit('done')">
        {{ t('common.done') }}
      </Button>
    </template>
  </div>
</template>
