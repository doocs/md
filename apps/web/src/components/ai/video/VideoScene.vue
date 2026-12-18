<script setup lang="ts">
import type { Scene } from '@/stores/aiVideo'
import { ChevronDown, ChevronUp, Film, ImagePlus, Link, Sparkles, Trash2, X } from '@lucide/vue'
import { useObjectUrl } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { optimizePrompt } from '@/lib/video/script'
import { useAIConfigStore } from '@/stores/aiConfig'
import { useVideoStore } from '@/stores/aiVideo'
import VideoResult from './VideoResult.vue'

const props = defineProps<{ index: number }>()
defineEmits<{ generate: [shot: Scene], remove: [] }>()
const shot = defineModel<Scene>({ required: true })
const studio = useVideoStore()
const chat = useAIConfigStore()
const { t } = useI18n()
const imageInput = ref<HTMLInputElement>()
const videoInput = ref<HTMLInputElement>()
const showUrl = ref(false)
const imageUrl = ref(``)
const job = computed(() => studio.jobFor(shot.value))
const media = computed(() => studio.media.get(shot.value.id))
const clip = useObjectUrl(computed(() => media.value instanceof File ? media.value : undefined))

function move(delta: number) {
  const target = props.index + delta
  const [item] = studio.shots.splice(props.index, 1)
  studio.shots.splice(target, 0, item)
}

function selectFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ``
  if (!file)
    return
  if ([`video/mp4`, `video/webm`].includes(file.type) && file.size <= 100 * 1024 * 1024) {
    studio.attach(shot.value, file)
    return
  }
  if (![`image/jpeg`, `image/png`, `image/webp`].includes(file.type) || file.size > 10 * 1024 * 1024) {
    toast.error(t(`ai.video.invalidFile`))
    return
  }
  const reader = new FileReader()
  const current = shot.value
  reader.onload = () => {
    if (studio.shots.includes(current))
      studio.attach(current, String(reader.result))
  }
  reader.onerror = () => toast.error(t(`ai.video.invalidFile`))
  reader.readAsDataURL(file)
}

function useUrl() {
  try {
    const url = new URL(imageUrl.value)
    if (url.protocol !== `https:` || url.username || url.password)
      throw new Error()
    studio.attach(shot.value, url.href)
    showUrl.value = false
    imageUrl.value = ``
  }
  catch {
    toast.error(t(`ai.video.invalidFile`))
  }
}

function optimize() {
  const current = shot.value
  studio.perform(async (signal) => {
    current.prompt = await optimizePrompt(chat, current.prompt, signal)
  })
}
</script>

<template>
  <section class="space-y-3 rounded-xl border bg-card p-3">
    <header class="flex items-center gap-1">
      <h3 class="mr-auto font-semibold">
        {{ t('ai.video.shot', { n: index + 1 }) }}
      </h3>
      <Button size="xs" variant="ghost" :disabled="index === 0" :aria-label="t('ai.video.moveUp')" @click="move(-1)">
        <ChevronUp class="size-4" />
      </Button>
      <Button size="xs" variant="ghost" :disabled="index === studio.shots.length - 1" :aria-label="t('ai.video.moveDown')" @click="move(1)">
        <ChevronDown class="size-4" />
      </Button>
      <Button size="xs" variant="ghost" :aria-label="t('common.delete')" @click="$emit('remove')">
        <Trash2 class="size-4" />
      </Button>
    </header>
    <div v-if="shot.attachment && (media || !job || job.status === 'failed')" class="flex items-center gap-2">
      <img v-if="typeof media === 'string'" :src="media" referrerpolicy="no-referrer" class="size-20 rounded-md object-contain" :alt="t('ai.video.image')">
      <video v-else-if="clip" :src="clip" controls playsinline class="max-h-52 min-w-0 flex-1 rounded-md bg-black" />
      <span v-else class="text-xs text-destructive">{{ t('ai.video.missing') }}</span>
      <Button variant="ghost" size="xs" :aria-label="t('ai.video.removeMedia')" @click="studio.attach(shot)">
        <X class="size-4" />
      </Button>
    </div>
    <template v-if="!clip">
      <Textarea
        v-model="shot.prompt" data-ai-panel-input class="min-h-16 resize-y" rows="2" maxlength="2000"
        :placeholder="t('ai.video.prompt')" :aria-label="t('ai.image.prompt')"
      />
      <div class="flex flex-wrap gap-1">
        <input ref="imageInput" hidden type="file" accept="image/jpeg,image/png,image/webp" @change="selectFile">
        <input ref="videoInput" hidden type="file" accept="video/mp4,video/webm" @change="selectFile">
        <Button size="xs" variant="secondary" @click="imageInput?.click()">
          <ImagePlus class="mr-1 size-3.5" />{{ t('ai.video.image') }}
        </Button>
        <Button size="xs" variant="secondary" :aria-label="t('ai.video.imageUrl')" :title="t('ai.video.imageUrl')" @click="showUrl = !showUrl">
          <Link class="size-3.5" />
        </Button>
        <Button size="xs" variant="secondary" @click="videoInput?.click()">
          <Film class="mr-1 size-3.5" />{{ t('ai.video.localClip') }}
        </Button>
        <Button size="xs" variant="ghost" :disabled="!shot.prompt.trim()" @click="optimize">
          <Sparkles class="mr-1 size-3.5" />{{ t('ai.video.optimize') }}
        </Button>
        <Button v-if="job && ['failed', 'succeeded'].includes(job.status)" size="xs" variant="outline" :disabled="!shot.prompt.trim()" @click="$emit('generate', shot)">
          {{ t(job.status === 'failed' ? 'common.retry' : 'ai.chat.regenerate') }}
        </Button>
      </div>
      <div v-if="showUrl" class="flex items-center gap-2">
        <Input v-model="imageUrl" type="url" placeholder="https://" :aria-label="t('ai.video.imageUrl')" @keydown.enter.prevent="useUrl" />
        <Button size="sm" @click="useUrl">
          {{ t('common.apply') }}
        </Button>
      </div>
    </template>
    <Textarea v-model="shot.narration" class="min-h-10 resize-y" rows="1" maxlength="4096" :aria-label="t('ai.video.narration')" :placeholder="t('ai.video.narration')" />
    <VideoResult v-if="job" :key="job.id" :job="job" />
  </section>
</template>
