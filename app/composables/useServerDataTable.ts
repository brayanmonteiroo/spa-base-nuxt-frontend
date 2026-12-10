import type { SortingState } from '@tanstack/vue-table'

export interface UseServerDataTableOptions {
  defaultSort?: string
  defaultDirection?: 'asc' | 'desc'
  defaultPageSize?: number
}

export function useServerDataTable(options: UseServerDataTableOptions = {}) {
  const pageIndex = ref(0)
  const pageSize = ref(options.defaultPageSize ?? 10)
  const pageCount = ref(1)
  const totalRows = ref(0)
  const isLoading = ref(false)
  const sorting = ref<SortingState>([
    {
      id: options.defaultSort ?? 'id',
      desc: (options.defaultDirection ?? 'asc') === 'desc',
    },
  ])

  const sort = computed(() => sorting.value[0]?.id ?? options.defaultSort ?? 'id')
  const direction = computed<'asc' | 'desc'>(() =>
    sorting.value[0]?.desc ? 'desc' : 'asc',
  )
  const page = computed(() => pageIndex.value + 1)

  function setMeta(meta: {
    current_page: number
    last_page: number
    total: number
    per_page?: number
  }) {
    pageIndex.value = Math.max(meta.current_page - 1, 0)
    pageCount.value = Math.max(meta.last_page, 1)
    totalRows.value = meta.total
    if (typeof meta.per_page === 'number' && meta.per_page > 0) {
      pageSize.value = meta.per_page
    }
  }

  function onPageIndexUpdate(next: number) {
    pageIndex.value = next
  }

  function onPageSizeUpdate(next: number) {
    pageSize.value = next
    pageIndex.value = 0
  }

  function onSortingUpdate(next: SortingState) {
    sorting.value = next.length > 0
      ? [next[0]!]
      : [{
          id: options.defaultSort ?? 'id',
          desc: (options.defaultDirection ?? 'asc') === 'desc',
        }]
    pageIndex.value = 0
  }

  return {
    pageIndex,
    pageSize,
    pageCount,
    totalRows,
    isLoading,
    sorting,
    sort,
    direction,
    page,
    setMeta,
    onPageIndexUpdate,
    onPageSizeUpdate,
    onSortingUpdate,
  }
}
