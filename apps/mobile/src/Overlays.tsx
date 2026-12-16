import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useAuth } from './auth'
import { useStyles, useTheme } from './theme'
import { useState } from 'react'

/** Bottom message shown after sign-in, sign-out and session problems. */
export function ToastHost() {
  const { toast, clearToast } = useAuth()
  const st = useSt()
  if (!toast) return null
  const icon = toast.kind === 'error' ? 'alert-circle' : 'check-circle'
  const color = toast.kind === 'error' ? '#ff8a80' : toast.kind === 'ok' ? '#44c18b' : '#71b7fb'
  return <View pointerEvents="box-none" style={st.toastWrap}>
    <View style={st.toast} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Feather name={icon} size={19} color={color} />
      <Text style={st.toastText}>{toast.text}</Text>
      <Pressable onPress={clearToast} accessibilityLabel="Dismiss" hitSlop={10}><Feather name="x" size={17} color="#ffffffb3" /></Pressable>
    </View>
  </View>
}

/** "Sign out?" confirmation. */
export function ConfirmSignOut({ visible, onCancel }: { visible: boolean; onCancel: () => void }) {
  const { session, signOut } = useAuth()
  const { c, t } = useTheme()
  const st = useSt()
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <Pressable style={st.scrim} onPress={onCancel}>
      <Pressable style={st.card} onPress={() => {}} accessibilityRole="alert">
        <View style={st.icon}><Feather name="log-out" size={22} color={c.accent} /></View>
        <Text style={[t.h3, { fontSize: 22, textAlign: 'center' }]}>Sign out?</Text>
        <Text style={[t.body, { textAlign: 'center', marginTop: 8 }]}>You’re signed in as <Text style={{ fontWeight: '700', color: c.text }}>{session?.username}</Text>. You’ll need to sign in again to use the app.</Text>
        <View style={st.actions}>
          <Pressable accessibilityRole="button" onPress={onCancel} style={[st.btn, st.btnGhost]}><Text style={[st.btnText, { color: c.accent }]}>Cancel</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={() => { onCancel(); signOut() }} style={[st.btn, { backgroundColor: c.accent }]}><Feather name="log-out" size={17} color={c.onAccent} /><Text style={[st.btnText, { color: c.onAccent }]}>Sign out</Text></Pressable>
        </View>
      </Pressable>
    </Pressable>
  </Modal>
}

const useSt = () => useStyles(c => StyleSheet.create({
  toastWrap: { position: 'absolute', left: 0, right: 0, bottom: 86, alignItems: 'center', paddingHorizontal: 16 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: 480, paddingVertical: 13, paddingHorizontal: 16, borderRadius: 10, backgroundColor: '#1d2226', shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 14, elevation: 6 },
  toastText: { color: '#fff', fontSize: 16, fontWeight: '500', flexShrink: 1 },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 420, backgroundColor: c.card, borderRadius: 12, padding: 24, alignItems: 'stretch' },
  icon: { alignSelf: 'center', width: 52, height: 52, borderRadius: 26, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 22 },
  btn: { flex: 1, flexDirection: 'row', gap: 8, minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { borderWidth: 1.5, borderColor: c.accent },
  btnText: { fontSize: 17, fontWeight: '600' },
  account: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' },
}))

/** Account button for the top bar: opens the sign-out confirmation. */
export function AccountButton() {
  const { session } = useAuth()
  const { c } = useTheme()
  const st = useSt()
  const [open, setOpen] = useState(false)
  if (!session) return null
  return <>
    <Pressable onPress={() => setOpen(true)} style={st.account} accessibilityRole="button" accessibilityLabel={`Signed in as ${session.username}. Sign out`}>
      <Feather name="log-out" size={18} color={c.muted} />
    </Pressable>
    <ConfirmSignOut visible={open} onCancel={() => setOpen(false)} />
  </>
}
