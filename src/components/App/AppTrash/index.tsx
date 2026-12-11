import AppModal from '@/components/AppModal'
import { useHome } from '@/context/home'
import type { AppComponentProps } from '../app-config'
import TrashPanel from './TrashPanel'
import DesktopIcon from '@/components/DesktopIcon'

/**
 * 废纸篓：destopIcon=false，桌面不显示图标，只从任务栏打开窗口。
 * 因此这里只渲染 AppModal，不渲染 DesktopIcon。
 */
function AppTrash({ appConfig, appStatus, index }: AppComponentProps) {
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
          onPointerDown={() => {
            setAppIconZindex(appId)
          }}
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
        <TrashPanel />
      </AppModal>
    </>

  )
}

export default AppTrash
