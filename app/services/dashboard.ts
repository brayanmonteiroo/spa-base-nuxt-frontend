import type {
  ApiData,
  DashboardSeriesMeta,
  DashboardSeriesPoint,
  DashboardSeriesRange,
  DashboardStats,
} from '~/types/api'

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const api = useApi()
  const response = await api<ApiData<DashboardStats>>(
    '/api/admin/dashboard/stats',
  )
  return response.data
}

export async function fetchDashboardSeries(
  range: DashboardSeriesRange = '30d',
): Promise<{ data: DashboardSeriesPoint[], meta: DashboardSeriesMeta }> {
  const api = useApi()
  return api<{ data: DashboardSeriesPoint[], meta: DashboardSeriesMeta }>(
    '/api/admin/dashboard/series',
    { query: { range } },
  )
}
