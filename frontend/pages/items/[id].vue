<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Urun Detay</h1>
        <p class="text-sm text-gray-500 mt-1">{{ item?.code }} - {{ item?.name }}</p>
      </div>
      <div class="flex gap-2">
        <UButton variant="outline" color="gray" label="Geri" icon="i-heroicons-arrow-left" to="/items" />
      </div>
    </div>

    <USkeleton v-if="loading" class="h-96" />

    <UTabs v-else :items="tabs" class="w-full">
      <template #item="{ item: tab }">
        <!-- Genel Tab -->
        <div v-if="tab.key === 'general'" class="pt-4">
          <UCard>
            <ItemForm
              :initial-data="item"
              :is-edit="true"
              :saving="saving"
              @submit="onSave"
              @cancel="navigateTo('/items')"
            />
          </UCard>
        </div>

        <!-- Varyantlar Tab -->
        <div v-if="tab.key === 'variants'" class="pt-4">
          <UCard>
            <template #header>
              <div class="flex items-center justify-between">
                <h3 class="font-semibold">Varyantlar</h3>
                <UButton size="sm" icon="i-heroicons-plus" label="Varyant Ekle" @click="showVariantModal = true" />
              </div>
            </template>
            <UTable :columns="variantColumns" :rows="variants" :loading="loadingVariants">
              <template #colorName-data="{ row }">
                <div class="flex items-center gap-2">
                  <div
                    class="w-4 h-4 rounded-full border"
                    :style="{ backgroundColor: row.colorHex || '#ccc' }"
                  />
                  <span>{{ row.colorName }}</span>
                </div>
              </template>
              <template #actions-data="{ row }">
                <UButton variant="ghost" color="red" size="xs" icon="i-heroicons-trash" @click="deleteVariant(row.id)" />
              </template>
            </UTable>
          </UCard>
        </div>

        <!-- Barkodlar Tab -->
        <div v-if="tab.key === 'barcodes'" class="pt-4">
          <UCard>
            <template #header>
              <div class="flex items-center justify-between">
                <h3 class="font-semibold">Barkodlar</h3>
                <UButton size="sm" icon="i-heroicons-plus" label="Barkod Ekle" @click="showBarcodeModal = true" />
              </div>
            </template>
            <UTable :columns="barcodeColumns" :rows="barcodes" :loading="loadingBarcodes">
              <template #actions-data="{ row }">
                <UButton variant="ghost" color="red" size="xs" icon="i-heroicons-trash" @click="deleteBarcode(row.id)" />
              </template>
            </UTable>
          </UCard>
        </div>

        <!-- Stok Seviyeleri Tab -->
        <div v-if="tab.key === 'stock'" class="pt-4">
          <UCard>
            <template #header>
              <h3 class="font-semibold">Stok Seviyeleri (Depo Bazli)</h3>
            </template>
            <UTable :columns="stockColumns" :rows="stockLevels" :loading="loadingStock">
              <template #quantity-data="{ row }">
                <span :class="row.quantity <= (row.minStock || 0) ? 'text-red-600 font-bold' : 'text-green-600 font-medium'">
                  {{ row.quantity }}
                </span>
              </template>
            </UTable>
          </UCard>
        </div>

        <!-- Gorseller Tab -->
        <div v-if="tab.key === 'images'" class="pt-4">
          <UCard>
            <template #header>
              <div class="flex items-center justify-between">
                <h3 class="font-semibold">Urun Gorselleri</h3>
                <UButton size="sm" icon="i-heroicons-photo" label="Gorsel Ekle" />
              </div>
            </template>
            <div v-if="images.length === 0" class="py-12 text-center text-gray-500">
              <UIcon name="i-heroicons-photo" class="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>Henuz gorsel eklenmedi</p>
            </div>
            <div v-else class="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div
                v-for="img in images"
                :key="img.id"
                class="relative aspect-square rounded-lg border border-gray-200 overflow-hidden group"
              >
                <img :src="img.url" :alt="img.alt" class="w-full h-full object-cover" />
                <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <UButton variant="ghost" color="white" icon="i-heroicons-trash" @click="deleteImage(img.id)" />
                </div>
              </div>
            </div>
          </UCard>
        </div>
      </template>
    </UTabs>

    <!-- Variant Modal -->
    <UModal v-model="showVariantModal">
      <UCard>
        <template #header>
          <h3 class="font-semibold">Yeni Varyant Ekle</h3>
        </template>
        <div class="space-y-4">
          <UFormGroup label="Renk">
            <UInput v-model="newVariant.colorName" placeholder="Renk adi" />
          </UFormGroup>
          <UFormGroup label="Beden">
            <UInput v-model="newVariant.sizeName" placeholder="Beden" />
          </UFormGroup>
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showVariantModal = false" />
            <UButton label="Ekle" @click="addVariant" />
          </div>
        </template>
      </UCard>
    </UModal>

    <!-- Barcode Modal -->
    <UModal v-model="showBarcodeModal">
      <UCard>
        <template #header>
          <h3 class="font-semibold">Yeni Barkod Ekle</h3>
        </template>
        <div class="space-y-4">
          <UFormGroup label="Barkod">
            <UInput v-model="newBarcode.barcode" placeholder="Barkod numarasi" />
          </UFormGroup>
          <UFormGroup label="Tip">
            <USelect v-model="newBarcode.type" :options="['EAN13', 'EAN8', 'UPC', 'CODE128', 'QR']" />
          </UFormGroup>
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton variant="ghost" color="gray" label="Iptal" @click="showBarcodeModal = false" />
            <UButton label="Ekle" @click="addBarcode" />
          </div>
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const route = useRoute()
const { get, put, post, del } = useApi()
const toast = useToast()
const uiStore = useUiStore()

