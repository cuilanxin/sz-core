import { createContext, useContext, useState, type ReactNode } from 'react'
import useGetAppList, { type UseGetAppListReturn } from './useGetAppList'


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


interface HomeContextValue extends UseGetAppListReturn {
  activeAppId: string | null
  openApp: (id: string) => void
  closeApp: (id: string) => void
  updateAppStatus: (id: string, appParams: Partial<AppStatus>) => void
  appStatus: Record<string, AppStatus | null>
}

// interface AppStatus {
//   appName: string;
//   appId: string;
//   open: boolean;
//   min: boolean;
//   max: boolean;
//   x: React.CSSProperties['left'];
//   y: React.CSSProperties['top'];
//   width: React.CSSProperties['width'];
//   height: React.CSSProperties['height'];
// }



const HomeContext = createContext<HomeContextValue | null>(null)


export function HomeProvider({ children }: { children: ReactNode }) {
  const [activeAppId, setActiveAppId] = useState<string | null>('finder')
  const [appStatus, setAppStatus] = useState<HomeContextValue['appStatus']>({})
  const { appList, appListLoading, getAppList } = useGetAppList();

  const closeApp: HomeContextValue['closeApp'] = (appId) => {
    setActiveAppId(null)
    const { [appId]: _, ...reset } = appStatus;
    setAppStatus(reset)
    // setAppStatus({
    //   ...appStatus,
    //   [appId]: null,
    // })
  }

  const updateAppStatus: HomeContextValue['updateAppStatus'] = (appId, appParams) => {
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

  const openApp: HomeContextValue['openApp']  = (appId) => {
    updateAppStatus(
      appId, {
      open: true,
      isMin: false,
    })
  }

  const value: HomeContextValue = {
    activeAppId,
    openApp,
    closeApp,
    updateAppStatus,
    appStatus,

    appList, appListLoading, getAppList,
  }

  return (
    <HomeContext.Provider value={value}>
      {children}
    </HomeContext.Provider>
  )
}

export function useHome(): HomeContextValue {
  const context = useContext(HomeContext)

  if (!context) {
    throw new Error('useHome 必须在 HomeProvider 内部使用')
  }

  return context
}
