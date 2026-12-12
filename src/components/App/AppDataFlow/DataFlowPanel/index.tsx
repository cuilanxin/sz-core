import { useState } from 'react'
import { ApartmentOutlined, CheckCircleFilled, ClockCircleOutlined, PlayCircleFilled } from '@ant-design/icons'
import styles from './index.module.less'

const steps = [
  { title: '数据接入', desc: '多源数据采集与清洗', status: 'done' },
  { title: '线索研判', desc: '智能关联分析', status: 'done' },
  { title: '模型计算', desc: '风险 scoring 模型', status: 'running' },
  { title: '结果输出', desc: '生成研判报告', status: 'pending' },
]

const runs = [
  { name: '工作流 #1024', time: '今天 09:32', status: '已完成' },
  { name: '工作流 #1023', time: '今天 08:15', status: '已完成' },
  { name: '工作流 #1022', time: '昨天 21:40', status: '运行中' },
]

function DataFlowPanel() {
  const [selected, setSelected] = useState(0)

  return (
    <div className={styles['data-flow']}>
      <div className={styles['data-flow-head']}>
        <span className={styles['data-flow-head-icon']}><ApartmentOutlined /></span>
        <div>
          <h2>数侦工作流</h2>
          <p>可视化编排 · 自动化执行</p>
        </div>
      </div>
      <div className={styles['data-flow-body']}>
        <section className={styles['data-flow-section']}>
          <h3>当前流程</h3>
          <div className={styles['data-flow-steps']}>
            {steps.map((step, index) => (
              <button
                key={step.title}
                className={`${styles['data-flow-step']} ${selected === index ? styles['data-flow-step-active'] : ''}`}
                onClick={() => setSelected(index)}
              >
                <span className={`${styles['data-flow-step-icon']} ${styles[`data-flow-step-${step.status}`]}`}>
                  {step.status === 'done' ? <CheckCircleFilled /> : step.status === 'running' ? <PlayCircleFilled /> : <ClockCircleOutlined />}
                </span>
                <span className={styles['data-flow-step-text']}>
                  <strong>{step.title}</strong>
                  <span>{step.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
        <section className={styles['data-flow-section']}>
          <h3>最近运行</h3>
          <div className={styles['data-flow-runs']}>
            {runs.map((run) => (
              <div key={run.name} className={styles['data-flow-run']}>
                <span className={styles['data-flow-run-name']}>{run.name}</span>
                <span className={styles['data-flow-run-time']}>{run.time}</span>
                <span className={styles['data-flow-run-status']}>{run.status}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default DataFlowPanel
