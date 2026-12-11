import { useState, useEffect } from 'react'
// import { appConfigs } from '@/components/App/app-config';

export interface AppListItem {
  appId: string;
  appName: string;
  x: number;
  y: number;
  tabBarIndex: number;
  destopIcon: boolean;
  taskbarIcon: boolean;
}

const mockList: AppListItem[] = [
  {
    appId: 'welcome',
    appName: '欢迎使用',
    x: 0,
    y: 0,
    tabBarIndex: 0,
    destopIcon: true,
    taskbarIcon: true,
  },
  {
    appId: 'settings',
    appName: '系统设置',
    tabBarIndex: 1,
    x: 0,
    y: 100,
    destopIcon: true,
    taskbarIcon: true,
  },
  {
    appId: 'trash',
    appName: '废纸篓',
    tabBarIndex: 3,
    x: 0,
    y: 100,
    destopIcon: false,
    taskbarIcon: true,
  },
  {
    appId: 'appManage',
    appName: '应用管理',
    tabBarIndex: 2,
    x: 0,
    y: 200,
    destopIcon: true,
    taskbarIcon: true,
  },
  {
    appId: 'feedback',
    appName: '反馈',
    tabBarIndex: 4,
    x: 0,
    y: 300,
    destopIcon: true,
    taskbarIcon: false,
  },
  {
    appId: 'aiDialogue',
    appName: 'ai助手',
    tabBarIndex: 5,
    x: 0,
    y: 400,
    destopIcon: true,
    taskbarIcon: false,
  },
  {
    appId: 'cloud',
    appName: '云盘',
    tabBarIndex: 6,
    x: 0,
    y: 500,
    destopIcon: true,
    taskbarIcon: true,
  },
  {
    appId: 'globalSearch',
    appName: '全局搜索',
    tabBarIndex: 7,
    x: 0,
    y: 600,
    destopIcon: true,
    taskbarIcon: true,
  },
   {
    appId: 'yanpan',
    appName: '研判中心',
    x: 0,
    y: 700,
    tabBarIndex: 0,
    destopIcon: true,
    taskbarIcon: true,
  },
]

export interface UseGetAppListReturn {
  appList: AppListItem[];
  appListLoading: boolean;
  getAppList: () => void;
}

function useGetAppList(): UseGetAppListReturn {
  const [appListLoading, setAppListLoading] = useState(false);
  const [appList, setAppList] = useState(Array<AppListItem>);

  useEffect(() => {
    getAppList()
  }, [])

  const getAppList = () => {
    // const close = message.info('app加载中...', 0)
    setAppListLoading(true);
    setTimeout(() => {
      setAppList(mockList.sort((a,b) => {
        return Number(a.tabBarIndex || 0) - Number(b.tabBarIndex || 0)
      }))
      setAppListLoading(false);
      // close()
    }, 800);
  }

  return {
    appList, appListLoading, getAppList
  }
}

export default useGetAppList;
