<script setup lang="ts">
import { z } from 'zod'
import { optionalString, requiredString, toTypedSchema } from '@/lib/form-schema'
import UploadProviderForm from './UploadProviderForm.vue'
import UploadProviderSwitchField from './UploadProviderSwitchField.vue'
import UploadProviderTextField from './UploadProviderTextField.vue'
import { useUploadProviderConfig } from './useUploadProviderConfig'

const { t } = useI18n()
const schema = computed(() => toTypedSchema(z.object({
  endpoint: optionalString(),
  region: requiredString(t(`upload.validation.regionRequired`)),
  bucket: requiredString(t(`upload.validation.bucketRequired`)),
  accessKeyId: requiredString(t(`upload.validation.accessKeyIdRequired`)),
  accessKeySecret: requiredString(t(`upload.validation.secretAccessKeyRequired`)),
  path: optionalString(),
  cdnHost: optionalString(),
  pathStyle: z.boolean().optional(),
})))
const { config, saveConfig } = useUploadProviderConfig(`s3Config`, {
  endpoint: ``,
  region: ``,
  bucket: ``,
  accessKeyId: ``,
  accessKeySecret: ``,
  path: ``,
  cdnHost: ``,
  pathStyle: false,
})
</script>

<template>
  <UploadProviderForm :validation-schema="schema" :initial-values="config" @submit="saveConfig">
    <UploadProviderTextField name="endpoint" :label="t('upload.labels.endpoint')" :placeholder="t('upload.placeholders.s3Endpoint')" />
    <UploadProviderTextField name="region" :label="t('upload.labels.region')" :placeholder="t('upload.placeholders.s3Region')" required />
    <UploadProviderTextField name="bucket" :label="t('upload.labels.bucket')" :placeholder="t('upload.placeholders.s3Bucket')" required />
    <UploadProviderTextField name="accessKeyId" :label="t('upload.labels.accessKeyId')" :placeholder="t('upload.placeholders.s3AccessKeyId')" required />
    <UploadProviderTextField name="accessKeySecret" :label="t('upload.labels.accessKeySecret')" type="password" :placeholder="t('upload.placeholders.s3AccessKeySecret')" required />
    <UploadProviderTextField name="path" :label="t('upload.labels.storagePath')" :placeholder="t('upload.placeholders.storagePathRoot')" />
    <UploadProviderTextField name="cdnHost" :label="t('upload.labels.customDomain')" :placeholder="t('upload.placeholders.customDomain')" />
    <UploadProviderSwitchField name="pathStyle" :label="t('upload.labels.pathStyle')" />
  </UploadProviderForm>
</template>
