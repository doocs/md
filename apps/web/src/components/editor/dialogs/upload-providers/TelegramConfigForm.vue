<script setup lang="ts">
import { z } from 'zod'
import { requiredString, toTypedSchema } from '@/lib/form-schema'
import UploadProviderForm from './UploadProviderForm.vue'
import UploadProviderTextField from './UploadProviderTextField.vue'
import { useUploadProviderConfig } from './useUploadProviderConfig'

const { t } = useI18n()
const schema = computed(() => toTypedSchema(z.object({
  token: requiredString(t(`upload.validation.botTokenRequired`)),
  chatId: requiredString(t(`upload.validation.chatIdRequired`)),
})))
const { config, saveConfig } = useUploadProviderConfig(`telegramConfig`, {
  token: ``,
  chatId: ``,
})
</script>

<template>
  <UploadProviderForm :validation-schema="schema" :initial-values="config" @submit="saveConfig">
    <UploadProviderTextField name="token" :label="t('upload.labels.botToken')" :placeholder="t('upload.placeholders.telegramToken')" required />
    <UploadProviderTextField name="chatId" :label="t('upload.labels.chatId')" :placeholder="t('upload.placeholders.telegramChatId')" required />

    <FormItem>
      <Button variant="link" class="p-0 h-auto text-left whitespace-normal" as="a" href="https://github.com/doocs/md/blob/main/docs/telegram-usage.md" target="_blank" rel="noopener noreferrer">
        {{ t('upload.help.telegram') }}
      </Button>
    </FormItem>
  </UploadProviderForm>
</template>
