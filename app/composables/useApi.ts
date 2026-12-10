function readXsrfToken(): string | null {
  if (!import.meta.client) {
    return null
  }

  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/)
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

export function useApi() {
  const config = useRuntimeConfig()

  return $fetch.create({
    baseURL: config.public.apiUrl as string,
    credentials: 'include',
    headers: {
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
    onRequest({ options }) {
      const token = readXsrfToken()
      if (!token) {
        return
      }

      const headers = new Headers(options.headers as HeadersInit)
      headers.set('X-XSRF-TOKEN', token)
      options.headers = headers
    },
  })
}
