<template>
  <header class="sticky top-0 z-20 flex items-center justify-between h-14 px-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
    <!-- Left: Mobile menu + Breadcrumbs -->
    <div class="flex items-center gap-3">
      <button
        class="lg:hidden p-1.5 rounded-md text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
        @click="uiStore.toggleMobileSidebar()"
      >
        <UIcon name="i-heroicons-bars-3" class="w-5 h-5" />
      </button>

      <nav v-if="uiStore.breadcrumbs.length" class="hidden sm:flex items-center gap-1 text-sm">
        <template v-for="(crumb, index) in uiStore.breadcrumbs" :key="index">
          <UIcon v-if="index > 0" name="i-heroicons-chevron-right-20-solid" class="w-4 h-4 text-gray-400" />
          <NuxtLink
            v-if="crumb.to"
            :to="crumb.to"
            class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            {{ crumb.label }}
          </NuxtLink>
          <span v-else class="text-gray-900 dark:text-white font-medium">{{ crumb.label }}</span>
        </template>
      </nav>
    </div>

    <!-- Right: Actions -->
    <div class="flex items-center gap-2">
      <!-- Company Selector -->
      <UDropdown
        v-if="authStore.companies.length > 1"
        :items="companyMenuItems"
        :popper="{ placement: 'bottom-end' }"
      >
        <UButton
          variant="ghost"
          color="gray"
          size="sm"
          :label="authStore.company?.name || 'Sirket Sec'"
          icon="i-heroicons-building-office"
          trailing-icon="i-heroicons-chevron-down-20-solid"
        />
      </UDropdown>

      <!-- Notifications -->
      <UPopover :popper="{ placement: 'bottom-end' }">
        <UButton variant="ghost" color="gray" size="sm" icon="i-heroicons-bell" class="relative">
          <span
            v-if="uiStore.unreadCount > 0"
            class="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center"
          >
            {{ uiStore.unreadCount > 9 ? '9+' : uiStore.unreadCount }}
          </span>
        </UButton>

        <template #panel>
          <div class="w-80 max-h-96">
            <div class="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
              <span class="font-semibold text-sm text-gray-900 dark:text-white">Bildirimler</span>
              <UButton
                v-if="uiStore.unreadCount > 0"
                variant="ghost"
                color="blue"
                size="xs"
                label="Tumunu Oku"
                @click="uiStore.markAllAsRead()"
              />
            </div>
            <div v-if="uiStore.notifications.length === 0" class="px-4 py-8 text-center text-gray-500 text-sm">
              Bildirim yok
            </div>
            <div v-else class="divide-y divide-gray-100 dark:divide-gray-700 max-h-72 overflow-y-auto">
              <div
                v-for="notif in uiStore.notifications.slice(0, 10)"
                :key="notif.id"
                :class="[
                  'px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors',
                  !notif.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : '',
                ]"
                @click="handleNotificationClick(notif)"
              >
                <p class="text-sm font-medium text-gray-900 dark:text-white">{{ notif.title }}</p>
                <p class="text-xs text-gray-500 mt-0.5">{{ notif.message }}</p>
              </div>
            </div>
          </div>
        </template>
      </UPopover>

      <!-- User Menu -->
      <UDropdown :items="userMenuItems" :popper="{ placement: 'bottom-end' }">
        <UButton variant="ghost" color="gray" size="sm" class="gap-2">
          <UAvatar
            :text="authStore.userInitials"
            size="xs"
            :ui="{ background: 'bg-blue-600', text: 'text-white text-xs' }"
          />
          <span class="hidden sm:inline text-sm font-medium text-gray-700 dark:text-gray-200">
            {{ authStore.fullName }}
          </span>
          <UIcon name="i-heroicons-chevron-down-20-solid" class="w-4 h-4 text-gray-400" />
        </UButton>
      </UDropdown>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { useUiStore } from '~/stores/ui'

const authStore = useAuthStore()
const uiStore = useUiStore()
const { logout, selectCompany } = useAuth()

const companyMenuItems = computed(() => [
  authStore.companies.map((c) => ({
    label: c.name,
    icon: authStore.company?.id === c.id ? 'i-heroicons-check' : 'i-heroicons-building-office',
    click: () => selectCompany(c),
  })),
])

const userMenuItems = [
  [
    {
      label: 'Profil',
      icon: 'i-heroicons-user-circle',
      click: () => navigateTo('/settings/users'),
    },
    {
      label: 'Ayarlar',
      icon: 'i-heroicons-cog-6-tooth',
      click: () => navigateTo('/settings/companies'),
    },
  ],
  [
    {
      label: 'Cikis Yap',
      icon: 'i-heroicons-arrow-right-on-rectangle',
      click: () => logout(),
    },
  ],
]

function handleNotificationClick(notif: any) {
  uiStore.markAsRead(notif.id)
  if (notif.link) {
    navigateTo(notif.link)
  }
}
</script>
