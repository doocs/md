<script setup lang="ts">
import type { VideoJob } from '@/lib/video/queue'
import type { Scene } from '@/stores/aiVideo'
import { Clapperboard, Image as ImageIcon, Loader2, MessageCircle, Plus, Settings, Trash2 } from '@lucide/vue'
import { useObjectUrl } from '@vueuse/core'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { DialogHeader } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { formatLocalDateTime } from '@/i18n/translate'
import { generateAIImage } from '@/lib/ai-image-request'
import { providers, videoEndpoint } from '@/lib/video/providers'
import { planStoryboard } from '@/lib/video/script'
import { useAIConfigStore } from '@/stores/aiConfig'
import { useAIImageConfigStore } from '@/stores/aiImageConfig'
import { scene, useVideoStore } from '@/stores/aiVideo'
import { useEditorStore } from '@/stores/editor'
import { useUIStore } from '@/stores/ui'
import VideoResult from './VideoResult.vue'
import VideoScene from './VideoScene.vue'
import VideoSettings from './VideoSettings.vue'

const { t } = useI18n()
const studio = useVideoStore()
const { shots, settings, output } = storeToRefs(studio)
const ui = useUIStore()
const editor = useEditorStore()
const chat = useAIConfigStore()
const image = useAIImageConfigStore()
const tabs = { studio: `ai.video.studio`, history: `common.history`, export: `common.export` }
const tab = ref<keyof typeof tabs | 'settings'>(studio.progress != null || studio.output ? `export` : `studio`)
const content = ref<HTMLElement>()
const article = ref(``)
const count = ref(3)
const planning = ref(false)
const confirmation = shallowRef<{ message: string, accept: () => void }>()
const ready = computed(() => shots.value.every(studio.ready))
const unsubmitted = computed(() => shots.value.filter(shot => !studio.jobFor(shot) && shot.attachment !== `video`))
const missingFrames = computed(() => unsubmitted.value.filter(shot => !shot.attachment && shot.prompt.trim()))
const movie = useObjectUrl(computed(() => output.value?.video))
const srt = useObjectUrl(computed(() => output.value?.srt ? new Blob([output.value.srt], { type: `text/plain;charset=utf-8` }) : undefined))

function scrollToLast() {
  nextTick(() => content.value?.scrollTo({ top: content.value.scrollHeight }))
}

function add(shot: Scene, reference?: string) {
  tab.value = `studio`
  if (!studio.append(shot, reference)) {
    toast.error(t(`ai.video.limit`))
    return
  }
  scrollToLast()
}

watchEffect(() => {
  if (ui.videoReference && !studio.busy) {
    const { prompt, image } = ui.videoReference
    ui.videoReference = undefined
    add(scene({ prompt, narration: `` }), image)
  }
})

function plan() {
  const accept = () => studio.perform(async (signal) => {
    const next = await planStoryboard(chat, article.value, count.value, settings.value.duration, signal)
    studio.replaceShots(next)
    planning.value = false
  })
  if (shots.value.some(shot => shot.prompt || shot.narration || shot.attachment || shot.jobId))
    confirmation.value = { message: t(`ai.video.replace`), accept }
  else
    accept()
}

function generateFrames() {
  const batch = missingFrames.value
  const { endpoint, apiKey, type, model, size, quality, style } = image
  if (!endpoint || !model) {
    toast.error(t(`ai.video.configRequired`))
    return
  }
  confirmation.value = {
    message: t(`ai.video.confirmFrames`, { n: batch.length }),
    accept: () => studio.perform(async (signal) => {
      for (const shot of batch) {
        signal.throwIfAborted()
        const frame = await generateAIImage({ endpoint, apiKey, type, model, size, quality, style }, shot.prompt, signal)
        studio.attach(shot, frame)
      }
    }),
  }
}

function generate(batch: Scene[]) {
  if (!settings.value.apiKey.trim() || !settings.value.model.trim() || !settings.value.endpoint.trim()) {
    tab.value = `settings`
    toast.error(t(`ai.video.configRequired`))
    return
  }
  try {
    videoEndpoint(settings.value)
  }
  catch {
    tab.value = `settings`
    toast.error(t(`ai.video.invalidEndpoint`))
    return
  }
  if (batch.some(item => item.attachment && !studio.media.has(item.id))) {
    toast.error(t(`ai.video.missing`))
    return
  }
  confirmation.value = {
    message: t(`ai.video.confirm`, { provider: studio.preset.name, n: batch.length }),
    accept: () => batch.forEach(studio.submit),
  }
}

function compose() {
  const n = studio.voiceover ? shots.value.filter(item => item.narration.trim()).length : 0
  if (n && !studio.speech.apiKey.trim()) {
    tab.value = `settings`
    toast.error(t(`ai.video.configRequired`))
    return
  }
  const accept = () => studio.perform(studio.render)
  if (n)
    confirmation.value = { message: t(`ai.video.confirmSpeech`, { n }), accept }
  else
    accept()
}

function drop(job: VideoJob) {
  confirmation.value = { message: t(`ai.video.deleteJob`), accept: () => studio.dropJob(job) }
}

