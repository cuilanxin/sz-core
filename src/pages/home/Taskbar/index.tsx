import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react'
import {
  CalendarOutlined,
  CodeOutlined,
  CompassOutlined,
  DeleteOutlined,
  FileTextOutlined,
  MailOutlined,
  MessageOutlined,
  PictureOutlined,
  PlayCircleFilled,
  SettingOutlined,
  SmileOutlined,
} from '@ant-design/icons'
import { useHome } from '@/context/home'
import { useTheme } from '../../../context/ThemeContext'
import styles from './Taskbar.module.less'


interface DockApp {
  id: string
  name: string
  icon: ReactNode
  gradient: string
}

const DOCK_APPS: DockApp[] = [
  { id: 'finder', name: '访达', icon: <SmileOutlined />, gradient: 'linear-gradient(145deg, #4aa8ff, #0a63d9)' },
  { id: 'safari', name: 'Safari 浏览器', icon: <CompassOutlined />, gradient: 'linear-gradient(145deg, #5ac8fa, #0a84ff)' },
  { id: 'messages', name: '信息', icon: <MessageOutlined />, gradient: 'linear-gradient(145deg, #6ff08a, #1fbf4d)' },
  { id: 'mail', name: '邮件', icon: <MailOutlined />, gradient: 'linear-gradient(145deg, #69b7ff, #1269e8)' },
  { id: 'photos', name: '照片', icon: <PictureOutlined />, gradient: 'linear-gradient(145deg, #ff8bd1, #ff375f 55%, #ff9f0a)' },
  { id: 'music', name: '音乐', icon: <PlayCircleFilled />, gradient: 'linear-gradient(145deg, #ff6f9c, #fa1e5b)' },
  { id: 'calendar', name: '日历', icon: <CalendarOutlined />, gradient: 'linear-gradient(145deg, #ffffff, #e9e9ed)' },
  { id: 'notes', name: '备忘录', icon: <FileTextOutlined />, gradient: 'linear-gradient(145deg, #ffe27a, #ffc107)' },
  { id: 'terminal', name: '终端', icon: <CodeOutlined />, gradient: 'linear-gradient(145deg, #4a4a4f, #1c1c1e)' },
  { id: 'settings', name: '系统设置', icon: <SettingOutlined />, gradient: 'linear-gradient(145deg, #b0b0b8, #6e6e73)' },
]

const TRASH_APP: DockApp = {
  id: 'trash',
  name: '废纸篓',
  icon: <DeleteOutlined />,
  gradient: 'linear-gradient(145deg, #d8d8de, #a0a0a8)',
}

const MAX_SCALE = 1.5
const SEPARATOR_WIDTH = 1
const SLOT_COUNT = DOCK_APPS.length + 1

interface DockGeometry {
  itemSize: number
  centers: number[]
  contentWidth: number
  influenceRadius: number
}

function readGeometry(dock: HTMLElement): DockGeometry | null {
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

function DockButton({
  app,
  isDark,
  scale,
  isFocused,
}: {
  app: DockApp
  isDark: boolean
  scale: number
  isFocused: boolean
}) {
  const { activeAppId, openApp } = useHome()
  const isActive = activeAppId === app.id

  return (
    <div
      className={`${styles.taskbarDockSlot}${isFocused ? ` ${styles.taskbarFocused}` : ''}`}
      data-dock-slot
      style={{ '--dock-slot-scale': scale } as CSSProperties}
    >
      <span className={styles.taskbarDockLabel} aria-hidden="true">
        {app.name}
      </span>
      <button
        type="button"
        data-dock-item
        className={`${styles.taskbarDockItem}${isActive ? ` ${styles.taskbarActive}` : ''}`}
        onClick={() => openApp(app.id)}
        aria-label={app.name}
        style={
          {
            '--dock-scale': scale,
            '--app-gradient': app.gradient,
          } as CSSProperties
        }
      >
        <span
          className={`${styles.taskbarDockItemIcon}${app.id === 'calendar' && isDark ? ` ${styles.taskbarInverted}` : ''}`}
        >
          {app.icon}
        </span>
      </button>
    </div>
  )
}

function Taskbar() {
  const { isDark } = useTheme()
  const dockRef = useRef<HTMLDivElement>(null)
  const geometryRef = useRef<DockGeometry | null>(null)
  const [scales, setScales] = useState<number[]>([])
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null)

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

    const geometry = geometryRef.current ?? readGeometry(dock)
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

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => updateMotion(event.clientX)
  const handleMouseLeave = () => {
    setScales([])
    setFocusedIndex(null)
  }

  return (
    <footer className={styles.taskbar} aria-label="程序坞">
      <div
        className={styles.taskbarDock}
        ref={dockRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {DOCK_APPS.map((app, index) => (
          <Fragment key={app.id}>
            {index === 4 && <span className={styles.taskbarDockSeparator} aria-hidden="true" />}
            <DockButton
              app={app}
              isDark={isDark}
              scale={scales[index] ?? 1}
              isFocused={focusedIndex === index}
            />
          </Fragment>
        ))}
        <span className={styles.taskbarDockSeparator} aria-hidden="true" />
        <DockButton
          app={TRASH_APP}
          isDark={isDark}
          scale={scales[DOCK_APPS.length] ?? 1}
          isFocused={focusedIndex === DOCK_APPS.length}
        />
      </div>
    </footer>
  )
}

export default Taskbar
