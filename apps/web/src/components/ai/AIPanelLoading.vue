<script setup lang="ts">
import { Loader2 } from '@lucide/vue'

const { t } = useI18n()
</script>

<template>
  <div
    class="ai-panel-body flex min-h-0 flex-1 flex-col items-center justify-center gap-3"
    role="status"
    aria-live="polite"
    data-ai-panel-status="loading"
  >
    <Loader2 class="size-8 animate-spin text-primary" />
    <p class="text-sm text-muted-foreground">
      {{ t('common.loading') }}
    </p>
  </div>
</template>
