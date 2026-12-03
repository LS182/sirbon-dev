import type { CaseStudy } from '../types/project'

export const EXCLUDED_SOFTWARE_SLUGS = new Set([
  'tee2pin-dinner-club',
  'ls182',
  'liam',
])

export const caseStudies: CaseStudy[] = [
  {
    slug: 'studentrent',
    name: 'StudentRent',
    kind: 'Full-stack web application',
    summary:
      'Student accommodation platform for CPUT students with landlord property management and WhatsApp enquiry workflows.',
    purpose:
      'Built to give university students a structured place to browse verified accommodation listings by room type and monthly rent while giving landlords straightforward tools to publish and manage properties.',
    problem:
      'Student accommodation details are often scattered across informal posts without consistent pricing, room categories, or direct landlord contact flows. The platform needed a clear browser interface backed by authenticated REST endpoints and a relational MySQL schema.',
    technologies: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'PHP REST API',
      'MySQL',
      'WhatsApp Integration',
      'InfinityFree',
    ],
    architecture: [
      'React and TypeScript single-page client with dedicated routes for listing search, property details, authentication, and landlord dashboards.',
      'PHP REST API endpoints for user registration, login, token checks, CRUD property operations, and image uploads.',
      'MySQL relational database storing users, property records, monthly pricing, room categories, and uploaded media paths.',
      'Authenticated WhatsApp contact flow generating pre-filled wa.me enquiries tied to the selected listing and location.',
      'Deployed full-stack hosting configuration on InfinityFree with client-side routing redirects.',
    ],
    contribution: [
      'Coordinated the group software project and helped break functional requirements into concrete tasks.',
      'Worked on full-stack integration connecting the React TypeScript client to PHP REST endpoints and MySQL.',
      'Handled database migration work, hosting setup, and practical deployment configuration.',
      'Implemented and refined listing detail flows including gated landlord contact via WhatsApp.',
    ],
    challenges: [
      'Keeping TypeScript frontend models, PHP JSON responses, and MySQL table columns aligned across multiple contributors.',
      'Configuring cross-origin requests, image upload paths, and SPA routing on shared production hosting.',
      'Balancing public listing discovery for students with authenticated guardrails before initiating landlord contact.',
    ],
    featured: true,
    repositoryUrl: 'https://github.com/LS182/studentRent',
  },
  {
    slug: 'jcms',
    name: 'JCMS: Jogging Club Management System',
    kind: 'Mobile & backend application',
    summary:
      'Native Android application in Java and XML Views paired with a Spring Boot REST API and MySQL database for running club operations.',
    purpose:
      'Designed for running club coordinators to manage club members, schedule jogging sessions across skill categories, track session capacity, and record attendance from an Android device.',
    problem:
      'Managing recurring running groups manually makes it difficult to enforce session capacity limits, prevent duplicate bookings, and review member attendance history. JCMS centralizes club state in a Spring Boot API consumed by a structured Android client.',
    technologies: [
      'Java',
      'Android SDK',
      'XML Views',
      'Spring Boot',
      'MySQL',
      'Hibernate / JPA',
      'Retrofit',
      'Docker',
    ],
    architecture: [
      'Android client structured with Java MVVM ViewModels, repositories, RecyclerView adapters, and XML fragment layouts for Dashboard, Sessions, Members, and Attendance.',
      'Typed HTTP communication layer using Retrofit (JcmsApiService) with lifecycle-aware network observation and resource state wrappers.',
      'Spring Boot REST backend exposing dedicated controllers and DTOs for dashboard summaries, members, jogging sessions, registrations, and attendance records.',
      'MySQL persistence validated through Spring Data JPA and Hibernate entities, plus a Dockerfile for containerized backend deployment.',
    ],
    contribution: [
      'Built the Android XML user interfaces, navigation fragments, status badges, and MVVM data-binding workflows in Java.',
      'Implemented the Spring Boot REST controllers, service-layer business rules, and JPA repositories.',
      'Added domain exception handling for session capacity limits, duplicate registrations, and missing resources.',
      'Configured MySQL schema connectivity and Docker packaging for the backend service.',
    ],
    challenges: [
      'Enforcing session capacity constraints server-side so concurrent bookings cannot exceed available spots.',
      'Keeping Android UI state responsive across loading, empty, and network-error conditions using clean repository abstractions.',
      'Modelling the relationships between members, scheduled running sessions, registrations, and attendance records cleanly.',
    ],
    featured: true,
    repositoryUrl: 'https://github.com/LS182/JCMS',
    screenshotUrl: '/images/projects/jcms-dashboard.png',
    screenshotAlt: 'JCMS Android application Club Overview dashboard showing members, upcoming sessions, and bookings',
  },
  {
    slug: 'sirbon-dev',
    name: 'Sirbon.dev',
    kind: 'Full-stack web platform',
    summary:
      'Personal developer portfolio, account platform, and content management system running on Cloudflare Workers and D1.',
    purpose:
      'Provides a self-managed home for software case studies, automated GitHub repository discovery, structured project enquiries, collaborator reviews, and authenticated account management.',
    problem:
      'Static portfolio templates require manual code edits for every repository update and lack server-side security for enquiries, review moderation, and private repository protection.',
    technologies: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Cloudflare Workers',
      'Cloudflare D1',
      'OAuth 2.0 / OIDC',
      'Zod',
    ],
    architecture: [
      'Feature-sliced React 19 and TypeScript frontend served with Cloudflare Workers static assets and SPA routing.',
      'Serverless API handlers under Cloudflare Pages Functions / Workers with Fetch Metadata isolation, Origin checks, and double-submit CSRF tokens.',
      'Cloudflare D1 relational SQLite database storing projects, sync history, user accounts, sessions, consent logs, enquiries, and moderated reviews.',
      'Automated GitHub synchronization pipeline supporting both public discovery and RS256-signed GitHub App tokens with fail-closed private repo redaction.',
    ],
    contribution: [
      'Designed and implemented the frontend architecture, design token system, interactive diagrams, and responsive layouts.',
      'Built the Cloudflare Workers API router, D1 database query modules, Zod validation contracts, and rate limiting.',
      'Implemented Google OIDC, email authentication, session management, and single-administrator server-side authorization.',
      'Added structured project brief submissions with transactional email delivery and downloadable PDF brief generation.',
    ],
    challenges: [
      'Guaranteeing private GitHub repository metadata is never exposed publicly unless explicit public case-study fields are authored.',
      'Implementing cryptographic password hashing, OAuth state/nonce verification, and session cookies within the Workers Web Crypto runtime.',
      'Maintaining fast page loads and accessible keyboard navigation alongside smooth route and diagram animations.',
    ],
    featured: true,
    repositoryUrl: 'https://github.com/LS182/sirbon-dev',
    demoUrl: 'https://sirbon.dev',
  },
  {
    slug: 'bankcore',
    name: 'Bankcore',
    kind: 'Full-stack web application',
    summary:
      'Modular banking web application combining a Next.js TypeScript client with a Spring Boot ledger and transfers API.',
    purpose:
      'Explores core financial application patterns including double-entry ledger postings, idempotent money transfers, beneficiary management, and audit logging.',
    problem:
      'Financial transfer workflows require strict separation between account state and immutable ledger entries, alongside idempotency keys so retried requests never duplicate transactions.',
    technologies: [
      'Java',
      'Spring Boot',
      'TypeScript',
      'Next.js',
      'PostgreSQL',
      'Flyway',
      'Docker',
    ],
    architecture: [
      'Next.js App Router frontend in TypeScript with dedicated views for accounts, beneficiaries, cards, transfers, alerts, and settings.',
      'Java 17 Spring Boot API organized into domain entities, repositories, services, and REST controllers.',
      'Double-entry LedgerEntry and LedgerPosting domain model paired with IdempotencyKey and AuditLog persistence.',
      'Versioned SQL schema migrations managed with Flyway and local multi-container setup via Docker Compose.',
    ],
    contribution: [
      'Structured the Spring Boot domain and service layers for accounts, balances, ledger postings, refresh tokens, and transfers.',
      'Built the Next.js dashboard shell and account/transfer views in TypeScript.',
      'Configured Flyway SQL initialization and Docker Compose service definitions.',
    ],
    challenges: [
      'Modelling debit and credit postings so account balances remain consistent with ledger history.',
      'Handling idempotent transfer requests and structured API error responses cleanly.',
    ],
    featured: false,
    repositoryUrl: 'https://github.com/LS182/bankcore',
  },
  {
    slug: 'zone-builder-tool',
    name: 'Zone Builder',
    kind: 'Frontend & cloud application',
    summary:
      'Focus timer and structured task workspace built with React, TypeScript, Tailwind CSS, and Supabase.',
    purpose:
      'Created as a calm, structured workspace combining Pomodoro focus sessions, task tracking, and progress statistics to support daily concentration.',
    problem:
      'Standard task lists rarely pair immediate time-boxed execution with low-friction progress visibility in one screen.',
    technologies: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Supabase',
      'PostgreSQL',
    ],
    architecture: [
      'React and TypeScript client combining PomodoroTimer, TaskList, and StatsPanel workspace modules.',
      'Supabase client integration for user authentication and typed PostgreSQL persistence.',
      'Responsive component primitives styled with Tailwind CSS.',
    ],
    contribution: [
      'Built the interactive timer, task list workflows, authentication page, and dashboard layout in TypeScript.',
      'Integrated typed Supabase database definitions and client session handling.',
    ],
    challenges: [
      'Keeping timer state transitions predictable while tasks are updated in the same dashboard view.',
    ],
    featured: false,
    repositoryUrl: 'https://github.com/LS182/zone-builder-tool',
  },
]
