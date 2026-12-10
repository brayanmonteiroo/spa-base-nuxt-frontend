<script setup lang="ts" generic="TData">
import type {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
} from '@tanstack/vue-table'
import {
  FlexRender,
  getCoreRowModel,
  useVueTable,
} from '@tanstack/vue-table'
import { valueUpdater } from '@/lib/utils'
import DataTablePagination from '~/components/data-table/DataTablePagination.vue'

const props = withDefaults(
  defineProps<{
    columns: ColumnDef<TData, any>[]
    data: TData[]
    pageCount: number
    pageIndex: number
    pageSize: number
    sorting: SortingState
    isLoading?: boolean
    emptyText?: string
    totalRows?: number
  }>(),
  {
    isLoading: false,
    emptyText: 'Nenhum resultado.',
    totalRows: 0,
  },
)

const emit = defineEmits<{
  'update:pageIndex': [pageIndex: number]
  'update:pageSize': [pageSize: number]
  'update:sorting': [sorting: SortingState]
}>()

const columnFilters = ref<ColumnFiltersState>([])
const columnVisibility = ref<VisibilityState>({})
const rowSelection = ref({})

const table = useVueTable({
  get data() {
    return props.data
  },
  get columns() {
    return props.columns
  },
  get pageCount() {
    return Math.max(props.pageCount, 1)
  },
  state: {
    get sorting() {
      return props.sorting
    },
    get pagination() {
      return {
        pageIndex: props.pageIndex,
        pageSize: props.pageSize,
      }
    },
    get columnFilters() {
      return columnFilters.value
    },
    get columnVisibility() {
      return columnVisibility.value
    },
    get rowSelection() {
      return rowSelection.value
    },
  },
  manualPagination: true,
  manualSorting: true,
  enableRowSelection: true,
  enableHiding: false,
  onSortingChange: (updater) => {
    const next = typeof updater === 'function'
      ? updater(props.sorting)
      : updater
    emit('update:sorting', next)
  },
  onPaginationChange: (updater) => {
    const current = {
      pageIndex: props.pageIndex,
      pageSize: props.pageSize,
    }
    const next = typeof updater === 'function' ? updater(current) : updater
    if (next.pageSize !== props.pageSize) {
      emit('update:pageSize', next.pageSize)
    }
    if (next.pageIndex !== props.pageIndex) {
      emit('update:pageIndex', next.pageIndex)
    }
  },
  onColumnFiltersChange: updater => valueUpdater(updater, columnFilters),
  onColumnVisibilityChange: updater => valueUpdater(updater, columnVisibility),
  onRowSelectionChange: updater => valueUpdater(updater, rowSelection),
  getCoreRowModel: getCoreRowModel(),
})

defineExpose({ table })
</script>

<template>
  <div class="space-y-4">
    <div v-if="$slots.toolbar" class="flex items-center justify-between gap-2">
      <slot name="toolbar" :table="table" />
    </div>

    <div class="overflow-hidden rounded-md border">
      <Table>
        <TableHeader>
          <TableRow
            v-for="headerGroup in table.getHeaderGroups()"
            :key="headerGroup.id"
          >
            <TableHead
              v-for="header in headerGroup.headers"
              :key="header.id"
              :class="header.column.columnDef.meta?.class"
            >
              <FlexRender
                v-if="!header.isPlaceholder"
                :render="header.column.columnDef.header"
                :props="header.getContext()"
              />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="isLoading">
            <TableCell
              :colspan="columns.length"
              class="h-24 text-center text-muted-foreground"
            >
              Carregando…
            </TableCell>
          </TableRow>
          <template v-else-if="table.getRowModel().rows?.length">
            <TableRow
              v-for="row in table.getRowModel().rows"
              :key="row.id"
              :data-state="row.getIsSelected() && 'selected'"
            >
              <TableCell
                v-for="cell in row.getVisibleCells()"
                :key="cell.id"
                :class="cell.column.columnDef.meta?.class"
              >
                <FlexRender
                  :render="cell.column.columnDef.cell"
                  :props="cell.getContext()"
                />
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-else>
            <TableCell
              :colspan="columns.length"
              class="h-24 text-center text-muted-foreground"
            >
              {{ emptyText }}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <DataTablePagination
      :table="table"
      :total="totalRows"
      :is-loading="isLoading"
    />
  </div>
</template>
