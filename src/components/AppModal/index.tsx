import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import TitleBar, { type TitleBarProps } from './TitleBar'
import styles from './index.module.less'

interface AppModalProps extends TitleBarProps {
  children?: ReactNode
}

interface Rect {
  x: number
  y: number
  width: number
  height: number
}

type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

interface Interaction {
  mode: 'move' | 'resize'
  pointerId: number
  startX: number
  startY: number
  origin: Rect
  direction?: ResizeDirection
  captureEl: HTMLElement
  moved: boolean
}

const MIN_WIDTH = 360
const MIN_HEIGHT = 220
// 拖拽到极限时，视口内至少保留的可抓取区域，窗口/内容不会完全跑出屏幕。
const GRIP_SIZE = 80
const DRAG_THRESHOLD = 4

const RESIZE_HANDLES: ResizeDirection[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']

function createInitialRect(): Rect {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const width = Math.min(940, Math.max(MIN_WIDTH, viewportWidth - 48))
  const height = Math.max(MIN_HEIGHT, Math.round(viewportHeight * 0.5))
  return {
    x: Math.max(0, Math.round((viewportWidth - width) / 2)),
    y: Math.max(0, Math.round((viewportHeight - height) / 2)),
    width,
    height,
  }
}

function clampRect(rect: Rect): Rect {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const width = Math.max(MIN_WIDTH, Math.min(rect.width, viewportWidth))
  const height = Math.max(MIN_HEIGHT, Math.min(rect.height, viewportHeight))

  // 软边界：窗口至少保留 GRIP_SIZE 的宽度/高度在视口内，无论往哪个方向拖都能抓回。
  // x 允许为负（左侧移出屏幕），但右边缘必须 >= GRIP_SIZE；右边缘不超过视口宽 - GRIP_SIZE。
  const minX = GRIP_SIZE - width
  const maxX = viewportWidth - GRIP_SIZE
  // y 保持标题栏可见（>= 0），向下最多让顶部留 GRIP_SIZE 在视口内。
  const minY = 0
  const maxY = viewportHeight - GRIP_SIZE
  return {
    width,
    height,
    x: Math.max(minX, Math.min(rect.x, maxX)),
    y: Math.max(minY, Math.min(rect.y, maxY)),
  }
}

function AppModal(props: AppModalProps) {
  const { children, ...titleBarProps } = props
  const [rect, setRect] = useState<Rect>(createInitialRect)
  const rectRef = useRef(rect)
  const interactionRef = useRef<Interaction | null>(null)

  useEffect(() => {
    rectRef.current = rect
  }, [rect])

  useEffect(() => {
    const handleMove = (event: globalThis.PointerEvent) => {
      const interaction = interactionRef.current
      if (!interaction || interaction.pointerId !== event.pointerId) return

      const dx = event.clientX - interaction.startX
      const dy = event.clientY - interaction.startY
      const origin = interaction.origin

      // 超过阈值才判定为拖拽，避免点击控制按钮时误拖窗口
      if (!interaction.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
      interaction.moved = true

      if (interaction.mode === 'move') {
        setRect(clampRect({ ...origin, x: origin.x + dx, y: origin.y + dy }))
        return
      }

      const direction = interaction.direction ?? ''
      let { x, y, width, height } = origin

      if (direction.includes('e')) width = Math.max(MIN_WIDTH, origin.width + dx)
      if (direction.includes('s')) height = Math.max(MIN_HEIGHT, origin.height + dy)
      if (direction.includes('w')) {
        width = Math.max(MIN_WIDTH, origin.width - dx)
        x = origin.x + (origin.width - width)
      }
      if (direction.includes('n')) {
        height = Math.max(MIN_HEIGHT, origin.height - dy)
        y = origin.y + (origin.height - height)
      }

      setRect({ x, y, width, height })
    }

    const handleUp = (event: globalThis.PointerEvent) => {
      const interaction = interactionRef.current
      if (!interaction || interaction.pointerId !== event.pointerId) return
      if (interaction.captureEl.hasPointerCapture(event.pointerId)) {
        interaction.captureEl.releasePointerCapture(event.pointerId)
      }
      interactionRef.current = null
      document.body.style.userSelect = ''
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
      document.body.style.userSelect = ''
    }
  }, [])

  const beginInteraction = useCallback(
    (
      event: PointerEvent<HTMLElement>,
      mode: Interaction['mode'],
      direction?: ResizeDirection,
    ) => {
      if (event.button !== 0) return
      event.preventDefault()
      const captureEl = event.currentTarget
      captureEl.setPointerCapture(event.pointerId)
      interactionRef.current = {
        mode,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        origin: { ...rectRef.current },
        direction,
        captureEl,
        moved: false,
      }
      document.body.style.userSelect = 'none'
    },
    [],
  )

  const handleTitleDragStart = useCallback(
    (event: PointerEvent<HTMLDivElement>) => beginInteraction(event, 'move'),
    [beginInteraction],
  )

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect()
        event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
        event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
      }
    
      const onPointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
        event.currentTarget.style.setProperty('--spot-x', '50%')
        event.currentTarget.style.setProperty('--spot-y', '0%')
      }

  return (
    <div
    onPointerLeave={onPointerLeave}
    onPointerMove={onPointerMove}
      className={styles['app-modal']}
      style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
    >
      <TitleBar {...titleBarProps} onDragStart={handleTitleDragStart} />

      <div className={styles['app-modal-body']}>{children}</div>

      {RESIZE_HANDLES.map((direction) => (
        <div
          key={direction}
          className={`${styles['app-modal-handle']} ${styles[`app-modal-handle-${direction}`]}`}
          onPointerDown={(event) => beginInteraction(event, 'resize', direction)}
        />
      ))}
    </div>
  )
}

export default AppModal
