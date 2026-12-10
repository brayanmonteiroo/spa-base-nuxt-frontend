import type { AuthUser } from '~/types/api'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Permission } from '~/utils/permissions'

const { apiMock } = vi.hoisted(() => ({
  apiMock: vi.fn(),
}))

mockNuxtImport('useApi', () => {
  return () => apiMock
})

const sampleUser: AuthUser = {
  id: 1,
  name: 'Admin',
  email: 'admin@spa-base.test',
  email_verified_at: null,
  created_at: '2026-01-01T00:00:00.000000Z',
  updated_at: '2026-01-01T00:00:00.000000Z',
  roles: ['admin'],
  permissions: [
    Permission.DashboardView,
    Permission.UsersView,
    Permission.RolesView,
  ],
}

describe('useAuthStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    apiMock.mockReset()
  })

  it('começa desautenticado e sem bootstrap', () => {
    const store = useAuthStore()

    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
    expect(store.isBootstrapped).toBe(false)
    expect(store.can(Permission.UsersView)).toBe(false)
  })

  it('fetchUser autentica e can consulta permissions', async () => {
    const store = useAuthStore()
    apiMock.mockResolvedValueOnce({ data: sampleUser })

    await store.fetchUser()

    expect(apiMock).toHaveBeenCalledWith('/api/user')
    expect(store.isAuthenticated).toBe(true)
    expect(store.can(Permission.UsersView)).toBe(true)
    expect(store.can(Permission.RolesDelete)).toBe(false)
  })

  it('login obtém CSRF, autentica e marca bootstrap', async () => {
    const store = useAuthStore()
    apiMock
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ user: sampleUser })

    const user = await store.login('admin@spa-base.test', 'password', true)

    expect(apiMock).toHaveBeenNthCalledWith(1, '/sanctum/csrf-cookie', {
      method: 'GET',
    })
    expect(apiMock).toHaveBeenNthCalledWith(2, '/api/login', {
      method: 'POST',
      body: {
        email: 'admin@spa-base.test',
        password: 'password',
        remember: true,
      },
    })
    expect(user).toEqual(sampleUser)
    expect(store.user).toEqual(sampleUser)
    expect(store.isBootstrapped).toBe(true)
  })

  it('fetchUser limpa usuário em falha e marca bootstrap', async () => {
    const store = useAuthStore()
    apiMock.mockRejectedValueOnce(new Error('unauthorized'))

    await expect(store.fetchUser()).resolves.toBeNull()
    expect(store.user).toBeNull()
    expect(store.isBootstrapped).toBe(true)
  })

  it('logout limpa o usuário mesmo se a API falhar', async () => {
    const store = useAuthStore()
    store.user = sampleUser
    apiMock.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('network'))

    await expect(store.logout()).rejects.toThrow('network')
    expect(store.user).toBeNull()
  })

  it('forgotPassword e resetPassword disparam endpoints corretos', async () => {
    const store = useAuthStore()
    apiMock
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ message: 'Link enviado' })
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ message: 'Senha redefinida' })

    await expect(store.forgotPassword('admin@spa-base.test')).resolves.toBe(
      'Link enviado',
    )
    await expect(
      store.resetPassword({
        email: 'admin@spa-base.test',
        password: 'password',
        password_confirmation: 'password',
        token: 'token',
      }),
    ).resolves.toBe('Senha redefinida')

    expect(apiMock).toHaveBeenCalledWith('/api/forgot-password', {
      method: 'POST',
      body: { email: 'admin@spa-base.test' },
    })
    expect(apiMock).toHaveBeenCalledWith('/api/reset-password', {
      method: 'POST',
      body: {
        email: 'admin@spa-base.test',
        password: 'password',
        password_confirmation: 'password',
        token: 'token',
      },
    })
  })

  it('firstAllowedAdminRoute prioriza painel e cai em login', () => {
    const store = useAuthStore()
    store.user = sampleUser
    expect(store.firstAllowedAdminRoute()).toBe('/')

    store.user = {
      ...sampleUser,
      permissions: [Permission.AuditView],
    }
    expect(store.firstAllowedAdminRoute()).toBe('/audits')

    store.clearUser()
    expect(store.firstAllowedAdminRoute()).toBe('/login')
  })
})
