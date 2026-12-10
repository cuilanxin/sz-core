import { useState } from 'react'
// import { appConfigs } from '@/components/App/app-config';


export class AppStatus {
  public appName: string
  public appId: string
  public open: boolean
  public isMin: boolean
  public isMax: boolean
  public x: React.CSSProperties['left']
  public y: React.CSSProperties['top']
  public width: React.CSSProperties['width']
  public height: React.CSSProperties['height']
  public index: number;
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
      index: number,
    }
  ) {
    const { appName, appId, open, isMin, isMax, x, y, width, height, index } = params;
    this.appName = appName;
    this.appId = appId;
    this.open = open || false;
    this.isMin = isMin || false;
    this.isMax = isMax || false;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.index = index;
  }

  getCenterCoordinate() {

  }
}


export interface useAppConfigReturn {
  openApp: (id: string) => void
  closeApp: (id: string) => void
  updateAppStatus: (id: string, appParams: Partial<AppStatus>) => void
  appStatus: Record<string, AppStatus | null>
}



function useAppConfig(): useAppConfigReturn {
  const [appStatus, setAppStatus] = useState<useAppConfigReturn['appStatus']>({})

  const closeApp: useAppConfigReturn['closeApp'] = (appId) => {
    const { [appId]: _, ...reset } = appStatus;
    setAppStatus(reset)
    // setAppStatus({
    //   ...appStatus,
    //   [appId]: null,
    // })
  }

  const updateAppStatus: useAppConfigReturn['updateAppStatus'] = (appId, appParams) => {
    setAppStatus({
      ...appStatus,
      [appId]: Object.assign<AppStatus, Partial<AppStatus>>(
        // @ts-ignore
        appStatus[appId] || {},
        appParams
      )
    })
  }

  const openApp: useAppConfigReturn['openApp'] = (appId) => {
    updateAppStatus(
      appId, {
      open: true,
      isMin: false,
    })
  }

  return {
    openApp, 
    closeApp, 
    updateAppStatus, 
    appStatus
  }
}

export default useAppConfig;
