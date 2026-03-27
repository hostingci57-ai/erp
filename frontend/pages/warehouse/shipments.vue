<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Sevkiyat Yonetimi</h1>
        <p class="text-sm text-gray-500 mt-1">Sevkiyat listesi ve takip</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Sevkiyat" @click="showModal = true" />
    </div>

    <!-- Summary -->
    <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <StatCard label="Bekleyen" :value="summary.pending" icon="i-heroicons-clock" color="amber" />
      <StatCard label="Hazirlanan" :value="summary.preparing" icon="i-heroicons-archive-box" color="blue" />
      <StatCard label="Gonderilen" :value="summary.shipped" icon="i-heroicons-truck" color="purple" />
      <StatCard label="Teslim Edilen" :value="summary.delivered" icon="i-heroicons-check-circle" color="green" />
    </div>

    <DataTable
      :columns="columns"
      :rows="shipments"
      :loading="loading"
      :total="total"
      :page-size="20"
      search-placeholder="Sevkiyat no veya siparis no..."
      @search="onSearch"
      @page-change="onPageChange"
    >
      <template #filters>
        <USelect v-model="filters.status" :options="statusOptions" placeholder="Durum" class="w-36" @update:model-value="loadShipments" />
      </template>

      <template #shipmentDate-data="{ row }">{{ formatDate(row.shipmentDate) }}</template>

      <template #status-data="{ row }">
        <UBadge :color="getStatusColor(row.status)" variant="subtle" size="xs">
          {{ getStatusLabel(row.status) }}
        </UBadge>
      </template>

      <template #actions-data="{ row }">
        <div class="flex gap-1">
          <UButton v-if="row.status === 'pending'" variant="ghost" color="blue" size="xs" icon="i-heroicons-play" title="Hazirla" @click="updateStatus(row.id, 'preparing')" />
          <UButton v-if="row.status === 'preparing'" variant="ghost" color="purple" size="xs" icon="i-heroicons-truck" title="Gonder" @click="updateStatus(row.id, 'shipped')" />
          <UButton v-if="row.status === 'shipped'" variant="ghost" color="green" size="xs" icon="i-heroicons-check" title="Teslim" @click="updateStatus(row.id, 'delivered')" />
        </div>
      </template>
    </DataTable>

    <!-- Create Modal -->
    <UModal v-model="showModal">
      <UCard>
        <template #header><h3 class="font-semibold text-lg">Yeni Sevkiyat</h3></template>
        <div class="space-y-4">
          <UFormGroup label="Siparis No" required>
            <UInput v-model="newShipment.orderNumber" placeholder="SIP-001" />
          </UFormGroup>
          <UFormGroup label="Sevk Tarihi" required>
            <UInput v-model="newShipment.shipmentDate" type="date" />
          </UFormGroup>
          <UFormGroup label="Kargo Firmasi">
            <UInput v-model="newShipment.carrier" placeholder="Kargo firmasi" />
          </UFormGroup>
          <UFormGroup label="Takip No">
            <UInput v-model="newShipment.trackingNo" placeholder="Kargo takip numarasi" />
          </UFormGroup>
          <UFormGroup label="Not">
            <UTextarea v-model="newShipment.notes" :rows="2" />
          </UFormGroup>
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showModal = false" />
            <UButton label="Olustur" :loading="saving" @click="createShipment" />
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

const { get, post, patch } = useApi()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Sevkiyat')
uiStore.setBreadcrumbs([{ label: 'Depo' }, { label: 'Sevkiyat' }])

const shipments = ref<any[]>([])
const summary = reactive({ pending: 0, preparing: 0, shipped: 0, delivered: 0 })
const loading = ref(true)
const total = ref(0)
const currentPage = ref(1)
const searchQuery = ref('')
const showModal = ref(false)
const saving = ref(false)
const filters = reactive({ status: '' })

const today = new Date().toISOString().split('T')[0]
const newShipment = reactive({ orderNumber: '', shipmentDate: today, carrier: '', trackingNo: '', notes: '' })

const columns = [
  { key: 'shipmentNo', label: 'Sevkiyat No' },
  { key: 'orderNumber', label: 'Siparis No' },
  { key: 'currAccountName', label: 'Musteri' },
  { key: 'shipmentDate', label: 'Sevk Tarihi' },
  { key: 'carrier', label: 'Kargo' },
  { key: 'trackingNo', label: 'Takip No' },
  { key: 'status', label: 'Durum' },
  { key: 'actions', label: '' },
]

const statusOptions = [
  { label: 'Tumu', value: '' },
  { label: 'Bekleyen', value: 'pending' },
  { label: 'Hazirlanan', value: 'preparing' },
  { label: 'Gonderilen', value: 'shipped' },
  { label: 'Teslim Edilen', value: 'delivered' },
]

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY') }
function getStatusColor(s: string) { return ({ pending: 'amber', preparing: 'blue', shipped: 'purple', delivered: 'green' }[s] || 'gray') as any }
function getStatusLabel(s: string) { return { pending: 'Bekleyen', preparing: 'Hazirlaniyor', shipped: 'Gonderildi', delivered: 'Teslim Edildi' }[s] || s }

async function loadShipments() {
  loading.value = true
  try {
    const [listRes, sumRes] = await Promise.all([
      get<{ data: any[]; meta: { total: number } }>('/shipments', { page: currentPage.value, limit: 20, search: searchQuery.value, ...filters }),
      get<{ data: any }>('/shipments/summary'),
    ])
    shipments.value = listRes.data || []
    total.value = listRes.meta?.total || 0
    if (sumRes.data) Object.assign(summary, sumRes.data)
  } catch {} finally { loading.value = false }
}

function onSearch(q: string) { searchQuery.value = q; currentPage.value = 1; loadShipments() }
function onPageChange(p: number) { currentPage.value = p; loadShipments() }

async function updateStatus(id: number, status: string) {
  try {
    await patch(`/shipments/${id}`, { status })
    toast.add({ title: 'Basarili', description: 'Durum guncellendi', color: 'green' })
    loadShipments()
  } catch {}
}

async function createShipment() {
  saving.value = true
  try {
    await post('/shipments', newShipment)
    toast.add({ title: 'Basarili', description: 'Sevkiyat olusturuldu', color: 'green' })
    showModal.value = false
    loadShipments()
  } catch {} finally { saving.value = false }
}

onMounted(() => { loadShipments() })
</script>
