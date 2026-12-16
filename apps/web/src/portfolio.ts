// Single source of truth for the public portfolio content.
// The API (when deployed) can override `projects`; everything else is static.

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

export const projects: Project[] = [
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
