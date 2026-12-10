import DesktopIcon from '@/components/DesktopIcon'
import styles from './index.module.less'
import React from 'react'
import type { AppComponentProps } from '../app-config';
import { useHome } from '@/context/home';




function AppUnknow(props: AppComponentProps) {
  const { 
    appId, 
    appName, 
    icon, 
    color, 
    index,  
  } = props;
  const { openApp } = useHome();
  
  return (
    <React.Fragment>
      <DesktopIcon
        appId={appId}
        appName={appName}
        icon={icon}
        color={color!}
        index={index}
        onClick={() => openApp(appId)}
      />
    </React.Fragment>
  )
}

export default AppUnknow
