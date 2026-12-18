import { useState } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { Redirect } from 'expo-router'
import { ApiFailure, useAuth } from '../src/auth'
import { useStyles, useTheme } from '../src/theme'
import { Brand, Button, Screen, useUi } from '../src/ui'
import { COUNTRIES, DEFAULT_COUNTRY, isMissing, summaryMessage, confirmPassword as confirmRule, countryFor, formatLocal, localPhoneRule, rules, toE164 } from '../src/validation'

type Mode = 'login' | 'register'
type Field = 'identifier' | 'password' | 'username' | 'email' | 'phoneNumber' | 'newPassword' | 'confirmPassword'

export default function SignInScreen() {
  const { session, signIn, register } = useAuth()
  const { c, t } = useTheme()
  const ui = useUi()
  const st = useSt()
  const [mode, setMode] = useState<Mode>('login')
  const [v, setV] = useState<Record<Field, string>>({ identifier: '', password: '', username: '', email: '', phoneNumber: '', newPassword: '', confirmPassword: '' })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [busy, setBusy] = useState(false)
  const [banner, setBanner] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [show, setShow] = useState(false)
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY.code)
  const [picker, setPicker] = useState(false)
  const country = countryFor(countryCode)

  if (session) return <Redirect href="/" />

  const ruleFor: Record<Field, (x: string) => string> = {
    identifier: rules.identifier, password: rules.loginPassword, username: rules.username, email: rules.email,
    phoneNumber: localPhoneRule(country), newPassword: rules.newPassword, confirmPassword: confirmRule(v.newPassword),
  }
  const fields: Field[] = mode === 'login' ? ['identifier', 'password'] : ['username', 'email', 'phoneNumber', 'newPassword', 'confirmPassword']
  const set = (k: Field) => (raw: string) => { const x = k === 'phoneNumber' ? formatLocal(raw, country) : raw; setV(o => ({ ...o, [k]: x })); if (errors[k]) setErrors(e => ({ ...e, [k]: ruleFor[k](x) || undefined })) }
  const blur = (k: Field) => setErrors(e => ({ ...e, [k]: ruleFor[k](v[k]) || undefined }))
  const switchMode = (m: Mode) => { setMode(m); setErrors({}); setBanner(null) }

  async function submit() {
    setBanner(null)
    const found: Partial<Record<Field, string>> = {}
    for (const k of fields) { const m = ruleFor[k](v[k]); if (m) found[k] = m }
    setErrors(found)
    if (Object.keys(found).length) { setBanner({ kind: 'error', text: summaryMessage(Object.values(found)) }); return }
    setBusy(true)
    try {
      if (mode === 'login') await signIn(v.identifier, v.password)
      else {
        const r = await register({ username: v.username, email: v.email, phoneNumber: toE164(countryCode, v.phoneNumber), password: v.newPassword, confirmPassword: v.confirmPassword })
        setMode('login')
        setV(o => ({ ...o, identifier: o.username, password: '', newPassword: '', confirmPassword: '' }))
        setBanner({ kind: 'ok', text: r.message })
      }
    } catch (e) {
      const err = e as ApiFailure
      if (err.fields) setErrors(Object.fromEntries(Object.entries(err.fields).map(([k, m]) => [k === 'password' && mode === 'register' ? 'newPassword' : k, m])) as typeof errors)
      setBanner({ kind: 'error', text: err.message })
    } finally { setBusy(false) }
  }

  const input = (k: Field, label: string, ph: string, opts: { secure?: boolean; kb?: 'email-address' | 'phone-pad'; hint?: string; auto?: 'username' | 'email' | 'tel' | 'password' | 'new-password' } = {}) =>
    <View key={k} style={{ marginBottom: 14 }}>
      <Text style={st.label}>{label}</Text>
      <View>
        <TextInput value={v[k]} onChangeText={set(k)} onBlur={() => blur(k)} placeholder={ph} placeholderTextColor={c.subtle}
          secureTextEntry={opts.secure && !show} keyboardType={opts.kb ?? 'default'} autoCapitalize="none" autoCorrect={false}
          autoComplete={opts.auto} accessibilityLabel={label} style={[st.input, errors[k] && st.inputError, opts.secure && { paddingRight: 48 }]} />
        {opts.secure ? <Pressable onPress={() => setShow(x => !x)} style={st.eye} accessibilityLabel={show ? 'Hide password' : 'Show password'} hitSlop={8}>
          <Feather name={show ? 'eye-off' : 'eye'} size={19} color={c.muted} /></Pressable> : null}
      </View>
      {errors[k] && !isMissing(errors[k]) ? <Text style={st.error}>{errors[k]}</Text> : opts.hint ? <Text style={st.hint}>{opts.hint}</Text> : null}
    </View>

  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <Screen>
      <Brand />
      <View style={{ paddingTop: 26, paddingBottom: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={st.dot} /><Text style={t.kicker}>Portfolios, carefully made</Text></View>
        <Text style={[t.h1, { fontSize: 34, lineHeight: 39, marginTop: 10 }]}>Your portfolio, <Text style={{ color: c.accent }}>built to get hired.</Text></Text>
        <Text style={[t.body, { marginTop: 10 }]}>Sign in to see the work and build your own.</Text>
      </View>

      <View style={ui.card}>
        <Text style={[t.h3, { fontSize: 24 }]}>{mode === 'login' ? 'Welcome back.' : 'Create your account.'}</Text>
        <View style={st.tabs}>
          {(['login', 'register'] as Mode[]).map(m => <Pressable key={m} onPress={() => switchMode(m)} style={[st.tab, mode === m && st.tabActive]} accessibilityRole="tab" accessibilityState={{ selected: mode === m }}>
            <Text style={[st.tabText, mode === m && { color: c.accent }]}>{m === 'login' ? 'Sign in' : 'Create account'}</Text></Pressable>)}
        </View>
        {banner ? <View style={[st.banner, banner.kind === 'ok' ? st.bannerOk : st.bannerErr]}><Text style={[st.bannerText, { color: banner.kind === 'ok' ? '#05582f' : '#a1141a' }]}>{banner.text}</Text></View> : null}
        {mode === 'login' ? <>
          {input('identifier', 'Username or email', 'Your username or email', { auto: 'username' })}
          {input('password', 'Password', 'Your password', { secure: true, auto: 'password' })}
        </> : <>
          {input('username', 'Username', 'e.g. sunil_k', { hint: '3–30 characters, starting with a letter.', auto: 'username' })}
          {input('email', 'Email address', 'you@example.com', { kb: 'email-address', auto: 'email' })}
          <View style={{ marginBottom: 14 }}>
            <Text style={st.label}>Phone number</Text>
            <View style={st.phoneRow}>
              <Pressable onPress={() => setPicker(true)} style={st.codeBtn} accessibilityRole="button" accessibilityLabel={`Country code ${country.code} ${country.name}. Change`}>
                <Text style={st.codeText}>{country.code}</Text><Feather name="chevron-down" size={16} color={c.muted} />
              </Pressable>
              <TextInput value={v.phoneNumber} onChangeText={set('phoneNumber')} onBlur={() => blur('phoneNumber')} placeholder={country.example} placeholderTextColor={c.subtle}
                keyboardType="number-pad" autoComplete="tel" textContentType="telephoneNumber" maxLength={country.max + country.groups.length} accessibilityLabel={`Phone number without ${country.code}`}
                style={[st.input, { flex: 1, letterSpacing: 0.5 }, errors.phoneNumber && st.inputError]} />
            </View>
            {errors.phoneNumber && !isMissing(errors.phoneNumber) ? <Text style={st.error}>{errors.phoneNumber}</Text> : <Text style={st.hint}>{country.name}: {country.min === country.max ? country.min : `${country.min}–${country.max}`} digits{country.code === '+91' ? ', starting with 6–9' : ''}.</Text>}
          </View>
          {input('newPassword', 'Password', 'At least 10 characters', { secure: true, hint: 'Uppercase, lowercase, a number and a symbol. No spaces.', auto: 'new-password' })}
          {input('confirmPassword', 'Confirm password', 'Re-enter your password', { secure: true, auto: 'new-password' })}
        </>}
        <Button label={busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} icon={mode === 'login' ? 'log-in' : 'user-plus'} onPress={busy ? undefined : submit} style={{ marginTop: 4, opacity: busy ? 0.7 : 1 }} />
        {busy ? <Text style={[st.hint, { textAlign: 'center', marginTop: 10 }]}>The server may take up to a minute to wake up.</Text> : null}
        <Pressable onPress={() => switchMode(mode === 'login' ? 'register' : 'login')} style={{ marginTop: 16, alignItems: 'center' }}>
          <Text style={t.small}>{mode === 'login' ? 'New to Foliocraft? ' : 'Already have an account? '}<Text style={{ color: c.accent, fontWeight: '700' }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</Text></Text>
        </Pressable>
      </View>
    </Screen>
    <Modal visible={picker} transparent animationType="fade" onRequestClose={() => setPicker(false)}>
      <Pressable style={st.scrim} onPress={() => setPicker(false)}>
        <Pressable style={[ui.card, st.sheet]} onPress={() => {}}>
          <Text style={[t.h3, { marginBottom: 8 }]}>Country code</Text>
          <ScrollView style={{ maxHeight: 360 }}>
            {COUNTRIES.map(k => <Pressable key={k.code} onPress={() => { setCountryCode(k.code); setV(o => ({ ...o, phoneNumber: formatLocal(o.phoneNumber, k) })); setErrors(e => ({ ...e, phoneNumber: undefined })); setPicker(false) }}
              style={[st.option, k.code === countryCode && { backgroundColor: c.accentSoft }]} accessibilityRole="button" accessibilityState={{ selected: k.code === countryCode }}>
              <Text style={st.optCode}>{k.code}</Text><Text style={[t.body, { flex: 1, color: c.text, fontSize: 16 }]}>{k.name}</Text>
              {k.code === countryCode ? <Feather name="check" size={18} color={c.accent} /> : null}
            </Pressable>)}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  </KeyboardAvoidingView>
}

const useSt = () => useStyles(c => StyleSheet.create({
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: c.green },
  tabs: { flexDirection: 'row', gap: 6, padding: 4, marginTop: 14, marginBottom: 16, borderRadius: 10, borderWidth: 1, borderColor: c.border },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 7, alignItems: 'center' },
  tabActive: { backgroundColor: c.accentSoft },
  tabText: { fontSize: 16, fontWeight: '600', color: c.muted },
  label: { fontSize: 15, fontWeight: '600', color: c.text, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: c.border, backgroundColor: c.card2, borderRadius: 8, color: c.text, fontSize: 17, paddingHorizontal: 14, paddingVertical: 13 },
  inputError: { borderColor: '#d93025', borderWidth: 1.5 },
  eye: { position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' },
  error: { color: '#e0565b', fontSize: 14, fontWeight: '600', marginTop: 5 },
  hint: { color: c.muted, fontSize: 13, marginTop: 5 },
  banner: { borderRadius: 8, padding: 12, marginBottom: 14 },
  phoneRow: { flexDirection: 'row', gap: 8 },
  codeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 50, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: c.border, backgroundColor: c.card2 },
  codeText: { fontSize: 17, fontWeight: '700', color: c.text },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  sheet: { width: '100%', maxWidth: 420, alignSelf: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 50, paddingHorizontal: 12, borderRadius: 8 },
  optCode: { width: 52, fontSize: 16, fontWeight: '700', color: c.accent },
  bannerOk: { backgroundColor: '#e6f4ea' },
  bannerErr: { backgroundColor: '#fdecea' },
  bannerText: { fontSize: 15, fontWeight: '600' },
}))
