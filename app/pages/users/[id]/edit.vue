<script setup lang="ts">
import { toast } from 'vue-sonner'
import { fetchRoles } from '~/services/roles'
import { fetchUser, updateUser } from '~/services/users'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.UsersUpdate,
})

const route = useRoute()
const router = useRouter()
const userId = Number(route.params.id)
const isLoading = ref(true)
const isSubmitting = ref(false)
const changePassword = ref(false)
const roleOptions = ref<{ label: string, value: string }[]>([])
const form = reactive({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
  roles: [] as string[],
})

async function onSubmit() {
  if (form.roles.length === 0) {
    toast.error('Selecione ao menos um perfil.')
    return
  }

  isSubmitting.value = true
  try {
    const payload = {
      name: form.name,
      email: form.email,
      roles: form.roles,
      ...(changePassword.value
        ? {
            password: form.password,
            password_confirmation: form.password_confirmation,
          }
        : {}),
    }
    await updateUser(userId, payload)
    toast.success('Usuário atualizado.')
    await router.push('/users')
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao atualizar.'))
  }
  finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  try {
    const [user, roles] = await Promise.all([
      fetchUser(userId),
      fetchRoles({ per_page: 100, sort: 'name' }),
    ])
    form.name = user.name
    form.email = user.email
    form.roles = [...user.roles]
    roleOptions.value = roles.data.map(role => ({
      label: role.name,
      value: role.name,
    }))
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
  <LayoutPageShell :title="`Editar usuário #${userId}`">
    <Card v-if="!isLoading" class="w-full">
      <CardContent class="grid gap-4 pt-6 md:grid-cols-2">
        <div class="grid gap-2">
          <Label for="name">Nome</Label>
          <Input id="name" v-model="form.name" />
        </div>
        <div class="grid gap-2">
          <Label for="email">E-mail</Label>
          <Input id="email" v-model="form.email" type="email" />
        </div>
        <label class="flex items-center gap-2 text-sm md:col-span-2">
          <Checkbox v-model:checked="changePassword" />
          Alterar senha
        </label>
        <template v-if="changePassword">
          <div class="grid gap-2">
            <Label for="password">Nova senha</Label>
            <PasswordInput id="password" v-model="form.password" />
          </div>
          <div class="grid gap-2">
            <Label for="password_confirmation">Confirmar senha</Label>
            <PasswordInput
              id="password_confirmation"
              v-model="form.password_confirmation"
            />
          </div>
        </template>
        <div class="grid gap-2 md:col-span-2">
          <Label>Perfis</Label>
          <RolesRoleChecklist
            :model-value="form.roles"
            :options="roleOptions"
            @update:model-value="form.roles = $event"
          />
        </div>
        <div class="flex gap-2 md:col-span-2">
          <Button :disabled="isSubmitting" @click="onSubmit">
            <Icon name="i-lucide-check" class="size-4" />
            Salvar
          </Button>
          <Button variant="outline" as-child>
            <NuxtLink to="/users">
              Cancelar
            </NuxtLink>
          </Button>
        </div>
      </CardContent>
    </Card>
    <p v-else class="text-sm text-muted-foreground">
      Carregando…
    </p>
  </LayoutPageShell>
</template>
