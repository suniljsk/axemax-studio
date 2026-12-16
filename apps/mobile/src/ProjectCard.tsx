import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { router } from 'expo-router'
import { Project } from './data'
import { artColors, useStyles, useTheme } from './theme'
import { Tag, useUi } from './ui'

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
  const ui = useUi()
  const st = useArt()
  return <Pressable
    accessibilityRole="button"
    onPress={() => router.push({ pathname: '/project/[slug]', params: { slug: project.slug } })}
    style={({ pressed }) => [ui.card, { padding: 0, overflow: 'hidden', marginBottom: 14 }, pressed && { opacity: 0.85 }]}>
    <ProjectArt index={index} label={projectLabel(project)} />
    <View style={{ padding: 18 }}>
      <Text style={[t.small, { fontWeight: '600' }]}>{project.company ?? 'Portfolio'}</Text>
      <Text style={[t.h3, { fontSize: 21, marginTop: 2 }]}>{project.title}</Text>
      <Text style={[t.body, { fontSize: 16, lineHeight: 24, marginTop: 6 }]}>{project.summary}</Text>
      <View style={st.tags}>{project.technologies.split(',').map(x => <Tag key={x} label={x.trim()} />)}</View>
      <View style={st.footer}>
        <Text style={st.more}>View details</Text>
        <Feather name="arrow-right" size={17} color={c.accent} />
      </View>
    </View>
  </Pressable>
}

const useArt = () => useStyles(c => StyleSheet.create({
  art: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  artIndex: { position: 'absolute', top: 12, left: 16, fontSize: 14, fontWeight: '700', color: '#ffffffcc' },
  artLabel: { position: 'absolute', top: 10, right: 14, fontSize: 13, fontWeight: '600', color: '#fff', backgroundColor: '#ffffff33', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, overflow: 'hidden' },
  circle: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#ffffff2e', alignItems: 'center', justifyContent: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: c.border },
  more: { fontSize: 16, color: c.accent, fontWeight: '600' },
}))
