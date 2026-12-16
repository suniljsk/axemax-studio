import { Linking, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { useProjects } from '../../src/api'
import { LINKEDIN_URL, services } from '../../src/data'
import { ProjectCard } from '../../src/ProjectCard'
import { useStyles, useTheme } from '../../src/theme'
import { Brand, Button, IconBox, Screen, SectionHead, StatusPill, useUi } from '../../src/ui'

export default function HomeScreen() {
  const { projects, status } = useProjects()
  const { c, t } = useTheme()
  const ui = useUi()
  const st = useSt()
  const featured = projects.find(p => p.featured) ?? projects[0]
  return <Screen>
    <Brand right={<StatusPill live={status === 'live'} />} />

    <View style={st.hero}>
      <View style={st.kickerRow}><View style={st.liveDot} /><Text style={t.kicker}>Java backend · Full-stack</Text></View>
      <Text style={[t.h1, { marginTop: 14 }]}>Building digital{'\n'}<Text style={{ color: c.accent }}>things that matter.</Text></Text>
      <Text style={[t.body, { marginTop: 16 }]}>Hey, I’m Sunil Kumar — a software developer focused on Java, Spring Boot, React, and reliable APIs. I enjoy turning complex problems into clear, useful digital experiences.</Text>
      <View style={st.ctaRow}>
        <Button label="View work" icon="briefcase" onPress={() => router.navigate('/work')} style={{ flex: 1 }} />
        <Button label="Connect" icon="linkedin" variant="ghost" onPress={() => Linking.openURL(LINKEDIN_URL)} style={{ flex: 1 }} />
      </View>
    </View>

    <View style={[ui.card, st.profile]}>
      <View style={[st.cover, { backgroundColor: c.cover }]} />
      <View style={st.avatar}><Text style={st.avatarText}>SK</Text></View>
      <Text style={[t.h3, { fontSize: 23, textAlign: 'center' }]}>Sunil Kumar</Text>
      <Text style={[t.body, { color: c.text, textAlign: 'center', marginTop: 2 }]}>Full-stack developer · Java · Spring Boot · React</Text>
      <Text style={[t.small, { textAlign: 'center', marginTop: 2 }]}>NTT DATA · Incedo · Cloud Halo · TCS</Text>
      <View style={st.stats}>
        {[['5+', 'Years'], ['3', 'Domains'], [String(projects.length), 'Projects']].map(([n, l]) => <View key={l} style={{ alignItems: 'center', flex: 1 }}>
          <Text style={st.statNum}>{n}</Text><Text style={t.small}>{l}</Text>
        </View>)}
      </View>
    </View>

    <SectionHead kicker="How I can help" title="Thoughtful code." accent="Useful outcomes." note="From backend services to polished interfaces, I build with clarity, performance, and purpose." />
    {services.map(sv => <View key={sv.n} style={[ui.card, { marginBottom: 12 }]}>
      <View style={st.cardTop}><IconBox name={sv.icon} /><Text style={st.num}>{sv.n}</Text></View>
      <Text style={[t.h3, { marginTop: 14 }]}>{sv.title}</Text>
      <Text style={[t.body, { fontSize: 16, lineHeight: 24, marginTop: 6 }]}>{sv.copy}</Text>
      <Text style={[t.kicker, { marginTop: 12, fontSize: 14 }]}>{sv.tags}</Text>
    </View>)}

    <SectionHead kicker="Featured work" title="Work with" accent="purpose." />
    {featured ? <ProjectCard project={featured} index={projects.indexOf(featured)} /> : null}
    <Button label={`See all ${projects.length} projects`} icon="grid" variant="ghost" onPress={() => router.navigate('/work')} />

    <Text style={st.footer}>© {new Date().getFullYear()} Sunil Kumar · AxeMax Studio</Text>
  </Screen>
}

const useSt = () => useStyles(c => StyleSheet.create({
  hero: { paddingTop: 28, paddingBottom: 24 },
  kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liveDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: c.green },
  ctaRow: { flexDirection: 'row', gap: 10, marginTop: 22 },
  profile: { paddingTop: 0, overflow: 'hidden', marginBottom: 4 },
  cover: { height: 84, marginHorizontal: -20 },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: c.avatarBg, borderWidth: 4, borderColor: c.card, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: -48, marginBottom: 10 },
  avatarText: { fontWeight: '700', fontSize: 30, color: c.avatarText },
  stats: { flexDirection: 'row', marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: c.border },
  statNum: { fontSize: 23, fontWeight: '700', color: c.accent },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  num: { fontSize: 14, fontWeight: '600', color: c.subtle },
  footer: { textAlign: 'center', color: c.subtle, fontSize: 14, marginTop: 32 },
}))
