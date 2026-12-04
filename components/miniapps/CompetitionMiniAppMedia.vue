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
      <ul
        v-if="submission.screenshots.length"
        :aria-label="t('competition.screenshots')"
        class="m-0 flex list-none gap-4 overflow-x-auto p-0 pb-2"
      >
        <li v-for="(screenshot, index) in submission.screenshots" :key="screenshot" class="shrink-0">
          <a :href="screenshot" target="_blank" rel="noopener" class="block rounded-2xl focus-ring">
            <img
              :src="screenshot"
              :alt="t('competition.screenshot', { name: submission.name, number: index + 1 })"
              class="h-64 w-auto max-w-[75vw] rounded-2xl border border-[var(--border-default)] object-contain sm:h-80"
              loading="lazy"
              decoding="async"
            >
          </a>
        </li>
      </ul>
    </article>
  </section>
</template>
