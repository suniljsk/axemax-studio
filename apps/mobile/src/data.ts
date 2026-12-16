export type Project = {
  id?: number; title: string; slug: string; summary: string; description?: string
  technologies: string; githubUrl?: string; demoUrl?: string; imageUrl?: string; featured?: boolean; status?: string
  kind?: 'client' | 'personal'; company?: string
}

export const links = {
  email: 'axemax.hq@gmail.com',
  github: 'https://github.com/suniljsk',
  linkedin: 'https://www.linkedin.com/in/sunil17071998',
  repo: 'https://github.com/suniljsk/axemax-studio',
  site: 'https://suniljsk.github.io/axemax-studio/',
  app: 'https://suniljsk.github.io/axemax-studio/app/',
}

export const sampleProjects: Project[] = [
  {
    title: 'Steward Connects', slug: 'steward-connects', featured: true, kind: 'client', company: 'Incedo · Steward Partners',
    summary: 'A financial advisory workflow platform that takes account opening and maintenance requests from advisor to home office.',
    description: 'Multi-stage workflow forms with role-based views for advisors, wealth managers and home-office reviewers, custodian-specific rules, validation for nested repeatable sections, audit trails and DocuSign phone authentication.',
    technologies: 'React, Redux Saga, Formik, Spring Boot, PostgreSQL, Kafka, Camunda, AWS',
  },
  {
    title: 'Ford Pro Insurance', slug: 'ford-pro-insurance', kind: 'client', company: 'Cloud Halo · Ford Pro',
    summary: 'Full-stack development on the Ford Pro Insurance platform — Spring Boot services behind React interfaces.',
    technologies: 'Spring Boot, React, REST API',
  },
  {
    title: 'British Airways / IAG', slug: 'british-airways-iag', kind: 'client', company: 'TCS · IAG',
    summary: 'Full-stack development on airline systems for British Airways and the IAG group, using Spring Boot and React.',
    technologies: 'Spring Boot, React, REST API',
  },
  {
    title: 'AxeMax Studio', slug: 'axemax-studio', kind: 'personal', company: 'Personal project',
    summary: 'This portfolio: a React website, Expo mobile app and Spring Boot API with JWT auth, Flyway migrations and CI/CD to GitHub Pages.',
    technologies: 'React, TypeScript, React Native, Spring Boot, PostgreSQL, Docker, GitHub Actions',
    githubUrl: 'https://github.com/suniljsk/axemax-studio', demoUrl: 'https://suniljsk.github.io/axemax-studio/app/',
  },
]

// Most recent first. Dates/titles are left out where not yet provided.
export const experience = [
  { company: 'NTT DATA', role: 'Full-stack developer', focus: 'Spring Boot · React' },
  { company: 'Incedo Technology Services', role: 'Senior Software Engineer', focus: 'Steward Connects — financial advisory workflows (BFSI)' },
  { company: 'Cloud Halo Technology Services', role: 'Full-stack developer', focus: 'Ford Pro Insurance (insurance)' },
  { company: 'Tata Consultancy Services', role: 'Full-stack developer', focus: 'British Airways / IAG (airline)' },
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

export const CONTACT_EMAIL = links.email
export const GITHUB_URL = links.github
export const LINKEDIN_URL = links.linkedin
