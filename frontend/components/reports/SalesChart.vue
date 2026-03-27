<template>
  <UCard>
    <template #header>
      <div class="flex items-center justify-between">
        <h3 class="font-semibold text-gray-900 dark:text-white">{{ title }}</h3>
        <div class="flex gap-2">
          <UButton
            v-for="period in periods"
            :key="period.value"
            :variant="selectedPeriod === period.value ? 'solid' : 'ghost'"
            :color="selectedPeriod === period.value ? 'blue' : 'gray'"
            size="xs"
            :label="period.label"
            @click="changePeriod(period.value)"
          />
        </div>
      </div>
    </template>

    <div class="h-72">
      <Line v-if="chartData" :data="chartData" :options="chartOptions" />
    </div>
  </UCard>
</template>

<script setup lang="ts">
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

interface Props {
  title?: string
  endpoint?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Satis Grafigi',
  endpoint: '/reports/sales-chart',
})

const { get } = useApi()
const { formatCurrency } = useCurrency()

const selectedPeriod = ref('week')

const periods = [
  { label: 'Hafta', value: 'week' },
  { label: 'Ay', value: 'month' },
  { label: 'Yil', value: 'year' },
]

const chartData = ref<any>(null)

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    intersect: false,
    mode: 'index' as const,
  },
  plugins: {
    legend: {
      display: true,
      position: 'top' as const,
    },
    tooltip: {
      callbacks: {
        label: (context: any) => `${context.dataset.label}: ${formatCurrency(context.raw)}`,
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        callback: (value: number) => formatCurrency(value),
      },
      grid: {
        color: 'rgba(0,0,0,0.05)',
      },
    },
    x: {
      grid: {
        display: false,
      },
    },
  },
}

async function loadData() {
  try {
    const res = await get<{ data: { labels: string[]; sales: number[]; returns: number[] } }>(props.endpoint, {
      period: selectedPeriod.value,
    })

    chartData.value = {
      labels: res.data?.labels || [],
      datasets: [
        {
          label: 'Satis',
          data: res.data?.sales || [],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Iade',
          data: res.data?.returns || [],
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          fill: true,
          tension: 0.4,
        },
      ],
    }
  } catch {
    // Fallback demo data
    chartData.value = {
      labels: ['Pzt', 'Sal', 'Car', 'Per', 'Cum', 'Cmt', 'Paz'],
      datasets: [
        {
          label: 'Satis',
          data: [12500, 19200, 15800, 22100, 18400, 25600, 14300],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Iade',
          data: [1200, 800, 1500, 600, 2100, 900, 400],
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          fill: true,
          tension: 0.4,
        },
      ],
    }
  }
}

function changePeriod(period: string) {
  selectedPeriod.value = period
  loadData()
}

onMounted(() => {
  loadData()
})
</script>
