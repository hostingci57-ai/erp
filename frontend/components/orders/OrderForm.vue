<template>
  <div class="space-y-4">
    <FormSection title="Siparis Bilgileri" :cols="3">
      <UFormGroup label="Siparis No" name="orderNumber">
        <UInput v-model="form.orderNumber" placeholder="Otomatik" disabled />
      </UFormGroup>

      <UFormGroup label="Siparis Tarihi" name="orderDate" required>
        <UInput v-model="form.orderDate" type="date" />
      </UFormGroup>

      <UFormGroup label="Siparis Tipi" name="orderType" required>
        <USelect
          v-model="form.orderType"
          :options="orderTypeOptions"
          placeholder="Tip seciniz"
        />
      </UFormGroup>

      <UFormGroup label="Cari Hesap" name="currAccountId" required class="sm:col-span-2">
        <CurrAccSelector
          v-model="selectedAccount"
          :account-type="form.orderType === 'purchase' ? 'vendor' : 'customer'"
          placeholder="Cari hesap arayiniz..."
        />
      </UFormGroup>

      <UFormGroup label="Para Birimi" name="currencyCode">
        <USelect
          v-model="form.currencyCode"
          :options="currencyOptions"
        />
      </UFormGroup>

      <UFormGroup label="Sevk Adresi" name="shippingAddress" class="sm:col-span-2">
        <UTextarea v-model="form.shippingAddress" :rows="2" placeholder="Sevk adresi" />
      </UFormGroup>

      <UFormGroup label="Aciklama" name="description">
        <UTextarea v-model="form.description" :rows="2" placeholder="Aciklama" />
      </UFormGroup>
    </FormSection>
  </div>
</template>

<script setup lang="ts">
interface OrderFormData {
  orderNumber: string
  orderDate: string
  orderType: string
  currAccountId: number | null
  currencyCode: string
  shippingAddress: string
  description: string
}

interface Props {
  modelValue: OrderFormData
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: OrderFormData]
}>()

const form = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const selectedAccount = ref<any>(null)

watch(selectedAccount, (account) => {
  if (account) {
    emit('update:modelValue', { ...props.modelValue, currAccountId: account.id })
  }
})

const orderTypeOptions = [
  { label: 'Satis Siparisi', value: 'sales' },
  { label: 'Alis Siparisi', value: 'purchase' },
]

const currencyOptions = [
  { label: 'Turk Lirasi (TRY)', value: 'TRY' },
  { label: 'ABD Dolari (USD)', value: 'USD' },
  { label: 'Euro (EUR)', value: 'EUR' },
  { label: 'Ingiliz Sterlini (GBP)', value: 'GBP' },
]
</script>
