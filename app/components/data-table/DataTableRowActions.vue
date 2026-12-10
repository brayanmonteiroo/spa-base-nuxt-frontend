<script setup lang="ts">
export interface DataTableActionItem {
  label: string
  icon: string
  to?: string
  destructive?: boolean
  onSelect?: () => void
}

defineProps<{
  items: DataTableActionItem[]
}>()
</script>

<template>
  <div
    v-if="items.length > 0"
    class="inline-flex items-center justify-end gap-1"
  >
    <template v-for="(item, index) in items" :key="`${item.label}-${index}`">
      <Button
        v-if="item.to"
        variant="ghost"
        size="icon"
        class="size-8"
        as-child
      >
        <NuxtLink :to="item.to" :title="item.label">
          <Icon :name="item.icon" class="size-4" />
          <span class="sr-only">{{ item.label }}</span>
        </NuxtLink>
      </Button>
      <Button
        v-else
        variant="ghost"
        size="icon"
        class="size-8"
        :class="item.destructive ? 'text-destructive hover:text-destructive' : undefined"
        :title="item.label"
        @click="item.onSelect?.()"
      >
        <Icon :name="item.icon" class="size-4" />
        <span class="sr-only">{{ item.label }}</span>
      </Button>
    </template>
  </div>
</template>
