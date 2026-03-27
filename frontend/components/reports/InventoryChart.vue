<template>
  <UCard>
    <template #header>
      <h3 class="font-semibold text-gray-900 dark:text-white">{{ title }}</h3>
    </template>

    <div class="h-72">
      <Bar v-if="chartData" :data="chartData" :options="chartOptions" />
    </div>
  </UCard>
</template>

<script setup lang="ts">
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface Props {
  title?: string
  endpoint?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Stok Durumu',
  endpoint: '/reports/inventory-chart',
})

const { get } = useApi()

const chartData = ref<any>(null)

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'top' as const,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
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
    const res = await get<{ data: { labels: string[]; current: number[]; minimum: number[] } }>(props.endpoint)

    chartData.value = {
      labels: res.data?.labels || [],
      datasets: [
        {
          label: 'Mevcut Stok',
          data: res.data?.current || [],
          backgroundColor: 'rgba(59, 130, 246, 0.7)',
          borderRadius: 4,
        },
        {
          label: 'Minimum Stok',
          data: res.data?.minimum || [],
          backgroundColor: 'rgba(239, 68, 68, 0.4)',
          borderRadius: 4,
        },
      ],
    }
  } catch {
    // Fallback demo data
    chartData.value = {
      labels: ['Elektronik', 'Giyim', 'Gida', 'Kozmetik', 'Kirtasiye', 'Mobilya'],
      datasets: [
        {
          label: 'Mevcut Stok',
          data: [450, 280, 620, 190, 340, 85],
          backgroundColor: 'rgba(59, 130, 246, 0.7)',
          borderRadius: 4,
        },
        {
          label: 'Minimum Stok',
          data: [100, 50, 200, 30, 80, 20],
          backgroundColor: 'rgba(239, 68, 68, 0.4)',
          borderRadius: 4,
        },
      ],
    }
  }
}

onMounted(() => {
  loadData()
})
</script>
