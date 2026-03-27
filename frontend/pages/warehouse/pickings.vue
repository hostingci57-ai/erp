<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Toplama Listeleri</h1>
        <p class="text-sm text-gray-500 mt-1">Depo toplama islemlerini yonetin</p>
      </div>
      <UButton icon="i-heroicons-plus" label="Yeni Toplama" @click="showModal = true" />
    </div>

    <DataTable
      :columns="columns"
      :rows="pickings"
      :loading="loading"
      :total="total"
      :page-size="20"
      search-placeholder="Toplama no veya siparis no..."
      @search="onSearch"
      @page-change="onPageChange"
    >
      <template #filters>
        <USelect v-model="filters.status" :options="statusOptions" placeholder="Durum" class="w-36" @update:model-value="loadPickings" />
      </template>

      <template #createdAt-data="{ row }">{{ formatDate(row.createdAt) }}</template>

      <template #status-data="{ row }">
        <UBadge :color="getStatusColor(row.status)" variant="subtle" size="xs">
          {{ getStatusLabel(row.status) }}
        </UBadge>
      </template>

      <template #progress-data="{ row }">
        <div class="flex items-center gap-2">
          <div class="w-24 bg-gray-200 rounded-full h-2">
            <div class="bg-blue-600 h-2 rounded-full" :style="{ width: `${row.progress}%` }" />
          </div>
          <span class="text-xs text-gray-500">%{{ row.progress }}</span>
        </div>
      </template>

      <template #actions-data="{ row }">
        <div class="flex gap-1">
          <UButton v-if="row.status === 'pending'" variant="ghost" color="blue" size="xs" icon="i-heroicons-play" title="Basla" @click="updateStatus(row.id, 'in_progress')" />
          <UButton v-if="row.status === 'in_progress'" variant="ghost" color="green" size="xs" icon="i-heroicons-check" title="Tamamla" @click="updateStatus(row.id, 'completed')" />
        </div>
      </template>
    </DataTable>

    <!-- Create Modal -->
    <UModal v-model="showModal">
      <UCard>
        <template #header><h3 class="font-semibold text-lg">Yeni Toplama Listesi</h3></template>
        <div class="space-y-4">
          <UFormGroup label="Siparis No" required>
            <UInput v-model="newPicking.orderNumber" placeholder="Siparis numarasi" />
          </UFormGroup>
          <UFormGroup label="Oncelik">
            <USelect v-model="newPicking.priority" :options="[{label:'Dusuk',value:'low'},{label:'Normal',value:'normal'},{label:'Yuksek',value:'high'},{label:'Acil',value:'urgent'}]" />
          </UFormGroup>
          <UFormGroup label="Atanan Personel">
            <UInput v-model="newPicking.assignedTo" placeholder="Personel adi" />
          </UFormGroup>
          <UFormGroup label="Not">
            <UTextarea v-model="newPicking.notes" :rows="2" />
          </UFormGroup>
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showModal = false" />
            <UButton label="Olustur" :loading="saving" @click="createPicking" />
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

uiStore.setPageTitle('Toplama Listeleri')
uiStore.setBreadcrumbs([{ label: 'Depo' }, { label: 'Toplama' }])

const pickings = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const currentPage = ref(1)
const searchQuery = ref('')
const showModal = ref(false)
const saving = ref(false)
const filters = reactive({ status: '' })

const newPicking = reactive({ orderNumber: '', priority: 'normal', assignedTo: '', notes: '' })

const columns = [
  { key: 'pickingNo', label: 'Toplama No' },
  { key: 'orderNumber', label: 'Siparis No' },
  { key: 'assignedTo', label: 'Atanan' },
  { key: 'itemCount', label: 'Kalem Sayisi' },
  { key: 'progress', label: 'Ilerleme' },
  { key: 'createdAt', label: 'Olusturma' },
  { key: 'status', label: 'Durum' },
  { key: 'actions', label: '' },
]

const statusOptions = [
  { label: 'Tumu', value: '' },
  { label: 'Bekleyen', value: 'pending' },
  { label: 'Devam Eden', value: 'in_progress' },
  { label: 'Tamamlanan', value: 'completed' },
]

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY HH:mm') }
function getStatusColor(s: string) { return ({ pending: 'amber', in_progress: 'blue', completed: 'green' }[s] || 'gray') as any }
function getStatusLabel(s: string) { return { pending: 'Bekleyen', in_progress: 'Devam Ediyor', completed: 'Tamamlandi' }[s] || s }

async function loadPickings() {
  loading.value = true
  try {
    const res = await get<{ data: any[]; meta: { total: number } }>('/pickings', { page: currentPage.value, limit: 20, search: searchQuery.value, ...filters })
    pickings.value = res.data || []
    total.value = res.meta?.total || 0
  } catch {} finally { loading.value = false }
}

function onSearch(q: string) { searchQuery.value = q; currentPage.value = 1; loadPickings() }
function onPageChange(p: number) { currentPage.value = p; loadPickings() }

async function updateStatus(id: number, status: string) {
  try {
    await patch(`/pickings/${id}`, { status })
    toast.add({ title: 'Basarili', description: 'Durum guncellendi', color: 'green' })
    loadPickings()
  } catch {}
}

async function createPicking() {
  saving.value = true
  try {
    await post('/pickings', newPicking)
    toast.add({ title: 'Basarili', description: 'Toplama listesi olusturuldu', color: 'green' })
    showModal.value = false
    loadPickings()
  } catch {} finally { saving.value = false }
}

onMounted(() => { loadPickings() })
</script>
