import { useState } from 'react'
import { ToolOutlined, CloudServerOutlined, DatabaseOutlined, SecurityScanOutlined, BellOutlined } from '@ant-design/icons'
import styles from './index.module.less'

const groups = [
  { key: 'system', label: '系统配置', icon: <ToolOutlined /> },
  { key: 'server', label: '服务管理', icon: <CloudServerOutlined /> },
  { key: 'database', label: '数据源', icon: <DatabaseOutlined /> },
  { key: 'security', label: '安全策略', icon: <SecurityScanOutlined /> },
  { key: 'notify', label: '通知设置', icon: <BellOutlined /> },
]

const initialConfigs: Record<string, { name: string; desc: string; enabled: boolean }[]> = {
  system: [
    { name: '运行模式', desc: '生产环境 · 集群部署', enabled: true },
    { name: '自动更新', desc: '每日 03:00 检查版本', enabled: true },
    { name: '调试日志', desc: '记录详细请求日志', enabled: false },
  ],
  server: [
    { name: 'API 网关', desc: '10 个实例 · 运行正常', enabled: true },
    { name: '任务调度', desc: '定时任务 24 项', enabled: true },
    { name: '文件服务', desc: '对象存储已挂载', enabled: false },
  ],
  database: [
    { name: '主数据库', desc: 'PostgreSQL 15 · 已连接', enabled: true },
    { name: '缓存集群', desc: 'Redis · 命中率 96%', enabled: true },
    { name: '搜索引擎', desc: 'Elasticsearch · 待配置', enabled: false },
  ],
  security: [
    { name: '访问控制', desc: '白名单 18 条', enabled: true },
    { name: '双因素认证', desc: '管理员强制开启', enabled: true },
    { name: '操作审计', desc: '保留 180 天', enabled: false },
  ],
  notify: [
    { name: '邮件通知', desc: '告警发送至运维组', enabled: true },
    { name: '短信通知', desc: '仅严重级别告警', enabled: false },
    { name: '站内消息', desc: '实时推送', enabled: true },
  ],
}

function OpsConfigPanel() {
  const [active, setActive] = useState('system')
  const [configs, setConfigs] = useState(initialConfigs)

  const toggle = (group: string, index: number) => {
    setConfigs((prev) => ({
      ...prev,
      [group]: prev[group].map((item, i) =>
        i === index ? { ...item, enabled: !item.enabled } : item,
      ),
    }))
  }

  const current = groups.find((g) => g.key === active)!

  return (
    <div className={styles['ops-config']}>
      <aside className={styles['ops-config-aside']}>
        <div className={styles['ops-config-brand']}>
          <span className={styles['ops-config-brand-icon']}><ToolOutlined /></span>
          <span>运维配置中心</span>
        </div>
        <nav className={styles['ops-config-nav']}>
          {groups.map((g) => (
            <button
              key={g.key}
              className={`${styles['ops-config-nav-item']} ${active === g.key ? styles['ops-config-nav-active'] : ''}`}
              onClick={() => setActive(g.key)}
            >
              <span className={styles['ops-config-nav-icon']}>{g.icon}</span>
              {g.label}
            </button>
          ))}
        </nav>
      </aside>
      <main className={styles['ops-config-main']}>
        <div className={styles['ops-config-header']}>
          <h2>{current.label}</h2>
          <span>共 {configs[active].length} 项配置</span>
        </div>
        <div className={styles['ops-config-list']}>
          {configs[active].map((item, index) => (
            <div key={item.name} className={styles['ops-config-row']}>
              <div className={styles['ops-config-row-info']}>
                <strong>{item.name}</strong>
                <span>{item.desc}</span>
              </div>
              <button
                className={`${styles['ops-config-switch']} ${item.enabled ? styles['ops-config-switch-on'] : ''}`}
                onClick={() => toggle(active, index)}
                aria-label={`切换 ${item.name}`}
              >
                <span className={styles['ops-config-switch-knob']} />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

export default OpsConfigPanel
