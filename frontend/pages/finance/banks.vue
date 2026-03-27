<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Banka Islemleri</h1>
        <p class="text-sm text-gray-500 mt-1">Banka hesaplari ve islem gecmisi</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Islem" @click="showModal = true" />
    </div>

    <!-- Bank Account Summary -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        v-for="bank in bankAccounts"
        :key="bank.id"
        :label="bank.bankName"
        :value="bank.balance"
        icon="i-heroicons-building-library"
        :color="bank.balance >= 0 ? 'blue' : 'red'"
        is-currency
      />
    </div>

    <!-- Transactions Table -->
    <DataTable
      :columns="columns"
      :rows="transactions"
      :loading="loading"
      :total="total"
      :page-size="20"
      search-placeholder="Aciklama veya belge no ile arayiniz..."
      @search="onSearch"
      @page-change="onPageChange"
    >
      <template #filters>
        <USelect v-model="filters.bankAccountId" :options="bankAccountOptions" placeholder="Banka Hesabi" class="w-48" @update:model-value="loadTransactions" />
        <USelect v-model="filters.transactionType" :options="typeOptions" placeholder="Islem Tipi" class="w-36" @update:model-value="loadTransactions" />
      </template>

      <template #transactionDate-data="{ row }">{{ formatDate(row.transactionDate) }}</template>

      <template #transactionType-data="{ row }">
        <UBadge :color="row.transactionType === 'deposit' ? 'green' : row.transactionType === 'withdrawal' ? 'red' : 'blue'" variant="subtle" size="xs">
          {{ getTypeLabel(row.transactionType) }}
        </UBadge>
      </template>

      <template #amount-data="{ row }">
        <span :class="row.transactionType === 'withdrawal' ? 'text-red-600' : 'text-green-600'" class="font-medium">
          {{ row.transactionType === 'withdrawal' ? '-' : '+' }}{{ formatCurrency(row.amount) }}
        </span>
      </template>

      <template #balance-data="{ row }">
        <span class="font-medium">{{ formatCurrency(row.balance) }}</span>
      </template>
    </DataTable>

    <!-- New Transaction Modal -->
    <UModal v-model="showModal">
      <UCard>
        <template #header>
          <h3 class="font-semibold text-lg">Yeni Banka Islemi</h3>
        </template>

        <UForm :state="newTransaction" @submit="createTransaction">
          <div class="space-y-4">
            <UFormGroup label="Banka Hesabi" required>
              <USelect v-model="newTransaction.bankAccountId" :options="bankAccountOptions" placeholder="Hesap seciniz" />
            </UFormGroup>
            <UFormGroup label="Islem Tipi" required>
              <USelect v-model="newTransaction.transactionType" :options="[{label:'Yatirma',value:'deposit'},{label:'Cekme',value:'withdrawal'},{label:'Havale/EFT',value:'transfer'}]" />
            </UFormGroup>
            <UFormGroup label="Tutar" required>
              <CurrencyInput v-model="newTransaction.amount" />
            </UFormGroup>
            <UFormGroup label="Tarih" required>
              <UInput v-model="newTransaction.transactionDate" type="date" />
            </UFormGroup>
            <UFormGroup label="Aciklama">
              <UTextarea v-model="newTransaction.description" :rows="2" />
            </UFormGroup>
          </div>
        </UForm>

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

uiStore.setPageTitle('Banka Islemleri')
uiStore.setBreadcrumbs([{ label: 'Finans' }, { label: 'Banka Islemleri' }])

const bankAccounts = ref<any[]>([])
const transactions = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const currentPage = ref(1)
const searchQuery = ref('')
const showModal = ref(false)
const saving = ref(false)

const filters = reactive({ bankAccountId: '', transactionType: '' })

const columns = [
  { key: 'transactionDate', label: 'Tarih', sortable: true },
  { key: 'bankAccountName', label: 'Hesap' },
  { key: 'transactionType', label: 'Tip' },
  { key: 'description', label: 'Aciklama' },
  { key: 'documentNo', label: 'Belge No' },
  { key: 'amount', label: 'Tutar', sortable: true },
  { key: 'balance', label: 'Bakiye' },
]

const typeOptions = [
  { label: 'Tum Tipler', value: '' },
  { label: 'Yatirma', value: 'deposit' },
  { label: 'Cekme', value: 'withdrawal' },
  { label: 'Havale/EFT', value: 'transfer' },
]

const bankAccountOptions = computed(() => [
  { label: 'Tum Hesaplar', value: '' },
  ...bankAccounts.value.map((b) => ({ label: `${b.bankName} - ${b.accountNo}`, value: b.id })),
])

const today = new Date().toISOString().split('T')[0]
const newTransaction = reactive({
  bankAccountId: '', transactionType: 'deposit', amount: 0, transactionDate: today, description: '',
})

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY') }
function getTypeLabel(t: string) { return { deposit: 'Yatirma', withdrawal: 'Cekme', transfer: 'Havale/EFT' }[t] || t }

async function loadBankAccounts() {
  try {
    const res = await get<{ data: any[] }>('/banks/accounts')
    bankAccounts.value = res.data || []
  } catch {}
}

async function loadTransactions() {
  loading.value = true
  try {
    const params: Record<string, any> = { page: currentPage.value, limit: 20 }
    if (searchQuery.value) params.search = searchQuery.value
    if (filters.bankAccountId) params.bankAccountId = filters.bankAccountId
    if (filters.transactionType) params.transactionType = filters.transactionType
    const res = await get<{ data: any[]; meta: { total: number } }>('/banks/transactions', params)
    transactions.value = res.data || []
    total.value = res.meta?.total || 0
  } catch {} finally { loading.value = false }
}

function onSearch(q: string) { searchQuery.value = q; currentPage.value = 1; loadTransactions() }
function onPageChange(p: number) { currentPage.value = p; loadTransactions() }

async function createTransaction() {
  saving.value = true
  try {
    await post('/banks/transactions', newTransaction)
    toast.add({ title: 'Basarili', description: 'Islem kaydedildi', color: 'green' })
    showModal.value = false
    loadBankAccounts()
    loadTransactions()
  } catch {} finally { saving.value = false }
}

onMounted(() => { loadBankAccounts(); loadTransactions() })
</script>
