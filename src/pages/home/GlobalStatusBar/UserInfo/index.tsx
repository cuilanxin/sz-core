import { useEffect, useState } from 'react'
import { Popover, Tooltip } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { readSession, SESSION_KEY, type LoginSession } from '@/utils/session'
import UserCard from './UserCard'
import styles from './index.module.less'

/** 用户信息：头像 + 账号 + 岗位，点击弹出 UserCard。 */
function UserInfo() {
  const [session, setSession] = useState<LoginSession | null>(() => readSession())

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === SESSION_KEY) {
        setSession(readSession())
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const displayName = session?.account.trim() || '访客'
  const roleText = session ? session.roleName : '访客模式'

  const card = (
    <div className={styles['user-popover']}>
      <UserCard name={displayName} role={roleText} />
    </div>
  )

  return (
    <Tooltip title="用户信息" placement="bottom">
      <Popover content={card} trigger="click" placement="bottomRight" arrow>
        <div className={styles['user-trigger']} role="button" tabIndex={0}>
          <span className={styles['user-avatar']} aria-hidden="true">
            <UserOutlined />
          </span>
          <span className={styles['user-meta']}>
            <span className={styles['user-name']}>{displayName}</span>
            <span className={styles['user-role']}>{roleText}</span>
          </span>
        </div>
      </Popover>
    </Tooltip>
  )
}

export default UserInfo
