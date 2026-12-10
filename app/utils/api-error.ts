export function getApiErrorMessage(
  error: unknown,
  fallback = 'Ocorreu um erro inesperado.',
): string {
  if (!error || typeof error !== 'object') {
    return fallback
  }

  const err = error as {
    data?: { message?: string, errors?: Record<string, string[]> }
    message?: string
  }

  const fieldErrors = err.data?.errors
  if (fieldErrors) {
    const first = Object.values(fieldErrors)[0]
    if (first?.[0]) {
      return first[0]
    }
  }

  if (typeof err.data?.message === 'string' && err.data.message.length > 0) {
    return err.data.message
  }

  if (typeof err.message === 'string' && err.message.length > 0) {
    return err.message
  }

  return fallback
}
