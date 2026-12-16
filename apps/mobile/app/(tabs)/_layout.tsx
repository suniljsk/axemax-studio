import { Tabs } from 'expo-router'
import { Feather } from '@expo/vector-icons'
import { colors } from '../../src/theme'

const icons = { index: 'home', work: 'grid', about: 'user', contact: 'mail' } as const

export default function TabsLayout() {
  return <Tabs screenOptions={({ route }) => ({
    headerShown: false,
    sceneStyle: { backgroundColor: colors.bg },
    tabBarStyle: { backgroundColor: '#0d0f18', borderTopColor: colors.border, height: 64, paddingTop: 6, paddingBottom: 8 },
    tabBarActiveTintColor: colors.accent,
    tabBarInactiveTintColor: colors.subtle,
    tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
    tabBarIcon: ({ color, size }) => <Feather name={icons[route.name as keyof typeof icons] ?? 'circle'} size={size - 3} color={color} />,
  })}>
    <Tabs.Screen name="index" options={{ title: 'Home' }} />
    <Tabs.Screen name="work" options={{ title: 'Work' }} />
    <Tabs.Screen name="about" options={{ title: 'About' }} />
    <Tabs.Screen name="contact" options={{ title: 'Contact' }} />
  </Tabs>
}
