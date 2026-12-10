import type {
  ApiData,
  LaravelPaginator,
  ListParams,
  PermissionCatalogSection,
  Role,
} from '~/types/api'

export interface RolePayload {
  name: string
  permissions: string[]
}

export async function fetchRoles(
  params: ListParams = {},
): Promise<LaravelPaginator<Role>> {
  const api = useApi()
  return api<LaravelPaginator<Role>>('/api/admin/roles', {
    query: {
      page: params.page ?? 1,
      per_page: params.per_page ?? 10,
      sort: params.sort,
      direction: params.direction,
      q: params.q || undefined,
    },
  })
}

export async function fetchRole(id: number): Promise<Role> {
  const api = useApi()
  const response = await api<ApiData<Role>>(`/api/admin/roles/${id}`)
  return response.data
}

export async function createRole(payload: RolePayload): Promise<Role> {
  const api = useApi()
  const response = await api<ApiData<Role>>('/api/admin/roles', {
    method: 'POST',
    body: payload,
  })
  return response.data
}

export async function updateRole(
  id: number,
  payload: RolePayload,
): Promise<Role> {
  const api = useApi()
  const response = await api<ApiData<Role>>(`/api/admin/roles/${id}`, {
    method: 'PUT',
    body: payload,
  })
  return response.data
}

export async function deleteRole(id: number): Promise<void> {
  const api = useApi()
  await api(`/api/admin/roles/${id}`, { method: 'DELETE' })
}

export async function fetchPermissionCatalog(): Promise<
  PermissionCatalogSection[]
> {
  const api = useApi()
  const response = await api<ApiData<PermissionCatalogSection[]>>(
    '/api/admin/permissions/catalog',
  )
  return response.data
}
