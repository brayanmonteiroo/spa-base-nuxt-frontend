<script setup lang="ts">
definePageMeta({
  layout: 'blank',
  middleware: ['guest'],
})
</script>

<template>
  <AuthShell
    title="Recuperar senha"
    description="Informe o e-mail da conta para receber o link de redefinição."
  >
    <AuthForgotPassword />
  </AuthShell>
</template>
