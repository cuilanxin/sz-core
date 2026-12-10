import {
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { theme } from 'antd'
import styles from './index.module.less'

export interface ParticleDriftOutProps extends HTMLAttributes<HTMLDivElement> {
  /** 是否播放粒子飘散动画。 */
  active?: boolean
  /** 单个粒子的飘散时长，单位秒。 */
  duration?: number
  /** 从最右侧到最左侧的延迟跨度，单位秒。 */
  stagger?: number
  /** 粒子网格列数，右侧列先消失。 */
  columns?: number
  /** 粒子网格行数。 */
  rows?: number
  /** 粒子颜色，默认取 antd 当前主题主色。 */
  color?: string
  /** 整段动画结束后回调。 */
  onFinished?: () => void
  children?: ReactNode
}

interface Particle {
  left: number
  top: number
  delay: number
  dx: number
  dy: number
  size: number
}

function pseudoRandom(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

/**
 * 从右到左化成粒子飘走依次消失：
 * 内容按 clip-path 从右向左裁掉，同时粒子按列从右到左依次飘散。
 */
export default function ParticleDriftOut({
  active = false,
  duration = 0.9,
  stagger = 0.8,
  columns = 12,
  rows = 6,
  color,
  onFinished,
  className,
  style,
  children,
  ...restProps
}: ParticleDriftOutProps) {
  const { token } = theme.useToken()
  const finishedRef = useRef(false)

  const safeDuration = Math.max(0.1, duration)
  const safeStagger = Math.max(0, stagger)
  const safeColumns = Math.max(1, Math.floor(columns))
  const safeRows = Math.max(1, Math.floor(rows))
  const totalDuration = safeDuration + safeStagger

  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: safeColumns * safeRows }, (_, index) => {
      const column = index % safeColumns
      const row = Math.floor(index / safeColumns)
      const left = ((column + 0.5) / safeColumns) * 100
      const top = ((row + 0.5) / safeRows) * 100
      const rightToLeft = safeColumns === 1 ? 0 : (safeColumns - 1 - column) / (safeColumns - 1)

      return {
        left,
        top,
        delay: rightToLeft * safeStagger,
        dx: -(42 + pseudoRandom(index + 1) * 88),
        dy: (pseudoRandom(index + 17) - 0.5) * 44,
        size: 2 + pseudoRandom(index + 31) * 3,
      }
    })
  }, [safeColumns, safeRows, safeStagger])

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
      totalDuration * 1000,
    )

    return () => window.clearTimeout(timer)
  }, [active, totalDuration, onFinished])

  const rootClassName = [
    styles['particle-drift-out'],
    active ? styles['particle-drift-out-active'] : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  const rootStyle = {
    ...style,
    '--particle-drift-out-duration': `${safeDuration}s`,
    '--particle-drift-out-total-duration': `${totalDuration}s`,
    '--particle-drift-out-color': color ?? token.colorPrimary,
  } as CSSProperties

  return (
    <div {...restProps} className={rootClassName} style={rootStyle}>
      <div className={styles['particle-drift-out-content']}>{children}</div>

      <div className={styles['particle-drift-out-particles']} aria-hidden="true">
        {particles.map((particle, index) => (
          <span
            key={index}
            className={styles['particle-drift-out-particle']}
            style={
              {
                '--particle-left': `${particle.left}%`,
                '--particle-top': `${particle.top}%`,
                '--particle-delay': `${particle.delay}s`,
                '--particle-dx': `${particle.dx}px`,
                '--particle-dy': `${particle.dy}px`,
                '--particle-size': `${particle.size}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  )
}
