<template>
  <UModal v-model="isOpen" :ui="{ width: 'sm:max-w-lg' }">
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Odeme</h3>
          <UButton variant="ghost" color="gray" icon="i-heroicons-x-mark" @click="close" />
        </div>
      </template>

      <div class="space-y-6">
        <!-- Total -->
        <div class="text-center py-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p class="text-sm text-gray-500">Odenecek Tutar</p>
          <p class="text-3xl font-bold text-blue-600 dark:text-blue-400">
            {{ formatCurrency(totalAmount) }}
          </p>
        </div>

        <!-- Payment Method -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Odeme Yontemi
          </label>
          <div class="grid grid-cols-3 gap-2">
            <UButton
              v-for="method in paymentMethods"
              :key="method.value"
              :variant="selectedMethod === method.value ? 'solid' : 'outline'"
              :color="selectedMethod === method.value ? 'blue' : 'gray'"
              :icon="method.icon"
              :label="method.label"
              @click="selectedMethod = method.value"
            />
          </div>
        </div>

        <!-- Cash Input -->
        <div v-if="selectedMethod === 'cash'" class="space-y-3">
          <UFormGroup label="Alinan Tutar">
            <UInput
              v-model.number="receivedAmount"
              type="number"
              size="lg"
              step="0.01"
              placeholder="0,00"
            />
          </UFormGroup>

          <div class="flex justify-between items-center p-3 rounded-lg" :class="changeClass">
            <span class="font-medium">Para Ustu:</span>
            <span class="text-xl font-bold">{{ formatCurrency(changeAmount) }}</span>
          </div>

          <!-- Quick amounts -->
          <div class="grid grid-cols-4 gap-2">
            <UButton
              v-for="amount in quickAmounts"
              :key="amount"
              variant="outline"
              color="gray"
              size="sm"
              :label="formatCurrency(amount)"
              @click="receivedAmount = amount"
            />
          </div>
        </div>

        <!-- Card Info -->
        <div v-if="selectedMethod === 'card'" class="space-y-3">
          <UFormGroup label="Kart Tipi">
            <USelect
              v-model="cardType"
              :options="['Banka Karti', 'Kredi Karti']"
            />
          </UFormGroup>
          <UFormGroup label="Taksit">
            <USelect
              v-model="installment"
              :options="installmentOptions"
            />
          </UFormGroup>
        </div>
      </div>

      <template #footer>
        <div class="flex items-center justify-end gap-3">
          <UButton variant="ghost" color="gray" label="Iptal" @click="close" />
          <UButton
            color="blue"
            :label="selectedMethod === 'cash' ? 'Nakit Odeme Tamamla' : 'Kart Odeme Tamamla'"
            :disabled="!canComplete"
            :loading="processing"
            @click="completePayment"
          />
        </div>
      </template>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
interface Props {
  modelValue: boolean
  totalAmount: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  complete: [data: { method: string; receivedAmount: number; cardType?: string; installment?: number }]
}>()

const { formatCurrency } = useCurrency()

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const selectedMethod = ref('cash')
const receivedAmount = ref(0)
const cardType = ref('Banka Karti')
const installment = ref(1)
const processing = ref(false)

const paymentMethods = [
  { label: 'Nakit', value: 'cash', icon: 'i-heroicons-banknotes' },
  { label: 'Kart', value: 'card', icon: 'i-heroicons-credit-card' },
  { label: 'Havale', value: 'transfer', icon: 'i-heroicons-building-library' },
]

const installmentOptions = [
  { label: 'Tek Cekim', value: 1 },
  { label: '2 Taksit', value: 2 },
  { label: '3 Taksit', value: 3 },
  { label: '6 Taksit', value: 6 },
  { label: '9 Taksit', value: 9 },
  { label: '12 Taksit', value: 12 },
]

const changeAmount = computed(() => Math.max(0, receivedAmount.value - props.totalAmount))

const changeClass = computed(() =>
  changeAmount.value > 0
    ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
    : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400',
)

const quickAmounts = computed(() => {
  const total = props.totalAmount
  const base = [50, 100, 200, 500]
  return base.filter((a) => a >= total).slice(0, 4).length > 0
    ? base.filter((a) => a >= total).slice(0, 4)
    : [Math.ceil(total / 10) * 10, Math.ceil(total / 50) * 50, Math.ceil(total / 100) * 100, Math.ceil(total / 500) * 500]
})

const canComplete = computed(() => {
  if (selectedMethod.value === 'cash') {
    return receivedAmount.value >= props.totalAmount
  }
  return true
})

function close() {
  isOpen.value = false
}

async function completePayment() {
  processing.value = true
  try {
    emit('complete', {
      method: selectedMethod.value,
      receivedAmount: receivedAmount.value,
      cardType: selectedMethod.value === 'card' ? cardType.value : undefined,
      installment: selectedMethod.value === 'card' ? installment.value : undefined,
    })
  } finally {
    processing.value = false
  }
}

watch(isOpen, (val) => {
  if (val) {
    receivedAmount.value = 0
    selectedMethod.value = 'cash'
  }
})
</script>
