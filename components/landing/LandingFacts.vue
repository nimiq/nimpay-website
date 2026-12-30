<script setup lang="ts">
const props = defineProps<{ count: number }>()

const { t } = useI18n()

const facts = computed(() => [
  t('landing.facts.free'),
  t('landing.facts.selfCustodial'),
  t('landing.facts.instant'),
  ...props.count ? [t('landing.facts.miniApps', { count: props.count })] : [],
  t('landing.facts.currencies'),
  t('landing.facts.acceptance'),
])
</script>

<template>
  <ul class="facts">
    <li v-for="fact in facts" :key="fact" class="fact">
      {{ fact }}
    </li>
  </ul>
</template>

<style scoped>
.facts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 0;
  margin: 0;
  padding: 14px 8px;
  border-radius: 16px;
  background: var(--surface-1);
  box-shadow: var(--catalog-card-shadow);
  list-style: none;
}

.fact {
  padding: 4px 14px;
  color: var(--heading-contrast);
  font-size: 15px;
  font-weight: 700;
  text-align: center;
}

@media (min-width: 1280px) {
  .facts {
    flex-wrap: nowrap;
    padding: 20px 8px;
  }

  .fact {
    flex: 1 1 auto;
    font-size: 16px;
  }

  .fact + .fact {
    border-left: 1px solid var(--border-subtle);
  }
}
</style>
