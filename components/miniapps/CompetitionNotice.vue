<script setup lang="ts">
// Redirect people looking for the Mini Apps Competition entry form.
const { t } = useI18n()

const COMPETITION_URL = 'https://miniappscompetition.com/submit'
</script>

<template>
  <aside class="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-[var(--surface-1)] p-4 shadow-[var(--catalog-row-shadow)]">
    <div class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--catalog-sky-fill)] text-2xl text-white">
      <CatalogIcon name="trophy" />
    </div>
    <div class="min-w-0 flex-[1_1_220px]">
      <p class="m-0 font-bold text-[var(--heading-contrast)]">
        {{ t('submit.competition.title') }}
      </p>
      <p class="m-0 mt-0.5 text-sm leading-normal text-secondary">
        {{ t('submit.competition.body') }}
      </p>
    </div>
    <a :href="COMPETITION_URL" target="_blank" rel="noopener" class="btn-quiet focus-ring">
      {{ t('submit.competition.cta') }}
      <CatalogIcon name="external" />
    </a>
  </aside>
</template>
