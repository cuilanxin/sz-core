import type { ReactNode } from "react"
import {
  AppstoreOutlined,
  SettingOutlined,
  // SmileOutlined,
  DeleteOutlined,
  SmileOutlined
} from '@ant-design/icons'
import AppManage from "./AppManage"
import AppSettings from "./AppSettings"
import AppWelcome from "./AppWelcome"
import type { AppStatus } from "@/context/home/useAppConfig"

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
    icon: <DeleteOutlined />,
    gradient: 'linear-gradient(145deg, #d8d8de, #a0a0a8)',
  },


 
}


// export default {
//   appConfigs
// };
