import type { Strings } from './ar.ts'

// English interface text. Same keys as `ar.ts` (the compiler checks this).
export const en: Strings = {
  a11y: {
    skipToContent: 'Skip to content',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
  },
  language: {
    switchLabel: 'Switch language to Arabic',
  },
  nav: {
    label: 'Sector menu',
    allExhibitors: 'All exhibitors',
    tagline: 'Exhibitor directory',
  },
  footer: {
    note: 'Only information approved by the organizer or the exhibitor is published in this directory.',
  },
  home: {
    welcomeTitle: 'Welcome to the exhibitor directory',
    welcomeText:
      'Discover the companies at the exhibition, search for products and services, and contact exhibitors directly on WhatsApp.',
  },
  directory: {
    title: 'Exhibitor directory',
    emptyTitle: 'The exhibitor directory is being prepared',
    emptyDescription: 'The participating companies will appear here as soon as their details are approved.',
    searchLabel: 'Search by name, sector, product or service',
    searchPlaceholder: 'Search company or product',
    sectorFilterLabel: 'Filter by sector',
    allSectors: 'All sectors',
    results: 'Results',
    resultsCount: (count: number) => `${count} ${count === 1 ? 'company' : 'companies'}`,
    noResultsTitle: 'No matching results',
    noResultsDescription: 'Try other words or choose a different sector.',
    clearFilters: 'Clear search and filter',
  },
  summary: {
    label: 'Exhibition at a glance',
    exhibitors: 'Exhibitors',
    sectors: 'Sectors',
    halls: 'Halls',
  },
  exhibitor: {
    hall: 'Hall',
    booth: 'Booth',
    viewProfile: 'View profile',
  },
  profile: {
    backToDirectory: 'Back to the directory',
    notFoundTitle: 'Company not found',
    notFoundDescription:
      'We could not find a company at this link. The link may have changed or the company is no longer published.',
    logoAlt: (name: string) => `${name} logo`,
    contactTitle: 'Contact the company',
    locationTitle: 'Location at the exhibition',
    aboutTitle: 'About the company',
    productsTitle: 'Products',
    servicesTitle: 'Services',
    whatsapp: 'Contact on WhatsApp',
    website: 'Visit website',
    phone: 'Call',
    noDetails: 'No additional details are available for this company yet.',
  },
  share: {
    title: 'Share this company',
    button: 'Share link',
    copied: 'Link copied.',
    copyFailed: 'Automatic copying failed. Copy the link manually:',
    copyFieldLabel: 'Company link',
    qrLabel: 'QR code for the company page',
    qrHelp: 'Scan the code to open the company page on another phone.',
  },
  whatsapp: {
    defaultMessage:
      'Hello, I found your company through the Industry Connect exhibition directory. I would like to learn more about your products and services.',
  },
  notFound: {
    title: 'Page not found',
    description: 'The link you opened is incorrect or no longer available.',
    backToDirectory: 'Back to the directory',
  },
  states: {
    loading: 'Loading…',
    errorTitle: 'Something went wrong',
    errorDescription: 'The information could not be loaded. Please try again.',
    retry: 'Try again',
    testMode: 'Test mode: this is fictional data for testing only and will not appear in the published version.',
  },
}
