<script setup lang="ts">
const props = defineProps<{
  options: { label: string, value: string }[]
  modelValue: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

function isChecked(value: string): boolean {
  return props.modelValue.includes(value)
}

function toggle(value: string): void {
  const next = isChecked(value)
    ? props.modelValue.filter(item => item !== value)
    : [...props.modelValue, value]

  emit('update:modelValue', next)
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
        :model-value="isChecked(option.value)"
        tabindex="-1"
        @click.prevent
      />
      <span>{{ option.label }}</span>
    </button>
  </div>
</template>
