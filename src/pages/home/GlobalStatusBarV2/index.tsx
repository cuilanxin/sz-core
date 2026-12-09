import { useEffect, useState } from 'react'
import { Button, Popover, Segmented, Slider } from 'antd'
import {
  BellOutlined,
  MoonOutlined,
  SearchOutlined,
  SlidersOutlined,
  SunOutlined,
  WifiOutlined,
} from '@ant-design/icons'
import { useTheme, type ThemeMode } from '../../../context/ThemeContext'
import styles from './GlobalStatusBar.module.less'

const APP_MENUS = ['文件', '编辑', '显示', '前往', '窗口', '帮助']

function AppleMark() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
      <path d="M17.05 12.54c-.02-2.2 1.8-3.27 1.88-3.32-1.03-1.5-2.63-1.71-3.2-1.73-1.36-.14-2.66.8-3.35.8-.69 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.18-1.54 2.68-.39 6.65 1.11 8.83.73 1.07 1.6 2.27 2.74 2.23 1.1-.04 1.52-.71 2.85-.71 1.33 0 1.7.71 2.86.69 1.18-.02 1.93-1.08 2.65-2.16.84-1.24 1.18-2.43 1.2-2.49-.03-.01-2.3-.88-2.32-3.56zM14.98 5.9c.61-.74 1.02-1.77.91-2.8-.88.04-1.95.59-2.58 1.32-.57.65-1.07 1.7-.94 2.7.98.08 1.99-.5 2.61-1.22z" />
    </svg>
  )
}

function BatteryMark() {
  return (
    <svg viewBox="0 0 28 14" width="25" height="13" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="22" height="13" rx="4" stroke="currentColor" strokeOpacity="0.5" />
      <rect x="2" y="2" width="16" height="10" rx="2.5" fill="currentColor" />
      <path
        d="M24.5 4.6c1.6.45 2.5 1.45 2.5 2.4s-.9 1.95-2.5 2.4V4.6z"
        fill="currentColor"
        fillOpacity="0.5"
      />
    </svg>
  )
}

export default function GlobalStatusBar() {
  const {
    mode,
    brightness,
    glassStrength,
    setMode,
    setBrightness,
    setGlassStrength,
    toggleMode,
    resetTheme,
  } = useTheme()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const timeText = new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now)
  const dateText = new Intl.DateTimeFormat('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).format(now)

  const controlCenter = (
    <div className={styles.globalStatusBarControlCenter}>
      <div className={styles.globalStatusBarControlCard}>
        <div className={styles.globalStatusBarControlCardHead}>
          <span>外观模式</span>
          <span className={styles.globalStatusBarControlCardValue}>{mode === 'light' ? '浅色' : '深色'}</span>
        </div>
        <Segmented
          block
          value={mode}
          onChange={(value) => setMode(value as ThemeMode)}
          options={[
            {
              label: (
                <span className={styles.globalStatusBarSegmentLabel}>
                  <SunOutlined /> 浅色
                </span>
              ),
              value: 'light',
            },
            {
              label: (
                <span className={styles.globalStatusBarSegmentLabel}>
                  <MoonOutlined /> 深色
                </span>
              ),
              value: 'dark',
            },
          ]}
        />
      </div>
      <div className={styles.globalStatusBarControlCard}>
        <div className={styles.globalStatusBarControlCardHead}>
          <span>显示亮度</span>
          <span className={styles.globalStatusBarControlCardValue}>{brightness}%</span>
        </div>
        <div className={styles.globalStatusBarControlCardSlider}>
          <SunOutlined className={styles.globalStatusBarControlCardSliderIcon} />
          <Slider
            min={50}
            max={150}
            step={1}
            value={brightness}
            onChange={setBrightness}
            tooltip={{ formatter: (value) => `${value}%` }}
          />
        </div>
        <Button type="link" size="small" className={styles.globalStatusBarControlCardReset} onClick={resetTheme}>
          恢复默认设置
        </Button>
      </div>
      <div className={styles.globalStatusBarControlCard}>
        <div className={styles.globalStatusBarControlCardHead}>
          <span>毛玻璃强度</span>
          <span className={styles.globalStatusBarControlCardValue}>{glassStrength}%</span>
        </div>
        <div className={styles.globalStatusBarControlCardSlider}>
          <SlidersOutlined className={styles.globalStatusBarControlCardSliderIcon} />
          <Slider
            min={0}
            max={100}
            step={1}
            value={glassStrength}
            onChange={setGlassStrength}
            tooltip={{ formatter: (value) => `${value}%` }}
          />
        </div>
        <p className={styles.globalStatusBarControlCardNote}>0% 为完全透明无模糊，100% 为完整毛玻璃效果。</p>
      </div>
    </div>
  )

  return (
    <header className={styles.globalStatusBar}>
      <div className={styles.globalStatusBarLeft}>
        <button className={`${styles.globalStatusBarStatusIcon} ${styles.globalStatusBarApple}`} type="button" aria-label="苹果菜单">
          <AppleMark />
        </button>
        <span className={styles.globalStatusBarAppName}>访达</span>
        <nav className={styles.globalStatusBarMenus} aria-label="应用菜单">
          {APP_MENUS.map((menu) => (
            <button className={styles.globalStatusBarMenu} type="button" key={menu}>
              {menu}
            </button>
          ))}
        </nav>
      </div>

      <div className={styles.globalStatusBarRight}>
        <button
          className={styles.globalStatusBarStatusIcon}
          type="button"
          aria-label={mode === 'light' ? '切换到深色模式' : '切换到浅色模式'}
          onClick={toggleMode}
        >
          {mode === 'light' ? <MoonOutlined /> : <SunOutlined />}
        </button>
        <button className={styles.globalStatusBarStatusIcon} type="button" aria-label="搜索">
          <SearchOutlined />
        </button>
        <button className={styles.globalStatusBarStatusIcon} type="button" aria-label="通知中心">
          <BellOutlined />
        </button>
        <Popover content={controlCenter} trigger="click" placement="bottomRight" arrow={false}>
          <button className={styles.globalStatusBarStatusIcon} type="button" aria-label="控制中心">
            <SlidersOutlined />
          </button>
        </Popover>
        <span className={styles.globalStatusBarBattery} title="电池 100%">
          <BatteryMark />
        </span>
        <button className={styles.globalStatusBarStatusIcon} type="button" aria-label="无线网络">
          <WifiOutlined />
        </button>
        <span className={styles.globalStatusBarClock}>
          {dateText} {timeText}
        </span>
      </div>
    </header>
  )
}
