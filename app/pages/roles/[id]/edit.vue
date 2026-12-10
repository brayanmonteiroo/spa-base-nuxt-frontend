<script setup lang="ts">
import type { PermissionCatalogSection } from '~/types/api'
import { toast } from 'vue-sonner'
import {
  fetchPermissionCatalog,
  fetchRole,
  updateRole,
} from '~/services/roles'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.RolesUpdate,
})

const route = useRoute()
const router = useRouter()
const roleId = Number(route.params.id)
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
    await updateRole(roleId, { ...form })
    toast.success('Perfil atualizado.')
    await router.push('/roles')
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
    const [role, catalog] = await Promise.all([
      fetchRole(roleId),
      fetchPermissionCatalog(),
    ])
    form.name = role.name
    form.permissions = [...role.permissions]
    sections.value = catalog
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
  <LayoutPageShell :title="`Editar perfil #${roleId}`">
    <Card v-if="!isLoading" class="w-full">
      <CardContent class="grid gap-4 pt-6">
        <div class="grid max-w-xl gap-2">
          <Label for="name">Nome</Label>
          <Input id="name" v-model="form.name" />
        </div>
        <RolesPermissionCatalogFields
          v-model="form.permissions"
          :sections="sections"
        />
        <div class="flex gap-2">
          <Button :disabled="isSubmitting" @click="onSubmit">
            <Icon name="i-lucide-check" class="size-4" />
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
  </LayoutPageShell>
</template>
