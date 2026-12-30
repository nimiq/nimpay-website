<script setup lang="ts">
import type { CatalogApp } from '~/utils/miniAppCatalog'

const props = defineProps<{ app: Pick<CatalogApp, 'art' | 'logo' | 'name'>, look?: 'bleed' | 'raised', eager?: boolean }>()

const failed = shallowRef<string[]>([])
const src = computed(() => [props.app.art, props.app.logo].find(url => url && !failed.value.includes(url)))
const isLogo = computed(() => src.value === props.app.logo)

function onError() {
  if (src.value)
    failed.value = [...failed.value, src.value]
}

const image = useTemplateRef('image')
onMounted(() => {
  if (image.value?.complete && image.value.naturalWidth === 0)
    image.value.decode().catch(onError)
})
</script>

<template>
  <img
    v-if="src"
    ref="image"
    :src="src"
    alt=""
    :class="look"
    :data-logo="isLogo || undefined"
    :loading="eager ? 'eager' : 'lazy'"
    :fetchpriority="eager ? 'high' : undefined"
    decoding="async"
    @error="onError"
  >
  <div v-else class="grid place-items-center bg-[var(--catalog-navy)] text-5xl font-black text-white/60" :class="look" aria-hidden="true">
    {{ app.name.slice(0, 1) }}
  </div>
</template>

<style scoped>
.bleed {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s cubic-bezier(0.2, 0, 0, 1);
}

.raised {
  margin-bottom: 10px;
  border-radius: 16px;
  object-fit: cover;
  box-shadow: var(--catalog-art-shadow);
  transition: transform 0.35s cubic-bezier(0.2, 0, 0, 1);
}

img.raised {
  background: #ffffff;
}

a:hover > .raised {
  transform: translateY(-4px);
}

.bleed[data-logo],
.raised[data-logo] {
  object-fit: contain;
}

@media (prefers-reduced-motion: reduce) {
  .bleed,
  .raised {
    transition: none;
  }
}
</style>
