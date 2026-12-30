<script setup lang="ts">
import type { MiniAppMedia, MiniAppMediaSlot } from '~~/shared/miniAppMedia'
import { MAX_IMAGE_BYTES, MAX_MEDIA_DESCRIPTION, MAX_SCREENSHOTS, MINI_APP_MEDIA_DIMENSIONS, miniAppImageExtension } from '~~/shared/miniAppMedia'

defineProps<{ disabled: boolean }>()
const media = defineModel<MiniAppMedia>({ required: true })
const pending = defineModel<boolean>('pending', { required: true })
const { t } = useI18n()
const slots = Object.keys(MINI_APP_MEDIA_DIMENSIONS) as MiniAppMediaSlot[]
const names = reactive<Record<MiniAppMediaSlot, string[]>>({ cover: [], wide: [], screenshots: [] })
const errors = reactive<Record<MiniAppMediaSlot, string>>({ cover: '', wide: '', screenshots: '' })

function hintFor(slot: MiniAppMediaSlot) {
  const format = t('submit.media.format', MINI_APP_MEDIA_DIMENSIONS[slot])
  return slot === 'screenshots' ? `${format} ${t('submit.media.upTo', { count: MAX_SCREENSHOTS })}` : format
}

function encodeImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => {
      const result = String(reader.result)
      resolve(result.slice(result.indexOf(',') + 1))
    }
    reader.readAsDataURL(file)
  })
}

async function selectImages(slot: MiniAppMediaSlot, event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''
  if (!files.length)
    return

  const limit = slot === 'screenshots' ? MAX_SCREENSHOTS : 1
  if (files.length > limit) {
    errors[slot] = t('submit.media.count', { count: limit })
    return
  }

  errors[slot] = ''
  pending.value = true
  try {
    const images = await Promise.all(files.map(async (file) => {
      if (file.size > MAX_IMAGE_BYTES)
        throw new Error('Image exceeds the upload limit')
      miniAppImageExtension(new Uint8Array(await file.arrayBuffer()), slot)
      return encodeImage(file)
    }))
    media.value = { ...media.value, [slot]: slot === 'screenshots' ? images : images[0] }
    names[slot] = files.map(file => file.name)
  }
  catch {
    errors[slot] = t('submit.media.invalid')
  }
  finally {
    pending.value = false
  }
}

function removeImages(slot: MiniAppMediaSlot) {
  media.value = { ...media.value, [slot]: undefined }
  names[slot] = []
  errors[slot] = ''
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <FormField id="submit-full-description" :label="t('submit.media.description')" optional>
      <textarea
        id="submit-full-description"
        :value="media.description"
        :maxlength="MAX_MEDIA_DESCRIPTION"
        :disabled="disabled"
        rows="4"
        class="form-control resize-y"
        @input="media = { ...media, description: ($event.target as HTMLTextAreaElement).value }"
      />
    </FormField>

    <FormField v-for="slot in slots" :id="`submit-${slot}`" :key="slot" :label="t(`submit.media.${slot}`)" :hint="hintFor(slot)" :error="errors[slot]">
      <input
        :id="`submit-${slot}`"
        type="file"
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        :multiple="slot === 'screenshots'"
        :disabled="pending || disabled"
        :aria-describedby="`submit-${slot}-hint`"
        class="w-full rounded-full text-sm text-secondary file:mr-3 file:h-11 file:cursor-pointer file:rounded-full file:border-0 file:bg-[var(--surface-3)] file:px-5 file:text-[15px] file:text-[var(--catalog-sky)] file:font-bold focus-ring"
        @change="selectImages(slot, $event)"
      >
      <div v-if="names[slot].length" class="flex flex-wrap items-center gap-3 text-sm">
        <span class="min-w-0 break-all text-secondary">{{ names[slot].join(', ') }}</span>
        <button type="button" class="cursor-pointer rounded border-none bg-transparent p-0 text-sm font-bold text-[var(--catalog-sky)] hover:underline focus-ring" :disabled="pending || disabled" @click="removeImages(slot)">
          {{ t('submit.upload.remove') }}
        </button>
      </div>
    </FormField>
  </div>
</template>
