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
  const { 
    openApp, closeApp, 
    updateAppStatus, 
    onMinimize, onMaximize, onRestore,
    setModalZIndex, setAppIconZindex 
  } = useHome();
  const { appId, appName, icon, color } = appConfig;
  const { 
    open, 
    isMax, isMin, 
    x, y, 
    modalZIndex, iconZindex, 
    destopIcon
  } = appStatus || {}

  // useEffect(() => {
  //   updateAppStatus(appId, {x, y})
  // }, [appId])
  
  return (
    <React.Fragment>
      {destopIcon && (
        <DesktopIcon
          appId={appId}
          appName={appName}
          icon={icon}
          color={color!}
          index={index}
          x={x}
          y={y}
          onPointerDown={() => {
            setAppIconZindex(appId)
          }}
          iconZindex={iconZindex}
          onDoubleClick={() => openApp(appId)}
          onChangePosition={updateAppStatus}
        />
      )}

      <AppModal
        modalZIndex={modalZIndex}
        open={open!}
        title={appName}
        appId={appId}
        isMax={isMax!}
        isMin={isMin!}
        onPointerDown={() => openApp(appId)}
        onMinimize={() => onMinimize(appId)}
        onMaximize={() => onMaximize(appId)}
        onRestore={() => onRestore(appId)}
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
