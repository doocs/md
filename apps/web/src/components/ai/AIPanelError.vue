<script setup lang="ts">
import { Button } from '@/components/ui/button'
import { retryAIPanelKey } from './retryAIPanel'

defineProps<{
  error?: Error
}>()

const { t } = useI18n()
const retryAIPanel = inject(retryAIPanelKey)
</script>

<template>
  <div
    class="ai-panel-body flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center"
    role="alert"
    data-ai-panel-status="error"
  >
    <p class="text-sm text-muted-foreground">
      {{ t('ai.panel.loadFailed') }}
    </p>
    <Button
      v-if="retryAIPanel"
      type="button"
      variant="outline"
      @click="retryAIPanel"
    >
      {{ t('common.retry') }}
    </Button>
  </div>
</template>
