<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
const localePath = useLocalePath()

// error.vue renders outside app.vue, so the theme attribute must be applied here too
const { mode } = useTheme()
useHead({ htmlAttrs: { 'data-theme': () => mode.value ?? undefined } })

const isNotFound = computed(() => props.error.statusCode === 404)
const errorKind = computed(() => isNotFound.value ? 'NOT_FOUND' : 'INTERNAL_ERROR')

function handleClearError() {
  clearError({ redirect: localePath('/miniapps') })
}
</script>

<template>
  <NuxtLayout>
    <PageHero :title="isNotFound ? t('error.notFoundTitle') : t('error.genericTitle')" :lede="isNotFound ? t('error.notFoundBody') : (error.message || t('error.genericBody'))" centered class="error">
      <template #mark>
        <BrokenHex />
        <p class="m-0 font-mono text-[13px] text-white/75">
          ERR / {{ error.statusCode }} / {{ errorKind }}
        </p>
      </template>
      <div class="mt-3 flex flex-wrap items-center justify-center gap-3">
        <button type="button" class="btn-primary focus-ring" @click="handleClearError">
          {{ t('error.backToDirectory') }}
        </button>
        <a href="https://github.com/nimiq/awesome" target="_blank" rel="noopener" class="inline-flex h-13 items-center gap-2 rounded-full bg-white/15 px-6 text-[17px] font-bold !text-white no-underline transition-colors duration-200 hover:bg-white/25 focus-ring">
          {{ t('error.submitApp') }}
          <CatalogIcon name="external" />
        </a>
      </div>
    </PageHero>
  </NuxtLayout>
</template>

<style scoped>
.error {
  min-height: calc(100svh - var(--site-header-height));
  justify-content: center;
}
</style>
