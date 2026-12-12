import { useState } from 'react'
import {
  AppstoreOutlined, FileSearchOutlined, BarChartOutlined, TeamOutlined,
  CalendarOutlined, NotificationOutlined, DatabaseOutlined, AuditOutlined,
} from '@ant-design/icons'
import styles from './index.module.less'

const modules = [
  { icon: <FileSearchOutlined />, name: '线索管理', desc: '28 条待研判', color: '#0a84ff' },
  { icon: <BarChartOutlined />, name: '数据分析', desc: '12 份报表', color: '#30d158' },
  { icon: <TeamOutlined />, name: '协同办公', desc: '6 个团队', color: '#bf5af2' },
  { icon: <CalendarOutlined />, name: '日程任务', desc: '5 项待办', color: '#ff9f0a' },
  { icon: <NotificationOutlined />, name: '通知公告', desc: '3 条未读', color: '#ff453a' },
  { icon: <DatabaseOutlined />, name: '资源管理', desc: '960 条资源', color: '#00c7be' },
  { icon: <AuditOutlined />, name: '审批流程', desc: '2 项待批', color: '#5e6ad2' },
  { icon: <AppstoreOutlined />, name: '全部应用', desc: '浏览更多', color: '#8e8e93' },
]

function BusinessCenterPanel() {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <div className={styles['business-center']}>
      <div className={styles['business-center-head']}>
        <span className={styles['business-center-head-icon']}><AppstoreOutlined /></span>
        <div>
          <h2>综合业务中心</h2>
          <p>一站式业务入口，快速访问常用模块</p>
        </div>
      </div>
      <div className={styles['business-center-grid']}>
        {modules.map((m) => (
          <button
            key={m.name}
            className={`${styles['business-center-card']} ${selected === m.name ? styles['business-center-card-active'] : ''}`}
            onClick={() => setSelected(m.name)}
          >
            <span className={styles['business-center-card-icon']} style={{ background: m.color }}>{m.icon}</span>
            <strong>{m.name}</strong>
            <span className={styles['business-center-card-desc']}>{m.desc}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default BusinessCenterPanel
