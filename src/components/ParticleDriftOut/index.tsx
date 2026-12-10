import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import styles from './index.module.less'

export interface ParticleDriftOutProps extends HTMLAttributes<HTMLDivElement> {
  /** 是否播放粒子飘散动画。 */
  active?: boolean
  /** 单个碎片的飘散时长，单位秒。 */
  duration?: number
  /** 从最右侧到最左侧的延迟跨度，单位秒。 */
  stagger?: number
  /** 碎片网格列数，右侧列先飘散。 */
  columns?: number
  /** 碎片网格行数。 */
  rows?: number
  /** 整段动画结束后回调。 */
  onFinished?: () => void
  children?: ReactNode
}

interface Shard {
  id: number
  clipPath: string
  delay: number
  dx: number
  dy: number
  rotate: number
  scale: number
}

function pseudoRandom(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

/**
 * 从右到左化成粒子飘走依次消失：
 * 把内容切成网格碎片，每片都是内容自身的裁剪副本，
 * 因此飘走的是 DOM 的像素，而不是额外叠加的装饰粒子。
 */
export default function ParticleDriftOut({
  active = false,
  duration = 0.9,
  stagger = 0.8,
  columns = 12,
  rows = 6,
  onFinished,
  className,
  style,
  children,
  ...restProps
}: ParticleDriftOutProps) {
  const finishedRef = useRef(false)
  const sourceRef = useRef<HTMLDivElement>(null)
  const sourceHtmlRef = useRef('')

  // 动画开始前缓存源内容的结构。碎片用 HTML 快照克隆而不是让 React 重新挂载
  // 多份 children，避免高密度时渲染出上万个节点导致首帧卡顿。
  useLayoutEffect(() => {
    if (!active && sourceRef.current) {
      sourceHtmlRef.current = sourceRef.current.innerHTML
    }
  })

  const safeDuration = Math.max(0.1, duration)
  const safeStagger = Math.max(0, stagger)
  const safeColumns = Math.max(1, Math.floor(columns))
  const safeRows = Math.max(1, Math.floor(rows))
  const totalDuration = safeDuration + safeStagger

  const shards = useMemo<Shard[]>(() => {
    return Array.from({ length: safeColumns * safeRows }, (_, index) => {
      const column = index % safeColumns
      const row = Math.floor(index / safeColumns)
      const top = (row / safeRows) * 100
      const right = ((safeColumns - 1 - column) / safeColumns) * 100
      const bottom = ((safeRows - 1 - row) / safeRows) * 100
      const left = (column / safeColumns) * 100
      const rightToLeft =
        safeColumns === 1 ? 0 : (safeColumns - 1 - column) / (safeColumns - 1)

      return {
        id: index,
        clipPath: `inset(${top}% ${right}% ${bottom}% ${left}%)`,
        delay: rightToLeft * safeStagger,
        dx: -(36 + pseudoRandom(index + 1) * 84),
        dy: 24 + pseudoRandom(index + 17) * 86,
        rotate: (pseudoRandom(index + 53) - 0.5) * 64,
        scale: 0.45 + pseudoRandom(index + 71) * 0.45,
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
  } as CSSProperties

  return (
    <div {...restProps} className={rootClassName} style={rootStyle}>
      <div
        ref={sourceRef}
        className={styles['particle-drift-out-source']}
        style={{ visibility: active ? 'hidden' : 'visible' }}
      >
        {children}
      </div>

      {active &&
        shards.map((shard) => (
          <div
            key={shard.id}
            className={styles['particle-drift-out-shard']}
            style={
              {
                clipPath: shard.clipPath,
                '--shard-delay': `${shard.delay}s`,
                '--shard-dx': `${shard.dx}px`,
                '--shard-dy': `${shard.dy}px`,
                '--shard-rotate': `${shard.rotate}deg`,
                '--shard-scale': shard.scale,
              } as CSSProperties
            }
            dangerouslySetInnerHTML={{ __html: sourceHtmlRef.current }}
          />
        ))}
    </div>
  )
}
