import { useState } from 'react'
import { SafetyCertificateOutlined, CheckCircleFilled, WarningFilled, CloseCircleFilled } from '@ant-design/icons'
import styles from './index.module.less'

const controls = [
  { name: '网络访问控制', scope: '全部终端', status: 'normal', detail: '策略生效 · 无异常' },
  { name: '数据出境审计', scope: '核心业务', status: 'normal', detail: '今日审计 128 次' },
  { name: '设备合规检查', scope: '办公终端', status: 'warning', detail: '3 台设备待处理' },
  { name: '账号权限复核', scope: '管理系统', status: 'normal', detail: '本月已复核' },
  { name: '日志留存策略', scope: '全部系统', status: 'error', detail: '2 项配置不达标' },
]

function ControlPlatformPanel() {
  const [selected, setSelected] = useState(0)

  return (
    <div className={styles['control-platform']}>
      <div className={styles['control-platform-head']}>
        <span className={styles['control-platform-head-icon']}><SafetyCertificateOutlined /></span>
        <div>
          <h2>基础管控平台</h2>
          <p>统一管控 · 合规监测</p>
        </div>
      </div>
      <div className={styles['control-platform-summary']}>
        <span><CheckCircleFilled /> 正常 3</span>
        <span><WarningFilled /> 告警 1</span>
        <span><CloseCircleFilled /> 异常 1</span>
      </div>
      <div className={styles['control-platform-list']}>
        {controls.map((c, index) => (
          <button
            key={c.name}
            className={`${styles['control-platform-item']} ${selected === index ? styles['control-platform-item-active'] : ''}`}
            onClick={() => setSelected(index)}
          >
            <span className={`${styles['control-platform-dot']} ${styles[`control-platform-${c.status}`]}`} />
            <span className={styles['control-platform-info']}>
              <strong>{c.name}</strong>
              <span>{c.scope} · {c.detail}</span>
            </span>
            <span className={styles['control-platform-arrow']}>›</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default ControlPlatformPanel
