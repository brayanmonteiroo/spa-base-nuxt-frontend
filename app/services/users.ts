import type {
  ApiData,
  AuthUser,
  LaravelPaginator,
  ListedUser,
  ListParams,
} from '~/types/api'

export interface UserPayload {
  name: string
  email: string
  password?: string
  password_confirmation?: string
  roles: string[]
}

export interface FetchUsersParams extends ListParams {
  role?: string
}

export async function fetchUsers(
  params: FetchUsersParams = {},
): Promise<LaravelPaginator<ListedUser>> {
  const api = useApi()
  return api<LaravelPaginator<ListedUser>>('/api/admin/users', {
    query: {
      page: params.page ?? 1,
      per_page: params.per_page ?? 10,
      sort: params.sort,
      direction: params.direction,
      q: params.q || undefined,
      role: params.role || undefined,
    },
  })
}

export async function fetchUser(id: number): Promise<AuthUser> {
  const api = useApi()
  const response = await api<ApiData<AuthUser>>(`/api/admin/users/${id}`)
  return response.data
}

export async function createUser(payload: UserPayload): Promise<AuthUser> {
  const api = useApi()
  const response = await api<ApiData<AuthUser>>('/api/admin/users', {
    method: 'POST',
    body: payload,
  })
  return response.data
}

export async function updateUser(
  id: number,
  payload: UserPayload,
): Promise<AuthUser> {
  const api = useApi()
  const response = await api<ApiData<AuthUser>>(`/api/admin/users/${id}`, {
    method: 'PUT',
    body: payload,
  })
  return response.data
}

export async function deleteUser(id: number): Promise<void> {
  const api = useApi()
  await api(`/api/admin/users/${id}`, { method: 'DELETE' })
}
