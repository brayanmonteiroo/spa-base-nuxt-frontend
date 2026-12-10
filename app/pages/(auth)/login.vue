<script setup lang="ts">
definePageMeta({
  layout: 'blank',
  middleware: ['guest'],
})
</script>

<template>
  <LayoutAuth>
    <div class="mx-auto grid max-w-sm gap-6">
      <div class="grid gap-2 text-center">
        <h1 class="text-2xl font-semibold tracking-tight">
          SPA Base Admin
        </h1>
        <p class="text-balance text-sm text-muted-foreground">
          Entre com sua conta para acessar o painel.
        </p>
      </div>
      <AuthSignIn />
    </div>
  </LayoutAuth>
</template>
