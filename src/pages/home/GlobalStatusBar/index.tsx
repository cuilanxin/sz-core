import { useEffect, useState, type CSSProperties } from 'react'
import { Button, Popover, Segmented, Slider, Tooltip, theme } from 'antd'
import {
  ClockCircleOutlined,
  EnvironmentOutlined,
  IdcardOutlined,
  MobileOutlined,
  MoonOutlined,
  PhoneOutlined,
  RadarChartOutlined,
  ReloadOutlined,
  SearchOutlined,
  SlidersOutlined,
  SunOutlined,
  ToolOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { useTheme, type ThemeMode } from '@/context/ThemeContext'
import {
  readSession,
  SESSION_KEY,
  type LoginSession,
} from '@/utils/session'
import UserCard from './UserCard'
import styles from './GlobalStatusBar.module.less'

interface DutyMember {
  name: string
  role: string
  status: '在岗' | '待命'
  phone: string
  place: string
}

const DUTY_MEMBERS: DutyMember[] = [
  {
    name: '王强',
    role: '值班领导',
    status: '在岗',
    phone: '138 0000 0001',
    place: '指挥中心',
  },
  {
    name: '李娜',
    role: '数据研判',
    status: '在岗',
    phone: '138 0000 0002',
    place: '研判室',
  },
  {
    name: '赵明',
    role: '技术保障',
    status: '待命',
    phone: '138 0000 0003',
    place: '机房值守',
  },
]

export default function GlobalStatusBar() {
  const {
    mode,
    brightness,
    glassStrength,
    setMode,
    setBrightness,
    setGlassStrength,
    resetTheme,
  } = useTheme()
  const { token } = theme.useToken()
  const [session, setSession] = useState<LoginSession | null>(() => readSession())

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === SESSION_KEY) {
        setSession(readSession())
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const displayName = session?.account.trim() || '访客'
  const roleText = session ? session.roleName : '访客模式'
  const onDutyCount = DUTY_MEMBERS.filter((member) => member.status === '在岗').length

  const dutyCard = (
    <div className={styles['global-status-bar-duty-card']}>
      <div className={styles['global-status-bar-duty-card-head']}>
        <span>今日值班人员</span>
        <span className={styles['global-status-bar-duty-badge']}>
          在岗 {onDutyCount} / 共 {DUTY_MEMBERS.length}
        </span>
      </div>

      <div className={styles['global-status-bar-duty-list']}>
        {DUTY_MEMBERS.map((member) => (
          <div className={styles['global-status-bar-duty-item']} key={member.name}>
            <span className={styles['global-status-bar-duty-item-avatar']} aria-hidden="true">
              <IdcardOutlined />
            </span>
            <span className={styles['global-status-bar-duty-item-meta']}>
              <span className={styles['global-status-bar-duty-item-name']}>
                {member.name}
                <span className={styles['global-status-bar-duty-item-role']}>{member.role}</span>
              </span>
              <span className={styles['global-status-bar-duty-item-contact']}>
                <PhoneOutlined /> {member.phone}
                <EnvironmentOutlined /> {member.place}
              </span>
            </span>
            <span
              className={`${styles['global-status-bar-duty-item-status']} ${member.status === '在岗'
                  ? styles['global-status-bar-duty-item-status-on']
                  : styles['global-status-bar-duty-item-status-standby']
                }`}
            >
              {member.status}
            </span>
          </div>
        ))}
      </div>

      <div className={styles['global-status-bar-duty-card-foot']}>
        <ClockCircleOutlined />
        <span>值班时间 08:00 - 18:00</span>
        <MobileOutlined />
        <span>应急联络 110 / 119</span>
      </div>
    </div>
  )

  const controlCenter = (
    <div className={styles['global-status-bar-control-center']}>
      <div className={styles['global-status-bar-control-card']}>
        <div className={styles['global-status-bar-control-card-head']}>
          <span>外观模式</span>
          <span className={styles['global-status-bar-control-card-value']}>
            {mode === 'light' ? '浅色' : '深色'}
          </span>
        </div>
        <Segmented
          block
          value={mode}
          onChange={(value) => setMode(value as ThemeMode)}
          options={[
            {
              label: (
                <span className={styles['global-status-bar-segment-label']}>
                  <SunOutlined /> 浅色
                </span>
              ),
              value: 'light',
            },
            {
              label: (
                <span className={styles['global-status-bar-segment-label']}>
                  <MoonOutlined /> 深色
                </span>
              ),
              value: 'dark',
            },
          ]}
        />
      </div>
      <div className={styles['global-status-bar-control-card']}>
        <div className={styles['global-status-bar-control-card-head']}>
          <span>显示亮度</span>
          <span className={styles['global-status-bar-control-card-value']}>{brightness}%</span>
        </div>
        <div className={styles['global-status-bar-control-card-slider']}>
          <SunOutlined className={styles['global-status-bar-control-card-slider-icon']} />
          <Slider
            min={50}
            max={150}
            step={1}
            value={brightness}
            onChange={setBrightness}
            tooltip={{ formatter: (value) => `${value}%` }}
          />
        </div>
      </div>
      <div className={styles['global-status-bar-control-card']}>
        <div className={styles['global-status-bar-control-card-head']}>
          <span>毛玻璃强度</span>
          <span className={styles['global-status-bar-control-card-value']}>{glassStrength}%</span>
        </div>
        <div className={styles['global-status-bar-control-card-slider']}>
          <SlidersOutlined className={styles['global-status-bar-control-card-slider-icon']} />
          <Slider
            min={0}
            max={100}
            step={1}
            value={glassStrength}
            onChange={setGlassStrength}
            tooltip={{ formatter: (value) => `${value}%` }}
          />
        </div>
        <p className={styles['global-status-bar-control-card-note']}>
          0% 为完全透明无模糊，100% 为完整毛玻璃效果。
        </p>
      </div>

      {/* 恢复默认设置作用于整个控制面板，独立放底部，避免被误认为只重置亮度 */}
      <div className={styles['global-status-bar-control-footer']}>
        <Button
          type="link"
          size="small"
          icon={<ReloadOutlined />}
          className={styles['global-status-bar-control-footer-reset']}
          onClick={resetTheme}
        >
          恢复默认设置
        </Button>
        <span className={styles['global-status-bar-control-footer-note']}>
          重置外观、亮度与毛玻璃强度
        </span>
      </div>
    </div>
  )

  const userPopover = (
    <div className={styles['global-status-bar-user-popover']}>
      <UserCard name={displayName} role={roleText} />
    </div>
  )

  const rootStyle = {
    '--status-accent': token.colorPrimary,
  } as CSSProperties

  return (
    <header className={styles['global-status-bar']} style={rootStyle}>
      <div className={styles['global-status-bar-left']}>
        <div className={styles['global-status-bar-brand']}>
          <span className={styles['global-status-bar-brand-icon']} aria-hidden="true">
            <RadarChartOutlined />
          </span>
          <span className={styles['global-status-bar-brand-name']}>卫辉数侦战略平台</span>
        </div>

        <Tooltip title="查看今日值班人员" placement="bottom">
          <Popover 
            content={dutyCard} 
            trigger="click" 
            placement="bottomLeft" 
            arrow
          >
            <button
              className={styles['global-status-bar-duty-trigger']}
              type="button"
              aria-label="值班人员"
            >
              <UserOutlined />
              <span className={styles['global-status-bar-duty-trigger-label']}>值班人员</span>
            </button>
          </Popover>
        </Tooltip>
      </div>

      <div className={styles['global-status-bar-right']}>
        {/* 一键整理：先完成样式与入口，具体整理能力后续接入 */}
        <Tooltip title="一键整理桌面" placement="bottom">
          <button
            // className={styles['global-status-bar-tidy']}
            className={styles['global-status-bar-duty-trigger']}
            type="button"
            aria-label="一键整理"
          >
            <ToolOutlined />
            <span className={styles['global-status-bar-trigger-label']}>一键整理</span>
          </button>
        </Tooltip>

        <Tooltip title="搜索" placement="bottom">
          <button className={styles['global-status-bar-action']} type="button" aria-label="搜索">
            <SearchOutlined />
          </button>
        </Tooltip>

        <Tooltip title="控制中心" placement="bottom">
          <Popover 
            content={controlCenter} 
            trigger="click" 
            placement="bottomRight" 
            arrow
          >
            <button
              className={styles['global-status-bar-action']}
              type="button"
              aria-label="控制中心"
            >
              <SlidersOutlined />
            </button>
          </Popover>
        </Tooltip>

        <span className={styles['global-status-bar-divider']} aria-hidden="true" />

        <Tooltip title="用户信息" placement="bottom">
          <Popover 
            content={userPopover} 
            trigger="click" 
            placement="bottomRight" 
            arrow
          >
            <div className={styles['global-status-bar-user']} role="button" tabIndex={0}>
              <span className={styles['global-status-bar-user-avatar']} aria-hidden="true">
                <UserOutlined />
              </span>
              <span className={styles['global-status-bar-user-meta']}>
                <span className={styles['global-status-bar-user-name']}>{displayName}</span>
                <span className={styles['global-status-bar-user-role']}>{roleText}</span>
              </span>
            </div>
          </Popover>
        </Tooltip>
      </div>
    </header>
  )
}
