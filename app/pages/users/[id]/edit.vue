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

function toggleRole(role: string, checked: boolean) {
  if (checked) {
    if (!form.roles.includes(role)) {
      form.roles.push(role)
    }
    return
  }
  form.roles = form.roles.filter(item => item !== role)
}

async function onSubmit() {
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
  <div class="mx-auto flex max-w-2xl flex-col gap-4">
    <h2 class="text-2xl font-bold tracking-tight">
      Editar usuário #{{ userId }}
    </h2>
    <Card v-if="!isLoading">
      <CardContent class="grid gap-4 pt-6">
        <div class="grid gap-2">
          <Label for="name">Nome</Label>
          <Input id="name" v-model="form.name" />
        </div>
        <div class="grid gap-2">
          <Label for="email">E-mail</Label>
          <Input id="email" v-model="form.email" type="email" />
        </div>
        <label class="flex items-center gap-2 text-sm">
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
        <div class="grid gap-2">
          <Label>Perfis</Label>
          <label
            v-for="option in roleOptions"
            :key="option.value"
            class="flex items-center gap-2 text-sm"
          >
            <Checkbox
              :checked="form.roles.includes(option.value)"
              @update:checked="(checked: boolean | 'indeterminate') => toggleRole(option.value, checked === true)"
            />
            {{ option.label }}
          </label>
        </div>
        <div class="flex gap-2">
          <Button :disabled="isSubmitting" @click="onSubmit">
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
  </div>
</template>
