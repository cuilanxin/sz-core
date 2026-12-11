import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type MouseEvent,
} from 'react'
import { useTheme } from '@/context/ThemeContext'
import styles from './Taskbar.module.less'
import { useHome } from '@/context/home'
import { appConfigs, type AppConfig } from '@/components/App/app-config'
import type { AppStatus } from '@/context/home/useAppConfig'


interface DockGeometry {
  /** 程序坞内容区中心的视口横坐标，作为指针偏移的参考原点。 */
  centerX: number
  /** 各槽位中心相对内容区中心的水平偏移（基准布局，未放大时测得）。 */
  offsets: number[]
  influenceRadius: number
}

/**
 * 直接读取真实 DOM 槽位的基准布局，而不是按固定数量推算。
 * 常驻图标之外，打开后才显示的非常驻应用（如 ai助手、反馈）也会占据槽位，
 * 硬编码槽位数会让 centers 比实际图标少，导致放大峰值整体错位。
 * 必须在所有槽位都处于基准缩放（scales 为空）时调用，测得的偏移才稳定。
 */
function readGeometry(dock: HTMLElement): DockGeometry {
  const dockRect = dock.getBoundingClientRect()
  const centerX = dockRect.left + dockRect.width / 2
  const slots = Array.from(dock.querySelectorAll<HTMLElement>('[data-dock-slot]'))
  const offsets = slots.map((slot) => {
    const rect = slot.getBoundingClientRect()
    return rect.left + rect.width / 2 - centerX
  })

  return {
    centerX,
    offsets,
    // 影响范围以程序坞自身宽度为基准，窄屏自动收窄，避免波及过多图标。
    influenceRadius: Math.min(160, Math.max(110, dockRect.width * 0.21)),
  }
}

function DockButton(props: {
  appConfig: AppConfig
  appStatus: AppStatus
  isDark: boolean
  scale: number
  isFocused: boolean
  isDragging: boolean
  isDropTarget: boolean
  onDragStart: (appId: string) => void
  onDragEnter: (appId: string) => void
  onDragOver: (event: DragEvent<HTMLButtonElement>) => void
  onDrop: (appId: string) => void
  onDragEnd: () => void
}) {
  const {
    appConfig, isDark, scale, isFocused,
    isDragging, isDropTarget,
    onDragStart, onDragEnter, onDragOver, onDrop, onDragEnd,
  } = props
  const { openApp, appStatusList } = useHome()
  const { appId, appName, icon, color, gradient } = appConfig;
  const isActive = appStatusList?.some(appStatus => appStatus.appId === appId && appStatus.open)

  return (
    <div
      className={[
        styles.taskbarDockSlot,
        isFocused ? styles.taskbarFocused : '',
        isDropTarget ? styles['taskbar-dock-drop-target'] : '',
      ].filter(Boolean).join(' ')}
      data-dock-slot
      style={{ '--dock-slot-scale': scale } as CSSProperties}
    >
      <span className={styles.taskbarDockLabel} aria-hidden="true">
        {appName}
      </span>
      <button
        type="button"
        data-dock-item
        data-app-id={appId}
        draggable
        className={[
          styles.taskbarDockItem,
          isActive && styles.taskbarActive,
          isDragging ? styles['taskbar-dock-dragging'] : '',
        ].filter(Boolean).join(' ')}
        onClick={() => openApp(appId)}
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = 'move'
          event.dataTransfer.setData('text/plain', appId)
          onDragStart(appId)
        }}
        onDragEnter={() => onDragEnter(appId)}
        onDragOver={onDragOver}
        onDrop={(event) => {
          event.preventDefault()
          onDrop(appId)
        }}
        onDragEnd={onDragEnd}
        aria-label={appName}
        style={
          {
            '--dock-scale': scale,
            '--app-gradient': gradient,
            '--icon-color': color,
          } as CSSProperties
        }
      >
        <span
          className={[
            styles.taskbarDockItemIcon,
            appId === 'calendar'
            && isDark
            && styles.taskbarInverted,
          ].filter(Boolean).join(' ')}
        >
          {icon}
        </span>
      </button>
    </div>
  )
}

