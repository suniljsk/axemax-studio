import { ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { useStyles, useTheme } from './theme'
import { AccountButton } from './Overlays'

export function Screen({ children }: { children: ReactNode }) {
  const s = useUi()
  return <SafeAreaView style={s.safe} edges={['top']}>
    <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>{children}</ScrollView>
  </SafeAreaView>
}

export function ThemeToggle() {
  const { c, dark, toggle } = useTheme()
  const s = useUi()
  return <Pressable onPress={toggle} style={s.round} accessibilityRole="button" accessibilityLabel={`Switch to ${dark ? 'light' : 'dark'} theme`}>
    <Feather name={dark ? 'sun' : 'moon'} size={19} color={c.muted} />
  </Pressable>
}

export function Brand({ right }: { right?: ReactNode }) {
  const s = useUi()
  return <View style={s.brandRow}>
    <View style={s.logo}><Text style={s.logoText}>A</Text><Text style={s.logoText}>M</Text></View>
    <View><Text style={s.brand}>AXEMAX</Text><Text style={s.subbrand}>STUDIO</Text></View>
    <View style={{ marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 10 }}>{right}<ThemeToggle /><AccountButton /></View>
  </View>
}

export function StatusPill({ live }: { live: boolean }) {
  const s = useUi()
  if (!live) return null
  return <View style={s.pill}><View style={s.dot} /><Text style={s.pillText}>API live</Text></View>
}

export function SectionHead({ kicker, title, accent, note }: { kicker: string; title: string; accent: string; note?: string }) {
  const { c, t } = useTheme()
  return <View style={{ paddingTop: 36, paddingBottom: 18 }}>
    <Text style={t.kicker}>{kicker}</Text>
    <Text style={[t.h2, { marginTop: 8 }]}>{title}{'\n'}<Text style={{ color: c.accent }}>{accent}</Text></Text>
    {note ? <Text style={[t.small, { marginTop: 10 }]}>{note}</Text> : null}
  </View>
}

export function Button({ label, icon = 'arrow-right', onPress, variant = 'primary', style }: { label: string; icon?: keyof typeof Feather.glyphMap; onPress?: () => void; variant?: 'primary' | 'ghost'; style?: ViewStyle }) {
  const { c } = useTheme()
  const s = useUi()
  const primary = variant === 'primary'
  return <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.btn, primary ? s.btnPrimary : s.btnGhost, pressed && { opacity: 0.8 }, style]}>
    <Feather name={icon} size={17} color={primary ? c.onAccent : c.accent} />
    <Text style={[s.btnText, { color: primary ? c.onAccent : c.accent }]}>{label}</Text>
  </Pressable>
}

export function Tag({ label }: { label: string }) {
  const s = useUi()
  return <Text style={s.tag}>{label}</Text>
}

export function IconBox({ name }: { name: keyof typeof Feather.glyphMap }) {
  const { c } = useTheme()
  const s = useUi()
  return <View style={s.iconBox}><Feather name={name} size={21} color={c.accent} /></View>
}

export const useUi = () => useStyles(c => StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.bg },
  scroll: { paddingHorizontal: 16, paddingBottom: 48 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, marginHorizontal: -16, paddingHorizontal: 16, backgroundColor: c.card, borderBottomWidth: 1, borderBottomColor: c.border },
  logo: { width: 42, height: 42, borderRadius: 8, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: c.onAccent, fontSize: 15, fontWeight: '800', lineHeight: 16 },
  brand: { color: c.text, fontSize: 17, fontWeight: '700', letterSpacing: 0.6 },
  subbrand: { color: c.muted, fontSize: 11, fontWeight: '600', letterSpacing: 3.5, marginTop: 1 },
  round: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, backgroundColor: c.card2 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: c.green },
  pillText: { fontSize: 13, fontWeight: '600', color: c.muted },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 20, minHeight: 48, borderRadius: 24 },
  btnPrimary: { backgroundColor: c.accent },
  btnGhost: { borderWidth: 1.5, borderColor: c.accent },
  btnText: { fontSize: 17, fontWeight: '600' },
  tag: { fontSize: 14, fontWeight: '500', color: c.text, backgroundColor: c.card2, borderColor: c.border, borderWidth: 1, borderRadius: 14, paddingVertical: 4, paddingHorizontal: 12, overflow: 'hidden' },
  iconBox: { width: 48, height: 48, borderRadius: 10, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: c.card, borderRadius: 10, borderWidth: 1, borderColor: c.border, padding: 20 },
}))
