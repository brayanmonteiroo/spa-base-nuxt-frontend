import type { NavMenu, NavMenuItems } from '~/types/nav'
import { Permission } from '~/utils/permissions'

export const navMenu: NavMenu[] = [
  {
    heading: 'Visão geral',
    items: [
      {
        title: 'Painel',
        icon: 'i-lucide-layout-dashboard',
        link: '/',
        permission: Permission.DashboardSidebar,
      },
    ],
  },
  {
    heading: 'Administração',
    items: [
      {
        title: 'Usuários',
        icon: 'i-lucide-users',
        link: '/users',
        permission: Permission.UsersSidebar,
      },
      {
        title: 'Perfis',
        icon: 'i-lucide-shield',
        link: '/roles',
        permission: Permission.RolesSidebar,
      },
      {
        title: 'Auditoria',
        icon: 'i-lucide-scroll-text',
        link: '/audits',
        permission: Permission.AuditSidebar,
      },
    ],
  },
]

export const navMenuBottom: NavMenuItems = []
