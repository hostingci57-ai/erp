<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Cari Hesap Detay</h1>
        <p class="text-sm text-gray-500 mt-1">{{ account?.code }} - {{ account?.title }}</p>
      </div>
      <div class="flex gap-2">
        <UButton variant="outline" color="gray" label="Geri" icon="i-heroicons-arrow-left" to="/current-accounts" />
        <UButton label="Kaydet" :loading="saving" @click="saveAccount" />
      </div>
    </div>

    <USkeleton v-if="loading" class="h-96" />

    <template v-else-if="account">
      <UTabs :items="tabs">
        <template #item="{ item: tab }">
          <!-- Genel Bilgiler -->
          <div v-if="tab.key === 'general'" class="pt-4">
            <UCard>
              <FormSection title="Temel Bilgiler" :cols="3">
                <UFormGroup label="Cari Kodu" required>
                  <UInput v-model="account.code" disabled />
                </UFormGroup>
                <UFormGroup label="Unvan" required>
                  <UInput v-model="account.title" />
                </UFormGroup>
                <UFormGroup label="Tip">
                  <USelect v-model="account.type" :options="[{label:'Musteri',value:'customer'},{label:'Tedarikci',value:'vendor'},{label:'Personel',value:'employee'}]" />
                </UFormGroup>
                <UFormGroup label="VKN/TCKN">
                  <UInput v-model="account.taxNumber" />
                </UFormGroup>
                <UFormGroup label="Vergi Dairesi">
                  <UInput v-model="account.taxOffice" />
                </UFormGroup>
                <UFormGroup label="Telefon">
                  <UInput v-model="account.phone" />
                </UFormGroup>
                <UFormGroup label="E-posta">
                  <UInput v-model="account.email" type="email" />
                </UFormGroup>
                <UFormGroup label="Web Sitesi">
                  <UInput v-model="account.website" />
                </UFormGroup>
                <UFormGroup label="Sehir">
                  <UInput v-model="account.city" />
                </UFormGroup>
                <UFormGroup label="Adres" class="sm:col-span-3">
                  <UTextarea v-model="account.address" :rows="2" />
                </UFormGroup>
              </FormSection>
            </UCard>
          </div>

          <!-- Bakiye -->
          <div v-if="tab.key === 'balance'" class="pt-4">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <StatCard label="Borc" :value="account.debitTotal || 0" icon="i-heroicons-arrow-up-right" color="red" is-currency />
              <StatCard label="Alacak" :value="account.creditTotal || 0" icon="i-heroicons-arrow-down-left" color="green" is-currency />
              <StatCard
                label="Bakiye"
                :value="account.balance || 0"
                icon="i-heroicons-scale"
                :color="(account.balance || 0) >= 0 ? 'blue' : 'red'"
                is-currency
              />
            </div>
          </div>

          <!-- Ekstre -->
          <div v-if="tab.key === 'statement'" class="pt-4">
            <UCard>
              <template #header>
                <div class="flex items-center justify-between">
                  <h3 class="font-semibold">Hesap Ekstresi</h3>
                  <div class="flex gap-2">
                    <UInput v-model="stmtDateFrom" type="date" class="w-40" @change="loadStatement" />
                    <UInput v-model="stmtDateTo" type="date" class="w-40" @change="loadStatement" />
                  </div>
                </div>
              </template>

              <UTable :columns="stmtColumns" :rows="statements" :loading="loadingStmt">
                <template #date-data="{ row }">
                  {{ formatDate(row.date) }}
                </template>
                <template #debit-data="{ row }">
                  <span v-if="row.debit" class="text-red-600">{{ formatCurrency(row.debit) }}</span>
                  <span v-else>-</span>
                </template>
                <template #credit-data="{ row }">
                  <span v-if="row.credit" class="text-green-600">{{ formatCurrency(row.credit) }}</span>
                  <span v-else>-</span>
                </template>
                <template #balance-data="{ row }">
                  <span :class="row.balance >= 0 ? 'font-medium' : 'font-medium text-red-600'">
                    {{ formatCurrency(row.balance) }}
                  </span>
                </template>
              </UTable>
            </UCard>
          </div>
        </template>
      </UTabs>
    </template>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const route = useRoute()
const { get, put } = useApi()
const { formatCurrency } = useCurrency()
const toast = useToast()
const uiStore = useUiStore()

const accountId = route.params.id as string
const account = ref<any>(null)
const loading = ref(true)
const saving = ref(false)
const statements = ref<any[]>([])
const loadingStmt = ref(false)
const stmtDateFrom = ref('')
const stmtDateTo = ref('')

const tabs = [
  { key: 'general', label: 'Genel Bilgiler' },
  { key: 'balance', label: 'Bakiye' },
  { key: 'statement', label: 'Ekstre' },
]

const stmtColumns = [
  { key: 'date', label: 'Tarih' },
  { key: 'description', label: 'Aciklama' },
  { key: 'documentNo', label: 'Belge No' },
  { key: 'debit', label: 'Borc' },
  { key: 'credit', label: 'Alacak' },
  { key: 'balance', label: 'Bakiye' },
]

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY') }

async function loadAccount() {
  loading.value = true
  try {
    const res = await get<{ data: any }>(`/current-accounts/${accountId}`)
    account.value = res.data
    uiStore.setPageTitle(res.data?.title || 'Cari Detay')
    uiStore.setBreadcrumbs([
      { label: 'Cari Hesaplar', to: '/current-accounts' },
      { label: res.data?.title || 'Detay' },
    ])
  } catch {} finally { loading.value = false }
}

async function loadStatement() {
  loadingStmt.value = true
  try {
    const params: Record<string, any> = {}
    if (stmtDateFrom.value) params.dateFrom = stmtDateFrom.value
    if (stmtDateTo.value) params.dateTo = stmtDateTo.value
    const res = await get<{ data: any[] }>(`/current-accounts/${accountId}/statement`, params)
    statements.value = res.data || []
  } catch {} finally { loadingStmt.value = false }
}

async function saveAccount() {
  saving.value = true
  try {
    await put(`/current-accounts/${accountId}`, account.value)
    toast.add({ title: 'Basarili', description: 'Cari hesap guncellendi', color: 'green' })
  } catch {} finally { saving.value = false }
}

onMounted(() => {
  loadAccount()
  loadStatement()
})
</script>
