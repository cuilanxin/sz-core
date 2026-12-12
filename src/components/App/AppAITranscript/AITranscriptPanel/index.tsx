import { useState } from 'react'
import { EditOutlined, AudioOutlined, FileTextOutlined, ClockCircleOutlined } from '@ant-design/icons'
import styles from './index.module.less'

const transcripts = [
  { title: '询问笔录 · 张某某', time: '今天 10:15', duration: '18:32', status: '已转写' },
  { title: '讯问笔录 · 李某', time: '昨天 16:40', duration: '32:10', status: '已转写' },
  { title: '谈话记录 · 王某', time: '昨天 09:20', duration: '12:05', status: '转写中' },
  { title: '询问笔录 · 陈某某', time: '12月08日', duration: '25:48', status: '已转写' },
]

const lines = [
  { speaker: '侦查员', text: '请说一下当时的具体情况。' },
  { speaker: '当事人', text: '好的，那天下午我大约三点到达现场……' },
  { speaker: '侦查员', text: '有没有可以佐证的材料或者证人？' },
  { speaker: '当事人', text: '有的，我当时和同事在一起，他可以证明。' },
]

function AITranscriptPanel() {
  const [selected, setSelected] = useState(0)

  return (
    <div className={styles['ai-transcript']}>
      <aside className={styles['ai-transcript-aside']}>
        <div className={styles['ai-transcript-brand']}>
          <span className={styles['ai-transcript-brand-icon']}><EditOutlined /></span>
          <span>AI智能笔录</span>
        </div>
        <div className={styles['ai-transcript-list']}>
          {transcripts.map((t, index) => (
            <button
              key={t.title}
              className={`${styles['ai-transcript-item']} ${selected === index ? styles['ai-transcript-item-active'] : ''}`}
              onClick={() => setSelected(index)}
            >
              <FileTextOutlined />
              <span>
                <strong>{t.title}</strong>
                <span>{t.time} · {t.duration}</span>
              </span>
            </button>
          ))}
        </div>
      </aside>
      <main className={styles['ai-transcript-main']}>
        <div className={styles['ai-transcript-bar']}>
          <span><AudioOutlined /> 实时语音转写</span>
          <span className={styles['ai-transcript-status']}>{transcripts[selected].status}</span>
        </div>
        <div className={styles['ai-transcript-lines']}>
          {lines.map((line, i) => (
            <div key={i} className={styles['ai-transcript-line']}>
              <span className={styles['ai-transcript-speaker']}>{line.speaker}</span>
              <p>{line.text}</p>
            </div>
          ))}
        </div>
        <div className={styles['ai-transcript-footer']}>
          <ClockCircleOutlined /> 已自动生成摘要与关键词标记
        </div>
      </main>
    </div>
  )
}

export default AITranscriptPanel
