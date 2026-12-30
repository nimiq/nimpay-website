<script setup lang="ts">
defineProps<{ id: string, label: string, optional?: boolean, hint?: string, error?: string }>()

const { t } = useI18n()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-2">
    <label :for="id" class="flex items-baseline justify-between gap-3 text-[15px] font-bold text-[var(--heading-contrast)]">
      <span>{{ label }} <span v-if="optional" class="font-normal text-tertiary">{{ t('submit.optional') }}</span></span>
      <slot name="counter" />
    </label>
    <slot />
    <p v-if="hint" :id="`${id}-hint`" class="m-0 text-[13px] leading-snug text-tertiary">
      {{ hint }}
    </p>
    <p v-if="error" role="alert" class="m-0 text-sm font-semibold text-[var(--form-error)]">
      {{ error }}
    </p>
  </div>
</template>
