import { useAuthStore } from '~/stores/auth'

export function useAuth() {
  const authStore = useAuthStore()
  const router = useRouter()
  const toast = useToast()
  const config = useRuntimeConfig()

  const isAuthenticated = computed(() => !!authStore.token)
  const user = computed(() => authStore.user)
  const currentCompany = computed(() => authStore.company)

  async function login(email: string, password: string) {
    try {
      const data = await $fetch<{
        data: {
          accessToken: string
          refreshToken: string
          user: any
          companies: any[]
        }
      }>(`${config.public.apiBase}/auth/login`, {
        method: 'POST',
        body: { email, password },
      })

      authStore.setToken(data.data.accessToken)
      authStore.setRefreshToken(data.data.refreshToken)
      authStore.setUser(data.data.user)

      if (data.data.companies?.length === 1) {
        authStore.setCompany(data.data.companies[0])
      } else if (data.data.companies?.length > 1) {
        authStore.setCompanies(data.data.companies)
      }

      toast.add({
        title: 'Giris basarili',
        description: `Hosgeldiniz, ${data.data.user.firstName}`,
        icon: 'i-heroicons-check-circle',
        color: 'green',
      })

      await router.push('/')
      return data
    } catch (error: any) {
      const message = error?.data?.message || 'Giris basarisiz'
      toast.add({
        title: 'Hata',
        description: message,
        icon: 'i-heroicons-x-circle',
        color: 'red',
      })
      throw error
    }
  }

  async function logout() {
    try {
      await $fetch(`${config.public.apiBase}/auth/logout`, {
        method: 'POST',
        headers: authHeaders(),
      }).catch(() => {})
    } finally {
      authStore.clearAuth()
      await router.push('/login')
    }
  }

  async function refreshToken() {
    try {
      const data = await $fetch<{
        data: { accessToken: string; refreshToken: string }
      }>(`${config.public.apiBase}/auth/refresh`, {
        method: 'POST',
        body: { refreshToken: authStore.refreshToken },
      })

      authStore.setToken(data.data.accessToken)
      authStore.setRefreshToken(data.data.refreshToken)
      return data.data.accessToken
    } catch {
      authStore.clearAuth()
      await router.push('/login')
      return null
    }
  }

  function authHeaders(): Record<string, string> {
    const headers: Record<string, string> = {}
    if (authStore.token) {
      headers['Authorization'] = `Bearer ${authStore.token}`
    }
    if (authStore.company?.id) {
      headers['X-Company-Id'] = String(authStore.company.id)
    }
    return headers
  }

  async function selectCompany(company: any) {
    authStore.setCompany(company)
    toast.add({
      title: 'Sirket degistirildi',
      description: company.name,
      icon: 'i-heroicons-building-office',
      color: 'blue',
    })
  }

  return {
    isAuthenticated,
    user,
    currentCompany,
    login,
    logout,
    refreshToken,
    authHeaders,
    selectCompany,
  }
}
