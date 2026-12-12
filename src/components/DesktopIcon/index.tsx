import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { BASE_Z_INDEX } from '@/utils/zIndex'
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
  /** 图标层级，由业务层（AppStatus.iconZindex）传入，组件只负责渲染。 */
  iconZindex?: number
  onPointerDown?:  (e: PointerEvent<HTMLButtonElement>) => void;
  onChangePosition?: (appId: string, position: { x: number, y: number }) => void;
  onClick?: () => void
  onDoubleClick?: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void
}

export const DESKTOP_ICON_WIDTH = 84
export const DESKTOP_ICON_HEIGHT = 92
export const DESKTOP_ICON_GAP = 8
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
    iconZindex,
    onClick,
    onDoubleClick,
    onChangePosition,
    onPointerDown: propsPointerDown
  } = props
  const dragRef = useRef<DragState | null>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (dragRef.current?.moved) return;
    if (!btnRef.current) return;
    btnRef.current!.style.left = (x ?? 0) + "px";
    btnRef.current!.style.top = (y ?? index * (DESKTOP_ICON_HEIGHT + DESKTOP_ICON_GAP)) + "px";

  }, [x, y])

  const clamp = (value: number, max: number) => Math.max(0, Math.min(value, Math.max(0, max)))


  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    propsPointerDown?.(event);
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: parseInt(btnRef.current!.style.left),
      originY: parseInt(btnRef.current!.style.top),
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
    }

    // 边界保护：以整个视口为范围，保证图标始终留在视图内。
    // position 是相对父容器的偏移，需换算成视口坐标后再 clamp。
    const host = event.currentTarget.parentElement
    const hostRect = host?.getBoundingClientRect()
    const offsetX = hostRect?.left ?? 0
    const offsetY = hostRect?.top ?? 0
    const maxX = window.innerWidth - DESKTOP_ICON_WIDTH - offsetX
    const maxY = window.innerHeight - DESKTOP_ICON_HEIGHT - offsetY
    btnRef.current!.style.left = clamp(drag.originX + dx, maxX) + "px";
    btnRef.current!.style.top = clamp(drag.originY + dy, maxY) + "px";
    // setPosition({
    //   x: clamp(drag.originX + dx, maxX),
    //   y: clamp(drag.originY + dy, maxY),
    // })
  }

  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    onChangePosition?.(appId, {
      x: parseInt(btnRef.current!.style.left),
      y: parseInt(btnRef.current!.style.top),
    })
    dragRef.current = null

    if (!drag.moved) onClick?.()
  }

  const className = [
    styles.desktopIcon,
    dragRef.current?.moved ? styles.desktopIconDragging : '',
  ].filter(Boolean).join(' ')

  return (
    <Tooltip title={appName} placement="right">
      <button
        type="button"
        ref={(ref) => {
          if (!ref) return
          ref!.style.left = (x ?? 0) + "px";
          ref!.style.top = (y ?? index * (DESKTOP_ICON_HEIGHT + DESKTOP_ICON_GAP)) + "px";
          btnRef.current = ref
        }}
        data-desktop-icon={appId}
        className={className}
        onDoubleClick={onDoubleClick}
        style={
          {
            zIndex: iconZindex ?? BASE_Z_INDEX,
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
