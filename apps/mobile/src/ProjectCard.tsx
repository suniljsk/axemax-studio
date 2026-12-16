import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { router } from 'expo-router'
import { Project } from './data'
import { colors, mono, type } from './theme'
import { Tag, s as ui } from './ui'

const art = [
  { bg: '#191736', glyph: 'briefcase' },
  { bg: '#121f36', glyph: 'shield' },
  { bg: '#1e1932', glyph: 'send' },
  { bg: '#171b33', glyph: 'code' },
] as const

export function ProjectArt({ index, height = 150, label }: { index: number; height?: number; label?: string }) {
  const a = art[index % art.length]
  return <View style={[st.art, { height, backgroundColor: a.bg }]}>
    <Text style={st.artIndex}>AXM / {String(index + 1).padStart(2, '0')}</Text>
    {label ? <Text style={st.artLabel}>{label}</Text> : null}
    <View style={st.glow} />
    <Feather name={a.glyph} size={height * 0.38} color={colors.accent} />
  </View>
}

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  return <Pressable
    accessibilityRole="button"
    onPress={() => router.push({ pathname: '/project/[slug]', params: { slug: project.slug } })}
    style={({ pressed }) => [ui.card, { padding: 0, overflow: 'hidden', marginBottom: 16 }, pressed && { opacity: 0.85 }]}>
    <ProjectArt index={index} label={project.kind === 'personal' ? 'PERSONAL' : project.featured ? 'FEATURED · CLIENT' : 'CLIENT PROJECT'} />
    <View style={{ padding: 18 }}>
      <Text style={type.kicker}>{String(index + 1).padStart(2, '0')} / {(project.company ?? 'PORTFOLIO').toUpperCase()}</Text>
      <Text style={[type.h3, { fontSize: 19, marginTop: 8 }]}>{project.title}</Text>
      <Text style={[type.small, { marginTop: 6 }]}>{project.summary}</Text>
      <View style={st.tags}>{project.technologies.split(',').map(t => <Tag key={t} label={t.trim()} />)}</View>
      <View style={st.footer}>
        <Text style={st.more}>View details</Text>
        <Feather name="arrow-right" size={14} color={colors.accent} />
      </View>
    </View>
  </Pressable>
}

const st = StyleSheet.create({
  art: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderBottomWidth: 1, borderBottomColor: colors.border },
  artIndex: { ...mono, position: 'absolute', top: 12, left: 14, fontSize: 9, color: colors.accentSoft, letterSpacing: 1.5 },
  artLabel: { ...mono, position: 'absolute', top: 12, right: 14, fontSize: 9, color: '#8f95a9', letterSpacing: 1.5 },
  glow: { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: '#7c6cff22' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.border },
  more: { fontSize: 13, color: colors.accent, fontWeight: '600' },
})
