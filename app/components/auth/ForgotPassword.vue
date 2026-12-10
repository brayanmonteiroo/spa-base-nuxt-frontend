<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { getApiErrorMessage } from '~/utils/api-error'

const auth = useAuthStore()
const email = ref('')
const isLoading = ref(false)
const sentMessage = ref<string | null>(null)

async function onSubmit(event: Event) {
  event.preventDefault()
  if (!email.value) {
    return
  }

  isLoading.value = true
  sentMessage.value = null
  try {
    sentMessage.value = await auth.forgotPassword(email.value)
    toast.success(sentMessage.value)
  }
  catch (error) {
    toast.error(getApiErrorMessage(error, 'Não foi possível enviar o e-mail.'))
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
        placeholder="voce@empresa.com"
        :disabled="isLoading"
        autocomplete="username"
        required
      />
    </div>
    <p v-if="sentMessage" class="text-sm text-muted-foreground">
      {{ sentMessage }}
    </p>
    <Button type="submit" class="w-full" :disabled="isLoading">
      <Loader2 v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" />
      Enviar link de recuperação
    </Button>
    <NuxtLink to="/login" class="text-center text-sm underline">
      Voltar ao login
    </NuxtLink>
  </form>
</template>