function Taskbar() {
  const { isDark } = useTheme()
  const { appStatusList, reorderDockApp } = useHome()
  const dockRef = useRef<HTMLDivElement>(null)
  const geometryRef = useRef<DockGeometry | null>(null)
  const [scales, setScales] = useState<number[]>([])
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null)
  // 拖拽换位：记录被拖项与当前悬停的目标项。dragId 用 ref 同步读取，
  // 避免 dataTransfer 在不同浏览器下 getData 的时机差异。
  const [dragId, setDragId] = useState<string | null>(null)
  const dragIdRef = useRef<string | null>(null)
  const [dropTargetId, setDropTargetId] = useState<string | null>(null)


  // 视口/布局变化时丢弃缓存尺寸，避免响应式切换后计算错乱。
  useEffect(() => {
    const reset = () => {
      geometryRef.current = null
      setScales([])
      setFocusedIndex(null)
    }
    window.addEventListener('resize', reset)
    return () => window.removeEventListener('resize', reset)
  }, [])

  // 图标集合变化（打开/关闭非常驻应用、拖拽换位）后槽位布局改变，
  // 必须重新测量，否则仍按旧的槽位数计算放大峰值而错位。
  useEffect(() => {
    geometryRef.current = null
    setScales([])
    setFocusedIndex(null)
  }, [appStatusList])

  const updateMotion = (clientX: number) => {
    const dock = dockRef.current
    if (!dock) return
    const MAX_SCALE = 1.5
    const geometry = geometryRef.current ?? readGeometry(dock)
    geometryRef.current = geometry

    const offsets = geometry.offsets
    // 程序坞用 left:50% + translateX(-50%) 居中，内容区中心即视口中心，
    // 以它为固定参考点，避免槽位变宽后 dock 自身边界移动造成的反馈抖动。
    const pointerOffset = clientX - geometry.centerX

    let peakIndex = 0
    let peakDistance = Number.POSITIVE_INFINITY
    const nextScales = offsets.map((offset, index) => {
      const distance = Math.abs(pointerOffset - offset)
      if (distance < peakDistance) {
        peakDistance = distance
        peakIndex = index
      }
      if (distance >= geometry.influenceRadius) return 1
      const ratio = 1 - distance / geometry.influenceRadius
      // 幂次曲线：峰值附近衰减更快，让选中图标更突出、相邻图标放大更克制。
      return 1 + (MAX_SCALE - 1) * Math.pow(ratio, 2.4)
    })

    // 图标只做纯视觉放大，槽位宽度按放大增量略微增长，间距随放大小幅增加。
    setScales(nextScales)
    setFocusedIndex(peakIndex)
  }

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    updateMotion(event.clientX)
  }

  const handleMouseLeave = () => {
    setScales([])
    setFocusedIndex(null)
  }

  const handleDockDragStart = (appId: string) => {
    dragIdRef.current = appId
    setDragId(appId)
  }

  const handleDockDragEnter = (appId: string) => {
    if (dragIdRef.current && dragIdRef.current !== appId) {
      setDropTargetId(appId)
    }
  }

  const handleDockDragOver = (event: DragEvent<HTMLButtonElement>) => {
    // 允许放置，否则 drop 事件不会触发。
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }

  const handleDockDrop = (appId: string) => {
    const sourceId = dragIdRef.current
    if (sourceId && sourceId !== appId) {
      reorderDockApp(sourceId, appId)
      // 换位后槽位顺序变化，丢弃几何缓存，下一次移动重新测量。
      geometryRef.current = null
    }
    handleDockDragEnd()
  }

  const handleDockDragEnd = () => {
    dragIdRef.current = null
    setDragId(null)
    setDropTargetId(null)
  }

  // const alwaysApp = appStatusList.filter(appStatus => appStatus.taskbarIcon);
  // const conditionalApp = appStatusList.filter
  const { alwaysApp, conditionalApp } = appStatusList.reduce((pre, cur) => {
    if (cur.taskbarIcon) {
      pre.alwaysApp.push(cur)
    } else if(cur.open){
      pre.conditionalApp.push(cur)
    }
    return pre;

  }, { alwaysApp: Array<AppStatus>(), conditionalApp: Array<AppStatus>() })

  const allList = [...alwaysApp, ...conditionalApp]
  
  return (
    <footer className={styles.taskbar} aria-label="程序坞" data-taskbar="">
      <div
        className={styles.taskbarDock}
        ref={dockRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {allList.map((appStatus, index) => {
          // if (!appStatus?.taskbarIcon) return
          const appConfig = appConfigs[appStatus.appId];

          return (
            <Fragment key={appStatus.appId}>
              {appStatus.appId === 'trash' && !!index && (
                <span className={styles.taskbarDockSeparator} aria-hidden="true" />
              )}

              <DockButton
                appConfig={appConfig}
                appStatus={appStatus}
                isDark={isDark}
                scale={scales[index] ?? 1}
                isFocused={focusedIndex === index}
                isDragging={dragId === appStatus.appId}
                isDropTarget={dropTargetId === appStatus.appId}
                onDragStart={handleDockDragStart}
                onDragEnter={handleDockDragEnter}
                onDragOver={handleDockDragOver}
                onDrop={handleDockDrop}
                onDragEnd={handleDockDragEnd}
              />

              {appStatus.appId === 'trash' && index + 1 < allList.length && (
                <span className={styles.taskbarDockSeparator} aria-hidden="true" />
              )}
            </Fragment>
          )
        })}
      </div>
    </footer>
  )
}

export default Taskbar
