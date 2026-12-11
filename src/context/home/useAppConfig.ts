import { useEffect, useState } from 'react'
import type { AppListItem } from './useGetAppList'
// import { appConfigs } from '@/components/App/app-config';


export class AppStatus {
  public appName: string
  public appId: string
  public open?: boolean
  public isMin?: boolean
  public isMax?: boolean
  // public x: React.CSSProperties['left']
  // public y: React.CSSProperties['top']
  public x?: number
  public y?: number
  public width?: React.CSSProperties['width']
  public height?: React.CSSProperties['height']
  public tabBarIndex: number;
  public destopIcon: boolean;
  public taskbarIcon: boolean;

  constructor(
    params: {
      appName: string,
      appId: string,
      open: boolean,
      isMin: boolean,
      isMax: boolean,
      x?: number,
      y?: number,
      width: React.CSSProperties['width'],
      height: React.CSSProperties['height'],
      tabBarIndex: number,
      destopIcon: boolean,
      taskbarIcon: boolean
    }
  ) {
    const { 
      destopIcon, 
      taskbarIcon, 
      tabBarIndex,
      appName, 
      appId, 
      open, 
      isMin, 
      isMax, 
      x, 
      y, 
      width, 
      height, 
    } = params;
    this.appName = appName;
    this.appId = appId;
    this.open = open || false;
    this.isMin = isMin || false;
    this.isMax = isMax || false;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.tabBarIndex = tabBarIndex;
    this.destopIcon = destopIcon
    this.taskbarIcon = taskbarIcon
  }

  // private getCenterCoordinate() {

  // }
}


export interface useAppConfigReturn {
  openApp: (id: string) => void
  closeApp: (id: string) => void
  updateAppStatus: (id: string, appParams: Partial<AppStatus>) => void
  appStatusList: AppStatus[],
  onTidy: () => void;
}


function useAppConfig(appList: AppListItem[]): useAppConfigReturn {
  const [appStatusList, setAppStatusList] = useState<useAppConfigReturn['appStatusList']>(Array<AppStatus>)

  useEffect(() => {
    if(!appList?.length && appStatusList?.length) {
      setAppStatusList([])
      return;
    }

    const sortAppList = appList.sort((a,b) => a.tabBarIndex - b.tabBarIndex);
    setAppStatusList(sortAppList)
  }, [appList])
  
  const closeApp: useAppConfigReturn['closeApp'] = (appId) => {
    updateAppStatus(appId, { open: false })
  }

  const updateAppStatus: useAppConfigReturn['updateAppStatus'] = (appId, appParams) => {
    const list = appStatusList.map(status => {
      if(status.appId === appId) {
        return Object.assign(status, appParams)
      }
      return  status
    })

    setAppStatusList(list)
  }

  const openApp: useAppConfigReturn['openApp'] = (appId) => {
    updateAppStatus(
      appId, {
      open: true,
      isMin: false,
    })
  }

  const onTidy = () => {
     const list = appStatusList.map(({x, y, ...reset}) => {
      return reset
    })
    
    setAppStatusList(list)
  }

  return {
    openApp, 
    closeApp, 
    updateAppStatus, 
    onTidy,
    appStatusList
  }
}

export default useAppConfig;
