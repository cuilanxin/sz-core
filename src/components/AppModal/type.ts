import type { ReactNode } from 'react'

export const APP_MODAL_TYPE = {
  MAC: 'MAC',
  WIN: 'WIN',
} as const

export type APP_MODAL_TYPE = (typeof APP_MODAL_TYPE)[keyof typeof APP_MODAL_TYPE]

/** 两个关闭动画入口共用的 props。 */
export interface ModalCloseAnimationProps {
  active: boolean
  onFinished: () => void
  children: ReactNode
}

/** 电视关机入口：关闭时长可由控制中心配置。 */
export interface TvPowerOffCloseProps extends ModalCloseAnimationProps {
  duration?: number
}

/** 粒子飘散入口：密度由控制中心配置，入口内换算为网格行列。 */
export interface ParticleDriftOutCloseProps extends ModalCloseAnimationProps {
  density?: number
}
