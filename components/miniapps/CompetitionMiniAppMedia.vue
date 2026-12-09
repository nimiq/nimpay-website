<script setup lang="ts">
import type { CompetitionSubmission } from '~/utils/competitionCatalog'

defineProps<{ submissions: CompetitionSubmission[] }>()
const { t } = useI18n()
</script>

<template>
  <section v-if="submissions.length" class="flex flex-col gap-9">
    <article v-for="submission in submissions" :key="submission.id" class="flex flex-col gap-5">
      <div class="flex flex-wrap items-center gap-3">
        <h2 class="m-0 text-xl font-black">
          {{ t('competition.cycle', { number: submission.cycle.slice(5) }) }}
        </h2>
        <a
          v-if="submission.award"
          :href="submission.award.announcement"
          class="rounded-full bg-[var(--brand-yellow)] px-3 py-1 text-sm font-bold text-[var(--brand-navy)] focus-ring"
          target="_blank"
          rel="noopener"
        >
          {{ submission.award.title }}
        </a>
      </div>
      <p class="m-0 max-w-prose whitespace-pre-line text-secondary">
        {{ submission.description }}
      </p>
      <div class="flex flex-wrap gap-4 text-sm">
        <span>{{ submission.teamName || `@${ submission.login}` }}</span>
        <span v-if="submission.teamMembers.length">{{ submission.teamMembers.join(', ') }}</span>
        <a v-if="submission.source" :href="submission.source" target="_blank" rel="noopener" class="font-bold focus-ring">{{ t('detail.source') }}</a>
        <a v-if="submission.video" :href="submission.video" target="_blank" rel="noopener" class="font-bold focus-ring">{{ t('competition.demo') }}</a>
      </div>
      <img
        v-if="submission.thumbnail"
        :src="submission.thumbnail"
        alt=""
        class="max-h-80 max-w-full self-start rounded-2xl object-contain"
        loading="lazy"
        decoding="async"
      >
      <MiniAppScreenshotGallery :name="submission.name" :screenshots="submission.screenshots" />
    </article>
  </section>
</template>
