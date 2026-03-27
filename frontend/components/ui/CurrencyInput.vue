<template>
  <UFormGroup :label="label" :required="required" :error="error">
    <UInput
      :model-value="displayValue"
      :placeholder="placeholder"
      :disabled="disabled"
      @focus="onFocus"
      @blur="onBlur"
      @input="onInput"
    >
      <template #trailing>
        <span class="text-gray-400 text-sm">{{ getCurrencySymbol(currency) }}</span>
      </template>
    </UInput>
  </UFormGroup>
</template>

<script setup lang="ts">
interface Props {
  modelValue: number
  label?: string
  placeholder?: string
  currency?: string
  required?: boolean
  error?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  label: undefined,
  placeholder: '0,00',
  currency: 'TRY',
  required: false,
  error: undefined,
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

const { formatNumber, getCurrencySymbol } = useCurrency()

const isFocused = ref(false)
const rawValue = ref('')

const displayValue = computed(() => {
  if (isFocused.value) return rawValue.value
  return formatNumber(props.modelValue, 2)
})

function onFocus(e: FocusEvent) {
  isFocused.value = true
  rawValue.value = props.modelValue ? String(props.modelValue).replace('.', ',') : ''
  nextTick(() => {
    (e.target as HTMLInputElement)?.select()
  })
}

function onBlur() {
  isFocused.value = false
  const value = parseFloat(rawValue.value.replace(/\./g, '').replace(',', '.')) || 0
  emit('update:modelValue', value)
}

function onInput(e: Event) {
  const input = e.target as HTMLInputElement
  rawValue.value = input.value.replace(/[^\d,.-]/g, '')
}
</script>
