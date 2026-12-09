import AppMain from './AppMain'
import GlobalStatusBar from './GlobalStatusBar'
import Taskbar from './Taskbar'
import styles from './index.module.less'
import { HomeProvider } from '@/context/home'
import { AppConfigProvider } from '@/context/app-config'



function Home() {
  return (
    <HomeProvider>
      <AppConfigProvider>
        <div className={styles.home}>
          <GlobalStatusBar />
          <AppMain />
          <Taskbar />
        </div>
      </AppConfigProvider>
    </HomeProvider>
  )
}

export default Home
