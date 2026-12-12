import { BulbOutlined, SendOutlined, StarOutlined } from '@ant-design/icons'
import styles from './index.module.less'

const abilities = ['线索关联', '画像分析', '轨迹研判', '报告生成']

const messages = [
  { role: 'assistant', text: '您好，我是智慧侦查助手。可以帮我分析线索、生成画像或研判轨迹。' },
  { role: 'user', text: '帮我分析一下近期的高频线索。' },
  { role: 'assistant', text: '已检索近 7 天数据，共发现 3 类高频线索，建议优先关注资金异常流动。' },
]

function SmartAssistantPanel() {
  return (
    <div className={styles['smart-assistant']}>
      <aside className={styles['smart-assistant-aside']}>
        <div className={styles['smart-assistant-brand']}>
          <span className={styles['smart-assistant-brand-icon']}><BulbOutlined /></span>
          <span>智慧侦查助手</span>
        </div>
        <div className={styles['smart-assistant-ability']}>
          <h4>能力清单</h4>
          {abilities.map((a) => (
            <div key={a} className={styles['smart-assistant-ability-item']}>{a}</div>
          ))}
        </div>
      </aside>
      <main className={styles['smart-assistant-main']}>
        <div className={styles['smart-assistant-head']}>
          <span className={styles['smart-assistant-avatar']}><StarOutlined /></span>
          <div>
            <strong>侦查助手</strong>
            <span>在线 · 随时为您服务</span>
          </div>
        </div>
        <div className={styles['smart-assistant-messages']}>
          {messages.map((m, i) => (
            <div
              key={i}
              className={`${styles['smart-assistant-msg']} ${m.role === 'user' ? styles['smart-assistant-msg-user'] : ''}`}
            >
              {m.text}
            </div>
          ))}
        </div>
        <div className={styles['smart-assistant-input']}>
          <span>请输入您想查询的内容…</span>
          <button aria-label="发送"><SendOutlined /></button>
        </div>
      </main>
    </div>
  )
}

export default SmartAssistantPanel
