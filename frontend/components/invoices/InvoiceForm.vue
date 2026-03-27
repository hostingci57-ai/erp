<template>
  <UForm :state="form" :validate="validate" @submit="onSubmit">
    <div class="space-y-6">
      <FormSection title="Fatura Bilgileri" :cols="3">
        <UFormGroup label="Fatura No" name="invoiceNumber">
          <UInput v-model="form.invoiceNumber" placeholder="Otomatik" disabled />
        </UFormGroup>

        <UFormGroup label="Fatura Tarihi" name="invoiceDate" required>
          <UInput v-model="form.invoiceDate" type="date" />
        </UFormGroup>

        <UFormGroup label="Fatura Tipi" name="invoiceType" required>
          <USelect
            v-model="form.invoiceType"
            :options="invoiceTypeOptions"
            placeholder="Tip seciniz"
          />
        </UFormGroup>

        <UFormGroup label="Cari Hesap" name="currAccountId" required class="sm:col-span-2">
          <CurrAccSelector
            v-model="selectedAccount"
            placeholder="Cari hesap arayiniz..."
          />
        </UFormGroup>

        <UFormGroup label="Para Birimi" name="currencyCode">
          <USelect
            v-model="form.currencyCode"
            :options="currencyOptions"
          />
        </UFormGroup>

        <UFormGroup label="Vade Tarihi" name="dueDate">
          <UInput v-model="form.dueDate" type="date" />
        </UFormGroup>

        <UFormGroup label="e-Fatura Tipi" name="eInvoiceType">
          <USelect
            v-model="form.eInvoiceType"
            :options="eInvoiceTypeOptions"
          />
        </UFormGroup>

        <UFormGroup label="Siparis Referansi" name="orderReference">
          <UInput v-model="form.orderReference" placeholder="Siparis numarasi" />
        </UFormGroup>
      </FormSection>

      <FormSection title="Fatura Satirlari" :cols="1">
        <OrderLineTable v-model="form.lines" />
      </FormSection>

      <FormSection title="Notlar" :cols="1">
        <UFormGroup label="Aciklama" name="description">
          <UTextarea v-model="form.description" :rows="3" placeholder="Fatura aciklamasi" />
        </UFormGroup>
      </FormSection>

      <div class="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <UButton variant="ghost" color="gray" label="Iptal" @click="$emit('cancel')" />
        <UButton type="submit" :loading="saving" :label="isEdit ? 'Guncelle' : 'Kaydet'" />
      </div>
    </div>
  </UForm>
</template>

<script setup lang="ts">
interface Props {
  initialData?: any
  isEdit?: boolean
  saving?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialData: () => ({}),
  isEdit: false,
  saving: false,
})

const emit = defineEmits<{
  submit: [data: any]
  cancel: []
}>()

const today = new Date().toISOString().split('T')[0]

const form = reactive({
  invoiceNumber: props.initialData?.invoiceNumber || '',
  invoiceDate: props.initialData?.invoiceDate || today,
  invoiceType: props.initialData?.invoiceType || 'sales',
  currAccountId: props.initialData?.currAccountId || null,
  currencyCode: props.initialData?.currencyCode || 'TRY',
  dueDate: props.initialData?.dueDate || '',
  eInvoiceType: props.initialData?.eInvoiceType || 'e-fatura',
  orderReference: props.initialData?.orderReference || '',
  description: props.initialData?.description || '',
  lines: props.initialData?.lines || [],
})

const selectedAccount = ref<any>(null)

watch(selectedAccount, (account) => {
  if (account) form.currAccountId = account.id
})

const invoiceTypeOptions = [
  { label: 'Satis Faturasi', value: 'sales' },
  { label: 'Alis Faturasi', value: 'purchase' },
  { label: 'Iade Faturasi', value: 'return' },
]

const currencyOptions = [
  { label: 'TRY', value: 'TRY' },
  { label: 'USD', value: 'USD' },
  { label: 'EUR', value: 'EUR' },
  { label: 'GBP', value: 'GBP' },
]

const eInvoiceTypeOptions = [
  { label: 'e-Fatura', value: 'e-fatura' },
  { label: 'e-Arsiv', value: 'e-arsiv' },
]

function validate(state: any) {
  const errors: { path: string; message: string }[] = []
  if (!state.invoiceDate) errors.push({ path: 'invoiceDate', message: 'Fatura tarihi zorunlu' })
  if (!state.invoiceType) errors.push({ path: 'invoiceType', message: 'Fatura tipi zorunlu' })
  if (!state.currAccountId) errors.push({ path: 'currAccountId', message: 'Cari hesap zorunlu' })
  if (state.lines.length === 0) errors.push({ path: 'lines', message: 'En az bir satir ekleyiniz' })
  return errors
}

function onSubmit() {
  emit('submit', { ...form })
}
</script>
