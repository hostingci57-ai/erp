<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Kullanici Yonetimi</h1>
        <p class="text-sm text-gray-500 mt-1">Sistem kullanicilarini yonetin</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Kullanici" @click="openCreate" />
    </div>

    <DataTable
      :columns="columns"
      :rows="users"
      :loading="loading"
      :total="total"
      :page-size="20"
      search-placeholder="Ad, soyad veya e-posta..."
      @search="onSearch"
      @page-change="onPageChange"
    >
      <template #name-data="{ row }">
        <div class="flex items-center gap-3">
          <UAvatar :text="`${row.firstName[0]}${row.lastName[0]}`" size="sm" />
          <div>
            <span class="font-medium text-gray-900 dark:text-white">{{ row.firstName }} {{ row.lastName }}</span>
            <p class="text-xs text-gray-400">{{ row.email }}</p>
          </div>
        </div>
      </template>

      <template #role-data="{ row }">
        <UBadge :color="row.role === 'admin' ? 'red' : 'blue'" variant="subtle" size="xs">
          {{ row.roleName || row.role }}
        </UBadge>
      </template>

      <template #lastLogin-data="{ row }">
        <span class="text-sm text-gray-500">{{ row.lastLogin ? formatDate(row.lastLogin) : 'Henuz giris yapmadi' }}</span>
      </template>

      <template #isActive-data="{ row }">
        <UToggle :model-value="row.isActive" @update:model-value="toggleActive(row)" />
      </template>

      <template #actions-data="{ row }">
        <UDropdown :items="getUserActions(row)" :popper="{ placement: 'bottom-end' }">
          <UButton variant="ghost" color="gray" icon="i-heroicons-ellipsis-vertical" size="xs" />
        </UDropdown>
      </template>
    </DataTable>

    <!-- Create/Edit Modal -->
    <UModal v-model="showModal" :ui="{ width: 'sm:max-w-xl' }">
      <UCard>
        <template #header><h3 class="font-semibold text-lg">{{ editingId ? 'Kullanici Duzenle' : 'Yeni Kullanici' }}</h3></template>
        <UForm :state="form" @submit="saveUser">
          <div class="space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <UFormGroup label="Ad" required>
                <UInput v-model="form.firstName" />
              </UFormGroup>
              <UFormGroup label="Soyad" required>
                <UInput v-model="form.lastName" />
              </UFormGroup>
            </div>
            <UFormGroup label="E-posta" required>
              <UInput v-model="form.email" type="email" />
            </UFormGroup>
            <UFormGroup v-if="!editingId" label="Sifre" required>
              <UInput v-model="form.password" type="password" />
            </UFormGroup>
            <UFormGroup label="Rol" required>
              <USelect v-model="form.roleId" :options="roleOptions" value-attribute="value" option-attribute="label" />
            </UFormGroup>
            <UFormGroup label="Sirketler">
              <div class="space-y-2">
                <UCheckbox
                  v-for="company in companies"
                  :key="company.id"
                  :model-value="form.companyIds.includes(company.id)"
                  :label="company.name"
                  @update:model-value="toggleCompany(company.id, $event)"
                />
              </div>
            </UFormGroup>
          </div>
        </UForm>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showModal = false" />
            <UButton :label="editingId ? 'Guncelle' : 'Kaydet'" :loading="saving" @click="saveUser" />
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

const { get, post, put, patch } = useApi()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Kullanici Yonetimi')
uiStore.setBreadcrumbs([{ label: 'Ayarlar' }, { label: 'Kullanicilar' }])

const users = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const currentPage = ref(1)
const searchQuery = ref('')
const showModal = ref(false)
const saving = ref(false)
const editingId = ref<number | null>(null)
const roleOptions = ref<{ label: string; value: number }[]>([])
const companies = ref<any[]>([])

const form = reactive({
  firstName: '', lastName: '', email: '', password: '', roleId: null as number | null, companyIds: [] as number[],
})

const columns = [
  { key: 'name', label: 'Kullanici' },
  { key: 'role', label: 'Rol' },
  { key: 'lastLogin', label: 'Son Giris' },
  { key: 'isActive', label: 'Aktif' },
  { key: 'actions', label: '' },
]

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY HH:mm') }

function getUserActions(row: any) {
  return [
    [
      { label: 'Duzenle', icon: 'i-heroicons-pencil-square', click: () => editUser(row) },
      { label: 'Sifre Sifirla', icon: 'i-heroicons-key', click: () => resetPassword(row) },
    ],
  ]
}

function toggleCompany(companyId: number, checked: boolean) {
  if (checked) { if (!form.companyIds.includes(companyId)) form.companyIds.push(companyId) }
  else { form.companyIds = form.companyIds.filter((id) => id !== companyId) }
}

function openCreate() {
  editingId.value = null
  Object.assign(form, { firstName: '', lastName: '', email: '', password: '', roleId: null, companyIds: [] })
  showModal.value = true
}

function editUser(row: any) {
  editingId.value = row.id
  Object.assign(form, {
    firstName: row.firstName, lastName: row.lastName, email: row.email, password: '',
    roleId: row.roleId, companyIds: row.companyIds || [],
  })
  showModal.value = true
}

async function loadUsers() {
  loading.value = true
  try {
    const res = await get<{ data: any[]; meta: { total: number } }>('/auth/users', { page: currentPage.value, limit: 20, search: searchQuery.value })
    users.value = res.data || []
    total.value = res.meta?.total || 0
  } catch {} finally { loading.value = false }
}

async function loadMeta() {
  try {
    const [rolesRes, companiesRes] = await Promise.all([
      get<{ data: any[] }>('/roles'),
      get<{ data: any[] }>('/auth/companies'),
    ])
    roleOptions.value = (rolesRes.data || []).map((r: any) => ({ label: r.name, value: r.id }))
    companies.value = companiesRes.data || []
  } catch {}
}

function onSearch(q: string) { searchQuery.value = q; currentPage.value = 1; loadUsers() }
function onPageChange(p: number) { currentPage.value = p; loadUsers() }

async function saveUser() {
  saving.value = true
  try {
    if (editingId.value) { await put(`/auth/users/${editingId.value}`, form) }
    else { await post('/auth/users', form) }
    toast.add({ title: 'Basarili', description: 'Kullanici kaydedildi', color: 'green' })
    showModal.value = false; loadUsers()
  } catch {} finally { saving.value = false }
}

async function toggleActive(row: any) {
  try {
    await patch(`/auth/users/${row.id}`, { isActive: !row.isActive })
    row.isActive = !row.isActive
  } catch {}
}

async function resetPassword(row: any) {
  if (!confirm(`${row.firstName} ${row.lastName} icin sifre sifirlama linki gonderilsin mi?`)) return
  try {
    await post(`/auth/users/${row.id}/reset-password`)
    toast.add({ title: 'Basarili', description: 'Sifre sifirlama linki gonderildi', color: 'green' })
  } catch {}
}

onMounted(() => { loadUsers(); loadMeta() })
</script>
