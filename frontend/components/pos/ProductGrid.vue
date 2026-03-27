<template>
  <div class="flex flex-col h-full">
    <!-- Search + Categories -->
    <div class="p-3 space-y-3 border-b border-gray-200 dark:border-gray-700">
      <UInput
        v-model="searchQuery"
        icon="i-heroicons-magnifying-glass"
        placeholder="Barkod okutun veya urun arayiniz..."
        size="lg"
        autofocus
        @keydown.enter="onBarcodeEnter"
        @input="onSearch"
      />

      <div class="flex gap-2 overflow-x-auto pb-1">
        <UButton
          v-for="cat in categories"
          :key="cat.value"
          :variant="selectedCategory === cat.value ? 'solid' : 'outline'"
          :color="selectedCategory === cat.value ? 'blue' : 'gray'"
          size="sm"
          :label="cat.label"
          @click="selectCategory(cat.value)"
        />
      </div>
    </div>

    <!-- Product Grid -->
    <div class="flex-1 overflow-y-auto p-3">
      <div v-if="loading" class="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        <USkeleton v-for="i in 15" :key="i" class="h-28 rounded-lg" />
      </div>

      <div
        v-else-if="products.length > 0"
        class="grid grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"
      >
        <button
          v-for="product in products"
          :key="product.id"
          class="flex flex-col items-center justify-center p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 hover:shadow-md transition-all text-center"
          @click="$emit('select', product)"
        >
          <div class="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mb-2">
            <UIcon name="i-heroicons-cube" class="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <span class="text-xs font-medium text-gray-900 dark:text-white line-clamp-2">
            {{ product.name }}
          </span>
          <span class="text-xs text-gray-500 mt-0.5">{{ product.code }}</span>
          <span class="text-sm font-bold text-blue-600 dark:text-blue-400 mt-1">
            {{ formatCurrency(product.price) }}
          </span>
        </button>
      </div>

      <div v-else class="flex flex-col items-center justify-center h-full text-gray-400">
        <UIcon name="i-heroicons-magnifying-glass" class="w-12 h-12 mb-2" />
        <span class="text-sm">Urun bulunamadi</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Product {
  id: number
  code: string
  name: string
  barcode?: string
  price: number
  vatRate: number
  unit: string
  stockQuantity?: number
}

const emit = defineEmits<{
  select: [product: Product]
}>()

const { get } = useApi()
const { formatCurrency } = useCurrency()

const searchQuery = ref('')
const selectedCategory = ref('all')
const products = ref<Product[]>([])
const loading = ref(false)

const categories = ref([
  { label: 'Tumu', value: 'all' },
  { label: 'Gida', value: 'food' },
  { label: 'Icecek', value: 'beverage' },
  { label: 'Temizlik', value: 'cleaning' },
  { label: 'Kirtasiye', value: 'stationery' },
  { label: 'Elektronik', value: 'electronics' },
  { label: 'Diger', value: 'other' },
])

let searchTimeout: ReturnType<typeof setTimeout>

async function loadProducts(query?: string, category?: string) {
  loading.value = true
  try {
    const params: Record<string, any> = { limit: 50 }
    if (query) params.search = query
    if (category && category !== 'all') params.category = category
    const res = await get<{ data: Product[] }>('/items', params)
    products.value = res.data || []
  } catch {
    products.value = []
  } finally {
    loading.value = false
  }
}

function onSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    loadProducts(searchQuery.value, selectedCategory.value)
  }, 300)
}

async function onBarcodeEnter() {
  if (!searchQuery.value) return
  try {
    const res = await get<{ data: Product[] }>('/items', {
      barcode: searchQuery.value,
      limit: 1,
    })
    if (res.data?.length > 0) {
      emit('select', res.data[0])
      searchQuery.value = ''
    }
  } catch {}
}

function selectCategory(cat: string) {
  selectedCategory.value = cat
  loadProducts(searchQuery.value, cat)
}

onMounted(() => {
  loadProducts()
})
</script>
