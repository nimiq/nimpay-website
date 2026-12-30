<script setup lang="ts">
import type { MiniAppMedia } from '~~/shared/miniAppMedia'
import type { MiniAppCategory, MiniAppType, SubmitPayload } from '~~/shared/submit'
import { MAX_DESCRIPTION_LENGTH, MAX_LOGO_BYTES, MINI_APP_CATEGORIES, SUBMIT_CONFIRMATION } from '~~/shared/submit'

const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()

// The session stores identity only; repo writes use the GitHub App installation.
const { loggedIn, user, clear } = useUserSession()

useSeoMeta({
  title: () => t('submit.title'),
  description: () => t('submit.body'),
  ogTitle: () => t('submit.title'),
  ogDescription: () => clampDescription(t('submit.body')),
  // Runtime form (prerender:false) — use the static brand image, not a
  // build-time generated card.
  ogImage: '/og-default.png',
})

const form = reactive({
  name: '',
  url: '',
  type: '' as '' | MiniAppType,
  category: '' as '' | MiniAppCategory,
  description: '',
  source: '',
  confirmation: false,
  company: '', // honeypot
})

const logo = ref<{ svg: string, name: string, preview: string } | null>(null)
const logoError = ref('')
const media = shallowRef<MiniAppMedia>({})
const mediaPending = shallowRef(false)

const turnstileToken = ref('')
const status = ref<'idle' | 'submitting' | 'error' | 'success'>('idle')
const errorMessage = ref('')
const prUrl = ref('')

const authNotice = ref(route.query.error === 'oauth' ? t('submit.auth.oauthError') : '')

const descriptionLength = computed(() => form.description.trim().length)
const descriptionOver = computed(() => descriptionLength.value > MAX_DESCRIPTION_LENGTH)

const previewType = computed(() => form.type || null)

const canSubmit = computed(() => Boolean(
  form.name.trim()
  && form.url.trim().startsWith('https://')
  && form.type
  && form.category
  && form.description.trim()
  && !descriptionOver.value
  && form.confirmation
  && turnstileToken.value
  && !mediaPending.value
  && status.value !== 'submitting',
))

function onLogoChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  logoError.value = ''
  if (!file) return
  if (file.type !== 'image/svg+xml' && !file.name.toLowerCase().endsWith('.svg')) {
    logoError.value = t('submit.upload.invalid')
    input.value = ''
    return
  }
  if (file.size > MAX_LOGO_BYTES) {
    logoError.value = t('submit.upload.tooLarge')
    input.value = ''
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    if (logo.value) URL.revokeObjectURL(logo.value.preview)
    logo.value = { svg: String(reader.result ?? ''), name: file.name, preview: URL.createObjectURL(file) }
  }
  reader.readAsText(file)
}

function removeLogo() {
  logoError.value = ''
  if (logo.value) {
    URL.revokeObjectURL(logo.value.preview)
    logo.value = null
  }
}

onBeforeUnmount(() => {
  if (logo.value) URL.revokeObjectURL(logo.value.preview)
})

async function onSubmit() {
  if (!canSubmit.value) return
  status.value = 'submitting'
  errorMessage.value = ''

  const payload: SubmitPayload = {
    name: form.name.trim(),
    url: form.url.trim(),
    type: form.type as MiniAppType,
    category: form.category as MiniAppCategory,
    description: form.description.trim(),
    source: form.source.trim() || undefined,
    logoSvg: logo.value?.svg || undefined,
    media: media.value,
    confirmation: true,
    turnstileToken: turnstileToken.value,
    company: form.company,
  }

  try {
    const res = await $fetch<{ url: string }>('/api/submit-app', { method: 'POST', body: payload })
    prUrl.value = res.url
    changeView('swap', () => { status.value = 'success' })
  }
  catch (err) {
    if ((err as { statusCode?: number })?.statusCode === 401) {
      await clear()
      authNotice.value = t('submit.auth.sessionExpired')
      status.value = 'idle'
      return
    }
    status.value = 'error'
    errorMessage.value = (err as { statusMessage?: string })?.statusMessage || t('submit.error')
  }
}
</script>

