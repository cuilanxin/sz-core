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
  itemSize: number
  centers: number[]
  contentWidth: number
  influenceRadius: number
}

interface Restriction {
  MAX_SCALE: number;
  SEPARATOR_WIDTH: number;
  SLOT_COUNT: number;
}

function readGeometry(dock: HTMLElement, restriction: Restriction): DockGeometry | null {
  const { SEPARATOR_WIDTH, SLOT_COUNT } = restriction
  const firstItem = dock.querySelector<HTMLElement>('[data-dock-item]')
  if (!firstItem) return null

  const style = getComputedStyle(dock)
  const itemSize = firstItem.offsetWidth || 52
  const gap = Number.parseFloat(style.gap) || 0

  // 基准布局下各槽位中心相对内容区左边缘的位置。
  // 分隔线去掉 margin 后仅占自身 1px 宽度。
  const centers: number[] = []
  let cursor = 0
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    if (i === 4 || i === SLOT_COUNT - 1) cursor += SEPARATOR_WIDTH
    centers.push(cursor + itemSize / 2)
    cursor += itemSize + gap
  }
  const contentWidth = cursor - gap

  return {
    itemSize,
    centers,
    contentWidth,
    // 影响范围以程序坞自身宽度为基准，窄屏自动收窄，避免波及过多图标。
    influenceRadius: Math.min(160, Math.max(110, contentWidth * 0.21)),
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

  const updateMotion = (clientX: number) => {
    const dock = dockRef.current
    if (!dock) return
    const MAX_SCALE = 1.5
    const SEPARATOR_WIDTH = 1
    const SLOT_COUNT = appStatusList?.filter(app => app.taskbarIcon).length + 1
    const restriction = {
      MAX_SCALE,
      SEPARATOR_WIDTH,
      SLOT_COUNT
    }
    const geometry = geometryRef.current ?? readGeometry(dock, restriction)
    if (!geometry) return
    geometryRef.current = geometry

    // 程序坞居中于视口，用视口中心作为固定参考点，
    // 避免槽位变宽后 dock 自身中心偏移造成的反馈抖动。
    const pointerOffset = clientX - window.innerWidth / 2
    const offsets = geometry.centers.map((center) => center - geometry.contentWidth / 2)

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
  console.log('cuilanxin allList', allList)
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
