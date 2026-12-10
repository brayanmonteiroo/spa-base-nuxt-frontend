<script setup lang="ts">
import type { ColumnDef } from '@tanstack/vue-table'
import type { AuditDetail, AuditEntry } from '~/types/api'
import { toast } from 'vue-sonner'
import DataTableColumnHeader from '~/components/data-table/DataTableColumnHeader.vue'
import DataTableRowActions from '~/components/data-table/DataTableRowActions.vue'
import { fetchAudit, fetchAudits } from '~/services/audits'
import { getApiErrorMessage } from '~/utils/api-error'
import { formatDateTime } from '~/utils/datetime'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.AuditView,
})

const rows = ref<AuditEntry[]>([])
const event = ref<string | undefined>()
const detail = ref<AuditDetail | null>(null)
const detailOpen = ref(false)
const detailLoading = ref(false)

const {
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
} = useServerDataTable({
  defaultSort: 'created_at',
  defaultDirection: 'desc',
})

const eventOptions = [
  { label: 'Todos', value: 'all' },
  { label: 'Criado', value: 'created' },
  { label: 'Atualizado', value: 'updated' },
  { label: 'Excluído', value: 'deleted' },
  { label: 'Restaurado', value: 'restored' },
  { label: 'Perfis atualizados', value: 'roles_updated' },
  { label: 'Vínculos atualizados', value: 'sync' },
]

async function loadAudits() {
  isLoading.value = true
  try {
    const response = await fetchAudits({
      page: page.value,
      per_page: pageSize.value,
      sort: sort.value,
      direction: direction.value,
      event: event.value,
    })
    rows.value = response.data
    setMeta(response.meta)
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao listar auditorias.'))
  }
  finally {
    isLoading.value = false
  }
}

async function openDetail(id: number) {
  detailOpen.value = true
  detailLoading.value = true
  detail.value = null
  try {
    detail.value = await fetchAudit(id)
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao carregar detalhe.'))
    detailOpen.value = false
  }
  finally {
    detailLoading.value = false
  }
}

const appliedEvent = ref<string | undefined>()

const hasActiveFilters = computed(
  () => appliedEvent.value !== undefined || event.value !== undefined,
)

function applyFilters() {
  appliedEvent.value = event.value

  if (pageIndex.value === 0) {
    void loadAudits()
    return
  }
  pageIndex.value = 0
}

function clearFilters() {
  event.value = undefined
  appliedEvent.value = undefined
  applyFilters()
}

const columns = computed<ColumnDef<AuditEntry>[]>(() => [
  {
    accessorKey: 'id',
    header: ({ column }) =>
      h(DataTableColumnHeader, { column, title: 'ID' }),
    cell: ({ row }) =>
      h('div', { class: 'w-12 font-medium' }, String(row.getValue('id'))),
    enableHiding: false,
  },
  {
    accessorKey: 'created_at',
    header: ({ column }) =>
      h(DataTableColumnHeader, { column, title: 'Quando' }),
    cell: ({ row }) => formatDateTime(row.original.created_at),
  },
  {
    accessorKey: 'event',
    header: ({ column }) =>
      h(DataTableColumnHeader, { column, title: 'Evento' }),
    cell: ({ row }) => row.original.event_label || row.original.event,
  },
  {
    id: 'record',
    header: () => 'Registro',
    cell: ({ row }) =>
      `${row.original.auditable_label || row.original.auditable_type} #${row.original.auditable_id}`,
    enableSorting: false,
  },
  {
    id: 'user',
    header: () => 'Usuário',
    cell: ({ row }) => row.original.user?.name || '—',
    enableSorting: false,
  },
  {
    id: 'actions',
    enableSorting: false,
    enableHiding: false,
    meta: { class: 'w-[1%] whitespace-nowrap text-right' },
    cell: ({ row }) =>
      h(DataTableRowActions, {
        items: [
          {
            label: 'Detalhe',
            icon: 'i-lucide-eye',
            onSelect: () => {
              void openDetail(row.original.id)
            },
          },
        ],
      }),
  },
])

watch([pageIndex, pageSize, sorting], () => {
  void loadAudits()
})

onMounted(loadAudits)
</script>

<template>
  <LayoutPageShell
    title="Auditoria"
    description="Histórico de alterações nos registros do sistema."
  >
    <DataTable
      :columns="columns"
      :data="rows"
      :page-count="pageCount"
      :page-index="pageIndex"
      :page-size="pageSize"
      :sorting="sorting"
      :is-loading="isLoading"
      :total-rows="totalRows"
      empty-text="Nenhuma auditoria encontrada."
      @update:page-index="onPageIndexUpdate"
      @update:page-size="onPageSizeUpdate"
      @update:sorting="onSortingUpdate"
    >
      <template #toolbar>
        <div class="flex flex-1 flex-wrap items-center gap-2">
          <Select
            :model-value="event ?? 'all'"
            @update:model-value="
              value => {
                event = value === 'all' ? undefined : String(value)
                applyFilters()
              }
            "
          >
            <SelectTrigger class="h-8 w-[220px]">
              <SelectValue placeholder="Evento" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                v-for="option in eventOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
          <DataTableFilterClear
            :visible="hasActiveFilters"
            @clear="clearFilters"
          />
        </div>
      </template>
    </DataTable>

    <Dialog v-model:open="detailOpen">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detalhe da auditoria</DialogTitle>
        </DialogHeader>
        <div v-if="detailLoading" class="text-sm">
          Carregando…
        </div>
        <div v-else-if="detail" class="grid gap-3 text-sm">
          <div>Quando: {{ formatDateTime(detail.created_at) }}</div>
          <div>Evento: {{ detail.event_label || detail.event }}</div>
          <div>IP: {{ detail.ip_address || "—" }}</div>
          <div>URL: {{ detail.url || "—" }}</div>
          <div>User-Agent: {{ detail.user_agent || "—" }}</div>
          <div>
            <p class="mb-1 font-medium">
              Antes
            </p>
            <pre
              v-if="detail.old_values && Object.keys(detail.old_values).length > 0"
              class="overflow-auto rounded bg-muted p-2 text-xs"
            >{{ JSON.stringify(detail.old_values, null, 2) }}</pre>
            <p v-else class="text-muted-foreground">
              Sem alterações registradas.
            </p>
          </div>
          <div>
            <p class="mb-1 font-medium">
              Depois
            </p>
            <pre
              v-if="detail.new_values && Object.keys(detail.new_values).length > 0"
              class="overflow-auto rounded bg-muted p-2 text-xs"
            >{{ JSON.stringify(detail.new_values, null, 2) }}</pre>
            <p v-else class="text-muted-foreground">
              Sem alterações registradas.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </LayoutPageShell>
</template>
