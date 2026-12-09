import { useEffect, useState } from 'react'
import { BulbOutlined, CoffeeOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons'
import styles from './index.module.less'

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

function getGreeting(hour: number): { text: string; icon: React.ReactNode } {
  if (hour < 6) return { text: '夜深了，注意休息', icon: <MoonOutlined /> }
  if (hour < 11) return { text: '早上好', icon: <SunOutlined /> }
  if (hour < 14) return { text: '中午好', icon: <CoffeeOutlined /> }
  if (hour < 18) return { text: '下午好', icon: <SunOutlined /> }
  return { text: '晚上好', icon: <BulbOutlined /> }
}

const pad = (value: number) => String(value).padStart(2, '0')

function DateCard() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const greeting = getGreeting(now.getHours())

  return (
    <section className={styles.dateCard} aria-label="时间信息卡片">
      <div className={styles.dateCardGreeting}>
        <span className={styles.dateCardGreetingIcon}>{greeting.icon}</span>
        <span>{greeting.text}</span>
      </div>

      <div className={styles.dateCardClock}>
        {pad(now.getHours())}:{pad(now.getMinutes())}
        <span className={styles.dateCardClockSecond}>:{pad(now.getSeconds())}</span>
      </div>

      <div className={styles.dateCardDate}>
        <span className={styles.dateCardDateMain}>
          {now.getFullYear()}年{now.getMonth() + 1}月{now.getDate()}日
          <span className={styles.dateCardDateWeek}>{WEEKDAYS[now.getDay()]}</span>
        </span>
      </div>
    </section>
  )
}

export default DateCard
