<script setup lang="ts">
import type { Role } from '~/types/api'
import { toast } from 'vue-sonner'
import { deleteRole, fetchRoles } from '~/services/roles'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.RolesView,
})

const auth = useAuthStore()
const rows = ref<Role[]>([])
const isLoading = ref(false)
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)
const q = ref('')
const pendingDelete = ref<Role | null>(null)
const isDeleting = ref(false)

async function loadRoles() {
  isLoading.value = true
  try {
    const response = await fetchRoles({
      page: page.value,
      per_page: 10,
      sort: 'id',
      direction: 'asc',
      q: q.value,
    })
    rows.value = response.data
    page.value = response.meta.current_page
    lastPage.value = response.meta.last_page
    total.value = response.meta.total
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

onMounted(loadRoles)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-2xl font-bold tracking-tight">
        Perfis
      </h2>
      <Button v-if="auth.can(Permission.RolesCreate)" as-child>
        <NuxtLink to="/roles/create">
          Novo perfil
        </NuxtLink>
      </Button>
    </div>

    <div class="flex flex-wrap gap-2">
      <Input
        v-model="q"
        class="max-w-xs"
        placeholder="Buscar perfil"
        @keyup.enter="
          page = 1;
          loadRoles();
        "
      />
      <Button
        variant="secondary"
        @click="
          page = 1;
          loadRoles();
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
            <TableHead>Permissões</TableHead>
            <TableHead>Usuários</TableHead>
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
              Nenhum perfil encontrado.
            </TableCell>
          </TableRow>
          <TableRow v-for="role in rows" :key="role.id">
            <TableCell>{{ role.id }}</TableCell>
            <TableCell>{{ role.name }}</TableCell>
            <TableCell>{{ role.permissions.length }}</TableCell>
            <TableCell>{{ role.users_count }}</TableCell>
            <TableCell class="space-x-2 text-right">
              <Button
                v-if="auth.can(Permission.RolesShow)"
                variant="ghost"
                size="sm"
                as-child
              >
                <NuxtLink :to="`/roles/${role.id}`">
                  Ver
                </NuxtLink>
              </Button>
              <Button
                v-if="auth.can(Permission.RolesUpdate)"
                variant="ghost"
                size="sm"
                as-child
              >
                <NuxtLink :to="`/roles/${role.id}/edit`">
                  Editar
                </NuxtLink>
              </Button>
              <Button
                v-if="auth.can(Permission.RolesDelete)"
                variant="ghost"
                size="sm"
                @click="requestDelete(role)"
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

    <div class="flex items-center justify-between text-sm text-muted-foreground">
      <span>{{ total }} registro(s)</span>
      <div class="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          :disabled="page <= 1 || isLoading"
          @click="
            page -= 1;
            loadRoles();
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
            loadRoles();
          "
        >
          Próxima
        </Button>
      </div>
    </div>
  </div>
</template>
