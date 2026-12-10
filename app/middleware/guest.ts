export default defineNuxtRouteMiddleware(async () => {
  const auth = useAuthStore()

  if (!auth.isBootstrapped) {
    await auth.fetchUser()
  }

  if (auth.isAuthenticated) {
    return navigateTo(auth.firstAllowedAdminRoute())
  }
})
