export interface NavLink {
  title: string
  link: string
  icon?: string
  new?: boolean
  permission?: string
}

export interface NavSectionTitle {
  heading: string
}

export interface NavGroup {
  title: string
  icon?: string
  new?: boolean
  permission?: string
  children: NavLink[]
}

export interface NavMenu {
  heading: string
  items: NavMenuItems
}

export type NavMenuItems = (NavLink | NavGroup | NavSectionTitle)[]
