import { useHome } from '@/context/home'
import AppUnknow from '@/components/App/AppUnknow'
import { appConfigs } from '@/components/App/app-config'
import styles from './index.module.less'


function DesktopIcons() {
  const { appList } = useHome()

  return (
    <div className={styles['desktop-icons']} aria-label="桌面图标">
      {appList.map((item, index) => {
        if  (!item?.destopIcon) return null;
        const appItem = appConfigs[item.appId]
        const prefix = appItem ? '' : '未知应用：';
        const { appId, appName, icon, color,  } = appItem || { };
        const AppComponent = appItem?.component || AppUnknow

        return (
          <AppComponent
            appId={appId}
            key={appId}
            appName={prefix + appName}
            icon={icon}
            color={color!}
            index={index}
          />
        )
      })}
    </div>
  )
}

export default DesktopIcons
