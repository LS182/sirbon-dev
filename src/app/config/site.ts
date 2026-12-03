export const siteConfig = {
  brandName: 'sirbon.dev',
  monogram: 'LS',
  ownerName: 'Liam Victor Sirbon',
  shortTagline: 'Software developer building full-stack web, Android, and backend systems in Cape Town, South Africa',
  coordinates: '33.9249° S, 18.4241° E',
  githubUrl: 'https://github.com/LS182',
  githubHandle: 'github.com/LS182',
  portfolioRepoUrl: 'https://github.com/LS182/sirbon-dev',
  location: 'Cape Town, Western Cape, South Africa',
} as const

export const primaryNavItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/projects', label: 'Projects', end: false },
  { to: '/about', label: 'About', end: false },
  { to: '/skills', label: 'Skills', end: false },
  { to: '/experience', label: 'Experience', end: false },
  { to: '/reviews', label: 'Reviews', end: false },
] as const

export const footerExploreItems = [
  { to: '/projects', label: 'Projects' },
  { to: '/about', label: 'About' },
  { to: '/skills', label: 'Skills & Stack' },
  { to: '/services', label: 'Capabilities' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/contact', label: 'Contact & Briefs' },
] as const

export const footerLegalItems = [
  { to: '/legal/privacy', label: 'Privacy Policy' },
  { to: '/legal/terms', label: 'Terms and Conditions' },
  { to: '/legal/cookies', label: 'Cookie Policy' },
  { to: '/legal/data-deletion', label: 'Account & Data Deletion' },
  { to: '/legal/acceptable-use', label: 'Acceptable Use Policy' },
  { to: '/legal/privacy-enquiries', label: 'Privacy Enquiries' },
] as const
