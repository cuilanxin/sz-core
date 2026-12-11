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
  // public width?: React.CSSProperties['width']
  // public height?: React.CSSProperties['height']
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
      // width: React.CSSProperties['width'],
      // height: React.CSSProperties['height'],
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
      // width, 
      // height, 
    } = params;
    this.appName = appName;
    this.appId = appId;
    this.open = open || false;
    this.isMin = isMin || false;
    this.isMax = isMax || false;
    this.x = x;
    this.y = y;
    // this.width = width;
    // this.height = height;
    this.tabBarIndex = tabBarIndex;
    this.destopIcon = destopIcon
    this.taskbarIcon = taskbarIcon
  }

  // private getCenterCoordinate() {

  // }
}


export interface useAppConfigReturn {
  openApp: (id: string) => void
  onMaximize: (id: string) => void
  onMinimize: (id: string) => void
  onRestore: (id: string) => void
  closeApp: (id: string) => void
  updateAppStatus: (id: string, appParams: Partial<AppStatus>) => void
  appStatusList: AppStatus[],
  onTidy: () => void;
  /** 任务栏图标拖拽换位：把 fromId 移到 toId 的位置，并按新顺序重排 tabBarIndex。 */
  reorderDockApp: (fromId: string, toId: string) => void;
}


function useAppConfig(appList: AppListItem[]): useAppConfigReturn {
  const [appStatusList, setAppStatusList] = useState<AppStatus[]>([])

  useEffect(() => {
    if (!appList?.length) {
      setAppStatusList([])
      return
    }

    // 复制后再排序，避免原地修改上游 appList；
    // 浅拷贝每一项，切断与 appList 的引用共享，
    // 防止 updateAppStatus 写回时污染数据源并形成状态互相触发。
    const sorted = [...appList].sort((a, b) => a.tabBarIndex - b.tabBarIndex)
    setAppStatusList(sorted.map((item) => ({ ...item })))
  }, [appList])

  const updateAppStatus: useAppConfigReturn['updateAppStatus'] = (appId, appParams) => {
    // 函数式更新 + 不可变合并：不在旧对象上原地修改。
    setAppStatusList((current) =>
      current.map((status) =>
        status.appId === appId ? { ...status, ...appParams } : status,
      ),
    )
  }

  const closeApp: useAppConfigReturn['closeApp'] = (appId) => {
    updateAppStatus(appId, { open: false })
  }

  const openApp: useAppConfigReturn['openApp'] = (appId) => {
    updateAppStatus(appId, { open: true, isMin: false });
  }

  const onMinimize: useAppConfigReturn['onMinimize'] = (appId) => {
    updateAppStatus(appId, { isMin: true });
  }

  const onMaximize: useAppConfigReturn['onMaximize'] = (appId) => {
    updateAppStatus(appId, { isMax: true });
  }

  const onRestore: useAppConfigReturn['onRestore'] = (appId) => {
    updateAppStatus(appId, { isMax: false });
  }

  const onTidy: useAppConfigReturn['onTidy'] = () => {
    setAppStatusList((current) => current.map(({ x, y, ...rest }) => rest))
  }

  // 任务栏拖拽换位：把 fromId 移到 toId 所在位置，并按新顺序重排 tabBarIndex。
  // 只在任务栏可见项之间换位；不可见项（如桌面专属应用）保持原位置与索引不动。
  const reorderDockApp: useAppConfigReturn['reorderDockApp'] = (fromId, toId) => {
    if (fromId === toId) return
    setAppStatusList((current) => {
      const fromIndex = current.findIndex((item) => item.appId === fromId)
      const toIndex = current.findIndex((item) => item.appId === toId)
      if (fromIndex < 0 || toIndex < 0) return current

      const next = [...current]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, moved)

      // 重新编号：任务栏可见项按新顺序 0..n-1，不可见项保留原 tabBarIndex。
      let visibleIndex = 0
      return next.map((item) =>
        item.taskbarIcon
          ? { ...item, tabBarIndex: visibleIndex++ }
          : item,
      )
    })
  }

  return {
    openApp,
    closeApp,
    updateAppStatus,
    onTidy,
    reorderDockApp,
    onMinimize,
    onMaximize,
    onRestore,
    appStatusList,
  }
}

export default useAppConfig;
