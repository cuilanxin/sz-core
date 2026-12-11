import DesktopIcon from '@/components/DesktopIcon'
import AppModal from '@/components/AppModal'
import { useHome } from '@/context/home'
import type { AppComponentProps } from '../app-config'
import FeedbackPanel from './FeedbackPanel'

function AppFeedback({ appConfig, appStatus, index }: AppComponentProps) {
  const { onRestore, onMaximize, onMinimize, openApp, closeApp, updateAppStatus } = useHome()
  const { appId, appName, icon, color } = appConfig
  const { x, y, isMax, isMin } = appStatus

  return (
    <>
      <DesktopIcon
        appId={appId}
        appName={appName}
        icon={icon}
        color={color!}
        index={index}
        x={x}
        y={y}
        onDoubleClick={() => openApp(appId)}
        onChangePosition={updateAppStatus}
      />

      <AppModal
        open={!!appStatus?.open}
        title={appName}
        appId={appId}
        isMax={isMax!}
        isMin={isMin!}
        onMinimize={() => { onMinimize(appId) }}
        onMaximize={() => { onMaximize(appId) }}
        onRestore={() => { onRestore(appId) }}
        onClose={() => closeApp(appId)}
      >
        <FeedbackPanel />
      </AppModal>
    </>
  )
}

export default AppFeedback
