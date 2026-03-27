<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Bordro Yonetimi</h1>
        <p class="text-sm text-gray-500 mt-1">Aylik bordro hesaplamalari</p>
      </div>
      <UButton icon="i-heroicons-calculator" label="Bordro Hesapla" @click="calculatePayroll" />
    </div>

    <!-- Period Selector -->
    <UCard>
      <div class="flex flex-wrap items-end gap-4">
        <UFormGroup label="Yil">
          <USelect v-model="selectedYear" :options="yearOptions" class="w-28" />
        </UFormGroup>
        <UFormGroup label="Ay">
          <USelect v-model="selectedMonth" :options="monthOptions" class="w-36" />
        </UFormGroup>
        <UButton label="Listele" @click="loadPayroll" />
        <UButton variant="outline" icon="i-heroicons-arrow-down-tray" label="Excel" @click="exportExcel" />
      </div>
    </UCard>

    <!-- Summary -->
    <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <StatCard label="Toplam Brut" :value="summary.totalGross" icon="i-heroicons-currency-dollar" color="blue" is-currency />
      <StatCard label="Toplam Kesinti" :value="summary.totalDeductions" icon="i-heroicons-minus-circle" color="red" is-currency />
      <StatCard label="Toplam Net" :value="summary.totalNet" icon="i-heroicons-check-circle" color="green" is-currency />
      <StatCard label="Personel Sayisi" :value="summary.employeeCount" icon="i-heroicons-users" color="purple" />
    </div>

    <!-- Payroll Table -->
    <UCard :ui="{ body: { padding: '' } }">
      <UTable :columns="columns" :rows="payrollItems" :loading="loading">
        <template #employeeName-data="{ row }">
          <div class="flex items-center gap-2">
            <UAvatar :text="`${row.firstName[0]}${row.lastName[0]}`" size="xs" />
            <span class="font-medium">{{ row.firstName }} {{ row.lastName }}</span>
          </div>
        </template>
        <template #grossSalary-data="{ row }">{{ formatCurrency(row.grossSalary) }}</template>
        <template #sgkEmployee-data="{ row }">{{ formatCurrency(row.sgkEmployee) }}</template>
        <template #incomeTax-data="{ row }">{{ formatCurrency(row.incomeTax) }}</template>
        <template #stampTax-data="{ row }">{{ formatCurrency(row.stampTax) }}</template>
        <template #netSalary-data="{ row }">
          <span class="font-bold text-green-600">{{ formatCurrency(row.netSalary) }}</span>
        </template>
        <template #status-data="{ row }">
          <UBadge :color="row.status === 'paid' ? 'green' : row.status === 'calculated' ? 'blue' : 'amber'" variant="subtle" size="xs">
            {{ { calculated: 'Hesaplandi', approved: 'Onaylandi', paid: 'Odendi' }[row.status as string] || row.status }}
          </UBadge>
        </template>
      </UTable>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const { get, post } = useApi()
const { formatCurrency } = useCurrency()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Bordro')
uiStore.setBreadcrumbs([{ label: 'Insan Kaynaklari' }, { label: 'Bordro' }])

const now = new Date()
const selectedYear = ref(String(now.getFullYear()))
const selectedMonth = ref(String(now.getMonth() + 1).padStart(2, '0'))
const payrollItems = ref<any[]>([])
const loading = ref(true)
const summary = reactive({ totalGross: 0, totalDeductions: 0, totalNet: 0, employeeCount: 0 })

const yearOptions = Array.from({ length: 5 }, (_, i) => String(now.getFullYear() - i))
const monthOptions = [
  { label: 'Ocak', value: '01' }, { label: 'Subat', value: '02' }, { label: 'Mart', value: '03' },
  { label: 'Nisan', value: '04' }, { label: 'Mayis', value: '05' }, { label: 'Haziran', value: '06' },
  { label: 'Temmuz', value: '07' }, { label: 'Agustos', value: '08' }, { label: 'Eylul', value: '09' },
  { label: 'Ekim', value: '10' }, { label: 'Kasim', value: '11' }, { label: 'Aralik', value: '12' },
]

const columns = [
  { key: 'employeeName', label: 'Personel' },
  { key: 'department', label: 'Departman' },
  { key: 'grossSalary', label: 'Brut Maas' },
  { key: 'sgkEmployee', label: 'SGK Isci' },
  { key: 'incomeTax', label: 'Gelir Vergisi' },
  { key: 'stampTax', label: 'Damga V.' },
  { key: 'netSalary', label: 'Net Maas' },
  { key: 'status', label: 'Durum' },
]

async function loadPayroll() {
  loading.value = true
  try {
    const res = await get<{ data: { items: any[]; summary: any } }>('/payroll', {
      year: selectedYear.value, month: selectedMonth.value,
    })
    payrollItems.value = res.data?.items || []
    if (res.data?.summary) Object.assign(summary, res.data.summary)
  } catch {} finally { loading.value = false }
}

async function calculatePayroll() {
  try {
    await post('/payroll/calculate', { year: selectedYear.value, month: selectedMonth.value })
    toast.add({ title: 'Basarili', description: 'Bordro hesaplandi', color: 'green' })
    loadPayroll()
  } catch {}
}

function exportExcel() {
  window.open(`/api/v1/payroll/export?year=${selectedYear.value}&month=${selectedMonth.value}`, '_blank')
}

onMounted(() => { loadPayroll() })
</script>
