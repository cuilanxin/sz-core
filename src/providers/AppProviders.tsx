import { ConfigProvider } from 'antd'
import type { ReactNode } from 'react'
import { ThemeProvider, useTheme } from '../context/ThemeContext'

function AntdThemeBridge({ children }: { children: ReactNode }) {
  const { antdThemeConfig } = useTheme()
  return <ConfigProvider theme={antdThemeConfig}>{children}</ConfigProvider>
}

/**
 * 统一挂载全局 Provider，后续新增页面只需被该组件包裹即可拿到主题与桌面状态。
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AntdThemeBridge>
        {children}
      </AntdThemeBridge>
    </ThemeProvider>
  )
}
