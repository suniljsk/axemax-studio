import { useState } from 'react'
import { KeyboardAvoidingView, Linking, Platform, StyleSheet, Text, TextInput, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { sendContactMessage } from '../../src/api'
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL } from '../../src/data'
import { colors, mono, type } from '../../src/theme'
import { Brand, Button, Screen, s as ui } from '../../src/ui'

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string }

export default function ContactScreen() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [state, setState] = useState<State>({ kind: 'idle' })
  const set = (k: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [k]: v }))
  const valid = form.name.trim() && /\S+@\S+\.\S+/.test(form.email) && form.subject.trim() && form.message.trim()

  async function submit() {
    if (!valid) { setState({ kind: 'error', message: 'Please fill in every field with a valid email.' }); return }
    setState({ kind: 'sending' })
    try { await sendContactMessage(form); setState({ kind: 'sent' }); setForm({ name: '', email: '', subject: '', message: '' }) }
    catch (e) { setState({ kind: 'error', message: e instanceof Error && e.message !== 'Aborted' ? e.message : 'The server could not be reached. You can email directly instead.' }) }
  }

  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <Screen>
      <Brand />
      <View style={[ui.card, st.hero]}>
        <View style={st.kickerRow}><Feather name="zap" size={12} color={colors.accentSoft} /><Text style={type.kicker}>LET’S BUILD SOMETHING</Text></View>
        <Text style={[type.h2, { marginTop: 12 }]}>Have a challenge?{'\n'}<Text style={{ color: colors.accent }}>Let’s talk about it.</Text></Text>
        <Text style={[type.small, { marginTop: 12 }]}>Interested in backend engineering, full-stack projects, or collaboration? I’d be happy to connect.</Text>
        <Button label={CONTACT_EMAIL} icon="mail" onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)} style={{ marginTop: 18 }} />
      </View>

      <Text style={[type.kicker, { marginTop: 30, marginBottom: 14 }]}>OR SEND A MESSAGE</Text>
      {([['name', 'Your name', false], ['email', 'Email address', false], ['subject', 'Subject', false], ['message', 'Tell me about the project…', true]] as const).map(([k, ph, multi]) =>
        <TextInput key={k} value={form[k]} onChangeText={set(k)} placeholder={ph} placeholderTextColor={colors.subtle}
          style={[st.input, multi && { height: 120, textAlignVertical: 'top' }]} multiline={multi}
          keyboardType={k === 'email' ? 'email-address' : 'default'} autoCapitalize={k === 'email' ? 'none' : 'sentences'} />)}

      {state.kind === 'error' ? <Text style={st.error}>{state.message}</Text> : null}
      {state.kind === 'sent' ? <Text style={st.ok}>Thanks — your message was sent.</Text> : null}
      <Button label={state.kind === 'sending' ? 'Sending…' : 'Send message'} icon="send" onPress={submit} style={{ marginTop: 6 }} />

      <View style={st.links}>
        <Button label="GitHub" icon="github" variant="ghost" onPress={() => Linking.openURL(GITHUB_URL)} style={{ flex: 1 }} />
        <Button label="LinkedIn" icon="linkedin" variant="ghost" onPress={() => Linking.openURL(LINKEDIN_URL)} style={{ flex: 1 }} />
      </View>
    </Screen>
  </KeyboardAvoidingView>
}

const st = StyleSheet.create({
  hero: { marginTop: 24, backgroundColor: '#141626', borderColor: '#aaa0ff40', padding: 22 },
  kickerRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  input: { borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface, borderRadius: 10, color: colors.text, fontSize: 14, paddingHorizontal: 14, paddingVertical: 13, marginBottom: 10 },
  error: { ...mono, fontSize: 11, color: '#ff9b9b', marginBottom: 8 },
  ok: { ...mono, fontSize: 11, color: colors.live, marginBottom: 8 },
  links: { flexDirection: 'row', gap: 10, marginTop: 24 },
})
