<script setup lang="ts">
import type { ColumnDef } from '@tanstack/vue-table'
import type { ListedUser } from '~/types/api'
import { toast } from 'vue-sonner'
import DataTableColumnHeader from '~/components/data-table/DataTableColumnHeader.vue'
import DataTableRowActions from '~/components/data-table/DataTableRowActions.vue'
import { fetchRoles } from '~/services/roles'
import { deleteUser, fetchUsers } from '~/services/users'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.UsersView,
})

const auth = useAuthStore()
const rows = ref<ListedUser[]>([])
const q = ref('')
const role = ref<string | undefined>()
const roleOptions = ref<{ label: string, value: string }[]>([])
const pendingDelete = ref<ListedUser | null>(null)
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
  try {
    const response = await fetchRoles({ per_page: 100, sort: 'name' })
    roleOptions.value = response.data.map(item => ({
      label: item.name,
      value: item.name,
    }))
  }
  catch {
    roleOptions.value = []
  }
}

async function loadUsers() {
  isLoading.value = true
  try {
    const response = await fetchUsers({
      page: page.value,
      per_page: pageSize.value,
      sort: sort.value,
      direction: direction.value,
      q: q.value,
      role: role.value,
    })
    rows.value = response.data
    setMeta(response.meta)
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao listar usuários.'))
  }
  finally {
    isLoading.value = false
  }
}

function requestDelete(user: ListedUser) {
  if (!auth.can(Permission.UsersDelete)) {
    return
  }
  pendingDelete.value = user
}

async function confirmDelete() {
  const user = pendingDelete.value
  if (!user) {
    return
  }
  isDeleting.value = true
  try {
    await deleteUser(user.id)
    toast.success('Usuário excluído.')
    pendingDelete.value = null
    await loadUsers()
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao excluir.'))
  }
  finally {
    isDeleting.value = false
  }
}

const appliedQ = ref('')
const appliedRole = ref<string | undefined>()

const hasActiveFilters = computed(
  () =>
    appliedQ.value !== ''
    || appliedRole.value !== undefined
    || q.value.trim() !== ''
    || role.value !== undefined,
)

function applyFilters() {
  appliedQ.value = q.value.trim()
  appliedRole.value = role.value

  if (pageIndex.value === 0) {
    void loadUsers()
    return
  }
  pageIndex.value = 0
}

function clearFilters() {
  q.value = ''
  role.value = undefined
  appliedQ.value = ''
  appliedRole.value = undefined
  applyFilters()
}

function userActions(user: ListedUser) {
  const items = []

  if (auth.can(Permission.UsersShow)) {
    items.push({
      label: 'Ver',
      icon: 'i-lucide-eye',
      to: `/users/${user.id}`,
    })
  }
  if (auth.can(Permission.UsersUpdate)) {
    items.push({
      label: 'Editar',
      icon: 'i-lucide-pencil',
      to: `/users/${user.id}/edit`,
    })
  }
  if (auth.can(Permission.UsersDelete)) {
    items.push({
      label: 'Excluir',
      icon: 'i-lucide-trash-2',
      destructive: true,
      onSelect: () => requestDelete(user),
    })
  }

  return items
}

const columns = computed<ColumnDef<ListedUser>[]>(() => [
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
    accessorKey: 'email',
    header: ({ column }) =>
      h(DataTableColumnHeader, { column, title: 'E-mail' }),
    cell: ({ row }) =>
      h(
        'span',
        { class: 'max-w-[320px] truncate' },
        row.getValue('email'),
      ),
  },
  {
    id: 'roles',
    accessorFn: row => row.roles.join(', '),
    header: () => 'Perfis',
    cell: ({ row }) =>
      h(
        'span',
        { class: 'text-muted-foreground' },
        row.original.roles.join(', ') || '—',
      ),
    enableSorting: false,
  },
  {
    id: 'actions',
    enableSorting: false,
    enableHiding: false,
    meta: { class: 'w-[1%] whitespace-nowrap text-right' },
    cell: ({ row }) =>
      h(DataTableRowActions, { items: userActions(row.original) }),
  },
])

watch([pageIndex, pageSize, sorting], () => {
  void loadUsers()
})

onMounted(async () => {
  await Promise.all([loadRoles(), loadUsers()])
})
</script>

<template>
  <LayoutPageShell
    title="Usuários"
    description="Gerencie contas e perfis de acesso."
  >
    <template #actions>
      <Button v-if="auth.can(Permission.UsersCreate)" as-child>
        <NuxtLink to="/users/create">
          <Icon name="i-lucide-plus" class="size-4" />
          Novo usuário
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
      empty-text="Nenhum usuário encontrado."
      @update:page-index="onPageIndexUpdate"
      @update:page-size="onPageSizeUpdate"
      @update:sorting="onSortingUpdate"
    >
      <template #toolbar>
        <div class="flex flex-1 flex-wrap items-center gap-2">
          <Input
            v-model="q"
            class="h-8 w-[220px] lg:w-[280px]"
            placeholder="Filtrar usuários…"
            @keyup.enter="applyFilters"
          />
          <Select
            :model-value="role ?? 'all'"
            @update:model-value="
              value => {
                role = value === 'all' ? undefined : String(value)
                applyFilters()
              }
            "
          >
            <SelectTrigger class="h-8 w-[180px]">
              <SelectValue placeholder="Perfil" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                Todos os perfis
              </SelectItem>
              <SelectItem
                v-for="option in roleOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </SelectItem>
            </SelectContent>
          </Select>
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
          <AlertDialogTitle>Excluir usuário?</AlertDialogTitle>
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
