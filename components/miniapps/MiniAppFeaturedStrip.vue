<script setup lang="ts">
import type { MiniApp } from '~~/server/utils/miniapps'
import { motion } from 'motion-v'
import { themeForType } from '~/utils/miniAppType'

defineProps<{ apps: MiniApp[] }>()

const { t } = useI18n()
const localePath = useLocalePath()
const { select, vtStyle } = useMiniAppViewTransition()
</script>

<template>
  <section v-if="apps.length" class="flex flex-col gap-6">
    <ul
      class="list-none p-0 m-0 grid grid-cols-1 gap-4"
      :class="apps.length === 1 ? '' : 'lg:grid-cols-2'"
    >
      <motion.li
        v-for="app in apps"
        :key="`${app.type}/${app.slug}`"
        class="h-full"
        :while-hover="{ y: -4 }"
        :transition="{ type: 'spring', stiffness: 320, damping: 22 }"
      >
        <NuxtLink
          :to="localePath(`/miniapps/${app.type}/${app.slug}`)"
          :aria-label="t('card.linkLabel', { name: app.name, type: themeForType(app.type).label })"
          class="group relative flex flex-col gap-7 h-full min-h-[300px] p-8 sm:p-10 rounded-[32px] overflow-hidden text-white no-underline shadow-[0_24px_70px_-32px_var(--card-glow)] hover:shadow-[0_36px_90px_-28px_var(--card-glow)] transition-shadow duration-300 focus-ring"
          :style="{ background: themeForType(app.type).gradient, '--card-glow': themeForType(app.type).glow }"
          @pointerdown="select(`${app.type}/${app.slug}`, 'featured')"
          @click="select(`${app.type}/${app.slug}`, 'featured')"
        >
          <HexField color="rgba(255,255,255,0.14)" :size="22" />
          <div
            class="absolute inset-0 pointer-events-none"
            :style="{ background: 'linear-gradient(to top, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.58) 26%, rgba(0,0,0,0.34) 52%, rgba(0,0,0,0.12) 72%, transparent 100%)' }"
            aria-hidden="true"
          />
          <div class="relative flex items-start justify-between gap-3">
            <MiniAppLogo
              :logo="app.logo"
              :url="app.url"
              :name="app.name"
              size="sm"
              :style="vtStyle(`${app.type}/${app.slug}`, 'featured', 'logo')"
            />
            <span class="inline-flex items-center gap-1.5 py-2 px-4 rounded-full text-[10px] font-extrabold tracking-[0.1em] uppercase text-white bg-white/18 backdrop-blur-sm">
              {{ themeForType(app.type).label }}
            </span>
          </div>
          <div class="relative mt-auto flex flex-col gap-1.5 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.18)]">
            <p v-if="app.developer" class="m-0 text-xs font-extrabold tracking-[0.1em] uppercase text-white/90">
              {{ app.developer }}
            </p>
            <h3 class="m-0 text-[34px] sm:text-[40px] font-black leading-[1.02] tracking-[-0.025em] text-white line-clamp-2 break-words" :style="vtStyle(`${app.type}/${app.slug}`, 'featured', 'name')">
              {{ app.name }}
            </h3>
            <p class="m-0 text-base sm:text-lg font-semibold leading-[1.45] line-clamp-3 text-white">
              {{ app.description }}
            </p>
          </div>
        </NuxtLink>
      </motion.li>
    </ul>
  </section>
</template>
