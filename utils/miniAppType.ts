import type { MiniAppType } from '~~/server/utils/miniapps'

const TYPE_THEME: Record<MiniAppType, { label: string, gradient: string }> = {
  nimiq: { label: 'Nimiq', gradient: 'var(--colors-gold-gradient)' },
  evm: { label: 'EVM', gradient: 'var(--colors-evm-gradient)' },
}

export function backgroundForType(type: MiniAppType): string {
  return TYPE_THEME[type].gradient
}

export function labelForType(type: MiniAppType): string {
  return TYPE_THEME[type].label
}
