<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { CatalogApp } from '~/utils/miniAppCatalog'
import { NuxtLink } from '#components'

defineProps<{ app: Pick<CatalogApp, 'art' | 'logo' | 'name'>, to?: RouteLocationRaw, artName?: string }>()
</script>

<template>
  <div class="stage" :style="{ '--art-name': artName }" aria-hidden="true">
    <CatalogArt :app="app" class="backdrop" eager />
    <component :is="to ? NuxtLink : 'div'" :to="to" class="frame" :tabindex="to ? -1 : undefined">
      <CatalogArt :app="app" class="fill" eager />
      <CatalogArt :app="app" class="art" eager />
    </component>
  </div>
</template>

<style scoped>
.stage {
  position: absolute;
  inset: 0;
  view-transition-name: var(--art-name, none);
}

.stage::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, #1f2348 0, rgb(31 35 72 / 0.72) 116px, rgb(31 35 72 / 0) 230px);
  content: '';
  pointer-events: none;
}

.backdrop {
  width: 100%;
  height: 68%;
  object-fit: cover;
  mask-image: linear-gradient(180deg, #000000 60%, transparent);
}

.backdrop[data-logo] {
  transform: scale(1.3);
}

.frame {
  display: none;
}

@media (max-width: 1023px) and (orientation: landscape) {
  .backdrop {
    height: 100%;
    mask-image: none;
  }

  .stage::after {
    background: linear-gradient(90deg, rgb(31 35 72 / 0.96) 35%, rgb(31 35 72 / 0.45) 100%);
  }
}

@media (min-width: 1024px) {
  .stage {
    view-transition-name: none;
  }

  .backdrop {
    height: 100%;
    mask-image: none;
    filter: blur(48px) saturate(1.15);
    opacity: 0.5;
    transform: scale(1.15);
  }

  .stage::after {
    background: linear-gradient(90deg, rgb(31 35 72 / 0.94) 20%, rgb(31 35 72 / 0.55) 100%);
  }

  .frame {
    position: absolute;
    top: calc((100% + var(--stage-top) - var(--catalog-sheet-overlap)) / 2);
    right: var(--catalog-gutter);
    z-index: 1;
    display: block;
    width: min(54vw, 700px);
    overflow: hidden;
    border-radius: 24px;
    background: var(--catalog-navy);
    box-shadow: 0 32px 70px -24px rgb(8 10 30 / 0.7);
    aspect-ratio: 16 / 9;
    transform: translateY(-50%);
    view-transition-name: var(--art-name, none);
  }

  .frame > * {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .fill {
    filter: blur(30px);
    object-fit: cover;
    transform: scale(1.2);
  }

  .art {
    object-fit: contain;
  }

  .art[data-logo] {
    padding: 12%;
  }
}
</style>
