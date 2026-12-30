import { presetNimiq } from 'nimiq-css/unocss'
import { defineConfig, presetWind4 } from 'unocss'

export default defineConfig({
  // ':' only, so the dash-variant parser can't shadow the focus-ring shortcut as focus:ring
  separators: [':'],
  presets: [
    presetWind4(),
    presetNimiq({
      preflight: true,
      utilities: true,
    }),
  ],
  shortcuts: {
    'focus-ring': 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--colors-orange-1100)]',
    'text-secondary': 'text-[var(--text-secondary)]',
    'text-tertiary': 'text-[var(--text-tertiary)]',
    'icon-button': 'grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border-none bg-[var(--surface-3)] p-0 text-xl text-[var(--heading-contrast)] transition-colors duration-200 hover:bg-[var(--border-default)]',
    'btn-primary': 'inline-flex min-h-13 max-w-full cursor-pointer items-center justify-center gap-2 rounded-full border-none bg-[image:var(--catalog-sky-gradient)] px-8 py-2 text-center text-[17px] font-bold !text-white no-underline [transition-property:filter,scale,opacity] duration-200 ease-out hover:brightness-92 active:scale-97 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
    'btn-quiet': 'inline-flex min-h-11 max-w-full cursor-pointer items-center justify-center gap-2 rounded-full border-none bg-[var(--surface-3)] px-5 py-2 text-center text-[15px] font-bold !text-[var(--catalog-sky)] no-underline transition-colors duration-200 hover:bg-[var(--border-default)]',
    'form-control': 'w-full min-h-13 rounded-2xl border-2 border-solid border-[var(--border-default)] bg-[var(--surface-1)] px-4 py-3 text-base font-semibold text-[var(--text-primary)] outline-none transition-colors duration-200 placeholder:text-[var(--text-tertiary)] focus:border-[var(--catalog-sky)] disabled:opacity-60',
    'section-title': 'm-0 text-xl font-extrabold leading-tight tracking-[-0.01em] text-balance text-[var(--heading-contrast)] lg:text-[28px]',
    'scrollbar-none': '[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]',
  },
})
