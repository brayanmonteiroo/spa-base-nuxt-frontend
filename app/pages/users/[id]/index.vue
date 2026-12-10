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
  <div class="mx-auto flex max-w-2xl flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-2xl font-bold tracking-tight">
        Usuário #{{ userId }}
      </h2>
      <Button
        v-if="auth.can(Permission.UsersUpdate)"
        variant="outline"
        as-child
      >
        <NuxtLink :to="`/users/${userId}/edit`">
          Editar
        </NuxtLink>
      </Button>
    </div>
    <Card>
      <CardContent class="grid gap-3 pt-6 text-sm">
        <p v-if="isLoading">
          Carregando…
        </p>
        <template v-else-if="user">
          <div><span class="text-muted-foreground">Nome:</span> {{ user.name }}</div>
          <div><span class="text-muted-foreground">E-mail:</span> {{ user.email }}</div>
          <div>
            <span class="text-muted-foreground">Perfis:</span>
            {{ user.roles.join(", ") || "—" }}
          </div>
          <div>
            <span class="text-muted-foreground">Permissões:</span>
            {{ user.permissions.length }}
          </div>
        </template>
      </CardContent>
    </Card>
    <Button variant="outline" as-child class="w-fit">
      <NuxtLink to="/users">
        Voltar
      </NuxtLink>
    </Button>
  </div>
</template>
