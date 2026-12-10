<script setup lang="ts">
/**
 * @deprecated Prefer DataTablePagination dentro de DataTable (layout Tasks).
 * Mantido para compatibilidade com testes/páginas legadas.
 */
const props = defineProps<{
  page: number
  lastPage: number
  total: number
  isLoading?: boolean
  pageSize?: number
}>()

const emit = defineEmits<{
  'update:page': [page: number]
  'update:pageSize': [pageSize: number]
}>()

const pageSizeOptions = [10, 20, 30, 40, 50] as const
const canPrevious = computed(() => props.page > 1 && !props.isLoading)
const canNext = computed(
  () => props.page < props.lastPage && !props.isLoading,
)

function goTo(page: number) {
  if (page < 1 || page > props.lastPage || page === props.page) {
    return
  }
  emit('update:page', page)
}
</script>

<template>
  <div class="flex items-center justify-between px-2">
    <div class="flex-1 text-sm text-muted-foreground">
      {{ total }} registro(s)
    </div>

    <div class="flex items-center space-x-6 lg:space-x-8">
      <div v-if="pageSize != null" class="flex items-center space-x-2">
        <p class="text-sm font-medium">
          Linhas por página
        </p>
        <Select
          :model-value="`${pageSize}`"
          :disabled="isLoading"
          @update:model-value="value => emit('update:pageSize', Number(value))"
        >
          <SelectTrigger class="h-8 w-[70px]">
            <SelectValue :placeholder="`${pageSize}`" />
          </SelectTrigger>
          <SelectContent side="top">
            <SelectItem
              v-for="size in pageSizeOptions"
              :key="size"
              :value="`${size}`"
            >
              {{ size }}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div class="flex w-[100px] items-center justify-center text-sm font-medium">
        Página {{ page }} de {{ Math.max(lastPage, 1) }}
      </div>

      <div class="flex items-center space-x-2">
        <Button
          variant="outline"
          class="hidden size-8 p-0 lg:flex"
          :disabled="!canPrevious"
          @click="goTo(1)"
        >
          <span class="sr-only">Primeira página</span>
          <Icon name="i-radix-icons-double-arrow-left" class="size-4" />
        </Button>
        <Button
          variant="outline"
          class="size-8 p-0"
          :disabled="!canPrevious"
          @click="goTo(page - 1)"
        >
          <span class="sr-only">Página anterior</span>
          <Icon name="i-radix-icons-chevron-left" class="size-4" />
        </Button>
        <Button
          variant="outline"
          class="size-8 p-0"
          :disabled="!canNext"
          @click="goTo(page + 1)"
        >
          <span class="sr-only">Próxima página</span>
          <Icon name="i-radix-icons-chevron-right" class="size-4" />
        </Button>
        <Button
          variant="outline"
          class="hidden size-8 p-0 lg:flex"
          :disabled="!canNext"
          @click="goTo(lastPage)"
        >
          <span class="sr-only">Última página</span>
          <Icon name="i-radix-icons-double-arrow-right" class="size-4" />
        </Button>
      </div>
    </div>
  </div>
</template>
