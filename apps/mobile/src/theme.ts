export const colors = {
  bg: '#090b12',
  surface: '#11141f',
  surfaceRaised: '#161a28',
  border: '#ffffff16',
  borderStrong: '#ffffff26',
  text: '#f1f2f7',
  muted: '#a1a7ba',
  subtle: '#687088',
  accent: '#a99aff',
  accentSoft: '#aaa4ff',
  accentBg: '#1d1a3a',
  button: '#eae8ff',
  buttonText: '#10111a',
  live: '#78e1b1',
}

export const mono = { fontFamily: 'monospace' as const }

export const type = {
  kicker: { ...mono, fontSize: 10, color: colors.accentSoft, letterSpacing: 1.6 },
  h1: { fontSize: 44, lineHeight: 48, color: colors.text, fontWeight: '800' as const, letterSpacing: -1.8 },
  h2: { fontSize: 30, lineHeight: 34, color: colors.text, fontWeight: '800' as const, letterSpacing: -1 },
  h3: { fontSize: 17, color: colors.text, fontWeight: '700' as const },
  body: { fontSize: 14, lineHeight: 23, color: colors.muted },
  small: { fontSize: 12, lineHeight: 19, color: colors.muted },
}
