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
          Recuperar senha
        </h1>
        <p class="text-balance text-sm text-muted-foreground">
          Informe o e-mail da conta para receber o link de redefinição.
        </p>
      </div>
      <AuthForgotPassword />
    </div>
  </LayoutAuth>
</template>
