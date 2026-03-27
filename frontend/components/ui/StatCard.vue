<template>
  <UCard :ui="{ body: { padding: 'px-4 py-4 sm:p-5' } }">
    <div class="flex items-start justify-between">
      <div class="flex-1 min-w-0">
        <p class="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
          {{ label }}
        </p>
        <p class="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
          {{ displayValue }}
        </p>
        <div v-if="trend !== undefined" class="mt-1 flex items-center gap-1">
          <UIcon
            :name="trend >= 0 ? 'i-heroicons-arrow-trending-up' : 'i-heroicons-arrow-trending-down'"
            :class="['w-4 h-4', trend >= 0 ? 'text-green-500' : 'text-red-500']"
          />
          <span :class="['text-xs font-medium', trend >= 0 ? 'text-green-600' : 'text-red-600']">
            %{{ Math.abs(trend).toFixed(1) }}
          </span>
          <span class="text-xs text-gray-400">onceki donem</span>
        </div>
      </div>
      <div
        :class="[
          'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center',
          iconBgClass,
        ]"
      >
        <UIcon :name="icon" :class="['w-5 h-5', iconClass]" />
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
interface Props {
  label: string
  value: string | number
  icon: string
  color?: 'blue' | 'green' | 'amber' | 'red' | 'purple'
  trend?: number
  isCurrency?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  color: 'blue',
  trend: undefined,
  isCurrency: false,
})

const { formatCurrency } = useCurrency()

const displayValue = computed(() => {
  if (props.isCurrency) return formatCurrency(props.value as number)
  return String(props.value)
})

const colorMap: Record<string, { bg: string; text: string }> = {
  blue: { bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
  green: { bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400' },
  amber: { bg: 'bg-amber-50 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400' },
  red: { bg: 'bg-red-50 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400' },
  purple: { bg: 'bg-purple-50 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400' },
}

const iconBgClass = computed(() => colorMap[props.color]?.bg || colorMap.blue.bg)
const iconClass = computed(() => colorMap[props.color]?.text || colorMap.blue.text)
</script>
