<template>
  <UForm :state="form" :validate="validate" @submit="onSubmit">
    <div class="space-y-6">
      <!-- Genel Bilgiler -->
      <FormSection title="Genel Bilgiler" description="Urun temel bilgileri" :cols="3">
        <UFormGroup label="Urun Kodu" name="code" required>
          <UInput v-model="form.code" placeholder="URN-001" :disabled="isEdit" />
        </UFormGroup>

        <UFormGroup label="Urun Adi" name="name" required>
          <UInput v-model="form.name" placeholder="Urun adi giriniz" />
        </UFormGroup>

        <UFormGroup label="Urun Tipi" name="itemType" required>
          <USelect
            v-model="form.itemType"
            :options="itemTypeOptions"
            placeholder="Tip seciniz"
          />
        </UFormGroup>

        <UFormGroup label="Birim" name="unitCode" required>
          <USelect
            v-model="form.unitCode"
            :options="unitOptions"
            placeholder="Birim seciniz"
          />
        </UFormGroup>

        <UFormGroup label="Marka" name="brandId">
          <USelect
            v-model="form.brandId"
            :options="brandOptions"
            placeholder="Marka seciniz"
            value-attribute="value"
            option-attribute="label"
          />
        </UFormGroup>

        <UFormGroup label="Koleksiyon" name="collection">
          <UInput v-model="form.collection" placeholder="Koleksiyon" />
        </UFormGroup>

        <UFormGroup label="Barkod" name="barcode">
          <UInput v-model="form.barcode" placeholder="Barkod numarasi" />
        </UFormGroup>

        <UFormGroup label="KDV Orani (%)" name="vatRate" required>
          <USelect
            v-model="form.vatRate"
            :options="vatRateOptions"
          />
        </UFormGroup>

        <UFormGroup label="Alis Fiyati" name="purchasePrice">
          <CurrencyInput v-model="form.purchasePrice" />
        </UFormGroup>

        <UFormGroup label="Satis Fiyati" name="salePrice">
          <CurrencyInput v-model="form.salePrice" />
        </UFormGroup>
      </FormSection>

      <!-- Ek Bilgiler -->
      <FormSection title="Ek Bilgiler" :cols="2">
        <UFormGroup label="Aciklama" name="description" class="sm:col-span-2">
          <UTextarea v-model="form.description" :rows="3" placeholder="Urun aciklamasi" />
        </UFormGroup>

        <UFormGroup label="Minimum Stok" name="minStock">
          <UInput v-model.number="form.minStock" type="number" placeholder="0" />
        </UFormGroup>

        <UFormGroup label="Maksimum Stok" name="maxStock">
          <UInput v-model.number="form.maxStock" type="number" placeholder="0" />
        </UFormGroup>
      </FormSection>

      <!-- Flagler -->
      <FormSection title="Ozellikler" :cols="3">
        <UCheckbox v-model="form.isActive" label="Aktif" />
        <UCheckbox v-model="form.isSaleable" label="Satilabilir" />
        <UCheckbox v-model="form.isPurchasable" label="Satin Alinabilir" />
        <UCheckbox v-model="form.isStockTracked" label="Stok Takipli" />
        <UCheckbox v-model="form.isSerialTracked" label="Seri No Takipli" />
        <UCheckbox v-model="form.isBatchTracked" label="Parti Takipli" />
      </FormSection>

      <!-- Actions -->
      <div class="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <UButton variant="ghost" color="gray" label="Iptal" @click="$emit('cancel')" />
        <UButton type="submit" :loading="saving" :label="isEdit ? 'Guncelle' : 'Kaydet'" />
      </div>
    </div>
  </UForm>
</template>

<script setup lang="ts">
interface ItemFormData {
  code: string
  name: string
  itemType: string
  unitCode: string
  brandId: number | null
  collection: string
  barcode: string
  vatRate: number
  purchasePrice: number
  salePrice: number
  description: string
  minStock: number
  maxStock: number
  isActive: boolean
  isSaleable: boolean
  isPurchasable: boolean
  isStockTracked: boolean
  isSerialTracked: boolean
  isBatchTracked: boolean
}

interface Props {
  initialData?: Partial<ItemFormData>
  isEdit?: boolean
  saving?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  initialData: () => ({}),
  isEdit: false,
  saving: false,
})

const emit = defineEmits<{
  submit: [data: ItemFormData]
  cancel: []
}>()

const { get } = useApi()

const form = reactive<ItemFormData>({
  code: props.initialData?.code || '',
  name: props.initialData?.name || '',
  itemType: props.initialData?.itemType || 'product',
  unitCode: props.initialData?.unitCode || 'ADET',
  brandId: props.initialData?.brandId || null,
  collection: props.initialData?.collection || '',
  barcode: props.initialData?.barcode || '',
  vatRate: props.initialData?.vatRate ?? 20,
  purchasePrice: props.initialData?.purchasePrice || 0,
  salePrice: props.initialData?.salePrice || 0,
  description: props.initialData?.description || '',
  minStock: props.initialData?.minStock || 0,
  maxStock: props.initialData?.maxStock || 0,
  isActive: props.initialData?.isActive ?? true,
  isSaleable: props.initialData?.isSaleable ?? true,
  isPurchasable: props.initialData?.isPurchasable ?? true,
  isStockTracked: props.initialData?.isStockTracked ?? true,
  isSerialTracked: props.initialData?.isSerialTracked ?? false,
  isBatchTracked: props.initialData?.isBatchTracked ?? false,
})

const itemTypeOptions = [
  { label: 'Urun', value: 'product' },
  { label: 'Hizmet', value: 'service' },
  { label: 'Hammadde', value: 'raw_material' },
  { label: 'Yari Mamul', value: 'semi_finished' },
  { label: 'Diger', value: 'other' },
]

const unitOptions = [
  { label: 'Adet', value: 'ADET' },
  { label: 'Kilogram', value: 'KG' },
  { label: 'Litre', value: 'LT' },
  { label: 'Metre', value: 'MT' },
  { label: 'Metrekare', value: 'M2' },
  { label: 'Paket', value: 'PKT' },
  { label: 'Kutu', value: 'KTU' },
  { label: 'Koli', value: 'KLI' },
]

const vatRateOptions = [
  { label: '%0', value: 0 },
  { label: '%1', value: 1 },
  { label: '%10', value: 10 },
  { label: '%20', value: 20 },
]

const brandOptions = ref<{ label: string; value: number }[]>([])

onMounted(async () => {
  try {
    const res = await get<{ data: any[] }>('/brands')
    brandOptions.value = (res.data || []).map((b: any) => ({
      label: b.name,
      value: b.id,
    }))
  } catch {}
})

function validate(state: ItemFormData) {
  const errors: { path: string; message: string }[] = []
  if (!state.code) errors.push({ path: 'code', message: 'Urun kodu zorunlu' })
  if (!state.name) errors.push({ path: 'name', message: 'Urun adi zorunlu' })
  if (!state.itemType) errors.push({ path: 'itemType', message: 'Urun tipi zorunlu' })
  if (!state.unitCode) errors.push({ path: 'unitCode', message: 'Birim zorunlu' })
  return errors
}

function onSubmit() {
  emit('submit', { ...form })
}
</script>
