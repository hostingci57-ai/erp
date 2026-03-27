import { defineStore } from 'pinia'

interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  role: string
  permissions: string[]
  avatar?: string
}

interface Company {
  id: number
  name: string
  taxNumber?: string
  logo?: string
}

interface AuthState {
  token: string | null
  refreshToken: string | null
  user: User | null
  company: Company | null
  companies: Company[]
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    token: null,
    refreshToken: null,
    user: null,
    company: null,
    companies: [],
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    fullName: (state) => state.user ? `${state.user.firstName} ${state.user.lastName}` : '',
    userInitials: (state) => {
      if (!state.user) return ''
      return `${state.user.firstName[0]}${state.user.lastName[0]}`.toUpperCase()
    },
    hasPermission: (state) => (permission: string) => {
      if (!state.user) return false
      if (state.user.role === 'admin') return true
      return state.user.permissions.includes(permission)
    },
    hasAnyPermission: (state) => (permissions: string[]) => {
      if (!state.user) return false
      if (state.user.role === 'admin') return true
      return permissions.some((p) => state.user!.permissions.includes(p))
    },
  },

  actions: {
    setToken(token: string) {
      this.token = token
      if (import.meta.client) {
        localStorage.setItem('erp_token', token)
      }
    },

    setRefreshToken(refreshToken: string) {
      this.refreshToken = refreshToken
      if (import.meta.client) {
        localStorage.setItem('erp_refresh_token', refreshToken)
      }
    },

    setUser(user: User) {
      this.user = user
      if (import.meta.client) {
        localStorage.setItem('erp_user', JSON.stringify(user))
      }
    },

    setCompany(company: Company) {
      this.company = company
      if (import.meta.client) {
        localStorage.setItem('erp_company', JSON.stringify(company))
      }
    },

    setCompanies(companies: Company[]) {
      this.companies = companies
    },

    clearAuth() {
      this.token = null
      this.refreshToken = null
      this.user = null
      this.company = null
      this.companies = []
      if (import.meta.client) {
        localStorage.removeItem('erp_token')
        localStorage.removeItem('erp_refresh_token')
        localStorage.removeItem('erp_user')
        localStorage.removeItem('erp_company')
      }
    },

    loadFromStorage() {
      if (!import.meta.client) return
      const token = localStorage.getItem('erp_token')
      const refreshToken = localStorage.getItem('erp_refresh_token')
      const userStr = localStorage.getItem('erp_user')
      const companyStr = localStorage.getItem('erp_company')

      if (token) this.token = token
      if (refreshToken) this.refreshToken = refreshToken
      if (userStr) {
        try { this.user = JSON.parse(userStr) } catch {}
      }
      if (companyStr) {
        try { this.company = JSON.parse(companyStr) } catch {}
      }
    },
  },
})
