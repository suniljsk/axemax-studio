import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck, X } from 'lucide-react'
import './AccountAccess.css'
import { apiUrl } from './api'
import { COUNTRIES, DEFAULT_COUNTRY, isMissing, summaryMessage, confirmPassword as confirmRule, countryFor, formatLocal, localPhoneRule, rules, toE164 } from './validation'

type Props = {
  onClose: () => void
  onAuthenticated: (token: string, username: string, remember: boolean) => void
  /** Render inline on the sign-in screen instead of as a pop-up. */
  embedded?: boolean
  initialMode?: 'login' | 'register'
  onModeChange?: (mode: 'login' | 'register' | 'verify') => void
}

type ApiMessage = { emailVerificationSent?: boolean; message?: string; detail?: string; title?: string; username?: string; accountVerified?: boolean; emailVerified?: boolean; phoneVerified?: boolean; accessToken?: string }

export default function AccountAccess({ onClose, onAuthenticated, embedded = false, initialMode = 'login', onModeChange }: Props) {
  const [mode, setMode] = useState<'login' | 'register' | 'verify'>(initialMode)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY.code)
  const country = countryFor(countryCode)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [legalPage, setLegalPage] = useState<'terms' | 'privacy' | null>(null)
  const [code, setCode] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [remember, setRemember] = useState(true)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  useEffect(() => { onModeChange?.(mode) }, [mode])
  useEffect(() => { setMode(initialMode); setFieldErrors({}); setError(''); setNotice('') }, [initialMode])

  // Rules per mode; keys match the API's field names.
  const ruleSet = (): Record<string, () => string> => mode === 'register' ? {
    username: () => rules.username(username),
    email: () => rules.email(email),
    phoneNumber: () => localPhoneRule(country)(phoneNumber),
    password: () => rules.newPassword(password),
    confirmPassword: () => confirmRule(password)(confirmPassword),
    terms: () => acceptedTerms ? '' : 'Please accept the Terms of Service and Privacy Policy',
  } : mode === 'verify' ? {
    identifier: () => rules.identifier(username),
    code: () => rules.otp(code),
  } : {
    identifier: () => rules.identifier(username),
    password: () => rules.loginPassword(password),
  }
  const checkField = (key: string) => setFieldErrors(e => { const m = ruleSet()[key]?.() ?? ''; const n = { ...e }; if (m) n[key] = m; else delete n[key]; return n })
  const bind = (key: string) => ({ 'aria-invalid': !!fieldErrors[key] || undefined, onBlur: () => checkField(key) })
  // Missing fields are only highlighted; format problems get one short line under the field.
  const fe = (key: string) => fieldErrors[key] && !isMissing(fieldErrors[key]) ? <small className="field-error" role="alert">{fieldErrors[key]}</small> : null
  const switchMode = (m: 'login' | 'register') => { setMode(m); setError(''); setNotice(''); setFieldErrors({}) }

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token')
    if (!token || window.location.pathname !== '/verify-email') return
    setMode('verify')
    setBusy(true)
    fetch(apiUrl('/api/v1/auth/user/verify-email?token=' + encodeURIComponent(token)))
      .then(async response => {
        const data = await response.json().catch(() => ({})) as ApiMessage
        if (!response.ok) throw new Error(data.message ?? data.detail ?? 'This verification link is invalid or expired.')
        setNotice(data.message ?? 'Email confirmed. Continue with phone verification.')
        setMode(data.accountVerified ? 'login' : 'verify')
        window.history.replaceState({}, '', '/')
      })
      .catch(err => setError(err instanceof Error ? err.message : 'Could not verify email.'))
      .finally(() => setBusy(false))
  }, [])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    setNotice('')
    const found: Record<string, string> = {}
    for (const [k, rule] of Object.entries(ruleSet())) { const m = rule(); if (m) found[k] = m }
    setFieldErrors(found)
    if (Object.keys(found).length) {
      setError(summaryMessage(Object.values(found)))
      return
    }
    setBusy(true)
    try {
      let url = ''
      let body: Record<string, string> = {}
      if (mode === 'register') {
        url = '/api/v1/auth/user/register'
        body = { username: username.trim(), email: email.trim().toLowerCase(), phoneNumber: toE164(countryCode, phoneNumber), password, confirmPassword }
      } else if (mode === 'verify') {
        url = '/api/v1/auth/user/verify-phone'
        body = { identifier: username.trim(), code }
      } else {
        url = '/api/v1/auth/user/login'
        body = { identifier: username.trim(), password }
      }
      const response = await fetch(apiUrl(url), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await response.json().catch(() => ({})) as ApiMessage & { fields?: Record<string, string> }
      if (!response.ok && data.fields) setFieldErrors(data.fields)
      if (!response.ok) throw new Error(data.message ?? data.detail ?? 'Request failed. Please try again.')
      if (mode === 'login' && data.accessToken) {
        onAuthenticated(data.accessToken, data.username ?? username, remember)
        onClose()
        return
      }
      if (mode === 'register' && data.emailVerificationSent === false) {
        // Server is running without email/SMS verification: go straight to sign-in.
        setMode('login')
        setUsername(data.username ?? username)
        setPassword('')
        setNotice(data.message ?? 'Account created. You can sign in now.')
      } else if (mode === 'register') {
        setMode('verify')
        setUsername(data.username ?? username)
        setNotice(data.message ?? 'Account created. Confirm your email and phone number before signing in.')
      } else {
        setNotice(data.message ?? 'Verification completed.')
        if (data.accountVerified) setMode('login')
      }
    } catch (err) {
      setError(err instanceof TypeError ? 'The server is not reachable right now. Please try again in a minute.' : err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const card = <section className={embedded ? "auth-card auth-embedded" : "auth-card"} role={embedded ? undefined : "dialog"} aria-modal={embedded ? undefined : true} aria-labelledby="auth-title">
      {!embedded && <button className="auth-close" type="button" aria-label="Close account panel" onClick={onClose}><X size={18}/></button>}
      <div className="auth-eyebrow"><ShieldCheck size={14}/> YOUR ACCOUNT, YOUR WORKSPACE</div>
      <h2 id="auth-title">{mode === 'register' ? 'Create your account' : mode === 'verify' ? 'Verify your account' : 'Welcome back 👋'}</h2>
      <p className="auth-subtitle">{mode === 'register'
        ? 'Join Foliocraft to start building your professional portfolio.'
        : mode === 'verify'
          ? 'Confirm your email from the link we sent, then verify your phone with the SMS code.'
          : 'Sign in to continue to your account.'}</p>

      <div className="auth-tabs">
        <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Sign In</button>
        <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>Sign Up</button>
        {mode === 'verify' && <button type="button" className="active">Verify</button>}
      </div>

      <form className="auth-form" onSubmit={submit} noValidate>
        {mode === 'register' && <>
          <label>Username <span className="auth-required">*</span><input {...bind('username')} value={username} onChange={e => setUsername(e.target.value)} minLength={3} maxLength={40} pattern="[A-Za-z0-9_.-]+" autoComplete="username" required placeholder="e.g. alex_dev"/>{fe('username') ?? <small className="auth-hint">3–30 characters, starting with a letter.</small>}</label>
          <label>Email address <span className="auth-required">*</span><input type="email" {...bind('email')} value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required placeholder="you@example.com"/>{fe('email')}</label>
          <div className="phone-field">
            <span className="phone-label" id="phone-label">Phone number <span className="auth-required">* For SMS verification</span></span>
            <div className="phone-row" role="group" aria-labelledby="phone-label">
              <select aria-label="Country code" value={countryCode} onChange={e => { const c = countryFor(e.target.value); setCountryCode(c.code); setPhoneNumber(n => formatLocal(n, c)); setFieldErrors(f => { const n = { ...f }; delete n.phoneNumber; return n }) }}>
                {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.code} {c.name}</option>)}
              </select>
              <input type="tel" inputMode="numeric" autoComplete="tel-national" aria-label={`Phone number without ${countryCode}`} {...bind('phoneNumber')}
                value={phoneNumber} onChange={e => { const v = formatLocal(e.target.value, country); setPhoneNumber(v); if (fieldErrors.phoneNumber) setFieldErrors(f => { const n = { ...f }; const m = localPhoneRule(country)(v); if (m) n.phoneNumber = m; else delete n.phoneNumber; return n }) }}
                placeholder={country.example} maxLength={country.max + country.groups.length} required/>
            </div>
            {fe('phoneNumber') ?? <small className="auth-hint">{country.name}: {country.min === country.max ? country.min : `${country.min}–${country.max}`} digits{countryCode === '+91' ? ', starting with 6–9' : ''}.</small>}
          </div>
          <label>Password <span className="auth-required">*</span><span className="auth-password-wrap"><input type={showPassword ? 'text' : 'password'} {...bind('password')} value={password} onChange={e => setPassword(e.target.value)} minLength={10} maxLength={72} autoComplete="new-password" required placeholder="At least 10 characters"/><button type="button" className="auth-eye" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span>{fe('password') ?? <small className="auth-hint">10–72 characters with uppercase, lowercase, a number and a symbol. No spaces.</small>}</label>
          <label>Confirm password <span className="auth-required">*</span><span className="auth-password-wrap"><input type={showConfirmPassword ? 'text' : 'password'} {...bind('confirmPassword')} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} minLength={10} maxLength={72} autoComplete="new-password" required placeholder="Re-enter your password"/><button type="button" className="auth-eye" onClick={() => setShowConfirmPassword(v => !v)} aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}>{showConfirmPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span>{fe('confirmPassword')}</label>
          <label className="auth-consent"><input type="checkbox" checked={acceptedTerms} aria-invalid={!!fieldErrors.terms || undefined} onChange={e => { setAcceptedTerms(e.target.checked); if (e.target.checked) setFieldErrors(f => { const n = { ...f }; delete n.terms; return n }) }} required/><span>I agree to the <button type="button" onClick={() => setLegalPage('terms')}>Terms of Service</button> and <button type="button" onClick={() => setLegalPage('privacy')}>Privacy Policy</button>. <span className="auth-required">*</span></span></label>{fe('terms')}
        </>}
        {mode === 'login' && <>
          <label>Username or email<input {...bind('identifier')} value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required placeholder="Your username or email"/>{fe('identifier')}</label>
          <label>Password <span className="auth-required">*</span><span className="auth-password-wrap"><input type={showPassword ? 'text' : 'password'} {...bind('password')} value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required placeholder="Your password"/><button type="button" className="auth-eye" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span>{fe('password')}</label>
          <div className="auth-remember"><label className="check"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}/> Remember me</label><small>{remember ? 'Stay signed in on this device' : 'Sign out when the browser closes'}</small></div>
        </>}
        {mode === 'verify' && <>
          <label>Username or email<input {...bind('identifier')} value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required placeholder="Your registered username"/>{fe('identifier')}</label>
          <label>SMS verification code<input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} {...bind('code')} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} required placeholder="6-digit code"/>{fe('code')}</label>
          <p className="auth-help"><CheckCircle2 size={14}/> Open the confirmation link sent to your email. SMS codes expire after 10 minutes.</p>
        </>}
        {error && <p className="auth-message error" role="alert">{error}</p>}
        {notice && <p className="auth-message success" role="status">{notice}</p>}
        <button className="auth-submit" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'register' ? 'Create account' : mode === 'verify' ? 'Verify phone' : 'Sign in'}
          {!busy && <ArrowRight size={16}/>}
        </button>
      </form>
      {mode === 'login' && <p className="auth-footnote">Don't have an account? <button type="button" onClick={() => { setMode('register'); setError(''); setNotice('') }}>Sign up</button></p>}
      {mode === 'register' && <p className="auth-footnote">Already registered? <button type="button" onClick={() => { setMode('login'); setError(''); setNotice('') }}>Sign in</button></p>}
      <p className="auth-privacy">Fields marked * are required. We use your email and phone for account verification and essential account messages.</p>
      {legalPage && <div className="auth-legal-overlay" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setLegalPage(null) }}><section className="auth-legal" role="dialog" aria-modal="true" aria-labelledby="auth-legal-title"><button type="button" className="auth-close" onClick={() => setLegalPage(null)} aria-label="Close"><X size={18}/></button><h3 id="auth-legal-title">{legalPage === 'terms' ? 'Terms of Service' : 'Privacy Policy'}</h3>{legalPage === 'terms' ? <><p>Use Foliocraft lawfully and provide accurate registration information. Keep your password confidential and do not attempt to access another person's account or disrupt the service.</p><p>Portfolio drafts are currently stored in your browser. Creating an account does not yet sync drafts across devices. The service is provided as available and may change while in development.</p><p>Contact the Foliocraft team for questions about these terms.</p></> : <><p>Foliocraft collects your username, email address and phone number to create and verify your account and send essential account messages, including the verification and welcome emails.</p><p>Passwords are stored as secure password hashes. Verification tokens and phone codes are stored as hashes. Do not enter information you do not have permission to share.</p><p>Account data is stored in the application's database. Contact the Foliocraft team to request help with your account or personal data.</p></>}<button className="auth-submit" type="button" onClick={() => setLegalPage(null)}>Close</button></section></div>}
    </section>
  if (embedded) return card
  return <div className="auth-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>{card}</div>
}
