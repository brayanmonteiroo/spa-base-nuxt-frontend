<script setup lang="ts">
import type { NavLink } from '~/types/nav'
import { navMenu } from '@/constants/menus'

const { metaSymbol } = useShortcuts()
const auth = useAuthStore()

const openCommand = ref(false)
const router = useRouter()

defineShortcuts({
  Meta_K: () => {
    openCommand.value = true
  },
})

const searchableLinks = computed(() =>
  navMenu.flatMap(group =>
    group.items.filter((item): item is NavLink => {
      return (
        'link' in item
        && typeof item.link === 'string'
        && (item.permission === undefined || auth.can(item.permission))
      )
    }),
  ),
)

function handleSelectLink(link: string) {
  void router.push(link)
  openCommand.value = false
}
</script>

<template>
  <SidebarMenuButton as-child tooltip="Buscar">
    <Button
      variant="outline"
      size="sm"
      class="text-xs"
      @click="openCommand = !openCommand"
    >
      <Icon name="i-lucide-search" />
      <span class="font-normal group-data-[collapsible=icon]:hidden">
        Buscar
      </span>
      <div
        class="ml-auto flex items-center space-x-0.5 group-data-[collapsible=icon]:hidden"
      >
        <Kbd>{{ metaSymbol }}</Kbd>
        <Kbd>K</Kbd>
      </div>
    </Button>
  </SidebarMenuButton>

  <CommandDialog v-model:open="openCommand">
    <CommandInput placeholder="Buscar páginas..." />
    <CommandList>
      <CommandEmpty>Nenhum resultado.</CommandEmpty>
      <CommandGroup heading="Navegação">
        <CommandItem
          v-for="item in searchableLinks"
          :key="item.link"
          :value="item.title"
          class="gap-2"
          @select="handleSelectLink(item.link)"
        >
          <Icon v-if="item.icon" :name="item.icon" />
          {{ item.title }}
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </CommandDialog>
</template>
