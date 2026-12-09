import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { theme as antdTheme, type ThemeConfig } from 'antd'

export type ThemeMode = 'light' | 'dark'

const MODE_KEY = 'mac-desktop-theme-mode'
const BRIGHTNESS_KEY = 'mac-desktop-brightness'
const GLASS_STRENGTH_KEY = 'mac-desktop-glass-strength'
export const DEFAULT_GLASS_STRENGTH = 100

/** 主题主色统一出口：antd ConfigProvider 与全局 CSS 变量共用同一组色值。 */
const PRIMARY_COLORS = {
  light: { main: '#0071e3', hover: '#4096ff', active: '#0058bd' },
  dark: { main: '#0a84ff', hover: '#64b2ff', active: '#0e5dad' },
} as const

interface ThemeContextValue {
  mode: ThemeMode
  brightness: number
  glassStrength: number
  isDark: boolean
  setMode: (mode: ThemeMode) => void
  toggleMode: () => void
  setBrightness: (value: number) => void
  setGlassStrength: (value: number) => void
  resetTheme: () => void
  antdThemeConfig: ThemeConfig
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function readMode(): ThemeMode {
  if (typeof window === 'undefined') return 'light'
  const saved = window.localStorage.getItem(MODE_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function readNumber(key: string, min: number, max: number, fallback: number): number {
  if (typeof window === 'undefined') return fallback
  const raw = window.localStorage.getItem(key)
  if (raw === null) return fallback
  const saved = Number(raw)
  return Number.isFinite(saved) && saved >= min && saved <= max ? saved : fallback
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(readMode)
  const [brightness, setBrightness] = useState<number>(() =>
    readNumber(BRIGHTNESS_KEY, 50, 150, 100),
  )
  const [glassStrength, setGlassStrength] = useState<number>(() =>
    readNumber(GLASS_STRENGTH_KEY, 0, 100, DEFAULT_GLASS_STRENGTH),
  )

  useEffect(() => {
    document.documentElement.dataset.theme = mode
    window.localStorage.setItem(MODE_KEY, mode)
  }, [mode])

  useEffect(() => {
    const primary = PRIMARY_COLORS[mode]
    document.documentElement.style.setProperty('--app-primary-color', primary.main)
    document.documentElement.style.setProperty('--app-primary-color-hover', primary.hover)
    document.documentElement.style.setProperty('--app-primary-color-active', primary.active)
  }, [mode])

  useEffect(() => {
    document.documentElement.style.setProperty('--app-brightness', String(brightness / 100))
    window.localStorage.setItem(BRIGHTNESS_KEY, String(brightness))
  }, [brightness])

  useEffect(() => {
    // 0~100% 转为 0~1，CSS 中所有毛玻璃参数统一乘以该系数
    document.documentElement.style.setProperty('--glass-strength', String(glassStrength / 100))
    window.localStorage.setItem(GLASS_STRENGTH_KEY, String(glassStrength))
  }, [glassStrength])

  const toggleMode = useCallback(() => {
    setMode((current) => (current === 'light' ? 'dark' : 'light'))
  }, [])

  const resetTheme = useCallback(() => {
    setMode('light')
    setBrightness(100)
    setGlassStrength(DEFAULT_GLASS_STRENGTH)
  }, [])

  const antdThemeConfig = useMemo<ThemeConfig>(
    () => ({
      algorithm: mode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      token: {
        colorPrimary: PRIMARY_COLORS[mode].main,
        borderRadius: 10,
        fontSize: 14,
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif',
      },
      components: {
        Button: { controlHeight: 36 },
        Slider: { handleSize: 14, trackBg: mode === 'dark' ? '#5a5a5e' : '#d2d2d7' },
        Segmented: { itemSelectedBg: mode === 'dark' ? '#3a3a3c' : '#ffffff' },
      },
    }),
    [mode],
  )

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      brightness,
      glassStrength,
      isDark: mode === 'dark',
      setMode,
      toggleMode,
      setBrightness,
      setGlassStrength,
      resetTheme,
      antdThemeConfig,
    }),
    [mode, brightness, glassStrength, toggleMode, resetTheme, antdThemeConfig],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme 必须在 ThemeProvider 内部使用')
  }
  return context
}
