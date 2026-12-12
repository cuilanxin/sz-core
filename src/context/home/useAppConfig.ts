import { useEffect, useState } from 'react'
import { BASE_Z_INDEX, ICON_Z_INDEX_LIMIT } from '@/utils/zIndex'
import type { AppListItem } from './useGetAppList'
import { DESKTOP_ICON_GAP, DESKTOP_ICON_HEIGHT, DESKTOP_ICON_WIDTH } from '@/components/DesktopIcon';
// import { appConfigs } from '@/components/App/app-config';



/**
 * 顶部安全边界：优先取 GlobalStatusBar 的实际下沿；
 * 状态栏尚未挂载时回退到全局 CSS 变量 --app-status-bar-height。
 */
function getDesktopSafeTop(): number {
  if (typeof document === 'undefined') return 0

  const statusBar = document.querySelector<HTMLElement>('[data-global-status-bar]')
  if (statusBar) return statusBar.getBoundingClientRect().bottom

  const cssHeight = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue('--app-status-bar-height'),
  )
  return Number.isFinite(cssHeight) ? cssHeight : 0
}

/**
 * 校验后端下发的桌面图标坐标：后端给的 y（如 700）在用户小屏上可能超出视口。
 * 这里按图标在桌面中的顺序纵向重排，一列排满就换到下一列，结果写回 appStatusList。
 * 有效区域 = GlobalStatusBar 下沿 ~ Taskbar 上沿；x/y 是相对 .desktop-icons 的偏移，
 * 所以高度要扣掉状态栏高度与容器 top，宽度要扣掉容器 left。
 * 容器 top/left 偏移复刻 .desktop-icons 的样式（clamp 及各断点）。
 */
function validateDesktopIconPosition(index: number): { x: number; y: number } {
  const viewportWidth = window.innerWidth
  const viewportHeight = window.innerHeight
  const safeTop = getDesktopSafeTop()
  const containerTop = viewportWidth <= 720
    ? 16
    : viewportWidth <= 900
      ? 24
      : Math.min(40, Math.max(18, viewportHeight * 0.03))
  const containerLeft = viewportWidth <= 720
    ? 16
    : viewportWidth <= 900
      ? 24
      : Math.min(40, Math.max(16, viewportWidth * 0.025))
  const rowStep = DESKTOP_ICON_HEIGHT + DESKTOP_ICON_GAP
  const taskbar = document.querySelector<HTMLElement>('[data-taskbar]')
  const taskbarTop = taskbar ? taskbar.getBoundingClientRect().top : viewportHeight
  // 桌面可见区域内（扣除状态栏高度、容器 top 与底部任务栏）能完整放下的行数，至少 1 行。
  const availableHeight = taskbarTop - safeTop - containerTop
  const rowsPerColumn = Math.max(1, Math.floor((availableHeight - DESKTOP_ICON_HEIGHT) / rowStep) + 1)
  const col = Math.floor(index / rowsPerColumn)
  const row = index % rowsPerColumn
  const maxX = Math.max(0, viewportWidth - containerLeft - DESKTOP_ICON_WIDTH)
  return {
    x: Math.min(col * (DESKTOP_ICON_WIDTH + DESKTOP_ICON_GAP), maxX),
    y: row * rowStep,
  }
}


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
  public modalZIndex?: number
  public iconZindex?: number;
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
      modalZIndex: number;
      iconZindex: number;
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
      modalZIndex,
      iconZindex
    } = params;
    this.appName = appName;
    this.appId = appId;
    this.open = open || false;
    this.isMin = isMin || false;
    this.isMax = isMax || false;
    this.modalZIndex = modalZIndex || 20
    this.iconZindex = iconZindex || 20
    this.x = x;
    this.y = y;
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
  /** 设置应用窗口层级。 */
  setModalZIndex: (id: string) => void
  /** 设置应用图标层级。 */
  setAppIconZindex: (id: string) => void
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
    // 后端下发的 x/y 按桌面可见项的顺序做视口校验：纵向排列，一列放不下就换列。
    // 非桌面图标（如废纸篓）保留后端原始坐标。
    let desktopIndex = 0
    setAppStatusList(sorted.map((item) => {
      const next = { ...item }
      if (next.destopIcon) {
        Object.assign(next, validateDesktopIconPosition(desktopIndex))
        desktopIndex += 1
      }
      return next
    }))
  }, [appList])

  const updateAppStatus: useAppConfigReturn['updateAppStatus'] = (appId, appParams) => {
    // 函数式更新 + 不可变合并：不在旧对象上原地修改。
    setAppStatusList((current) =>
      current.map((status) =>
        status.appId === appId ? { ...status, ...appParams } : status,
      ),
    )
  }

  /**
   * 层级分两段：图标段 [BASE_Z_INDEX, ICON_Z_INDEX_LIMIT)，窗口段从 ICON_Z_INDEX_LIMIT 起。
   * 这样窗口层级恒大于图标层级，图标无论怎么置顶都不会盖住窗口。
   */
  const getMaxZIndex = (
    list: AppStatus[],
    key: 'modalZIndex' | 'iconZindex',
    floor: number,
  ) => list.reduce((max, status) => Math.max(max, status[key] ?? floor), floor)

  const setModalZIndex: useAppConfigReturn['setModalZIndex'] = (appId) => {
    const maxZIndex = getMaxZIndex(appStatusList, 'modalZIndex', ICON_Z_INDEX_LIMIT - 1)
    updateAppStatus(appId, { modalZIndex: maxZIndex + 1 })
  }

  const setAppIconZindex: useAppConfigReturn['setAppIconZindex'] = (appId) => {
    const maxZIndex = getMaxZIndex(appStatusList, 'iconZindex', BASE_Z_INDEX - 1)
    // 图标层级封顶在图标段内，不会溢进窗口段。
    const nextZIndex = Math.min(maxZIndex + 1, ICON_Z_INDEX_LIMIT - 1)
    updateAppStatus(appId, { iconZindex: nextZIndex })
  }

  const closeApp: useAppConfigReturn['closeApp'] = (appId) => {
    updateAppStatus(appId, { iconZindex: BASE_Z_INDEX, modalZIndex: BASE_Z_INDEX })
    // 关闭时两个层级都回到基准值，避免层级持续累加。
    updateAppStatus(appId, { open: false })
  }

  const openApp: useAppConfigReturn['openApp'] = (appId) => {
    updateAppStatus(appId, { open: true, isMin: false })
    setModalZIndex(appId)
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
    setModalZIndex,
    setAppIconZindex,
    onTidy,
    reorderDockApp,
    onMinimize,
    onMaximize,
    onRestore,
    appStatusList,
  }
}

export default useAppConfig;
