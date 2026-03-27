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
      />

      <!-- Selected display -->
      <div v-if="selectedAccount && !showDropdown" class="mt-1 flex items-center gap-2">
        <UBadge :color="typeColor" variant="subtle" size="xs">
          {{ typeLabel }}
        </UBadge>
        <span class="text-sm text-gray-700 dark:text-gray-300">
          {{ selectedAccount.code }} - {{ selectedAccount.title }}
        </span>
        <UButton
          variant="ghost"
          color="gray"
          size="xs"
          icon="i-heroicons-x-mark"
          @click="clearSelection"
        />
      </div>
    </UFormGroup>

    <!-- Dropdown -->
    <div
      v-if="showDropdown && results.length > 0"
      class="absolute z-50 mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-y-auto"
    >
      <div
        v-for="account in results"
        :key="account.id"
        class="px-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        @mousedown.prevent="selectAccount(account)"
      >
        <div class="flex items-center justify-between">
          <div>
            <span class="text-sm font-medium text-gray-900 dark:text-white">
              {{ account.code }}
            </span>
            <span class="text-sm text-gray-600 dark:text-gray-400 ml-2">
              {{ account.title }}
            </span>
          </div>
          <UBadge
            :color="account.type === 'customer' ? 'blue' : account.type === 'vendor' ? 'purple' : 'gray'"
            variant="subtle"
            size="xs"
          >
            {{ account.type === 'customer' ? 'Musteri' : account.type === 'vendor' ? 'Tedarikci' : 'Personel' }}
          </UBadge>
        </div>
        <p v-if="account.taxNumber" class="text-xs text-gray-400 mt-0.5">
          VKN: {{ account.taxNumber }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface CurrAccount {
  id: number
  code: string
  title: string
  type: 'customer' | 'vendor' | 'employee'
  taxNumber?: string
}

interface Props {
  modelValue?: CurrAccount | null
  label?: string
  placeholder?: string
  required?: boolean
  error?: string
  accountType?: 'customer' | 'vendor' | 'employee' | null
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  label: 'Cari Hesap',
  placeholder: 'Cari arayiniz...',
  required: false,
  error: undefined,
  accountType: null,
})

const emit = defineEmits<{
  'update:modelValue': [value: CurrAccount | null]
}>()

const { get } = useApi()

const searchText = ref('')
const results = ref<CurrAccount[]>([])
const loading = ref(false)
const showDropdown = ref(false)
const selectedAccount = ref<CurrAccount | null>(props.modelValue || null)

let searchTimeout: ReturnType<typeof setTimeout>

const typeLabel = computed(() => {
  if (!selectedAccount.value) return ''
  const map: Record<string, string> = { customer: 'Musteri', vendor: 'Tedarikci', employee: 'Personel' }
  return map[selectedAccount.value.type] || ''
})

const typeColor = computed(() => {
  if (!selectedAccount.value) return 'gray'
  const map: Record<string, string> = { customer: 'blue', vendor: 'purple', employee: 'green' }
  return (map[selectedAccount.value.type] || 'gray') as any
})

function onSearch() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(async () => {
    if (searchText.value.length < 2) {
      results.value = []
      return
    }
    loading.value = true
    try {
      const query: Record<string, any> = { search: searchText.value, limit: 10 }
      if (props.accountType) query.type = props.accountType
      const response = await get<{ data: CurrAccount[] }>('/current-accounts', query)
      results.value = response.data || []
    } catch {
      results.value = []
    } finally {
      loading.value = false
    }
  }, 300)
}

function selectAccount(account: CurrAccount) {
  selectedAccount.value = account
  searchText.value = ''
  showDropdown.value = false
  emit('update:modelValue', account)
}

function clearSelection() {
  selectedAccount.value = null
  searchText.value = ''
  emit('update:modelValue', null)
}

function onBlur() {
  setTimeout(() => {
    showDropdown.value = false
  }, 200)
}

watch(() => props.modelValue, (val) => {
  selectedAccount.value = val || null
})
</script>
