<script setup lang="ts">
import type { CompetitionIndex } from '~/utils/competitionCatalog'

defineProps<{ app: CompetitionIndex['apps'][number] }>()
const localePath = useLocalePath()
</script>

<template>
  <NuxtLink
    :to="localePath(`/miniapps/${ app.id}`)"
    class="flex h-full flex-col gap-4 rounded-[28px] border border-[var(--border-default)] bg-[var(--surface-1)] p-6 text-inherit no-underline shadow-sm hover:border-[var(--border-strong)] focus-ring"
  >
    <div class="flex items-center gap-4">
      <MiniAppLogo :logo="app.logo" :url="app.url" :name="app.name" size="md" />
      <div class="min-w-0">
        <h3 class="m-0 text-xl font-black break-words">
          {{ app.name }}
        </h3>
        <p v-if="app.developer" class="m-0 text-sm text-secondary">
          {{ app.developer }}
        </p>
      </div>
    </div>
    <p class="m-0 text-sm text-secondary">
      {{ app.description }}
    </p>
  </NuxtLink>
</template>
