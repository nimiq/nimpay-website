<script setup lang="ts">
import type { CatalogApp } from '~/utils/miniAppCatalog'

const props = defineProps<{ picks: CatalogApp[], showGroup: boolean, paused: boolean }>()

const ROTATE_MS = 6000
const SWIPE_PX = 48

const { t } = useI18n()
const localePath = useLocalePath()
const kindOf = useMiniAppKind()
const { select, vtStyle } = useMiniAppViewTransition()

const index = shallowRef(0)
const app = computed(() => props.picks[index.value % props.picks.length]!)

const canRotate = shallowRef(false)
const isRotating = shallowRef(false)

const section = useTemplateRef<HTMLElement>('section')
const isArtSettled = shallowRef(false)

let timer: ReturnType<typeof setInterval> | undefined
let isHovered = false
let touchStart: { x: number, y: number } | undefined

function rotate() {
  if (!document.hidden && !isHovered && !props.paused)
    index.value++
}

function setRotating(value: boolean) {
  clearInterval(timer)
  isRotating.value = value
  if (value)
    timer = setInterval(rotate, ROTATE_MS)
}

function toggleRotating() {
  isHovered = false
  setRotating(!isRotating.value)
}

function startSwipe({ touches }: TouchEvent) {
  touchStart = touches.length === 1 ? { x: touches[0]!.clientX, y: touches[0]!.clientY } : undefined
}

function endSwipe({ changedTouches }: TouchEvent) {
  if (!touchStart)
    return
  const dx = changedTouches[0]!.clientX - touchStart.x
  const dy = changedTouches[0]!.clientY - touchStart.y
  touchStart = undefined
  if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5)
    index.value += dx < 0 ? 1 : props.picks.length - 1
}

onMounted(() => {
  canRotate.value = props.picks.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches
  setRotating(canRotate.value)
  isArtSettled.value = section.value!.querySelector('img')?.complete ?? true
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section
    ref="section" class="hero" :aria-label="t('catalog.picks')"
    @load.capture="isArtSettled = true" @error.capture="isArtSettled = true"
    @pointerenter="isHovered = $event.pointerType === 'mouse'" @pointerleave="isHovered = false"
    @pointerdown="setRotating(false)" @focusin="setRotating(false)"
    @touchstart.passive="startSwipe" @touchend="endSwipe" @touchcancel="touchStart = undefined"
  >
    <Transition name="art">
      <CatalogStage :key="app.id" :app="app" :to="localePath(`/miniapps/${app.id}`)" :art-name="vtStyle(app.id, 'hero', 'art')?.viewTransitionName" @click="select(app.id, 'hero')" />
    </Transition>
    <div class="content">
      <div :key="app.id" class="copy">
        <p class="badge">
          {{ showGroup ? t(`catalog.groups.${app.group}`) : t('catalog.featuredIn', { group: t(`catalog.groups.${app.group}`) }) }}
        </p>
        <NuxtLink :to="localePath(`/miniapps/${app.id}`)" class="block rounded-lg !text-white no-underline focus-ring" @click="select(app.id, 'hero')">
          <h2 class="name" :style="vtStyle(app.id, 'hero', 'name')">
            {{ app.name }}
          </h2>
          <p class="m-0 mt-1.5 line-clamp-2 text-base text-white/85 lg:mt-4 lg:text-xl lg:leading-snug">
            {{ app.tagline }}
          </p>
        </NuxtLink>
        <p class="m-0 text-sm text-white/70 lg:text-base">
          <template v-if="app.saves">
            <CatalogSaves :count="app.saves" /> ·
          </template>{{ kindOf(app) }}
        </p>
        <div class="mt-1 flex items-center gap-3">
          <OpenAppLink :app="app" variant="hero" />
          <NuxtLink
            :to="localePath(`/miniapps/${app.id}`)" :aria-label="t('catalog.aboutNamed', { name: app.name })"
            class="grid h-12 w-12 place-items-center rounded-full bg-white/15 text-[22px] !text-white transition-colors duration-200 hover:bg-white/25 focus-ring" @click="select(app.id, 'hero')"
          >
            <CatalogIcon name="info" />
          </NuxtLink>
        </div>
      </div>
      <div v-if="picks.length > 1" class="flex items-center gap-3">
        <ul class="thumbs">
          <li v-for="(pick, i) in picks" :key="pick.id">
            <button type="button" class="thumb focus-ring" :aria-label="pick.name" :aria-pressed="pick.id === app.id" @click="index = i">
              <CatalogArt v-if="isArtSettled || pick.id === app.id" :app="pick" eager />
            </button>
          </li>
        </ul>
        <button
          v-if="canRotate" type="button" :aria-label="t(isRotating ? 'catalog.pause' : 'catalog.resume')"
          class="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border-none bg-white/15 text-xl text-white transition-colors duration-200 hover:bg-white/25 focus-ring"
          @pointerdown.stop @focusin.stop @click="toggleRotating"
        >
          <CatalogIcon :name="isRotating ? 'pause' : 'play'" />
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  --stage-top: 116px;

  position: relative;
  display: flex;
  align-items: flex-end;
  min-height: min(660px, calc(100svh - 96px));
  margin-top: calc(-1 * var(--stage-top));
  overflow: hidden;
  background: var(--catalog-navy);
  color: #ffffff;
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  padding: var(--stage-top) var(--catalog-gutter) 60px;
  background: var(--catalog-text-scrim);
  pointer-events: none;
}

.content > * {
  pointer-events: auto;
}

.copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.badge {
  margin: 0;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--catalog-sky-gradient);
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.name {
  margin: 0;
  color: #ffffff;
  font-size: 44px;
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.thumbs {
  display: flex;
  gap: 12px;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.thumbs > * {
  flex: 0 1 auto;
  width: 56px;
}

.thumb {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  padding: 0;
  overflow: hidden;
  border: none;
  border-radius: 14px;
  background: #ffffff;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 0.2s ease-out, box-shadow 0.2s ease-out, transform 0.35s cubic-bezier(0.2, 0, 0, 1);
}

.thumb:hover {
  opacity: 1;
}

.thumb[aria-pressed='true'] {
  box-shadow: 0 0 0 2px var(--catalog-navy), 0 0 0 4px #ffffff;
  opacity: 1;
  transform: scale(1.08);
}

.thumb > * {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.art-enter-active {
  z-index: 1;
  transition: opacity 0.5s ease-out;
}

.art-leave-active {
  transition: opacity 0.5s ease-out;
}

.art-enter-from {
  opacity: 0;
}

.copy > * {
  animation: rise 0.5s cubic-bezier(0.2, 0, 0, 1) backwards;
}

.copy > :nth-child(2) { animation-delay: 60ms; }
.copy > :nth-child(3) { animation-delay: 120ms; }
.copy > :nth-child(4) { animation-delay: 160ms; }

@keyframes rise {
  from { opacity: 0; transform: translateY(14px); }
}

@media (min-width: 1024px), (orientation: landscape) {
  .content {
    background: none;
  }

  .copy {
    max-width: 60%;
  }
}

@media (min-width: 1024px) {
  .hero {
    align-items: center;
    min-height: clamp(560px, calc(100svh - 160px), 720px);
  }

  .content {
    gap: 32px;
    padding-bottom: 28px;
  }

  .copy {
    gap: 16px;
    max-width: min(34vw, 460px);
  }

  .name {
    font-size: clamp(44px, 4.6vw, 68px);
    line-height: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .thumb,
  .copy > *,
  .art-enter-active,
  .art-leave-active {
    animation: none;
    transition: none;
  }
}
</style>
