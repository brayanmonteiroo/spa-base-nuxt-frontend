<script setup lang="ts">
const color = useColorMode()

const isDark = computed(() => color.value === 'dark')

function toggleTheme() {
  color.preference = isDark.value ? 'light' : 'dark'
}
</script>

<template>
  <Button
    variant="ghost"
    size="icon"
    class="size-8"
    :title="isDark ? 'Tema claro' : 'Tema escuro'"
    :aria-label="isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro'"
    @click="toggleTheme"
  >
    <Icon
      v-if="isDark"
      name="i-lucide-sun"
      class="size-4"
    />
    <Icon
      v-else
      name="i-lucide-moon"
      class="size-4"
    />
  </Button>
</template>
