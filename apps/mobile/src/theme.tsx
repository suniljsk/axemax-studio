import { createContext, ReactNode, useContext, useMemo, useState } from 'react'
import { useColorScheme } from 'react-native'

// LinkedIn-inspired palettes. The app follows the phone's light/dark setting
// until the user picks one with the theme button.
const light = {
  bg: '#f4f5f9', card: '#ffffff', card2: '#eceef4', border: 'rgba(7,10,18,0.1)',
  text: '#070a12', muted: '#4a5368', subtle: '#5d667b',
  accent: '#3d63f0', accentSoft: '#e4eafe', onAccent: '#ffffff', green: '#3b6100',
  lime: '#c6f432', limeSoft: '#eaf9c2', limeText: '#3b6100',
  tabBar: '#ffffff', cover: '#3d63f0', avatarBg: '#c6f432', avatarText: '#070a12',
}
const dark: typeof light = {
  bg: '#070a12', card: '#111727', card2: '#0c111e', border: 'rgba(255,255,255,0.09)',
  text: '#eef1f8', muted: '#a9b3c9', subtle: '#7e8aa6',
  accent: '#4f7cff', accentSoft: 'rgba(79,124,255,0.16)', onAccent: '#ffffff', green: '#c6f432',
  lime: '#c6f432', limeSoft: 'rgba(198,244,50,0.1)', limeText: '#c6f432',
  tabBar: '#0c111e', cover: '#4f7cff', avatarBg: '#c6f432', avatarText: '#070a12',
}
export type Colors = typeof light
export const artColors = ['#4f7cff', '#1b2440', '#2a1f4f', '#12303a']

export const makeType = (c: Colors) => ({
  kicker: { fontSize: 15, fontWeight: '600' as const, color: c.accent },
  h1: { fontSize: 42, lineHeight: 44, color: c.text, fontWeight: '800' as const, letterSpacing: -1.6 },
  h2: { fontSize: 32, lineHeight: 35, color: c.text, fontWeight: '800' as const, letterSpacing: -1 },
  h3: { fontSize: 20, lineHeight: 26, color: c.text, fontWeight: '700' as const },
  body: { fontSize: 17, lineHeight: 26, color: c.muted },
  small: { fontSize: 15, lineHeight: 22, color: c.muted },
})

type Ctx = { c: Colors; t: ReturnType<typeof makeType>; dark: boolean; toggle: () => void }
const ThemeContext = createContext<Ctx>({ c: dark, t: makeType(dark), dark: true, toggle: () => {} })

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme()
  const [choice, setChoice] = useState<'light' | 'dark' | null>(null)
  const isDark = (choice ?? system ?? 'light') === 'dark'
  const value = useMemo(() => {
    const c = isDark ? dark : light
    return { c, t: makeType(c), dark: isDark, toggle: () => setChoice(isDark ? 'light' : 'dark') }
  }, [isDark])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)

/** Build a StyleSheet from the current colours, rebuilt only when the theme changes. */
export function useStyles<T>(make: (c: Colors, t: ReturnType<typeof makeType>) => T): T {
  const { c, t } = useTheme()
  return useMemo(() => make(c, t), [c])
}
