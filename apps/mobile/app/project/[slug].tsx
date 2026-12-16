import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { router, useLocalSearchParams } from 'expo-router'
import { useProjects } from '../../src/api'
import { ProjectArt } from '../../src/ProjectCard'
import { colors, mono, type } from '../../src/theme'
import { Button, Screen, Tag } from '../../src/ui'

export default function ProjectScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { projects } = useProjects()
  const index = projects.findIndex(p => p.slug === slug)
  const project = projects[index]

  const back = () => (router.canGoBack() ? router.back() : router.replace('/work'))

  return <Screen>
    <Pressable onPress={back} style={st.back} accessibilityRole="button" accessibilityLabel="Back">
      <Feather name="arrow-left" size={18} color={colors.text} /><Text style={st.backText}>Work</Text>
    </Pressable>
    {!project ? <Text style={type.body}>This project could not be found.</Text> : <>
      <View style={st.artWrap}><ProjectArt index={index} height={210} label={project.kind === 'personal' ? 'PERSONAL' : project.featured ? 'FEATURED · CLIENT' : 'CLIENT PROJECT'} /></View>
      <Text style={[type.kicker, { marginTop: 22 }]}>{String(index + 1).padStart(2, '0')} / {(project.company ?? 'PORTFOLIO').toUpperCase()}</Text>
      <Text style={[type.h2, { marginTop: 8 }]}>{project.title}</Text>
      <Text style={[type.body, { color: colors.text, marginTop: 12 }]}>{project.summary}</Text>
      {project.description ? <Text style={[type.body, { marginTop: 12 }]}>{project.description}</Text> : null}
      <Text style={[type.kicker, { marginTop: 26 }]}>STACK</Text>
      <View style={st.tags}>{project.technologies.split(',').map(t => <Tag key={t} label={t.trim()} />)}</View>
      <View style={st.actions}>
        {project.githubUrl ? <Button label="View source" icon="github" onPress={() => Linking.openURL(project.githubUrl!)} /> : null}
        {project.demoUrl ? <Button label="Live app" icon="external-link" variant="ghost" onPress={() => Linking.openURL(project.demoUrl!)} /> : null}
        {!project.githubUrl && !project.demoUrl ? <Text style={st.slug}>Client project · source code is private</Text> : null}
      </View>
      <Text style={st.slug}>/{project.slug}</Text>
    </>}
  </Screen>
}

const st = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 16 },
  backText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  artWrap: { borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  actions: { gap: 10, marginTop: 28 },
  slug: { ...mono, fontSize: 10, color: colors.subtle, marginTop: 24 },
})
