<script setup lang="ts" generic="T extends string">
const props = defineProps<{
  options: { value: T | null, label: string, count?: number }[]
  label: string
  look: 'chips' | 'switch'
}>()
const model = defineModel<T | null>({ required: true })

const rail = useTemplateRef<HTMLElement>('rail')

function revealChoice() {
  const choice = rail.value?.querySelector<HTMLElement>('[aria-pressed="true"]')
  if (!rail.value || !choice)
    return
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
  rail.value.scrollTo({ left: choice.offsetLeft - (rail.value.clientWidth - choice.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' })
}

onMounted(revealChoice)
watch([model, () => props.options], revealChoice, { flush: 'post' })
</script>

<template>
  <div ref="rail" role="group" :aria-label="label" class="scrollbar-none" :class="look">
    <button
      v-for="option in options" :key="option.value ?? 'all'"
      type="button" :aria-pressed="model === option.value" class="choice"
      @click="model = option.value"
    >
      {{ option.label }}
      <small v-if="option.count !== undefined">{{ option.count }}</small>
    </button>
  </div>
</template>

<style scoped>
.chips,
.switch {
  position: relative;
  display: flex;
  overflow-x: auto;
}

.chips {
  gap: 10px;
  margin: 0 calc(-1 * var(--catalog-gutter));
  padding: 3px var(--catalog-gutter);
  scroll-padding-inline: var(--catalog-gutter);
}

.switch {
  max-width: 100%;
  padding: 4px;
  border-radius: 999px;
  background: var(--surface-3);
}

.choice {
  flex: none;
  border: none;
  border-radius: 999px;
  color: var(--heading-contrast);
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease-out, color 0.2s ease-out, box-shadow 0.2s ease-out;
}

.choice:focus-visible {
  outline: 2px solid var(--colors-orange-1100);
  outline-offset: -2px;
}

.choice small {
  margin-left: 2px;
  font-size: inherit;
  font-weight: 600;
  opacity: 0.72;
}

.chips .choice {
  padding: 9px 16px;
  background: var(--surface-3);
}

.chips .choice:hover {
  background: var(--border-default);
}

.chips .choice[aria-pressed='true'] {
  background: light-dark(var(--catalog-navy), #f4f4f8);
  color: light-dark(#ffffff, var(--catalog-navy));
}

.switch .choice {
  flex: 1 0 auto;
  height: 38px;
  padding: 0 14px;
  background: transparent;
  color: var(--text-secondary);
}

.switch .choice:hover {
  color: var(--heading-contrast);
}

.switch .choice[aria-pressed='true'] {
  background: light-dark(#ffffff, #3a3f70);
  box-shadow: 0 1px 4px rgb(31 35 72 / 0.16);
  color: var(--heading-contrast);
}
</style>
