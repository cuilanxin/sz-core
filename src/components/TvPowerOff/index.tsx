import {
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import styles from './index.module.less'

export interface TvPowerOffProps extends HTMLAttributes<HTMLDivElement> {
  /** 是否播放关机动画，false 时恢复静态展示。 */
  active?: boolean
  /** 整段动画时长，单位秒。 */
  duration?: number
  /** 收束高光线 / 亮点的颜色。 */
  highlightColor?: string
  /** 动画播放结束后回调（每次 active 变为 true 只触发一次）。 */
  onFinished?: () => void
  children?: ReactNode
}

/**
 * 电视机关闭动画：画面先纵向收束成一条高光线，再收缩成亮点消失。
 */
export default function TvPowerOff({
  active = false,
  duration = 0.8,
  highlightColor = '#ffffff',
  onFinished,
  className,
  style,
  children,
  ...restProps
}: TvPowerOffProps) {
  const finishedRef = useRef(false)

  useEffect(() => {
    if (!active) {
      finishedRef.current = false
      return
    }

    const timer = window.setTimeout(
      () => {
        if (finishedRef.current) return
        finishedRef.current = true
        onFinished?.()
      },
      Math.max(0.1, duration) * 1000,
    )

    return () => window.clearTimeout(timer)
  }, [active, duration, onFinished])

  const rootClassName = [
    styles['tv-power-off'],
    active ? styles['tv-power-off-active'] : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  const rootStyle = {
    ...style,
    '--tv-power-off-duration': `${Math.max(0.1, duration)}s`,
    '--tv-power-off-highlight': highlightColor,
  } as CSSProperties

  return (
    <div {...restProps} className={rootClassName} style={rootStyle}>
      <div className={styles['tv-power-off-stage']}>{children}</div>
      <span className={styles['tv-power-off-line']} aria-hidden="true" />
      <span className={styles['tv-power-off-dot']} aria-hidden="true" />
    </div>
  )
}
