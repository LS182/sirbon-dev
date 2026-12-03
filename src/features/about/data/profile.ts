export const profile = {
  name: 'Liam Victor Sirbon',
  location: 'Cape Town, Western Cape, South Africa',
  portraitUrl: '/images/liam-sirbon.jpg',
  identity: 'Software developer and IT Applications Development student',
  introduction:
    'I build practical web, Android, and backend software using TypeScript, React, Java, Spring Boot, PHP, and relational databases. I am completing my Diploma in IT Applications Development at CPUT in Cape Town.',
  direction:
    'I am focused on full-stack and backend software engineering, building applications with clear data models, reliable APIs, and straightforward deployment.',
} as const

export const engineeringPrinciples = [
  {
    number: '01',
    title: 'Start with the data model',
    description:
      'Clarify entities, constraints, and permissions first so both the API and user interface stay predictable.',
  },
  {
    number: '02',
    title: 'Own the full request path',
    description:
      'Treat client state, HTTP validation, authentication, database queries, and hosting configuration as one connected system.',
  },
  {
    number: '03',
    title: 'Ship clear, maintainable code',
    description:
      'Prefer explicit types, small modules, and real error handling over clever shortcuts that are hard to debug later.',
  },
] as const
