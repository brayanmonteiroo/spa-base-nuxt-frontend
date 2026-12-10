<script lang="ts" setup>
import type { ToasterProps } from 'vue-sonner'
import { Toaster as Sonner } from 'vue-sonner'

const props = withDefaults(defineProps<ToasterProps>(), {
  richColors: true,
  closeButton: false,
})
</script>

<template>
  <Sonner
    class="toaster group"
    v-bind="props"
    :style="{
      '--normal-bg': 'var(--popover)',
      '--normal-text': 'var(--popover-foreground)',
      '--normal-border': 'var(--border)',
      '--success-bg': 'color-mix(in oklab, var(--success) 14%, var(--popover))',
      '--success-border': 'color-mix(in oklab, var(--success) 35%, var(--border))',
      '--success-text': 'var(--success)',
      '--info-bg': 'color-mix(in oklab, var(--info) 14%, var(--popover))',
      '--info-border': 'color-mix(in oklab, var(--info) 35%, var(--border))',
      '--info-text': 'var(--info)',
      '--warning-bg': 'color-mix(in oklab, var(--warning) 16%, var(--popover))',
      '--warning-border': 'color-mix(in oklab, var(--warning) 40%, var(--border))',
      '--warning-text': 'var(--warning)',
      '--error-bg': 'color-mix(in oklab, var(--destructive) 14%, var(--popover))',
      '--error-border': 'color-mix(in oklab, var(--destructive) 35%, var(--border))',
      '--error-text': 'var(--destructive)',
    }"
  />
</template>
