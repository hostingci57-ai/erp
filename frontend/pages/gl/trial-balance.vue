<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Mizan</h1>
        <p class="text-sm text-gray-500 mt-1">Donem bazli mizan tablosu</p>
      </div>
      <UButton variant="outline" icon="i-heroicons-arrow-down-tray" label="Excel" @click="exportExcel" />
    </div>

    <!-- Filters -->
    <UCard>
      <div class="flex flex-wrap items-end gap-4">
        <UFormGroup label="Baslangic Tarihi">
          <UInput v-model="filters.dateFrom" type="date" class="w-44" />
        </UFormGroup>
        <UFormGroup label="Bitis Tarihi">
          <UInput v-model="filters.dateTo" type="date" class="w-44" />
        </UFormGroup>
        <UFormGroup label="Hesap Seviyesi">
          <USelect v-model="filters.level" :options="[{label:'1. Seviye',value:1},{label:'2. Seviye',value:2},{label:'3. Seviye',value:3},{label:'Tumu',value:0}]" class="w-36" />
        </UFormGroup>
        <UButton label="Listele" @click="loadTrialBalance" />
      </div>
    </UCard>

    <!-- Trial Balance Table -->
    <UCard :ui="{ body: { padding: '' } }">
      <UTable :columns="columns" :rows="rows" :loading="loading">
        <template #code-data="{ row }">
          <span class="font-mono text-sm" :class="{ 'font-bold': row.isGroup }">{{ row.code }}</span>
        </template>
        <template #name-data="{ row }">
          <span :class="{ 'font-bold': row.isGroup }">{{ row.name }}</span>
        </template>
        <template #debit-data="{ row }">
          <span :class="{ 'font-bold': row.isGroup }">{{ row.debit ? formatCurrency(row.debit) : '-' }}</span>
        </template>
        <template #credit-data="{ row }">
          <span :class="{ 'font-bold': row.isGroup }">{{ row.credit ? formatCurrency(row.credit) : '-' }}</span>
        </template>
        <template #debitBalance-data="{ row }">
          <span :class="['font-medium', { 'font-bold': row.isGroup }]">{{ row.debitBalance ? formatCurrency(row.debitBalance) : '-' }}</span>
        </template>
        <template #creditBalance-data="{ row }">
          <span :class="['font-medium', { 'font-bold': row.isGroup }]">{{ row.creditBalance ? formatCurrency(row.creditBalance) : '-' }}</span>
        </template>
      </UTable>

      <!-- Totals Row -->
      <div v-if="totals" class="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-800 border-t font-bold text-sm">
        <span class="w-1/3">TOPLAM</span>
        <div class="flex gap-8 w-2/3 justify-end">
          <span>{{ formatCurrency(totals.debit) }}</span>
          <span>{{ formatCurrency(totals.credit) }}</span>
          <span>{{ formatCurrency(totals.debitBalance) }}</span>
          <span>{{ formatCurrency(totals.creditBalance) }}</span>
        </div>
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const { get } = useApi()
const { formatCurrency } = useCurrency()
const uiStore = useUiStore()

uiStore.setPageTitle('Mizan')
uiStore.setBreadcrumbs([{ label: 'Muhasebe' }, { label: 'Mizan' }])

const rows = ref<any[]>([])
const totals = ref<any>(null)
const loading = ref(true)

const now = new Date()
const filters = reactive({
  dateFrom: `${now.getFullYear()}-01-01`,
  dateTo: now.toISOString().split('T')[0],
  level: 2,
})

const columns = [
  { key: 'code', label: 'Hesap Kodu' },
  { key: 'name', label: 'Hesap Adi' },
  { key: 'debit', label: 'Borc' },
  { key: 'credit', label: 'Alacak' },
  { key: 'debitBalance', label: 'Borc Bakiye' },
  { key: 'creditBalance', label: 'Alacak Bakiye' },
]

async function loadTrialBalance() {
  loading.value = true
  try {
    const res = await get<{ data: { rows: any[]; totals: any } }>('/gl/trial-balance', filters)
    rows.value = res.data?.rows || []
    totals.value = res.data?.totals || null
  } catch {} finally { loading.value = false }
}

function exportExcel() {
  window.open(`/api/v1/gl/trial-balance/export?dateFrom=${filters.dateFrom}&dateTo=${filters.dateTo}&level=${filters.level}`, '_blank')
}

onMounted(() => { loadTrialBalance() })
</script>
