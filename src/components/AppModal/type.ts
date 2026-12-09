

export const APP_MODAL_TYPE = {
  MAC: 'MAC',
  WIN: 'WIN',
} as const

export type APP_MODAL_TYPE= typeof APP_MODAL_TYPE[keyof typeof APP_MODAL_TYPE]

