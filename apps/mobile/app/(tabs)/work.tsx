import { useMemo, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useProjects } from '../../src/api'
import { ProjectCard } from '../../src/ProjectCard'
import { colors, mono, type } from '../../src/theme'
import { Brand, SectionHead, StatusPill, s as ui } from '../../src/ui'

export default function WorkScreen() {
  const { projects, status, refresh } = useProjects()
  const [filter, setFilter] = useState('All')
  const [refreshing, setRefreshing] = useState(false)
  const categories = useMemo(() => ['All', ...Array.from(new Set(projects.flatMap(p => p.technologies.split(',').map(t => t.trim()).filter(Boolean))))], [projects])
  const visible = filter === 'All' ? projects : projects.filter(p => p.technologies.toLowerCase().includes(filter.toLowerCase()))

  async function onRefresh() { setRefreshing(true); await refresh(); setRefreshing(false) }

  return <SafeAreaView style={ui.safe} edges={['top']}>
    <ScrollView contentContainerStyle={ui.scroll} stickyHeaderIndices={[2]} showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}>
      <Brand right={<StatusPill live={status === 'live'} />} />
      <SectionHead kicker="SELECTED EXPERIMENTS & BUILDS" title="Work with" accent="purpose." note="Small details. Clear intent. Useful outcomes." />
      <View style={st.filterBar}>
        <Text style={st.count}>{String(visible.length).padStart(2, '0')} PROJECTS</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {categories.map(c => {
            const active = c === filter
            return <Pressable key={c} onPress={() => setFilter(c)} style={[st.filter, active && st.filterActive]} accessibilityState={{ selected: active }}>
              <Text style={[st.filterText, active && { color: colors.text }]}>{c}</Text>
            </Pressable>
          })}
        </ScrollView>
      </View>
      {visible.map(p => <ProjectCard key={p.slug} project={p} index={projects.indexOf(p)} />)}
      {status === 'preview' ? <View style={st.note}><View style={st.dot} /><Text style={st.noteText}>Preview mode — sample projects are shown until the Spring Boot API is reachable.</Text></View> : null}
    </ScrollView>
  </SafeAreaView>
}

const st = StyleSheet.create({
  filterBar: { backgroundColor: colors.bg, paddingVertical: 12, marginBottom: 8, borderBottomWidth: 1, borderBottomColor: colors.border, gap: 10 },
  count: { ...mono, fontSize: 10, color: colors.subtle, letterSpacing: 1.2 },
  filter: { borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 7, paddingHorizontal: 12, paddingVertical: 7 },
  filterActive: { backgroundColor: colors.accentBg, borderColor: '#9c8bffaa' },
  filterText: { fontSize: 12, color: colors.muted },
  note: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', marginTop: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.live, marginTop: 5 },
  noteText: { ...mono, ...type.small, fontSize: 10, flex: 1, color: colors.subtle },
})
