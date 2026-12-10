<script setup lang="ts">
const props = defineProps<{
  page: number
  lastPage: number
  total: number
  isLoading?: boolean
}>()

const emit = defineEmits<{
  'update:page': [page: number]
}>()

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
  <div class="flex items-center justify-between gap-4 px-2">
    <p class="flex-1 text-sm text-muted-foreground">
      {{ total }} registro(s)
    </p>
    <div class="flex items-center gap-4 lg:gap-6">
      <div class="flex w-[110px] items-center justify-center text-sm font-medium">
        Página {{ page }} de {{ Math.max(lastPage, 1) }}
      </div>
      <div class="flex items-center gap-2">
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
