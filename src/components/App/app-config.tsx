import type { ReactNode } from "react"
import {
  FolderOpenOutlined,
  CalendarOutlined,
  CodeOutlined,
  CompassOutlined,
  FileTextOutlined,
  MailOutlined,
  MessageOutlined,
  PictureOutlined,
  PlayCircleFilled,
  SettingOutlined,
  // SmileOutlined,
  DeleteOutlined,
  SmileOutlined
} from '@ant-design/icons'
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
   trash: {
    appId: 'trash',
    appName: '废纸篓',
    icon: <DeleteOutlined />,
    gradient: 'linear-gradient(145deg, #d8d8de, #a0a0a8)',
  },


  project: {
    appId: 'project',
    appName: '项目文档',
    icon: <FileTextOutlined />,
    color: '#ff9f0a',
  },

  finder: { appId: 'finder', appName: '访达', icon: <FolderOpenOutlined />, color: '#0a84ff', gradient: 'linear-gradient(145deg, #4aa8ff, #0a63d9)' },
  safari: { appId: 'safari', appName: 'Safari 浏览器', icon: <CompassOutlined />, gradient: 'linear-gradient(145deg, #5ac8fa, #0a84ff)' },
  messages: { appId: 'messages', appName: '信息', icon: <MessageOutlined />, gradient: 'linear-gradient(145deg, #6ff08a, #1fbf4d)' },
  mail: { appId: 'mail', appName: '邮件', icon: <MailOutlined />, gradient: 'linear-gradient(145deg, #69b7ff, #1269e8)' },
  photos: { appId: 'photos', appName: '照片', icon: <PictureOutlined />, color: '#bf5af2', gradient: 'linear-gradient(145deg, #ff8bd1, #ff375f 55%, #ff9f0a)' },
  music: { appId: 'music', appName: '音乐', icon: <PlayCircleFilled />, gradient: 'linear-gradient(145deg, #ff6f9c, #fa1e5b)' },
  calendar: { appId: 'calendar', appName: '日历', icon: <CalendarOutlined />, gradient: 'linear-gradient(145deg, #ffffff, #e9e9ed)' },
  notes: { appId: 'notes', appName: '备忘录', icon: <FileTextOutlined />, gradient: 'linear-gradient(145deg, #ffe27a, #ffc107)' },
  terminal: { appId: 'terminal', appName: '终端', icon: <CodeOutlined />, gradient: 'linear-gradient(145deg, #4a4a4f, #1c1c1e)' },
 
}


// export default {
//   appConfigs
// };
