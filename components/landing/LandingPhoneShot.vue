<script setup lang="ts">
defineProps<{
  src: string
  alt: string
  width: number
  height: number
  eager?: boolean
}>()
</script>

<template>
  <div class="phone">
    <img
      :src="src"
      :alt="alt"
      :width="width"
      :height="height"
      class="screen"
      :loading="eager ? 'eager' : 'lazy'"
      :decoding="eager ? undefined : 'async'"
    >
  </div>
</template>

<style scoped>
.phone {
  width: var(--phone-width);
  padding: calc(var(--phone-width) * 0.032);
  border-radius: calc(var(--phone-width) * 0.155);
  background: #0c0f24;
  box-shadow: 0 24px 48px -16px rgb(31 35 72 / 0.55);
}

.screen {
  display: block;
  width: 100%;
  height: auto;
  border-radius: calc(var(--phone-width) * 0.125);
}
</style>
