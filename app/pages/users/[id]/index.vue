<script setup lang="ts">
import type { AuthUser } from '~/types/api'
import { toast } from 'vue-sonner'
import { fetchUser } from '~/services/users'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.UsersShow,
})

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const isLoading = ref(true)
const user = ref<AuthUser | null>(null)
const userId = Number(route.params.id)

onMounted(async () => {
  try {
    user.value = await fetchUser(userId)
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Usuário não encontrado.'))
    await router.replace('/users')
  }
  finally {
    isLoading.value = false
  }
})
</script>

<template>
  <LayoutPageShell :title="`Usuário #${userId}`">
    <template #actions>
      <Button
        v-if="auth.can(Permission.UsersUpdate)"
        variant="outline"
        as-child
      >
        <NuxtLink :to="`/users/${userId}/edit`">
          <Icon name="i-lucide-pencil" class="size-4" />
          Editar
        </NuxtLink>
      </Button>
      <Button variant="outline" as-child>
        <NuxtLink to="/users">
          Voltar
        </NuxtLink>
      </Button>
    </template>

    <Card class="w-full">
      <CardContent class="grid gap-3 pt-6 text-sm md:grid-cols-2">
        <p v-if="isLoading" class="md:col-span-2">
          Carregando…
        </p>
        <template v-else-if="user">
          <div>
            <span class="text-muted-foreground">Nome:</span> {{ user.name }}
          </div>
          <div>
            <span class="text-muted-foreground">E-mail:</span> {{ user.email }}
          </div>
          <div>
            <span class="text-muted-foreground">Perfis:</span>
            {{ user.roles.join(', ') || '—' }}
          </div>
          <div>
            <span class="text-muted-foreground">Permissões:</span>
            {{ user.permissions.length }}
          </div>
        </template>
      </CardContent>
    </Card>
  </LayoutPageShell>
</template>
