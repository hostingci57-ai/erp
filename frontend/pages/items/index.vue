<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Stok / Urunler</h1>
        <p class="text-sm text-gray-500 mt-1">Tum urunleri goruntuleyin ve yonetin</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Urun" to="/items/new" />
    </div>

    <DataTable
      :columns="columns"
      :rows="items"
      :loading="loading"
      :total="total"
      :page-size="pageSize"
      search-placeholder="Urun adi, kod veya barkod ile arayiniz..."
      @search="onSearch"
      @page-change="onPageChange"
      @sort="onSort"
    >
      <template #filters>
        <USelect
          v-model="filters.itemType"
          :options="typeOptions"
          placeholder="Tip"
          class="w-32"
          @update:model-value="loadItems"
        />
        <USelect
          v-model="filters.isActive"
          :options="statusOptions"
          placeholder="Durum"
          class="w-28"
          @update:model-value="loadItems"
        />
      </template>

      <template #name-data="{ row }">
        <NuxtLink :to="`/items/${row.id}`" class="font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400">
          {{ row.name }}
        </NuxtLink>
        <p class="text-xs text-gray-400">{{ row.code }}</p>
      </template>

      <template #itemType-data="{ row }">
        <UBadge variant="subtle" size="xs" :color="getTypeColor(row.itemType)">
          {{ getTypeLabel(row.itemType) }}
        </UBadge>
      </template>

      <template #salePrice-data="{ row }">
        <span class="font-medium">{{ formatCurrency(row.salePrice) }}</span>
      </template>

      <template #stockQuantity-data="{ row }">
        <span :class="row.stockQuantity <= (row.minStock || 0) ? 'text-red-600 font-bold' : ''">
          {{ row.stockQuantity || 0 }} {{ row.unitCode }}
        </span>
      </template>

      <template #isActive-data="{ row }">
        <UBadge :color="row.isActive ? 'green' : 'red'" variant="subtle" size="xs">
          {{ row.isActive ? 'Aktif' : 'Pasif' }}
        </UBadge>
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
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const { get, del } = useApi()
const { formatCurrency } = useCurrency()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Stok / Urunler')
uiStore.setBreadcrumbs([{ label: 'Stok / Urunler' }])

const items = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const pageSize = 20
const currentPage = ref(1)
const searchQuery = ref('')
const sortField = ref('createdAt')
const sortOrder = ref<'asc' | 'desc'>('desc')

const filters = reactive({
  itemType: '',
  isActive: '',
})

const columns = [
  { key: 'name', label: 'Urun', sortable: true },
  { key: 'itemType', label: 'Tip' },
  { key: 'salePrice', label: 'Satis Fiyati', sortable: true },
  { key: 'stockQuantity', label: 'Stok' },
  { key: 'isActive', label: 'Durum' },
  { key: 'actions', label: '' },
]

const typeOptions = [
  { label: 'Tum Tipler', value: '' },
  { label: 'Urun', value: 'product' },
  { label: 'Hizmet', value: 'service' },
  { label: 'Hammadde', value: 'raw_material' },
]

const statusOptions = [
  { label: 'Tumu', value: '' },
  { label: 'Aktif', value: 'true' },
  { label: 'Pasif', value: 'false' },
]

function getTypeColor(type: string) {
  const map: Record<string, string> = {
    product: 'blue',
    service: 'purple',
    raw_material: 'amber',
    semi_finished: 'green',
  }
  return (map[type] || 'gray') as any
}

function getTypeLabel(type: string) {
  const map: Record<string, string> = {
    product: 'Urun',
    service: 'Hizmet',
    raw_material: 'Hammadde',
    semi_finished: 'Yari Mamul',
  }
  return map[type] || type
}

function getRowActions(row: any) {
  return [
    [
      { label: 'Duzenle', icon: 'i-heroicons-pencil-square', click: () => navigateTo(`/items/${row.id}`) },
      { label: 'Kopyala', icon: 'i-heroicons-document-duplicate', click: () => duplicateItem(row) },
    ],
    [
      { label: 'Sil', icon: 'i-heroicons-trash', class: 'text-red-500', click: () => deleteItem(row) },
    ],
  ]
}

async function loadItems() {
  loading.value = true
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      limit: pageSize,
      sort: sortField.value,
      order: sortOrder.value,
    }
    if (searchQuery.value) params.search = searchQuery.value
    if (filters.itemType) params.itemType = filters.itemType
    if (filters.isActive) params.isActive = filters.isActive

    const res = await get<{ data: any[]; meta: { total: number } }>('/items', params)
    items.value = res.data || []
    total.value = res.meta?.total || 0
  } catch {
    items.value = []
  } finally {
    loading.value = false
  }
}

function onSearch(query: string) {
  searchQuery.value = query
  currentPage.value = 1
  loadItems()
}

function onPageChange(page: number) {
  currentPage.value = page
  loadItems()
}

function onSort(sort: { column: string; direction: 'asc' | 'desc' }) {
  sortField.value = sort.column
  sortOrder.value = sort.direction
  loadItems()
}

async function deleteItem(row: any) {
  if (!confirm(`"${row.name}" urununu silmek istediginize emin misiniz?`)) return
  try {
    await del(`/items/${row.id}`)
    toast.add({ title: 'Basarili', description: 'Urun silindi', color: 'green', icon: 'i-heroicons-check-circle' })
    loadItems()
  } catch {}
}

async function duplicateItem(row: any) {
  navigateTo({ path: '/items/new', query: { copyFrom: row.id } })
}

onMounted(() => {
  loadItems()
})
</script>
