<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{ title: string, subtitle?: string, action?: { label: string, to: RouteLocationRaw }, rail?: boolean }>()

const { t } = useI18n()
const headingId = useId()
const track = useTemplateRef<HTMLElement>('track')
const canScroll = shallowRef({ back: false, forward: false })

function updateArrows() {
  const element = track.value
  if (!element)
    return
  const end = element.scrollWidth - element.clientWidth
  const back = element.scrollLeft > 8
  const forward = element.scrollLeft < end - 8
  if (back !== canScroll.value.back || forward !== canScroll.value.forward)
    canScroll.value = { back, forward }
}

function scrollRail(direction: 1 | -1) {
  const element = track.value!
  element.scrollBy({ left: direction * element.clientWidth * 0.75 })
}

onMounted(() => {
  if (!track.value)
    return
  const observer = new ResizeObserver(updateArrows)
  observer.observe(track.value)
  onBeforeUnmount(() => observer.disconnect())
})
</script>

<template>
  <section :aria-labelledby="headingId">
    <header class="mb-3.5 flex items-end justify-between gap-4 lg:mb-5">
      <div class="min-w-0">
        <h2 :id="headingId" class="m-0 text-xl font-extrabold leading-tight tracking-[-0.01em] text-balance text-[var(--heading-contrast)] lg:text-[28px]">
          {{ title }}
        </h2>
        <p v-if="subtitle" class="m-0 mt-0.5 text-sm text-tertiary lg:text-base">
          {{ subtitle }}
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-4">
        <CatalogNavLink v-if="action" :to="action.to" class="rounded py-1 text-[15px] font-bold !text-[var(--catalog-sky)] no-underline hover:underline focus-ring">
          {{ action.label }}
        </CatalogNavLink>
        <div v-if="rail && (canScroll.back || canScroll.forward)" class="hidden gap-2 [@media(hover:hover)]:flex">
          <button
            v-for="[direction, enabled, label] in ([[-1, canScroll.back, t('catalog.previous')], [1, canScroll.forward, t('catalog.next')]] as const)"
            :key="direction"
            type="button" :disabled="!enabled" :aria-label="label"
            class="grid h-9 w-9 cursor-pointer place-items-center rounded-full border-none bg-[var(--surface-3)] text-xl text-[var(--heading-contrast)] transition-[background-color,opacity] duration-200 hover:bg-[var(--border-default)] disabled:cursor-default disabled:opacity-35 focus-ring"
            @click="scrollRail(direction)"
          >
            <CatalogIcon :name="direction < 0 ? 'back' : 'next'" />
          </button>
        </div>
      </div>
    </header>
    <ul v-if="rail" ref="track" class="rail scrollbar-none" @scroll.passive="updateArrows" @load.capture="updateArrows">
      <slot />
    </ul>
    <slot v-else />
  </section>
</template>

<style scoped>
.rail {
  display: flex;
  gap: 14px;
  margin: 0 calc(-1 * var(--catalog-gutter));
  padding: 4px var(--catalog-gutter);
  overflow-x: auto;
  scroll-padding-inline: var(--catalog-gutter);
  scroll-snap-type: x proximity;
  scroll-behavior: smooth;
  list-style: none;
}

.rail > :deep(*) {
  flex: none;
  scroll-snap-align: start;
}

@media (min-width: 1024px) {
  .rail {
    gap: 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rail {
    scroll-behavior: auto;
  }
}
</style>
