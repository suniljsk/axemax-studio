import { useState } from 'react'
import { KeyboardAvoidingView, Linking, Platform, StyleSheet, Text, TextInput, View } from 'react-native'
import { sendContactMessage } from '../../src/api'
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL } from '../../src/data'
import { useStyles, useTheme } from '../../src/theme'
import { Brand, Button, Screen, useUi } from '../../src/ui'

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string }

export default function ContactScreen() {
  const { c, t } = useTheme()
  const ui = useUi()
  const st = useSt()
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
        <Text style={t.kicker}>Let’s build something</Text>
        <Text style={[t.h2, { marginTop: 8 }]}>Have a challenge?{'\n'}<Text style={{ color: c.accent }}>Let’s talk about it.</Text></Text>
        <Text style={[t.body, { marginTop: 10 }]}>Interested in backend engineering, full-stack projects, or collaboration? I’d be happy to connect.</Text>
        <Button label="Connect on LinkedIn" icon="linkedin" onPress={() => Linking.openURL(LINKEDIN_URL)} style={{ marginTop: 18 }} />
        <Button label="Email me" icon="mail" variant="ghost" onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)} style={{ marginTop: 10 }} />
        <Text style={[t.small, { marginTop: 10, textAlign: 'center' }]}>{CONTACT_EMAIL}</Text>
      </View>

      <Text style={[t.kicker, { marginTop: 28, marginBottom: 12 }]}>Or send a message</Text>
      <View style={ui.card}>
        {([['name', 'Your name', false], ['email', 'Email address', false], ['subject', 'Subject', false], ['message', 'Tell me about the project…', true]] as const).map(([k, ph, multi]) =>
          <TextInput key={k} value={form[k]} onChangeText={set(k)} placeholder={ph} placeholderTextColor={c.subtle}
            style={[st.input, multi && { height: 130, textAlignVertical: 'top' }]} multiline={multi}
            keyboardType={k === 'email' ? 'email-address' : 'default'} autoCapitalize={k === 'email' ? 'none' : 'sentences'} />)}
        {state.kind === 'error' ? <Text style={st.error}>{state.message}</Text> : null}
        {state.kind === 'sent' ? <Text style={st.ok}>Thanks — your message was sent.</Text> : null}
        <Button label={state.kind === 'sending' ? 'Sending…' : 'Send message'} icon="send" onPress={submit} style={{ marginTop: 4 }} />
      </View>

      <Button label="GitHub" icon="github" variant="ghost" onPress={() => Linking.openURL(GITHUB_URL)} style={{ marginTop: 18 }} />
    </Screen>
  </KeyboardAvoidingView>
}

const useSt = () => useStyles(c => StyleSheet.create({
  hero: { marginTop: 20, borderTopWidth: 5, borderTopColor: c.accent },
  input: { borderWidth: 1, borderColor: c.border, backgroundColor: c.card2, borderRadius: 8, color: c.text, fontSize: 17, paddingHorizontal: 14, paddingVertical: 13, marginBottom: 10 },
  error: { fontSize: 15, color: '#e0565b', marginBottom: 8 },
  ok: { fontSize: 15, color: c.green, marginBottom: 8 },
}))
