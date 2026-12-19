// Sign-in session. "Remember me" keeps it in localStorage (survives closing the browser);
// otherwise it lives in sessionStorage and ends with the tab.
import { apiUrl, offlineMessage, readError } from './api'

const TOKEN = 'axemax-user-token', NAME = 'axemax-user-name'
const read = (k: string) => { try { return localStorage.getItem(k) ?? sessionStorage.getItem(k) ?? '' } catch { return '' } }

export const getSession = () => ({ token: read(TOKEN), name: read(NAME) })
export function saveSession(token: string, name: string, remember: boolean) {
  clearSession()
  const store = remember ? localStorage : sessionStorage
  try { store.setItem(TOKEN, token); store.setItem(NAME, name) } catch { /* private mode */ }
}
export function clearSession() {
  for (const st of [localStorage, sessionStorage]) { try { st.removeItem(TOKEN); st.removeItem(NAME) } catch { /* ignore */ } }
}

export class ApiFailure extends Error {
  constructor(message: string, public status: number, public fields?: Record<string, string>) { super(message) }
}

/** Fetch JSON from the API with the session token. Throws ApiFailure with a readable message. */
export async function api<T>(path: string, opts: { method?: string; body?: unknown; token?: string } = {}): Promise<T> {
  let r: Response
  try {
    r = await fetch(apiUrl(path), {
      method: opts.method ?? 'GET',
      headers: { ...(opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}) },
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    })
  } catch { throw new ApiFailure(offlineMessage, 0) }
  if (r.status === 401) throw new ApiFailure('Your session expired. Please sign in again.', 401)
  if (!r.ok) { const e = await readError(r, 'Something went wrong. Please try again.'); throw new ApiFailure(e.message, r.status, e.fields) }
  return (r.status === 204 ? undefined : await r.json()) as T
}

export type PortfolioRecord = { id: number; title: string; slug: string | null; published: boolean; downloads: number; createdAt: string; updatedAt: string; data: unknown }
