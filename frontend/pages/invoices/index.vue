<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Faturalar</h1>
        <p class="text-sm text-gray-500 mt-1">Satis ve alis faturalarini yonetin</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Fatura" to="/invoices/new" />
    </div>

    <DataTable
      :columns="columns"
      :rows="invoices"
      :loading="loading"
      :total="total"
      :page-size="pageSize"
      search-placeholder="Fatura no, musteri adi ile arayiniz..."
      @search="onSearch"
      @page-change="onPageChange"
      @sort="onSort"
    >
      <template #filters>
        <UInput v-model="filters.dateFrom" type="date" class="w-40" @change="loadInvoices" />
        <UInput v-model="filters.dateTo" type="date" class="w-40" @change="loadInvoices" />
        <USelect
          v-model="filters.invoiceType"
          :options="typeOptions"
          placeholder="Tip"
          class="w-36"
          @update:model-value="loadInvoices"
        />
        <USelect
          v-model="filters.status"
          :options="statusOptions"
          placeholder="Durum"
          class="w-36"
          @update:model-value="loadInvoices"
        />
      </template>

      <template #invoiceNumber-data="{ row }">
        <NuxtLink :to="`/invoices/${row.id}`" class="font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400">
          {{ row.invoiceNumber }}
        </NuxtLink>
      </template>

      <template #invoiceDate-data="{ row }">
        {{ formatDate(row.invoiceDate) }}
      </template>

      <template #invoiceType-data="{ row }">
        <UBadge :color="row.invoiceType === 'sales' ? 'blue' : row.invoiceType === 'purchase' ? 'purple' : 'amber'" variant="subtle" size="xs">
          {{ getTypeLabel(row.invoiceType) }}
        </UBadge>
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

const { get } = useApi()
const { formatCurrency } = useCurrency()
const uiStore = useUiStore()

uiStore.setPageTitle('Faturalar')
uiStore.setBreadcrumbs([{ label: 'Faturalar' }])

const invoices = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const pageSize = 20
const currentPage = ref(1)
const searchQuery = ref('')
const sortField = ref('createdAt')
const sortOrder = ref<'asc' | 'desc'>('desc')

const filters = reactive({ dateFrom: '', dateTo: '', invoiceType: '', status: '' })

const columns = [
  { key: 'invoiceNumber', label: 'Fatura No', sortable: true },
  { key: 'currAccountName', label: 'Cari Hesap' },
  { key: 'invoiceDate', label: 'Tarih', sortable: true },
  { key: 'invoiceType', label: 'Tip' },
  { key: 'status', label: 'Durum' },
  { key: 'totalAmount', label: 'Tutar', sortable: true },
  { key: 'actions', label: '' },
]

const typeOptions = [
  { label: 'Tum Tipler', value: '' },
  { label: 'Satis', value: 'sales' },
  { label: 'Alis', value: 'purchase' },
  { label: 'Iade', value: 'return' },
]

const statusOptions = [
  { label: 'Tum Durumlar', value: '' },
  { label: 'Taslak', value: 'draft' },
  { label: 'Onaylandi', value: 'approved' },
  { label: 'Gonderildi', value: 'sent' },
  { label: 'Odendi', value: 'paid' },
  { label: 'Iptal', value: 'cancelled' },
]

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY') }
function getTypeLabel(t: string) { return { sales: 'Satis', purchase: 'Alis', return: 'Iade' }[t] || t }
function getStatusColor(s: string) { return ({ draft: 'gray', approved: 'blue', sent: 'purple', paid: 'green', cancelled: 'red' }[s] || 'gray') as any }
function getStatusLabel(s: string) { return { draft: 'Taslak', approved: 'Onaylandi', sent: 'Gonderildi', paid: 'Odendi', cancelled: 'Iptal' }[s] || s }

function getRowActions(row: any) {
  return [
    [
      { label: 'Detay', icon: 'i-heroicons-eye', click: () => navigateTo(`/invoices/${row.id}`) },
      { label: 'Yazdir', icon: 'i-heroicons-printer', click: () => {} },
    ],
    [
      { label: 'e-Fatura Gonder', icon: 'i-heroicons-paper-airplane', click: () => {} },
    ],
  ]
}

async function loadInvoices() {
  loading.value = true
  try {
    const params: Record<string, any> = { page: currentPage.value, limit: pageSize, sort: sortField.value, order: sortOrder.value }
    if (searchQuery.value) params.search = searchQuery.value
    if (filters.dateFrom) params.dateFrom = filters.dateFrom
    if (filters.dateTo) params.dateTo = filters.dateTo
    if (filters.invoiceType) params.invoiceType = filters.invoiceType
    if (filters.status) params.status = filters.status
    const res = await get<{ data: any[]; meta: { total: number } }>('/invoices', params)
    invoices.value = res.data || []
    total.value = res.meta?.total || 0
  } catch { invoices.value = [] } finally { loading.value = false }
}

function onSearch(q: string) { searchQuery.value = q; currentPage.value = 1; loadInvoices() }
function onPageChange(p: number) { currentPage.value = p; loadInvoices() }
function onSort(s: { column: string; direction: 'asc' | 'desc' }) { sortField.value = s.column; sortOrder.value = s.direction; loadInvoices() }

onMounted(() => { loadInvoices() })
</script>
