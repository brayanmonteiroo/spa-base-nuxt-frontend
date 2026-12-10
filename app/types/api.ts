export interface AuthUser {
  id: number
  name: string
  email: string
  email_verified_at: string | null
  created_at: string
  updated_at: string
  roles: string[]
  permissions: string[]
}

export interface ListedUser {
  id: number
  name: string
  email: string
  email_verified_at: string | null
  created_at: string
  updated_at: string
  roles: string[]
}

export interface Role {
  id: number
  name: string
  label: string | null
  guard_name: string
  permissions: string[]
  users_count: number
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  users: number
  roles: number
  permissions: number
  audits_today: number
}

export type DashboardSeriesRange = '7d' | '30d' | '90d'

export interface DashboardSeriesPoint {
  date: string
  users: number
  audits: number
}

export interface DashboardSeriesMeta {
  range: DashboardSeriesRange
  from: string
  to: string
}

export interface AuditUserRef {
  id: number
  name: string
  email: string
}

export interface AuditEntry {
  id: number
  event: string
  event_label: string
  auditable_type: string | null
  auditable_label: string | null
  auditable_id: number | string | null
  user: AuditUserRef | null
  ip_address: string | null
  created_at: string
}

export interface AuditDetail extends AuditEntry {
  url: string | null
  user_agent: string | null
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
}

export interface PermissionCatalogPermission {
  name: string
  label: string
}

export interface PermissionCatalogModule {
  key: string
  label: string
  permissions: PermissionCatalogPermission[]
}

export interface PermissionCatalogSection {
  key: string
  label: string
  modules: PermissionCatalogModule[]
}

export interface LaravelPaginatorMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface LaravelPaginator<T> {
  data: T[]
  meta: LaravelPaginatorMeta
}

export interface ApiMessage {
  message: string
}

export interface ApiData<T> {
  data: T
}

export interface ListParams {
  page?: number
  per_page?: number
  sort?: string
  direction?: 'asc' | 'desc'
  q?: string
}
