<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import PasswordInput from '~/components/PasswordInput.vue'
import { getApiErrorMessage } from '~/utils/api-error'

const auth = useAuthStore()
const route = useRoute()

const email = ref('admin@spa-base.test')
const password = ref('password')
const remember = ref(false)
const isLoading = ref(false)

async function onSubmit(event: Event) {
  event.preventDefault()
  if (!email.value || !password.value) {
    return
  }

  isLoading.value = true
  try {
    await auth.login(email.value, password.value, remember.value)
    const redirect
      = typeof route.query.redirect === 'string'
        ? route.query.redirect
        : auth.firstAllowedAdminRoute()
    await navigateTo(redirect)
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Falha ao entrar.'))
  }
  finally {
    isLoading.value = false
  }
}
</script>

<template>
  <form class="grid gap-6" @submit="onSubmit">
    <div class="grid gap-2">
      <Label for="email">E-mail</Label>
      <Input
        id="email"
        v-model="email"
        type="email"
        placeholder="admin@spa-base.test"
        :disabled="isLoading"
        autocomplete="username"
        autocapitalize="none"
        autocorrect="off"
        required
      />
    </div>
    <div class="grid gap-2">
      <div class="flex items-center">
        <Label for="password">Senha</Label>
        <NuxtLink
          to="/forgot-password"
          class="ml-auto inline-block text-sm underline"
        >
          Esqueceu a senha?
        </NuxtLink>
      </div>
      <PasswordInput id="password" v-model="password" />
    </div>
    <div class="flex items-center gap-2">
      <Checkbox id="remember" v-model:checked="remember" />
      <Label for="remember">Lembrar-me</Label>
    </div>
    <Button type="submit" class="w-full" :disabled="isLoading">
      <Loader2 v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" />
      Entrar
    </Button>
  </form>
</template>
