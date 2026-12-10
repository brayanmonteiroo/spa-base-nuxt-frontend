<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="flex w-full min-w-0 flex-col gap-4">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0 space-y-1">
        <h2 class="text-2xl font-bold tracking-tight">
          {{ title }}
        </h2>
        <p
          v-if="description || $slots.description"
          class="text-sm text-muted-foreground"
        >
          <slot name="description">
            {{ description }}
          </slot>
        </p>
      </div>
      <div
        v-if="$slots.actions"
        class="flex flex-wrap items-center gap-2"
      >
        <slot name="actions" />
      </div>
    </div>

    <div class="min-w-0 w-full">
      <slot />
    </div>
  </div>
</template>
