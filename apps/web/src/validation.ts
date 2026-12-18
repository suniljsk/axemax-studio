// Field rules shared by every form. The Spring Boot API enforces the same rules,
// so data that skips the browser checks is still rejected.
// Each rule returns '' when the value is valid, otherwise the message to show.

export type Rule = (value: string) => string

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

export const RE = {
  personName: /^\p{L}[\p{L} .'-]{1,79}$/u,
  location: /^\p{L}[\p{L} .,'-]{1,99}$/u,
  email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
  phone: /^(?:\+91[6-9]\d{9}|\+(?!91)[1-9]\d{7,14})$/,
  url: /^https?:\/\/([A-Za-z0-9-]+\.)+[A-Za-z]{2,}(:\d{1,5})?(\/\S*)?$/,
  linkedin: /^https:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]{3,100}\/?$/,
  github: /^https:\/\/(www\.)?github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/?$/,
  username: /^[A-Za-z][A-Za-z0-9_.-]{2,29}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{10,72}$/,
  otp: /^\d{6}$/,
  slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  dates: /^([A-Za-z]{3}) (\d{4}) [–-] (?:([A-Za-z]{3}) (\d{4})|Present)$/,
}

/** Remove spaces, dashes and brackets so "+91 98765-43210" is checked as "+919876543210". */
export const normalizePhone = (v: string) => v.replace(/[\s()-]/g, '')

const t = (v: string) => v.trim()

export const required = (label: string): Rule => v => (t(v) ? '' : `${label} is required`)

export const length = (label: string, min: number, max: number): Rule => v => {
  const n = t(v).length
  if (!n) return `${label} is required`
  if (n < min) return `${label} must be at least ${min} characters (${n} now)`
  if (n > max) return `${label} must be at most ${max} characters (${n} now)`
  return ''
}

export const all = (...rules: Rule[]): Rule => v => { for (const r of rules) { const e = r(v); if (e) return e } return '' }
const match = (re: RegExp, msg: string): Rule => v => (re.test(t(v)) ? '' : msg)

export const rules = {
  fullName: all(length('Full name', 2, 80), match(RE.personName, 'Use letters, spaces, dots, apostrophes or hyphens only')),
  title: all(length('Professional title', 2, 100), match(/\p{L}/u, 'Professional title must contain letters')),
  email: all(required('Email'), v => (t(v).length > 254 ? 'Email is too long' : ''), match(RE.email, 'Enter a valid email, e.g. name@example.com')),
  phone: (v: string) => (!t(v) ? 'Phone number is required' : RE.phone.test(normalizePhone(v)) ? '' : 'Use international format with country code, e.g. +91 98765 43210'),
  location: all(length('Location', 2, 100), match(RE.location, 'Use letters, spaces and commas, e.g. Chennai, India')),
  website: all(required('Website URL'), v => (t(v).length > 500 ? 'URL is too long' : ''), match(RE.url, 'Enter a full URL starting with https://, e.g. https://yourname.dev')),
  linkedin: all(required('LinkedIn URL'), match(RE.linkedin, 'Use your profile link, e.g. https://www.linkedin.com/in/your-name')),
  github: all(required('GitHub URL'), match(RE.github, 'Use your profile link, e.g. https://github.com/your-username')),
  summary: length('Professional summary', 50, 1000),
  skills: (v: string) => {
    if (!t(v)) return 'Skills are required'
    const items = v.split(',').map(s => s.trim()).filter(Boolean)
    if (items.length < 3) return 'Add at least 3 skills, separated by commas'
    if (items.length > 30) return 'Add at most 30 skills'
    if (items.some(s => s.length > 40)) return 'Each skill must be 40 characters or fewer'
    if (new Set(items.map(s => s.toLowerCase())).size !== items.length) return 'Remove duplicate skills'
    return ''
  },
  education: length('Education', 10, 1000),
  certifications: length('Certifications', 5, 1000),
  projectName: length('Project name', 2, 100),
  projectDescription: length('Project description', 30, 1000),
  technologies: (v: string) => {
    if (!t(v)) return 'Technologies are required'
    const items = v.split(',').map(s => s.trim()).filter(Boolean)
    if (items.length > 15) return 'List at most 15 technologies'
    if (items.some(s => s.length > 40)) return 'Each technology must be 40 characters or fewer'
    return ''
  },
  projectLink: all(required('Project link'), match(RE.url, 'Enter a full URL starting with https://')),
  jobTitle: all(length('Job title', 2, 100), match(/\p{L}/u, 'Job title must contain letters')),
  company: length('Company', 2, 100),
  dates: (v: string) => {
    const m = RE.dates.exec(t(v))
    if (!t(v)) return 'Dates are required'
    if (!m) return 'Use the format Jan 2022 – Present or Jan 2020 – Mar 2022'
    const start = MONTHS.indexOf(m[1].toLowerCase()), sy = +m[2]
    if (start < 0) return `Unknown month “${m[1]}”. Use Jan, Feb, Mar …`
    const now = new Date(), cur = now.getFullYear() * 12 + now.getMonth()
    const s = sy * 12 + start
    if (sy < 1960) return 'Start year looks too early'
    if (s > cur) return 'Start date cannot be in the future'
    if (m[3]) {
      const end = MONTHS.indexOf(m[3].toLowerCase())
      if (end < 0) return `Unknown month “${m[3]}”. Use Jan, Feb, Mar …`
      const e = +m[4] * 12 + end
      if (e < s) return 'End date must be after the start date'
      if (e > cur) return 'End date cannot be in the future (use Present)'
    }
    return ''
  },
  experienceDetails: length('Experience details', 30, 2000),
  username: all(required('Username'), match(RE.username, '3–30 characters, start with a letter; letters, numbers, dot, underscore or hyphen')),
  identifier: all(required('Username or email'), v => (t(v).length < 3 ? 'Enter at least 3 characters' : t(v).length > 254 ? 'Too long' : '')),
  newPassword: (v: string) => {
    if (!v) return 'Password is required'
    if (/\s/.test(v)) return 'Password cannot contain spaces'
    if (v.length < 10) return `Password must be at least 10 characters (${v.length} now)`
    if (v.length > 72) return 'Password must be at most 72 characters'
    const missing = [!/[a-z]/.test(v) && 'a lowercase letter', !/[A-Z]/.test(v) && 'an uppercase letter', !/\d/.test(v) && 'a number', !/[^A-Za-z0-9\s]/.test(v) && 'a symbol'].filter(Boolean)
    return missing.length ? `Password needs ${missing.join(', ')}` : ''
  },
  loginPassword: (v: string) => (!v ? 'Password is required' : v.length > 72 ? 'Password is too long' : ''),
  otp: all(required('Verification code'), match(RE.otp, 'Enter the 6-digit code')),
  contactSubject: length('Subject', 3, 150),
  contactMessage: length('Message', 20, 5000),
  projectTitle: length('Title', 3, 160),
  slug: (v: string) => (!t(v) ? '' : RE.slug.test(t(v)) && t(v).length <= 180 ? '' : 'Use lowercase letters, numbers and single hyphens, e.g. my-project'),
  projectSummary: length('Summary', 20, 320),
  longDescription: length('Description', 30, 10000),
  optionalUrl: (v: string) => (!t(v) ? '' : RE.url.test(t(v)) && t(v).length <= 500 ? '' : 'Enter a full URL starting with https://'),
}

export const confirmPassword = (password: string): Rule => v => (!v ? 'Please confirm your password' : v === password ? '' : 'Passwords do not match')

/** Run a rule map against values; returns only the fields that failed. */
export function check<T extends Record<string, string>>(values: T, map: Partial<Record<keyof T, Rule>>): Partial<Record<keyof T, string>> {
  const out: Partial<Record<keyof T, string>> = {}
  for (const k in map) { const e = map[k]!(values[k] ?? ''); if (e) out[k] = e }
  return out
}

// ---------- Phone number with a separate country code ----------
export type Country = { code: string; name: string; flag: string; min: number; max: number; pattern?: RegExp; groups: number[]; example: string }

/** Common country codes. `pattern` adds a country-specific rule on the local number. */
export const COUNTRIES: Country[] = [
  { code: '+91', name: 'India', flag: '🇮🇳', min: 10, max: 10, pattern: /^[6-9]\d{9}$/, groups: [5, 5], example: '98765 43210' },
  { code: '+1', name: 'United States / Canada', flag: '🇺🇸', min: 10, max: 10, pattern: /^[2-9]\d{9}$/, groups: [3, 3, 4], example: '415 555 0132' },
  { code: '+44', name: 'United Kingdom', flag: '🇬🇧', min: 10, max: 10, pattern: /^7\d{9}$/, groups: [4, 6], example: '7400 123456' },
  { code: '+971', name: 'United Arab Emirates', flag: '🇦🇪', min: 9, max: 9, pattern: /^5\d{8}$/, groups: [2, 3, 4], example: '50 123 4567' },
  { code: '+966', name: 'Saudi Arabia', flag: '🇸🇦', min: 9, max: 9, pattern: /^5\d{8}$/, groups: [2, 3, 4], example: '50 123 4567' },
  { code: '+65', name: 'Singapore', flag: '🇸🇬', min: 8, max: 8, pattern: /^[89]\d{7}$/, groups: [4, 4], example: '8123 4567' },
  { code: '+61', name: 'Australia', flag: '🇦🇺', min: 9, max: 9, pattern: /^4\d{8}$/, groups: [3, 3, 3], example: '412 345 678' },
  { code: '+49', name: 'Germany', flag: '🇩🇪', min: 10, max: 11, pattern: /^1\d{9,10}$/, groups: [3, 8], example: '151 23456789' },
]
export const DEFAULT_COUNTRY = COUNTRIES[0]
export const countryFor = (code: string) => COUNTRIES.find(c => c.code === code) ?? DEFAULT_COUNTRY

/** Digits only, with a leading 0 (trunk prefix) dropped and capped at the country's length. */
export const localDigits = (value: string, c: Country) => value.replace(/\D/g, '').replace(/^0+/, '').slice(0, c.max)

/** "9876543210" → "98765 43210" using the country's grouping. */
export function formatLocal(value: string, c: Country) {
  const d = localDigits(value, c), out: string[] = []
  let i = 0
  for (const g of c.groups) { if (i >= d.length) break; out.push(d.slice(i, i + g)); i += g }
  if (i < d.length) out[out.length - 1] += d.slice(i)
  return out.join(' ')
}

/** Validation message for the local part, or '' when valid. */
export function localPhoneRule(c: Country): Rule {
  return v => {
    const d = localDigits(v, c)
    if (!d) return 'Phone number is required'
    if (d.length < c.min) return `Enter ${c.min === c.max ? c.min : `${c.min}–${c.max}`} digits for ${c.name} (${d.length} now)`
    if (c.pattern && !c.pattern.test(d)) return c.code === '+91' ? 'Indian mobile numbers start with 6, 7, 8 or 9' : `Enter a valid ${c.name} mobile number, e.g. ${c.example}`
    return ''
  }
}

/** Country code + local number → E.164, e.g. "+919876543210". */
export const toE164 = (code: string, local: string) => code + localDigits(local, countryFor(code))
