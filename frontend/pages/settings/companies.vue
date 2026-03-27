<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Sirket Ayarlari</h1>
        <p class="text-sm text-gray-500 mt-1">Sirket bilgilerini ve ayarlarini yonetin</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Sirket" @click="openCreate" />
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <UCard v-for="company in companies" :key="company.id">
        <template #header>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <UIcon name="i-heroicons-building-office-2" class="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 class="font-semibold text-gray-900 dark:text-white">{{ company.name }}</h3>
                <p class="text-xs text-gray-500">{{ company.taxNumber }}</p>
              </div>
            </div>
            <UButton variant="ghost" color="gray" icon="i-heroicons-pencil-square" size="xs" @click="editCompany(company)" />
          </div>
        </template>

        <div class="space-y-3 text-sm">
          <div class="flex justify-between">
            <span class="text-gray-500">Vergi Dairesi</span>
            <span>{{ company.taxOffice || '-' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Telefon</span>
            <span>{{ company.phone || '-' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">E-posta</span>
            <span>{{ company.email || '-' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Adres</span>
            <span class="text-right max-w-[60%]">{{ company.address || '-' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Para Birimi</span>
            <UBadge color="blue" variant="subtle" size="xs">{{ company.defaultCurrency || 'TRY' }}</UBadge>
          </div>
          <div class="flex justify-between">
            <span class="text-gray-500">Durum</span>
            <UBadge :color="company.isActive ? 'green' : 'red'" variant="subtle" size="xs">
              {{ company.isActive ? 'Aktif' : 'Pasif' }}
            </UBadge>
          </div>
        </div>
      </UCard>
    </div>

    <!-- Create/Edit Modal -->
    <UModal v-model="showModal" :ui="{ width: 'sm:max-w-2xl' }">
      <UCard>
        <template #header><h3 class="font-semibold text-lg">{{ editingId ? 'Sirket Duzenle' : 'Yeni Sirket' }}</h3></template>
        <UForm :state="form" @submit="saveCompany">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <UFormGroup label="Sirket Adi" required class="sm:col-span-2">
              <UInput v-model="form.name" placeholder="Sirket adi" />
            </UFormGroup>
            <UFormGroup label="VKN" required>
              <UInput v-model="form.taxNumber" placeholder="Vergi kimlik numarasi" />
            </UFormGroup>
            <UFormGroup label="Vergi Dairesi" required>
              <UInput v-model="form.taxOffice" placeholder="Vergi dairesi" />
            </UFormGroup>
            <UFormGroup label="Telefon">
              <UInput v-model="form.phone" placeholder="Telefon" />
            </UFormGroup>
            <UFormGroup label="E-posta">
              <UInput v-model="form.email" type="email" placeholder="E-posta" />
            </UFormGroup>
            <UFormGroup label="Web Sitesi">
              <UInput v-model="form.website" placeholder="www.sirket.com" />
            </UFormGroup>
            <UFormGroup label="Varsayilan Para Birimi">
              <USelect v-model="form.defaultCurrency" :options="['TRY','USD','EUR','GBP']" />
            </UFormGroup>
            <UFormGroup label="Adres" class="sm:col-span-2">
              <UTextarea v-model="form.address" :rows="2" placeholder="Adres" />
            </UFormGroup>
            <UFormGroup label="e-Fatura Kullanici Adi">
              <UInput v-model="form.eInvoiceUsername" placeholder="e-Fatura kullanici adi" />
            </UFormGroup>
            <UFormGroup label="e-Fatura Sifre">
              <UInput v-model="form.eInvoicePassword" type="password" placeholder="e-Fatura sifre" />
            </UFormGroup>
            <UCheckbox v-model="form.isActive" label="Aktif" />
          </div>
        </UForm>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showModal = false" />
            <UButton :label="editingId ? 'Guncelle' : 'Kaydet'" :loading="saving" @click="saveCompany" />
          </div>
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const { get, post, put } = useApi()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Sirket Ayarlari')
uiStore.setBreadcrumbs([{ label: 'Ayarlar' }, { label: 'Sirketler' }])

const companies = ref<any[]>([])
const showModal = ref(false)
const saving = ref(false)
const editingId = ref<number | null>(null)

const form = reactive({
  name: '', taxNumber: '', taxOffice: '', phone: '', email: '', website: '',
  defaultCurrency: 'TRY', address: '', eInvoiceUsername: '', eInvoicePassword: '', isActive: true,
})

function openCreate() {
  editingId.value = null
  Object.assign(form, { name: '', taxNumber: '', taxOffice: '', phone: '', email: '', website: '', defaultCurrency: 'TRY', address: '', eInvoiceUsername: '', eInvoicePassword: '', isActive: true })
  showModal.value = true
}

function editCompany(company: any) {
  editingId.value = company.id
  Object.assign(form, {
    name: company.name, taxNumber: company.taxNumber, taxOffice: company.taxOffice,
    phone: company.phone, email: company.email, website: company.website,
    defaultCurrency: company.defaultCurrency || 'TRY', address: company.address,
    eInvoiceUsername: company.eInvoiceUsername, eInvoicePassword: '', isActive: company.isActive,
  })
  showModal.value = true
}

async function loadCompanies() {
  try {
    const res = await get<{ data: any[] }>('/auth/companies')
    companies.value = res.data || []
  } catch {}
}

async function saveCompany() {
  saving.value = true
  try {
    if (editingId.value) { await put(`/auth/companies/${editingId.value}`, form) }
    else { await post('/auth/companies', form) }
    toast.add({ title: 'Basarili', description: 'Sirket kaydedildi', color: 'green' })
    showModal.value = false; loadCompanies()
  } catch {} finally { saving.value = false }
}

onMounted(() => { loadCompanies() })
</script>
