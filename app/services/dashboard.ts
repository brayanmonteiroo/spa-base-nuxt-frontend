import type { ApiData, DashboardStats } from '~/types/api'

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const api = useApi()
  const response = await api<ApiData<DashboardStats>>(
    '/api/admin/dashboard/stats',
  )
  return response.data
}
