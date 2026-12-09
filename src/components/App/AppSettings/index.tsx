import DesktopIcon from '@/components/DesktopIcon'
import styles from './index.module.less'
import React from 'react'
import { useAppConfig } from '@/context/app-config';
import type { AppComponentProps } from '../app-config';
import Settings from './Settings';
import AppModal from '@/components/AppModal';




function AppSettings(props: AppComponentProps) {
  const {
    appId,
    appName,
    icon,
    color,
    index,
  } = props;
  const { activeAppId, openApp, appStatus, closeApp } = useAppConfig();
  const { open, isMin, isMax, x, y, width, height } = appStatus[appId] || {}


  return (
    <React.Fragment>
      <DesktopIcon
        appId={appId}
        appName={appName}
        icon={icon}
        color={color!}
        index={index}
        selected={activeAppId === appId}
        onDoubleClick={() => openApp(appId)}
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
