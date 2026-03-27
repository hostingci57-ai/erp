<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Fiyat Listeleri</h1>
        <p class="text-sm text-gray-500 mt-1">Urun fiyat listelerini yonetin</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Fiyat Listesi" @click="showModal = true" />
    </div>

    <DataTable
      :columns="columns"
      :rows="priceLists"
      :loading="loading"
      :total="total"
      :page-size="20"
      search-placeholder="Liste adi ile arayiniz..."
      @search="onSearch"
      @page-change="onPageChange"
    >
      <template #name-data="{ row }">
        <span class="font-medium text-gray-900 dark:text-white">{{ row.name }}</span>
      </template>

      <template #currencyCode-data="{ row }">
        <UBadge color="blue" variant="subtle" size="xs">{{ row.currencyCode }}</UBadge>
      </template>

      <template #validFrom-data="{ row }">{{ formatDate(row.validFrom) }}</template>
      <template #validTo-data="{ row }">{{ row.validTo ? formatDate(row.validTo) : '-' }}</template>

      <template #isActive-data="{ row }">
        <UBadge :color="row.isActive ? 'green' : 'red'" variant="subtle" size="xs">
          {{ row.isActive ? 'Aktif' : 'Pasif' }}
        </UBadge>
      </template>

      <template #actions-data="{ row }">
        <div class="flex gap-1">
          <UButton variant="ghost" color="gray" size="xs" icon="i-heroicons-pencil-square" @click="editList(row)" />
          <UButton variant="ghost" color="gray" size="xs" icon="i-heroicons-eye" @click="viewPrices(row)" />
        </div>
      </template>
    </DataTable>

    <!-- Create Modal -->
    <UModal v-model="showModal">
      <UCard>
        <template #header><h3 class="font-semibold text-lg">{{ editingId ? 'Fiyat Listesi Duzenle' : 'Yeni Fiyat Listesi' }}</h3></template>
        <div class="space-y-4">
          <UFormGroup label="Liste Adi" required>
            <UInput v-model="form.name" placeholder="Perakende Fiyat Listesi" />
          </UFormGroup>
          <UFormGroup label="Aciklama">
            <UTextarea v-model="form.description" :rows="2" />
          </UFormGroup>
          <UFormGroup label="Para Birimi" required>
            <USelect v-model="form.currencyCode" :options="['TRY','USD','EUR','GBP']" />
          </UFormGroup>
          <div class="grid grid-cols-2 gap-4">
            <UFormGroup label="Gecerlilik Baslangici" required>
              <UInput v-model="form.validFrom" type="date" />
            </UFormGroup>
            <UFormGroup label="Gecerlilik Bitisi">
              <UInput v-model="form.validTo" type="date" />
            </UFormGroup>
          </div>
          <UCheckbox v-model="form.isActive" label="Aktif" />
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showModal = false" />
            <UButton :label="editingId ? 'Guncelle' : 'Kaydet'" :loading="saving" @click="saveList" />
          </div>
        </template>
      </UCard>
    </UModal>

    <!-- Prices Modal -->
    <UModal v-model="showPricesModal" :ui="{ width: 'sm:max-w-3xl' }">
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="font-semibold text-lg">{{ selectedList?.name }} - Fiyatlar</h3>
            <UButton size="sm" icon="i-heroicons-plus" label="Fiyat Ekle" @click="showAddPrice = true" />
          </div>
        </template>
        <UTable :columns="priceColumns" :rows="prices" :loading="loadingPrices">
          <template #price-data="{ row }">
            <span class="font-medium">{{ formatCurrency(row.price) }}</span>
          </template>
        </UTable>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const { get, post, put } = useApi()
const { formatCurrency } = useCurrency()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Fiyat Listeleri')
uiStore.setBreadcrumbs([{ label: 'Fiyatlama' }, { label: 'Fiyat Listeleri' }])

const priceLists = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const currentPage = ref(1)
const searchQuery = ref('')
const showModal = ref(false)
const saving = ref(false)
const editingId = ref<number | null>(null)

const showPricesModal = ref(false)
const showAddPrice = ref(false)
const selectedList = ref<any>(null)
const prices = ref<any[]>([])
const loadingPrices = ref(false)

const today = new Date().toISOString().split('T')[0]
const form = reactive({ name: '', description: '', currencyCode: 'TRY', validFrom: today, validTo: '', isActive: true })

const columns = [
  { key: 'name', label: 'Liste Adi' },
  { key: 'currencyCode', label: 'Para Birimi' },
  { key: 'itemCount', label: 'Urun Sayisi' },
  { key: 'validFrom', label: 'Baslangic' },
  { key: 'validTo', label: 'Bitis' },
  { key: 'isActive', label: 'Durum' },
  { key: 'actions', label: '' },
]

const priceColumns = [
  { key: 'itemCode', label: 'Urun Kodu' },
  { key: 'itemName', label: 'Urun Adi' },
  { key: 'price', label: 'Fiyat' },
  { key: 'unitCode', label: 'Birim' },
]

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY') }

async function loadPriceLists() {
  loading.value = true
  try {
    const res = await get<{ data: any[]; meta: { total: number } }>('/price-lists', { page: currentPage.value, limit: 20, search: searchQuery.value })
    priceLists.value = res.data || []
    total.value = res.meta?.total || 0
  } catch {} finally { loading.value = false }
}

function onSearch(q: string) { searchQuery.value = q; currentPage.value = 1; loadPriceLists() }
function onPageChange(p: number) { currentPage.value = p; loadPriceLists() }

function editList(row: any) {
  editingId.value = row.id
  Object.assign(form, { name: row.name, description: row.description, currencyCode: row.currencyCode, validFrom: row.validFrom?.split('T')[0] || '', validTo: row.validTo?.split('T')[0] || '', isActive: row.isActive })
  showModal.value = true
}

async function viewPrices(row: any) {
  selectedList.value = row
  showPricesModal.value = true
  loadingPrices.value = true
  try {
    const res = await get<{ data: any[] }>(`/price-lists/${row.id}/prices`)
    prices.value = res.data || []
  } catch {} finally { loadingPrices.value = false }
}

async function saveList() {
  saving.value = true
  try {
    if (editingId.value) {
      await put(`/price-lists/${editingId.value}`, form)
    } else {
      await post('/price-lists', form)
    }
    toast.add({ title: 'Basarili', description: 'Fiyat listesi kaydedildi', color: 'green' })
    showModal.value = false
    editingId.value = null
    loadPriceLists()
  } catch {} finally { saving.value = false }
}

onMounted(() => { loadPriceLists() })
</script>
