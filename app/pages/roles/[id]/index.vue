<script setup lang="ts">
import type { Role } from '~/types/api'
import { toast } from 'vue-sonner'
import { fetchRole } from '~/services/roles'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.RolesShow,
})

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const roleId = Number(route.params.id)
const isLoading = ref(true)
const role = ref<Role | null>(null)

onMounted(async () => {
  try {
    role.value = await fetchRole(roleId)
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Perfil não encontrado.'))
    await router.replace('/roles')
  }
  finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="mx-auto flex max-w-2xl flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-2xl font-bold tracking-tight">
        Perfil #{{ roleId }}
      </h2>
      <Button
        v-if="auth.can(Permission.RolesUpdate)"
        variant="outline"
        as-child
      >
        <NuxtLink :to="`/roles/${roleId}/edit`">
          Editar
        </NuxtLink>
      </Button>
    </div>
    <Card>
      <CardContent class="grid gap-3 pt-6 text-sm">
        <p v-if="isLoading">
          Carregando…
        </p>
        <template v-else-if="role">
          <div><span class="text-muted-foreground">Nome:</span> {{ role.name }}</div>
          <div>
            <span class="text-muted-foreground">Usuários:</span>
            {{ role.users_count }}
          </div>
          <div>
            <span class="text-muted-foreground">Permissões:</span>
            {{ role.permissions.join(", ") || "—" }}
          </div>
        </template>
      </CardContent>
    </Card>
    <Button variant="outline" as-child class="w-fit">
      <NuxtLink to="/roles">
        Voltar
      </NuxtLink>
    </Button>
  </div>
</template>
