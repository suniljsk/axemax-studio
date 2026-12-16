export type Project = {
  id?: number
  title: string
  slug: string
  summary: string
  description?: string
  technologies: string
  githubUrl?: string
  demoUrl?: string
  featured?: boolean
}

export const sampleProjects: Project[] = [
  {
    title: 'AxeMax API Monitor', slug: 'axemax-api-monitor', featured: true,
    summary: 'A real-time view into API health, latency, and service reliability.',
    description: 'Tracks uptime, p95 latency and error rates for REST services, with alert thresholds and a history view for spotting regressions after a deploy.',
    technologies: 'Java, Spring Boot, React, PostgreSQL', githubUrl: 'https://github.com/suniljsk',
  },
  {
    title: 'Personal Finance Hub', slug: 'personal-finance-hub',
    summary: 'A calm, data-first dashboard for spending, savings, and investment goals.',
    description: 'Categorises spending, tracks savings goals and summarises monthly trends in a single, uncluttered dashboard.',
    technologies: 'TypeScript, React, Spring Boot', githubUrl: 'https://github.com/suniljsk',
  },
  {
    title: 'Commerce Engine', slug: 'commerce-engine',
    summary: 'A modular commerce foundation for catalog, cart, orders, and inventory.',
    description: 'Separate modules for catalog, cart, orders and inventory behind a versioned REST API, packaged with Docker for local development.',
    technologies: 'Java, REST API, PostgreSQL, Docker', githubUrl: 'https://github.com/suniljsk',
  },
]

export const services = [
  { n: '01', icon: 'file-text', title: 'Backend engineering', copy: 'Design maintainable Java services, REST APIs, authentication flows, and data access with Spring Boot and PostgreSQL.', tags: 'JAVA · SPRING BOOT' },
  { n: '02', icon: 'layers', title: 'Full-stack interfaces', copy: 'Build responsive, accessible interfaces with React and TypeScript, connected to reliable backend APIs.', tags: 'REACT · TYPESCRIPT' },
  { n: '03', icon: 'download', title: 'Quality that ships', copy: 'Use automated tests, version control, CI/CD, and practical observability to keep delivery predictable.', tags: 'TEST · SHIP · IMPROVE' },
] as const

export const skills = [
  { n: '01', icon: 'code', title: 'Backend engineering', items: 'Java · Spring Boot · REST APIs · JUnit' },
  { n: '02', icon: 'layers', title: 'Frontend development', items: 'React · TypeScript · Responsive UI' },
  { n: '03', icon: 'smartphone', title: 'Mobile experiences', items: 'React Native · Expo · API integration' },
  { n: '04', icon: 'terminal', title: 'Engineering workflow', items: 'Git · Docker · CI/CD · Playwright' },
] as const

export const techs = ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'Docker', 'Playwright', 'GitHub Actions']

export const CONTACT_EMAIL = 'axemax.hq@gmail.com'
export const GITHUB_URL = 'https://github.com/suniljsk'
