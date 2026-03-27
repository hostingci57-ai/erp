<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Raporlar</h1>
      <p class="text-sm text-gray-500 mt-1">Satis, stok ve finansal raporlar</p>
    </div>

    <!-- Date Range -->
    <UCard>
      <div class="flex flex-wrap items-end gap-4">
        <UFormGroup label="Baslangic">
          <UInput v-model="dateFrom" type="date" class="w-44" />
        </UFormGroup>
        <UFormGroup label="Bitis">
          <UInput v-model="dateTo" type="date" class="w-44" />
        </UFormGroup>
        <UButton label="Filtrele" @click="loadAllReports" />
      </div>
    </UCard>

    <!-- KPIs -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Toplam Satis" :value="kpis.totalSales" icon="i-heroicons-banknotes" color="blue" is-currency />
      <StatCard label="Toplam Fatura" :value="kpis.totalInvoices" icon="i-heroicons-document-text" color="green" is-currency />
      <StatCard label="Tahsilat" :value="kpis.totalCollections" icon="i-heroicons-arrow-trending-up" color="purple" is-currency />
      <StatCard label="Acik Bakiye" :value="kpis.openBalance" icon="i-heroicons-exclamation-triangle" color="red" is-currency />
    </div>

    <!-- Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <SalesChart title="Satis Trendi" endpoint="/reports/sales-chart" />
      <InventoryChart title="Stok Kategorileri" endpoint="/reports/inventory-chart" />
    </div>

    <!-- Top Products -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <UCard>
        <template #header>
          <h3 class="font-semibold text-gray-900 dark:text-white">En Cok Satan Urunler</h3>
        </template>
        <UTable :columns="topProductColumns" :rows="topProducts" :loading="loadingProducts">
          <template #totalSales-data="{ row }">
            <span class="font-medium">{{ formatCurrency(row.totalSales) }}</span>
          </template>
        </UTable>
      </UCard>

      <UCard>
        <template #header>
          <h3 class="font-semibold text-gray-900 dark:text-white">En Cok Islem Yapan Cariler</h3>
        </template>
        <UTable :columns="topCustomerColumns" :rows="topCustomers" :loading="loadingCustomers">
          <template #totalAmount-data="{ row }">
            <span class="font-medium">{{ formatCurrency(row.totalAmount) }}</span>
          </template>
        </UTable>
      </UCard>
    </div>

    <!-- Quick Reports -->
    <UCard>
      <template #header>
        <h3 class="font-semibold text-gray-900 dark:text-white">Hizli Raporlar</h3>
      </template>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <button
          v-for="report in quickReports"
          :key="report.id"
          class="flex items-center gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
          @click="downloadReport(report)"
        >
          <div class="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
            <UIcon :name="report.icon" class="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p class="text-sm font-medium text-gray-900 dark:text-white">{{ report.name }}</p>
            <p class="text-xs text-gray-500">{{ report.description }}</p>
          </div>
        </button>
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const { get } = useApi()
const { formatCurrency } = useCurrency()
const uiStore = useUiStore()

uiStore.setPageTitle('Raporlar')
uiStore.setBreadcrumbs([{ label: 'Raporlar' }])

const now = new Date()
const dateFrom = ref(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`)
const dateTo = ref(now.toISOString().split('T')[0])

const kpis = reactive({ totalSales: 0, totalInvoices: 0, totalCollections: 0, openBalance: 0 })
const topProducts = ref<any[]>([])
const topCustomers = ref<any[]>([])
const loadingProducts = ref(true)
const loadingCustomers = ref(true)

const topProductColumns = [
  { key: 'rank', label: '#' },
  { key: 'itemName', label: 'Urun' },
  { key: 'quantity', label: 'Adet' },
  { key: 'totalSales', label: 'Ciro' },
]

const topCustomerColumns = [
  { key: 'rank', label: '#' },
  { key: 'accountName', label: 'Cari Hesap' },
  { key: 'transactionCount', label: 'Islem' },
  { key: 'totalAmount', label: 'Toplam' },
]

const quickReports = [
  { id: 'daily-sales', name: 'Gunluk Satis Raporu', description: 'Bugunku tum satislar', icon: 'i-heroicons-calendar', endpoint: '/reports/daily-sales' },
  { id: 'stock-status', name: 'Stok Durum Raporu', description: 'Tum urunlerin stok durumu', icon: 'i-heroicons-cube', endpoint: '/reports/stock-status' },
  { id: 'aging', name: 'Vadesi Gelen Alacaklar', description: 'Vadesi gecen faturalar', icon: 'i-heroicons-clock', endpoint: '/reports/aging' },
  { id: 'profit-loss', name: 'Kar/Zarar Raporu', description: 'Donem kar zarar ozeti', icon: 'i-heroicons-chart-bar', endpoint: '/reports/profit-loss' },
  { id: 'tax-report', name: 'KDV Raporu', description: 'KDV beyanname verileri', icon: 'i-heroicons-document-text', endpoint: '/reports/tax' },
  { id: 'cash-flow', name: 'Nakit Akis Raporu', description: 'Nakit giris cikis analizi', icon: 'i-heroicons-arrow-path', endpoint: '/reports/cash-flow' },
]

async function loadAllReports() {
  const params = { dateFrom: dateFrom.value, dateTo: dateTo.value }
  try {
    const [kpiRes, prodRes, custRes] = await Promise.allSettled([
      get<{ data: any }>('/reports/kpis', params),
      get<{ data: any[] }>('/reports/top-products', { ...params, limit: 5 }),
      get<{ data: any[] }>('/reports/top-customers', { ...params, limit: 5 }),
    ])
    if (kpiRes.status === 'fulfilled' && kpiRes.value.data) Object.assign(kpis, kpiRes.value.data)
    if (prodRes.status === 'fulfilled') topProducts.value = (prodRes.value.data || []).map((p: any, i: number) => ({ ...p, rank: i + 1 }))
    if (custRes.status === 'fulfilled') topCustomers.value = (custRes.value.data || []).map((c: any, i: number) => ({ ...c, rank: i + 1 }))
  } catch {} finally {
    loadingProducts.value = false
    loadingCustomers.value = false
  }
}

function downloadReport(report: any) {
  window.open(`/api/v1${report.endpoint}/export?dateFrom=${dateFrom.value}&dateTo=${dateTo.value}`, '_blank')
}

onMounted(() => { loadAllReports() })
</script>
