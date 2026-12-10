<script setup lang="ts">
import type { SidebarMenuButtonVariants } from '~/components/ui/sidebar'
import type { NavLink } from '~/types/nav'
import { useSidebar } from '~/components/ui/sidebar'

withDefaults(defineProps<{
  item: NavLink
  size?: SidebarMenuButtonVariants['size']
}>(), {
  size: 'default',
})

const { setOpenMobile } = useSidebar()
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <SidebarMenuButton
        as-child
        :tooltip="item.title"
        :size="size"
        :data-active="item.link === $route.path"
      >
        <NuxtLink :to="item.link" @click="setOpenMobile(false)">
          <Icon
            v-if="item.icon"
            :name="item.icon"
            class="size-4 shrink-0"
          />
          <span class="truncate group-data-[collapsible=icon]:hidden">
            {{ item.title }}
          </span>
        </NuxtLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
