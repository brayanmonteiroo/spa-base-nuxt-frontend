export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()

  if (!auth.isBootstrapped) {
    await auth.fetchUser()
  }

  if (!auth.isAuthenticated) {
    return navigateTo('/login')
  }

  const required = to.meta.permission
  if (typeof required === 'string' && !auth.can(required)) {
    return navigateTo('/403')
  }
})
