<script setup lang="ts">
import type { MiniAppType } from '~~/server/utils/miniapps'
import { backgroundForType, labelForType } from '~/utils/miniAppType'

const props = defineProps<{ type: MiniAppType }>()

const background = computed(() => backgroundForType(props.type))
const label = computed(() => labelForType(props.type))
</script>

<template>
  <div
    class="grid h-5 w-5 place-items-center rounded-full border-[1.5px] border-[light-dark(#ffffff,#11142d)] text-white"
    :style="{ background }"
    :aria-label="label"
    role="img"
  >
    <HexShape v-if="type === 'nimiq'" class="h-2.5 w-2.5" />
    <svg v-else class="h-2.5 w-2.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 1.5 4.5 12.75 12 17l7.5-4.25L12 1.5Zm0 17.25-7.5-4.25L12 22.5l7.5-8L12 18.75Z" />
    </svg>
  </div>
</template>
