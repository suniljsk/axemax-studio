import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ProjectsProvider } from '../src/api'
import { ThemeProvider, useTheme } from '../src/theme'

function Root() {
  const { c, dark } = useTheme()
  return <>
    <StatusBar style={dark ? 'light' : 'dark'} />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="project/[slug]" options={{ animation: 'slide_from_right' }} />
    </Stack>
  </>
}

export default function RootLayout() {
  return <SafeAreaProvider>
    <ThemeProvider>
      <ProjectsProvider>
        <Root />
      </ProjectsProvider>
    </ThemeProvider>
  </SafeAreaProvider>
}
