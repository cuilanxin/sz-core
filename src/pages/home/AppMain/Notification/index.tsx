import { useState, type ReactNode } from 'react'
import {
  CheckCircleFilled,
  CommentOutlined,
  DownloadOutlined,
  MailOutlined,
  NotificationOutlined,
} from '@ant-design/icons'
import styles from './index.module.less'

interface Notice {
  id: string
  title: string
  desc: string
  time: string
  icon: ReactNode
  color: string
  read: boolean
}

const INITIAL_NOTICES: Notice[] = [
  {
    id: '1',
    title: '项目更新',
    desc: 'Web Desktop v2.4 已发布，新增桌面小组件与主题自定义。',
    time: '刚刚',
    icon: <DownloadOutlined />,
    color: '#0a84ff',
    read: false,
  },
  {
    id: '2',
    title: '新消息',
    desc: '设计团队邀请你查看最新的组件规范文档。',
    time: '12 分钟前',
    icon: <CommentOutlined />,
    color: '#bf5af2',
    read: false,
  },
  {
    id: '3',
    title: '邮件提醒',
    desc: '你收到了一封来自 product@webdesktop 的邮件。',
    time: '1 小时前',
    icon: <MailOutlined />,
    color: '#30d158',
    read: false,
  },
  {
    id: '4',
    title: '邮件提醒',
    desc: '你收到了一封来自 product@webdesktop 的邮件。',
    time: '2 小时前',
    icon: <MailOutlined />,
    color: '#30d158',
    read: false,
  },
  {
    id: '6',
    title: '邮件提醒',
    desc: '你收到了一封来自 product@webdesktop 的邮件。',
    time: '2 小时前',
    icon: <MailOutlined />,
    color: '#30d158',
    read: false,
  },
]

export default function Notification() {
  const [notices, setNotices] = useState<Notice[]>(INITIAL_NOTICES)

  const unreadCount = notices.filter((notice) => !notice.read).length

  const markRead = (id: string) => {
    setNotices((current) =>
      current.map((notice) => (notice.id === id ? { ...notice, read: true } : notice)),
    )
  }

  const clearAll = () => setNotices([])

  return (
    <section className={styles.notification} aria-label="消息信息卡片">
      <div className={styles.notificationHead}>
        <div className={styles.notificationTitle}>
          <span className={styles.notificationTitleIcon}>
            <NotificationOutlined />
          </span>
          <span>消息通知</span>
          {unreadCount > 0 && <span className={styles.notificationBadge}>{unreadCount}</span>}
        </div>
        {notices.length > 0 && (
          <button className={styles.notificationClear} onClick={clearAll}>
            全部已读
          </button>
        )}
      </div>

      {notices.length > 0 ? (
        <ul className={styles.notificationList}>
          {notices.map((notice) => (
            <li
              key={notice.id}
              className={`${styles.notificationItem} ${notice.read ? styles.notificationItemRead : ''}`}
              onClick={() => markRead(notice.id)}
            >
              <span
                className={styles.notificationItemIcon}
                style={{ background: notice.color }}
              >
                {notice.icon}
              </span>
              <div className={styles.notificationItemBody}>
                <div className={styles.notificationItemHead}>
                  <span className={styles.notificationItemTitle}>{notice.title}</span>
                  <span className={styles.notificationItemTime}>{notice.time}</span>
                </div>
                <div className={styles.notificationItemDesc}>{notice.desc}</div>
              </div>
              {!notice.read && <span className={styles.notificationItemDot} />}
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.notificationEmpty}>
          <CheckCircleFilled className={styles.notificationEmptyIcon} />
          <span>暂无新消息</span>
        </div>
      )}
    </section>
  )
}
