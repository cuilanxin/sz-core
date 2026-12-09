import { type CSSProperties } from 'react'
import { theme } from 'antd'
import { RadarChartOutlined } from '@ant-design/icons'
import styles from './index.module.less'
import Duty from './Duty'
import Tidy from './Tidy'
import Search from './Search'
import ControlCenter from './ControlCenter'
import UserInfo from './UserInfo'

function GlobalStatusBar() {
  const { token } = theme.useToken()

  const rootStyle = {
    '--status-accent': token.colorPrimary,
  } as CSSProperties

  return (
    <header
      className={styles['global-status-bar']}
      style={rootStyle}
      data-global-status-bar=""
    >
      <div className={styles['global-status-bar-left']}>
        <div className={styles['global-status-bar-brand']}>
          <span className={styles['global-status-bar-brand-icon']} aria-hidden="true">
            <RadarChartOutlined />
          </span>
          <span className={styles['global-status-bar-brand-name']}>数侦战略平台</span>
        </div>

        <Duty />
      </div>

      <div className={styles['global-status-bar-right']}>
        <Tidy />
        <Search />
        <ControlCenter />

        <span className={styles['global-status-bar-divider']} aria-hidden="true" />

        <UserInfo />
      </div>
    </header>
  )
}

export default GlobalStatusBar
