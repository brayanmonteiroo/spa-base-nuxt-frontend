<script setup lang="ts">
import type { DashboardSeriesPoint, DashboardSeriesRange } from '~/types/api'

const props = defineProps<{
  title: string
  description: string
  category: 'users' | 'audits'
  categoryLabel: string
  data: DashboardSeriesPoint[]
  isLoading?: boolean
}>()

const timeRange = defineModel<DashboardSeriesRange>('timeRange', {
  default: '30d',
})

const rangeOptions = [
  { value: '90d' as const, label: 'Últimos 3 meses' },
  { value: '30d' as const, label: 'Últimos 30 dias' },
  { value: '7d' as const, label: 'Últimos 7 dias' },
]

const chartData = computed(() =>
  props.data.map(point => ({
    date: point.date,
    [props.categoryLabel]: point[props.category],
  })),
)

const rangeDescription = computed(() => {
  const option = rangeOptions.find(item => item.value === timeRange.value)
  return option?.label ?? props.description
})
</script>

<template>
  <Card class="@container/card">
    <CardHeader>
      <CardTitle>{{ title }}</CardTitle>
      <CardDescription>
        <span class="hidden @[540px]/card:block">
          {{ rangeDescription }}
        </span>
        <span class="@[540px]/card:hidden">
          {{ rangeDescription }}
        </span>
      </CardDescription>
      <CardAction>
        <ToggleGroup
          v-model="timeRange"
          type="single"
          variant="outline"
          class="hidden *:data-[slot=toggle-group-item]:px-4 @[767px]/card:flex"
        >
          <ToggleGroupItem
            v-for="option in rangeOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </ToggleGroupItem>
        </ToggleGroup>
        <Select v-model="timeRange">
          <SelectTrigger
            class="flex w-44 @[767px]/card:hidden"
            size="sm"
            aria-label="Selecionar período"
          >
            <SelectValue :placeholder="rangeDescription" />
          </SelectTrigger>
          <SelectContent class="rounded-xl">
            <SelectItem
              v-for="option in rangeOptions"
              :key="option.value"
              :value="option.value"
              class="rounded-lg"
            >
              {{ option.label }}
            </SelectItem>
          </SelectContent>
        </Select>
      </CardAction>
    </CardHeader>
    <CardContent>
      <div
        v-if="isLoading"
        class="flex h-[320px] items-center justify-center text-sm text-muted-foreground"
      >
        Carregando gráfico…
      </div>
      <AreaChart
        v-else
        class="h-[320px]"
        :data="chartData"
        :categories="[categoryLabel]"
        index="date"
        :show-legend="false"
      />
    </CardContent>
  </Card>
</template>
