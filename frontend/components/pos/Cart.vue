<template>
  <div class="flex flex-col h-full bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700">
    <!-- Header -->
    <div class="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
      <div>
        <h3 class="font-semibold text-gray-900 dark:text-white">Sepet</h3>
        <span class="text-xs text-gray-500">{{ items.length }} kalem</span>
      </div>
      <UButton
        v-if="items.length > 0"
        variant="ghost"
        color="red"
        size="xs"
        icon="i-heroicons-trash"
        label="Temizle"
        @click="$emit('clear')"
      />
    </div>

    <!-- Cart Items -->
    <div class="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">
      <div v-if="items.length === 0" class="flex flex-col items-center justify-center h-full text-gray-400">
        <UIcon name="i-heroicons-shopping-cart" class="w-12 h-12 mb-2" />
        <span class="text-sm">Sepet bos</span>
      </div>

      <div
        v-for="(item, index) in items"
        :key="item.itemId"
        class="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
      >
        <div class="flex items-start justify-between gap-2">
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900 dark:text-white truncate">
              {{ item.name }}
            </p>
            <p class="text-xs text-gray-500">
              {{ formatCurrency(item.unitPrice) }} x {{ item.quantity }}
            </p>
          </div>
          <span class="text-sm font-semibold text-gray-900 dark:text-white whitespace-nowrap">
            {{ formatCurrency(item.total) }}
          </span>
        </div>

        <div class="flex items-center justify-between mt-2">
          <div class="flex items-center gap-1">
            <UButton
              variant="outline"
              color="gray"
              size="xs"
              icon="i-heroicons-minus"
              :disabled="item.quantity <= 1"
              @click="$emit('update-qty', index, item.quantity - 1)"
            />
            <span class="w-8 text-center text-sm font-medium">{{ item.quantity }}</span>
            <UButton
              variant="outline"
              color="gray"
              size="xs"
              icon="i-heroicons-plus"
              @click="$emit('update-qty', index, item.quantity + 1)"
            />
          </div>
          <UButton
            variant="ghost"
            color="red"
            size="xs"
            icon="i-heroicons-x-mark"
            @click="$emit('remove', index)"
          />
        </div>
      </div>
    </div>

    <!-- Totals -->
    <div class="border-t border-gray-200 dark:border-gray-700 px-4 py-3 space-y-2">
      <div class="flex justify-between text-sm text-gray-600 dark:text-gray-400">
        <span>Ara Toplam:</span>
        <span>{{ formatCurrency(subtotal) }}</span>
      </div>
      <div class="flex justify-between text-sm text-gray-600 dark:text-gray-400">
        <span>KDV:</span>
        <span>{{ formatCurrency(totalVat) }}</span>
      </div>
      <div class="flex justify-between text-lg font-bold text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-700 pt-2">
        <span>TOPLAM:</span>
        <span class="text-blue-600 dark:text-blue-400">{{ formatCurrency(grandTotal) }}</span>
      </div>
    </div>

    <!-- Payment Buttons -->
    <div class="p-4 space-y-2 border-t border-gray-200 dark:border-gray-700">
      <UButton
        block
        size="lg"
        color="blue"
        :disabled="items.length === 0"
        icon="i-heroicons-banknotes"
        label="Odeme Al"
        @click="$emit('pay')"
      />
      <div class="grid grid-cols-2 gap-2">
        <UButton
          block
          size="sm"
          variant="outline"
          color="gray"
          icon="i-heroicons-pause"
          label="Beklet"
          :disabled="items.length === 0"
          @click="$emit('hold')"
        />
        <UButton
          block
          size="sm"
          variant="outline"
          color="gray"
          icon="i-heroicons-document-text"
          label="Fis Yazdir"
          :disabled="items.length === 0"
          @click="$emit('print')"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface CartItem {
  itemId: number
  name: string
  code: string
  quantity: number
  unitPrice: number
  vatRate: number
  total: number
}

const props = defineProps<{
  items: CartItem[]
  subtotal: number
  totalVat: number
  grandTotal: number
}>()

defineEmits<{
  clear: []
  remove: [index: number]
  'update-qty': [index: number, quantity: number]
  pay: []
  hold: []
  print: []
}>()

const { formatCurrency } = useCurrency()
</script>
