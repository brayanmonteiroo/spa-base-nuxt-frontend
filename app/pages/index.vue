<script setup lang="ts">
import type {
  DashboardSeriesPoint,
  DashboardSeriesRange,
  DashboardStats,
} from '~/types/api'
import { toast } from 'vue-sonner'
import {
  fetchDashboardSeries,
  fetchDashboardStats,
} from '~/services/dashboard'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.DashboardView,
})

const auth = useAuthStore()
const isLoading = ref(true)
const isSeriesLoading = ref(false)
const usersRange = ref<DashboardSeriesRange>('30d')
const auditsRange = ref<DashboardSeriesRange>('30d')
const usersSeries = ref<DashboardSeriesPoint[]>([])
const auditsSeries = ref<DashboardSeriesPoint[]>([])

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

async function loadSeries(
  target: 'users' | 'audits',
  range: DashboardSeriesRange,
) {
  if (!auth.can(Permission.DashboardCards)) {
    return
  }

  isSeriesLoading.value = true
  try {
    const response = await fetchDashboardSeries(range)
    if (target === 'users') {
      usersSeries.value = response.data
    }
    else {
      auditsSeries.value = response.data
    }
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao carregar gráficos.'))
  }
  finally {
    isSeriesLoading.value = false
  }
}

watch(usersRange, (range) => {
  void loadSeries('users', range)
})

watch(auditsRange, (range) => {
  void loadSeries('audits', range)
})

onMounted(async () => {
  if (!auth.can(Permission.DashboardCards)) {
    isLoading.value = false
    return
  }

  try {
    const [statsData, seriesData] = await Promise.all([
      fetchDashboardStats(),
      fetchDashboardSeries(usersRange.value),
    ])
    stats.value = statsData
    usersSeries.value = seriesData.data
    auditsSeries.value = seriesData.data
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
  <LayoutPageShell title="Painel">
    <p
      v-if="!auth.can(Permission.DashboardCards)"
      class="text-sm text-muted-foreground"
    >
      Você não tem permissão para ver os cards do painel.
    </p>

    <template v-else>
      <div class="flex flex-col gap-4">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
                {{ isLoading ? '…' : card.value }}
              </div>
            </CardContent>
          </Card>
        </div>

        <div class="grid gap-4 xl:grid-cols-2">
          <DashboardSeriesChartCard
            v-model:time-range="usersRange"
            title="Usuários cadastrados"
            description="Cadastros por dia"
            category="users"
            category-label="Usuários"
            :data="usersSeries"
            :is-loading="isLoading || isSeriesLoading"
          />
          <DashboardSeriesChartCard
            v-model:time-range="auditsRange"
            title="Auditorias"
            description="Eventos por dia"
            category="audits"
            category-label="Auditorias"
            :data="auditsSeries"
            :is-loading="isLoading || isSeriesLoading"
          />
        </div>
      </div>
    </template>
  </LayoutPageShell>
</template>
