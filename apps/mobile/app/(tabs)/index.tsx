import { StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { useProjects } from '../../src/api'
import { services } from '../../src/data'
import { ProjectCard } from '../../src/ProjectCard'
import { colors, mono, type } from '../../src/theme'
import { Brand, Button, IconBox, Screen, SectionHead, StatusPill, s as ui } from '../../src/ui'

export default function HomeScreen() {
  const { projects, status } = useProjects()
  const featured = projects.find(p => p.featured) ?? projects[0]
  return <Screen>
    <Brand right={<StatusPill live={status === 'live'} />} />

    <View style={st.hero}>
      <View style={st.kickerRow}><View style={st.liveDot} /><Text style={type.kicker}>JAVA BACKEND · FULL-STACK</Text></View>
      <Text style={[type.h1, { marginTop: 18 }]}>Building digital{'\n'}<Text style={{ color: colors.accent }}>things that matter.</Text></Text>
      <Text style={[type.body, { marginTop: 18 }]}>Hey, I’m Sunil Kumar — a software developer focused on Java, Spring Boot, React, and reliable APIs. I enjoy turning complex problems into clear, useful digital experiences.</Text>
      <View style={st.ctaRow}>
        <Button label="View work" onPress={() => router.navigate('/work')} style={{ flex: 1 }} />
        <Button label="Let’s connect" icon="arrow-down-right" variant="ghost" onPress={() => router.navigate('/contact')} style={{ flex: 1 }} />
      </View>
      <View style={st.chips}>{['Java & Spring Boot', 'React & TypeScript', 'API-first systems'].map(c => <Text key={c} style={st.chip}>• {c}</Text>)}</View>
    </View>

    <View style={[ui.card, st.profile]}>
      <View style={st.profileTop}>
        <View style={st.dots}>{['#ff6b6b', '#ffc65c', '#78e1b1'].map(c => <View key={c} style={[st.winDot, { backgroundColor: c }]} />)}</View>
        <Text style={st.ready}>PDF READY</Text>
      </View>
      <View style={st.profileRow}>
        <View style={st.avatar}><Text style={st.avatarText}>SK</Text></View>
        <View><Text style={type.h3}>Sunil Kumar</Text><Text style={{ color: colors.accent, fontSize: 12, marginTop: 2 }}>Full-stack developer</Text><Text style={[type.small, { fontSize: 11 }]}>Java · React · Spring Boot</Text></View>
      </View>
    </View>

    <SectionHead kicker="HOW I CAN HELP" title="Thoughtful code." accent="Useful outcomes." note="From backend services to polished interfaces, I build with clarity, performance, and purpose." />
    {services.map(sv => <View key={sv.n} style={[ui.card, { marginBottom: 12 }]}>
      <View style={st.cardTop}><IconBox name={sv.icon} /><Text style={st.num}>{sv.n}</Text></View>
      <Text style={[type.h3, { marginTop: 14 }]}>{sv.title}</Text>
      <Text style={[type.small, { marginTop: 6 }]}>{sv.copy}</Text>
      <Text style={[type.kicker, { marginTop: 12, fontSize: 9 }]}>{sv.tags}</Text>
    </View>)}

    <SectionHead kicker="FEATURED BUILD" title="Work with" accent="purpose." />
    {featured ? <ProjectCard project={featured} index={projects.indexOf(featured)} /> : null}
    <Button label={`See all ${projects.length} projects`} variant="ghost" onPress={() => router.navigate('/work')} />

    <Text style={st.footer}>© {new Date().getFullYear()} AXEMAX STUDIO · BUILT WITH INTENTION</Text>
  </Screen>
}

const st = StyleSheet.create({
  hero: { paddingTop: 36, paddingBottom: 28 },
  kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.live },
  ctaRow: { flexDirection: 'row', gap: 10, marginTop: 26 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 20 },
  chip: { ...mono, fontSize: 11, color: '#8f95a9' },
  profile: { transform: [{ rotate: '-2deg' }], marginHorizontal: 6, marginBottom: 8 },
  profileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 6 },
  winDot: { width: 8, height: 8, borderRadius: 4 },
  ready: { ...mono, fontSize: 9, color: colors.live, backgroundColor: '#78e1b11a', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 4, overflow: 'hidden' },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 16 },
  avatar: { width: 50, height: 50, borderRadius: 12, backgroundColor: '#b7c3ff', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '800', fontSize: 16, color: '#1a1b2e' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  num: { ...mono, fontSize: 10, color: colors.subtle },
  footer: { ...mono, textAlign: 'center', color: colors.subtle, fontSize: 9, letterSpacing: 1.1, marginTop: 36 },
})
