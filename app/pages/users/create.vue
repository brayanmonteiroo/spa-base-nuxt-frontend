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
  <div class="mx-auto flex max-w-2xl flex-col gap-4">
    <h2 class="text-2xl font-bold tracking-tight">
      Novo usuário
    </h2>
    <Card>
      <CardContent class="grid gap-4 pt-6">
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
        <div class="grid gap-2">
          <Label>Perfis</Label>
          <div class="grid gap-2">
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
  </div>
</template>
