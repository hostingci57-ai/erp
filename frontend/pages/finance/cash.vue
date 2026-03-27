<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Kasa Islemleri</h1>
        <p class="text-sm text-gray-500 mt-1">Nakit giris ve cikis islemleri</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Islem" @click="showModal = true" />
    </div>

    <!-- Cash Summary -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <StatCard label="Kasa Bakiyesi" :value="summary.balance" icon="i-heroicons-banknotes" color="blue" is-currency />
      <StatCard label="Bugunku Giris" :value="summary.todayIn" icon="i-heroicons-arrow-down-left" color="green" is-currency />
      <StatCard label="Bugunku Cikis" :value="summary.todayOut" icon="i-heroicons-arrow-up-right" color="red" is-currency />
    </div>

    <DataTable
      :columns="columns"
      :rows="transactions"
      :loading="loading"
      :total="total"
      :page-size="20"
      search-placeholder="Aciklama ile arayiniz..."
      @search="onSearch"
      @page-change="onPageChange"
    >
      <template #transactionDate-data="{ row }">{{ formatDate(row.transactionDate) }}</template>
      <template #transactionType-data="{ row }">
        <UBadge :color="row.transactionType === 'in' ? 'green' : 'red'" variant="subtle" size="xs">
          {{ row.transactionType === 'in' ? 'Giris' : 'Cikis' }}
        </UBadge>
      </template>
      <template #amount-data="{ row }">
        <span :class="row.transactionType === 'in' ? 'text-green-600' : 'text-red-600'" class="font-medium">
          {{ row.transactionType === 'in' ? '+' : '-' }}{{ formatCurrency(row.amount) }}
        </span>
      </template>
    </DataTable>

    <!-- New Transaction Modal -->
    <UModal v-model="showModal">
      <UCard>
        <template #header>
          <h3 class="font-semibold text-lg">Yeni Kasa Islemi</h3>
        </template>
        <div class="space-y-4">
          <UFormGroup label="Islem Tipi" required>
            <USelect v-model="newTx.transactionType" :options="[{label:'Giris',value:'in'},{label:'Cikis',value:'out'}]" />
          </UFormGroup>
          <UFormGroup label="Tutar" required>
            <CurrencyInput v-model="newTx.amount" />
          </UFormGroup>
          <UFormGroup label="Tarih" required>
            <UInput v-model="newTx.transactionDate" type="date" />
          </UFormGroup>
          <UFormGroup label="Aciklama">
            <UTextarea v-model="newTx.description" :rows="2" />
          </UFormGroup>
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showModal = false" />
            <UButton label="Kaydet" :loading="saving" @click="createTransaction" />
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

uiStore.setPageTitle('Kasa Islemleri')
uiStore.setBreadcrumbs([{ label: 'Finans' }, { label: 'Kasa Islemleri' }])

const summary = reactive({ balance: 0, todayIn: 0, todayOut: 0 })
const transactions = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const currentPage = ref(1)
const searchQuery = ref('')
const showModal = ref(false)
const saving = ref(false)

const today = new Date().toISOString().split('T')[0]
const newTx = reactive({ transactionType: 'in', amount: 0, transactionDate: today, description: '' })

const columns = [
  { key: 'transactionDate', label: 'Tarih' },
  { key: 'transactionType', label: 'Tip' },
  { key: 'description', label: 'Aciklama' },
  { key: 'documentNo', label: 'Belge No' },
  { key: 'amount', label: 'Tutar' },
]

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY') }

async function loadData() {
  loading.value = true
  try {
    const [sumRes, txRes] = await Promise.all([
      get<{ data: any }>('/cash/summary'),
      get<{ data: any[]; meta: { total: number } }>('/cash/transactions', { page: currentPage.value, limit: 20, search: searchQuery.value }),
    ])
    if (sumRes.data) Object.assign(summary, sumRes.data)
    transactions.value = txRes.data || []
    total.value = txRes.meta?.total || 0
  } catch {} finally { loading.value = false }
}

function onSearch(q: string) { searchQuery.value = q; currentPage.value = 1; loadData() }
function onPageChange(p: number) { currentPage.value = p; loadData() }

async function createTransaction() {
  saving.value = true
  try {
    await post('/cash/transactions', newTx)
    toast.add({ title: 'Basarili', description: 'Kasa islemi kaydedildi', color: 'green' })
    showModal.value = false
    loadData()
  } catch {} finally { saving.value = false }
}

onMounted(() => { loadData() })
</script>
