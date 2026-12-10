<script setup lang="ts">
import type { PermissionCatalogSection } from '~/types/api'
import { toast } from 'vue-sonner'
import {
  createRole,
  fetchPermissionCatalog,
} from '~/services/roles'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.RolesCreate,
})

const router = useRouter()
const isLoading = ref(true)
const isSubmitting = ref(false)
const sections = ref<PermissionCatalogSection[]>([])
const form = reactive({
  name: '',
  permissions: [] as string[],
})

async function onSubmit() {
  isSubmitting.value = true
  try {
    await createRole({ ...form })
    toast.success('Perfil criado.')
    await router.push('/roles')
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao criar perfil.'))
  }
  finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  try {
    sections.value = await fetchPermissionCatalog()
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao carregar catálogo.'))
  }
  finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="mx-auto flex max-w-3xl flex-col gap-4">
    <h2 class="text-2xl font-bold tracking-tight">
      Novo perfil
    </h2>
    <Card v-if="!isLoading">
      <CardContent class="grid gap-4 pt-6">
        <div class="grid gap-2">
          <Label for="name">Nome</Label>
          <Input id="name" v-model="form.name" />
        </div>
        <RolesPermissionCatalogFields
          v-model="form.permissions"
          :sections="sections"
        />
        <div class="flex gap-2">
          <Button :disabled="isSubmitting" @click="onSubmit">
            Salvar
          </Button>
          <Button variant="outline" as-child>
            <NuxtLink to="/roles">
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
