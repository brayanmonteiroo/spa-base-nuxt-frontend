<script setup lang="ts">
import type { ColumnDef } from '@tanstack/vue-table'
import type { Role } from '~/types/api'
import { toast } from 'vue-sonner'
import DataTableColumnHeader from '~/components/data-table/DataTableColumnHeader.vue'
import DataTableRowActions from '~/components/data-table/DataTableRowActions.vue'
import { deleteRole, fetchRoles } from '~/services/roles'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.RolesView,
})

const auth = useAuthStore()
const rows = ref<Role[]>([])
const q = ref('')
const pendingDelete = ref<Role | null>(null)
const isDeleting = ref(false)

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
  defaultSort: 'id',
  defaultDirection: 'asc',
})

async function loadRoles() {
  isLoading.value = true
  try {
    const response = await fetchRoles({
      page: page.value,
      per_page: pageSize.value,
      sort: sort.value,
      direction: direction.value,
      q: q.value,
    })
    rows.value = response.data
    setMeta(response.meta)
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao listar perfis.'))
  }
  finally {
    isLoading.value = false
  }
}

function requestDelete(role: Role) {
  if (!auth.can(Permission.RolesDelete)) {
    return
  }
  pendingDelete.value = role
}

async function confirmDelete() {
  const role = pendingDelete.value
  if (!role) {
    return
  }
  isDeleting.value = true
  try {
    await deleteRole(role.id)
    toast.success('Perfil excluído.')
    pendingDelete.value = null
    await loadRoles()
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao excluir.'))
  }
  finally {
    isDeleting.value = false
  }
}

const appliedQ = ref('')

const hasActiveFilters = computed(
  () => appliedQ.value !== '' || q.value.trim() !== '',
)

function applyFilters() {
  appliedQ.value = q.value.trim()

  if (pageIndex.value === 0) {
    void loadRoles()
    return
  }
  pageIndex.value = 0
}

function clearFilters() {
  q.value = ''
  appliedQ.value = ''
  applyFilters()
}

function roleActions(role: Role) {
  const items = []

  if (auth.can(Permission.RolesShow)) {
    items.push({
      label: 'Ver',
      icon: 'i-lucide-eye',
      to: `/roles/${role.id}`,
    })
  }
  if (auth.can(Permission.RolesUpdate)) {
    items.push({
      label: 'Editar',
      icon: 'i-lucide-pencil',
      to: `/roles/${role.id}/edit`,
    })
  }
  if (auth.can(Permission.RolesDelete)) {
    items.push({
      label: 'Excluir',
      icon: 'i-lucide-trash-2',
      destructive: true,
      onSelect: () => requestDelete(role),
    })
  }

  return items
}

const columns = computed<ColumnDef<Role>[]>(() => [
  {
    accessorKey: 'id',
    header: ({ column }) =>
      h(DataTableColumnHeader, { column, title: 'ID' }),
    cell: ({ row }) =>
      h('div', { class: 'w-12 font-medium' }, String(row.getValue('id'))),
    enableHiding: false,
  },
  {
    accessorKey: 'name',
    header: ({ column }) =>
      h(DataTableColumnHeader, { column, title: 'Nome' }),
    cell: ({ row }) =>
      h(
        'span',
        { class: 'max-w-[280px] truncate font-medium' },
        row.getValue('name'),
      ),
  },
  {
    id: 'permissions',
    accessorFn: row => row.permissions.length,
    header: () => 'Permissões',
    cell: ({ row }) => String(row.original.permissions.length),
    enableSorting: false,
  },
  {
    accessorKey: 'users_count',
    header: () => 'Usuários',
    cell: ({ row }) => String(row.original.users_count),
    enableSorting: false,
  },
  {
    id: 'actions',
    enableSorting: false,
    enableHiding: false,
    meta: { class: 'w-[1%] whitespace-nowrap text-right' },
    cell: ({ row }) =>
      h(DataTableRowActions, { items: roleActions(row.original) }),
  },
])

watch([pageIndex, pageSize, sorting], () => {
  void loadRoles()
})

onMounted(loadRoles)
</script>

<template>
  <LayoutPageShell
    title="Perfis"
    description="Defina papéis e permissões do sistema."
  >
    <template #actions>
      <Button v-if="auth.can(Permission.RolesCreate)" as-child>
        <NuxtLink to="/roles/create">
          <Icon name="i-lucide-plus" class="size-4" />
          Novo perfil
        </NuxtLink>
      </Button>
    </template>

    <DataTable
      :columns="columns"
      :data="rows"
      :page-count="pageCount"
      :page-index="pageIndex"
      :page-size="pageSize"
      :sorting="sorting"
      :is-loading="isLoading"
      :total-rows="totalRows"
      empty-text="Nenhum perfil encontrado."
      @update:page-index="onPageIndexUpdate"
      @update:page-size="onPageSizeUpdate"
      @update:sorting="onSortingUpdate"
    >
      <template #toolbar>
        <div class="flex flex-1 flex-wrap items-center gap-2">
          <Input
            v-model="q"
            class="h-8 w-[220px] lg:w-[280px]"
            placeholder="Filtrar perfis…"
            @keyup.enter="applyFilters"
          />
          <Button
            variant="secondary"
            size="sm"
            class="h-8"
            @click="applyFilters"
          >
            <Icon name="i-lucide-filter" class="size-4" />
            Filtrar
          </Button>
          <DataTableFilterClear
            :visible="hasActiveFilters"
            @clear="clearFilters"
          />
        </div>
      </template>
    </DataTable>

    <AlertDialog
      :open="pendingDelete !== null"
      @update:open="open => { if (!open) pendingDelete = null }"
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir perfil?</AlertDialogTitle>
          <AlertDialogDescription>
            Isso remove permanentemente
            <strong>{{ pendingDelete?.name }}</strong>.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel :disabled="isDeleting">
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction :disabled="isDeleting" @click="confirmDelete">
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </LayoutPageShell>
</template>