const itemId = route.params.id as string

const item = ref<any>(null)
const loading = ref(true)
const saving = ref(false)
const variants = ref<any[]>([])
const barcodes = ref<any[]>([])
const stockLevels = ref<any[]>([])
const images = ref<any[]>([])
const loadingVariants = ref(false)
const loadingBarcodes = ref(false)
const loadingStock = ref(false)

const showVariantModal = ref(false)
const showBarcodeModal = ref(false)
const newVariant = reactive({ colorName: '', sizeName: '' })
const newBarcode = reactive({ barcode: '', type: 'EAN13' })

const tabs = [
  { key: 'general', label: 'Genel' },
  { key: 'variants', label: 'Varyantlar' },
  { key: 'barcodes', label: 'Barkodlar' },
  { key: 'stock', label: 'Stok Seviyeleri' },
  { key: 'images', label: 'Gorseller' },
]

const variantColumns = [
  { key: 'colorName', label: 'Renk' },
  { key: 'sizeName', label: 'Beden' },
  { key: 'sku', label: 'SKU' },
  { key: 'stockQuantity', label: 'Stok' },
  { key: 'actions', label: '' },
]

const barcodeColumns = [
  { key: 'barcode', label: 'Barkod' },
  { key: 'type', label: 'Tip' },
  { key: 'actions', label: '' },
]

const stockColumns = [
  { key: 'warehouseName', label: 'Depo' },
  { key: 'quantity', label: 'Mevcut Stok' },
  { key: 'reservedQuantity', label: 'Rezerve' },
  { key: 'availableQuantity', label: 'Kullanilabilir' },
]

async function loadItem() {
  loading.value = true
  try {
    const res = await get<{ data: any }>(`/items/${itemId}`)
    item.value = res.data
    uiStore.setPageTitle(res.data?.name || 'Urun Detay')
    uiStore.setBreadcrumbs([
      { label: 'Stok / Urunler', to: '/items' },
      { label: res.data?.name || 'Detay' },
    ])
  } catch {
    toast.add({ title: 'Hata', description: 'Urun yuklenemedi', color: 'red' })
  } finally {
    loading.value = false
  }
}

async function loadVariants() {
  loadingVariants.value = true
  try {
    const res = await get<{ data: any[] }>(`/items/${itemId}/variants`)
    variants.value = res.data || []
  } catch {} finally {
    loadingVariants.value = false
  }
}

async function loadBarcodes() {
  loadingBarcodes.value = true
  try {
    const res = await get<{ data: any[] }>(`/items/${itemId}/barcodes`)
    barcodes.value = res.data || []
  } catch {} finally {
    loadingBarcodes.value = false
  }
}

async function loadStock() {
  loadingStock.value = true
  try {
    const res = await get<{ data: any[] }>(`/items/${itemId}/stock`)
    stockLevels.value = res.data || []
  } catch {} finally {
    loadingStock.value = false
  }
}

async function onSave(data: any) {
  saving.value = true
  try {
    await put(`/items/${itemId}`, data)
    toast.add({ title: 'Basarili', description: 'Urun guncellendi', color: 'green', icon: 'i-heroicons-check-circle' })
  } catch {} finally {
    saving.value = false
  }
}

async function addVariant() {
  try {
    await post(`/items/${itemId}/variants`, newVariant)
    toast.add({ title: 'Basarili', description: 'Varyant eklendi', color: 'green' })
    showVariantModal.value = false
    newVariant.colorName = ''
    newVariant.sizeName = ''
    loadVariants()
  } catch {}
}

async function deleteVariant(variantId: number) {
  try {
    await del(`/items/${itemId}/variants/${variantId}`)
    loadVariants()
  } catch {}
}

async function addBarcode() {
  try {
    await post(`/items/${itemId}/barcodes`, newBarcode)
    toast.add({ title: 'Basarili', description: 'Barkod eklendi', color: 'green' })
    showBarcodeModal.value = false
    newBarcode.barcode = ''
    loadBarcodes()
  } catch {}
}

async function deleteBarcode(barcodeId: number) {
  try {
    await del(`/items/${itemId}/barcodes/${barcodeId}`)
    loadBarcodes()
  } catch {}
}

async function deleteImage(imageId: number) {
  try {
    await del(`/items/${itemId}/images/${imageId}`)
    images.value = images.value.filter((i) => i.id !== imageId)
  } catch {}
}

onMounted(() => {
  loadItem()
  loadVariants()
  loadBarcodes()
  loadStock()
})
</script>
