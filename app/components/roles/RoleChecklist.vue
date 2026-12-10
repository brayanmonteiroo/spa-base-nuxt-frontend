<script setup lang="ts">
defineProps<{
  options: { label: string, value: string }[]
}>()

const model = defineModel<string[]>({ default: () => [] })

function isChecked(value: string): boolean {
  return model.value.includes(value)
}

function toggle(value: string): void {
  if (isChecked(value)) {
    model.value = model.value.filter(item => item !== value)
    return
  }
  model.value = [...model.value, value]
}
</script>

<template>
  <div class="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="flex items-center gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors hover:bg-muted/50"
      :class="isChecked(option.value) ? 'border-primary bg-primary/5' : 'border-border'"
      @click="toggle(option.value)"
    >
      <Checkbox
        :checked="isChecked(option.value)"
        tabindex="-1"
        @click.prevent
      />
      <span>{{ option.label }}</span>
    </button>
  </div>
</template>
