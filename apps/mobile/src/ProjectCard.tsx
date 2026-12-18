import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { router } from 'expo-router'
import { Project } from './data'
import { artColors, useStyles, useTheme } from './theme'

const glyphs = ['briefcase', 'shield', 'send', 'code'] as const

export const projectLabel = (p: Project) => p.kind === 'personal' ? 'Personal project' : p.featured ? 'Featured · Client' : 'Client project'

export function ProjectArt({ index, height = 130, label }: { index: number; height?: number; label?: string }) {
  const st = useArt()
  return <View style={[st.art, { height, backgroundColor: artColors[index % artColors.length] }]}>
    <Text style={st.artIndex}>{String(index + 1).padStart(2, '0')}</Text>
    {label ? <Text style={st.artLabel}>{label}</Text> : null}
    <View style={st.circle}><Feather name={glyphs[index % glyphs.length]} size={height * 0.24} color="#ffffff" /></View>
  </View>
}

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { c, t } = useTheme()
  const st = useArt()
  const tone = project.featured ? { bg: '#4f7cff', fg: '#070a12', sub: '#0f1830', chip: 'rgba(7,10,18,0.12)' }
    : project.kind === 'personal' ? { bg: '#c6f432', fg: '#070a12', sub: '#1c2410', chip: 'rgba(7,10,18,0.12)' }
    : { bg: c.card, fg: c.text, sub: c.muted, chip: c.card2 }
  return <Pressable
    accessibilityRole="button"
    onPress={() => router.push({ pathname: '/project/[slug]', params: { slug: project.slug } })}
    style={({ pressed }) => [st.tile, { backgroundColor: tone.bg, borderColor: project.featured || project.kind === 'personal' ? 'transparent' : c.border }, pressed && { transform: [{ scale: 0.98 }] }]}>
    <View style={st.top}>
      <Text style={[st.company, { color: tone.fg }]}>{project.company ?? 'Portfolio'}</Text>
      {project.featured || project.kind === 'personal' ? <Text style={st.badge}>{project.featured ? 'Featured' : 'Live'}</Text> : null}
    </View>
    <Text style={[st.title, { color: tone.fg }]}>{project.title}</Text>
    <Text style={[t.body, { fontSize: 16, lineHeight: 23, marginTop: 6, color: tone.sub }]}>{project.summary}</Text>
    <View style={st.tags}>{project.technologies.split(',').slice(0, 4).map(x => <Text key={x} style={[st.tag, { color: tone.fg, backgroundColor: tone.chip }]}>{x.trim()}</Text>)}</View>
    <View style={st.footer}>
      <Text style={[st.more, { color: project.featured || project.kind === 'personal' ? '#070a12' : c.accent }]}>View details</Text>
      <Feather name="arrow-up-right" size={18} color={project.featured || project.kind === 'personal' ? '#070a12' : c.accent} />
    </View>
    <Text style={[st.index, { color: tone.fg }]}>{String(index + 1).padStart(2, '0')}</Text>
  </Pressable>
}

const useArt = () => useStyles(c => StyleSheet.create({
  art: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  artIndex: { position: 'absolute', top: 12, left: 16, fontSize: 14, fontWeight: '700', color: '#ffffffcc' },
  artLabel: { position: 'absolute', top: 10, right: 14, fontSize: 13, fontWeight: '600', color: '#fff', backgroundColor: '#ffffff33', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, overflow: 'hidden' },
  circle: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#ffffff2e', alignItems: 'center', justifyContent: 'center' },
  tile: { borderRadius: 24, borderWidth: 1, padding: 20, marginBottom: 14, overflow: 'hidden' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  company: { fontSize: 14, fontWeight: '600', opacity: 0.85, flexShrink: 1 },
  badge: { fontSize: 13, fontWeight: '700', color: '#c6f432', backgroundColor: '#070a12', paddingHorizontal: 11, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  title: { fontSize: 27, fontWeight: '800', letterSpacing: -0.8, marginTop: 16 },
  tag: { fontSize: 13, fontWeight: '600', paddingHorizontal: 11, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  index: { position: 'absolute', right: 14, bottom: -14, fontSize: 84, fontWeight: '800', opacity: 0.08 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 },
  more: { fontSize: 16, color: c.accent, fontWeight: '600' },
}))
