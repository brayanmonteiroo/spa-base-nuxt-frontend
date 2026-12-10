<script setup lang="ts">
import { toast } from 'vue-sonner'
import { fetchRoles } from '~/services/roles'
import { createUser } from '~/services/users'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.UsersCreate,
})

const router = useRouter()
const isSubmitting = ref(false)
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
    await createUser({ ...form })
    toast.success('Usuário criado.')
    await router.push('/users')
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao criar usuário.'))
  }
  finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  const response = await fetchRoles({ per_page: 100, sort: 'name' })
  roleOptions.value = response.data.map(role => ({
    label: role.name,
    value: role.name,
  }))
})
</script>

<template>
  <LayoutPageShell title="Novo usuário">
    <Card class="w-full">
      <CardContent class="grid gap-4 pt-6 md:grid-cols-2">
        <div class="grid gap-2">
          <Label for="name">Nome</Label>
          <Input id="name" v-model="form.name" required />
        </div>
        <div class="grid gap-2">
          <Label for="email">E-mail</Label>
          <Input id="email" v-model="form.email" type="email" required />
        </div>
        <div class="grid gap-2">
          <Label for="password">Senha</Label>
          <PasswordInput id="password" v-model="form.password" />
        </div>
        <div class="grid gap-2">
          <Label for="password_confirmation">Confirmar senha</Label>
          <PasswordInput
            id="password_confirmation"
            v-model="form.password_confirmation"
          />
        </div>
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
  </LayoutPageShell>
</template>
