import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ProjectsProvider } from '../src/api'
import { AuthProvider } from '../src/auth'
import { ToastHost } from '../src/Overlays'
import { ThemeProvider, useTheme } from '../src/theme'

function Root() {
  const { c, dark } = useTheme()
  return <View style={{ flex: 1, backgroundColor: c.bg }}>
    <StatusBar style={dark ? 'light' : 'dark'} />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
      <Stack.Screen name="sign-in" options={{ animation: 'fade' }} />
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      <Stack.Screen name="project/[slug]" options={{ animation: 'slide_from_right' }} />
    </Stack>
    <ToastHost />
  </View>
}

export default function RootLayout() {
  return <SafeAreaProvider>
    <ThemeProvider>
      <AuthProvider>
        <ProjectsProvider>
          <Root />
        </ProjectsProvider>
      </AuthProvider>
    </ThemeProvider>
  </SafeAreaProvider>
}
