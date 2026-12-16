import { Redirect, Tabs } from 'expo-router'
import { useAuth } from '../../src/auth'
import { Feather } from '@expo/vector-icons'
import { useTheme } from '../../src/theme'

const icons = { index: 'home', work: 'briefcase', about: 'user', contact: 'mail' } as const

export default function TabsLayout() {
  const { c } = useTheme()
  const { session } = useAuth()
  // Signed out: the sign-in screen comes first.
  if (!session) return <Redirect href="/sign-in" />
  return <Tabs screenOptions={({ route }) => ({
    headerShown: false,
    sceneStyle: { backgroundColor: c.bg },
    tabBarStyle: { backgroundColor: c.tabBar, borderTopColor: c.border, height: 68, paddingTop: 6, paddingBottom: 10 },
    tabBarActiveTintColor: c.text,
    tabBarInactiveTintColor: c.subtle,
    tabBarLabelStyle: { fontSize: 13, fontWeight: '600' },
    tabBarIcon: ({ color }) => <Feather name={icons[route.name as keyof typeof icons] ?? 'circle'} size={23} color={color} />,
  })}>
    <Tabs.Screen name="index" options={{ title: 'Home' }} />
    <Tabs.Screen name="work" options={{ title: 'Work' }} />
    <Tabs.Screen name="about" options={{ title: 'About' }} />
    <Tabs.Screen name="contact" options={{ title: 'Contact' }} />
  </Tabs>
}
