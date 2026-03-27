<template>
  <div class="flex h-full">
    <!-- Left: Product Grid -->
    <div class="flex-1 flex flex-col">
      <ProductGrid @select="addToCart" />
    </div>

    <!-- Right: Cart -->
    <div class="w-96 flex-shrink-0">
      <Cart
        :items="cartItems"
        :subtotal="subtotal"
        :total-vat="totalVat"
        :grand-total="grandTotal"
        @clear="clearCart"
        @remove="removeItem"
        @update-qty="updateQuantity"
        @pay="showPayment = true"
        @hold="holdSale"
        @print="printReceipt"
      />
    </div>

    <!-- Payment Modal -->
    <PaymentModal
      v-model="showPayment"
      :total-amount="grandTotal"
      @complete="completeSale"
    />
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '~/stores/ui'

definePageMeta({
  layout: 'pos',
})

const { post } = useApi()
const toast = useToast()
const uiStore = useUiStore()

uiStore.setPageTitle('POS Satis')

interface CartItem {
  itemId: number
  name: string
  code: string
  quantity: number
  unitPrice: number
  vatRate: number
  total: number
}

const cartItems = ref<CartItem[]>([])
const showPayment = ref(false)

const subtotal = computed(() =>
  cartItems.value.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
)

const totalVat = computed(() =>
  cartItems.value.reduce((sum, item) => {
    const lineSubtotal = item.unitPrice * item.quantity
    return sum + lineSubtotal * (item.vatRate / 100)
  }, 0),
)

const grandTotal = computed(() => subtotal.value + totalVat.value)

function addToCart(product: any) {
  const existing = cartItems.value.find((item) => item.itemId === product.id)
  if (existing) {
    existing.quantity++
    existing.total = existing.unitPrice * existing.quantity * (1 + existing.vatRate / 100)
  } else {
    cartItems.value.push({
      itemId: product.id,
      name: product.name,
      code: product.code,
      quantity: 1,
      unitPrice: product.price,
      vatRate: product.vatRate || 20,
      total: product.price * (1 + (product.vatRate || 20) / 100),
    })
  }
}

function removeItem(index: number) {
  cartItems.value.splice(index, 1)
}

function updateQuantity(index: number, quantity: number) {
  if (quantity <= 0) {
    removeItem(index)
    return
  }
  const item = cartItems.value[index]
  item.quantity = quantity
  item.total = item.unitPrice * quantity * (1 + item.vatRate / 100)
}

function clearCart() {
  cartItems.value = []
}

async function completeSale(paymentData: any) {
  try {
    await post('/pos/sales', {
      items: cartItems.value.map((item) => ({
        itemId: item.itemId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        vatRate: item.vatRate,
      })),
      payment: paymentData,
      totalAmount: grandTotal.value,
    })

    toast.add({
      title: 'Satis Tamamlandi',
      description: `Toplam: ${grandTotal.value.toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}`,
      icon: 'i-heroicons-check-circle',
      color: 'green',
    })

    showPayment.value = false
    clearCart()
  } catch {
    toast.add({
      title: 'Hata',
      description: 'Satis kaydedilemedi',
      icon: 'i-heroicons-x-circle',
      color: 'red',
    })
  }
}

function holdSale() {
  if (cartItems.value.length === 0) return
  const held = JSON.stringify(cartItems.value)
  localStorage.setItem('pos_held_sale', held)
  toast.add({ title: 'Bekletildi', description: 'Satis bekletmeye alindi', color: 'blue' })
  clearCart()
}

function printReceipt() {
  window.print()
}

// Restore held sale on mount
onMounted(() => {
  const held = localStorage.getItem('pos_held_sale')
  if (held) {
    try {
      const items = JSON.parse(held)
      if (items.length > 0 && confirm('Bekletilen satis bulundu. Geri yuklensin mi?')) {
        cartItems.value = items
        localStorage.removeItem('pos_held_sale')
      }
    } catch {}
  }
})
</script>
