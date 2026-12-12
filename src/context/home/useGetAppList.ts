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
  {
    appId: 'opsConfig',
    appName: '运维配置中心',
    x: 0,
    y: 800,
    tabBarIndex: 8,
    destopIcon: true,
    taskbarIcon: false,
  },
  {
    appId: 'dataFlow',
    appName: '数侦工作流',
    x: 0,
    y: 900,
    tabBarIndex: 9,
    destopIcon: true,
    taskbarIcon: false,
  },
  {
    appId: 'dataCenter',
    appName: '数据展示中心',
    x: 0,
    y: 1000,
    tabBarIndex: 10,
    destopIcon: true,
    taskbarIcon: false,
  },
  {
    appId: 'centerIntro',
    appName: '中心简介',
    x: 0,
    y: 1100,
    tabBarIndex: 11,
    destopIcon: true,
    taskbarIcon: false,
  },
  {
    appId: 'businessCenter',
    appName: '综合业务中心',
    x: 0,
    y: 1200,
    tabBarIndex: 12,
    destopIcon: true,
    taskbarIcon: false,
  },
  {
    appId: 'controlPlatform',
    appName: '基础管控平台',
    x: 0,
    y: 1300,
    tabBarIndex: 13,
    destopIcon: true,
    taskbarIcon: false,
  },
  {
    appId: 'aiTranscript',
    appName: 'AI智能笔录',
    x: 0,
    y: 1400,
    tabBarIndex: 14,
    destopIcon: true,
    taskbarIcon: false,
  },
  {
    appId: 'smartAssistant',
    appName: '智慧侦查助手',
    x: 0,
    y: 1500,
    tabBarIndex: 15,
    destopIcon: true,
    taskbarIcon: false,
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
