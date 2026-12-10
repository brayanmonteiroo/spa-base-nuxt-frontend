import type { ApiData, ApiMessage, AuthUser } from '~/types/api'
import { defineStore } from 'pinia'
import { Permission } from '~/utils/permissions'

interface LoginResponse {
  user: AuthUser
}

export const useAuthStore = defineStore('auth', () => {
  const api = useApi()
  const user = ref<AuthUser | null>(null)
  const isBootstrapped = ref(false)

  const isAuthenticated = computed(() => user.value !== null)

  function can(permission: string): boolean {
    return user.value?.permissions.includes(permission) ?? false
  }

  async function ensureCsrf(): Promise<void> {
    await api('/sanctum/csrf-cookie', { method: 'GET' })
  }

  async function fetchUser(): Promise<AuthUser | null> {
    try {
      const response = await api<ApiData<AuthUser>>('/api/user')
      user.value = response.data
      return user.value
    }
    catch {
      user.value = null
      return null
    }
    finally {
      isBootstrapped.value = true
    }
  }

  async function login(
    email: string,
    password: string,
    remember = false,
  ): Promise<AuthUser> {
    await ensureCsrf()
    const data = await api<LoginResponse>('/api/login', {
      method: 'POST',
      body: { email, password, remember },
    })
    user.value = data.user
    isBootstrapped.value = true
    return data.user
  }

  async function logout(): Promise<void> {
    try {
      await ensureCsrf()
      await api('/api/logout', { method: 'POST' })
    }
    finally {
      user.value = null
    }
  }

  async function forgotPassword(email: string): Promise<string> {
    await ensureCsrf()
    const data = await api<ApiMessage>('/api/forgot-password', {
      method: 'POST',
      body: { email },
    })
    return data.message
  }

  async function resetPassword(payload: {
    email: string
    password: string
    password_confirmation: string
    token: string
  }): Promise<string> {
    await ensureCsrf()
    const data = await api<ApiMessage>('/api/reset-password', {
      method: 'POST',
      body: payload,
    })
    return data.message
  }

  function clearUser(): void {
    user.value = null
  }

  function firstAllowedAdminRoute(): string {
    if (can(Permission.DashboardView)) {
      return '/'
    }
    if (can(Permission.UsersView)) {
      return '/users'
    }
    if (can(Permission.RolesView)) {
      return '/roles'
    }
    if (can(Permission.AuditView)) {
      return '/audits'
    }
    return '/login'
  }

  return {
    user,
    isBootstrapped,
    isAuthenticated,
    can,
    ensureCsrf,
    fetchUser,
    login,
    logout,
    forgotPassword,
    resetPassword,
    clearUser,
    firstAllowedAdminRoute,
  }
})
