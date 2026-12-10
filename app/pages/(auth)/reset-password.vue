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
          Redefinir senha
        </h1>
        <p class="text-balance text-sm text-muted-foreground">
          Escolha uma nova senha para sua conta.
        </p>
      </div>
      <AuthResetPassword />
    </div>
  </LayoutAuth>
</template>
