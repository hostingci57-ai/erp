<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Cari Hesaplar</h1>
        <p class="text-sm text-gray-500 mt-1">Musteri, tedarikci ve personel hesaplari</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Cari Hesap" @click="showCreateModal = true" />
    </div>

    <!-- Type Tabs -->
    <UTabs v-model="activeTab" :items="tabItems" @change="onTabChange">
      <template #item="{ item: tab }">
        <div class="pt-4">
          <DataTable
            :columns="columns"
            :rows="accounts"
            :loading="loading"
            :total="total"
            :page-size="pageSize"
            search-placeholder="Cari hesap adi, kodu veya VKN ile arayiniz..."
            @search="onSearch"
            @page-change="onPageChange"
            @sort="onSort"
          >
            <template #title-data="{ row }">
              <NuxtLink :to="`/current-accounts/${row.id}`" class="font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400">
                {{ row.title }}
              </NuxtLink>
              <p class="text-xs text-gray-400">{{ row.code }}</p>
            </template>

            <template #balance-data="{ row }">
              <span :class="row.balance > 0 ? 'text-green-600 font-medium' : row.balance < 0 ? 'text-red-600 font-medium' : ''">
                {{ formatCurrency(row.balance) }}
              </span>
            </template>

            <template #isActive-data="{ row }">
              <UBadge :color="row.isActive ? 'green' : 'red'" variant="subtle" size="xs">
                {{ row.isActive ? 'Aktif' : 'Pasif' }}
              </UBadge>
            </template>

            <template #actions-data="{ row }">
              <div class="flex gap-1">
                <UButton variant="ghost" color="gray" size="xs" icon="i-heroicons-eye" :to="`/current-accounts/${row.id}`" />
                <UButton variant="ghost" color="gray" size="xs" icon="i-heroicons-pencil-square" @click="editAccount(row)" />
              </div>
            </template>
          </DataTable>
        </div>
      </template>
    </UTabs>

    <!-- Create Modal -->
    <UModal v-model="showCreateModal" :ui="{ width: 'sm:max-w-2xl' }">
      <UCard>
        <template #header>
          <h3 class="font-semibold text-lg">Yeni Cari Hesap</h3>
        </template>

        <UForm :state="newAccount" @submit="createAccount">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UFormGroup label="Cari Kodu" name="code" required>
              <UInput v-model="newAccount.code" placeholder="CRH-001" />
            </UFormGroup>
            <UFormGroup label="Unvan" name="title" required>
              <UInput v-model="newAccount.title" placeholder="Cari hesap unvani" />
            </UFormGroup>
            <UFormGroup label="Tip" name="type" required>
              <USelect v-model="newAccount.type" :options="accountTypeOptions" />
            </UFormGroup>
            <UFormGroup label="VKN/TCKN" name="taxNumber">
              <UInput v-model="newAccount.taxNumber" placeholder="Vergi numarasi" />
            </UFormGroup>
            <UFormGroup label="Vergi Dairesi" name="taxOffice">
              <UInput v-model="newAccount.taxOffice" placeholder="Vergi dairesi" />
            </UFormGroup>
            <UFormGroup label="Telefon" name="phone">
              <UInput v-model="newAccount.phone" placeholder="Telefon numarasi" />
            </UFormGroup>
            <UFormGroup label="E-posta" name="email">
              <UInput v-model="newAccount.email" type="email" placeholder="E-posta adresi" />
            </UFormGroup>
            <UFormGroup label="Sehir" name="city">
              <UInput v-model="newAccount.city" placeholder="Sehir" />
            </UFormGroup>
            <UFormGroup label="Adres" name="address" class="sm:col-span-2">
              <UTextarea v-model="newAccount.address" :rows="2" placeholder="Adres" />
            </UFormGroup>
          </div>

          <template #footer>
            <div class="flex justify-end gap-2 mt-4">
              <UButton variant="ghost" color="gray" label="Iptal" @click="showCreateModal = false" />
              <UButton type="submit" :loading="saving" label="Kaydet" />
            </div>
          </template>
        </UForm>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const { get, post } = useApi()
const { formatCurrency } = useCurrency()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Cari Hesaplar')
uiStore.setBreadcrumbs([{ label: 'Cari Hesaplar' }])

const activeTab = ref(0)
const accounts = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const pageSize = 20
const currentPage = ref(1)
const searchQuery = ref('')
const sortField = ref('title')
const sortOrder = ref<'asc' | 'desc'>('asc')
const showCreateModal = ref(false)
const saving = ref(false)

const tabItems = [
  { key: 'all', label: 'Tumu' },
  { key: 'customer', label: 'Musteriler' },
  { key: 'vendor', label: 'Tedarikciler' },
  { key: 'employee', label: 'Personel' },
]

const columns = [
  { key: 'title', label: 'Unvan', sortable: true },
  { key: 'taxNumber', label: 'VKN/TCKN' },
  { key: 'phone', label: 'Telefon' },
  { key: 'city', label: 'Sehir' },
  { key: 'balance', label: 'Bakiye', sortable: true },
  { key: 'isActive', label: 'Durum' },
  { key: 'actions', label: '' },
]

const accountTypeOptions = [
  { label: 'Musteri', value: 'customer' },
  { label: 'Tedarikci', value: 'vendor' },
  { label: 'Personel', value: 'employee' },
]

const newAccount = reactive({
  code: '', title: '', type: 'customer', taxNumber: '', taxOffice: '',
  phone: '', email: '', city: '', address: '',
})

function getAccountType() {
  const types = ['', 'customer', 'vendor', 'employee']
  return types[activeTab.value] || ''
}

async function loadAccounts() {
  loading.value = true
  try {
    const params: Record<string, any> = { page: currentPage.value, limit: pageSize, sort: sortField.value, order: sortOrder.value }
    if (searchQuery.value) params.search = searchQuery.value
    const type = getAccountType()
    if (type) params.type = type
    const res = await get<{ data: any[]; meta: { total: number } }>('/current-accounts', params)
    accounts.value = res.data || []
    total.value = res.meta?.total || 0
  } catch { accounts.value = [] } finally { loading.value = false }
}

function onTabChange() { currentPage.value = 1; loadAccounts() }
function onSearch(q: string) { searchQuery.value = q; currentPage.value = 1; loadAccounts() }
function onPageChange(p: number) { currentPage.value = p; loadAccounts() }
function onSort(s: { column: string; direction: 'asc' | 'desc' }) { sortField.value = s.column; sortOrder.value = s.direction; loadAccounts() }

function editAccount(row: any) { navigateTo(`/current-accounts/${row.id}`) }

async function createAccount() {
  saving.value = true
  try {
    await post('/current-accounts', newAccount)
    toast.add({ title: 'Basarili', description: 'Cari hesap olusturuldu', color: 'green' })
    showCreateModal.value = false
    Object.assign(newAccount, { code: '', title: '', type: 'customer', taxNumber: '', taxOffice: '', phone: '', email: '', city: '', address: '' })
    loadAccounts()
  } catch {} finally { saving.value = false }
}

onMounted(() => { loadAccounts() })
</script>