function removeShot(shot: Scene) {
  confirmation.value = {
    message: t(`ai.video.removeShot`),
    accept: () => {
      studio.media.delete(shot.id)
      shots.value = shots.value.filter(item => item.id !== shot.id)
      if (!shots.value.length)
        shots.value.push(scene())
    },
  }
}
</script>

<template>
  <div class="video-panel flex min-h-0 flex-1 flex-col gap-3 text-sm">
    <DialogHeader class="shrink-0 space-y-1 flex flex-col items-start pr-8">
      <div class="flex flex-wrap items-center gap-1 max-sm:[&>button]:size-8">
        <p aria-hidden="true" class="text-lg font-semibold leading-none tracking-tight">
          {{ t('ai.video.title') }}
        </p>
        <Button
          :title="tab === 'settings' ? t('ai.video.title') : t('ai.image.configParams')"
          :aria-label="tab === 'settings' ? t('ai.video.title') : t('ai.image.configParams')"
          variant="ghost"
          size="icon"
          @click="tab = tab === 'settings' ? 'studio' : 'settings'"
        >
          <Clapperboard v-if="tab === 'settings'" class="size-4" />
          <Settings v-else class="size-4" />
        </Button>
        <Button
          :title="t('ai.chat.title')"
          :aria-label="t('ai.chat.title')"
          variant="ghost"
          size="icon"
          @click="ui.toggleAIDialog(true)"
        >
          <MessageCircle class="size-4" />
        </Button>
        <Button
          :title="t('ai.image.title')"
          :aria-label="t('ai.image.title')"
          variant="ghost"
          size="icon"
          @click="ui.toggleAIImageDialog(true)"
        >
          <ImageIcon class="size-4" />
        </Button>
      </div>
      <p aria-hidden="true" class="text-sm text-muted-foreground">
        {{ t('ai.video.description') }}
      </p>
    </DialogHeader>
    <nav class="flex gap-1 rounded-lg bg-muted p-1">
      <Button
        v-for="(label, key) in tabs" :key="key" size="sm" variant="ghost" :aria-pressed="tab === key"
        class="h-auto min-w-0 flex-1 whitespace-normal px-1 py-1.5 text-xs sm:text-sm"
        :class="tab === key ? 'bg-background shadow-sm' : 'text-muted-foreground'" @click="tab = key"
      >
        {{ t(label) }}{{ key === 'history' && studio.jobs.length ? ` (${studio.jobs.length})` : '' }}
      </Button>
    </nav>
    <div :key="tab" ref="content" class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-1">
      <fieldset :disabled="studio.busy" class="min-w-0 space-y-4">
        <VideoSettings v-if="tab === 'studio' || tab === 'settings'" :credentials="tab === 'settings'" @done="tab = 'studio'" />
        <template v-if="tab === 'studio'">
          <div class="rounded-lg bg-muted/60 p-3">
            <button type="button" class="flex w-full items-center justify-between gap-2 font-medium" :aria-expanded="planning" @click="planning = !planning">
              {{ t('ai.video.article') }}
              <span class="text-xs text-muted-foreground">{{ t(planning ? 'common.collapse' : 'common.expand') }}</span>
            </button>
            <div v-if="planning" class="mt-3 space-y-2">
              <p class="text-xs text-muted-foreground">
                {{ t('ai.video.planHint') }}
              </p>
              <Textarea v-model="article" maxlength="20000" :placeholder="t('ai.video.source')" :aria-label="t('ai.video.source')" />
              <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div class="flex flex-wrap items-center gap-2">
                  <Button v-if="editor.getSelection()" size="xs" variant="outline" @click="article = editor.getSelection()">
                    {{ t('ai.video.selection') }}
                  </Button>
                  <Button size="xs" variant="outline" @click="article = editor.getContent()">
                    {{ t('ai.chat.quoteFullText') }}
                  </Button>
                </div>
                <div class="flex items-center gap-2 sm:ml-auto">
                  <div class="shot-count">
                    <span>{{ t('ai.video.count') }}</span>
                    <select v-model.number="count" :aria-label="t('ai.video.count')">
                      <option v-for="n in 12" :key="n" :value="n">
                        {{ n }}
                      </option>
                    </select>
                  </div>
                  <Button size="sm" class="shrink-0" :disabled="!article.trim() || article.length > 20000" @click="plan">
                    {{ t('ai.video.plan') }}
                  </Button>
                </div>
              </div>
              <p class="text-right text-xs" :class="{ 'text-destructive': article.length > 20000 }">
                {{ article.length }} / 20000
              </p>
            </div>
          </div>
          <VideoScene v-for="(shot, index) in shots" :key="shot.id" v-model="shots[index]" :index="index" @generate="generate([$event])" @remove="removeShot(shot)" />
          <Button variant="outline" class="w-full border-dashed" :disabled="shots.length >= 12" @click="shots.push(scene()); scrollToLast()">
            <Plus class="mr-1 size-4" />{{ t('ai.video.addShot') }}
          </Button>
        </template>
        <template v-else-if="tab === 'history'">
          <p class="text-muted-foreground">
            {{ t(studio.jobs.length ? 'ai.video.background' : 'ai.video.empty') }}
          </p>
          <article v-for="job in studio.jobs" :key="job.id" class="space-y-2 rounded-xl border p-3">
            <div class="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span class="break-all">{{ providers[job.request.provider]?.name ?? providers.ark.name }} · {{ job.request.model }} · {{ formatLocalDateTime(job.created) }}</span>
              <Button size="xs" variant="ghost" :disabled="job.status === 'submitting'" :aria-label="t('common.delete')" @click="drop(job)">
                <Trash2 class="size-4" />
              </Button>
            </div>
            <p class="line-clamp-3 break-words">
              {{ job.request.prompt }}
            </p>
            <VideoResult :job="job" />
            <div class="flex flex-wrap gap-2">
              <Button size="xs" variant="outline" @click="add({ ...scene(), prompt: job.request.prompt })">
                {{ t('ai.video.reuse') }}
              </Button>
              <Button v-if="job.url" size="xs" variant="outline" @click="add({ ...scene(), prompt: job.request.prompt, jobId: job.id })">
                {{ t('ai.video.useClip') }}
              </Button>
            </div>
          </article>
        </template>
        <template v-else-if="tab === 'export'">
          <p class="text-muted-foreground">
            {{ t(ready ? 'ai.video.composeHint' : 'ai.video.notReady') }}
          </p>
          <div class="flex flex-wrap gap-5">
            <label class="flex items-center gap-2"><input v-model="studio.voiceover" type="checkbox">{{ t('ai.video.voiceover') }}</label>
            <label class="flex items-center gap-2"><input v-model="studio.subtitles" type="checkbox">{{ t('ai.video.subtitles') }}</label>
          </div>
          <Button :disabled="!ready" class="w-full" @click="compose">
            {{ t('ai.video.compose') }}
          </Button>
          <template v-if="output">
            <h3 class="font-medium">
              {{ t('ai.video.lastExport') }}
            </h3>
            <video :src="movie" controls playsinline class="max-h-72 w-full rounded-lg bg-black" />
            <div class="flex flex-wrap gap-3">
              <Button as-child>
                <a :href="movie" :download="output.video.type.includes('mp4') ? 'movie.mp4' : 'movie.webm'">{{ t('common.download') }}</a>
              </Button>
              <Button v-if="srt" as-child variant="outline">
                <a :href="srt" download="movie.srt">{{ t('ai.video.downloadSrt') }}</a>
              </Button>
            </div>
          </template>
        </template>
      </fieldset>
    </div>
    <footer v-if="studio.busy" class="flex items-center gap-3 border-t pt-3" role="status">
      <Loader2 class="size-4 animate-spin" />
      <progress v-if="studio.progress != null" class="min-w-0 flex-1" max="1" :value="studio.progress" />
      <span v-else>{{ t('common.processing') }}</span>
      <Button variant="outline" size="sm" @click="studio.cancel">
        {{ t('common.cancel') }}
      </Button>
    </footer>
    <footer v-else-if="tab === 'studio'" class="flex flex-wrap items-center justify-end gap-2 border-t pt-3">
      <Button v-if="ready" class="w-full" @click="tab = 'export'">
        {{ t('common.export') }}
      </Button>
      <template v-else-if="unsubmitted.length">
        <Button v-if="missingFrames.length" variant="outline" class="grow whitespace-normal" @click="generateFrames">
          {{ t('ai.video.frames', { n: missingFrames.length }) }}
        </Button>
        <Button class="grow whitespace-normal" :disabled="unsubmitted.some(item => !item.prompt.trim())" @click="generate(unsubmitted)">
          {{ t('ai.video.submit', { n: unsubmitted.length }) }}
        </Button>
      </template>
      <Button v-else variant="outline" class="w-full" @click="tab = 'history'">
        {{ t('common.history') }}
      </Button>
    </footer>
    <AlertDialog :open="!!confirmation" @update:open="confirmation = undefined">
      <AlertDialogContent class="z-250" overlay-class="z-240">
        <AlertDialogHeader>
          <AlertDialogTitle>{{ t('ai.video.title') }}</AlertDialogTitle>
          <AlertDialogDescription>{{ confirmation?.message }}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{{ t('common.cancel') }}</AlertDialogCancel>
          <Button @click="confirmation?.accept(); confirmation = undefined">
            {{ t('common.confirm') }}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<style scoped>
.video-panel select {
  display: inline-block;
  min-width: 4rem;
  padding: 0 0.5rem;
  background: hsl(var(--background));
  border: 1px solid hsl(var(--input));
  border-radius: 0.375rem;
  color: hsl(var(--foreground));
}
.video-panel .shot-count {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 0.5rem;
  white-space: nowrap;
}
.video-panel .shot-count > span {
  display: inline;
  flex: none;
  white-space: nowrap;
  word-break: keep-all;
}
.video-panel .shot-count > select {
  width: 4rem;
  height: 2rem;
  flex: none;
}
</style>
