<script setup lang="ts">
import type { CatalogApp } from '~/utils/miniAppCatalog'

const props = defineProps<{ app: CatalogApp, isLaunchable: boolean }>()

const COPIED_MS = 2000

const { t } = useI18n()
const router = useRouter()
const localePath = useLocalePath()
const kindOf = useMiniAppKind()
const { vtDetailStyle } = useMiniAppViewTransition()

const hasArt = computed(() => props.app.art !== props.app.logo)
const copied = shallowRef(false)
let copiedTimer: ReturnType<typeof setTimeout> | undefined

async function share() {
  const url = window.location.href
  if (navigator.share) {
    await navigator.share({ title: props.app.name, url }).catch(() => {})
    return
  }
  await navigator.clipboard.writeText(url)
  copied.value = true
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => { copied.value = false }, COPIED_MS)
}
onBeforeUnmount(() => clearTimeout(copiedTimer))

function goBack(event: MouseEvent) {
  const previous = router.options.history.state.back
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || typeof previous !== 'string')
    return
  if (previous.split('?')[0] !== localePath('/miniapps'))
    return
  event.preventDefault()
  router.back()
}
</script>

<template>
  <header class="hero" :class="{ plain: !hasArt }">
    <CatalogStage v-if="hasArt" :app="app" />
    <div class="toolbar">
      <a :href="localePath('/miniapps')" class="round focus-ring" :aria-label="t('detail.back')" @click="goBack">
        <CatalogIcon name="back" />
      </a>
      <div class="flex items-center gap-3 lg:flex-row-reverse">
        <span role="status" class="text-sm font-bold text-white">{{ copied ? t('catalog.linkCopied') : '' }}</span>
        <button type="button" class="round focus-ring" :aria-label="t('catalog.share')" @click="share">
          <CatalogIcon :name="copied ? 'check' : 'share'" />
        </button>
      </div>
    </div>
    <div class="content">
      <div class="flex items-center gap-4 lg:gap-6">
        <MiniAppLogo
          :logo="app.logo" :url="app.url" :name="app.name" class="h-[70px] w-[70px] rounded-[18px] bg-white lg:h-24 lg:w-24 lg:rounded-3xl"
          :style="vtDetailStyle(app.id, 'logo')"
        />
        <div class="min-w-0">
          <h1 class="name" :style="vtDetailStyle(app.id, 'name')">
            {{ app.name }}
          </h1>
          <p class="m-0 mt-1 text-[15px] text-white/75 lg:text-lg">
            {{ kindOf(app) }}
          </p>
        </div>
      </div>
      <template v-if="isLaunchable">
        <div class="flex flex-col items-center gap-3 sm:flex-row sm:gap-6">
          <OpenAppLink :app="app" variant="hero" class="w-full sm:w-auto sm:min-w-56" />
          <a :href="app.url" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 rounded py-1 text-[15px] font-bold !text-white no-underline hover:underline focus-ring">
            {{ t('cta.continueInBrowser') }}
            <CatalogIcon name="external" />
          </a>
        </div>
        <p v-if="app.saves" class="m-0 flex items-center gap-2 text-sm text-white/75">
          <HeartIcon class="text-base" />
          {{ t('catalog.keeps', { count: app.saves }, app.saves) }}
        </p>
      </template>
      <p v-else class="m-0 text-[15px] text-white/75">
        {{ t('competition.launchUnavailable') }}
      </p>
    </div>
  </header>
</template>

<style scoped>
.hero {
  --stage-top: 0px;

  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: min(560px, 74svh);
  padding-top: 16px;
  overflow: hidden;
  background: var(--catalog-navy);
  color: #ffffff;
}

.hero.plain {
  min-height: 0;
}

.hero.plain .content {
  padding-top: 32px;
  background: none;
}

.toolbar {
  position: relative;
  z-index: 2;
  display: flex;
  padding: 0 var(--catalog-gutter);
  align-items: center;
  justify-content: space-between;
}

.round {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: rgb(31 35 72 / 0.55);
  color: #ffffff;
  font-size: 20px;
  cursor: pointer;
  transition: background-color 0.2s ease-out;
}

.round:hover {
  background: rgb(31 35 72 / 0.85);
}

.content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 112px var(--catalog-gutter) 56px;
  background: var(--catalog-text-scrim);
}

.name {
  margin: 0;
  color: #ffffff;
  font-size: 36px;
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
  text-wrap: balance;
}

@media (min-width: 1024px), (orientation: landscape) {
  .content {
    padding-top: 32px;
    background: none;
  }
}

@media (min-width: 1024px) {
  .hero {
    min-height: 520px;
    padding-top: 24px;
  }

  .hero.plain {
    min-height: 380px;
  }

  .toolbar {
    justify-content: flex-start;
    gap: 12px;
  }

  .round {
    background: rgb(255 255 255 / 0.15);
  }

  .round:hover {
    background: rgb(255 255 255 / 0.25);
  }

  .content {
    gap: 28px;
    margin-block: auto;
    padding-bottom: 84px;
  }

  .hero:not(.plain) .content {
    max-width: calc(100% - min(54vw, 700px) - 48px);
  }

  .name {
    font-size: clamp(40px, 4vw, 60px);
    line-height: 1;
  }
}
</style>
