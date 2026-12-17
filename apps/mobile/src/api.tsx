import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react'
import { Project, sampleProjects } from './data'

export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:8080'

type Status = 'loading' | 'live' | 'preview'
type Ctx = { projects: Project[]; status: Status; refresh: () => Promise<void> }

const ProjectsContext = createContext<Ctx>({ projects: sampleProjects, status: 'loading', refresh: async () => {} })

export async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 6000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try { return await fetch(url, { ...init, signal: controller.signal }) } finally { clearTimeout(timer) }
}

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(sampleProjects)
  const [status, setStatus] = useState<Status>('loading')

  const refresh = useCallback(async () => {
    try {
      const r = await fetchWithTimeout(`${API_URL}/api/v1/projects?page=0&size=20`)
      if (!r.ok) throw new Error(String(r.status))
      const data = await r.json()
      const list: Project[] = data.content ?? []
      setProjects(list.length ? list : sampleProjects)
      setStatus(list.length ? 'live' : 'preview')
    } catch {
      setProjects(sampleProjects)
      setStatus('preview')
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])
  return <ProjectsContext.Provider value={{ projects, status, refresh }}>{children}</ProjectsContext.Provider>
}

export const useProjects = () => useContext(ProjectsContext)

export async function sendContactMessage(body: { name: string; email: string; subject: string; message: string }) {
  const r = await fetchWithTimeout(`${API_URL}/api/v1/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!r.ok) throw new Error(r.status === 400 ? 'Please check the fields and try again.' : 'The server could not take your message right now.')
}
