<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Hesap Plani</h1>
        <p class="text-sm text-gray-500 mt-1">Muhasebe hesap plani agac gorunumu</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Hesap" @click="showModal = true" />
    </div>

    <!-- Search -->
    <UInput
      v-model="searchQuery"
      icon="i-heroicons-magnifying-glass"
      placeholder="Hesap kodu veya adi ile arayiniz..."
      class="max-w-md"
      @input="filterAccounts"
    />

    <!-- Tree View -->
    <UCard :ui="{ body: { padding: 'p-0' } }">
      <div v-if="loading" class="p-8">
        <USkeleton class="h-64" />
      </div>

      <div v-else class="divide-y divide-gray-100 dark:divide-gray-700">
        <template v-for="account in filteredAccounts" :key="account.id">
          <div
            :class="['flex items-center justify-between px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors', { 'pl-8': account.level === 1, 'pl-12': account.level === 2, 'pl-16': account.level >= 3 }]"
          >
            <div class="flex items-center gap-3">
              <button
                v-if="account.hasChildren"
                class="text-gray-400 hover:text-gray-600"
                @click="toggleExpand(account.id)"
              >
                <UIcon :name="expanded.has(account.id) ? 'i-heroicons-chevron-down' : 'i-heroicons-chevron-right'" class="w-4 h-4" />
              </button>
              <div v-else class="w-4" />

              <UIcon
                :name="account.hasChildren ? 'i-heroicons-folder' : 'i-heroicons-document'"
                :class="['w-4 h-4', account.hasChildren ? 'text-amber-500' : 'text-gray-400']"
              />

              <div>
                <span class="text-sm font-mono font-medium text-gray-900 dark:text-white">{{ account.code }}</span>
                <span class="text-sm text-gray-600 dark:text-gray-400 ml-2">{{ account.name }}</span>
              </div>
            </div>

            <div class="flex items-center gap-4">
              <UBadge :color="account.accountType === 'asset' ? 'blue' : account.accountType === 'liability' ? 'red' : account.accountType === 'equity' ? 'purple' : account.accountType === 'income' ? 'green' : 'amber'" variant="subtle" size="xs">
                {{ getTypeLabel(account.accountType) }}
              </UBadge>
              <span class="text-sm font-medium w-32 text-right">{{ formatCurrency(account.balance) }}</span>
            </div>
          </div>
        </template>
      </div>

      <div v-if="!loading && filteredAccounts.length === 0" class="p-8 text-center text-gray-500">
        Hesap bulunamadi
      </div>
    </UCard>

    <!-- Create Modal -->
    <UModal v-model="showModal">
      <UCard>
        <template #header><h3 class="font-semibold text-lg">Yeni Hesap</h3></template>
        <div class="space-y-4">
          <UFormGroup label="Hesap Kodu" required>
            <UInput v-model="newAccount.code" placeholder="100.01" />
          </UFormGroup>
          <UFormGroup label="Hesap Adi" required>
            <UInput v-model="newAccount.name" placeholder="Kasa" />
          </UFormGroup>
          <UFormGroup label="Ust Hesap">
            <UInput v-model="newAccount.parentCode" placeholder="100" />
          </UFormGroup>
          <UFormGroup label="Hesap Tipi" required>
            <USelect v-model="newAccount.accountType" :options="typeOptions" />
          </UFormGroup>
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showModal = false" />
            <UButton label="Kaydet" :loading="saving" @click="createAccount" />
          </div>
        </template>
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

uiStore.setPageTitle('Hesap Plani')
uiStore.setBreadcrumbs([{ label: 'Muhasebe' }, { label: 'Hesap Plani' }])

const accounts = ref<any[]>([])
const filteredAccounts = ref<any[]>([])
const loading = ref(true)
const searchQuery = ref('')
const expanded = ref(new Set<number>())
const showModal = ref(false)
const saving = ref(false)

const newAccount = reactive({ code: '', name: '', parentCode: '', accountType: 'asset' })

const typeOptions = [
  { label: 'Varlik', value: 'asset' },
  { label: 'Borc', value: 'liability' },
  { label: 'Oz Kaynak', value: 'equity' },
  { label: 'Gelir', value: 'income' },
  { label: 'Gider', value: 'expense' },
]

function getTypeLabel(t: string) { return { asset: 'Varlik', liability: 'Borc', equity: 'Oz Kaynak', income: 'Gelir', expense: 'Gider' }[t] || t }

function toggleExpand(id: number) {
  if (expanded.value.has(id)) expanded.value.delete(id)
  else expanded.value.add(id)
  filterAccounts()
}

function filterAccounts() {
  if (searchQuery.value) {
    filteredAccounts.value = accounts.value.filter(
      (a) => a.code.includes(searchQuery.value) || a.name.toLowerCase().includes(searchQuery.value.toLowerCase()),
    )
  } else {
    filteredAccounts.value = accounts.value.filter((a) => {
      if (a.level === 0) return true
      // show children only if parent is expanded
      return a.parentIds?.every((pid: number) => expanded.value.has(pid))
    })
  }
}

async function loadAccounts() {
  loading.value = true
  try {
    const res = await get<{ data: any[] }>('/gl/accounts')
    accounts.value = res.data || []
    // expand top level by default
    accounts.value.filter((a) => a.level === 0).forEach((a) => expanded.value.add(a.id))
    filterAccounts()
  } catch {} finally { loading.value = false }
}

async function createAccount() {
  saving.value = true
  try {
    await post('/gl/accounts', newAccount)
    toast.add({ title: 'Basarili', description: 'Hesap olusturuldu', color: 'green' })
    showModal.value = false
    loadAccounts()
  } catch {} finally { saving.value = false }
}

onMounted(() => { loadAccounts() })
</script>
