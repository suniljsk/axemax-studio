// Sunil's portfolio, used for the landing-page previews and the public "View Demo" page.
import type { Portfolio } from './model'
import { links } from './portfolio'

export const demoPortfolio: Portfolio = {
  name: 'Sunil Kumar', role: 'Full-Stack Software Engineer', email: links.email, phone: '', location: 'Chennai, India',
  website: links.site, linkedin: links.linkedin, github: links.github, photo: `${import.meta.env.BASE_URL}profile.jpg`,
  summary: [
    "I'm a Full-Stack Software Engineer with 5+ years of experience designing, developing and supporting enterprise-grade applications using Java, Spring Boot and React.js.",
    'I have worked across banking, financial services, insurance and airline domains, contributing to scalable backend services, responsive frontend applications, REST API integrations and enterprise application modernization.',
    'Throughout my career, I have worked with cross-functional teams in Agile environments, delivering reliable software with a strong focus on code quality, performance, security and maintainability. I enjoy solving complex technical challenges, learning emerging technologies and building software that delivers meaningful business value.',
  ].join(' '),
  skills: [
    'Java 8', 'Java 17', 'Spring Boot', 'REST APIs',
    'React.js', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3',
    'Oracle', 'PostgreSQL', 'SQL', 'AWS',
    'Git', 'GitHub', 'GitHub Copilot', 'Toad Data Modeler',
    'Redux', 'Redux Saga', 'Context API',
    'Agile', 'Scrum', 'SDLC',
    'Application Security', 'Vulnerability Remediation', 'API Integration',
  ],
  highlights: [
    '5+ years of professional software development experience',
    'Experience across banking, financial services, insurance and airline domains',
    'Strong full-stack development experience with Java, Spring Boot and React.js',
    'Hands-on experience building enterprise applications and integrating REST APIs',
    'Experience with application security assessments and vulnerability remediation',
    'Experience with enterprise databases, cloud technologies and Agile teams',
    'Passionate about building scalable, maintainable and user-friendly applications',
  ].join('\n'),
  experience: [
    {
      company: 'NTT DATA', role: 'Senior System Integration Specialist', type: 'Full Time', location: 'Project: US Bank',
      start: '2026-05', end: '', current: true,
      details: [
        'Contributing to enterprise banking application development, integration and support.',
        '• Developing and maintaining frontend applications using React.js',
        '• Building and supporting backend components using Java and Spring Boot',
        '• Performing application vulnerability assessments and implementing security remediation',
        '• Integrating REST APIs and supporting enterprise application workflows',
        '• Working on enhancements, defect resolution and production support',
        '• Using GitHub Copilot to improve development productivity and code quality',
        '• Collaborating with cross-functional teams in Agile development',
      ].join('\n'),
      tech: 'React.js, Java, Spring Boot, REST APIs, GitHub Copilot',
    },
    {
      company: 'Incedo Technology Services', role: 'Senior Software Engineer', type: 'Full Time', location: 'Project: Steward Connects (BFSI)',
      start: '2024-09', end: '2026-05', current: false,
      details: [
        'Developed enterprise financial advisory and wealth management applications.',
        '• Built interactive frontend modules and reusable UI components with React.js and JavaScript',
        '• Worked on multi-stage workflow forms with role-based views',
        '• Implemented complex form validations and dynamic form behaviours',
        '• Integrated frontend applications with backend REST APIs',
        '• Managed state and forms with Redux Saga and Formik',
        '• Supported backend integration using Java, Spring Boot and PostgreSQL',
        '• Took part in debugging, enhancements and defect resolution',
      ].join('\n'),
      tech: 'React.js, Redux Saga, Formik, Java, Spring Boot, PostgreSQL, REST APIs',
    },
    {
      company: 'Cloud Halo Technology Services', role: 'Full-Stack Developer', type: 'Full Time', location: 'Project: Ford Pro Insurance',
      start: '2024-02', end: '2024-06', current: false,
      details: [
        'Contributed to full-stack development and maintenance of the Ford Pro Insurance application.',
        '• Developed and maintained responsive frontend interfaces using React.js',
        '• Worked on backend service integration using Java and Spring Boot',
        '• Implemented REST API integrations between frontend and backend',
        '• Developed reusable components and application features',
        '• Took part in debugging, issue resolution and enhancements',
      ].join('\n'),
      tech: 'React.js, Java, Spring Boot, REST APIs',
    },
    {
      company: 'Tata Consultancy Services', role: 'Full-Stack Developer', type: 'Full Time', location: 'Project: British Airways / IAG',
      start: '', end: '', current: false,
      details: [
        'Contributed to enterprise airline application development and support for British Airways and the International Airlines Group (IAG).',
        '• Developed and supported application features using Java and React.js',
        '• Worked on frontend components and backend integrations',
        '• Supported REST API development and integration',
        '• Took part in application maintenance and troubleshooting',
        '• Worked in an enterprise Agile development environment',
      ].join('\n'),
      tech: 'Java, Spring Boot, React.js, REST APIs',
    },
  ],
  projects: [
    {
      name: 'Steward Connects',
      description: 'Banking / Financial Services. An enterprise financial advisory workflow application for wealth managers, financial advisors and home-office reviewers, with multi-stage workflows, role-based views, dynamic repeatable form sections, custodian-specific rules, advanced validation, audit trails and DocuSign phone authentication. I built interactive React.js components, complex form workflows and backend service integrations.',
      technologies: 'React.js, Redux Saga, Formik, Spring Boot, Java, PostgreSQL, Kafka, Camunda, AWS', link: '', github: '', image: `${import.meta.env.BASE_URL}projects/steward-connects.svg`,
    },
    {
      name: 'Ford Pro Insurance',
      description: 'Insurance. An enterprise insurance platform delivering digital insurance capabilities and streamlined user experiences. I developed responsive React.js interfaces and reusable components, integrated backend REST APIs, supported Java and Spring Boot services, and worked on enhancements and defect resolution.',
      technologies: 'React.js, Java, Spring Boot, REST APIs', link: '', github: '', image: `${import.meta.env.BASE_URL}projects/fleet-insurance.svg`,
    },
    {
      name: 'British Airways / IAG',
      description: 'Aviation / Airline. Enterprise software development and support for British Airways and the International Airlines Group. I developed React.js frontend components, worked on Java backend functionality, integrated REST APIs and supported maintenance and troubleshooting.',
      technologies: 'Java, Spring Boot, React.js, REST APIs', link: '', github: '', image: `${import.meta.env.BASE_URL}projects/airline-booking.svg`,
    },
    {
      name: 'FolioCraft',
      description: 'SaaS / Developer Productivity. My own portfolio-building platform that helps developers and professionals create, customise and publish portfolios: sign-up and authentication, a guided editor with live preview, six templates, PDF generation, a dashboard for managing portfolios, and public portfolio sharing.',
      technologies: 'React.js, TypeScript, Java, Spring Boot, PostgreSQL', link: links.site, github: links.repo, image: `${import.meta.env.BASE_URL}projects/foliocraft.jpg`,
    },
  ],
  education: [],
  certifications: '',
  template: 'modern',
}
