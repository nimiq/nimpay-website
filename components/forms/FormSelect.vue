<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const model = defineModel<string>({ required: true })
</script>

<template>
  <div class="relative">
    <select v-model="model" v-bind="$attrs" class="form-control cursor-pointer appearance-none pr-11">
      <slot />
    </select>
    <CatalogIcon name="down" class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xl text-tertiary" />
  </div>
</template>
