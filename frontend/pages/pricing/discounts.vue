<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Indirim Kampanyalari</h1>
        <p class="text-sm text-gray-500 mt-1">Indirim ve kampanya tanimlari</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Kampanya" @click="showModal = true" />
    </div>

    <DataTable
      :columns="columns"
      :rows="discounts"
      :loading="loading"
      :total="total"
      :page-size="20"
      search-placeholder="Kampanya adi ile arayiniz..."
      @search="onSearch"
      @page-change="onPageChange"
    >
      <template #name-data="{ row }">
        <span class="font-medium text-gray-900 dark:text-white">{{ row.name }}</span>
      </template>

      <template #discountType-data="{ row }">
        <UBadge :color="row.discountType === 'percentage' ? 'blue' : 'green'" variant="subtle" size="xs">
          {{ row.discountType === 'percentage' ? 'Yuzdelik' : 'Tutar' }}
        </UBadge>
      </template>

      <template #value-data="{ row }">
        <span class="font-medium">
          {{ row.discountType === 'percentage' ? `%${row.value}` : formatCurrency(row.value) }}
        </span>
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
          <UButton variant="ghost" color="gray" size="xs" icon="i-heroicons-pencil-square" @click="editDiscount(row)" />
          <UButton variant="ghost" color="red" size="xs" icon="i-heroicons-trash" @click="deleteDiscount(row)" />
        </div>
      </template>
    </DataTable>

    <!-- Create/Edit Modal -->
    <UModal v-model="showModal" :ui="{ width: 'sm:max-w-xl' }">
      <UCard>
        <template #header><h3 class="font-semibold text-lg">{{ editingId ? 'Kampanya Duzenle' : 'Yeni Kampanya' }}</h3></template>
        <div class="space-y-4">
          <UFormGroup label="Kampanya Adi" required>
            <UInput v-model="form.name" placeholder="Yaz Sezonu Indirimi" />
          </UFormGroup>
          <UFormGroup label="Aciklama">
            <UTextarea v-model="form.description" :rows="2" />
          </UFormGroup>
          <div class="grid grid-cols-2 gap-4">
            <UFormGroup label="Indirim Tipi" required>
              <USelect v-model="form.discountType" :options="[{label:'Yuzdelik (%)',value:'percentage'},{label:'Tutar',value:'amount'}]" />
            </UFormGroup>
            <UFormGroup label="Deger" required>
              <UInput v-model.number="form.value" type="number" step="0.01" :placeholder="form.discountType === 'percentage' ? '%10' : '50.00'" />
            </UFormGroup>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <UFormGroup label="Minimum Tutar">
              <CurrencyInput v-model="form.minAmount" />
            </UFormGroup>
            <UFormGroup label="Maksimum Indirim">
              <CurrencyInput v-model="form.maxDiscount" />
            </UFormGroup>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <UFormGroup label="Baslangic Tarihi" required>
              <UInput v-model="form.validFrom" type="date" />
            </UFormGroup>
            <UFormGroup label="Bitis Tarihi">
              <UInput v-model="form.validTo" type="date" />
            </UFormGroup>
          </div>
          <UCheckbox v-model="form.isActive" label="Aktif" />
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showModal = false" />
            <UButton :label="editingId ? 'Guncelle' : 'Kaydet'" :loading="saving" @click="saveDiscount" />
          </div>
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const { get, post, put, del } = useApi()
const { formatCurrency } = useCurrency()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Indirim Kampanyalari')
uiStore.setBreadcrumbs([{ label: 'Fiyatlama' }, { label: 'Indirimler' }])

const discounts = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const currentPage = ref(1)
const searchQuery = ref('')
const showModal = ref(false)
const saving = ref(false)
const editingId = ref<number | null>(null)

const today = new Date().toISOString().split('T')[0]
const form = reactive({
  name: '', description: '', discountType: 'percentage', value: 0,
  minAmount: 0, maxDiscount: 0, validFrom: today, validTo: '', isActive: true,
})

const columns = [
  { key: 'name', label: 'Kampanya Adi' },
  { key: 'discountType', label: 'Tip' },
  { key: 'value', label: 'Deger' },
  { key: 'validFrom', label: 'Baslangic' },
  { key: 'validTo', label: 'Bitis' },
  { key: 'isActive', label: 'Durum' },
  { key: 'actions', label: '' },
]

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY') }

async function loadDiscounts() {
  loading.value = true
  try {
    const res = await get<{ data: any[]; meta: { total: number } }>('/discount-offers', { page: currentPage.value, limit: 20, search: searchQuery.value })
    discounts.value = res.data || []
    total.value = res.meta?.total || 0
  } catch {} finally { loading.value = false }
}

function onSearch(q: string) { searchQuery.value = q; currentPage.value = 1; loadDiscounts() }
function onPageChange(p: number) { currentPage.value = p; loadDiscounts() }

function editDiscount(row: any) {
  editingId.value = row.id
  Object.assign(form, { name: row.name, description: row.description, discountType: row.discountType, value: row.value, minAmount: row.minAmount || 0, maxDiscount: row.maxDiscount || 0, validFrom: row.validFrom?.split('T')[0] || '', validTo: row.validTo?.split('T')[0] || '', isActive: row.isActive })
  showModal.value = true
}

async function deleteDiscount(row: any) {
  if (!confirm(`"${row.name}" kampanyasini silmek istediginize emin misiniz?`)) return
  try {
    await del(`/discount-offers/${row.id}`)
    toast.add({ title: 'Basarili', description: 'Kampanya silindi', color: 'green' })
    loadDiscounts()
  } catch {}
}

async function saveDiscount() {
  saving.value = true
  try {
    if (editingId.value) {
      await put(`/discount-offers/${editingId.value}`, form)
    } else {
      await post('/discount-offers', form)
    }
    toast.add({ title: 'Basarili', description: 'Kampanya kaydedildi', color: 'green' })
    showModal.value = false
    editingId.value = null
    loadDiscounts()
  } catch {} finally { saving.value = false }
}

onMounted(() => { loadDiscounts() })
</script>
