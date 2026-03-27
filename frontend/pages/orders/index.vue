<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Siparisler</h1>
        <p class="text-sm text-gray-500 mt-1">Satis ve alis siparislerini yonetin</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Siparis" to="/orders/new" />
    </div>

    <DataTable
      :columns="columns"
      :rows="orders"
      :loading="loading"
      :total="total"
      :page-size="pageSize"
      search-placeholder="Siparis no, musteri adi ile arayiniz..."
      @search="onSearch"
      @page-change="onPageChange"
      @sort="onSort"
    >
      <template #filters>
        <UInput v-model="filters.dateFrom" type="date" class="w-40" placeholder="Baslangic" @change="loadOrders" />
        <UInput v-model="filters.dateTo" type="date" class="w-40" placeholder="Bitis" @change="loadOrders" />
        <USelect
          v-model="filters.status"
          :options="statusOptions"
          placeholder="Durum"
          class="w-36"
          @update:model-value="loadOrders"
        />
        <USelect
          v-model="filters.orderType"
          :options="typeOptions"
          placeholder="Tip"
          class="w-36"
          @update:model-value="loadOrders"
        />
      </template>

      <template #orderNumber-data="{ row }">
        <NuxtLink :to="`/orders/${row.id}`" class="font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400">
          {{ row.orderNumber }}
        </NuxtLink>
      </template>

      <template #currAccountName-data="{ row }">
        <div>
          <span class="text-sm">{{ row.currAccountName }}</span>
          <p class="text-xs text-gray-400">{{ row.currAccountCode }}</p>
        </div>
      </template>

      <template #orderDate-data="{ row }">
        {{ formatDate(row.orderDate) }}
      </template>

      <template #status-data="{ row }">
        <UBadge :color="getStatusColor(row.status)" variant="subtle" size="xs">
          {{ getStatusLabel(row.status) }}
        </UBadge>
      </template>

      <template #totalAmount-data="{ row }">
        <span class="font-medium">{{ formatCurrency(row.totalAmount) }}</span>
      </template>

      <template #actions-data="{ row }">
        <UDropdown :items="getRowActions(row)" :popper="{ placement: 'bottom-end' }">
          <UButton variant="ghost" color="gray" icon="i-heroicons-ellipsis-vertical" size="xs" />
        </UDropdown>
      </template>
    </DataTable>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const { get, del, post } = useApi()
const { formatCurrency } = useCurrency()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Siparisler')
uiStore.setBreadcrumbs([{ label: 'Siparisler' }])

const orders = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const pageSize = 20
const currentPage = ref(1)
const searchQuery = ref('')
const sortField = ref('createdAt')
const sortOrder = ref<'asc' | 'desc'>('desc')

const filters = reactive({
  dateFrom: '',
  dateTo: '',
  status: '',
  orderType: '',
})

const columns = [
  { key: 'orderNumber', label: 'Siparis No', sortable: true },
  { key: 'currAccountName', label: 'Cari Hesap' },
  { key: 'orderDate', label: 'Tarih', sortable: true },
  { key: 'status', label: 'Durum' },
  { key: 'totalAmount', label: 'Tutar', sortable: true },
  { key: 'actions', label: '' },
]

const statusOptions = [
  { label: 'Tum Durumlar', value: '' },
  { label: 'Beklemede', value: 'pending' },
  { label: 'Onaylandi', value: 'confirmed' },
  { label: 'Kargoda', value: 'shipped' },
  { label: 'Teslim Edildi', value: 'delivered' },
  { label: 'Iptal', value: 'cancelled' },
]

const typeOptions = [
  { label: 'Tum Tipler', value: '' },
  { label: 'Satis', value: 'sales' },
  { label: 'Alis', value: 'purchase' },
]

function formatDate(date: string) {
  return dayjs(date).format('DD.MM.YYYY')
}

function getStatusColor(status: string) {
  const map: Record<string, string> = {
    pending: 'amber', confirmed: 'blue', shipped: 'purple', delivered: 'green', cancelled: 'red',
  }
  return (map[status] || 'gray') as any
}

function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    pending: 'Beklemede', confirmed: 'Onaylandi', shipped: 'Kargoda', delivered: 'Teslim Edildi', cancelled: 'Iptal',
  }
  return map[status] || status
}

function getRowActions(row: any) {
  const actions: any[][] = [
    [
      { label: 'Detay', icon: 'i-heroicons-eye', click: () => navigateTo(`/orders/${row.id}`) },
      { label: 'Duzenle', icon: 'i-heroicons-pencil-square', click: () => navigateTo(`/orders/${row.id}`) },
    ],
  ]
  if (row.status === 'pending' || row.status === 'confirmed') {
    actions.push([
      { label: 'Faturala', icon: 'i-heroicons-document-text', click: () => createInvoice(row) },
    ])
  }
  if (row.status !== 'cancelled' && row.status !== 'delivered') {
    actions.push([
      { label: 'Iptal Et', icon: 'i-heroicons-x-circle', class: 'text-red-500', click: () => cancelOrder(row) },
    ])
  }
  return actions
}

async function loadOrders() {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value, limit: pageSize, sort: sortField.value, order: sortOrder.value,
    }
    if (searchQuery.value) params.search = searchQuery.value
    if (filters.dateFrom) params.dateFrom = filters.dateFrom
    if (filters.dateTo) params.dateTo = filters.dateTo
    if (filters.status) params.status = filters.status
    if (filters.orderType) params.orderType = filters.orderType

    const res = await get<{ data: any[]; meta: { total: number } }>('/orders', params)
    orders.value = res.data || []
    total.value = res.meta?.total || 0
  } catch {
    orders.value = []
  } finally {
    loading.value = false
  }
}

function onSearch(query: string) { searchQuery.value = query; currentPage.value = 1; loadOrders() }
function onPageChange(page: number) { currentPage.value = page; loadOrders() }
function onSort(sort: { column: string; direction: 'asc' | 'desc' }) { sortField.value = sort.column; sortOrder.value = sort.direction; loadOrders() }

async function cancelOrder(row: any) {
  if (!confirm(`${row.orderNumber} siparisini iptal etmek istediginize emin misiniz?`)) return
  try {
    await post(`/orders/${row.id}/cancel`)
    toast.add({ title: 'Basarili', description: 'Siparis iptal edildi', color: 'green' })
    loadOrders()
  } catch {}
}

async function createInvoice(row: any) {
  navigateTo({ path: '/invoices/new', query: { orderId: row.id } })
}

onMounted(() => { loadOrders() })
</script>
