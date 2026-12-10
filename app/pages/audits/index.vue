<script setup lang="ts">
import type { AuditDetail, AuditEntry } from '~/types/api'
import { toast } from 'vue-sonner'
import { fetchAudit, fetchAudits } from '~/services/audits'
import { getApiErrorMessage } from '~/utils/api-error'
import { Permission } from '~/utils/permissions'

definePageMeta({
  middleware: ['permission'],
  permission: Permission.AuditView,
})

const rows = ref<AuditEntry[]>([])
const isLoading = ref(false)
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)
const event = ref<string | undefined>()
const detail = ref<AuditDetail | null>(null)
const detailOpen = ref(false)
const detailLoading = ref(false)

const eventOptions = [
  { label: 'Todos', value: 'all' },
  { label: 'Criado', value: 'created' },
  { label: 'Atualizado', value: 'updated' },
  { label: 'Excluído', value: 'deleted' },
  { label: 'Restaurado', value: 'restored' },
  { label: 'Perfis atualizados', value: 'roles_updated' },
  { label: 'Vínculos atualizados', value: 'sync' },
]

async function loadAudits() {
  isLoading.value = true
  try {
    const response = await fetchAudits({
      page: page.value,
      per_page: 10,
      event: event.value,
    })
    rows.value = response.data
    page.value = response.meta.current_page
    lastPage.value = response.meta.last_page
    total.value = response.meta.total
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao listar auditorias.'))
  }
  finally {
    isLoading.value = false
  }
}

async function openDetail(id: number) {
  detailOpen.value = true
  detailLoading.value = true
  detail.value = null
  try {
    detail.value = await fetchAudit(id)
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao carregar detalhe.'))
    detailOpen.value = false
  }
  finally {
    detailLoading.value = false
  }
}

onMounted(loadAudits)
</script>

<template>
  <div class="flex flex-col gap-4">
    <h2 class="text-2xl font-bold tracking-tight">
      Auditoria
    </h2>

    <div class="flex flex-wrap gap-2">
      <Select
        :model-value="event ?? 'all'"
        @update:model-value="
          value => {
            event = value === 'all' ? undefined : String(value);
            page = 1;
            loadAudits();
          }
        "
      >
        <SelectTrigger class="w-56">
          <SelectValue placeholder="Evento" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="option in eventOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Quando</TableHead>
            <TableHead>Evento</TableHead>
            <TableHead>Registro</TableHead>
            <TableHead>Usuário</TableHead>
            <TableHead class="text-right">
              Ações
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="isLoading">
            <TableCell colspan="6">
              Carregando…
            </TableCell>
          </TableRow>
          <TableRow v-else-if="rows.length === 0">
            <TableCell colspan="6">
              Nenhuma auditoria encontrada.
            </TableCell>
          </TableRow>
          <TableRow v-for="row in rows" :key="row.id">
            <TableCell>{{ row.id }}</TableCell>
            <TableCell>{{ row.created_at }}</TableCell>
            <TableCell>{{ row.event_label || row.event }}</TableCell>
            <TableCell>
              {{ row.auditable_label || row.auditable_type }} #{{
                row.auditable_id
              }}
            </TableCell>
            <TableCell>{{ row.user?.name || "—" }}</TableCell>
            <TableCell class="text-right">
              <Button variant="ghost" size="sm" @click="openDetail(row.id)">
                Detalhe
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Card>

    <div class="flex items-center justify-between text-sm text-muted-foreground">
      <span>{{ total }} registro(s)</span>
      <div class="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          :disabled="page <= 1 || isLoading"
          @click="
            page -= 1;
            loadAudits();
          "
        >
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          :disabled="page >= lastPage || isLoading"
          @click="
            page += 1;
            loadAudits();
          "
        >
          Próxima
        </Button>
      </div>
    </div>

    <Dialog v-model:open="detailOpen">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detalhe da auditoria</DialogTitle>
        </DialogHeader>
        <div v-if="detailLoading" class="text-sm">
          Carregando…
        </div>
        <div v-else-if="detail" class="grid gap-3 text-sm">
          <div>Evento: {{ detail.event_label || detail.event }}</div>
          <div>IP: {{ detail.ip_address || "—" }}</div>
          <div>URL: {{ detail.url || "—" }}</div>
          <div>User-Agent: {{ detail.user_agent || "—" }}</div>
          <div>
            <p class="mb-1 font-medium">
              Antes
            </p>
            <pre class="overflow-auto rounded bg-muted p-2 text-xs">{{
              JSON.stringify(detail.old_values, null, 2)
            }}</pre>
          </div>
          <div>
            <p class="mb-1 font-medium">
              Depois
            </p>
            <pre class="overflow-auto rounded bg-muted p-2 text-xs">{{
              JSON.stringify(detail.new_values, null, 2)
            }}</pre>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
