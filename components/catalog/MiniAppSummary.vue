<script setup lang="ts">
import type { StyleValue } from 'vue'
import type { MiniAppType } from '~/utils/miniApps'

const props = defineProps<{
  name: string
  logo: string
  url: string
  type: MiniAppType | null
  subtitle: string
  saves?: number
  highlight?: string
  large?: boolean
  logoStyle?: StyleValue
  nameStyle?: StyleValue
}>()

const nameParts = computed(() => {
  const query = props.highlight?.trim() ?? ''
  const start = query ? props.name.toLowerCase().indexOf(query.toLowerCase()) : -1
  if (start < 0)
    return { before: props.name, match: '', after: '' }
  const end = start + query.length
  return { before: props.name.slice(0, start), match: props.name.slice(start, end), after: props.name.slice(end) }
})
</script>

<template>
  <div class="flex min-w-0 items-center gap-3">
    <div class="relative shrink-0">
      <MiniAppLogo
        :logo="logo" :url="url" :name="name"
        class="rounded-2xl bg-white outline outline-1 -outline-offset-1 outline-[var(--border-subtle)]" :class="large ? 'h-18 w-18' : 'h-14 w-14'"
        :style="logoStyle"
      />
      <MiniAppTypeBadge v-if="type" :type="type" variant="mark" class="absolute -bottom-0.5 -right-0.5" />
    </div>
    <div class="flex min-w-0 flex-col">
      <strong class="truncate font-bold leading-snug text-[var(--heading-contrast)]" :class="large ? 'text-lg' : 'text-base'" :style="nameStyle">
        {{ nameParts.before }}<mark v-if="nameParts.match" class="bg-transparent text-[var(--catalog-sky)]">{{ nameParts.match }}</mark>{{ nameParts.after }}
      </strong>
      <span class="text-sm leading-snug text-tertiary" :class="large ? 'line-clamp-6 [overflow-wrap:anywhere]' : 'truncate'">
        <template v-if="saves"><CatalogSaves :count="saves" /> · </template>{{ subtitle }}
      </span>
    </div>
  </div>
</template>
