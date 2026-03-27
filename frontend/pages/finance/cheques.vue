<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Cek / Senet</h1>
        <p class="text-sm text-gray-500 mt-1">Cek ve senet islemlerini yonetin</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Kayit" @click="showModal = true" />
    </div>

    <!-- Summary -->
    <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <StatCard label="Alinan Cek" :value="summary.receivedCheques" icon="i-heroicons-ticket" color="green" is-currency />
      <StatCard label="Verilen Cek" :value="summary.givenCheques" icon="i-heroicons-ticket" color="red" is-currency />
      <StatCard label="Alinan Senet" :value="summary.receivedNotes" icon="i-heroicons-document" color="blue" is-currency />
      <StatCard label="Verilen Senet" :value="summary.givenNotes" icon="i-heroicons-document" color="amber" is-currency />
    </div>

    <DataTable
      :columns="columns"
      :rows="cheques"
      :loading="loading"
      :total="total"
      :page-size="20"
      search-placeholder="Cek/senet no veya kesideci..."
      @search="onSearch"
      @page-change="onPageChange"
    >
      <template #filters>
        <USelect v-model="filters.type" :options="[{label:'Tumu',value:''},{label:'Cek',value:'cheque'},{label:'Senet',value:'note'}]" class="w-28" @update:model-value="loadData" />
        <USelect v-model="filters.direction" :options="[{label:'Tumu',value:''},{label:'Alinan',value:'received'},{label:'Verilen',value:'given'}]" class="w-28" @update:model-value="loadData" />
        <USelect v-model="filters.status" :options="statusOptions" class="w-36" @update:model-value="loadData" />
      </template>

      <template #dueDate-data="{ row }">{{ formatDate(row.dueDate) }}</template>
      <template #type-data="{ row }">
        <UBadge :color="row.type === 'cheque' ? 'blue' : 'purple'" variant="subtle" size="xs">
          {{ row.type === 'cheque' ? 'Cek' : 'Senet' }}
        </UBadge>
      </template>
      <template #direction-data="{ row }">
        <UBadge :color="row.direction === 'received' ? 'green' : 'red'" variant="subtle" size="xs">
          {{ row.direction === 'received' ? 'Alinan' : 'Verilen' }}
        </UBadge>
      </template>
      <template #status-data="{ row }">
        <UBadge :color="getStatusColor(row.status)" variant="subtle" size="xs">{{ getStatusLabel(row.status) }}</UBadge>
      </template>
      <template #amount-data="{ row }">
        <span class="font-medium">{{ formatCurrency(row.amount) }}</span>
      </template>
    </DataTable>

    <!-- Create Modal -->
    <UModal v-model="showModal" :ui="{ width: 'sm:max-w-xl' }">
      <UCard>
        <template #header><h3 class="font-semibold text-lg">Yeni Cek/Senet</h3></template>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <UFormGroup label="Tip" required>
            <USelect v-model="newItem.type" :options="[{label:'Cek',value:'cheque'},{label:'Senet',value:'note'}]" />
          </UFormGroup>
          <UFormGroup label="Yon" required>
            <USelect v-model="newItem.direction" :options="[{label:'Alinan',value:'received'},{label:'Verilen',value:'given'}]" />
          </UFormGroup>
          <UFormGroup label="Cek/Senet No" required>
            <UInput v-model="newItem.documentNo" />
          </UFormGroup>
          <UFormGroup label="Tutar" required>
            <CurrencyInput v-model="newItem.amount" />
          </UFormGroup>
          <UFormGroup label="Vade Tarihi" required>
            <UInput v-model="newItem.dueDate" type="date" />
          </UFormGroup>
          <UFormGroup label="Kesideci">
            <UInput v-model="newItem.drawer" />
          </UFormGroup>
          <UFormGroup label="Banka">
            <UInput v-model="newItem.bankName" />
          </UFormGroup>
          <UFormGroup label="Aciklama">
            <UInput v-model="newItem.description" />
          </UFormGroup>
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showModal = false" />
            <UButton label="Kaydet" :loading="saving" @click="createItem" />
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

const { get, post } = useApi()
const { formatCurrency } = useCurrency()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Cek / Senet')
uiStore.setBreadcrumbs([{ label: 'Finans' }, { label: 'Cek / Senet' }])

const summary = reactive({ receivedCheques: 0, givenCheques: 0, receivedNotes: 0, givenNotes: 0 })
const cheques = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const currentPage = ref(1)
const searchQuery = ref('')
const showModal = ref(false)
const saving = ref(false)
const filters = reactive({ type: '', direction: '', status: '' })

const columns = [
  { key: 'documentNo', label: 'Belge No' },
  { key: 'type', label: 'Tip' },
  { key: 'direction', label: 'Yon' },
  { key: 'drawer', label: 'Kesideci' },
  { key: 'bankName', label: 'Banka' },
  { key: 'dueDate', label: 'Vade', sortable: true },
  { key: 'amount', label: 'Tutar', sortable: true },
  { key: 'status', label: 'Durum' },
]

const statusOptions = [
  { label: 'Tumu', value: '' },
  { label: 'Portfoyde', value: 'portfolio' },
  { label: 'Tahsile', value: 'collection' },
  { label: 'Tahsil Edildi', value: 'collected' },
  { label: 'Odendi', value: 'paid' },
  { label: 'Karsiliks.', value: 'bounced' },
]

const today = new Date().toISOString().split('T')[0]
const newItem = reactive({ type: 'cheque', direction: 'received', documentNo: '', amount: 0, dueDate: today, drawer: '', bankName: '', description: '' })

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY') }
function getStatusColor(s: string) { return ({ portfolio: 'blue', collection: 'amber', collected: 'green', paid: 'green', bounced: 'red' }[s] || 'gray') as any }
function getStatusLabel(s: string) { return { portfolio: 'Portfoyde', collection: 'Tahsile', collected: 'Tahsil Edildi', paid: 'Odendi', bounced: 'Karsiliksi' }[s] || s }

async function loadData() {
  loading.value = true
  try {
    const [sumRes, listRes] = await Promise.all([
      get<{ data: any }>('/cheques/summary'),
      get<{ data: any[]; meta: { total: number } }>('/cheques', { page: currentPage.value, limit: 20, search: searchQuery.value, ...filters }),
    ])
    if (sumRes.data) Object.assign(summary, sumRes.data)
    cheques.value = listRes.data || []
    total.value = listRes.meta?.total || 0
  } catch {} finally { loading.value = false }
}

function onSearch(q: string) { searchQuery.value = q; currentPage.value = 1; loadData() }
function onPageChange(p: number) { currentPage.value = p; loadData() }

async function createItem() {
  saving.value = true
  try {
    await post('/cheques', newItem)
    toast.add({ title: 'Basarili', description: 'Kayit eklendi', color: 'green' })
    showModal.value = false
    loadData()
  } catch {} finally { saving.value = false }
}

onMounted(() => { loadData() })
</script>
