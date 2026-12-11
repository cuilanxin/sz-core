import { useHome } from '@/context/home'
import AppUnknow from '@/components/App/AppUnknow'
import { appConfigs } from '@/components/App/app-config'
import styles from './index.module.less'


function DesktopIcons() {
  const { appStatusList } = useHome()
  // 桌面显示的 app 渲染图标；不在桌面显示但已注册 component 的 app（如废纸篓）
  // 也在这里挂载，以便其 AppModal 窗口能被打开，但不会渲染桌面图标。
  const desktopApps = appStatusList?.filter(appStatus => appStatus.destopIcon) ?? []
  const windowOnlyApps = appStatusList?.filter(
    appStatus => !appStatus.destopIcon && appConfigs[appStatus.appId]?.component,
  ) ?? []

  return (
    <div className={styles['desktop-icons']} aria-label="桌面图标">
      {desktopApps.map((appStatus, index) => {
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
      {windowOnlyApps.map((appStatus) => {
        const appConfig = appConfigs[appStatus.appId]
        const AppComponent = appConfig.component! || AppUnknow

        return (
          <AppComponent
            appConfig={appConfig}
            appStatus={appStatus}
            key={appStatus.appId}
            index={0}
          />
        )
      })}
    </div>
  )
}

export default DesktopIcons
