// Base URL of the Spring Boot API. Empty in local dev (Vite proxies /api);
// set VITE_API_URL at build time for the hosted site, e.g. https://axemax-api.onrender.com
export const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
export const apiUrl = (path: string) => API_BASE + path
export const apiConfigured = API_BASE !== '' || import.meta.env.DEV

export type ApiError = { message?: string; detail?: string; fields?: Record<string, string> }

export async function readError(r: Response, fallback: string): Promise<ApiError & { message: string }> {
  const data = (await r.json().catch(() => ({}))) as ApiError
  return { ...data, message: data.message ?? data.detail ?? fallback }
}

export const offlineMessage = 'The server is not reachable right now. Please try again in a minute.'
