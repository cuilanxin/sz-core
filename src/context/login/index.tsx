import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useGetRole, type RoleOption } from './useGetRole';

// type LoginStep = 'login' | 'role'

export const LOGIN_STEP = {
  'LOGIN': 0,
  'ROLE': 1
} as const

export type LOGIN_STEP = typeof LOGIN_STEP[keyof typeof LOGIN_STEP]

interface LoginContextValue extends ReturnType<typeof useGetRole>{
  selectedRole?: RoleOption, 
  setSelectedRole: React.Dispatch<React.SetStateAction<RoleOption | undefined>>,

  step: LOGIN_STEP,
  setStep: React.Dispatch<React.SetStateAction<LOGIN_STEP>>

  account: string;
  setAccount: React.Dispatch<React.SetStateAction<string>>;
}



const LoginContext = createContext<LoginContextValue | null>(null)


export function LoginProvider({ children }: { children: ReactNode }) {
  const [selectedRole, setSelectedRole] = useState<RoleOption>();
  const { roleList, roleListLodaing } = useGetRole()
  const [step, setStep] = useState<LOGIN_STEP>(LOGIN_STEP.LOGIN)
  const [account, setAccount] = useState('')
  
  useEffect(() => {
    if(roleList) {
      setSelectedRole(roleList[0])
    }
  }, [roleList])
  

  const value: LoginContextValue = {
    selectedRole, 
    setSelectedRole,
    roleList, roleListLodaing,
    step, setStep,
    account, setAccount
  }

  return (
    <LoginContext.Provider value={value}>
      {children}
    </LoginContext.Provider>
  )
}

export function useLogin(): LoginContextValue {
  const context = useContext(LoginContext)

  if (!context) {
    throw new Error('useLogin 必须在 LoginContext 内部使用')
  }

  return context
}
