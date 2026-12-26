<script setup lang="ts">
import { Keyboard } from '@lucide/vue'
import { formatShortcutLabel } from '@md/shared/configs'
import { computed } from 'vue'
import PanelDialog from '@/components/shared/panel-dialog/PanelDialog.vue'
import { buildKeyboardShortcutCategories } from '@/configs/keyboard-shortcuts'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
}>()

const { t, locale } = useI18n()

const shortcutCategories = computed(() => {
  void locale.value
  return buildKeyboardShortcutCategories()
})

const dialogOpen = computed({
  get: () => props.open,
  set: (val: boolean) => emit(`update:open`, val),
})
</script>

<template>
  <PanelDialog
    v-model:open="dialogOpen"
    :title="t('menu.keyboardShortcuts')"
    :icon="Keyboard"
    size="2xl"
  >
    <div class="space-y-5 overflow-y-auto px-4 py-4 sm:px-6">
      <section
        v-for="category in shortcutCategories"
        :key="category.title"
        class="space-y-2"
      >
        <h3 class="text-sm font-medium text-foreground">
          {{ category.title }}
        </h3>
        <div class="divide-y rounded-lg border">
          <div
            v-for="item in category.items"
            :key="item.label"
            class="flex items-center justify-between gap-4 px-3 py-2.5 text-sm"
          >
            <span class="text-muted-foreground">{{ item.label }}</span>
            <span class="shrink-0 text-xs text-muted-foreground">
              {{ formatShortcutLabel(item.keys, item.join) }}
            </span>
          </div>
        </div>
      </section>
    </div>
  </PanelDialog>
</template>
