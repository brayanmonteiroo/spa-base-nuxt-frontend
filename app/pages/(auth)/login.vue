<script setup lang="ts">
definePageMeta({
  layout: 'blank',
  middleware: ['guest'],
})
</script>

<template>
  <AuthShell
    title="Bem-vindo de volta"
    description="Entre com sua conta para acessar o painel."
  >
    <AuthSignIn />
    <template #footer>
      Ainda não tem conta?
      <NuxtLink to="/register">
        Saiba como obter acesso
      </NuxtLink>
    </template>
  </AuthShell>
</template>
