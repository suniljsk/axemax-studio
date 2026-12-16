import { createContext, ReactNode, useContext, useMemo, useState } from 'react'
import { useColorScheme } from 'react-native'

// LinkedIn-inspired palettes. The app follows the phone's light/dark setting
// until the user picks one with the theme button.
const light = {
  bg: '#f4f2ee', card: '#ffffff', card2: '#f8fafd', border: '#e0dfdc',
  text: 'rgba(0,0,0,0.9)', muted: 'rgba(0,0,0,0.6)', subtle: 'rgba(0,0,0,0.45)',
  accent: '#0a66c2', accentSoft: '#e8f3ff', onAccent: '#ffffff', green: '#057642',
  tabBar: '#ffffff', cover: '#0a66c2', avatarBg: '#cfe5fb', avatarText: '#0a3d6e',
}
const dark: typeof light = {
  bg: '#000000', card: '#1b1f23', card2: '#22272c', border: '#38434f',
  text: 'rgba(255,255,255,0.9)', muted: 'rgba(255,255,255,0.62)', subtle: 'rgba(255,255,255,0.45)',
  accent: '#71b7fb', accentSoft: '#1d2e40', onAccent: '#000000', green: '#44c18b',
  tabBar: '#1b1f23', cover: '#0a4a8c', avatarBg: '#cfe5fb', avatarText: '#0a3d6e',
}
export type Colors = typeof light
export const artColors = ['#0a66c2', '#0b6b78', '#6a4fc0', '#2b3b4f']

export const makeType = (c: Colors) => ({
  kicker: { fontSize: 15, fontWeight: '600' as const, color: c.accent },
  h1: { fontSize: 40, lineHeight: 44, color: c.text, fontWeight: '800' as const, letterSpacing: -1 },
  h2: { fontSize: 30, lineHeight: 35, color: c.text, fontWeight: '700' as const, letterSpacing: -0.5 },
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
