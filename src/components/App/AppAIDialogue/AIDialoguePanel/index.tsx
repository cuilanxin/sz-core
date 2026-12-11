import { useState, type KeyboardEvent } from 'react'
import { Button, Input } from 'antd'
import {
  RobotOutlined,
  SendOutlined,
  UserOutlined,
  BulbOutlined,
  ClockCircleOutlined,
  PlusOutlined,
} from '@ant-design/icons'
import styles from './index.module.less'

interface Message {
  id: number
  role: 'assistant' | 'user'
  content: string
  time: string
}

/** 写死的演示对话，仅用于先看样式。 */
const INITIAL_MESSAGES: Message[] = [
  {
    id: 1,
    role: 'assistant',
    content: '你好，我是你的 AI 助手，有什么可以帮你的吗？',
    time: '09:30',
  },
  {
    id: 2,
    role: 'user',
    content: '帮我总结一下今天的工作重点。',
    time: '09:31',
  },
  {
    id: 3,
    role: 'assistant',
    content:
      '当然。今天主要有三件事：完成桌面应用的交互验收、整理反馈建议、以及确认 AI 助手的样式方案。需要我展开哪一项？',
    time: '09:31',
  },
  {
    id: 4,
    role: 'assistant',
    content:
      '另外提醒一下，下午 3 点有一个设计评审，记得提前准备好演示环境。',
    time: '09:32',
  },
]

const QUICK_PROMPTS = ['帮我写一段周报', '解释这段代码', '给我一些灵感']

/** AI 对话面板：消息写死在组件内，输入仅做本地追加，不接后端。 */
function AIDialoguePanel() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES)
  const [draft, setDraft] = useState('')

  const send = (text: string) => {
    const value = text.trim()
    if (!value) return
    setMessages((current) => [
      ...current,
      {
        id: Date.now(),
        role: 'user',
        content: value,
        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      },
    ])
    setDraft('')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      send(draft)
    }
  }

  return (
    <div className={styles['ai-dialogue']}>
      <aside className={styles['ai-dialogue-sidebar']}>
        <Button type="primary" block icon={<PlusOutlined />} className={styles['ai-dialogue-new']}>
          新建对话
        </Button>
        <div className={styles['ai-dialogue-history']}>
          <div className={styles['ai-dialogue-history-item'] + ' ' + styles['ai-dialogue-history-active']}>
            <RobotOutlined />
            <span>工作助手</span>
          </div>
          <div className={styles['ai-dialogue-history-item']}>
            <BulbOutlined />
            <span>灵感收集</span>
          </div>
          <div className={styles['ai-dialogue-history-item']}>
            <ClockCircleOutlined />
            <span>历史记录</span>
          </div>
        </div>
        <div className={styles['ai-dialogue-sidebar-foot']}>演示版本 · 对话内容仅供预览</div>
      </aside>

      <main className={styles['ai-dialogue-main']}>
        <header className={styles['ai-dialogue-header']}>
          <span className={styles['ai-dialogue-header-avatar']}>
            <RobotOutlined />
          </span>
          <div>
            <div className={styles['ai-dialogue-header-title']}>AI 助手</div>
            <div className={styles['ai-dialogue-header-status']}>在线 · 随时为你服务</div>
          </div>
        </header>

        <div className={styles['ai-dialogue-messages']}>
          {messages.map((message) => (
            <div
              key={message.id}
              className={
                styles['ai-dialogue-message'] +
                ' ' +
                (message.role === 'user'
                  ? styles['ai-dialogue-message-user']
                  : styles['ai-dialogue-message-assistant'])
              }
            >
              <span className={styles['ai-dialogue-avatar']}>
                {message.role === 'user' ? <UserOutlined /> : <RobotOutlined />}
              </span>
              <div className={styles['ai-dialogue-bubble-wrap']}>
                <div className={styles['ai-dialogue-bubble']}>{message.content}</div>
                <div className={styles['ai-dialogue-time']}>{message.time}</div>
              </div>
            </div>
          ))}
        </div>

        <div className={styles['ai-dialogue-composer']}>
          <div className={styles['ai-dialogue-quick']}>
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className={styles['ai-dialogue-quick-item']}
                onClick={() => send(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
          <div className={styles['ai-dialogue-input-row']}>
            <Input.TextArea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="给 AI 助手发送消息，Enter 发送，Shift + Enter 换行"
              autoSize={{ minRows: 1, maxRows: 4 }}
              className={styles['ai-dialogue-input']}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={() => send(draft)}
              disabled={!draft.trim()}
              className={styles['ai-dialogue-send']}
            >
              发送
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}

export default AIDialoguePanel
