<script setup lang="ts">
definePageMeta({
  layout: 'blank',
  middleware: ['guest'],
})
</script>

<template>
  <AuthShell
    title="Redefinir senha"
    description="Escolha uma nova senha para sua conta."
  >
    <AuthResetPassword />
  </AuthShell>
</template>
