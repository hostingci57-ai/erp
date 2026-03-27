<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
      <p class="text-sm text-gray-500 mt-1">Genel bakis ve ozet bilgiler</p>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        label="Bugunku Satis"
        :value="stats.todaySales"
        icon="i-heroicons-banknotes"
        color="blue"
        :trend="stats.salesTrend"
        is-currency
      />
      <StatCard
        label="Bekleyen Siparis"
        :value="stats.pendingOrders"
        icon="i-heroicons-clipboard-document-list"
        color="amber"
      />
      <StatCard
        label="Acik Fatura"
        :value="stats.openInvoices"
        icon="i-heroicons-document-text"
        color="red"
        is-currency
      />
      <StatCard
        label="Tahsilat"
        :value="stats.collections"
        icon="i-heroicons-arrow-trending-up"
        color="green"
        :trend="stats.collectionTrend"
        is-currency
      />
    </div>

    <!-- Charts Row -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <SalesChart title="Satis Grafigi" />
      <InventoryChart title="Stok Durumu" />
    </div>

    <!-- Tables Row -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Recent Orders -->
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="font-semibold text-gray-900 dark:text-white">Son Siparisler</h3>
            <UButton variant="ghost" color="blue" size="xs" label="Tumunu Gor" to="/orders" />
          </div>
        </template>

        <UTable :columns="orderColumns" :rows="recentOrders" :loading="loadingOrders">
          <template #status-data="{ row }">
            <UBadge :color="getOrderStatusColor(row.status)" variant="subtle" size="xs">
              {{ getOrderStatusLabel(row.status) }}
            </UBadge>
          </template>
          <template #total-data="{ row }">
            <span class="font-medium">{{ formatCurrency(row.total) }}</span>
          </template>
        </UTable>
      </UCard>

      <!-- Stock Alerts -->
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="font-semibold text-gray-900 dark:text-white">Stok Uyarilari</h3>
            <UBadge v-if="stockAlerts.length > 0" color="red" variant="subtle" size="xs">
              {{ stockAlerts.length }} urun
            </UBadge>
          </div>
        </template>

        <div v-if="stockAlerts.length === 0" class="py-8 text-center text-gray-500 text-sm">
          Stok uyarisi yok
        </div>

        <div v-else class="divide-y divide-gray-100 dark:divide-gray-700">
          <div
            v-for="alert in stockAlerts"
            :key="alert.id"
            class="flex items-center justify-between py-3"
          >
            <div>
              <p class="text-sm font-medium text-gray-900 dark:text-white">{{ alert.itemName }}</p>
              <p class="text-xs text-gray-500">Kod: {{ alert.itemCode }}</p>
            </div>
            <div class="text-right">
              <p class="text-sm font-bold" :class="alert.quantity <= 0 ? 'text-red-600' : 'text-amber-600'">
                {{ alert.quantity }} {{ alert.unit }}
              </p>
              <p class="text-xs text-gray-400">Min: {{ alert.minStock }}</p>
            </div>
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({
  layout: 'default',
})

const { get } = useApi()
const { formatCurrency } = useCurrency()
const uiStore = useUiStore()

uiStore.setPageTitle('Dashboard')
uiStore.setBreadcrumbs([{ label: 'Dashboard' }])

const stats = reactive({
  todaySales: 0,
  salesTrend: 0,
  pendingOrders: 0,
  openInvoices: 0,
  collections: 0,
  collectionTrend: 0,
})

const recentOrders = ref<any[]>([])
const stockAlerts = ref<any[]>([])
const loadingOrders = ref(true)

const orderColumns = [
  { key: 'orderNumber', label: 'Siparis No' },
  { key: 'customerName', label: 'Musteri' },
  { key: 'status', label: 'Durum' },
  { key: 'total', label: 'Tutar' },
]

function getOrderStatusColor(status: string) {
  const map: Record<string, string> = {
    pending: 'amber',
    confirmed: 'blue',
    shipped: 'purple',
    delivered: 'green',
    cancelled: 'red',
  }
  return (map[status] || 'gray') as any
}

function getOrderStatusLabel(status: string) {
  const map: Record<string, string> = {
    pending: 'Beklemede',
    confirmed: 'Onaylandi',
    shipped: 'Kargoda',
    delivered: 'Teslim Edildi',
    cancelled: 'Iptal',
  }
  return map[status] || status
}

async function loadDashboard() {
  try {
    const [dashRes, ordersRes, alertsRes] = await Promise.allSettled([
      get<{ data: any }>('/reports/dashboard'),
      get<{ data: any[] }>('/orders', { limit: 5, sort: 'createdAt', order: 'desc' }),
      get<{ data: any[] }>('/items/stock-alerts'),
    ])

    if (dashRes.status === 'fulfilled' && dashRes.value.data) {
      const d = dashRes.value.data
      stats.todaySales = d.todaySales || 0
      stats.salesTrend = d.salesTrend || 0
      stats.pendingOrders = d.pendingOrders || 0
      stats.openInvoices = d.openInvoices || 0
      stats.collections = d.collections || 0
      stats.collectionTrend = d.collectionTrend || 0
    }

    if (ordersRes.status === 'fulfilled') {
      recentOrders.value = ordersRes.value.data || []
    }

    if (alertsRes.status === 'fulfilled') {
      stockAlerts.value = alertsRes.value.data || []
    }
  } catch {
    // Silent fail - dashboard will show zeros
  } finally {
    loadingOrders.value = false
  }
}

onMounted(() => {
  loadDashboard()
})
</script>
