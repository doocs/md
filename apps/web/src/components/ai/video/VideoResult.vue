<script setup lang="ts">
import type { VideoJob } from '@/lib/video/queue'
import { useObjectUrl } from '@vueuse/core'
import { Button } from '@/components/ui/button'
import { copyPlain } from '@/lib/browser/clipboard'
import { videoErrorText } from '@/lib/video/queue'
import { useVideoStore } from '@/stores/aiVideo'
import { useEditorStore } from '@/stores/editor'
import { useUIStore } from '@/stores/ui'

const props = defineProps<{ job: VideoJob }>()
const studio = useVideoStore()
const editor = useEditorStore()
const ui = useUIStore()
const { t } = useI18n()
const preview = shallowRef<Blob>()
const previewUrl = useObjectUrl(preview)
const publicUrl = computed(() => {
  const { url } = props.job
  if (!url || !/^https?:\/\//i.test(url))
    return ``
  return new URL(url).href
})
const errorText = computed(() => props.job.error ? videoErrorText(new Error(props.job.error), t) : ``)

function save(href: string, name: string) {
  const link = document.createElement(`a`)
  link.href = href
  link.download = name
  link.rel = `noopener noreferrer`
  link.click()
}

function load(download: boolean) {
  const name = `video-${props.job.created}.mp4`
  // Ark result hosts send Content-Disposition but omit CORS, so a blob fetch fails while a direct link still downloads.
  if (download && publicUrl.value) {
    save(publicUrl.value, name)
    return
  }
  studio.perform(async (signal) => {
    const blob = preview.value ?? await studio.getClip(props.job, signal)
    preview.value = blob
    if (download) {
      await nextTick()
      save(previewUrl.value!, `video-${props.job.created}.${blob.type.includes(`webm`) ? `webm` : `mp4`}`)
    }
  })
}

async function copy() {
  try {
    await copyPlain(publicUrl.value)
    toast.success(t(`common.copied`))
  }
  catch {
    toast.error(t(`common.copyFailed`))
  }
}

function insert() {
  const view = editor.editor
  if (!view)
    return
  const pos = view.state.selection.main.to
  const text = `\n[${t(`ai.video.link`)}](<${publicUrl.value}>)\n`
  view.dispatch({ changes: { from: pos, insert: text }, selection: { anchor: pos + text.length } })
  ui.closeAIPanel()
}
</script>

<template>
  <div class="space-y-2 text-xs">
    <div class="flex flex-wrap items-center gap-2" role="status">
      <span :class="job.status === 'failed' ? 'text-destructive' : 'text-muted-foreground'">{{ t(`ai.video.${job.status}`) }}</span>
      <template v-if="job.status === 'pending'">
        <progress class="w-24" max="100" :value="job.progress" />
        <span v-if="job.progress != null">{{ job.progress }}%</span>
        <Button variant="outline" size="xs" @click="studio.pause(job)">
          {{ t('ai.video.pause') }}
        </Button>
      </template>
      <Button v-if="job.status === 'paused'" variant="outline" size="xs" @click="studio.resume(job)">
        {{ t('ai.video.resume') }}
      </Button>
      <span v-if="errorText" class="break-all text-destructive">
        {{ errorText }}
      </span>
    </div>
    <template v-if="job.status === 'succeeded'">
      <video v-if="publicUrl || previewUrl" :src="previewUrl || publicUrl" class="max-h-56 w-full rounded-lg bg-black" controls playsinline preload="none" />
      <div class="flex flex-wrap gap-1">
        <Button v-if="!previewUrl && !publicUrl" size="xs" variant="secondary" @click="load(false)">
          {{ t('common.preview') }}
        </Button>
        <Button size="xs" variant="secondary" @click="load(true)">
          {{ t('common.download') }}
        </Button>
        <template v-if="publicUrl">
          <Button size="xs" variant="ghost" @click="copy">
            {{ t('common.copy') }}
          </Button>
          <Button size="xs" variant="ghost" @click="insert">
            {{ t('ai.video.insert') }}
          </Button>
        </template>
      </div>
      <p class="text-muted-foreground">
        {{ t('ai.video.expiry') }}
      </p>
    </template>
  </div>
</template>
