import { createContext, useContext, useState, type ReactNode } from 'react'

class AppStatus {
  public appName: string
  public appId: string
  public open: boolean
  public isMin: boolean
  public isMax: boolean
  public x: React.CSSProperties['left']
  public y: React.CSSProperties['top']
  public width: React.CSSProperties['width']
  public height: React.CSSProperties['height']
  constructor(
    params: {
      appName: string,
      appId: string,
      open: boolean,
      isMin: boolean,
      isMax: boolean,
      x: React.CSSProperties['left'],
      y: React.CSSProperties['top'],
      width: React.CSSProperties['width'],
      height: React.CSSProperties['height'],
    }
  ) {
    const { appName, appId, open, isMin, isMax, x, y, width, height } = params;
    this.appName = appName;
    this.appId = appId;
    this.open = open || false;
    this.isMin = isMin || false;
    this.isMax = isMax || false;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  getCenterCoordinate() {

  }
}


interface AppConfigContextValue {
  activeAppId: string | null
  openApp: (id: string) => void
  closeApp: (id: string) => void
  updateAppStatus: (id: string, appParams: Partial<AppStatus>) => void
  appStatus: Record<string, AppStatus | null>
}

const AppConfigContext = createContext<AppConfigContextValue | null>(null)


export function AppConfigProvider({ children }: { children: ReactNode }) {
  const [activeAppId, setActiveAppId] = useState<string | null>('finder')
  const [appStatus, setAppStatus] = useState<AppConfigContextValue['appStatus']>({})

  const closeApp: AppConfigContextValue['closeApp'] = (appId) => {
    setActiveAppId(null)
    const { [appId]: _, ...reset } = appStatus;
    console.log('cuilanxin reset', reset)
    setAppStatus(reset)
    // setAppStatus({
    //   ...appStatus,
    //   [appId]: null,
    // })
  }

  const updateAppStatus: AppConfigContextValue['updateAppStatus'] = (appId, appParams) => {
    setActiveAppId(appId)
    setAppStatus({
      ...appStatus,
      [appId]: Object.assign<AppStatus, Partial<AppStatus>>(
        // @ts-ignore
        appStatus[appId] || {},
        appParams
      )
    })
  }

  const openApp: AppConfigContextValue['openApp'] = (appId) => {
    updateAppStatus(
      appId, {
      open: true,
      isMin: false,
    })
  }

  const value: AppConfigContextValue = {
    activeAppId,
    openApp,
    closeApp,
    updateAppStatus,
    appStatus,
  }

  return (
    <AppConfigContext.Provider value={value}>
      {children}
    </AppConfigContext.Provider>
  )
}

export function useAppConfig(): AppConfigContextValue {
  const context = useContext(AppConfigContext)

  if (!context) {
    throw new Error('useAppConfig 必须在 AppConfigContext 内部使用')
  }

  return context
}
