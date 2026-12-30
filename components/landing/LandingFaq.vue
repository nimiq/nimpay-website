<script setup lang="ts">
import { AccordionContent, AccordionHeader, AccordionItem, AccordionRoot, AccordionTrigger } from 'reka-ui'

const FAQ_KEYS = ['cost', 'custody', 'where', 'currencies', 'miniapps', 'account'] as const

const { t } = useI18n()
</script>

<template>
  <section class="grid items-start gap-3 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-22">
    <h2 class="section-title lg:pt-4">
      {{ t('landing.faq.title') }}
    </h2>
    <AccordionRoot type="single" collapsible>
      <AccordionItem v-for="key in FAQ_KEYS" :key="key" :value="key" class="border-b border-[var(--border-subtle)]">
        <AccordionHeader as="h3" class="m-0">
          <AccordionTrigger class="faq-trigger focus-ring">
            {{ t(`landing.faq.items.${key}.q`) }}
            <CatalogIcon name="down" class="faq-chevron text-xl text-tertiary" />
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionContent class="faq-content overflow-hidden">
          <p class="m-0 max-w-[68ch] pb-5 text-[15px] leading-relaxed text-secondary lg:text-base">
            {{ t(`landing.faq.items.${key}.a`) }}
          </p>
        </AccordionContent>
      </AccordionItem>
    </AccordionRoot>
  </section>
</template>

<style scoped>
.faq-trigger {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--heading-contrast);
  font: inherit;
  font-size: 17px;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}

.faq-trigger:hover {
  color: var(--catalog-sky);
}

.faq-chevron {
  transition: transform 0.2s cubic-bezier(0.2, 0, 0, 1);
}

.faq-trigger[data-state='open'] .faq-chevron {
  transform: rotate(180deg);
}

@media (prefers-reduced-motion: reduce) {
  .faq-chevron {
    transition: none;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .faq-content[data-state='open'] {
    animation: faq-open 0.26s cubic-bezier(0.2, 0, 0, 1);
  }

  .faq-content[data-state='closed'] {
    animation: faq-close 0.18s cubic-bezier(0.2, 0, 0, 1) forwards;
  }
}

@keyframes faq-open {
  from { height: 0; opacity: 0; }
  to { height: var(--reka-accordion-content-height); }
}

@keyframes faq-close {
  from { height: var(--reka-accordion-content-height); }
  to { height: 0; opacity: 0; }
}
</style>
