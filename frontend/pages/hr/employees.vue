<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Personel Yonetimi</h1>
        <p class="text-sm text-gray-500 mt-1">Personel listesi ve bilgileri</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Personel" @click="showModal = true" />
    </div>

    <DataTable
      :columns="columns"
      :rows="employees"
      :loading="loading"
      :total="total"
      :page-size="20"
      search-placeholder="Ad, soyad veya sicil no ile arayiniz..."
      @search="onSearch"
      @page-change="onPageChange"
    >
      <template #filters>
        <USelect v-model="filters.department" :options="departmentOptions" placeholder="Departman" class="w-40" @update:model-value="loadEmployees" />
        <USelect v-model="filters.status" :options="[{label:'Tumu',value:''},{label:'Aktif',value:'active'},{label:'Pasif',value:'inactive'}]" placeholder="Durum" class="w-28" @update:model-value="loadEmployees" />
      </template>

      <template #name-data="{ row }">
        <div class="flex items-center gap-3">
          <UAvatar :text="`${row.firstName[0]}${row.lastName[0]}`" size="sm" />
          <div>
            <span class="font-medium text-gray-900 dark:text-white">{{ row.firstName }} {{ row.lastName }}</span>
            <p class="text-xs text-gray-400">{{ row.employeeNo }}</p>
          </div>
        </div>
      </template>

      <template #department-data="{ row }">
        <UBadge color="blue" variant="subtle" size="xs">{{ row.department }}</UBadge>
      </template>

      <template #startDate-data="{ row }">{{ formatDate(row.startDate) }}</template>

      <template #salary-data="{ row }">
        <span class="font-medium">{{ formatCurrency(row.salary) }}</span>
      </template>

      <template #status-data="{ row }">
        <UBadge :color="row.status === 'active' ? 'green' : 'red'" variant="subtle" size="xs">
          {{ row.status === 'active' ? 'Aktif' : 'Pasif' }}
        </UBadge>
      </template>

      <template #actions-data="{ row }">
        <UButton variant="ghost" color="gray" size="xs" icon="i-heroicons-pencil-square" @click="editEmployee(row)" />
      </template>
    </DataTable>

    <!-- Create/Edit Modal -->
    <UModal v-model="showModal" :ui="{ width: 'sm:max-w-2xl' }">
      <UCard>
        <template #header><h3 class="font-semibold text-lg">{{ editingId ? 'Personel Duzenle' : 'Yeni Personel' }}</h3></template>
        <UForm :state="form" @submit="saveEmployee">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UFormGroup label="Sicil No" required>
              <UInput v-model="form.employeeNo" />
            </UFormGroup>
            <UFormGroup label="TC Kimlik No">
              <UInput v-model="form.nationalId" />
            </UFormGroup>
            <UFormGroup label="Ad" required>
              <UInput v-model="form.firstName" />
            </UFormGroup>
            <UFormGroup label="Soyad" required>
              <UInput v-model="form.lastName" />
            </UFormGroup>
            <UFormGroup label="Departman" required>
              <USelect v-model="form.department" :options="departmentList" />
            </UFormGroup>
            <UFormGroup label="Pozisyon">
              <UInput v-model="form.position" />
            </UFormGroup>
            <UFormGroup label="Ise Giris Tarihi" required>
              <UInput v-model="form.startDate" type="date" />
            </UFormGroup>
            <UFormGroup label="Maas" required>
              <CurrencyInput v-model="form.salary" />
            </UFormGroup>
            <UFormGroup label="E-posta">
              <UInput v-model="form.email" type="email" />
            </UFormGroup>
            <UFormGroup label="Telefon">
              <UInput v-model="form.phone" />
            </UFormGroup>
          </div>
        </UForm>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showModal = false" />
            <UButton :label="editingId ? 'Guncelle' : 'Kaydet'" :loading="saving" @click="saveEmployee" />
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

const { get, post, put } = useApi()
const { formatCurrency } = useCurrency()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Personel')
uiStore.setBreadcrumbs([{ label: 'Insan Kaynaklari' }, { label: 'Personel' }])

const employees = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const currentPage = ref(1)
const searchQuery = ref('')
const showModal = ref(false)
const saving = ref(false)
const editingId = ref<number | null>(null)
const filters = reactive({ department: '', status: '' })

const departmentList = ['Yazilim', 'Muhasebe', 'Satis', 'Pazarlama', 'IK', 'Depo', 'Uretim', 'Yonetim']
const departmentOptions = computed(() => [
  { label: 'Tum Departmanlar', value: '' },
  ...departmentList.map((d) => ({ label: d, value: d })),
])

const form = reactive({
  employeeNo: '', nationalId: '', firstName: '', lastName: '', department: '',
  position: '', startDate: '', salary: 0, email: '', phone: '',
})

const columns = [
  { key: 'name', label: 'Personel' },
  { key: 'department', label: 'Departman' },
  { key: 'position', label: 'Pozisyon' },
  { key: 'startDate', label: 'Giris Tarihi' },
  { key: 'salary', label: 'Maas' },
  { key: 'status', label: 'Durum' },
  { key: 'actions', label: '' },
]

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY') }

function editEmployee(row: any) {
  editingId.value = row.id
  Object.assign(form, {
    employeeNo: row.employeeNo, nationalId: row.nationalId, firstName: row.firstName,
    lastName: row.lastName, department: row.department, position: row.position,
    startDate: row.startDate?.split('T')[0] || '', salary: row.salary, email: row.email, phone: row.phone,
  })
  showModal.value = true
}

async function loadEmployees() {
  loading.value = true
  try {
    const params: Record<string, any> = { page: currentPage.value, limit: 20 }
    if (searchQuery.value) params.search = searchQuery.value
    if (filters.department) params.department = filters.department
    if (filters.status) params.status = filters.status
    const res = await get<{ data: any[]; meta: { total: number } }>('/hr/employees', params)
    employees.value = res.data || []
    total.value = res.meta?.total || 0
  } catch {} finally { loading.value = false }
}

function onSearch(q: string) { searchQuery.value = q; currentPage.value = 1; loadEmployees() }
function onPageChange(p: number) { currentPage.value = p; loadEmployees() }

async function saveEmployee() {
  saving.value = true
  try {
    if (editingId.value) {
      await put(`/hr/employees/${editingId.value}`, form)
    } else {
      await post('/hr/employees', form)
    }
    toast.add({ title: 'Basarili', description: 'Personel kaydedildi', color: 'green' })
    showModal.value = false
    editingId.value = null
    loadEmployees()
  } catch {} finally { saving.value = false }
}

onMounted(() => { loadEmployees() })
</script>
