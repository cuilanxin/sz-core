import { useHome } from '@/context/home'
import AppUnknow from '@/components/App/AppUnknow'
import { appConfigs } from '@/components/App/app-config'
import styles from './index.module.less'


function DesktopIcons() {
  const { appStatusList } = useHome()

  return (
    <div className={styles['desktop-icons']} aria-label="桌面图标">
      {appStatusList.map((appStatus, index) => {
        if  (!appStatus?.destopIcon) return null;
        const appConfig = appConfigs[appStatus.appId] || appStatus
        const AppComponent = appConfig?.component || AppUnknow

        return (
          <AppComponent
            appConfig={appConfig}
            appStatus={appStatus}
            key={appStatus.appId}
            index={index}
          />
        )
      })}
    </div>
  )
}

export default DesktopIcons
