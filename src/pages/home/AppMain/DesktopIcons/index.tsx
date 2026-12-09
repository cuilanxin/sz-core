import DesktopIcon from '@/components/DesktopIcon'
import { useHome } from '@/context/home'
import { appConfigList } from '@/components/App/app-config'
import styles from './index.module.less'


function DesktopIcons() {
  const { activeAppId, openApp, appList } = useHome()

  return (
    <div className={styles['desktop-icons']} aria-label="桌面图标">
      {appList.map((item, index) => {
        const appItem = appConfigList[item.appId]
        const prefix = appItem ? '' : '未知应用：';
        const { appId, appName, icon, color } = appItem || item;

        return (
          <DesktopIcon
            id={appId}
            key={appId}
            name={prefix + appName}
            icon={icon}
            color={color!}
            index={index}
            selected={activeAppId === appId}
            onClick={() => openApp(appId)}
          />
        )
      })}
    </div>
  )
}

export default DesktopIcons
