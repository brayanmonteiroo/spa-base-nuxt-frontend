import type { Table } from '@tanstack/vue-table'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, reactive } from 'vue'
import TablePagination from '~/components/base/TablePagination.vue'
import DataTablePagination from '~/components/data-table/DataTablePagination.vue'
import PageShell from '~/components/layout/PageShell.vue'
import PermissionCatalogFields from '~/components/roles/PermissionCatalogFields.vue'
import RoleChecklist from '~/components/roles/RoleChecklist.vue'

/**
 * Espelha o contrato do reka-ui CheckboxRoot: só `modelValue` / `update:modelValue`.
 * Se o app ainda passar `checked`, o stub fica unchecked e o teste falha.
 */
const CheckboxStub = {
  name: 'Checkbox',
  props: {
    modelValue: { type: [Boolean, String], default: undefined },
  },
  emits: ['update:modelValue'],
  template: `
    <button
      type="button"
      role="checkbox"
      :aria-checked="modelValue === true ? 'true' : 'false'"
      :data-state="modelValue === true ? 'checked' : 'unchecked'"
      @click.stop="$emit('update:modelValue', modelValue !== true)"
    />
  `,
}

const catalogSections = [
  {
    key: 'admin',
    label: 'Administração',
    modules: [
      {
        key: 'users',
        label: 'Usuários',
        permissions: [
          { name: 'users.view', label: 'Visualizar' },
          { name: 'users.create', label: 'Cadastrar' },
        ],
      },
    ],
  },
]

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

  it('DataTablePagination expõe per_page até 100 alinhado à API e aplica o tamanho', async () => {
    const setPageSize = vi.fn()
    const table = {
      getFilteredSelectedRowModel: () => ({ rows: [] }),
      getFilteredRowModel: () => ({ rows: Array.from({ length: 10 }) }),
      getState: () => ({
        pagination: { pageIndex: 0, pageSize: 10 },
      }),
      getPageCount: () => 3,
      getCanPreviousPage: () => false,
      getCanNextPage: () => true,
      setPageSize,
      setPageIndex: vi.fn(),
      previousPage: vi.fn(),
      nextPage: vi.fn(),
    } as unknown as Table<unknown>

    const wrapper = await mountSuspended(DataTablePagination, {
      props: {
        table,
        total: 250,
      },
      global: {
        stubs: {
          Button: true,
          Icon: true,
          Select: {
            props: ['modelValue', 'disabled'],
            emits: ['update:modelValue'],
            template: `
              <div data-testid="page-size-select">
                <slot />
                <button
                  type="button"
                  data-testid="pick-100"
                  @click="$emit('update:modelValue', '100')"
                >
                  pick
                </button>
              </div>
            `,
          },
          SelectTrigger: { template: '<div><slot /></div>' },
          SelectValue: { template: '<span />' },
          SelectContent: { template: '<div data-testid="page-size-options"><slot /></div>' },
          SelectItem: {
            props: ['value'],
            template: '<div data-testid="page-size-option" :data-value="value">{{ value }}</div>',
          },
        },
      },
    })

    expect(wrapper.text()).toContain('250 registro(s)')
    expect(wrapper.text()).toContain('Página 1 de 3')

    const sizes = wrapper
      .findAll('[data-testid="page-size-option"]')
      .map(option => option.attributes('data-value'))
    expect(sizes).toEqual(['10', '20', '30', '40', '50', '100'])

    await wrapper.get('[data-testid="pick-100"]').trigger('click')
    expect(setPageSize).toHaveBeenCalledWith(100)
  })

  it('RoleChecklist marca no checkbox os perfis já vindos do modelo', async () => {
    const wrapper = await mountSuspended(RoleChecklist, {
      props: {
        options: [
          { label: 'Administrador', value: 'Administrador' },
          { label: 'Usuário', value: 'Usuário' },
        ],
        modelValue: ['Administrador'],
      },
      global: {
        stubs: {
          Checkbox: CheckboxStub,
        },
      },
    })

    const checks = wrapper.findAll('[role="checkbox"]')
    expect(checks).toHaveLength(2)
    expect(checks[0]?.attributes('aria-checked')).toBe('true')
    expect(checks[0]?.attributes('data-state')).toBe('checked')
    expect(checks[1]?.attributes('aria-checked')).toBe('false')
    expect(checks[1]?.attributes('data-state')).toBe('unchecked')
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
          Checkbox: CheckboxStub,
        },
      },
    })

    const buttons = wrapper.findAll('button').filter(button =>
      button.attributes('role') !== 'checkbox',
    )
    expect(buttons).toHaveLength(2)

    await buttons[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual([
      'admin',
      'user',
    ])

    await wrapper.setProps({ modelValue: ['admin', 'user'] })
    await buttons[0]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual([
      'user',
    ])
  })

  it('RoleChecklist sincroniza com estado reactive do pai', async () => {
    const Parent = defineComponent({
      components: { RoleChecklist },
      setup() {
        const form = reactive({
          roles: [] as string[],
        })
        return { form }
      },
      template: `
        <RoleChecklist
          :model-value="form.roles"
          :options="[
            { label: 'Administrador', value: 'Administrador' },
            { label: 'Usuário', value: 'Usuário' },
          ]"
          @update:model-value="form.roles = $event"
        />
        <span data-testid="roles">{{ form.roles.join(',') }}</span>
      `,
    })

    const wrapper = await mountSuspended(Parent, {
      global: {
        stubs: {
          Checkbox: CheckboxStub,
        },
      },
    })

    const optionButtons = wrapper.findAll('button').filter(button =>
      button.attributes('role') !== 'checkbox',
    )
    await optionButtons[0]?.trigger('click')

    expect(wrapper.get('[data-testid="roles"]').text()).toBe('Administrador')
    expect(
      wrapper.findAll('[role="checkbox"]')[0]?.attributes('aria-checked'),
    ).toBe('true')
  })

  it('PermissionCatalogFields marca permissões já presentes no modelo', async () => {
    const wrapper = await mountSuspended(PermissionCatalogFields, {
      props: {
        sections: catalogSections,
        modelValue: ['users.view'],
      },
      global: {
        stubs: {
          Checkbox: CheckboxStub,
        },
      },
    })

    expect(wrapper.text()).toContain('Usuários')
    expect(wrapper.text()).toContain('Visualizar')

    const checks = wrapper.findAll('[role="checkbox"]')
    expect(checks).toHaveLength(2)
    expect(checks[0]?.attributes('aria-checked')).toBe('true')
    expect(checks[1]?.attributes('aria-checked')).toBe('false')
  })

  it('PermissionCatalogFields emite inclusão e remoção via checkbox', async () => {
    const wrapper = await mountSuspended(PermissionCatalogFields, {
      props: {
        sections: catalogSections,
        modelValue: ['users.view'],
      },
      global: {
        stubs: {
          Checkbox: CheckboxStub,
        },
      },
    })

    const checks = wrapper.findAll('[role="checkbox"]')
    await checks[1]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual([
      'users.view',
      'users.create',
    ])

    await wrapper.setProps({
      modelValue: ['users.view', 'users.create'],
    })
    await checks[0]?.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toEqual([
      'users.create',
    ])
  })
})
