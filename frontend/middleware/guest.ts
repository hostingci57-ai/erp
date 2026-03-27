import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware(() => {
  const authStore = useAuthStore()

  if (!authStore.token) {
    authStore.loadFromStorage()
  }

  if (authStore.isAuthenticated) {
    return navigateTo('/')
  }
})
