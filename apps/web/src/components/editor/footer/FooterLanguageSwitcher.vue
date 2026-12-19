<script setup lang="ts">
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { getLocaleOption, LOCALE_OPTIONS } from '@/i18n/constants'
import { getAppI18n, prefetchLocaleMessages } from '@/i18n/index'
import { useLocaleStore } from '@/stores/locale'

const props = withDefaults(defineProps<{
  variant?: 'icon' | 'list'
}>(), {
  variant: `icon`,
})

const emit = defineEmits<{
  select: []
}>()

const { t } = useI18n()
const localeStore = useLocaleStore()
const { locale } = storeToRefs(localeStore)
const currentLocaleOption = computed(() => getLocaleOption(locale.value))

function prefetchLanguages() {
  void prefetchLocaleMessages(getAppI18n())
}

function selectLocale(value: unknown) {
  if (typeof value !== `string`)
    return
  void localeStore.setLocale(value as typeof locale.value)
  emit(`select`)
}
</script>

<template>
  <div
    v-if="props.variant === 'list'"
    class="py-1"
    @pointerenter="prefetchLanguages"
  >
    <button
      v-for="option in LOCALE_OPTIONS"
      :key="option.value"
      class="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors hover:bg-accent"
      :class="option.value === locale ? 'bg-accent/50 text-foreground' : ''"
      @click="selectLocale(option.value)"
    >
      <span class="inline-flex size-3 shrink-0 items-center justify-center text-[10px] font-semibold leading-none">
        {{ option.shortLabel }}
      </span>
      <span>{{ t(option.labelKey) }}</span>
    </button>
  </div>

  <DropdownMenu v-else>
    <DropdownMenuTrigger as-child>
      <button
        :aria-label="t('footer.chooseLanguage')"
        :title="t('footer.chooseLanguage')"
        class="flex cursor-pointer items-center rounded-md p-1.5 transition-colors hover:bg-accent hover:text-foreground"
        @pointerenter="prefetchLanguages"
        @focus="prefetchLanguages"
      >
        <span class="min-w-3 text-center text-[10px] font-semibold leading-none tracking-wide">
          {{ currentLocaleOption.shortLabel }}
        </span>
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent side="top" :side-offset="8" align="end" class="w-40">
      <DropdownMenuRadioGroup :model-value="locale" @update:model-value="selectLocale">
        <DropdownMenuRadioItem
          v-for="option in LOCALE_OPTIONS"
          :key="option.value"
          :value="option.value"
          class="text-xs"
        >
          {{ t(option.labelKey) }}
        </DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
