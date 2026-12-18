import { useMemo, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useProjects } from '../../src/api'
import { ProjectCard } from '../../src/ProjectCard'
import { useStyles, useTheme } from '../../src/theme'
import { Brand, SectionHead, StatusPill, useUi } from '../../src/ui'

export default function WorkScreen() {
  const { projects, status, refresh } = useProjects()
  const { c, dark } = useTheme()
  const ui = useUi()
  const st = useSt()
  const [filter, setFilter] = useState('All')
  const [refreshing, setRefreshing] = useState(false)
  const categories = useMemo(() => ['All', ...Array.from(new Set(projects.flatMap(p => p.technologies.split(',').map(t => t.trim()).filter(Boolean))))], [projects])
  const visible = filter === 'All' ? projects : projects.filter(p => p.technologies.toLowerCase().includes(filter.toLowerCase()))

  async function onRefresh() { setRefreshing(true); await refresh(); setRefreshing(false) }

  return <SafeAreaView style={ui.safe} edges={['top']}>
    <ScrollView contentContainerStyle={ui.scroll} stickyHeaderIndices={[2]} showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.accent} />}>
      <Brand right={<StatusPill live={status === 'live'} />} />
      <SectionHead kicker="Selected work" title="Work with" accent="purpose." note="Enterprise client work and personal builds." />
      <View style={st.filterBar}>
        <Text style={st.count}>{visible.length} projects</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {categories.map(cat => {
            const active = cat === filter
            return <Pressable key={cat} onPress={() => setFilter(cat)} style={[st.filter, active && st.filterActive]} accessibilityState={{ selected: active }}>
              <Text style={[st.filterText, active && { color: dark ? '#070a12' : '#ffffff' }]}>{cat}</Text>
            </Pressable>
          })}
        </ScrollView>
      </View>
      {visible.map(p => <ProjectCard key={p.slug} project={p} index={projects.indexOf(p)} />)}
    </ScrollView>
  </SafeAreaView>
}

const useSt = () => useStyles(c => StyleSheet.create({
  filterBar: { backgroundColor: c.bg, paddingVertical: 12, marginBottom: 6, gap: 10 },
  count: { fontSize: 15, fontWeight: '600', color: c.muted },
  filter: { borderWidth: 1, borderColor: c.border, backgroundColor: c.card, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 8 },
  filterActive: { backgroundColor: c.green, borderColor: c.green },
  filterText: { fontSize: 15, fontWeight: '600', color: c.muted },
}))
