<script setup lang="ts">
import type { NavGroup, NavLink, NavSectionTitle } from '~/types/nav'
import { navMenu, navMenuBottom } from '~/constants/menus'

const auth = useAuthStore()

function resolveNavItemComponent(
  item: NavLink | NavGroup | NavSectionTitle,
): unknown {
  if ('children' in item) {
    return resolveComponent('LayoutSidebarNavGroup')
  }
  return resolveComponent('LayoutSidebarNavLink')
}

function canSeeItem(item: NavLink | NavGroup | NavSectionTitle): boolean {
  if ('heading' in item && !('link' in item) && !('children' in item)) {
    return true
  }
  const permission = (item as NavLink | NavGroup).permission
  return permission === undefined || auth.can(permission)
}

const visibleMenu = computed(() =>
  navMenu
    .map(group => ({
      ...group,
      items: group.items.filter(canSeeItem),
    }))
    .filter(group => group.items.length > 0),
)

const user = computed(() => ({
  name: auth.user?.name ?? 'Usuário',
  email: auth.user?.email ?? '',
  avatar: '',
}))
</script>

<template>
  <Sidebar
    collapsible="icon"
    side="left"
    variant="inset"
  >
    <SidebarHeader>
      <LayoutSidebarNavHeader />
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup
        v-for="(nav, indexGroup) in visibleMenu"
        :key="indexGroup"
      >
        <SidebarGroupLabel v-if="nav.heading">
          {{ nav.heading }}
        </SidebarGroupLabel>
        <component
          :is="resolveNavItemComponent(item)"
          v-for="(item, index) in nav.items"
          :key="index"
          :item="item"
        />
      </SidebarGroup>
      <SidebarGroup v-if="navMenuBottom.length" class="mt-auto">
        <component
          :is="resolveNavItemComponent(item)"
          v-for="(item, index) in navMenuBottom"
          :key="index"
          :item="item"
          size="sm"
        />
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter class="group-data-[collapsible=icon]:overflow-hidden">
      <LayoutSidebarNavFooter :user="user" />
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>
