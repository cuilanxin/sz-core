import type { ReactNode } from "react"
import {
  AppstoreOutlined,
  SettingOutlined,
  // SmileOutlined,
  DeleteOutlined,
  SmileOutlined,
  MessageOutlined,
  RobotOutlined,
  CloudOutlined,
  SearchOutlined,
  AimOutlined
} from '@ant-design/icons'
import AppManage from "./AppManage"
import AppSettings from "./AppSettings"
import AppWelcome from "./AppWelcome"
import AppFeedback from "./AppFeedback"
import AppAIDialogue from "./AppAIDialogue"
import AppCloud from "./AppCloud"
import AppGlobalSearch from "./AppGlobalSearch"
import AppTrash from "./AppTrash"
import type { AppStatus } from "@/context/home/useAppConfig"
import AppYanpan from "./AppYanpan"

export interface AppComponentProps {
  appConfig: AppConfig,
  appStatus: AppStatus;
  index: number;
}


export interface AppConfig {
  // placement
  appId: string
  appName: string
  icon?: ReactNode
  color?: string
  gradient?: string
  component?: (props: AppComponentProps) => React.JSX.Element
}

export const appConfigs: Record<string, AppConfig> = {
   yanpan: {
    appId: 'yanpan',
    appName: '研判中心',
    component: AppYanpan,
    icon: <AimOutlined />,
    color: '#1668dc',
    gradient: 'linear-gradient(145deg, #4096ff, #1668dc)',
  },
  welcome: {
    appId: 'welcome',
    appName: '欢迎使用',
    icon: <SmileOutlined />,
    color: '#bf5af2',
    component: AppWelcome,
  },
  settings: {
    appId: 'settings',
    appName: '系统设置',
    component: AppSettings,
    icon: <SettingOutlined />,
    color: '#8e8e93',
    gradient: 'linear-gradient(145deg, #b0b0b8, #6e6e73)'
  },
  appManage: {
    appId: 'appManage',
    appName: '应用管理',
    component: AppManage,
    icon: <AppstoreOutlined />,
    color: '#0a84ff',
    gradient: 'linear-gradient(145deg, #64b2ff, #0a84ff)',
  },
  trash: {
    appId: 'trash',
    appName: '废纸篓',
    component: AppTrash,
    icon: <DeleteOutlined />,
    color: '#8e8e93',
    gradient: 'linear-gradient(145deg, #d8d8de, #a0a0a8)',
  },
  feedback: {
    appId: 'feedback',
    appName: '反馈',
    component: AppFeedback,
    icon: <MessageOutlined />,
    color: '#ff9f0a',
    gradient: 'linear-gradient(145deg, #ffb340, #ff9f0a)',
  },
  aiDialogue: {
    appId: 'aiDialogue',
    appName: 'ai助手',
    component: AppAIDialogue,
    icon: <RobotOutlined />,
    color: '#7d7aff',
    gradient: 'linear-gradient(145deg, #9d9bff, #5b5bd6)',
  },
  cloud: {
    appId: 'cloud',
    appName: '云盘',
    component: AppCloud,
    icon: <CloudOutlined />,
    color: '#0a84ff',
    gradient: 'linear-gradient(145deg, #64b2ff, #0a84ff)',
  },
  globalSearch: {
    appId: 'globalSearch',
    appName: '全局搜索',
    component: AppGlobalSearch,
    icon: <SearchOutlined />,
    color: '#30d158',
    gradient: 'linear-gradient(145deg, #5ce37e, #28b34a)',
  },


}


// export default {
//   appConfigs
// };
