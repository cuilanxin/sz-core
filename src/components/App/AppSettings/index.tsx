import DesktopIcon from '@/components/DesktopIcon'
import styles from './index.module.less'
import React from 'react'
import type { AppComponentProps } from '../app-config';
import Settings from './Settings';
import AppModal from '@/components/AppModal';
import { useHome } from '@/context/home';




function AppSettings(props: AppComponentProps) {
  const {
    appConfig,
    appStatus,
    index,
  } = props;
  const { openApp, updateAppStatus, closeApp } = useHome();
  const { appId, appName, icon, color } = appConfig;
  const { open, isMin, isMax, x, y, width, height } = appStatus || {}

  // useEffect(() => {
  //   updateAppStatus(appId, {x, y})
  // }, [appId])
  
  return (
    <React.Fragment>
      <DesktopIcon
        appId={appId}
        appName={appName}
        icon={icon}
        x={x}
        y={y}
        color={color!}
        index={index}
        onDoubleClick={() => openApp(appId)}
        onChangePosition={updateAppStatus}
      />

      <AppModal
        open={!!open}
        title={appName}
        onMinimize={function (): void {
          throw new Error('Function not implemented.')
        }}
        onMaximize={function (): void {
          throw new Error('Function not implemented.')
        }}
        onClose={() => {
          closeApp(appId)
        }}
      >
        <Settings />
      </AppModal>
    </React.Fragment>
  )
}

export default AppSettings
