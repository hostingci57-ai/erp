<template>
  <div class="space-y-4">
    <!-- Toolbar -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div class="flex items-center gap-3 w-full sm:w-auto">
        <UInput
          v-model="searchQuery"
          icon="i-heroicons-magnifying-glass"
          :placeholder="searchPlaceholder"
          class="w-full sm:w-72"
          @input="onSearchInput"
        />
        <slot name="filters" />
      </div>

      <div class="flex items-center gap-2">
        <slot name="actions" />
      </div>
    </div>

    <!-- Table -->
    <UCard :ui="{ body: { padding: '' } }">
      <UTable
        :columns="columns"
        :rows="rows"
        :loading="loading"
        :sort="sort"
        :empty-state="{ icon: 'i-heroicons-circle-stack-20-solid', label: emptyText }"
        @update:sort="onSort"
      >
        <template v-for="(_, name) in $slots" #[name]="slotData">
          <slot :name="name" v-bind="slotData || {}" />
        </template>
      </UTable>

      <!-- Pagination -->
      <div
        v-if="totalPages > 1"
        class="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-gray-700"
      >
        <div class="text-sm text-gray-500">
          Toplam {{ total }} kayit, Sayfa {{ currentPage }} / {{ totalPages }}
        </div>
        <UPagination
          v-model="currentPage"
          :page-count="pageSize"
          :total="total"
          :ui="{ rounded: 'first:rounded-l-md last:rounded-r-md' }"
          @update:model-value="onPageChange"
        />
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
interface Column {
  key: string
  label: string
  sortable?: boolean
  class?: string
}

interface Props {
  columns: Column[]
  rows: any[]
  loading?: boolean
  total?: number
  pageSize?: number
  searchPlaceholder?: string
  emptyText?: string
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  total: 0,
  pageSize: 20,
  searchPlaceholder: 'Ara...',
  emptyText: 'Kayit bulunamadi',
})

const emit = defineEmits<{
  search: [query: string]
  'page-change': [page: number]
  sort: [sort: { column: string; direction: 'asc' | 'desc' }]
}>()

const searchQuery = ref('')
const currentPage = ref(1)
const sort = ref({ column: '', direction: 'asc' as 'asc' | 'desc' })

const totalPages = computed(() => Math.ceil(props.total / props.pageSize))

let searchTimeout: ReturnType<typeof setTimeout>

function onSearchInput() {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    currentPage.value = 1
    emit('search', searchQuery.value)
  }, 300)
}

function onPageChange(page: number) {
  emit('page-change', page)
}

function onSort(sortValue: { column: string; direction: 'asc' | 'desc' }) {
  sort.value = sortValue
  emit('sort', sortValue)
}
</script>
