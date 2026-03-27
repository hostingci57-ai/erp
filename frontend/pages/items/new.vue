<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Yeni Urun</h1>
        <p class="text-sm text-gray-500 mt-1">Yeni urun karti olusturun</p>
      </div>
      <UButton variant="outline" color="gray" label="Geri" icon="i-heroicons-arrow-left" to="/items" />
    </div>

    <UCard>
      <ItemForm
        :initial-data="initialData"
        :saving="saving"
        @submit="onCreate"
        @cancel="navigateTo('/items')"
      />
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const route = useRoute()
const { post, get } = useApi()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('Yeni Urun')
uiStore.setBreadcrumbs([
  { label: 'Stok / Urunler', to: '/items' },
  { label: 'Yeni Urun' },
])

const saving = ref(false)
const initialData = ref<any>({})

// If copying from existing item
const copyFromId = route.query.copyFrom as string
if (copyFromId) {
  onMounted(async () => {
    try {
      const res = await get<{ data: any }>(`/items/${copyFromId}`)
      if (res.data) {
        initialData.value = {
          ...res.data,
          code: '',
          barcode: '',
          name: `${res.data.name} (Kopya)`,
        }
      }
    } catch {}
  })
}

async function onCreate(data: any) {
  saving.value = true
  try {
    const res = await post<{ data: { id: number } }>('/items', data)
    toast.add({
      title: 'Basarili',
      description: 'Urun olusturuldu',
      color: 'green',
      icon: 'i-heroicons-check-circle',
    })
    navigateTo(`/items/${res.data.id}`)
  } catch {
    // Error handled in useApi
  } finally {
    saving.value = false
  }
}
</script>
