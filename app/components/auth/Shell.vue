<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
    <div class="flex w-full max-w-sm flex-col gap-6">
      <NuxtLink
        to="/login"
        class="flex items-center gap-2 self-center font-medium"
      >
        <div class="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Icon name="i-lucide-layout-dashboard" class="size-4" />
        </div>
        SPA Base
      </NuxtLink>

      <div class="flex flex-col gap-6">
        <Card>
          <CardHeader class="text-center">
            <CardTitle class="text-xl">
              {{ title }}
            </CardTitle>
            <CardDescription v-if="description">
              {{ description }}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <slot />
          </CardContent>
        </Card>

        <p
          v-if="$slots.footer"
          class="text-center text-balance text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-primary"
        >
          <slot name="footer" />
        </p>
      </div>
    </div>
  </div>
</template>
