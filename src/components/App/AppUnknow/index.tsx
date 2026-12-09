import DesktopIcon from '@/components/DesktopIcon'
import styles from './index.module.less'
import React from 'react'
import { useAppConfig } from '@/context/app-config';
import type { AppComponentProps } from '../app-config';




function AppUnknow(props: AppComponentProps) {
  const { 
    appId, 
    appName, 
    icon, 
    color, 
    index,  
  } = props;
  const { activeAppId, openApp } = useAppConfig();
  
  return (
    <React.Fragment>
      <DesktopIcon
        appId={appId}
        appName={appName}
        icon={icon}
        color={color!}
        index={index}
        selected={activeAppId === appId}
        onClick={() => openApp(appId)}
      />
    </React.Fragment>
  )
}

export default AppUnknow
