<template>
  <div class="flex flex-col h-full">
    <!-- Logo -->
    <div class="flex items-center h-14 px-4 border-b border-gray-200 dark:border-gray-700">
      <NuxtLink to="/" class="flex items-center gap-2 overflow-hidden">
        <div class="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <span class="text-white font-bold text-sm">N</span>
        </div>
        <span v-if="!collapsed" class="font-semibold text-gray-900 dark:text-white whitespace-nowrap">
          Nebim V3 ERP
        </span>
      </NuxtLink>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto py-3 px-2">
      <ul class="space-y-1">
        <li v-for="item in menuItems" :key="item.to">
          <!-- Section header -->
          <div
            v-if="item.section && !collapsed"
            class="px-3 pt-4 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider"
          >
            {{ item.section }}
          </div>

          <NuxtLink
            :to="item.to"
            :class="[
              'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
              isActive(item.to)
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700',
              collapsed ? 'justify-center' : '',
            ]"
            :title="collapsed ? item.label : undefined"
          >
            <UIcon :name="item.icon" class="w-5 h-5 flex-shrink-0" />
            <span v-if="!collapsed" class="truncate">{{ item.label }}</span>
            <UBadge
              v-if="item.badge && !collapsed"
              :color="item.badgeColor || 'blue'"
              size="xs"
              variant="subtle"
              class="ml-auto"
            >
              {{ item.badge }}
            </UBadge>
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <!-- Collapse Toggle -->
    <div class="border-t border-gray-200 dark:border-gray-700 p-2">
      <button
        class="flex items-center justify-center w-full p-2 rounded-md text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        @click="uiStore.toggleSidebar()"
      >
        <UIcon
          :name="collapsed ? 'i-heroicons-chevron-double-right' : 'i-heroicons-chevron-double-left'"
          class="w-5 h-5"
        />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

const route = useRoute()
const uiStore = useUiStore()

const collapsed = computed(() => uiStore.sidebarCollapsed)

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const menuItems = [
  { to: '/', icon: 'i-heroicons-home', label: 'Dashboard' },

  { section: 'Ticari', to: '/items', icon: 'i-heroicons-cube', label: 'Stok / Urunler' },
  { to: '/orders', icon: 'i-heroicons-clipboard-document-list', label: 'Siparisler' },
  { to: '/invoices', icon: 'i-heroicons-document-text', label: 'Faturalar' },
  { to: '/current-accounts', icon: 'i-heroicons-users', label: 'Cari Hesaplar' },

  { section: 'Finans', to: '/finance/banks', icon: 'i-heroicons-building-library', label: 'Banka Islemleri' },
  { to: '/finance/cash', icon: 'i-heroicons-banknotes', label: 'Kasa Islemleri' },
  { to: '/finance/cheques', icon: 'i-heroicons-ticket', label: 'Cek / Senet' },

  { section: 'Muhasebe', to: '/gl/accounts', icon: 'i-heroicons-calculator', label: 'Hesap Plani' },
  { to: '/gl/trial-balance', icon: 'i-heroicons-table-cells', label: 'Mizan' },

  { section: 'Insan Kaynaklari', to: '/hr/employees', icon: 'i-heroicons-user-group', label: 'Personel' },
  { to: '/hr/payroll', icon: 'i-heroicons-currency-dollar', label: 'Bordro' },

  { section: 'Depo', to: '/warehouse/shipments', icon: 'i-heroicons-truck', label: 'Sevkiyat' },
  { to: '/warehouse/pickings', icon: 'i-heroicons-archive-box', label: 'Toplama' },

  { section: 'Fiyatlama', to: '/pricing/price-lists', icon: 'i-heroicons-tag', label: 'Fiyat Listeleri' },
  { to: '/pricing/discounts', icon: 'i-heroicons-receipt-percent', label: 'Indirimler' },

  { section: 'Diger', to: '/pos', icon: 'i-heroicons-computer-desktop', label: 'POS Satis' },
  { to: '/reports', icon: 'i-heroicons-chart-bar', label: 'Raporlar' },
  { to: '/settings/users', icon: 'i-heroicons-cog-6-tooth', label: 'Ayarlar' },
]
</script>
