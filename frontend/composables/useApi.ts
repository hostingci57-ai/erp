import { useAuthStore } from '~/stores/auth'

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: any
  params?: Record<string, any>
  query?: Record<string, any>
  headers?: Record<string, string>
}

interface PaginatedResponse<T> {
  data: T[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export function useApi() {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()
  const router = useRouter()
  const toast = useToast()

  let isRefreshing = false
  let refreshPromise: Promise<string | null> | null = null

  function getHeaders(extra?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...extra,
    }
    if (authStore.token) {
      headers['Authorization'] = `Bearer ${authStore.token}`
    }
    if (authStore.company?.id) {
      headers['X-Company-Id'] = String(authStore.company.id)
    }
    return headers
  }

  async function refreshToken(): Promise<string | null> {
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
      router.push('/login')
      return null
    }
  }

  async function request<T = any>(url: string, options: ApiOptions = {}): Promise<T> {
    const { method = 'GET', body, params, query, headers: extraHeaders } = options

    try {
      const response = await $fetch<T>(url.startsWith('http') ? url : `${config.public.apiBase}${url}`, {
        method,
        body,
        params: params || query,
        headers: getHeaders(extraHeaders),
      })
      return response
    } catch (error: any) {
      if (error?.status === 401 && authStore.refreshToken) {
        if (!isRefreshing) {
          isRefreshing = true
          refreshPromise = refreshToken()
        }

        const newToken = await refreshPromise
        isRefreshing = false
        refreshPromise = null

        if (newToken) {
          const retryResponse = await $fetch<T>(
            url.startsWith('http') ? url : `${config.public.apiBase}${url}`,
            {
              method,
              body,
              params: params || query,
              headers: getHeaders(extraHeaders),
            },
          )
          return retryResponse
        }
      }

      if (error?.status === 403) {
        toast.add({
          title: 'Yetkisiz Islem',
          description: 'Bu islemi yapmaya yetkiniz yok.',
          icon: 'i-heroicons-shield-exclamation',
          color: 'red',
        })
      } else if (error?.status === 404) {
        toast.add({
          title: 'Bulunamadi',
          description: 'Aranan kayit bulunamadi.',
          icon: 'i-heroicons-magnifying-glass',
          color: 'amber',
        })
      } else if (error?.status === 422) {
        const validationErrors = error?.data?.errors
        if (validationErrors) {
          const messages = Object.values(validationErrors).flat().join(', ')
          toast.add({
            title: 'Dogrulama Hatasi',
            description: messages,
            icon: 'i-heroicons-exclamation-triangle',
            color: 'amber',
          })
        }
      } else if (error?.status >= 500) {
        toast.add({
          title: 'Sunucu Hatasi',
          description: 'Bir hata olustu, lutfen tekrar deneyin.',
          icon: 'i-heroicons-server-stack',
          color: 'red',
        })
      }

      throw error
    }
  }

  function get<T = any>(url: string, query?: Record<string, any>) {
    return request<T>(url, { method: 'GET', query })
  }

  function post<T = any>(url: string, body?: any) {
    return request<T>(url, { method: 'POST', body })
  }

  function put<T = any>(url: string, body?: any) {
    return request<T>(url, { method: 'PUT', body })
  }

  function patch<T = any>(url: string, body?: any) {
    return request<T>(url, { method: 'PATCH', body })
  }

  function del<T = any>(url: string) {
    return request<T>(url, { method: 'DELETE' })
  }

  async function paginated<T = any>(url: string, query?: Record<string, any>): Promise<PaginatedResponse<T>> {
    return request<PaginatedResponse<T>>(url, { method: 'GET', query })
  }

  return {
    request,
    get,
    post,
    put,
    patch,
    del,
    paginated,
  }
}
