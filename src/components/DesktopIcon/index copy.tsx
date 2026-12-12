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

const ITEM_WIDTH = 84
const ITEM_HEIGHT = 92
const ITEM_GAP = 8
const DRAG_THRESHOLD = 4

const clamp = (value: number, max: number) => Math.max(0, Math.min(value, Math.max(0, max)))

/**
 * 把相对父容器的 (left, top) 约束在视口可视区域内。
 * 图标是 absolute 定位、坐标相对父容器，而父容器本身带 top/left 偏移，
 * 需换算成视口坐标后再 clamp，确保初始摆放和拖拽都不会跑出屏幕。
 * 这是基础组件唯一保留的视图边界约束，不含任何排列业务逻辑。
 */
function clampToViewport(left: number, top: number, host: HTMLElement | null) {
  const hostRect = host?.getBoundingClientRect()
  const offsetX = hostRect?.left ?? 0
  const offsetY = hostRect?.top ?? 0
  const maxX = window.innerWidth - ITEM_WIDTH - offsetX
  const maxY = window.innerHeight - ITEM_HEIGHT - offsetY
  return {
    left: clamp(left, maxX),
    top: clamp(top, maxY),
  }
}

interface DragState {
  pointerId: number
  startX: number
  startY: number
  originX: number
  originY: number
  moved: boolean
}


/**
 * 可拖拽的桌面图标：位置由外部传入的 x/y 决定（业务层已校验），
 * 组件只做视图边界 clamp 与拖拽，轻点触发 onClick。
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
    const pos = clampToViewport(x ?? 0, y ?? index * (ITEM_HEIGHT + ITEM_GAP), btnRef.current.parentElement)
    btnRef.current!.style.left = pos.left + "px";
    btnRef.current!.style.top = pos.top + "px";
  }, [x, y, index])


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

    // 视图边界保护：换算成视口坐标后 clamp，图标始终留在可视区域内。
    const pos = clampToViewport(drag.originX + dx, drag.originY + dy, event.currentTarget.parentElement)
    btnRef.current!.style.left = pos.left + "px";
    btnRef.current!.style.top = pos.top + "px";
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
          const pos = clampToViewport(x ?? 0, y ?? index * (ITEM_HEIGHT + ITEM_GAP), ref.parentElement)
          ref!.style.left = pos.left + "px";
          ref!.style.top = pos.top + "px";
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
