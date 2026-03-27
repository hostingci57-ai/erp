<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Fatura Detay</h1>
        <p class="text-sm text-gray-500 mt-1">{{ invoice?.invoiceNumber }}</p>
      </div>
      <div class="flex gap-2">
        <UButton variant="outline" color="gray" label="Geri" icon="i-heroicons-arrow-left" to="/invoices" />
        <UButton
          v-if="invoice?.status === 'approved'"
          color="purple"
          label="e-Fatura Gonder"
          icon="i-heroicons-paper-airplane"
          @click="sendEInvoice"
        />
        <UButton
          variant="outline"
          label="Yazdir"
          icon="i-heroicons-printer"
          @click="printInvoice"
        />
      </div>
    </div>

    <USkeleton v-if="loading" class="h-96" />

    <template v-else-if="invoice">
      <!-- Header Cards -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <UCard>
          <div class="space-y-3">
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Fatura No</span>
              <span class="font-medium">{{ invoice.invoiceNumber }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Tarih</span>
              <span>{{ formatDate(invoice.invoiceDate) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Vade</span>
              <span>{{ invoice.dueDate ? formatDate(invoice.dueDate) : '-' }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Durum</span>
              <UBadge :color="getStatusColor(invoice.status)" variant="subtle" size="xs">
                {{ getStatusLabel(invoice.status) }}
              </UBadge>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">e-Fatura Tipi</span>
              <span>{{ invoice.eInvoiceType || '-' }}</span>
            </div>
          </div>
        </UCard>

        <UCard>
          <div class="space-y-3">
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Cari Hesap</span>
              <NuxtLink :to="`/current-accounts/${invoice.currAccountId}`" class="text-blue-600 hover:underline">
                {{ invoice.currAccountName }}
              </NuxtLink>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">VKN/TCKN</span>
              <span>{{ invoice.taxNumber || '-' }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Vergi Dairesi</span>
              <span>{{ invoice.taxOffice || '-' }}</span>
            </div>
          </div>
        </UCard>

        <UCard>
          <div class="space-y-3">
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Ara Toplam</span>
              <span>{{ formatCurrency(invoice.subtotal) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">Indirim</span>
              <span class="text-red-500">-{{ formatCurrency(invoice.totalDiscount) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-sm text-gray-500">KDV</span>
              <span>{{ formatCurrency(invoice.totalVat) }}</span>
            </div>
            <div class="flex justify-between text-lg font-bold border-t pt-2">
              <span>Toplam</span>
              <span class="text-blue-600">{{ formatCurrency(invoice.totalAmount) }}</span>
            </div>
          </div>
        </UCard>
      </div>

      <!-- Lines -->
      <UCard>
        <template #header>
          <h3 class="font-semibold">Fatura Satirlari</h3>
        </template>
        <UTable :columns="lineColumns" :rows="invoice.lines || []">
          <template #unitPrice-data="{ row }">{{ formatCurrency(row.unitPrice) }}</template>
          <template #lineTotal-data="{ row }"><span class="font-medium">{{ formatCurrency(row.lineTotal) }}</span></template>
        </UTable>
      </UCard>

      <!-- e-Invoice Status -->
      <UCard v-if="invoice.eInvoiceStatus">
        <template #header>
          <h3 class="font-semibold">e-Fatura Durumu</h3>
        </template>
        <div class="space-y-2">
          <div class="flex items-center gap-2">
            <UBadge :color="invoice.eInvoiceStatus === 'accepted' ? 'green' : invoice.eInvoiceStatus === 'rejected' ? 'red' : 'amber'" variant="subtle">
              {{ eInvoiceStatusLabel(invoice.eInvoiceStatus) }}
            </UBadge>
            <span v-if="invoice.eInvoiceUuid" class="text-xs text-gray-400">UUID: {{ invoice.eInvoiceUuid }}</span>
          </div>
        </div>
      </UCard>
    </template>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { useUiStore } from '~/stores/ui'

definePageMeta({ layout: 'default' })

const route = useRoute()
const { get, post } = useApi()
const { formatCurrency } = useCurrency()
const toast = useToast()
const uiStore = useUiStore()

const invoiceId = route.params.id as string
const invoice = ref<any>(null)
const loading = ref(true)

const lineColumns = [
  { key: 'itemCode', label: 'Kod' },
  { key: 'itemName', label: 'Urun' },
  { key: 'quantity', label: 'Miktar' },
  { key: 'unitCode', label: 'Birim' },
  { key: 'unitPrice', label: 'Birim Fiyat' },
  { key: 'discountRate', label: 'Isk. (%)' },
  { key: 'vatRate', label: 'KDV (%)' },
  { key: 'lineTotal', label: 'Tutar' },
]

function formatDate(d: string) { return dayjs(d).format('DD.MM.YYYY') }
function getStatusColor(s: string) { return ({ draft: 'gray', approved: 'blue', sent: 'purple', paid: 'green', cancelled: 'red' }[s] || 'gray') as any }
function getStatusLabel(s: string) { return { draft: 'Taslak', approved: 'Onaylandi', sent: 'Gonderildi', paid: 'Odendi', cancelled: 'Iptal' }[s] || s }
function eInvoiceStatusLabel(s: string) { return { pending: 'Bekleniyor', accepted: 'Kabul Edildi', rejected: 'Reddedildi' }[s] || s }

async function loadInvoice() {
  loading.value = true
  try {
    const res = await get<{ data: any }>(`/invoices/${invoiceId}`)
    invoice.value = res.data
    uiStore.setPageTitle(`Fatura - ${res.data?.invoiceNumber || ''}`)
    uiStore.setBreadcrumbs([
      { label: 'Faturalar', to: '/invoices' },
      { label: res.data?.invoiceNumber || 'Detay' },
    ])
  } catch {} finally { loading.value = false }
}

async function sendEInvoice() {
  try {
    await post(`/invoices/${invoiceId}/send-einvoice`)
    toast.add({ title: 'Basarili', description: 'e-Fatura gonderildi', color: 'green' })
    loadInvoice()
  } catch {}
}

function printInvoice() {
  window.print()
}

onMounted(() => { loadInvoice() })
</script>
