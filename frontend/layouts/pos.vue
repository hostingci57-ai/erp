<template>
  <div class="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
    <!-- POS Top Bar -->
    <header class="flex items-center justify-between px-4 py-2 bg-blue-700 text-white shadow">
      <div class="flex items-center gap-3">
        <NuxtLink to="/" class="flex items-center gap-2 hover:opacity-80">
          <UIcon name="i-heroicons-arrow-left" class="w-5 h-5" />
          <span class="text-sm">Ana Sayfa</span>
        </NuxtLink>
        <div class="h-5 w-px bg-blue-500" />
        <span class="font-semibold text-lg">POS Satis</span>
      </div>

      <div class="flex items-center gap-4">
        <span class="text-sm text-blue-200">
          {{ currentDate }}
        </span>
        <UBadge color="white" variant="solid" size="sm">
          {{ authStore.user?.firstName }} {{ authStore.user?.lastName }}
        </UBadge>
      </div>
    </header>

    <!-- POS Content -->
    <main class="flex-1 overflow-hidden">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  middleware: ['auth'],
})

const authStore = useAuthStore()

const currentDate = computed(() => dayjs().format('DD.MM.YYYY HH:mm'))
</script>
