import { describe, expect, it } from 'vitest'
import { Permission } from '../../app/utils/permissions'

describe('Permission', () => {
  it('expõe as permissões do painel e dos CRUDs', () => {
    expect(Permission.DashboardView).toBe('dashboard.view')
    expect(Permission.DashboardCards).toBe('dashboard.cards')
    expect(Permission.UsersView).toBe('users.view')
    expect(Permission.UsersCreate).toBe('users.create')
    expect(Permission.UsersUpdate).toBe('users.update')
    expect(Permission.UsersDelete).toBe('users.delete')
    expect(Permission.RolesView).toBe('roles.view')
    expect(Permission.RolesCreate).toBe('roles.create')
    expect(Permission.AuditView).toBe('audit.view')
  })

  it('mantém chaves estáveis usadas pelo menu e middlewares', () => {
    const values = Object.values(Permission)
    expect(values).toContain('dashboard.sidebar')
    expect(values).toContain('users.sidebar')
    expect(values).toContain('roles.sidebar')
    expect(values).toContain('audit.sidebar')
  })
})
