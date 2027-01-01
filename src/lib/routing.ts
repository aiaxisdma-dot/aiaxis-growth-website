export type PageKey =
  | 'home'
  | 'about'
  | 'services'
  | 'service-detail'
  | 'portfolio'
  | 'events'
  | 'founder'
  | 'contact'
  | 'admin';

export interface ParsedRoute {
  page: PageKey;
  slug?: string;
  normalizedPath: string;
}

export const SERVICE_SLUGS = [
  'digital-marketing-social-media',
  'ai-automation-chatbots',
  'web-design-development',
  'seo-ai-search-optimization',
  'content-creative-production',
  'lead-generation-outreach',
] as const;

export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

export function isServiceSlug(value: string): value is ServiceSlug {
  return (SERVICE_SLUGS as readonly string[]).includes(value);
}

export function normalizePath(pathname: string): string {
  const cleaned = pathname.split('?')[0].split('#')[0].trim();
  if (!cleaned || cleaned === '/') {
    return '/';
  }
  const withLeading = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  const collapsed = withLeading.replace(/\/+/g, '/');
  return collapsed.endsWith('/') ? collapsed : `${collapsed}/`;
}

export function parseRoute(pathname: string): ParsedRoute {
  const normalizedPath = normalizePath(pathname);

  if (normalizedPath === '/') {
    return { page: 'home', normalizedPath: '/' };
  }

  const staticRoutes: Record<string, PageKey> = {
    '/about/': 'about',
    '/services/': 'services',
    '/portfolio/': 'portfolio',
    '/events/': 'events',
    '/founder/': 'founder',
    '/contact/': 'contact',
    '/admin/': 'admin',
  };

  if (staticRoutes[normalizedPath]) {
    return { page: staticRoutes[normalizedPath], normalizedPath };
  }

  const serviceMatch = normalizedPath.match(/^\/services\/([^/]+)\/$/);
  if (serviceMatch && isServiceSlug(serviceMatch[1])) {
    return {
      page: 'service-detail',
      slug: serviceMatch[1],
      normalizedPath,
    };
  }

  return { page: 'home', normalizedPath: '/' };
}

export function buildServicePath(slug: ServiceSlug): string {
  return `/services/${slug}/`;
}

export function getRouteTitle(route: ParsedRoute): string {
  switch (route.page) {
    case 'home':
      return 'AiAxis — Digital Growth Agency';
    case 'about':
      return 'About AiAxis — Digital Growth Agency';
    case 'services':
      return 'Services — AiAxis Digital Growth Agency';
    case 'service-detail':
      return `${formatSlugLabel(route.slug ?? '')} — AiAxis`;
    case 'portfolio':
      return 'Portfolio — AiAxis Digital Growth Agency';
    case 'events':
      return 'Events & Workshops — AiAxis Digital Growth Agency';
    case 'founder':
      return 'B Maalik — Founder, AiAxis';
    case 'contact':
      return 'Contact — AiAxis Digital Growth Agency';
    case 'admin':
      return 'Owner Desk — AiAxis';
  }
}

export function formatSlugLabel(slug: string): string {
  const customMap: Record<string, string> = {
    'digital-marketing-social-media': 'Digital Marketing & Social Media',
    'ai-automation-chatbots': 'AI Automation & Chatbots',
    'web-design-development': 'Web Design & Development',
    'seo-ai-search-optimization': 'SEO & AI Search Optimization',
    'content-creative-production': 'Content & Creative Production',
    'lead-generation-outreach': 'Lead Generation & Outreach',
  };
  if (customMap[slug]) {
    return customMap[slug];
  }
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
