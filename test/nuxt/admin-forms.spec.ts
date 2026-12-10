import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, onMounted, reactive, ref } from 'vue'
import PermissionCatalogFields from '~/components/roles/PermissionCatalogFields.vue'
import RoleChecklist from '~/components/roles/RoleChecklist.vue'
import { fetchPermissionCatalog, fetchRole, fetchRoles } from '~/services/roles'
import { fetchUser } from '~/services/users'

const {
  fetchUserMock,
  fetchRolesMock,
  fetchRoleMock,
  fetchPermissionCatalogMock,
} = vi.hoisted(() => ({
  fetchUserMock: vi.fn(),
  fetchRolesMock: vi.fn(),
  fetchRoleMock: vi.fn(),
  fetchPermissionCatalogMock: vi.fn(),
}))

vi.mock('~/services/users', () => ({
  fetchUser: fetchUserMock,
}))

vi.mock('~/services/roles', () => ({
  fetchRoles: fetchRolesMock,
  fetchRole: fetchRoleMock,
  fetchPermissionCatalog: fetchPermissionCatalogMock,
}))

/**
 * Contrato reka-ui: só modelValue. Se o form ainda usar `checked`,
 * o stub fica unchecked e o teste falha — exatamente o bug do editar.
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

describe('formulários admin alimentados pela API', () => {
  beforeEach(() => {
    fetchUserMock.mockReset()
    fetchRolesMock.mockReset()
    fetchRoleMock.mockReset()
    fetchPermissionCatalogMock.mockReset()
  })

  it('editar usuário pré-marca o perfil retornado pelo backend', async () => {
    fetchUserMock.mockResolvedValue({
      id: 1,
      name: 'Admin da Silva',
      email: 'admin@spa-base.test',
      email_verified_at: null,
      created_at: '2026-01-01T00:00:00.000000Z',
      updated_at: '2026-01-01T00:00:00.000000Z',
      roles: ['Administrador'],
      permissions: [],
    })
    fetchRolesMock.mockResolvedValue({
      data: [
        {
          id: 1,
          name: 'Administrador',
          label: 'Administrador',
          guard_name: 'web',
          permissions: [],
          users_count: 1,
          created_at: '',
          updated_at: '',
        },
        {
          id: 2,
          name: 'Usuário',
          label: 'Usuário',
          guard_name: 'web',
          permissions: [],
          users_count: 0,
          created_at: '',
          updated_at: '',
        },
      ],
      meta: {
        current_page: 1,
        last_page: 1,
        per_page: 100,
        total: 2,
        from: 1,
        to: 2,
      },
    })

    const EditUserForm = defineComponent({
      components: { RoleChecklist },
      setup() {
        const isLoading = ref(true)
        const roleOptions = ref<{ label: string, value: string }[]>([])
        const form = reactive({
          name: '',
          email: '',
          roles: [] as string[],
        })

        onMounted(async () => {
          const [user, roles] = await Promise.all([
            fetchUser(1),
            fetchRoles({ per_page: 100, sort: 'name' }),
          ])
          form.name = user.name
          form.email = user.email
          form.roles = [...user.roles]
          roleOptions.value = roles.data.map(role => ({
            label: role.name,
            value: role.name,
          }))
          isLoading.value = false
        })

        return { form, roleOptions, isLoading }
      },
      template: `
        <div v-if="!isLoading">
          <input data-testid="name" :value="form.name" readonly>
          <input data-testid="email" :value="form.email" readonly>
          <RoleChecklist
            :model-value="form.roles"
            :options="roleOptions"
            @update:model-value="form.roles = $event"
          />
        </div>
      `,
    })

    const wrapper = await mountSuspended(EditUserForm, {
      global: { stubs: { Checkbox: CheckboxStub } },
    })
    await flushPromises()

    expect(fetchUserMock).toHaveBeenCalledWith(1)
    expect(wrapper.get('[data-testid="name"]').element).toHaveProperty(
      'value',
      'Admin da Silva',
    )
    expect(wrapper.get('[data-testid="email"]').element).toHaveProperty(
      'value',
      'admin@spa-base.test',
    )

    const checks = wrapper.findAll('[role="checkbox"]')
    expect(checks).toHaveLength(2)
    expect(checks[0]?.attributes('aria-checked')).toBe('true')
    expect(checks[1]?.attributes('aria-checked')).toBe('false')
  })

  it('editar perfil pré-marca as permissões retornadas pelo backend', async () => {
    fetchRoleMock.mockResolvedValue({
      id: 1,
      name: 'Administrador',
      label: 'Administrador',
      guard_name: 'web',
      permissions: ['users.view', 'roles.list'],
      users_count: 1,
      created_at: '',
      updated_at: '',
    })
    fetchPermissionCatalogMock.mockResolvedValue([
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
          {
            key: 'roles',
            label: 'Perfis',
            permissions: [
              { name: 'roles.list', label: 'Listar' },
              { name: 'roles.create', label: 'Cadastrar' },
            ],
          },
        ],
      },
    ])

    const EditRoleForm = defineComponent({
      components: { PermissionCatalogFields },
      setup() {
        const isLoading = ref(true)
        const sections = ref<Awaited<
          ReturnType<typeof fetchPermissionCatalog>
        >>([])
        const form = reactive({
          name: '',
          permissions: [] as string[],
        })

        onMounted(async () => {
          const [role, catalog] = await Promise.all([
            fetchRole(1),
            fetchPermissionCatalog(),
          ])
          form.name = role.name
          form.permissions = [...role.permissions]
          sections.value = catalog
          isLoading.value = false
        })

        return { form, sections, isLoading }
      },
      template: `
        <div v-if="!isLoading">
          <input data-testid="name" :value="form.name" readonly>
          <PermissionCatalogFields
            v-model="form.permissions"
            :sections="sections"
          />
        </div>
      `,
    })

    const wrapper = await mountSuspended(EditRoleForm, {
      global: { stubs: { Checkbox: CheckboxStub } },
    })
    await flushPromises()

    expect(fetchRoleMock).toHaveBeenCalledWith(1)
    expect(wrapper.get('[data-testid="name"]').element).toHaveProperty(
      'value',
      'Administrador',
    )
    expect(wrapper.text()).toContain('Usuários')
    expect(wrapper.text()).toContain('Perfis')

    const checks = wrapper.findAll('[role="checkbox"]')
    expect(checks).toHaveLength(4)
    expect(checks.map(check => check.attributes('aria-checked'))).toEqual([
      'true',
      'false',
      'true',
      'false',
    ])
  })
})
