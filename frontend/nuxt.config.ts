// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

  modules: [
    '@nuxt/ui',
    '@pinia/nuxt',
    '@vueuse/nuxt',
  ],

  ssr: false,

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:3001/api/v1',
      socketUrl: process.env.NUXT_PUBLIC_SOCKET_URL || 'http://localhost:3001',
    },
  },

  ui: {
    icons: ['heroicons', 'simple-icons'],
  },

  colorMode: {
    preference: 'light',
  },

  app: {
    head: {
      title: 'Nebim V3 ERP',
      meta: [
        { name: 'description', content: 'Nebim V3 ERP - Kurumsal Kaynak Planlama Sistemi' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
    },
  },

  typescript: {
    strict: true,
  },

  compatibilityDate: '2025-01-01',
})
