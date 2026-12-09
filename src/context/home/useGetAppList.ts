import { useState, useEffect } from 'react'
// import { appConfigList } from '@/components/App/app-config';

interface AppListItem {
  appId: string;
  appName: string;
  x: React.CSSProperties['left'];
  y: React.CSSProperties['top'];
  destopIcon: boolean;
  taskbarIcon: boolean;
}

const mockList: AppListItem[] = [
  {
    appId: 'welcome',
    appName: '欢迎使用',
    x: 0,
    y: 0,
    destopIcon: true,
    taskbarIcon: true,
  },
  {
    appId: 'settings',
    appName: '系统设置',
    x: 0,
    y: 100,
    destopIcon: true,
    taskbarIcon: true,
  }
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
      setAppList(mockList)
      setAppListLoading(false);
      // close()
    }, 800);
  }

  return {
    appList, appListLoading, getAppList
  }
}

export default useGetAppList;
