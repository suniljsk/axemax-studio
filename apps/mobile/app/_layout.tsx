import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ProjectsProvider } from '../src/api'
import { colors } from '../src/theme'

export default function RootLayout() {
  return <SafeAreaProvider>
    <ProjectsProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="project/[slug]" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </ProjectsProvider>
  </SafeAreaProvider>
}
