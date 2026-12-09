import { Button, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import styles from './index.module.less'
import { clearSession, readSession } from '@/utils/session'

interface UserCardProps {
  name?: string
  role?: string
  bio?: string
  avatar?: string
  stats?: { label: string; value: number | string }[]
}

const DEFAULT_STATS = [
  { label: '项目', value: 12 },
  { label: '关注', value: 268 },
  { label: '收藏', value: 48 },
]

function UserCard(props: UserCardProps) {
  const navigate = useNavigate()
  const session = readSession()

  const handleSessionAction = () => {
    if (session) {
      clearSession()
      message.success('已退出登录')
    }
    navigate('/login')
  }

  const {
    name = '名字',
    role = '产品设计师 · Web Desktop',
    bio = '用设计与代码，构建更自然的数字体验。',
    avatar = '名',
    stats = DEFAULT_STATS,
  } = props;

  return (
    <section className={styles['user-card']} aria-label="个人信息卡片">
      <div className={styles['user-card-head']}>
        <div className={styles['user-card-head-avatar']}>
          {avatar}
          <span className={styles['user-card-head-avatar-status']} aria-label="在线" />
        </div>
        <div className={styles['user-card-head-meta']}>
          <div className={styles['user-card-head-meta-name']}>{name}</div>
          <div className={styles['user-card-head-meta-role']}>{role}</div>
        </div>
      </div>

      <p className={styles['user-card-bio']}>{bio}</p>

      <div className={styles['user-card-stats']}>
        {stats.map((stat) => (
          <div className={styles['user-card-stats-stat']} key={stat.label}>
            <span className={styles['user-card-stats-stat-value']}>{stat.value}</span>
            <span className={styles['user-card-stats-stat-label']}>{stat.label}</span>
          </div>
        ))}
      </div>

      <div className={styles['user-card-action']}>
        <Button
          onClick={() => message.info('个人主页即将上线')}
          block
        >
          查看个人主页
        </Button>
        <Button
          onClick={handleSessionAction}
          block danger type='primary'
        >
          退出
        </Button>
        {/* <button 
          className={`${styles['user-card-action-btn']}`} 
          onClick={() => message.info('个人主页即将上线')}
        >
          查看个人主页
        </button>

        <button 
          className={`${styles['user-card-action-btn']} ${styles['user-card-action-out']}`} 
          onClick={handleSessionAction}
        >
          {session ? '退出' : '登录'}
        </button> */}
      </div>

    </section>
  )
}


export default UserCard;
