const PUBLIC_PREFIXES = [
  '/login',
  '/forgot-password',
  '/reset-password',
  '/401',
  '/403',
  '/404',
  '/500',
  '/503',
]

export default defineNuxtRouteMiddleware(async (to) => {
  if (PUBLIC_PREFIXES.some(path => to.path === path || to.path.startsWith(`${path}/`))) {
    return
  }

  const auth = useAuthStore()

  if (!auth.isBootstrapped) {
    await auth.fetchUser()
  }

  if (!auth.isAuthenticated) {
    return navigateTo({
      path: '/login',
      query: { redirect: to.fullPath },
    })
  }
})
