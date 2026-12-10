<script setup lang="ts" generic="TData">
import type { Table } from '@tanstack/vue-table'

const props = defineProps<{
  table: Table<TData>
  total?: number
  isLoading?: boolean
}>()

const pageSizeOptions = [10, 20, 30, 40, 50, 100] as const

const selectedCount = computed(
  () => props.table.getFilteredSelectedRowModel().rows.length,
)
const pageIndex = computed(() => props.table.getState().pagination.pageIndex)
const pageCount = computed(() => Math.max(props.table.getPageCount(), 1))
const pageSize = computed(() => props.table.getState().pagination.pageSize)
const canPrevious = computed(
  () => props.table.getCanPreviousPage() && !props.isLoading,
)
const canNext = computed(
  () => props.table.getCanNextPage() && !props.isLoading,
)
const totalLabel = computed(() => {
  if (typeof props.total === 'number') {
    return props.total
  }

  return props.table.getFilteredRowModel().rows.length
})
</script>

<template>
  <div class="flex items-center justify-between px-2">
    <div class="flex-1 text-sm text-muted-foreground">
      <template v-if="selectedCount > 0">
        {{ selectedCount }} de {{ totalLabel }} linha(s) selecionada(s).
      </template>
      <template v-else>
        {{ totalLabel }} registro(s)
      </template>
    </div>

    <div class="flex items-center space-x-6 lg:space-x-8">
      <div class="flex items-center space-x-2">
        <p class="text-sm font-medium">
          Linhas por página
        </p>
        <Select
          :model-value="`${pageSize}`"
          :disabled="isLoading"
          @update:model-value="
            value => table.setPageSize(Number(value))
          "
        >
          <SelectTrigger class="h-8 w-[70px]">
            <SelectValue :placeholder="`${pageSize}`" />
          </SelectTrigger>
          <SelectContent side="top">
            <SelectItem
              v-for="size in pageSizeOptions"
              :key="size"
              :value="`${size}`"
            >
              {{ size }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div class="flex w-[100px] items-center justify-center text-sm font-medium">
        Página {{ pageIndex + 1 }} de {{ pageCount }}
      </div>

      <div class="flex items-center space-x-2">
        <Button
          variant="outline"
          class="hidden size-8 p-0 lg:flex"
          :disabled="!canPrevious"
          @click="table.setPageIndex(0)"
        >
          <span class="sr-only">Primeira página</span>
          <Icon name="i-radix-icons-double-arrow-left" class="size-4" />
        </Button>
        <Button
          variant="outline"
          class="size-8 p-0"
          :disabled="!canPrevious"
          @click="table.previousPage()"
        >
          <span class="sr-only">Página anterior</span>
          <Icon name="i-radix-icons-chevron-left" class="size-4" />
        </Button>
        <Button
          variant="outline"
          class="size-8 p-0"
          :disabled="!canNext"
          @click="table.nextPage()"
        >
          <span class="sr-only">Próxima página</span>
          <Icon name="i-radix-icons-chevron-right" class="size-4" />
        </Button>
        <Button
          variant="outline"
          class="hidden size-8 p-0 lg:flex"
          :disabled="!canNext"
          @click="table.setPageIndex(pageCount - 1)"
        >
          <span class="sr-only">Última página</span>
          <Icon name="i-radix-icons-double-arrow-right" class="size-4" />
        </Button>
      </div>
    </div>
  </div>
</template>
