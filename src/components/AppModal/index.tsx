import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { useTheme } from '@/context/ThemeContext'
import { BASE_Z_INDEX } from '@/utils/zIndex'
import TitleBar, { type TitleBarProps } from './TitleBar'
import TvPowerOffClose from './TvPowerOffClose'
import ParticleDriftOutClose from './ParticleDriftOutClose'
import styles from './index.module.less'

interface AppModalProps extends TitleBarProps {
  children?: ReactNode
  open: boolean
  isMin: boolean
  /** 对应 dock 按钮的 appId，用于最小化动画精确定位图标。 */
  appId?: string
  /** 由 AppStatus.modalZIndex 传入，决定窗口层级。 */
  modalZIndex?: number;
  onPointerDown?: (e: PointerEvent<HTMLDivElement>) => void;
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
// 默认窗口尺寸：小屏用固定下限保证可用面积，大屏按比例放大（Math.max 取两者较大值）。
const DEFAULT_WIDTH = 720
const DEFAULT_HEIGHT = 480
const DEFAULT_WIDTH_RATIO = 0.6
const DEFAULT_HEIGHT_RATIO = 0.6
// 拖拽到极限时，视口内至少保留的可抓取区域，窗口/内容不会完全跑出屏幕。
const GRIP_SIZE = 80
const DRAG_THRESHOLD = 4

const RESIZE_HANDLES: ResizeDirection[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']

// 打开动画：从窗口中心放大淡入，接近 antd Modal 的 zoom 手感。
type OpenPhase = 'idle' | 'prepare' | 'animate'
const OPEN_SCALE = 0.24
const OPEN_DURATION_MS = 260
// 最大化/还原的 rect 过渡时长，需与 less 中 .app-modal-maximizing 的 transition 一致。
const MAX_ANIMATION_MS = 280
// 最小化/还原的动画时长，需与 less 中 .app-modal-minimizing 的 transition 一致。
const MINIMIZE_ANIMATION_MS = 320

/**
 * 顶部安全边界：优先取 GlobalStatusBar 的实际底部；
 * 状态栏尚未挂载时回退到全局 CSS 变量 --app-status-bar-height。
 */
function getSafeTop(): number {
  if (typeof document === 'undefined') return 0

  const statusBar = document.querySelector<HTMLElement>('[data-global-status-bar]')
  if (statusBar) return statusBar.getBoundingClientRect().bottom

  const cssHeight = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue('--app-status-bar-height'),
  )
  return Number.isFinite(cssHeight) ? cssHeight : 0
}

function createInitialRect(): Rect {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const safeTop = getSafeTop()
  // 固定值与视口比例取较大者：小屏不低于固定下限，大屏随视口放大。
  const width = Math.max(DEFAULT_WIDTH, Math.round(viewportWidth * DEFAULT_WIDTH_RATIO))
  const height = Math.max(DEFAULT_HEIGHT, Math.round(viewportHeight * DEFAULT_HEIGHT_RATIO))
  return clampRect({
    x: Math.max(0, Math.round((viewportWidth - width) / 2)),
    y: Math.max(safeTop, Math.round((viewportHeight - height) / 2)),
    width,
    height,
  })
}

function clampRect(rect: Rect): Rect {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const safeTop = getSafeTop()
  const width = Math.max(MIN_WIDTH, Math.min(rect.width, viewportWidth))
  const height = Math.max(MIN_HEIGHT, Math.min(rect.height, viewportHeight - safeTop))

  // 软边界：窗口至少保留 GRIP_SIZE 的宽度/高度在视口内，无论往哪个方向拖都能抓回。
  // x 允许为负（左侧移出屏幕），但右边缘必须 >= GRIP_SIZE；右边缘不超过视口宽 - GRIP_SIZE。
  const minX = GRIP_SIZE - width
  const maxX = viewportWidth - GRIP_SIZE
  // 顶部不能进入 GlobalStatusBar：最多拖到与状态栏下沿贴合。
  const minY = safeTop
  const maxY = Math.max(safeTop, viewportHeight - GRIP_SIZE)
  return {
    width,
    height,
    x: Math.max(minX, Math.min(rect.x, maxX)),
    y: Math.max(minY, Math.min(rect.y, maxY)),
  }
}

/**
 * 最大化矩形：左右贴视口边缘，上沿贴 GlobalStatusBar，下沿贴 Taskbar。
 * 状态栏/任务栏尚未挂载时分别回退到 CSS 变量高度和视口底部。
 */
function createMaximizedRect(): Rect {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const top = getSafeTop()

  const taskbar = document.querySelector<HTMLElement>('[data-taskbar]')
  const bottom = taskbar ? taskbar.getBoundingClientRect().top : viewportHeight

  return {
    x: 0,
    y: top,
    width: viewportWidth,
    height: Math.max(MIN_HEIGHT, bottom - top),
  }
}

/**
 * 任务栏中对应应用的图标矩形，作为最小化动画的终点 / 还原动画的起点。
 * 优先按 data-app-id 精确定位（见 Taskbar/DockButton）；
 * 找不到时退回按应用名（aria-label）匹配，兼容旧结构。
 * 两者都找不到时回退到视口底部中央的一个小方块，保证动画仍有收束目标。
 */
function getDockIconRect(appId: string | undefined, appName: string): Rect {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-dock-item]'))
  const target = (appId && items.find((item) => item.getAttribute('data-app-id') === appId))
    || items.find((item) => item.getAttribute('aria-label') === appName)

