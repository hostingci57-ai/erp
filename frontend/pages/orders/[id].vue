<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Siparis Detay</h1>
        <p class="text-sm text-gray-500 mt-1">{{ order?.orderNumber }}</p>
      </div>
      <div class="flex gap-2">
        <UButton variant="outline" color="gray" label="Geri" icon="i-heroicons-arrow-left" to="/orders" />
        <UButton
          v-if="order?.status === 'pending'"
          color="green"
          label="Onayla"
          icon="i-heroicons-check"
          @click="confirmOrder"
        />
        <UButton
          v-if="order?.status === 'pending' || order?.status === 'confirmed'"
          label="Faturala"
          icon="i-heroicons-document-text"
          @click="navigateTo({ path: '/invoices/new', query: { orderId: order.id } })"
        />
        <UButton
          v-if="order?.status !== 'cancelled' && order?.status !== 'delivered'"
          color="red"
          variant="outline"
          label="Iptal Et"
          icon="i-heroicons-x-circle"
          @click="cancelOrder"
        />
      </div>
    </div>

    <USkeleton v-if="loading" class="h-96" />

    <template v-else-if="order">
      <!-- Header Info -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <UCard>
          <div class="space-y-3">
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Siparis No</span>
              <span class="font-medium">{{ order.orderNumber }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Tarih</span>
              <span>{{ formatDate(order.orderDate) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Tip</span>
              <UBadge :color="order.orderType === 'sales' ? 'blue' : 'purple'" variant="subtle" size="xs">
                {{ order.orderType === 'sales' ? 'Satis' : 'Alis' }}
              </UBadge>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Durum</span>
              <UBadge :color="getStatusColor(order.status)" variant="subtle" size="xs">
                {{ getStatusLabel(order.status) }}
              </UBadge>
            </div>
          </div>
        </UCard>

        <UCard>
          <div class="space-y-3">
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Cari Hesap</span>
              <NuxtLink :to="`/current-accounts/${order.currAccountId}`" class="text-blue-600 hover:underline">
                {{ order.currAccountName }}
              </NuxtLink>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Cari Kod</span>
              <span>{{ order.currAccountCode }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Para Birimi</span>
              <span>{{ order.currencyCode }}</span>
            </div>
          </div>
        </UCard>

        <UCard>
          <div class="space-y-3">
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Ara Toplam</span>
              <span>{{ formatCurrency(order.subtotal) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Indirim</span>
              <span class="text-red-500">-{{ formatCurrency(order.totalDiscount) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">KDV</span>
              <span>{{ formatCurrency(order.totalVat) }}</span>
            </div>
            <div class="flex justify-between text-lg font-bold border-t pt-2">
              <span>Genel Toplam</span>
              <span class="text-blue-600">{{ formatCurrency(order.totalAmount) }}</span>
            </div>
          </div>
        </UCard>
      </div>

      <!-- Order Lines -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">Siparis Satirlari</h3>
        </template>
        <UTable :columns="lineColumns" :rows="order.lines || []">
          <template #unitPrice-data="{ row }">
            {{ formatCurrency(row.unitPrice) }}
          </template>
          <template #lineTotal-data="{ row }">
            <span class="font-medium">{{ formatCurrency(row.lineTotal) }}</span>
          </template>
        </UTable>
      </UCard>

      <!-- Payment Plan -->
      <UCard v-if="order.paymentPlan?.length">
        <template #header>
          <h3 class="font-semibold">Odeme Plani</h3>
        </template>
        <UTable :columns="paymentColumns" :rows="order.paymentPlan">
          <template #amount-data="{ row }">
            {{ formatCurrency(row.amount) }}
          </template>
          <template #dueDate-data="{ row }">
            {{ formatDate(row.dueDate) }}
          </template>
          <template #isPaid-data="{ row }">
            <UBadge :color="row.isPaid ? 'green' : 'amber'" variant="subtle" size="xs">
              {{ row.isPaid ? 'Odendi' : 'Bekliyor' }}
            </UBadge>
          </template>
        </UTable>
      </UCard>

      <!-- Description -->
      <UCard v-if="order.description">
        <template #header>
          <h3 class="font-semibold">Aciklama</h3>
        </template>
        <p class="text-sm text-gray-600 dark:text-gray-400">{{ order.description }}</p>
      </UCard>
    </template>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const route = useRoute()
const { get, post } = useApi()
const { formatCurrency } = useCurrency()
const toast = useToast()
const uiStore = useUiStore()

const orderId = route.params.id as string
const order = ref<any>(null)
const loading = ref(true)

const lineColumns = [
  { key: 'itemCode', label: 'Urun Kodu' },
  { key: 'itemName', label: 'Urun Adi' },
  { key: 'quantity', label: 'Miktar' },
  { key: 'unitCode', label: 'Birim' },
  { key: 'unitPrice', label: 'Birim Fiyat' },
  { key: 'discountRate', label: 'Isk. (%)' },
  { key: 'vatRate', label: 'KDV (%)' },
  { key: 'lineTotal', label: 'Tutar' },
]

const paymentColumns = [
  { key: 'installmentNo', label: 'Taksit' },
  { key: 'dueDate', label: 'Vade' },
  { key: 'amount', label: 'Tutar' },
  { key: 'isPaid', label: 'Durum' },
]

function formatDate(date: string) { return dayjs(date).format('DD.MM.YYYY') }

function getStatusColor(status: string) {
  const map: Record<string, string> = { pending: 'amber', confirmed: 'blue', shipped: 'purple', delivered: 'green', cancelled: 'red' }
  return (map[status] || 'gray') as any
}
function getStatusLabel(status: string) {
  const map: Record<string, string> = { pending: 'Beklemede', confirmed: 'Onaylandi', shipped: 'Kargoda', delivered: 'Teslim Edildi', cancelled: 'Iptal' }
  return map[status] || status
}

async function loadOrder() {
  loading.value = true
  try {
    const res = await get<{ data: any }>(`/orders/${orderId}`)
    order.value = res.data
    uiStore.setPageTitle(`Siparis - ${res.data?.orderNumber || ''}`)
    uiStore.setBreadcrumbs([
      { label: 'Siparisler', to: '/orders' },
      { label: res.data?.orderNumber || 'Detay' },
    ])
  } catch {} finally { loading.value = false }
}

async function confirmOrder() {
  try {
    await post(`/orders/${orderId}/confirm`)
    toast.add({ title: 'Basarili', description: 'Siparis onaylandi', color: 'green' })
    loadOrder()
  } catch {}
}

async function cancelOrder() {
  if (!confirm('Siparisi iptal etmek istediginize emin misiniz?')) return
  try {
    await post(`/orders/${orderId}/cancel`)
    toast.add({ title: 'Basarili', description: 'Siparis iptal edildi', color: 'green' })
    loadOrder()
  } catch {}
}

onMounted(() => { loadOrder() })
</script>
