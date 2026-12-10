import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import TablePagination from '~/components/base/TablePagination.vue'
import PageShell from '~/components/layout/PageShell.vue'
import RoleChecklist from '~/components/roles/RoleChecklist.vue'

describe('componentes de domínio', () => {
  it('PageShell renderiza título, descrição, ações e conteúdo', async () => {
    const wrapper = await mountSuspended(PageShell, {
      props: {
        title: 'Usuários',
        description: 'Gestão de contas',
      },
      slots: {
        actions: () => 'Nova ação',
        default: () => 'Conteúdo da página',
      },
    })

    expect(wrapper.text()).toContain('Usuários')
    expect(wrapper.text()).toContain('Gestão de contas')
    expect(wrapper.text()).toContain('Nova ação')
    expect(wrapper.text()).toContain('Conteúdo da página')
  })

  it('TablePagination emite mudança de página e respeita limites', async () => {
    const wrapper = await mountSuspended(TablePagination, {
      props: {
        page: 2,
        lastPage: 5,
        total: 48,
      },
      global: {
        stubs: {
          Button: {
            template:
              '<button :disabled="disabled" @click="$emit(\'click\')"><slot /></button>',
            props: ['disabled'],
          },
          Icon: true,
        },
      },
    })

    expect(wrapper.text()).toContain('48 registro(s)')
    expect(wrapper.text()).toContain('Página 2 de 5')

    const buttons = wrapper.findAll('button')
    await buttons[2]?.trigger('click')
    expect(wrapper.emitted('update:page')?.[0]).toEqual([3])

    await wrapper.setProps({ page: 1, isLoading: true })
    expect(
      wrapper.findAll('button').every(button => button.attributes('disabled') !== undefined
        || button.element.hasAttribute('disabled')),
    ).toBe(true)
  })

  it('RoleChecklist alterna perfis no modelo', async () => {
    const wrapper = await mountSuspended(RoleChecklist, {
      props: {
        options: [
          { label: 'Administrador', value: 'admin' },
          { label: 'Usuário', value: 'user' },
        ],
        modelValue: ['admin'],
      },
      global: {
        stubs: {
          Checkbox: true,
        },
      },
    })

    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(2)

    await buttons[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual([
      'admin',
      'user',
    ])

    await buttons[0]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual([
      'user',
    ])
  })
})
