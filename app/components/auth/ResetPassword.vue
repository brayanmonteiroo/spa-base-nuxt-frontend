<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import PasswordInput from '~/components/PasswordInput.vue'
import { getApiErrorMessage } from '~/utils/api-error'

const auth = useAuthStore()
const route = useRoute()

const email = ref(
  typeof route.query.email === 'string' ? route.query.email : '',
)
const token = computed(() =>
  typeof route.query.token === 'string' ? route.query.token : '',
)
const password = ref('')
const passwordConfirmation = ref('')
const isLoading = ref(false)

async function onSubmit(event: Event) {
  event.preventDefault()
  if (!token.value) {
    toast.error('Token de redefinição ausente.')
    return
  }

  isLoading.value = true
  try {
    const message = await auth.resetPassword({
      email: email.value,
      password: password.value,
      password_confirmation: passwordConfirmation.value,
      token: token.value,
    })
    toast.success(message)
    await navigateTo('/login')
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Não foi possível redefinir a senha.'))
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
        :disabled="isLoading"
        autocomplete="username"
        required
      />
    </div>
    <div class="grid gap-2">
      <Label for="password">Nova senha</Label>
      <PasswordInput id="password" v-model="password" />
    </div>
    <div class="grid gap-2">
      <Label for="password_confirmation">Confirmar senha</Label>
      <PasswordInput
        id="password_confirmation"
        v-model="passwordConfirmation"
      />
    </div>
    <Button type="submit" class="w-full" :disabled="isLoading || !token">
      <Loader2 v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" />
      Redefinir senha
    </Button>
    <NuxtLink to="/login" class="text-center text-sm underline">
      Voltar ao login
    </NuxtLink>
  </form>
</template>
