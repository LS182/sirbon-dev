export interface SkillGroup {
  id: 'languages' | 'frontend' | 'mobile' | 'backend' | 'databases' | 'platforms'
  title: string
  summary: string
  items: string[]
}

export const skillGroups: SkillGroup[] = [
  {
    id: 'languages',
    title: 'Programming languages',
    summary:
      'Languages used across Android apps, backend services, web interfaces, scripting, and university systems work.',
    items: ['Java', 'TypeScript', 'JavaScript', 'Python', 'C++', 'PHP', 'SQL', 'Dart'],
  },
  {
    id: 'frontend',
    title: 'Frontend development',
    summary:
      'Typed browser interfaces built with reusable components, accessible forms, and responsive CSS layouts.',
    items: ['React', 'Next.js', 'TypeScript', 'Vite', 'Tailwind CSS', 'HTML5 & Modern CSS'],
  },
  {
    id: 'mobile',
    title: 'Mobile development',
    summary:
      'Native Android applications using Java, MVVM ViewModels, Retrofit, and XML Views, alongside Flutter and Dart.',
    items: ['Android SDK (Java)', 'XML Views', 'MVVM & Retrofit', 'Flutter', 'Dart'],
  },
  {
    id: 'backend',
    title: 'Backend development',
    summary:
      'REST services, OAuth 2.0 / OIDC flows, session security, and serverless API endpoints.',
    items: [
      'Spring Boot',
      'Cloudflare Workers',
      'PHP REST APIs',
      'Hibernate / JPA',
      'OAuth 2.0 & OIDC',
      'Zod Validation',
    ],
  },
  {
    id: 'databases',
    title: 'Databases',
    summary:
      'Relational schema modelling, migrations, normalized SQL queries, and cloud SQLite / PostgreSQL storage.',
    items: ['MySQL', 'Cloudflare D1', 'PostgreSQL', 'Flyway Migrations', '3NF Schema Design'],
  },
  {
    id: 'platforms',
    title: 'Platforms and tools',
    summary:
      'Containerization, version control, Linux development environments, and deployment infrastructure.',
    items: ['Cloudflare', 'Docker', 'Linux', 'Git & GitHub', 'Supabase', 'Gradle & Maven'],
  },
]
