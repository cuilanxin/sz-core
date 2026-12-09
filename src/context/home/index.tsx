import { createContext, useContext, type ReactNode } from 'react'
import useGetAppList, { type UseGetAppListReturn } from './useGetAppList'



interface HomeContextValue extends UseGetAppListReturn {

}

const HomeContext = createContext<HomeContextValue | null>(null)


export function HomeProvider({ children }: { children: ReactNode }) {
  const { appList, appListLoading, getAppList } = useGetAppList();

  
  const value: HomeContextValue = {
    appList, appListLoading, getAppList,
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
