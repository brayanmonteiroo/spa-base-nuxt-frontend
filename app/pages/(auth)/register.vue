<script setup lang="ts">
definePageMeta({
  layout: 'blank',
  middleware: ['guest'],
})
</script>

<template>
  <AuthShell
    title="Criar conta"
    description="O cadastro público está desabilitado neste painel."
  >
    <div class="grid gap-6 text-center">
      <p class="text-sm text-muted-foreground">
        Novas contas são criadas por um administrador em
        <strong>Usuários</strong>. Se você precisa de acesso, peça ao
        responsável pelo sistema.
      </p>
      <Button as-child class="w-full">
        <NuxtLink to="/login">
          Ir para o login
        </NuxtLink>
      </Button>
    </div>
    <template #footer>
      Já tem conta?
      <NuxtLink to="/login">
        Entrar
      </NuxtLink>
    </template>
  </AuthShell>
</template>
