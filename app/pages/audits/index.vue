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
  <LayoutPageShell title="Auditoria">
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

    <Card class="overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead class="w-16 pl-4">
              ID
            </TableHead>
            <TableHead>Quando</TableHead>
            <TableHead>Evento</TableHead>
            <TableHead>Registro</TableHead>
            <TableHead>Usuário</TableHead>
            <TableHead class="pr-4 text-right">
              Ações
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="isLoading">
            <TableCell colspan="6" class="pl-4">
              Carregando…
            </TableCell>
          </TableRow>
          <TableRow v-else-if="rows.length === 0">
            <TableCell colspan="6" class="pl-4">
              Nenhuma auditoria encontrada.
            </TableCell>
          </TableRow>
          <TableRow v-for="row in rows" :key="row.id">
            <TableCell class="pl-4">
              {{ row.id }}
            </TableCell>
            <TableCell>{{ row.created_at }}</TableCell>
            <TableCell>{{ row.event_label || row.event }}</TableCell>
            <TableCell>
              {{ row.auditable_label || row.auditable_type }} #{{
                row.auditable_id
              }}
            </TableCell>
            <TableCell>{{ row.user?.name || '—' }}</TableCell>
            <TableCell class="pr-4 text-right">
              <Button
                variant="ghost"
                size="icon"
                class="size-8"
                title="Detalhe"
                @click="openDetail(row.id)"
              >
                <Icon name="i-lucide-eye" class="size-4" />
                <span class="sr-only">Detalhe</span>
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Card>

    <BaseTablePagination
      :page="page"
      :last-page="lastPage"
      :total="total"
      :is-loading="isLoading"
      @update:page="
        value => {
          page = value
          loadAudits()
        }
      "
    />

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
  </LayoutPageShell>
</template>
