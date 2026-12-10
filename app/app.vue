<script setup lang="ts">
import { ConfigProvider } from 'reka-ui'
import { Toaster } from '@/components/ui/sonner'
import 'vue-sonner/style.css'

const colorMode = useColorMode()
const color = computed(() =>
  colorMode.value === 'dark' ? '#09090b' : '#ffffff',
)
const { theme } = useAppSettings()

useHead({
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { key: 'theme-color', name: 'theme-color', content: color },
  ],
  link: [{ rel: 'icon', href: '/favicon.ico' }],
  htmlAttrs: {
    lang: 'pt-BR',
  },
  bodyAttrs: {
    class: computed(
      () =>
        `color-${theme.value?.color || 'default'} theme-${theme.value?.type || 'default'}`,
    ),
  },
})

useSeoMeta({
  title: 'SPA Base Admin',
  description:
    'Painel administrativo Nuxt + shadcn-vue integrado à API Laravel Sanctum.',
})

const textDirection = useTextDirection({ initialValue: 'ltr' })
const dir = computed(() =>
  textDirection.value === 'rtl' ? 'rtl' : 'ltr',
)
</script>

<template>
  <Body class="overscroll-none antialiased bg-background text-foreground">
    <ConfigProvider :dir="dir">
      <div id="app" vaul-drawer-wrapper class="relative">
        <NuxtLayout>
          <NuxtPage />
        </NuxtLayout>
      </div>

      <Toaster
        position="bottom-center"
        rich-colors
        :theme="(colorMode.preference as any) || 'system'"
      />
    </ConfigProvider>
  </Body>
</template>
