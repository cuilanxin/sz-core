import { useState } from 'react'
import { BarChartOutlined } from '@ant-design/icons'
import styles from './index.module.less'

const metrics = [
  { label: '今日接入数据', value: '12,846', delta: '+8.2%', up: true },
  { label: '活跃线索', value: '3,291', delta: '+12.5%', up: true },
  { label: '研判完成率', value: '96.4%', delta: '+1.8%', up: true },
  { label: '待处理告警', value: '27', delta: '-5.1%', up: false },
]

const bars = [42, 58, 35, 72, 64, 88, 76, 92, 68, 80, 55, 70]

const table = [
  { name: '数据接入总量', today: '12,846', week: '89,240', rate: '99.2%' },
  { name: '线索关联分析', today: '3,291', week: '21,605', rate: '96.4%' },
  { name: '风险模型命中', today: '486', week: '3,182', rate: '91.7%' },
]

function DataCenterPanel() {
  const [range, setRange] = useState('今日')

  return (
    <div className={styles['data-center']}>
      <div className={styles['data-center-head']}>
        <span className={styles['data-center-head-icon']}><BarChartOutlined /></span>
        <div>
          <h2>数据展示中心</h2>
          <p>数据概览与趋势分析</p>
        </div>
        <div className={styles['data-center-tabs']}>
          {['今日', '近7天', '近30天'].map((r) => (
            <button
              key={r}
              className={`${styles['data-center-tab']} ${range === r ? styles['data-center-tab-active'] : ''}`}
              onClick={() => setRange(r)}
            >{r}</button>
          ))}
        </div>
      </div>
      <div className={styles['data-center-metrics']}>
        {metrics.map((m) => (
          <div key={m.label} className={styles['data-center-metric']}>
            <span className={styles['data-center-metric-label']}>{m.label}</span>
            <strong className={styles['data-center-metric-value']}>{m.value}</strong>
            <span className={`${styles['data-center-metric-delta']} ${m.up ? styles['data-center-up'] : styles['data-center-down']}`}>
              {m.up ? <span>▲</span> : <span>▼</span>} {m.delta}
            </span>
          </div>
        ))}
      </div>
      <div className={styles['data-center-chart']}>
        <h3>数据量趋势</h3>
        <div className={styles['data-center-bars']}>
          {bars.map((h, i) => (
            <span key={i} className={styles['data-center-bar']} style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
      <div className={styles['data-center-table']}>
        <h3>业务指标</h3>
        <div className={styles['data-center-tr']}>
          <span>指标</span><span>{range}</span><span>本周</span><span>完成率</span>
        </div>
        {table.map((row) => (
          <div key={row.name} className={styles['data-center-tr']}>
            <span>{row.name}</span><span>{row.today}</span><span>{row.week}</span><span>{row.rate}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DataCenterPanel
