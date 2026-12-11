import DesktopIcon from '@/components/DesktopIcon'
import AppModal from '@/components/AppModal'
import { useHome } from '@/context/home'
import type { AppComponentProps } from '../app-config'
import ManagePanel from './ManagePanel'

function AppManage({ appConfig, appStatus, index }: AppComponentProps) {
  const { openApp, closeApp, updateAppStatus } = useHome()
  const { appId, appName, icon, color } = appConfig
  const { x, y } = appStatus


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
        onMinimize={() => {}}
        onMaximize={() => {}}
        onClose={() => closeApp(appId)}
      >
        <ManagePanel />
      </AppModal>
    </>
  )
}

export default AppManage
