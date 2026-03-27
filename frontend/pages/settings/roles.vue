<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Rol Yonetimi</h1>
        <p class="text-sm text-gray-500 mt-1">Kullanici rollerini ve yetkilerini yonetin</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Rol" @click="showModal = true" />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <UCard v-for="role in roles" :key="role.id">
        <div class="flex items-start justify-between mb-4">
          <div>
            <h3 class="font-semibold text-gray-900 dark:text-white">{{ role.name }}</h3>
            <p class="text-sm text-gray-500">{{ role.description }}</p>
          </div>
          <UDropdown :items="getRoleActions(role)" :popper="{ placement: 'bottom-end' }">
            <UButton variant="ghost" color="gray" icon="i-heroicons-ellipsis-vertical" size="xs" />
          </UDropdown>
        </div>

        <div class="space-y-2">
          <p class="text-xs font-medium text-gray-400 uppercase">Yetkiler ({{ role.permissions?.length || 0 }})</p>
          <div class="flex flex-wrap gap-1">
            <UBadge
              v-for="perm in (role.permissions || []).slice(0, 8)"
              :key="perm"
              color="blue"
              variant="subtle"
              size="xs"
            >
              {{ perm }}
            </UBadge>
            <UBadge v-if="(role.permissions?.length || 0) > 8" color="gray" variant="subtle" size="xs">
              +{{ role.permissions.length - 8 }} daha
            </UBadge>
          </div>
        </div>

        <div class="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between text-xs text-gray-400">
          <span>{{ role.userCount || 0 }} kullanici</span>
          <UBadge :color="role.isSystem ? 'purple' : 'gray'" variant="subtle" size="xs">
            {{ role.isSystem ? 'Sistem' : 'Ozel' }}
          </UBadge>
        </div>
      </UCard>
    </div>

    <!-- Create/Edit Modal -->
    <UModal v-model="showModal" :ui="{ width: 'sm:max-w-2xl' }">
      <UCard>
        <template #header><h3 class="font-semibold text-lg">{{ editingId ? 'Rol Duzenle' : 'Yeni Rol' }}</h3></template>
        <div class="space-y-4">
          <UFormGroup label="Rol Adi" required>
            <UInput v-model="form.name" placeholder="Satis Yoneticisi" />
          </UFormGroup>
          <UFormGroup label="Aciklama">
            <UTextarea v-model="form.description" :rows="2" />
          </UFormGroup>
          <UFormGroup label="Yetkiler">
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto">
              <UCheckbox
                v-for="perm in availablePermissions"
                :key="perm.value"
                :model-value="form.permissions.includes(perm.value)"
                :label="perm.label"
                @update:model-value="togglePermission(perm.value, $event)"
              />
            </div>
          </UFormGroup>
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showModal = false" />
            <UButton :label="editingId ? 'Guncelle' : 'Kaydet'" :loading="saving" @click="saveRole" />
          </div>
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const { get, post, put, del } = useApi()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Rol Yonetimi')
uiStore.setBreadcrumbs([{ label: 'Ayarlar' }, { label: 'Roller' }])

const roles = ref<any[]>([])
const showModal = ref(false)
const saving = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({ name: '', description: '', permissions: [] as string[] })

const availablePermissions = [
  { label: 'Stok Okuma', value: 'items.read' },
  { label: 'Stok Yazma', value: 'items.write' },
  { label: 'Stok Silme', value: 'items.delete' },
  { label: 'Siparis Okuma', value: 'orders.read' },
  { label: 'Siparis Yazma', value: 'orders.write' },
  { label: 'Siparis Silme', value: 'orders.delete' },
  { label: 'Fatura Okuma', value: 'invoices.read' },
  { label: 'Fatura Yazma', value: 'invoices.write' },
  { label: 'Cari Okuma', value: 'accounts.read' },
  { label: 'Cari Yazma', value: 'accounts.write' },
  { label: 'Finans Okuma', value: 'finance.read' },
  { label: 'Finans Yazma', value: 'finance.write' },
  { label: 'Muhasebe Okuma', value: 'gl.read' },
  { label: 'Muhasebe Yazma', value: 'gl.write' },
  { label: 'IK Okuma', value: 'hr.read' },
  { label: 'IK Yazma', value: 'hr.write' },
  { label: 'Depo Okuma', value: 'warehouse.read' },
  { label: 'Depo Yazma', value: 'warehouse.write' },
  { label: 'POS Kullanim', value: 'pos.use' },
  { label: 'Raporlar', value: 'reports.read' },
  { label: 'Ayarlar', value: 'settings.manage' },
  { label: 'Kullanici Yonetimi', value: 'users.manage' },
]

function getRoleActions(role: any) {
  return [
    [
      { label: 'Duzenle', icon: 'i-heroicons-pencil-square', click: () => editRole(role) },
    ],
    ...(!role.isSystem ? [[{ label: 'Sil', icon: 'i-heroicons-trash', class: 'text-red-500', click: () => deleteRole(role) }]] : []),
  ]
}

function togglePermission(perm: string, checked: boolean) {
  if (checked) {
    if (!form.permissions.includes(perm)) form.permissions.push(perm)
  } else {
    form.permissions = form.permissions.filter((p) => p !== perm)
  }
}

function editRole(role: any) {
  editingId.value = role.id
  Object.assign(form, { name: role.name, description: role.description, permissions: [...(role.permissions || [])] })
  showModal.value = true
}

async function loadRoles() {
  try {
    const res = await get<{ data: any[] }>('/roles')
    roles.value = res.data || []
  } catch {}
}

async function saveRole() {
  saving.value = true
  try {
    if (editingId.value) { await put(`/roles/${editingId.value}`, form) }
    else { await post('/roles', form) }
    toast.add({ title: 'Basarili', description: 'Rol kaydedildi', color: 'green' })
    showModal.value = false; editingId.value = null; loadRoles()
  } catch {} finally { saving.value = false }
}

async function deleteRole(role: any) {
  if (!confirm(`"${role.name}" rolunu silmek istediginize emin misiniz?`)) return
  try { await del(`/roles/${role.id}`); toast.add({ title: 'Basarili', description: 'Rol silindi', color: 'green' }); loadRoles() } catch {}
}

onMounted(() => { loadRoles() })
</script>
