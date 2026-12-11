import AppModal from '@/components/AppModal'
import { useHome } from '@/context/home'
import type { AppComponentProps } from '../app-config'
import TrashPanel from './TrashPanel'

/**
 * 废纸篓：destopIcon=false，桌面不显示图标，只从任务栏打开窗口。
 * 因此这里只渲染 AppModal，不渲染 DesktopIcon。
 */
function AppTrash({ appConfig, appStatus }: AppComponentProps) {
  const {
    onRestore, onMaximize, onMinimize,
    openApp, closeApp,
  } = useHome()
  const { appId, appName } = appConfig
  const { isMax, isMin, modalZIndex } = appStatus

  return (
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
  )
}

export default AppTrash
