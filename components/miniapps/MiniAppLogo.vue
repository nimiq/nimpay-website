<script setup lang="ts">
import { getFaviconUrl } from '~~/utils/deeplink'

type LogoStage = 'logo' | 'favicon' | 'placeholder'

const props = defineProps<{ logo: string, url: string, name: string }>()

const initialStage = (): LogoStage => props.logo ? 'logo' : 'favicon'
const stage = ref<LogoStage>(initialStage())

watch([() => props.logo, () => props.url], () => {
  stage.value = initialStage()
})

const src = computed(() => {
  if (stage.value === 'logo') return props.logo
  if (stage.value === 'favicon') return getFaviconUrl(props.url)
  return ''
})

function onError() {
  if (stage.value === 'logo') stage.value = 'favicon'
  else if (stage.value === 'favicon') stage.value = 'placeholder'
}

const img = useTemplateRef<HTMLImageElement>('img')
onMounted(() => {
  if (img.value?.complete && img.value.naturalWidth === 0) img.value.decode().catch(onError)
})
</script>

<template>
  <div class="grid place-items-center overflow-hidden flex-shrink-0">
    <img v-if="src" ref="img" :src="src" :alt="`${name} logo`" class="w-full h-full object-contain" loading="lazy" @error="onError">
    <div v-else class="text-[28px] font-bold text-[var(--catalog-navy)]" aria-hidden="true">
      {{ name.slice(0, 1) }}
    </div>
  </div>
</template>
