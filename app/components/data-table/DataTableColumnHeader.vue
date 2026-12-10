<script setup lang="ts">
import type { Column } from '@tanstack/vue-table'
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

defineOptions({
  inheritAttrs: false,
})

const props = defineProps<{
  column: Column<any, any>
  title: string
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <div
    v-if="column.getCanSort()"
    :class="cn('flex items-center space-x-2', props.class)"
  >
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button
          variant="ghost"
          size="sm"
          class="-ml-3 h-8 data-[state=open]:bg-accent"
        >
          <span>{{ title }}</span>
          <Icon
            v-if="column.getIsSorted() === 'desc'"
            name="i-radix-icons-arrow-down"
            class="ml-2 size-4"
          />
          <Icon
            v-else-if="column.getIsSorted() === 'asc'"
            name="i-radix-icons-arrow-up"
            class="ml-2 size-4"
          />
          <Icon
            v-else
            name="i-radix-icons-caret-sort"
            class="ml-2 size-4"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem @click="column.toggleSorting(false)">
          <Icon
            name="i-radix-icons-arrow-up"
            class="mr-2 size-3.5 text-muted-foreground/70"
          />
          Crescente
        </DropdownMenuItem>
        <DropdownMenuItem @click="column.toggleSorting(true)">
          <Icon
            name="i-radix-icons-arrow-down"
            class="mr-2 size-3.5 text-muted-foreground/70"
          />
          Decrescente
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
  <div v-else :class="cn(props.class)">
    {{ title }}
  </div>
</template>
