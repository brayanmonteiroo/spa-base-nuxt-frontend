import type { NavMenu, NavMenuItems } from '~/types/nav'
import { Permission } from '~/utils/permissions'

export const navMenu: NavMenu[] = [
  {
    heading: 'Administração',
    items: [
      {
        title: 'Painel',
        icon: 'i-lucide-layout-dashboard',
        link: '/',
        permission: Permission.DashboardSidebar,
      },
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
