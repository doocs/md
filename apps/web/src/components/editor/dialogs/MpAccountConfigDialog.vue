<script setup lang="ts">
import type { GenericObject } from 'vee-validate'
import type { MpAccount } from '@/stores/mpAccounts'
import { Field, Form } from 'vee-validate'
import { z } from 'zod'
import { optionalString, requiredString, toTypedSchema } from '@/lib/form-schema'

const props = defineProps<{
  open: boolean
  /** null = create; string = edit account id */
  accountId: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'saved': []
}>()

const { t } = useI18n()

const mpAccountsStore = useMpAccountsStore()

const isEditing = computed(() => props.accountId !== null)

const editingAccount = computed<MpAccount | null>(() => {
  if (!props.accountId)
    return null
  return (mpAccountsStore.accounts as MpAccount[]).find(a => a.id === props.accountId) ?? null
})

/** Re-init vee-validate Form when key changes */
const formKey = computed(() => `${props.accountId ?? `new`}-${props.open}`)

const initialValues = computed(() => {
  const acc = editingAccount.value
  if (!acc) {
    return { mpId: ``, name: ``, logo: ``, desc: ``, serviceType: `1`, verify: `0` }
  }
  return {
    mpId: acc.mpId,
    name: acc.name,
    logo: acc.logo,
    desc: acc.desc,
    serviceType: acc.serviceType,
    verify: acc.verify,
  }
})

const schema = computed(() => z.object({
  mpId: requiredString(t(`mpAccount.errors.mpIdRequired`)),
  name: requiredString(t(`mpAccount.errors.nameRequired`)),
  logo: z.string().refine((value) => {
    const trimmed = value.trim()
    return trimmed === `` || z.url().safeParse(trimmed).success
  }, t(`mpAccount.errors.logoInvalid`)).optional(),
  desc: optionalString(),
  serviceType: z.enum([`1`, `2`]),
  verify: z.enum([`0`, `1`, `2`]),
}))
const formSchema = computed(() => toTypedSchema(schema.value))

function submit(formValues: GenericObject) {
  const parsed = schema.value.safeParse(formValues)
  if (!parsed.success)
    return
  const { mpId, name, logo, desc, serviceType, verify } = parsed.data
  if (props.accountId) {
    mpAccountsStore.updateAccount(props.accountId, {
      mpId,
      name,
      logo,
      desc,
      serviceType,
      verify,
    })
    toast.success(t('mpAccount.updated', { name }))
  }
  else {
    mpAccountsStore.addAccount({
      mpId,
      name,
      logo,
      desc,
      serviceType,
      verify,
    })
    toast.success(t('mpAccount.added', { name }))
  }
  emit(`saved`)
  emit(`update:open`, false)
}
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="!w-[750px] !max-w-[95vw] max-h-[85vh] flex flex-col overflow-hidden">
      <DialogHeader>
        <DialogTitle>{{ isEditing ? t('mpAccount.editTitle') : t('mpAccount.addTitle') }}</DialogTitle>
        <DialogDescription class="sr-only">
          {{ t('mpAccount.description') }}
        </DialogDescription>
      </DialogHeader>

      <Form
        :key="formKey"
        :validation-schema="formSchema"
        :initial-values="initialValues"
        class="flex flex-col flex-1 overflow-hidden"
        @submit="submit"
      >
        <div class="flex-1 overflow-y-auto p-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden flex flex-col">
          <Field v-slot="{ field, errorMessage }" name="mpId">
            <FormItem :label="t('mpAccount.idLabel')" required :error="errorMessage" :width="110">
              <Input
                v-bind="field"
                v-model.trim="field.value"
                :placeholder="t('mpAccount.idPlaceholder')"
              />
              <template #hint>
                <a
                  href="https://github.com/doocs/md/blob/main/docs/mp-card.md"
                  target="_blank" rel="noopener noreferrer"
                  class="text-xs text-muted-foreground hover:text-primary underline-offset-2 hover:underline"
                >{{ t('mpAccount.idHelp') }}</a>
              </template>
            </FormItem>
          </Field>

          <Field v-slot="{ field, errorMessage }" name="name">
            <FormItem :label="t('mpAccount.nameLabel')" required :error="errorMessage" :width="110">
              <Input
                v-bind="field"
                v-model.trim="field.value"
                :placeholder="t('mpAccount.namePlaceholder')"
              />
            </FormItem>
          </Field>

          <Field v-slot="{ field, errorMessage }" name="logo">
            <FormItem :label="t('mpAccount.logoLabel')" :error="errorMessage" :width="110">
              <Input
                v-bind="field"
                v-model.trim="field.value"
                :placeholder="t('mpAccount.logoPlaceholder')"
              />
            </FormItem>
          </Field>

          <Field v-slot="{ field, errorMessage }" name="desc">
            <FormItem :label="t('mpAccount.descLabel')" :error="errorMessage" :width="110">
              <Textarea
                v-bind="field"
                v-model.trim="field.value"
                rows="3"
                class="resize-none"
                :placeholder="t('mpAccount.descPlaceholder')"
              />
            </FormItem>
          </Field>

          <Field v-slot="{ field, errorMessage }" name="serviceType">
            <FormItem :label="t('mpAccount.typeLabel')" required :error="errorMessage" :width="110">
              <RadioGroup class="flex gap-5" v-bind="field" :default-value="field.value">
                <div class="inline-flex items-center space-x-2">
                  <RadioGroupItem id="mp-cfg-type-1" value="1" />
                  <Label for="mp-cfg-type-1">{{ t('mpAccount.typeOfficial') }}</Label>
                </div>
                <div class="inline-flex items-center space-x-2">
                  <RadioGroupItem id="mp-cfg-type-2" value="2" />
                  <Label for="mp-cfg-type-2">{{ t('mpAccount.typeService') }}</Label>
                </div>
              </RadioGroup>
            </FormItem>
          </Field>

          <Field v-slot="{ field, errorMessage }" name="verify">
            <FormItem :label="t('mpAccount.verifyLabel')" required :error="errorMessage" :width="110">
              <RadioGroup class="flex gap-5" v-bind="field" :default-value="field.value">
                <div class="inline-flex items-center space-x-2">
                  <RadioGroupItem id="mp-cfg-verify-0" value="0" />
                  <Label for="mp-cfg-verify-0">{{ t('mpAccount.verifyNone') }}</Label>
                </div>
                <div class="inline-flex items-center space-x-2">
                  <RadioGroupItem id="mp-cfg-verify-1" value="1" />
                  <Label for="mp-cfg-verify-1">{{ t('mpAccount.verifyPersonal') }}</Label>
                </div>
                <div class="inline-flex items-center space-x-2">
                  <RadioGroupItem id="mp-cfg-verify-2" value="2" />
                  <Label for="mp-cfg-verify-2">{{ t('mpAccount.verifyEnterprise') }}</Label>
                </div>
              </RadioGroup>
            </FormItem>
          </Field>
        </div>

        <DialogFooter class="p-1">
          <Button variant="outline" type="button" @click="emit('update:open', false)">
            {{ t('common.cancel') }}
          </Button>
          <Button type="submit">
            {{ t('common.save') }}
          </Button>
        </DialogFooter>
      </Form>
    </DialogContent>
  </Dialog>
</template>
