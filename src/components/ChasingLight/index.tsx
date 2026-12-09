import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { theme } from 'antd'
import styles from './index.module.less'

export interface ChasingLightProps extends HTMLAttributes<HTMLDivElement> {
  /** 被追光包裹的内容 */
  children: ReactNode
  /** 是否使用行内块布局 */
  inline?: boolean
  /** 光斑颜色，默认取 antd 当前主题主色 */
  color?: string
  /** 光斑半径，单位 px */
  size?: number
  /** 光斑强度，0 ~ 100 */
  strength?: number
  /** 跟随插值系数，0.01 ~ 1，越小越柔和 */
  easing?: number
  /** 是否开启呼吸动画 */
  breathe?: boolean
  /** 呼吸动画时长，单位秒 */
  breatheDuration?: number;
}

const DEFAULT_POSITION = { x: 0.5, y: 0 }

/**
 * 追光
 */
const ChasingLight = forwardRef<HTMLDivElement, ChasingLightProps>(function ChasingLight(
  {
    children,
    inline = false,
    color,
    size = 340,
    strength = 24,
    easing = 0.16,
    breathe = true,
    breatheDuration = 3.2,
    className,
    style,
    onPointerMove,
    onPointerLeave,
    ...restProps
  },
  ref: Ref<HTMLDivElement>,
) {
  const { token } = theme.useToken()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const targetRef = useRef({ ...DEFAULT_POSITION })
  const currentRef = useRef({ ...DEFAULT_POSITION })
  const frameRef = useRef<number | null>(null)

  const setRootRef = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node

      if (typeof ref === 'function') {
        ref(node)
      } else if (ref) {
        ;(ref as MutableRefObject<HTMLDivElement | null>).current = node
      }
    },
    [ref],
  )

  const paint = useCallback(() => {
    const root = rootRef.current
    if (!root) {
      frameRef.current = null
      return
    }

    const factor = Math.min(1, Math.max(0.01, easing))
    const target = targetRef.current
    const current = currentRef.current
    const deltaX = target.x - current.x
    const deltaY = target.y - current.y

    current.x += deltaX * factor
    current.y += deltaY * factor

    root.style.setProperty('--chasing-light-x', `${current.x * 100}%`)
    root.style.setProperty('--chasing-light-y', `${current.y * 100}%`)

    if (Math.abs(deltaX) + Math.abs(deltaY) > 0.0005) {
      frameRef.current = window.requestAnimationFrame(paint)
    } else {
      frameRef.current = null
    }
  }, [easing])

  const schedulePaint = useCallback(() => {
    if (frameRef.current == null) {
      frameRef.current = window.requestAnimationFrame(paint)
    }
  }, [paint])

  useEffect(
    () => () => {
      if (frameRef.current != null) {
        window.cancelAnimationFrame(frameRef.current)
      }
    },
    [],
  )

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      targetRef.current = {
        x: (event.clientX - rect.left) / rect.width,
        y: (event.clientY - rect.top) / rect.height,
      }
      schedulePaint()
    }
    onPointerMove?.(event)
  }

  const handlePointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    targetRef.current = { ...DEFAULT_POSITION }
    schedulePaint()
    onPointerLeave?.(event)
  }

  const rootClassName = [
    styles['chasing-light'],
    inline ? styles['chasing-light-inline'] : '',
    breathe ? styles['chasing-light-breathe'] : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  const rootStyle = {
    ...style,
    '--chasing-light-color': color ?? token.colorPrimary,
    '--chasing-light-size': `${Math.max(0, size)}px`,
    '--chasing-light-strength': `${Math.min(100, Math.max(0, strength))}%`,
    '--chasing-light-breathe-duration': `${Math.max(0, breatheDuration)}s`,
  } as CSSProperties

  return (
    <div
      {...restProps}
      ref={setRootRef}
      className={rootClassName}
      style={rootStyle}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <span className={styles['chasing-light-spotlight']} aria-hidden="true" />
      <div className={styles['chasing-light-content']}>{children}</div>
    </div>
  )
})

export default ChasingLight
