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
  <LayoutPageShell title="Perfis">
    <template #actions>
      <Button v-if="auth.can(Permission.RolesCreate)" as-child>
        <NuxtLink to="/roles/create">
          <Icon name="i-lucide-plus" class="size-4" />
          Novo perfil
        </NuxtLink>
      </Button>
    </template>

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
        <Icon name="i-lucide-filter" class="size-4" />
        Filtrar
      </Button>
    </div>

    <Card class="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead class="w-16 pl-4">
              ID
            </TableHead>
            <TableHead>Nome</TableHead>
            <TableHead>Permissões</TableHead>
            <TableHead>Usuários</TableHead>
            <TableHead class="pr-4 text-right">
              Ações
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="isLoading">
            <TableCell colspan="5" class="pl-4">
              Carregando…
            </TableCell>
          </TableRow>
          <TableRow v-else-if="rows.length === 0">
            <TableCell colspan="5" class="pl-4">
              Nenhum perfil encontrado.
            </TableCell>
          </TableRow>
          <TableRow v-for="role in rows" :key="role.id">
            <TableCell class="pl-4">
              {{ role.id }}
            </TableCell>
            <TableCell>{{ role.name }}</TableCell>
            <TableCell>{{ role.permissions.length }}</TableCell>
            <TableCell>{{ role.users_count }}</TableCell>
            <TableCell class="pr-4 text-right">
              <div class="inline-flex items-center justify-end gap-1">
                <Button
                  v-if="auth.can(Permission.RolesShow)"
                  variant="ghost"
                  size="icon"
                  class="size-8"
                  as-child
                >
                  <NuxtLink :to="`/roles/${role.id}`" title="Ver">
                    <Icon name="i-lucide-eye" class="size-4" />
                    <span class="sr-only">Ver</span>
                  </NuxtLink>
                </Button>
                <Button
                  v-if="auth.can(Permission.RolesUpdate)"
                  variant="ghost"
                  size="icon"
                  class="size-8"
                  as-child
                >
                  <NuxtLink :to="`/roles/${role.id}/edit`" title="Editar">
                    <Icon name="i-lucide-pencil" class="size-4" />
                    <span class="sr-only">Editar</span>
                  </NuxtLink>
                </Button>
                <Button
                  v-if="auth.can(Permission.RolesDelete)"
                  variant="ghost"
                  size="icon"
                  class="size-8 text-destructive"
                  title="Excluir"
                  @click="requestDelete(role)"
                >
                  <Icon name="i-lucide-trash-2" class="size-4" />
                  <span class="sr-only">Excluir</span>
                </Button>
              </div>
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

    <BaseTablePagination
      :page="page"
      :last-page="lastPage"
      :total="total"
      :is-loading="isLoading"
      @update:page="
        value => {
          page = value
          loadRoles()
        }
      "
    />
  </LayoutPageShell>
</template>
