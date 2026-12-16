import { ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { colors, mono, type } from './theme'

export function Screen({ children }: { children: ReactNode }) {
  return <SafeAreaView style={s.safe} edges={['top']}>
    <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>{children}</ScrollView>
  </SafeAreaView>
}

export function Brand({ right }: { right?: ReactNode }) {
  return <View style={s.brandRow}>
    <View style={s.logo}><Text style={s.logoA}>A</Text><Text style={s.logoM}>M</Text></View>
    <View><Text style={s.brand}>AXEMAX</Text><Text style={s.subbrand}>STUDIO</Text></View>
    <View style={{ marginLeft: 'auto' }}>{right}</View>
  </View>
}

export function StatusPill({ live }: { live: boolean }) {
  if (!live) return null
  return <View style={s.pill}><View style={[s.dot, !live && { backgroundColor: colors.accent }]} /><Text style={s.pillText}>{live ? 'API LIVE' : 'PREVIEW'}</Text></View>
}

export function SectionHead({ kicker, title, accent, note }: { kicker: string; title: string; accent: string; note?: string }) {
  return <View style={s.sectionHead}>
    <Text style={type.kicker}>{kicker}</Text>
    <Text style={[type.h2, { marginTop: 10 }]}>{title}{'\n'}<Text style={{ color: colors.accent }}>{accent}</Text></Text>
    {note ? <Text style={[type.small, { marginTop: 10 }]}>{note}</Text> : null}
  </View>
}

export function Button({ label, icon = 'arrow-right', onPress, variant = 'primary', style }: { label: string; icon?: keyof typeof Feather.glyphMap; onPress?: () => void; variant?: 'primary' | 'ghost'; style?: ViewStyle }) {
  const primary = variant === 'primary'
  return <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.btn, primary ? s.btnPrimary : s.btnGhost, pressed && { opacity: 0.8 }, style]}>
    <Text style={[s.btnText, { color: primary ? colors.buttonText : colors.text }]}>{label}</Text>
    <Feather name={icon} size={15} color={primary ? colors.buttonText : colors.text} />
  </Pressable>
}

export function Tag({ label }: { label: string }) {
  return <Text style={s.tag}>{label}</Text>
}

export function IconBox({ name }: { name: keyof typeof Feather.glyphMap }) {
  return <View style={s.iconBox}><Feather name={name} size={17} color={colors.accent} /></View>
}

export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: 20, paddingBottom: 48 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  logo: { width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: '#9c8bff99', backgroundColor: colors.accentBg, alignItems: 'center', justifyContent: 'center' },
  logoA: { color: '#fff', fontSize: 15, fontWeight: '900', lineHeight: 16 },
  logoM: { color: colors.accent, fontSize: 15, fontWeight: '900', lineHeight: 16 },
  brand: { color: colors.text, fontSize: 14, fontWeight: '900', letterSpacing: 3 },
  subbrand: { ...mono, color: '#8f95a9', fontSize: 8, letterSpacing: 4, marginTop: 2 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.borderStrong, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 20 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.live },
  pillText: { ...mono, fontSize: 9, color: '#aeb3c4', letterSpacing: 1 },
  sectionHead: { paddingTop: 36, paddingBottom: 20 },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18, paddingVertical: 14, borderRadius: 9 },
  btnPrimary: { backgroundColor: colors.button },
  btnGhost: { borderWidth: 1, borderColor: colors.borderStrong },
  btnText: { fontSize: 14, fontWeight: '700' },
  tag: { fontSize: 11, color: '#b8bdd0', borderColor: colors.borderStrong, borderWidth: 1, borderRadius: 5, paddingVertical: 4, paddingHorizontal: 8, overflow: 'hidden' },
  iconBox: { width: 38, height: 38, borderRadius: 9, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: 14, padding: 18 },
})
