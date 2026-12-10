<script setup lang="ts">
defineProps<{
  visible: boolean
}>()

defineEmits<{
  clear: []
}>()
</script>

<template>
  <Button
    v-if="visible"
    variant="ghost"
    size="sm"
    class="h-8 px-2 text-muted-foreground hover:text-foreground lg:px-3"
    @click="$emit('clear')"
  >
    Limpar
    <Icon name="i-lucide-x" class="size-4" />
  </Button>
</template>
