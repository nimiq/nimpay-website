<script setup lang="ts">
defineProps<{ label: string, busyLabel: string, isBusy: boolean, disabled: boolean }>()
</script>

<template>
  <button type="submit" :disabled="disabled" class="btn-primary w-full sm:self-start sm:w-auto sm:min-w-64 focus-ring">
    <svg v-if="isBusy" viewBox="0 0 24 24" class="h-5 w-5 animate-spin" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.5" stroke-opacity="0.3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
    </svg>
    {{ isBusy ? busyLabel : label }}
  </button>
</template>
