<script setup lang="ts">
import type { MiniAppMedia, MiniAppMediaSlot } from '~~/shared/miniAppMedia'
import { MAX_IMAGE_BYTES, MAX_MEDIA_DESCRIPTION, MAX_SCREENSHOTS, MINI_APP_MEDIA_DIMENSIONS, miniAppImageExtension } from '~~/shared/miniAppMedia'

defineProps<{ fieldClass: string, labelClass: string, disabled: boolean }>()
const media = defineModel<MiniAppMedia>({ required: true })
const pending = defineModel<boolean>('pending', { required: true })
const { t } = useI18n()
const slots = Object.keys(MINI_APP_MEDIA_DIMENSIONS) as MiniAppMediaSlot[]
const names = reactive<Record<MiniAppMediaSlot, string[]>>({ cover: [], wide: [], screenshots: [] })
const errors = reactive<Record<MiniAppMediaSlot, string>>({ cover: '', wide: '', screenshots: '' })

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
  <div class="flex flex-col gap-5">
    <div class="flex flex-col gap-2">
      <label for="submit-full-description" :class="labelClass">
        {{ t('submit.media.description') }}
      </label>
      <textarea
        id="submit-full-description"
        :value="media.description"
        :maxlength="MAX_MEDIA_DESCRIPTION"
        :disabled="disabled"
        rows="4"
        class="resize-y" :class="[fieldClass]"
        @input="media = { ...media, description: ($event.target as HTMLTextAreaElement).value }"
      />
    </div>

    <div v-for="slot in slots" :key="slot" class="min-w-0 flex flex-col gap-2">
      <label :for="`submit-${slot}`" :class="labelClass">
        {{ t(`submit.media.${slot}`) }}
      </label>
      <p :id="`submit-${slot}-hint`" class="m-0 text-xs text-tertiary">
        {{ t('submit.media.format', MINI_APP_MEDIA_DIMENSIONS[slot]) }}
        <template v-if="slot === 'screenshots'">
          {{ t('submit.media.upTo', { count: MAX_SCREENSHOTS }) }}
        </template>
      </p>
      <input
        :id="`submit-${slot}`"
        type="file"
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        :multiple="slot === 'screenshots'"
        :disabled="pending || disabled"
        :aria-describedby="`submit-${slot}-hint`"
        class="w-full text-sm text-secondary file:mr-3 file:rounded-xl file:border-0 file:bg-[var(--surface-2)] file:px-3 file:py-2 file:text-inherit file:font-bold focus-ring"
        @change="selectImages(slot, $event)"
      >
      <div v-if="names[slot].length" class="flex flex-wrap items-center gap-3 text-xs">
        <span class="min-w-0 break-all text-secondary">{{ names[slot].join(', ') }}</span>
        <button type="button" class="border-none bg-transparent p-0 text-xs text-tertiary cursor-pointer focus-ring" :disabled="pending || disabled" @click="removeImages(slot)">
          {{ t('submit.upload.remove') }}
        </button>
      </div>
      <p v-if="errors[slot]" role="alert" class="m-0 text-sm text-[var(--colors-red,#d94432)]">
        {{ errors[slot] }}
      </p>
    </div>
  </div>
</template>
