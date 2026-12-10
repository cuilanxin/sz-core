import { createContext, useContext, type ReactNode } from 'react'
import useGetAppList, { type UseGetAppListReturn } from './useGetAppList'
import useAppConfig from './useAppConfig';
import type { useAppConfigReturn } from './useAppConfig';



interface HomeContextValue extends UseGetAppListReturn, useAppConfigReturn{

}

const HomeContext = createContext<HomeContextValue | null>(null)


export function HomeProvider({ children }: { children: ReactNode }) {
  const { appList, appListLoading, getAppList } = useGetAppList();
  const { openApp, closeApp, updateAppStatus, appStatus } = useAppConfig()

  
  const value: HomeContextValue = {
    appList, appListLoading, getAppList,
    openApp, closeApp, updateAppStatus, appStatus
  }

  return (
    <HomeContext.Provider value={value}>
      {children}
    </HomeContext.Provider>
  )
}

export function useHome(): HomeContextValue {
  const context = useContext(HomeContext)

  if (!context) {
    throw new Error('useHome 必须在 HomeProvider 内部使用')
  }

  return context
}
