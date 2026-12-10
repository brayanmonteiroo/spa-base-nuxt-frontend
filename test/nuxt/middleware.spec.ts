import type { AuthUser } from '~/types/api'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Permission } from '~/utils/permissions'
import spaAuthMiddleware from '../../app/middleware/00-spa-auth.global'
import authMiddleware from '../../app/middleware/auth'
import guestMiddleware from '../../app/middleware/guest'
import permissionMiddleware from '../../app/middleware/permission'

const { apiMock, navigateToMock } = vi.hoisted(() => ({
  apiMock: vi.fn(),
  navigateToMock: vi.fn((to: unknown) => to),
}))

mockNuxtImport('useApi', () => {
  return () => apiMock
})

mockNuxtImport('navigateTo', () => navigateToMock)

const sampleUser: AuthUser = {
  id: 1,
  name: 'Admin',
  email: 'admin@spa-base.test',
  email_verified_at: null,
  created_at: '2026-01-01T00:00:00.000000Z',
  updated_at: '2026-01-01T00:00:00.000000Z',
  roles: ['admin'],
  permissions: [Permission.UsersView, Permission.DashboardView],
}

function route(path: string, meta: Record<string, unknown> = {}) {
  return {
    path,
    fullPath: path,
    meta,
    name: path,
    params: {},
    query: {},
    hash: '',
    matched: [],
    redirectedFrom: undefined,
  } as never
}

describe('middlewares de autenticação e permissão', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    apiMock.mockReset()
    navigateToMock.mockClear()
  })

  it('auth redireciona visitante para login', async () => {
    apiMock.mockRejectedValueOnce(new Error('guest'))

    await authMiddleware(route('/users'), route('/users'))

    expect(navigateToMock).toHaveBeenCalledWith('/login')
  })

  it('auth libera usuário autenticado', async () => {
    const store = useAuthStore()
    store.user = sampleUser
    store.isBootstrapped = true

    await expect(
      authMiddleware(route('/users'), route('/users')),
    ).resolves.toBeUndefined()
    expect(navigateToMock).not.toHaveBeenCalled()
  })

  it('guest redireciona autenticado para a primeira rota liberada', async () => {
    const store = useAuthStore()
    store.user = sampleUser
    store.isBootstrapped = true

    await guestMiddleware(route('/login'), route('/login'))

    expect(navigateToMock).toHaveBeenCalledWith('/')
  })

  it('permission bloqueia sem a permissão exigida', async () => {
    const store = useAuthStore()
    store.user = {
      ...sampleUser,
      permissions: [Permission.UsersView],
    }
    store.isBootstrapped = true

    await permissionMiddleware(
      route('/roles', { permission: Permission.RolesView }),
      route('/'),
    )

    expect(navigateToMock).toHaveBeenCalledWith('/403')
  })

  it('permission libera com a permissão exigida', async () => {
    const store = useAuthStore()
    store.user = sampleUser
    store.isBootstrapped = true

    await expect(
      permissionMiddleware(
        route('/users', { permission: Permission.UsersView }),
        route('/'),
      ),
    ).resolves.toBeUndefined()
    expect(navigateToMock).not.toHaveBeenCalled()
  })

  it('spa-auth global ignora rotas públicas e protege o restante', async () => {
    apiMock.mockRejectedValueOnce(new Error('guest'))

    await expect(
      spaAuthMiddleware(route('/login'), route('/login')),
    ).resolves.toBeUndefined()
    expect(navigateToMock).not.toHaveBeenCalled()

    await spaAuthMiddleware(route('/users'), route('/users'))
    expect(navigateToMock).toHaveBeenCalledWith({
      path: '/login',
      query: { redirect: '/users' },
    })
  })
})
