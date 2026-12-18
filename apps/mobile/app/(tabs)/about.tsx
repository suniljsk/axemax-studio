import { Image, StyleSheet, Text, View } from 'react-native'
import { experience, skills, techs } from '../../src/data'
import { useStyles, useTheme } from '../../src/theme'
import { Brand, IconBox, Screen, SectionHead, Tag, useUi } from '../../src/ui'

export default function AboutScreen() {
  const { c, t } = useTheme()
  const ui = useUi()
  const st = useSt()
  return <Screen>
    <Brand />
    <SectionHead kicker="A little about me" title="Curious by nature." accent="Engineer by craft." />
    <View style={ui.card}>
      <View style={st.me}><Image source={require('../../assets/profile.jpg')} style={st.avatar} accessibilityLabel="Sunil Kumar" /><View style={{ flex: 1 }}><Text style={[t.h3, { fontSize: 20 }]}>Sunil Kumar</Text><Text style={t.small}>Full-stack engineer · Chennai, India</Text></View></View>
      <Text style={[t.body, { color: c.text, fontSize: 18, lineHeight: 27, fontWeight: '500' }]}>I’m a software developer who enjoys building dependable backend systems and intuitive web experiences.</Text>
      <Text style={[t.body, { marginTop: 12 }]}>My day-to-day interests include Java, Spring Boot, REST API design, relational databases, and connecting services in a maintainable way. I also work with React and TypeScript to understand the product end to end.</Text>
      <Text style={[t.body, { marginTop: 12 }]}>Across BFSI, insurance and airline projects I’ve worked on both sides of the stack — Spring Boot services, event-driven integrations and React front ends.</Text>
      <View style={st.stats}>
        {[['5+', 'Years building'], ['3', 'Domains'], ['4', 'Companies']].map(([n, l]) => <View key={l} style={{ flex: 1 }}>
          <Text style={st.statNum}>{n}</Text><Text style={t.small}>{l}</Text>
        </View>)}
      </View>
    </View>

    <SectionHead kicker="Where I’ve worked" title="Experience across" accent="BFSI, insurance, airlines." />
    <View style={[ui.card, { padding: 0 }]}>
      {experience.map((e, i) => <View key={e.company} style={[st.exp, i > 0 && st.expBorder]}>
        <View style={st.logo}><Text style={st.logoText}>{e.company.split(' ').map(w => w[0]).join('').slice(0, 2)}</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={[t.h3, { fontSize: 18 }]}>{e.company}</Text>
          <Text style={[t.body, { color: c.text, fontSize: 16 }]}>{e.role}</Text>
          <Text style={[t.small, { marginTop: 2 }]}>{e.focus}</Text>
        </View>
      </View>)}
    </View>

    <SectionHead kicker="Tools of the trade" title="Built with" accent="intention." note="Reliable foundations for ideas that keep growing." />
    {skills.map(sk => <View key={sk.n} style={[ui.card, st.skill]}>
      <IconBox name={sk.icon} />
      <View style={{ flex: 1 }}>
        <Text style={[t.h3, { fontSize: 18 }]}>{sk.title}</Text>
        <Text style={[t.small, { marginTop: 2 }]}>{sk.items}</Text>
      </View>
    </View>)}
    <View style={st.techs}>{techs.map(x => <Tag key={x} label={x} />)}</View>
  </Screen>
}

const useSt = () => useStyles(c => StyleSheet.create({
  me: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  avatar: { width: 64, height: 64, borderRadius: 32, borderWidth: 2, borderColor: c.lime },
  stats: { flexDirection: 'row', gap: 10, marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: c.border },
  statNum: { fontSize: 26, fontWeight: '700', color: c.accent },
  exp: { flexDirection: 'row', gap: 14, padding: 18 },
  expBorder: { borderTopWidth: 1, borderTopColor: c.border },
  logo: { width: 52, height: 52, borderRadius: 8, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 17, fontWeight: '700', color: c.accent },
  skill: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10, padding: 16 },
  techs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
}))
