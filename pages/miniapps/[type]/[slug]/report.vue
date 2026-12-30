<script setup lang="ts">
import type { ReportPayload } from '~~/shared/report'
import { findMiniApp, isMiniAppType } from '~~/server/utils/miniapps'
import { REPORT_CATEGORIES, REPORT_CONFIRMATION, REPORT_SEVERITIES } from '~~/shared/report'

const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const { vtDetailStyle } = useMiniAppViewTransition()
const { data: apps } = await useMiniApps()

const typeParam = String(route.params.type ?? '')
const slugParam = String(route.params.slug ?? '')

if (!isMiniAppType(typeParam)) {
  throw createError({ statusCode: 404, statusMessage: 'Unknown mini app type', fatal: true })
}

const app = computed(() => findMiniApp(apps.value, typeParam, slugParam))

if (!app.value) {
  throw createError({ statusCode: 404, statusMessage: 'Mini app not found', fatal: true })
}

const detailPath = computed(() => localePath(`/miniapps/${typeParam}/${slugParam}`))

useSeoMeta({
  title: () => `${t('report.title')} · ${app.value!.name}`,
  robots: 'noindex',
})

const form = reactive({
  target: app.value.url,
  category: '',
  summary: '',
  evidence: '',
  severity: '',
  contact: '',
  confirmation: false,
  company: '', // honeypot
})

const turnstileToken = ref('')
const status = ref<'idle' | 'submitting' | 'error' | 'success'>('idle')
const errorMessage = ref('')
const issueUrl = ref('')

const canSubmit = computed(() =>
  form.target.trim()
  && form.category
  && form.summary.trim()
  && form.severity
  && form.confirmation
  && turnstileToken.value
  && status.value !== 'submitting',
)

async function onSubmit() {
  if (!canSubmit.value) return
  status.value = 'submitting'
  errorMessage.value = ''

  const payload: ReportPayload = {
    appName: app.value!.name,
    appType: typeParam,
    appSlug: slugParam,
    target: form.target.trim(),
    category: form.category as ReportPayload['category'],
    summary: form.summary.trim(),
    evidence: form.evidence.trim() || undefined,
    severity: form.severity as ReportPayload['severity'],
    contact: form.contact.trim() || undefined,
    confirmation: true,
    turnstileToken: turnstileToken.value,
    company: form.company,
  }

  try {
    const res = await $fetch<{ url: string }>('/api/report', { method: 'POST', body: payload })
    issueUrl.value = res.url
    changeView('swap', () => { status.value = 'success' })
  }
  catch {
    status.value = 'error'
    errorMessage.value = t('report.error')
  }
}
</script>

<template>
  <article v-if="app">
    <PageHero :title="t('report.title')" :lede="t('report.description')" :back="{ to: detailPath, label: app.name }">
      <template #mark>
        <div class="flex items-center gap-3.5">
          <MiniAppLogo :logo="app.logo" :url="app.url" :name="app.name" class="h-14 w-14 rounded-2xl bg-white" :style="vtDetailStyle(`${typeParam}/${slugParam}`, 'logo')" />
          <strong class="text-lg text-white" :style="vtDetailStyle(`${typeParam}/${slugParam}`, 'name')">{{ app.name }}</strong>
        </div>
      </template>
    </PageHero>

    <PageSheet>
      <FormSuccess
        v-if="status === 'success'" :title="t('report.successTitle')" :body="t('report.successBody')"
        :result="{ href: issueUrl, label: t('report.viewReport') }" :back="{ to: detailPath, label: t('report.backToApp') }"
      />

      <form v-else class="flex w-full max-w-[720px] flex-col gap-6" novalidate @submit.prevent="onSubmit">
        <FormField id="report-target" :label="t('report.fields.target')">
          <input id="report-target" v-model="form.target" type="url" inputmode="url" class="form-control" required>
        </FormField>

        <FormField id="report-category" :label="t('report.fields.category')">
          <FormSelect id="report-category" v-model="form.category" required>
            <option value="" disabled>
              {{ t('report.choose') }}
            </option>
            <option v-for="c in REPORT_CATEGORIES" :key="c" :value="c">
              {{ c }}
            </option>
          </FormSelect>
        </FormField>

        <FormField id="report-summary" :label="t('report.fields.summary')">
          <textarea id="report-summary" v-model="form.summary" rows="4" :placeholder="t('report.summaryPlaceholder')" class="form-control resize-y" required />
        </FormField>

        <FormField id="report-evidence" :label="t('report.fields.evidence')" optional>
          <textarea id="report-evidence" v-model="form.evidence" rows="2" class="form-control resize-y" />
        </FormField>

        <FormField id="report-severity" :label="t('report.fields.severity')">
          <FormSelect id="report-severity" v-model="form.severity" required>
            <option value="" disabled>
              {{ t('report.choose') }}
            </option>
            <option v-for="s in REPORT_SEVERITIES" :key="s" :value="s">
              {{ s }}
            </option>
          </FormSelect>
        </FormField>

        <FormField id="report-contact" :label="t('report.fields.contact')" optional>
          <input id="report-contact" v-model="form.contact" type="email" autocomplete="email" :placeholder="t('report.contactPlaceholder')" class="form-control">
        </FormField>

        <!-- Honeypot: hidden from users, catches bots -->
        <div class="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
          <label for="report-company">Company</label>
          <input id="report-company" v-model="form.company" type="text" tabindex="-1" autocomplete="off">
        </div>

        <label class="flex cursor-pointer items-start gap-3">
          <input v-model="form.confirmation" type="checkbox" class="mt-0.5 h-5 w-5 shrink-0 rounded accent-[var(--catalog-sky-fill)] focus-ring" required>
          <span class="text-sm leading-normal text-secondary">{{ REPORT_CONFIRMATION }}</span>
        </label>

        <NuxtTurnstile v-model="turnstileToken" />

        <p v-if="status === 'error'" role="alert" class="m-0 font-semibold text-[var(--form-error)]">
          {{ errorMessage }}
        </p>

        <FormSubmit :label="t('report.submit')" :busy-label="t('report.submitting')" :is-busy="status === 'submitting'" :disabled="!canSubmit" />
      </form>
    </PageSheet>
  </article>
</template>
