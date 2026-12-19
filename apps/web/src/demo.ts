// Example portfolio used for the landing-page previews and the public "View Demo" page.
// Built from Sunil's real portfolio content; dates are left out where they haven't been provided.
import type { Portfolio } from './model'
import { experience, links, projects } from './portfolio'

export const demoPortfolio: Portfolio = {
  name: 'Sunil Kumar', role: 'Senior Software Engineer', email: links.email, phone: '', location: 'Chennai, India',
  website: links.site, linkedin: links.linkedin, github: links.github, photo: `${import.meta.env.BASE_URL}profile.jpg`,
  summary: 'Full-stack engineer with 5+ years shipping Spring Boot services and React front ends for banking, insurance and airline teams. I care about clean APIs, reliable workflows and interfaces that are easy to use.',
  skills: ['Java', 'Spring Boot', 'React', 'TypeScript', 'PostgreSQL', 'Kafka', 'Camunda', 'AWS', 'Docker'],
  experience: experience.map((e, i) => ({
    company: e.company, role: e.role, type: 'Full Time', location: '', start: '', end: '', current: i === 0,
    details: e.focus, tech: '',
  })),
  projects: projects.map(p => ({
    name: p.title, description: p.description ?? p.summary, technologies: p.technologies, link: p.demoUrl ?? '', github: p.githubUrl ?? '', image: '',
  })),
  education: [],
  certifications: '',
  template: 'modern',
}
