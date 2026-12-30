<script setup lang="ts">
import { getFaviconUrl } from '~~/utils/deeplink'

type LogoStage = 'logo' | 'favicon' | 'placeholder'
type LogoSize = 'sm' | 'lg'

const props = defineProps<{ logo: string, url: string, name: string, size?: LogoSize }>()

const SIZE_CLASSES: Record<LogoSize, string> = {
  sm: 'w-14 h-14 rounded-[14px] bg-[var(--surface-2)]',
  lg: 'w-20 h-20 rounded-3xl bg-[var(--surface-2)] sm:w-28 sm:h-28',
}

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
  <div class="grid place-items-center overflow-hidden flex-shrink-0" :class="size && SIZE_CLASSES[size]">
    <img v-if="src" ref="img" :src="src" :alt="`${name} logo`" class="w-full h-full object-contain" loading="lazy" @error="onError">
    <div v-else class="font-bold" :class="[size ? 'text-[var(--text-muted)]' : 'text-[var(--catalog-navy)]', size === 'lg' ? 'text-[44px]' : 'text-[28px]']" aria-hidden="true">
      {{ name.slice(0, 1) }}
    </div>
  </div>
</template>
