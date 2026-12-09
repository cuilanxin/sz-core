import type { UserRole } from "@/context/login/useGetRole";



export interface LoginSession {
  account: string
  role: UserRole
  roleName: string;
  loginAt: string
}

export const SESSION_KEY = 'mac-desktop-session'

const VALID_ROLES: UserRole[] = ['staff', 'leader', 'manager', 'admin']

function isSession(value: unknown): value is LoginSession {
  if (!value || typeof value !== 'object') return false
  const session = value as Partial<LoginSession>
  return (
    typeof session.account === 'string' &&
    session.account.length > 0  &&
    typeof session.role === 'string' &&
    VALID_ROLES.includes(session.role as UserRole) &&
    typeof session.loginAt === 'string'
  )
}

export function readSession(): LoginSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isSession(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveSession(session: LoginSession): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(SESSION_KEY)
}
