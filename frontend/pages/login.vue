<template>
  <div>
    <UCard :ui="{ ring: '', shadow: 'shadow-xl' }">
      <div class="text-center mb-6">
        <div class="w-14 h-14 bg-white/10 rounded-xl mx-auto mb-3 flex items-center justify-center">
          <UIcon name="i-heroicons-lock-closed" class="w-7 h-7 text-blue-600" />
        </div>
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">Giris Yap</h2>
        <p class="text-sm text-gray-500 mt-1">Hesabiniza giris yapin</p>
      </div>

      <UForm :state="form" :validate="validate" @submit="onLogin">
        <div class="space-y-4">
          <UFormGroup label="E-posta" name="email" required>
            <UInput
              v-model="form.email"
              type="email"
              placeholder="ornek@sirket.com"
              icon="i-heroicons-envelope"
              size="lg"
            />
          </UFormGroup>

          <UFormGroup label="Sifre" name="password" required>
            <UInput
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Sifrenizi giriniz"
              icon="i-heroicons-key"
              size="lg"
              :ui="{ icon: { trailing: { pointer: '' } } }"
            >
              <template #trailing>
                <UButton
                  variant="ghost"
                  color="gray"
                  :icon="showPassword ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'"
                  size="xs"
                  :padded="false"
                  @click="showPassword = !showPassword"
                />
              </template>
            </UInput>
          </UFormGroup>

          <div class="flex items-center justify-between">
            <UCheckbox v-model="form.remember" label="Beni Hatirla" />
          </div>

          <UButton
            type="submit"
            block
            size="lg"
            :loading="loading"
            label="Giris Yap"
          />
        </div>
      </UForm>
    </UCard>

    <p class="text-center text-xs text-blue-200 mt-6">
      Nebim V3 ERP &copy; {{ new Date().getFullYear() }}
    </p>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  middleware: ['guest'],
})

const { login } = useAuth()

const form = reactive({
  email: '',
  password: '',
  remember: false,
})

const showPassword = ref(false)
const loading = ref(false)

function validate(state: typeof form) {
  const errors: { path: string; message: string }[] = []
  if (!state.email) errors.push({ path: 'email', message: 'E-posta zorunlu' })
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email)) {
    errors.push({ path: 'email', message: 'Gecerli bir e-posta giriniz' })
  }
  if (!state.password) errors.push({ path: 'password', message: 'Sifre zorunlu' })
  else if (state.password.length < 6) {
    errors.push({ path: 'password', message: 'Sifre en az 6 karakter olmali' })
  }
  return errors
}

async function onLogin() {
  loading.value = true
  try {
    await login(form.email, form.password)
  } catch {
    // Error handled in useAuth
  } finally {
    loading.value = false
  }
}
</script>
