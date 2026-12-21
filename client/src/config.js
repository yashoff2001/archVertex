/**
 * Single place to change the firm's identity.
 * Everything below surfaces in the header, footer, contact page and metadata.
 */
export const site = {
  name: 'Terra Atelier',
  tagline: 'Architecture & Interiors',
  descriptor:
    'An architecture and interiors studio working on homes, workplaces and civic buildings.',
  founded: 2011,
  email: 'studio@terra-atelier.test',
  phone: '+1 (415) 555 0148',
  address: {
    line1: '214 Bryant Street, Studio 3',
    line2: 'San Francisco, CA 94107',
  },
  social: [
    { label: 'Instagram', href: 'https://instagram.com' },
    { label: 'LinkedIn', href: 'https://linkedin.com' },
    { label: 'Journal', href: '/journal' },
  ],
}

export const nav = [
  { label: 'Projects', to: '/projects' },
  { label: 'Services', to: '/services' },
  { label: 'Studio', to: '/studio' },
  { label: 'Journal', to: '/journal' },
]

export const projectTypes = [
  'New-build home',
  'Renovation or extension',
  'Interior architecture',
  'Workplace or commercial',
  'Civic or cultural',
  'Master planning',
  'Something else',
]

export const budgetBands = [
  'Under $250k',
  '$250k – $750k',
  '$750k – $2m',
  '$2m – $5m',
  'Over $5m',
  'Not yet determined',
]
