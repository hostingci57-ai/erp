<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <h3 class="text-base font-semibold text-gray-900 dark:text-white">Siparis Satirlari</h3>
      <div class="flex items-center gap-2">
        <ItemSelector label="" placeholder="Urun ekle (barkod/isim)" @select="addLine" />
      </div>
    </div>

    <UCard :ui="{ body: { padding: '' } }">
      <UTable :columns="columns" :rows="lines">
        <!-- Item Name -->
        <template #itemName-data="{ row }">
          <div>
            <span class="font-medium text-gray-900 dark:text-white">{{ row.itemName }}</span>
            <p v-if="row.itemCode" class="text-xs text-gray-400">{{ row.itemCode }}</p>
          </div>
        </template>

        <!-- Quantity -->
        <template #quantity-data="{ row, index }">
          <UInput
            :model-value="row.quantity"
            type="number"
            size="sm"
            class="w-24"
            :min="1"
            @update:model-value="updateLine(index, 'quantity', Number($event))"
          />
        </template>

        <!-- Unit Price -->
        <template #unitPrice-data="{ row, index }">
          <UInput
            :model-value="row.unitPrice"
            type="number"
            size="sm"
            class="w-32"
            step="0.01"
            @update:model-value="updateLine(index, 'unitPrice', Number($event))"
          />
        </template>

        <!-- Discount -->
        <template #discountRate-data="{ row, index }">
          <UInput
            :model-value="row.discountRate"
            type="number"
            size="sm"
            class="w-20"
            :min="0"
            :max="100"
            step="0.01"
            @update:model-value="updateLine(index, 'discountRate', Number($event))"
          />
        </template>

        <!-- VAT -->
        <template #vatRate-data="{ row }">
          <span class="text-sm">%{{ row.vatRate }}</span>
        </template>

        <!-- Line Total -->
        <template #lineTotal-data="{ row }">
          <span class="font-medium text-gray-900 dark:text-white">
            {{ formatCurrency(row.lineTotal) }}
          </span>
        </template>

        <!-- Actions -->
        <template #actions-data="{ index }">
          <UButton
            variant="ghost"
            color="red"
            size="xs"
            icon="i-heroicons-trash"
            @click="removeLine(index)"
          />
        </template>
      </UTable>

      <div v-if="lines.length === 0" class="px-4 py-8 text-center text-gray-500 text-sm">
        Henuz siparis satiri eklenmedi. Urun arayarak satir ekleyebilirsiniz.
      </div>
    </UCard>

    <!-- Totals -->
    <div v-if="lines.length > 0" class="flex justify-end">
      <div class="w-72 space-y-2 text-sm">
        <div class="flex justify-between text-gray-600 dark:text-gray-400">
          <span>Ara Toplam:</span>
          <span>{{ formatCurrency(subtotal) }}</span>
        </div>
        <div class="flex justify-between text-gray-600 dark:text-gray-400">
          <span>Indirim Toplam:</span>
          <span class="text-red-500">-{{ formatCurrency(totalDiscount) }}</span>
        </div>
        <div class="flex justify-between text-gray-600 dark:text-gray-400">
          <span>KDV Toplam:</span>
          <span>{{ formatCurrency(totalVat) }}</span>
        </div>
        <div class="flex justify-between font-bold text-gray-900 dark:text-white text-base border-t border-gray-200 dark:border-gray-700 pt-2">
          <span>Genel Toplam:</span>
          <span>{{ formatCurrency(grandTotal) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface OrderLine {
  itemId: number
  itemCode: string
  itemName: string
  quantity: number
  unitCode: string
  unitPrice: number
  discountRate: number
  vatRate: number
  lineTotal: number
}

const props = defineProps<{
  modelValue: OrderLine[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: OrderLine[]]
}>()

const { formatCurrency } = useCurrency()

const lines = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const columns = [
  { key: 'itemName', label: 'Urun', class: 'min-w-[200px]' },
  { key: 'quantity', label: 'Miktar' },
  { key: 'unitPrice', label: 'Birim Fiyat' },
  { key: 'discountRate', label: 'Isk. (%)' },
  { key: 'vatRate', label: 'KDV' },
  { key: 'lineTotal', label: 'Tutar' },
  { key: 'actions', label: '' },
]

const subtotal = computed(() =>
  lines.value.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0),
)

const totalDiscount = computed(() =>
  lines.value.reduce((sum, l) => {
    const lineSubtotal = l.quantity * l.unitPrice
    return sum + lineSubtotal * (l.discountRate / 100)
  }, 0),
)

const totalVat = computed(() =>
  lines.value.reduce((sum, l) => {
    const lineSubtotal = l.quantity * l.unitPrice
    const discounted = lineSubtotal - lineSubtotal * (l.discountRate / 100)
    return sum + discounted * (l.vatRate / 100)
  }, 0),
)

const grandTotal = computed(() => subtotal.value - totalDiscount.value + totalVat.value)

function addLine(item: any) {
  const newLine: OrderLine = {
    itemId: item.id,
    itemCode: item.code,
    itemName: item.name,
    quantity: 1,
    unitCode: item.unit || 'ADET',
    unitPrice: item.price || 0,
    discountRate: 0,
    vatRate: item.vatRate || 20,
    lineTotal: item.price || 0,
  }
  emit('update:modelValue', [...lines.value, newLine])
}

function updateLine(index: number, field: string, value: number) {
  const updated = [...lines.value]
  ;(updated[index] as any)[field] = value
  recalculateLineTotal(updated[index])
  emit('update:modelValue', updated)
}

function removeLine(index: number) {
  const updated = lines.value.filter((_, i) => i !== index)
  emit('update:modelValue', updated)
}

function recalculateLineTotal(line: OrderLine) {
  const subtotal = line.quantity * line.unitPrice
  const discount = subtotal * (line.discountRate / 100)
  const afterDiscount = subtotal - discount
  const vat = afterDiscount * (line.vatRate / 100)
  line.lineTotal = afterDiscount + vat
}
</script>
