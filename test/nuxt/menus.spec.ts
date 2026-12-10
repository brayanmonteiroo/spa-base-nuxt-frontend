import { describe, expect, it } from 'vitest'
import { navMenu, navMenuBottom } from '~/constants/menus'
import { Permission } from '~/utils/permissions'

describe('navMenu', () => {
  it('organiza Painel em Visão geral e o restante em Administração', () => {
    expect(navMenu.map(section => section.heading)).toEqual([
      'Visão geral',
      'Administração',
    ])

    expect(
      navMenu[0]?.items
        .filter(item => 'title' in item)
        .map(item => item.title),
    ).toEqual(['Painel'])
    expect(
      navMenu[1]?.items
        .filter(item => 'title' in item)
        .map(item => item.title),
    ).toEqual(['Usuários', 'Perfis', 'Auditoria'])
  })

  it('associa cada item à permissão de sidebar correta', () => {
    const items = navMenu
      .flatMap(section => section.items)
      .filter(item => 'title' in item && 'permission' in item)

    expect(items.find(item => item.title === 'Painel')?.permission).toBe(
      Permission.DashboardSidebar,
    )
    expect(items.find(item => item.title === 'Usuários')?.permission).toBe(
      Permission.UsersSidebar,
    )
    expect(items.find(item => item.title === 'Perfis')?.permission).toBe(
      Permission.RolesSidebar,
    )
    expect(items.find(item => item.title === 'Auditoria')?.permission).toBe(
      Permission.AuditSidebar,
    )
  })

  it('não define itens no rodapé da sidebar', () => {
    expect(navMenuBottom).toEqual([])
  })
})
