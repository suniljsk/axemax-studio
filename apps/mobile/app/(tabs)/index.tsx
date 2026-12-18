import { Image, Linking, StyleSheet, Text, View } from 'react-native'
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
      <View style={st.pill}><View style={st.liveDot} /><Text style={st.pillText}>Open to senior full-stack roles</Text></View>
      <Text style={[t.h1, { marginTop: 18 }]}>I build Java systems <Text style={{ color: c.accent }}>that don’t flinch.</Text></Text>
      <Text style={[t.body, { marginTop: 14 }]}>Full-stack engineer with 5+ years shipping Spring Boot services and React front ends for banking, insurance and airline teams.</Text>
      <View style={st.ctaRow}>
        <Button label="View work" icon="briefcase" onPress={() => router.navigate('/work')} style={{ flex: 1 }} />
        <Button label="Connect" icon="linkedin" variant="ghost" onPress={() => Linking.openURL(LINKEDIN_URL)} style={{ flex: 1 }} />
      </View>
    </View>

    <View style={[ui.card, st.now]}>
      <View style={st.photoWrap}>
        <Image source={require('../../assets/profile-portrait.jpg')} style={st.photo} resizeMode="cover" accessibilityLabel="Sunil Kumar" />
        <View style={st.photoShade} />
        <View style={st.photoCaption}><Text style={st.photoName}>Sunil Kumar</Text><Text style={st.photoRole}>Full-stack engineer · Chennai</Text></View>
      </View>
      <View style={st.nowHead}><Text style={st.mono}>~/sunil/now.yml</Text><Text style={[st.mono, { color: c.limeText }]}>● live</Text></View>
      {[['role', 'Senior Software Engineer'], ['based', 'Chennai, India'], ['core', 'Java 17 · Spring Boot · React'], ['ships', 'Kafka · Camunda · AWS']].map(([k, v]) =>
        <Text key={k} style={[st.mono, { fontSize: 14, lineHeight: 26, color: c.text }]}><Text style={{ color: c.accent }}>{k}:</Text> {v}</Text>)}
      <View style={st.stats}>
        {[['5+', 'years'], ['3', 'domains'], ['4', 'companies']].map(([n, l]) => <View key={l} style={st.stat}>
          <Text style={st.statNum}>{n}</Text><Text style={[t.small, { fontSize: 13 }]} numberOfLines={1} adjustsFontSizeToFit>{l}</Text>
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
  liveDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: c.green },
  ctaRow: { flexDirection: 'row', gap: 10, marginTop: 22 },
  pill: { flexDirection: 'row', alignSelf: 'flex-start', alignItems: 'center', gap: 8, paddingVertical: 7, paddingHorizontal: 14, borderRadius: 20, backgroundColor: c.limeSoft },
  pillText: { fontSize: 14, fontWeight: '600', color: c.limeText },
  now: { borderRadius: 24, marginBottom: 4, overflow: 'hidden' },
  photoWrap: { height: 300, marginTop: -20, marginHorizontal: -20, marginBottom: 18, backgroundColor: c.card2 },
  photo: { width: '100%', height: '100%' },
  photoShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 130, backgroundColor: 'rgba(7,10,18,0.55)' },
  photoCaption: { position: 'absolute', left: 18, right: 18, bottom: 16 },
  photoName: { color: '#ffffff', fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  photoRole: { color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: 2 },
  nowHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  mono: { fontFamily: 'monospace', fontSize: 12, color: c.subtle },
  stat: { flex: 1, borderRadius: 14, backgroundColor: c.card2, paddingVertical: 12, paddingHorizontal: 10 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 14 },
  statNum: { fontSize: 26, fontWeight: '800', color: c.text },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  num: { fontSize: 14, fontWeight: '600', color: c.subtle },
  footer: { textAlign: 'center', color: c.subtle, fontSize: 14, marginTop: 32 },
}))
