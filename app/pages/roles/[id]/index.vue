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
  <LayoutPageShell :title="`Perfil #${roleId}`">
    <template #actions>
      <Button
        v-if="auth.can(Permission.RolesUpdate)"
        variant="outline"
        as-child
      >
        <NuxtLink :to="`/roles/${roleId}/edit`">
          <Icon name="i-lucide-pencil" class="size-4" />
          Editar
        </NuxtLink>
      </Button>
      <Button variant="outline" as-child>
        <NuxtLink to="/roles">
          Voltar
        </NuxtLink>
      </Button>
    </template>

    <Card class="w-full">
      <CardContent class="grid gap-3 pt-6 text-sm md:grid-cols-2">
        <p v-if="isLoading" class="md:col-span-2">
          Carregando…
        </p>
        <template v-else-if="role">
          <div>
            <span class="text-muted-foreground">Nome:</span> {{ role.name }}
          </div>
          <div>
            <span class="text-muted-foreground">Usuários:</span>
            {{ role.users_count }}
          </div>
          <div class="md:col-span-2">
            <span class="text-muted-foreground">Permissões:</span>
            {{ role.permissions.join(', ') || '—' }}
          </div>
        </template>
      </CardContent>
    </Card>
  </LayoutPageShell>
</template>
