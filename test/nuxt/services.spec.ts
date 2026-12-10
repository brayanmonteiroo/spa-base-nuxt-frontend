import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchAudit, fetchAudits } from '~/services/audits'
import {
  fetchDashboardSeries,
  fetchDashboardStats,
} from '~/services/dashboard'
import {
  createRole,
  deleteRole,
  fetchPermissionCatalog,
  fetchRole,
  fetchRoles,
  updateRole,
} from '~/services/roles'
import {
  createUser,
  deleteUser,
  fetchUser,
  fetchUsers,
  updateUser,
} from '~/services/users'

const { apiMock } = vi.hoisted(() => ({
  apiMock: vi.fn(),
}))

mockNuxtImport('useApi', () => {
  return () => apiMock
})

describe('services da API admin', () => {
  beforeEach(() => {
    apiMock.mockReset()
  })

  it('usuários: lista, detalha, cria, atualiza e exclui', async () => {
    const listed = {
      data: [{ id: 1, name: 'Admin', email: 'a@b.c', roles: ['admin'] }],
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 1,
        from: 1,
        to: 1,
      },
    }
    const user = {
      id: 1,
      name: 'Admin',
      email: 'a@b.c',
      roles: ['admin'],
      permissions: [],
    }

    apiMock
      .mockResolvedValueOnce(listed)
      .mockResolvedValueOnce({ data: user })
      .mockResolvedValueOnce({ data: user })
      .mockResolvedValueOnce({ data: { ...user, name: 'Novo' } })
      .mockResolvedValueOnce(undefined)

    await expect(
      fetchUsers({ page: 2, q: 'admin', role: 'admin', sort: 'id' }),
    ).resolves.toEqual(listed)
    expect(apiMock).toHaveBeenCalledWith('/api/admin/users', {
      query: {
        page: 2,
        per_page: 10,
        sort: 'id',
        direction: undefined,
        q: 'admin',
        role: 'admin',
      },
    })

    await expect(fetchUser(1)).resolves.toEqual(user)
    await expect(
      createUser({
        name: 'Admin',
        email: 'a@b.c',
        password: 'password',
        password_confirmation: 'password',
        roles: ['admin'],
      }),
    ).resolves.toEqual(user)
    await expect(
      updateUser(1, {
        name: 'Novo',
        email: 'a@b.c',
        roles: ['admin'],
      }),
    ).resolves.toEqual({ ...user, name: 'Novo' })
    await expect(deleteUser(1)).resolves.toBeUndefined()
    expect(apiMock).toHaveBeenCalledWith('/api/admin/users/1', {
      method: 'DELETE',
    })
  })

  it('perfis: CRUD e catálogo de permissões', async () => {
    const role = {
      id: 2,
      name: 'editor',
      label: 'Editor',
      guard_name: 'web',
      permissions: ['users.view'],
      users_count: 0,
      created_at: '',
      updated_at: '',
    }
    const catalog = [{ key: 'admin', label: 'Admin', modules: [] }]

    apiMock
      .mockResolvedValueOnce({
        data: [role],
        meta: {
          current_page: 1,
          last_page: 1,
          per_page: 10,
          total: 1,
          from: 1,
          to: 1,
        },
      })
      .mockResolvedValueOnce({ data: role })
      .mockResolvedValueOnce({ data: role })
      .mockResolvedValueOnce({ data: role })
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce({ data: catalog })

    await expect(fetchRoles({ q: 'edit' })).resolves.toMatchObject({
      data: [role],
    })
    await expect(fetchRole(2)).resolves.toEqual(role)
    await expect(
      createRole({ name: 'editor', permissions: ['users.view'] }),
    ).resolves.toEqual(role)
    await expect(
      updateRole(2, { name: 'editor', permissions: ['users.view'] }),
    ).resolves.toEqual(role)
    await expect(deleteRole(2)).resolves.toBeUndefined()
    await expect(fetchPermissionCatalog()).resolves.toEqual(catalog)
    expect(apiMock).toHaveBeenCalledWith('/api/admin/permissions/catalog')
  })

  it('auditorias: lista com filtros e detalha', async () => {
    const entry = {
      id: 9,
      event: 'created',
      event_label: 'Criado',
      auditable_type: 'User',
      auditable_label: 'Usuário',
      auditable_id: 1,
      user: null,
      ip_address: null,
      created_at: '2026-01-01T00:00:00.000000Z',
    }

    apiMock
      .mockResolvedValueOnce({
        data: [entry],
        meta: {
          current_page: 1,
          last_page: 1,
          per_page: 10,
          total: 1,
          from: 1,
          to: 1,
        },
      })
      .mockResolvedValueOnce({
        data: { ...entry, url: '/api/admin/users', user_agent: null, old_values: null, new_values: {} },
      })

    await expect(
      fetchAudits({ event: 'created', user_id: 1, from: '2026-01-01' }),
    ).resolves.toMatchObject({ data: [entry] })
    expect(apiMock).toHaveBeenCalledWith('/api/admin/audits', {
      query: {
        page: 1,
        per_page: 10,
        sort: 'id',
        direction: 'desc',
        event: 'created',
        user_id: 1,
        from: '2026-01-01',
        to: undefined,
      },
    })

    await expect(fetchAudit(9)).resolves.toMatchObject({ id: 9, url: '/api/admin/users' })
  })

  it('dashboard: stats e séries por range', async () => {
    const stats = { users: 10, roles: 2, permissions: 17, audits_today: 1 }
    const series = {
      data: [{ date: '2026-01-01', users: 1, audits: 2 }],
      meta: { range: '7d', from: '2025-12-25', to: '2026-01-01' },
    }

    apiMock.mockResolvedValueOnce({ data: stats }).mockResolvedValueOnce(series)

    await expect(fetchDashboardStats()).resolves.toEqual(stats)
    await expect(fetchDashboardSeries('7d')).resolves.toEqual(series)
    expect(apiMock).toHaveBeenCalledWith('/api/admin/dashboard/series', {
      query: { range: '7d' },
    })
  })
})
