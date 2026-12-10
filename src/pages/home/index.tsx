import AppMain from './AppMain'
import GlobalStatusBar from './GlobalStatusBar'
import Taskbar from './Taskbar'
import styles from './index.module.less'
import { HomeProvider } from '@/context/home'



function Home() {
  return (
    <HomeProvider>
      <div className={styles.home}>
        <GlobalStatusBar />
        <AppMain />
        <Taskbar />
      </div>
    </HomeProvider>
  )
}

export default Home
