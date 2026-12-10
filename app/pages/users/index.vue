<script setup lang="ts">
import type { ListedUser } from '~/types/api'
import { toast } from 'vue-sonner'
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
const isLoading = ref(false)
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)
const q = ref('')
const role = ref<string | undefined>()
const roleOptions = ref<{ label: string, value: string }[]>([])
const pendingDelete = ref<ListedUser | null>(null)
const isDeleting = ref(false)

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
      per_page: 10,
      sort: 'id',
      direction: 'asc',
      q: q.value,
      role: role.value,
    })
    rows.value = response.data
    page.value = response.meta.current_page
    lastPage.value = response.meta.last_page
    total.value = response.meta.total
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

onMounted(async () => {
  await Promise.all([loadRoles(), loadUsers()])
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-2xl font-bold tracking-tight">
        Usuários
      </h2>
      <Button v-if="auth.can(Permission.UsersCreate)" as-child>
        <NuxtLink to="/users/create">
          Novo usuário
        </NuxtLink>
      </Button>
    </div>

    <div class="flex flex-wrap gap-2">
      <Input
        v-model="q"
        class="max-w-xs"
        placeholder="Buscar por nome ou e-mail"
        @keyup.enter="
          page = 1;
          loadUsers();
        "
      />
      <Select
        :model-value="role ?? 'all'"
        @update:model-value="
          value => {
            role = value === 'all' ? undefined : String(value);
            page = 1;
            loadUsers();
          }
        "
      >
        <SelectTrigger class="w-48">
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
        @click="
          page = 1;
          loadUsers();
        "
      >
        Filtrar
      </Button>
    </div>

    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Nome</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead>Perfis</TableHead>
            <TableHead class="text-right">
              Ações
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="isLoading">
            <TableCell colspan="5">
              Carregando…
            </TableCell>
          </TableRow>
          <TableRow v-else-if="rows.length === 0">
            <TableCell colspan="5">
              Nenhum usuário encontrado.
            </TableCell>
          </TableRow>
          <TableRow v-for="user in rows" :key="user.id">
            <TableCell>{{ user.id }}</TableCell>
            <TableCell>{{ user.name }}</TableCell>
            <TableCell>{{ user.email }}</TableCell>
            <TableCell>{{ user.roles.join(", ") || "—" }}</TableCell>
            <TableCell class="space-x-2 text-right">
              <Button
                v-if="auth.can(Permission.UsersShow)"
                variant="ghost"
                size="sm"
                as-child
              >
                <NuxtLink :to="`/users/${user.id}`">
                  Ver
                </NuxtLink>
              </Button>
              <Button
                v-if="auth.can(Permission.UsersUpdate)"
                variant="ghost"
                size="sm"
                as-child
              >
                <NuxtLink :to="`/users/${user.id}/edit`">
                  Editar
                </NuxtLink>
              </Button>
              <Button
                v-if="auth.can(Permission.UsersDelete)"
                variant="ghost"
                size="sm"
                @click="requestDelete(user)"
              >
                Excluir
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Card>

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

    <div class="flex items-center justify-between text-sm text-muted-foreground">
      <span>{{ total }} registro(s)</span>
      <div class="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          :disabled="page <= 1 || isLoading"
          @click="
            page -= 1;
            loadUsers();
          "
        >
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="page >= lastPage || isLoading"
          @click="
            page += 1;
            loadUsers();
          "
        >
          Próxima
        </Button>
      </div>
    </div>
  </div>
</template>
