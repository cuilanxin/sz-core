import DesktopIcon from '@/components/DesktopIcon'
import AppModal from '@/components/AppModal'
import { useHome } from '@/context/home'
import type { AppComponentProps } from '../app-config'
import ControlPlatformPanel from './ControlPlatformPanel'

function AppControlPlatform({ appConfig, appStatus, index }: AppComponentProps) {
  const {
    onRestore, onMaximize, onMinimize,
    openApp, closeApp,
    updateAppStatus,
    setAppIconZindex,
  } = useHome()
  const { appId, appName, icon, color } = appConfig
  const { x, y, isMax, isMin, modalZIndex, iconZindex, destopIcon } = appStatus

  return (
    <>
      {destopIcon && (
        <DesktopIcon
          appId={appId}
          appName={appName}
          icon={icon}
          color={color!}
          index={index}
          x={x}
          y={y}
          onPointerDown={() => { setAppIconZindex(appId) }}
          iconZindex={iconZindex}
          onDoubleClick={() => openApp(appId)}
          onChangePosition={updateAppStatus}
        />
      )}
      <AppModal
        open={!!appStatus?.open}
        title={appName}
        appId={appId}
        modalZIndex={modalZIndex}
        isMax={isMax!}
        isMin={isMin!}
        onPointerDown={() => openApp(appId)}
        onMinimize={() => { onMinimize(appId) }}
        onMaximize={() => { onMaximize(appId) }}
        onRestore={() => { onRestore(appId) }}
        onClose={() => closeApp(appId)}
      >
        <ControlPlatformPanel />
      </AppModal>
    </>
  )
}

export default AppControlPlatform
