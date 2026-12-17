import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { Redirect, router, useLocalSearchParams } from 'expo-router'
import { useAuth } from '../../src/auth'
import { useProjects } from '../../src/api'
import { ProjectArt, projectLabel } from '../../src/ProjectCard'
import { useStyles, useTheme } from '../../src/theme'
import { Button, Screen, Tag, ThemeToggle, useUi } from '../../src/ui'
import { AccountButton } from '../../src/Overlays'

export default function ProjectScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { projects } = useProjects()
  const { c, t } = useTheme()
  const ui = useUi()
  const st = useSt()
  const index = projects.findIndex(p => p.slug === slug)
  const project = projects[index]
  const { session } = useAuth()
  if (!session) return <Redirect href="/sign-in" />
  const back = () => (router.canGoBack() ? router.back() : router.replace('/work'))

  return <Screen>
    <View style={st.bar}>
      <Pressable onPress={back} style={st.back} accessibilityRole="button" accessibilityLabel="Back">
        <Feather name="arrow-left" size={22} color={c.text} /><Text style={st.backText}>Work</Text>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: 10 }}><ThemeToggle /><AccountButton /></View>
    </View>
    {!project ? <Text style={t.body}>This project could not be found.</Text> : <View style={[ui.card, { padding: 0, overflow: 'hidden', marginTop: 16 }]}>
      <ProjectArt index={index} height={180} label={projectLabel(project)} />
      <View style={{ padding: 20 }}>
        <Text style={[t.small, { fontWeight: '600' }]}>{project.company ?? 'Portfolio'}</Text>
        <Text style={[t.h2, { marginTop: 4 }]}>{project.title}</Text>
        <Text style={[t.body, { color: c.text, marginTop: 12 }]}>{project.summary}</Text>
        {project.description ? <Text style={[t.body, { marginTop: 12 }]}>{project.description}</Text> : null}
        <Text style={[t.kicker, { marginTop: 22 }]}>Tech stack</Text>
        <View style={st.tags}>{project.technologies.split(',').map(x => <Tag key={x} label={x.trim()} />)}</View>
        <View style={st.actions}>
          {project.githubUrl ? <Button label="View source" icon="github" onPress={() => Linking.openURL(project.githubUrl!)} /> : null}
          {project.demoUrl ? <Button label="Open live app" icon="external-link" variant="ghost" onPress={() => Linking.openURL(project.demoUrl!)} /> : null}
          {!project.githubUrl && !project.demoUrl ? <Text style={t.small}>Client project · source code is private</Text> : null}
        </View>
      </View>
    </View>}
  </Screen>
}

const useSt = () => useStyles(c => StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, marginHorizontal: -16, paddingHorizontal: 16, backgroundColor: c.card, borderBottomWidth: 1, borderBottomColor: c.border },
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  backText: { color: c.text, fontSize: 18, fontWeight: '600' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  actions: { gap: 10, marginTop: 24 },
}))
