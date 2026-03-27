<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Yeni Fatura</h1>
        <p class="text-sm text-gray-500 mt-1">Yeni fatura olusturun</p>
      </div>
      <UButton variant="outline" color="gray" label="Geri" icon="i-heroicons-arrow-left" to="/invoices" />
    </div>

    <UCard>
      <InvoiceForm
        :initial-data="initialData"
        :saving="saving"
        @submit="onSubmit"
        @cancel="navigateTo('/invoices')"
      />
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const route = useRoute()
const { post, get } = useApi()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Yeni Fatura')
uiStore.setBreadcrumbs([
  { label: 'Faturalar', to: '/invoices' },
  { label: 'Yeni Fatura' },
])

const saving = ref(false)
const initialData = ref<any>({})

const orderId = route.query.orderId as string
if (orderId) {
  onMounted(async () => {
    try {
      const res = await get<{ data: any }>(`/orders/${orderId}`)
      if (res.data) {
        initialData.value = {
          invoiceType: res.data.orderType === 'sales' ? 'sales' : 'purchase',
          currAccountId: res.data.currAccountId,
          currencyCode: res.data.currencyCode,
          orderReference: res.data.orderNumber,
          lines: res.data.lines || [],
        }
      }
    } catch {}
  })
}

async function onSubmit(data: any) {
  saving.value = true
  try {
    const res = await post<{ data: { id: number } }>('/invoices', data)
    toast.add({ title: 'Basarili', description: 'Fatura olusturuldu', color: 'green', icon: 'i-heroicons-check-circle' })
    navigateTo(`/invoices/${res.data.id}`)
  } catch {} finally { saving.value = false }
}
</script>