  if (target) {
    const rect = target.getBoundingClientRect()
    return {
      x: Math.round(rect.left),
      y: Math.round(rect.top),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    }
  }

  const size = 44
  return {
    x: Math.round((window.innerWidth - size) / 2),
    y: window.innerHeight - size - 8,
    width: size,
    height: size,
  }
}

function AppModal(props: AppModalProps) {
  const { onPointerDown, open, children, onClose, isMax, isMin, title, appId, modalZIndex, ...titleBarProps } = props
  const { modalCloseAnimation, tvPowerOffDuration, particleDensity } = useTheme()
  const [rect, setRect] = useState<Rect>(createInitialRect)
  const [closing, setClosing] = useState(false)
  const [openPhase, setOpenPhase] = useState<OpenPhase>('idle')
  const [maximizing, setMaximizing] = useState(false)
  const [minimizing, setMinimizing] = useState(false)
  // 最小化动画完成后真正隐藏窗口；此前仍挂载以承载反向还原动画。
  const [minimizedHidden, setMinimizedHidden] = useState(false)
  const rectRef = useRef(rect)
  const interactionRef = useRef<Interaction | null>(null)
  const prevOpenRef = useRef(false)
  // 最大化前的矩形；isMax 下降沿用它还原位置与尺寸。
  const restoreRectRef = useRef<Rect | null>(null)
  const prevIsMaxRef = useRef(!!isMax)
  // 最小化前的矩形；isMin 下降沿用它反向放大还原。
  const minRestoreRectRef = useRef<Rect | null>(null)
  const prevIsMinRef = useRef(!!isMin)

  useEffect(() => {
    rectRef.current = rect
  }, [rect])

  // open 上升沿：重置关闭态并同步进入「准备」阶段。
  // 必须用 useLayoutEffect，保证浏览器绘制前就把窗口设为缩小透明，避免闪一帧完整窗口。
  useLayoutEffect(() => {
    if (open && !prevOpenRef.current) {
      setClosing(false)
      setOpenPhase('prepare')
    }
    prevOpenRef.current = open
  }, [open])

  // isMax 变化：上升沿记录当前矩形并切到全屏，下降沿还原到记录的矩形。
  // 先在 layout effect 里挂 maximizing（transition 生效），下一帧再改 rect，
  // 这样浏览器有一帧旧值 + 一帧新值，才能过渡而不是瞬跳。
  useLayoutEffect(() => {
    const nextMax = !!isMax
    if (nextMax === prevIsMaxRef.current) return
    prevIsMaxRef.current = nextMax

    if (nextMax) {
      restoreRectRef.current = { ...rectRef.current }
    }
    // 挂 transition（此刻 rect 仍是旧值）
    setMaximizing(true)
  }, [isMax])

  // maximizing 打开后，下一帧写入目标 rect，触发 left/top/width/height 过渡。
  useEffect(() => {
    if (!maximizing) return
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const target = isMax ? createMaximizedRect() : restoreRectRef.current
        if (target) setRect(target)
      })
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  }, [maximizing, isMax])

  // 过渡结束后移除 transition class，并把记录的矩形清掉。
  useEffect(() => {
    if (!maximizing) return
    const timer = window.setTimeout(() => {
      setMaximizing(false)
      if (!isMax) restoreRectRef.current = null
    }, MAX_ANIMATION_MS)
    return () => window.clearTimeout(timer)
  }, [maximizing, isMax])

  // isMin 变化：上升沿记录当前矩形并缩到 dock 图标，下降沿反向放大还原。
  useLayoutEffect(() => {
    const nextMin = !!isMin
    if (nextMin === prevIsMinRef.current) return
    prevIsMinRef.current = nextMin

    if (nextMin) {
      // 记录最小化前的矩形；若正处于最大化过渡，以目标全屏矩形为准。
      minRestoreRectRef.current = isMax
        ? createMaximizedRect()
        : { ...rectRef.current }
      setMinimizedHidden(false)
      setOpenPhase('idle')
    } else {
      // 还原：先解除隐藏并挂上过渡，下一帧写回原矩形。
      setMinimizedHidden(false)
    }
    setMinimizing(true)
  }, [isMin, isMax])

  // minimizing 打开后的下一帧写入目标矩形，触发 left/top/width/height 过渡。
  useEffect(() => {
    if (!minimizing) return
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (isMin) {
          setRect(getDockIconRect(appId, title))
        } else if (minRestoreRectRef.current) {
          setRect(minRestoreRectRef.current)
        }
      })
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  }, [minimizing, isMin, appId, title])

  // 过渡结束后移除 transition；最小化隐藏窗口，还原则清掉记录的矩形。
  useEffect(() => {
    if (!minimizing) return
    const timer = window.setTimeout(() => {
      setMinimizing(false)
      if (isMin) setMinimizedHidden(true)
      else minRestoreRectRef.current = null
    }, MINIMIZE_ANIMATION_MS)
    return () => window.clearTimeout(timer)
  }, [minimizing, isMin])

  // 准备阶段在下一帧（双 rAF 确保样式已提交）切到动画阶段，触发过渡。
  // 用 layout effect 而非普通 effect，减少一次绘制间隙。
  useLayoutEffect(() => {
    if (openPhase !== 'prepare') return
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setOpenPhase('animate'))
    })
    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
    }
  }, [openPhase])

  // 动画结束后回到 idle，移除 transform，让拖拽/缩放不受影响。
  useEffect(() => {
    if (openPhase !== 'animate') return
    const timer = window.setTimeout(() => setOpenPhase('idle'), OPEN_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [openPhase])

  // 若正在关闭，直接退出打开动画阶段，避免两套 transform 相互覆盖。
  useEffect(() => {
    if (closing) setOpenPhase('idle')
  }, [closing])

  // 状态栏挂载后校正一次初始位置，保证首屏也遵循顶部安全边界。
  useEffect(() => {
    setRect((current) => clampRect(current))
  }, [])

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
        y = Math.max(getSafeTop(), origin.y + (origin.height - height))
      }

      setRect(clampRect({ x, y, width, height }))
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
      // 最大化/最小化状态下不允许拖拽/缩放。
      if (isMax || maximizing || isMin || minimizing) return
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
    [isMax, maximizing, isMin, minimizing],
  )

  const handleTitleDragStart = useCallback(
    (event: PointerEvent<HTMLDivElement>) => beginInteraction(event, 'move'),
    [beginInteraction],
  )

  // none 配置下直接卸载窗口，省去动画带来的渲染开销。
  const handleCloseRequest = useCallback(() => {
    if (modalCloseAnimation === 'none') {
      onClose()
      return
    }
    setClosing(true)
  }, [modalCloseAnimation, onClose])

  const handleCloseFinished = useCallback(() => {
    onClose()
  }, [onClose])

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
  }

  const onPointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--spot-x', '50%')
    event.currentTarget.style.setProperty('--spot-y', '0%')
  }

  if (!open) return null

  const rootClassName = [
    styles['app-modal'],
    closing ? styles['app-modal-closing'] : '',
    openPhase === 'prepare' ? styles['app-modal-open-prepare'] : '',
    openPhase === 'animate' ? styles['app-modal-open-animate'] : '',
    maximizing ? styles['app-modal-maximizing'] : '',
    isMax ? styles['app-modal-maximized'] : '',
    minimizing ? styles['app-modal-minimizing'] : '',
    minimizedHidden ? styles['app-modal-minimized-hidden'] : '',
  ]
    .filter(Boolean)
    .join(' ')

  // 外壳放在动画内部：关闭时背景/边框随内容一起裁切或收束，不会提前透明。
  const windowContent = (
    <div
      className={`${styles['app-modal-shell']} ${
        closing ? styles['app-modal-shell-flat'] : ''
      }`}
    >
      <div className={styles['app-modal-frame']}>
        <TitleBar
          {...titleBarProps}
          title={title}
          isMax={isMax!}
          onClose={handleCloseRequest}
          onDragStart={handleTitleDragStart}
        />

        <div className={styles['app-modal-body']}>{children}</div>
      </div>
    </div>
  )

  let animatedContent: ReactNode = windowContent
  if (modalCloseAnimation === 'tvPowerOff') {
    animatedContent = (
      <TvPowerOffClose
        active={closing}
        duration={tvPowerOffDuration}
        onFinished={handleCloseFinished}
      >
        {windowContent}
      </TvPowerOffClose>
    )
  } else if (modalCloseAnimation === 'particleDriftOut') {
    animatedContent = (
      <ParticleDriftOutClose
        active={closing}
        density={particleDensity}
        onFinished={handleCloseFinished}
      >
        {windowContent}
      </ParticleDriftOutClose>
    )
  }

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerLeave={onPointerLeave}
      onPointerMove={onPointerMove}
      className={rootClassName}
      style={{
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height,
        zIndex: modalZIndex ?? BASE_Z_INDEX,
        '--open-scale': OPEN_SCALE,
      } as CSSProperties}
    >
      {animatedContent}

      {!isMax && !isMin && !minimizing && RESIZE_HANDLES.map((direction) => (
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
