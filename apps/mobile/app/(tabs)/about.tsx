import { StyleSheet, Text, View } from 'react-native'
import { experience, skills, techs } from '../../src/data'
import { colors, mono, type } from '../../src/theme'
import { Brand, IconBox, Screen, SectionHead, s as ui } from '../../src/ui'

export default function AboutScreen() {
  return <Screen>
    <Brand />
    <SectionHead kicker="A LITTLE ABOUT ME" title="Curious by nature." accent="Engineer by craft." />
    <Text style={[type.body, { color: colors.text, fontSize: 16, lineHeight: 26 }]}>I’m a software developer who enjoys building dependable backend systems and intuitive web experiences.</Text>
    <Text style={[type.body, { marginTop: 14 }]}>My day-to-day interests include Java, Spring Boot, REST API design, relational databases, and connecting services in a maintainable way. I also work with React and TypeScript to understand the product end to end.</Text>
    <Text style={[type.body, { marginTop: 14 }]}>I value readable code, continuous learning, thoughtful collaboration, and solving the actual problem—not adding complexity for its own sake. Across BFSI, insurance and airline projects I’ve worked on both sides of the stack — Spring Boot services, event-driven integrations and React front ends.</Text>

    <View style={st.stats}>
      {[['5+', 'Years building'], ['3', 'Domains: BFSI,\ninsurance, airline'], ['∞', 'Curiosity']].map(([n, l]) => <View key={l} style={st.stat}>
        <Text style={st.statNum}>{n}</Text><Text style={st.statLabel}>{l}</Text>
      </View>)}
    </View>

    <SectionHead kicker="WHERE I’VE WORKED" title="Experience across" accent="BFSI, insurance, airlines." />
    <View style={st.timeline}>
      {experience.map((e, i) => <View key={e.company} style={st.tItem}>
        <View style={[st.tDot, i === 0 && st.tDotNow]} />
        <Text style={[type.h3, { fontSize: 16 }]}>{e.company}</Text>
        <Text style={st.tRole}>{e.role}</Text>
        <Text style={[type.small, { marginTop: 2 }]}>{e.focus}</Text>
      </View>)}
    </View>

    <SectionHead kicker="TOOLS OF THE TRADE" title="Built with" accent="intention." note="Reliable foundations for ideas that keep growing." />
    <View style={st.grid}>
      {skills.map(sk => <View key={sk.n} style={[ui.card, st.skill]}>
        <View style={st.row}><IconBox name={sk.icon} /><Text style={st.num}>{sk.n}</Text></View>
        <Text style={[type.h3, { fontSize: 14, marginTop: 14 }]}>{sk.title}</Text>
        <Text style={[type.small, { fontSize: 11, marginTop: 4 }]}>{sk.items}</Text>
      </View>)}
    </View>
    <View style={st.techs}>{techs.map(t => <Text key={t} style={st.tech}>{t}</Text>)}</View>
  </Screen>
}

const st = StyleSheet.create({
  timeline: { borderLeftWidth: 1, borderLeftColor: colors.borderStrong, marginLeft: 6, paddingLeft: 20, gap: 22 },
  tItem: { position: 'relative' },
  tDot: { position: 'absolute', left: -27, top: 5, width: 12, height: 12, borderRadius: 6, backgroundColor: '#9c8bff55', borderWidth: 1, borderColor: '#9c8bff88' },
  tDotNow: { backgroundColor: colors.accent, borderColor: colors.accent },
  tRole: { ...mono, fontSize: 11, color: colors.accent, marginTop: 3 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 26 },
  stat: { flex: 1, borderTopWidth: 1, borderTopColor: colors.borderStrong, paddingTop: 12 },
  statNum: { fontSize: 26, fontWeight: '800', color: colors.accent },
  statLabel: { fontSize: 11, color: colors.muted, marginTop: 4, lineHeight: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  skill: { width: '47.5%', padding: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  num: { ...mono, fontSize: 10, color: colors.subtle },
  techs: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 22, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.border },
  tech: { ...mono, fontSize: 11, color: '#8f95a9' },
})