<template>
  <article>
    <PageHero :title="t('submit.title')" :lede="t('submit.body')" :back="{ to: localePath('/miniapps'), label: t('submit.backToApps') }" />

    <PageSheet>
      <div class="columns">
        <div class="flex min-w-0 flex-col gap-8 lg:gap-10">
          <CompetitionNotice />

          <FormSuccess
            v-if="status === 'success'" :title="t('submit.successTitle')" :body="t('submit.successBody')"
            :result="{ href: prUrl, label: t('submit.viewPr') }" :back="{ to: localePath('/miniapps'), label: t('submit.backToApps') }"
          >
            <p role="note" class="m-0 mt-4 max-w-[52ch] text-sm leading-normal text-tertiary">
              {{ t('submit.watchPrBody') }}
            </p>
          </FormSuccess>

          <section v-else-if="!loggedIn" class="flex flex-col items-start gap-3">
            <h2 class="section-title">
              {{ t('submit.auth.gateTitle') }}
            </h2>
            <p class="m-0 max-w-[60ch] text-base leading-relaxed text-secondary">
              {{ t('submit.auth.gateBody') }}
            </p>
            <p v-if="authNotice" role="alert" class="m-0 font-semibold text-[var(--form-error)]">
              {{ authNotice }}
            </p>
            <a href="/api/auth/github" class="btn-primary mt-3 w-full sm:w-auto focus-ring">
              <svg viewBox="0 0 24 24" class="h-5 w-5" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.78 2.73 1.27 3.4.97.1-.75.4-1.27.73-1.56-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
              </svg>
              {{ t('submit.auth.continue') }}
            </a>
            <p class="m-0 mt-2 flex max-w-[60ch] items-start gap-2 text-sm leading-normal text-tertiary">
              <CatalogIcon name="lock" class="mt-0.5 text-base" />
              {{ t('submit.auth.perms') }}
            </p>
          </section>

          <form v-else class="flex flex-col gap-6" novalidate @submit.prevent="onSubmit">
            <div class="flex items-center justify-between gap-3">
              <span class="flex min-w-0 items-center gap-2.5">
                <img :src="user?.avatarUrl" alt="" referrerpolicy="no-referrer" class="h-8 w-8 shrink-0 rounded-full bg-[var(--surface-2)]">
                <span class="truncate text-[15px] font-bold text-secondary">{{ t('submit.auth.signedInAs', { handle: `@${user?.login}` }) }}</span>
              </span>
              <button type="button" class="shrink-0 cursor-pointer rounded border-none bg-transparent px-1 text-[15px] font-bold text-[var(--catalog-sky)] hover:underline focus-ring" @click="clear()">
                {{ t('submit.auth.signOut') }}
              </button>
            </div>

            <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <FormField id="submit-name" :label="t('submit.fields.name')" class="sm:col-span-2">
                <input id="submit-name" v-model="form.name" type="text" :placeholder="t('submit.placeholders.name')" class="form-control" required>
              </FormField>

              <FormField id="submit-type" :label="t('submit.fields.type')">
                <FormSelect id="submit-type" v-model="form.type" required>
                  <option value="" disabled>
                    {{ t('submit.choose') }}
                  </option>
                  <option value="nimiq">
                    {{ t('submit.types.nimiq') }}
                  </option>
                  <option value="evm">
                    {{ t('submit.types.evm') }}
                  </option>
                </FormSelect>
              </FormField>

              <FormField id="submit-category" :label="t('submit.fields.category')" :hint="t('submit.categoryHint')">
                <FormSelect id="submit-category" v-model="form.category" aria-describedby="submit-category-hint" required>
                  <option value="" disabled>
                    {{ t('submit.chooseCategory') }}
                  </option>
                  <option v-for="categoryOption in MINI_APP_CATEGORIES" :key="categoryOption" :value="categoryOption">
                    {{ t(`categories.${categoryOption}`) }}
                  </option>
                </FormSelect>
              </FormField>

              <FormField id="submit-url" :label="t('submit.fields.url')" class="sm:col-span-2">
                <input id="submit-url" v-model="form.url" type="url" inputmode="url" :placeholder="t('submit.placeholders.url')" class="form-control" required>
              </FormField>

              <FormField id="submit-description" :label="t('submit.fields.description')" class="sm:col-span-2">
                <template #counter>
                  <span class="text-[13px] tabular-nums" :class="descriptionOver ? 'text-[var(--form-error)]' : 'text-tertiary'">
                    {{ t('submit.descriptionHint', { count: descriptionLength }) }}
                  </span>
                </template>
                <textarea id="submit-description" v-model="form.description" rows="3" :placeholder="t('submit.placeholders.description')" class="form-control resize-y" required />
              </FormField>

              <FormField id="submit-source" :label="t('submit.fields.source')" optional>
                <input id="submit-source" v-model="form.source" type="url" inputmode="url" :placeholder="t('submit.placeholders.source')" class="form-control">
              </FormField>

              <FormField id="submit-developer" :label="t('submit.fields.developer')" :hint="t('submit.auth.lockedHint')">
                <div class="relative">
                  <input id="submit-developer" :value="`@${user?.login}`" type="text" readonly tabindex="-1" class="form-control cursor-not-allowed bg-[var(--surface-3)] pr-11 text-tertiary" aria-describedby="submit-developer-hint">
                  <CatalogIcon name="lock" class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg text-tertiary" />
                </div>
              </FormField>
            </div>

            <div class="flex flex-col gap-3">
              <h2 class="m-0 text-[15px] font-bold text-[var(--heading-contrast)]">
                {{ t('submit.visuals') }}
                <span class="font-normal text-tertiary">{{ t('submit.optional') }}</span>
              </h2>

              <div v-if="logo" class="flex items-center gap-3.5 rounded-2xl bg-[var(--surface-1)] p-3.5 shadow-[var(--catalog-row-shadow)]">
                <img :src="logo.preview" alt="" class="h-14 w-14 shrink-0 rounded-2xl bg-white object-contain">
                <span class="min-w-0 flex-1 truncate font-bold text-[var(--heading-contrast)]">{{ logo.name }}</span>
                <button type="button" class="btn-quiet focus-ring" @click="removeLogo">
                  {{ t('submit.upload.remove') }}
                </button>
              </div>

              <label v-else class="grid min-h-40 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-[var(--border-strong)] p-6 text-center transition-colors duration-200 hover:border-[var(--catalog-sky)] focus-within:border-[var(--catalog-sky)]">
                <span class="flex flex-col items-center gap-1">
                  <CatalogIcon name="plus" class="mb-1 text-3xl text-[var(--catalog-sky)]" />
                  <strong class="text-[var(--heading-contrast)]">{{ t('submit.upload.title') }}</strong>
                  <span class="text-sm text-tertiary">{{ t('submit.upload.body') }}</span>
                </span>
                <input type="file" accept="image/svg+xml,.svg" class="sr-only" @change="onLogoChange">
              </label>

              <p v-if="logoError" role="alert" class="m-0 text-sm font-semibold text-[var(--form-error)]">
                {{ logoError }}
              </p>

              <MiniAppSubmitMedia v-model="media" v-model:pending="mediaPending" :disabled="status === 'submitting'" class="mt-2" />
            </div>

            <!-- Honeypot: hidden from users, catches bots -->
            <div class="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
              <label for="submit-company">Company</label>
              <input id="submit-company" v-model="form.company" type="text" tabindex="-1" autocomplete="off">
            </div>

            <!-- Mobile-only live preview: sits before the confirm/captcha/submit block (desktop keeps it in the sticky aside). -->
            <MiniAppSubmitPreview
              class="lg:hidden"
              :logo="logo?.preview ?? ''"
              :url="form.url"
              :name="form.name"
              :type="previewType"
              :description="form.description"
            />

            <label class="flex cursor-pointer items-start gap-3">
              <input v-model="form.confirmation" type="checkbox" class="mt-0.5 h-5 w-5 shrink-0 rounded accent-[var(--catalog-sky-fill)] focus-ring" required>
              <span class="text-sm leading-normal text-secondary">{{ SUBMIT_CONFIRMATION }}</span>
            </label>

            <NuxtTurnstile v-model="turnstileToken" />

            <p v-if="status === 'error'" role="alert" class="m-0 font-semibold text-[var(--form-error)]">
              {{ errorMessage }}
            </p>

            <FormSubmit :label="t('submit.submit')" :busy-label="t('submit.submitting')" :is-busy="status === 'submitting'" :disabled="!canSubmit" />
          </form>
        </div>

        <aside class="aside">
          <!-- Desktop preview lives in the sticky aside once signed in; on mobile it renders inside the form. Hidden in the signed-out gate (no form data yet). -->
          <MiniAppSubmitPreview
            v-if="loggedIn"
            class="max-lg:hidden"
            :logo="logo?.preview ?? ''"
            :url="form.url"
            :name="form.name"
            :type="previewType"
            :description="form.description"
          />
          <section class="flex flex-col gap-2">
            <h2 class="m-0 text-xl font-extrabold tracking-[-0.01em] text-[var(--heading-contrast)]">
              {{ t('submit.tipTitle') }}
            </h2>
            <p class="m-0 border-b border-[var(--border-subtle)] pb-3 text-[15px] leading-relaxed text-secondary">
              {{ t('submit.tipBody') }}
            </p>
            <p class="m-0 pt-1 text-[15px] leading-relaxed text-secondary">
              {{ t('submit.watchPrBody') }}
            </p>
          </section>
        </aside>
      </div>
    </PageSheet>
  </article>
</template>

<style scoped>
.columns,
.aside {
  display: flex;
  flex-direction: column;
  gap: 36px;
}

@media (min-width: 1024px) {
  .columns {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;
    gap: 88px;
    align-items: start;
  }

  .aside {
    position: sticky;
    top: calc(var(--site-header-height) + 32px);
  }
}
</style>
