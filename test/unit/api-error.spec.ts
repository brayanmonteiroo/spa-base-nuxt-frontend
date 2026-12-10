import { describe, expect, it } from 'vitest'
import { getApiErrorMessage } from '../../app/utils/api-error'

describe('getApiErrorMessage', () => {
  it('retorna fallback para valor inválido', () => {
    expect(getApiErrorMessage(null)).toBe('Ocorreu um erro inesperado.')
    expect(getApiErrorMessage('x', 'Custom')).toBe('Custom')
  })

  it('prioriza o primeiro erro de validação', () => {
    const error = {
      data: {
        message: 'The given data was invalid.',
        errors: {
          email: ['Informe um e-mail válido'],
          password: ['Senha obrigatória'],
        },
      },
    }

    expect(getApiErrorMessage(error)).toBe('Informe um e-mail válido')
  })

  it('usa message da API quando não há errors', () => {
    expect(
      getApiErrorMessage({ data: { message: 'Credenciais inválidas' } }),
    ).toBe('Credenciais inválidas')
  })

  it('usa message do Error quando a API não traz corpo', () => {
    expect(getApiErrorMessage(new Error('Network Error'), 'Falha')).toBe(
      'Network Error',
    )
  })

  it('cai no fallback quando não há mensagem útil', () => {
    expect(getApiErrorMessage({ data: {} }, 'Falha na API')).toBe(
      'Falha na API',
    )
  })
})
