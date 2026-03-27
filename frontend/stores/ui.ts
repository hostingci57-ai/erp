import { defineStore } from 'pinia'

interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  read: boolean
  createdAt: string
  link?: string
}

interface UiState {
  sidebarCollapsed: boolean
  sidebarMobileOpen: boolean
  theme: 'light' | 'dark'
  notifications: Notification[]
  unreadCount: number
  loading: boolean
  pageTitle: string
  breadcrumbs: { label: string; to?: string }[]
}

export const useUiStore = defineStore('ui', {
  state: (): UiState => ({
    sidebarCollapsed: false,
    sidebarMobileOpen: false,
    theme: 'light',
    notifications: [],
    unreadCount: 0,
    loading: false,
    pageTitle: 'Dashboard',
    breadcrumbs: [],
  }),

  actions: {
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
      if (import.meta.client) {
        localStorage.setItem('erp_sidebar_collapsed', String(this.sidebarCollapsed))
      }
    },

    toggleMobileSidebar() {
      this.sidebarMobileOpen = !this.sidebarMobileOpen
    },

    closeMobileSidebar() {
      this.sidebarMobileOpen = false
    },

    setTheme(theme: 'light' | 'dark') {
      this.theme = theme
      if (import.meta.client) {
        localStorage.setItem('erp_theme', theme)
      }
    },

    setLoading(loading: boolean) {
      this.loading = loading
    },

    setPageTitle(title: string) {
      this.pageTitle = title
    },

    setBreadcrumbs(crumbs: { label: string; to?: string }[]) {
      this.breadcrumbs = crumbs
    },

    addNotification(notification: Omit<Notification, 'id' | 'read' | 'createdAt'>) {
      this.notifications.unshift({
        ...notification,
        id: Date.now().toString(),
        read: false,
        createdAt: new Date().toISOString(),
      })
      this.unreadCount++
    },

    markAsRead(id: string) {
      const notif = this.notifications.find((n) => n.id === id)
      if (notif && !notif.read) {
        notif.read = true
        this.unreadCount = Math.max(0, this.unreadCount - 1)
      }
    },

    markAllAsRead() {
      this.notifications.forEach((n) => (n.read = true))
      this.unreadCount = 0
    },

    clearNotifications() {
      this.notifications = []
      this.unreadCount = 0
    },

    loadFromStorage() {
      if (!import.meta.client) return
      const collapsed = localStorage.getItem('erp_sidebar_collapsed')
      if (collapsed !== null) this.sidebarCollapsed = collapsed === 'true'
      const theme = localStorage.getItem('erp_theme')
      if (theme === 'light' || theme === 'dark') this.theme = theme
    },
  },
})
