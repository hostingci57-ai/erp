<template>
  <div class="relative">
    <UFormGroup :label="label" :required="required" :error="error">
      <UInput
        v-model="searchText"
        :placeholder="placeholder"
        icon="i-heroicons-magnifying-glass"
        :loading="loading"
        @input="onSearch"
        @focus="showDropdown = true"
        @blur="onBlur"
        @keydown.enter.prevent="onEnter"
      />
    </UFormGroup>

    <!-- Dropdown -->
    <div
      v-if="showDropdown && results.length > 0"
      class="absolute z-50 mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-y-auto"
    >
      <div
        v-for="item in results"
        :key="item.id"
        class="px-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        @mousedown.prevent="selectItem(item)"
      >
        <div class="flex items-center justify-between">
          <div>
            <span class="text-sm font-medium text-gray-900 dark:text-white">
              {{ item.code }}
            </span>
            <span class="text-sm text-gray-600 dark:text-gray-400 ml-2">
              {{ item.name }}
            </span>
          </div>
          <div class="text-right">
            <span class="text-sm font-semibold text-gray-900 dark:text-white">
              {{ formatCurrency(item.price) }}
            </span>
            <div v-if="item.stockQuantity !== undefined" class="text-xs text-gray-400">
              Stok: {{ item.stockQuantity }} {{ item.unit }}
            </div>
          </div>
        </div>
        <div v-if="item.barcode" class="text-xs text-gray-400 mt-0.5">
          Barkod: {{ item.barcode }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface ItemResult {
  id: number
  code: string
  name: string
  barcode?: string
  price: number
  unit: string
  stockQuantity?: number
  vatRate?: number
}

interface Props {
  label?: string
  placeholder?: string
  required?: boolean
  error?: string
}

const props = withDefaults(defineProps<Props>(), {
  label: 'Urun',
  placeholder: 'Urun adi veya barkod ile arayiniz...',
  required: false,
  error: undefined,
})

const emit = defineEmits<{
  select: [item: ItemResult]
}>()

const { get } = useApi()
const { formatCurrency } = useCurrency()

const searchText = ref('')
const results = ref<ItemResult[]>([])
const loading = ref(false)
const showDropdown = ref(false)

let searchTimeout: ReturnType<typeof setTimeout>

function onSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(async () => {
    if (searchText.value.length < 2) {
      results.value = []
      return
    }
    loading.value = true
    try {
      const response = await get<{ data: ItemResult[] }>('/items', {
        search: searchText.value,
        limit: 10,
      })
      results.value = response.data || []
    } catch {
      results.value = []
    } finally {
      loading.value = false
    }
  }, 300)
}

async function onEnter() {
  // Try barcode search first
  if (searchText.value.length >= 8) {
    loading.value = true
    try {
      const response = await get<{ data: ItemResult[] }>('/items', {
        barcode: searchText.value,
        limit: 1,
      })
      if (response.data?.length > 0) {
        selectItem(response.data[0])
        return
      }
    } catch {}
    finally {
      loading.value = false
    }
  }

  // Select first result
  if (results.value.length > 0) {
    selectItem(results.value[0])
  }
}

function selectItem(item: ItemResult) {
  emit('select', item)
  searchText.value = ''
  results.value = []
  showDropdown.value = false
}

function onBlur() {
  setTimeout(() => {
    showDropdown.value = false
  }, 200)
}
</script>
