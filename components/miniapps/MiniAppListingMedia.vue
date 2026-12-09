<script setup lang="ts">
import type { MiniAppMedia } from '~~/shared/miniAppMedia'

defineProps<{ name: string, media: MiniAppMedia }>()
const { t } = useI18n()
</script>

<template>
  <section :aria-label="t('detail.aboutNamed', { name })" class="flex flex-col gap-6">
    <picture v-if="media.cover || media.wide" class="self-start">
      <source v-if="media.wide" :srcset="media.wide" media="(min-width: 640px)">
      <img
        :src="media.cover || media.wide"
        alt=""
        class="max-h-96 max-w-full rounded-2xl object-contain"
        loading="lazy"
        decoding="async"
      >
    </picture>
    <p v-if="media.description" class="m-0 max-w-prose whitespace-pre-line text-secondary">
      {{ media.description }}
    </p>
    <MiniAppScreenshotGallery :name="name" :screenshots="media.screenshots ?? []" />
  </section>
</template>
