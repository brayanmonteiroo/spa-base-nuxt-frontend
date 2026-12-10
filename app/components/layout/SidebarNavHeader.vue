<script setup lang="ts">
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <SidebarMenuButton
        size="lg"
        class="pointer-events-none"
      >
        <div class="flex aspect-square size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Icon name="i-lucide-layout-dashboard" class="size-4 shrink-0" />
        </div>
        <div class="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
          <span class="truncate font-semibold">
            SPA Base
          </span>
          <span class="truncate text-xs">
            Admin
          </span>
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
