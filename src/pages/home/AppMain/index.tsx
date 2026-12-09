import { useHome } from '@/context/home'
import styles from './index.module.less'
import InitialApp from '@/components/InitialApp'
// import UserCard from './UserCard'
import DateCard from './DateCard'
import Notification from './Notification'
import { Spin } from 'antd'
import DesktopIcons from './DesktopIcons'
// import { readSession } from '@/utils/session'



function AppMain() {
  const { appListLoading } = useHome()
  // const session = readSession()

  return (
    <Spin 
      description="app加载中..." 
      spinning={appListLoading} 
      rootClassName={styles['app-main']}
      className={styles['app-main']}
    >
      <DesktopIcons />

      {/* <InitialApp /> */}

      <div className={styles['app-main-widgets']}>
        {/* <UserCard
          name={session?.account}
          role={session ? `${session.roleName} · Web Desktop` : undefined}
        /> */}
        <DateCard />
        <Notification />
      </div>
    </Spin>
  )
}

export default AppMain
