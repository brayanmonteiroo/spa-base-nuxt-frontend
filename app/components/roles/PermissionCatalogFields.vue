<script setup lang="ts">
import type { PermissionCatalogSection } from '~/types/api'

const props = defineProps<{
  sections: PermissionCatalogSection[]
  modelValue: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

function isChecked(name: string): boolean {
  return props.modelValue.includes(name)
}

function toggle(name: string, checked: boolean) {
  if (checked) {
    if (!props.modelValue.includes(name)) {
      emit('update:modelValue', [...props.modelValue, name])
    }
    return
  }
  emit(
    'update:modelValue',
    props.modelValue.filter(item => item !== name),
  )
}
</script>

<template>
  <div class="grid gap-6">
    <div v-for="section in sections" :key="section.key" class="grid gap-3">
      <h3 class="text-sm font-semibold">
        {{ section.label }}
      </h3>
      <div
        v-for="module in section.modules"
        :key="module.key"
        class="rounded-md border p-3"
      >
        <p class="mb-2 text-sm font-medium">
          {{ module.label }}
        </p>
        <div class="grid gap-2 sm:grid-cols-2">
          <label
            v-for="permission in module.permissions"
            :key="permission.name"
            class="flex items-center gap-2 text-sm"
          >
            <Checkbox
              :model-value="isChecked(permission.name)"
              @update:model-value="(checked: boolean | 'indeterminate') => toggle(permission.name, checked === true)"
            />
            {{ permission.label }}
          </label>
        </div>
      </div>
    </div>
  </div>
</template>
