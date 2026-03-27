<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Yeni Siparis</h1>
        <p class="text-sm text-gray-500 mt-1">Yeni satis veya alis siparisi olusturun</p>
      </div>
      <UButton variant="outline" color="gray" label="Geri" icon="i-heroicons-arrow-left" to="/orders" />
    </div>

    <UForm :state="form" :validate="validate" @submit="onSubmit">
      <div class="space-y-6">
        <!-- Order Header -->
        <UCard>
          <OrderForm v-model="form.header" />
        </UCard>

        <!-- Order Lines -->
        <UCard>
          <OrderLineTable v-model="form.lines" />
        </UCard>

        <!-- Actions -->
        <div class="flex items-center justify-end gap-3">
          <UButton variant="ghost" color="gray" label="Iptal" @click="navigateTo('/orders')" />
          <UButton type="submit" :loading="saving" label="Siparis Olustur" />
        </div>
      </div>
    </UForm>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const { post } = useApi()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Yeni Siparis')
uiStore.setBreadcrumbs([
  { label: 'Siparisler', to: '/orders' },
  { label: 'Yeni Siparis' },
])

const today = new Date().toISOString().split('T')[0]
const saving = ref(false)

const form = reactive({
  header: {
    orderNumber: '',
    orderDate: today,
    orderType: 'sales',
    currAccountId: null as number | null,
    currencyCode: 'TRY',
    shippingAddress: '',
    description: '',
  },
  lines: [] as any[],
})

function validate() {
  const errors: { path: string; message: string }[] = []
  if (!form.header.orderDate) errors.push({ path: 'header.orderDate', message: 'Siparis tarihi zorunlu' })
  if (!form.header.currAccountId) errors.push({ path: 'header.currAccountId', message: 'Cari hesap zorunlu' })
  if (form.lines.length === 0) errors.push({ path: 'lines', message: 'En az bir urun ekleyiniz' })
  return errors
}

async function onSubmit() {
  saving.value = true
  try {
    const res = await post<{ data: { id: number } }>('/orders', {
      ...form.header,
      lines: form.lines,
    })
    toast.add({
      title: 'Basarili',
      description: 'Siparis olusturuldu',
      color: 'green',
      icon: 'i-heroicons-check-circle',
    })
    navigateTo(`/orders/${res.data.id}`)
  } catch {} finally {
    saving.value = false
  }
}
</script>
