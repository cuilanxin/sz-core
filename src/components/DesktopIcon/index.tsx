import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { BASE_Z_INDEX, bringToFront } from '@/utils/zIndex'
import styles from './index.module.less'
import { Tooltip } from 'antd'

export interface DesktopIconProps {
  appId: string
  appName: string
  icon: ReactNode
  color: string
  x?: number;
  y?: number
  /** 默认纵向排列的序号（从 0 开始，左上角起）。 */
  index?: number
  onClick?: () => void
  onDoubleClick?: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void
}

const ITEM_WIDTH = 84
const ITEM_HEIGHT = 92
const ITEM_GAP = 8
const DRAG_THRESHOLD = 4

interface DragState {
  pointerId: number
  startX: number
  startY: number
  originX: number
  originY: number
  moved: boolean
}


/**
 * 可拖拽的桌面图标。
 * 默认按 index 从左上纵向排列；按住拖拽可改变位置，轻点触发 onClick。
 */
function DesktopIcon(props: DesktopIconProps) {
  const {
    appId,
    appName,
    icon,
    color,
    index = 0,
    x,
    y,
    onClick,
    onDoubleClick,
  } = props
  const [position, setPosition] = useState({
    x: x ?? 0,
    y: y ?? index * (ITEM_HEIGHT + ITEM_GAP),
  })
  const [dragging, setDragging] = useState(false)
  const [zIndex, setZIndex] = useState(BASE_Z_INDEX)
  const dragRef = useRef<DragState | null>(null)

  const clamp = (value: number, max: number) => Math.max(0, Math.min(value, Math.max(0, max)))

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    // 最后按下的图标取新层级，和 AppModal 共用同一套顺序。
    setZIndex(bringToFront())
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: position.x,
      originY: position.y,
      moved: false,
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return

    if (!drag.moved) {
      drag.moved = true
      setDragging(true)
    }

    // 边界保护：以整个视口为范围，保证图标始终留在视图内。
    // position 是相对父容器的偏移，需换算成视口坐标后再 clamp。
    const host = event.currentTarget.parentElement
    const hostRect = host?.getBoundingClientRect()
    const offsetX = hostRect?.left ?? 0
    const offsetY = hostRect?.top ?? 0
    const maxX = window.innerWidth - ITEM_WIDTH - offsetX
    const maxY = window.innerHeight - ITEM_HEIGHT - offsetY
    setPosition({
      x: clamp(drag.originX + dx, maxX),
      y: clamp(drag.originY + dy, maxY),
    })
  }

  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragRef.current = null
    setDragging(false)

    if (!drag.moved) onClick?.()
  }

  const className = [
    styles.desktopIcon,
    dragging ? styles.desktopIconDragging : '',
  ].filter(Boolean).join(' ')

  return (
    <Tooltip title={appName} placement="right">
      <button
        type="button"
        data-desktop-icon={appId}
        className={className}
        onDoubleClick={onDoubleClick}
        style={
          {
            left: position.x,
            top: position.y,
            zIndex,
            '--icon-color': color,
          } as CSSProperties
        }
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <span className={styles.desktopIconGlyph}>{icon}</span>
        <span className={styles.desktopIconLabel}>{appName}</span>
      </button>
    </Tooltip>
  )
}


export default DesktopIcon
