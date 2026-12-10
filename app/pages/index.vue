<script setup lang="ts">
import type { DashboardStats } from '~/types/api'
import { toast } from 'vue-sonner'
import { fetchDashboardStats } from '~/services/dashboard'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.DashboardView,
})

const auth = useAuthStore()
const isLoading = ref(true)
const stats = ref<DashboardStats>({
  users: 0,
  roles: 0,
  permissions: 0,
  audits_today: 0,
})

const cards = computed(() => [
  {
    key: 'users',
    label: 'Usuários',
    value: stats.value.users,
    icon: 'i-lucide-users',
    to: '/users',
    permission: Permission.UsersView,
  },
  {
    key: 'roles',
    label: 'Perfis',
    value: stats.value.roles,
    icon: 'i-lucide-shield',
    to: '/roles',
    permission: Permission.RolesView,
  },
  {
    key: 'permissions',
    label: 'Permissões',
    value: stats.value.permissions,
    icon: 'i-lucide-key-round',
    to: '/roles',
    permission: Permission.RolesView,
  },
  {
    key: 'audits_today',
    label: 'Auditorias hoje',
    value: stats.value.audits_today,
    icon: 'i-lucide-scroll-text',
    to: '/audits',
    permission: Permission.AuditView,
  },
])

function openCard(to: string, permission: string) {
  if (!auth.can(permission)) {
    toast.warning('Sem permissão para abrir este recurso.')
    return
  }
  void navigateTo(to)
}

onMounted(async () => {
  if (!auth.can(Permission.DashboardCards)) {
    isLoading.value = false
    return
  }

  try {
    stats.value = await fetchDashboardStats()
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao carregar o painel.'))
  }
  finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-2xl font-bold tracking-tight">
        Painel
      </h2>
    </div>

    <p
      v-if="!auth.can(Permission.DashboardCards)"
      class="text-sm text-muted-foreground"
    >
      Você não tem permissão para ver os cards do painel.
    </p>

    <div v-else class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card
        v-for="card in cards"
        :key="card.key"
        class="cursor-pointer transition-colors hover:bg-muted/40"
        @click="openCard(card.to, card.permission)"
      >
        <CardHeader class="flex flex-row items-center justify-between pb-2">
          <CardTitle class="text-sm font-medium">
            {{ card.label }}
          </CardTitle>
          <Icon :name="card.icon" class="size-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div class="text-2xl font-bold">
            {{ isLoading ? "…" : card.value }}
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
