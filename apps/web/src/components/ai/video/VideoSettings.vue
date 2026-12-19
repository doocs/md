<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PasswordInput } from '@/components/ui/password-input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { providers } from '@/lib/video/providers'
import { useVideoStore } from '@/stores/aiVideo'

defineProps<{ credentials: boolean }>()
defineEmits<{ done: [] }>()
const { t } = useI18n()
const { settings, preset, speech } = storeToRefs(useVideoStore())
const customModel = ref(false)
watch(() => settings.value.model, (model) => {
  if (model && !providers.ark.models.includes(model))
    customModel.value = true
}, { immediate: true })

function changeEndpoint(config: { endpoint: string, apiKey: string }, value: string | number) {
  if (config.endpoint !== value) {
    config.apiKey = ``
    config.endpoint = String(value).trim()
  }
}

function setDuration(value: unknown) {
  if (typeof value === `string` && value)
    settings.value.duration = Number(value)
}

function setRatio(value: unknown) {
  if (typeof value === `string` && value)
    settings.value.ratio = value
}

function setResolution(value: unknown) {
  if (typeof value === `string` && value)
    settings.value.resolution = value
}

function setModel(value: unknown) {
  if (typeof value === `string` && value)
    settings.value.model = value
}
</script>

<template>
  <div class="space-y-4">
    <div v-if="!credentials" class="space-y-3">
      <div class="space-y-1.5">
        <Label>{{ t('ai.config.modelName') }}</Label>
        <Select :model-value="settings.model" @update:model-value="setModel">
          <SelectTrigger>
            <SelectValue>{{ settings.model }}</SelectValue>
          </SelectTrigger>
          <SelectContent class="z-[250]">
            <SelectItem v-for="model in providers.ark.models" :key="model" :value="model">
              {{ model }}
            </SelectItem>
            <SelectItem v-if="settings.model && !providers.ark.models.includes(settings.model)" :value="settings.model">
              {{ settings.model }}
            </SelectItem>
          </SelectContent>
        </Select>
        <button type="button" class="text-xs text-muted-foreground underline-offset-2 hover:underline" @click="customModel = !customModel">
          {{ t('ai.video.customModel') }}
        </button>
        <Input v-if="customModel" v-model="settings.model" :placeholder="t('ai.video.customModel')" :aria-label="t('ai.video.customModel')" />
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div v-if="preset.durations.length" class="space-y-1.5">
          <Label>{{ t('ai.video.duration') }}</Label>
          <Select :model-value="String(settings.duration)" @update:model-value="setDuration">
            <SelectTrigger>
              <SelectValue>{{ t('ai.video.seconds', { n: settings.duration }) }}</SelectValue>
            </SelectTrigger>
            <SelectContent class="z-[250]">
              <SelectItem v-for="n in preset.durations" :key="n" :value="String(n)">
                {{ t('ai.video.seconds', { n }) }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div v-if="preset.ratios.length" class="space-y-1.5">
          <Label>{{ t('ai.video.ratio') }}</Label>
          <Select :model-value="settings.ratio" @update:model-value="setRatio">
            <SelectTrigger>
              <SelectValue>{{ settings.ratio }}</SelectValue>
            </SelectTrigger>
            <SelectContent class="z-[250]">
              <SelectItem v-for="ratio in preset.ratios" :key="ratio" :value="ratio">
                {{ ratio }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div v-if="preset.resolutions.length" class="space-y-1.5">
          <Label>{{ t('ai.video.resolution') }}</Label>
          <Select :model-value="settings.resolution" @update:model-value="setResolution">
            <SelectTrigger>
              <SelectValue>{{ settings.resolution }}</SelectValue>
            </SelectTrigger>
            <SelectContent class="z-[250]">
              <SelectItem v-for="size in preset.resolutions" :key="size" :value="size">
                {{ size }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
    <template v-else>
      <p class="text-sm text-muted-foreground">
        {{ providers.ark.name }}
      </p>
      <div class="space-y-1.5">
        <Label>{{ t('ai.config.apiEndpoint') }}</Label>
        <Input :model-value="settings.endpoint" type="url" @update:model-value="changeEndpoint(settings, $event)" />
      </div>
      <div class="space-y-1.5">
        <Label>{{ t('ai.config.apiKey') }}</Label>
        <PasswordInput v-model="settings.apiKey" autocomplete="off" />
      </div>
      <h3 class="border-t pt-4 font-semibold">
        {{ t('ai.video.speech') }}
      </h3>
      <div class="space-y-1.5">
        <Label>{{ t('ai.config.apiEndpoint') }}</Label>
        <Input :model-value="speech.endpoint" type="url" @update:model-value="changeEndpoint(speech, $event)" />
      </div>
      <div class="space-y-1.5">
        <Label>{{ t('ai.config.apiKey') }}</Label>
        <PasswordInput v-model="speech.apiKey" autocomplete="off" />
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div class="space-y-1.5">
          <Label>{{ t('ai.config.modelName') }}</Label>
          <Input v-model="speech.model" />
        </div>
        <div class="space-y-1.5">
          <Label>{{ t('ai.video.voice') }}</Label>
          <Input v-model="speech.voice" />
        </div>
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
