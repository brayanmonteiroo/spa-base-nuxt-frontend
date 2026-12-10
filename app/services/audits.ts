import type {
  ApiData,
  AuditDetail,
  AuditEntry,
  LaravelPaginator,
  ListParams,
} from '~/types/api'

export interface FetchAuditsParams extends ListParams {
  event?: string
  user_id?: number
  from?: string
  to?: string
}

export async function fetchAudits(
  params: FetchAuditsParams = {},
): Promise<LaravelPaginator<AuditEntry>> {
  const api = useApi()
  return api<LaravelPaginator<AuditEntry>>('/api/admin/audits', {
    query: {
      page: params.page ?? 1,
      per_page: params.per_page ?? 10,
      sort: params.sort ?? 'id',
      direction: params.direction ?? 'desc',
      event: params.event || undefined,
      user_id: params.user_id,
      from: params.from || undefined,
      to: params.to || undefined,
    },
  })
}

export async function fetchAudit(id: number): Promise<AuditDetail> {
  const api = useApi()
  const response = await api<ApiData<AuditDetail>>(`/api/admin/audits/${id}`)
  return response.data
}
