/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { HomePage } from './components/pages/HomePage';
import { BackToTop } from './components/ui/BackToTop';
import { getRouteTitle, parseRoute, type ServiceSlug } from './lib/routing';

const AboutPage = lazy(() =>
  import('./components/pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const AdminReviewsPage = lazy(() =>
  import('./components/pages/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage }))
);
const ContactPage = lazy(() =>
  import('./components/pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const EventsPage = lazy(() =>
  import('./components/pages/EventsPage').then((m) => ({ default: m.EventsPage }))
);
const FounderPage = lazy(() =>
  import('./components/pages/FounderPage').then((m) => ({ default: m.FounderPage }))
);
const PortfolioPage = lazy(() =>
  import('./components/pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage }))
);
const ServiceDetailPage = lazy(() =>
  import('./components/pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage }))
);
const ServicesOverviewPage = lazy(() =>
  import('./components/pages/ServicesOverviewPage').then((m) => ({ default: m.ServicesOverviewPage }))
);

function readInitialSearchService(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  return params.get('service') ?? '';
}

function readInitialAdminTab(): 'reviews' | 'events' | 'leads' {
  if (typeof window === 'undefined') return 'reviews';
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab');
  if (tab === 'events' || tab === 'leads') return tab;
  return 'reviews';
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [selectedServiceForContact, setSelectedServiceForContact] = useState<string>(() =>
    readInitialSearchService()
  );
  const [selectedAdminTab, setSelectedAdminTab] = useState<'reviews' | 'events' | 'leads'>(() =>
    readInitialAdminTab()
  );

  const route = parseRoute(pathname);

  useEffect(() => {
    document.title = getRouteTitle(route);
    const canonicalUrl = `https://aiaxisdma.com${route.normalizedPath}`;
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);
    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.setAttribute('content', canonicalUrl);
    const robotsEl = document.querySelector('meta[name="robots"]');
    if (robotsEl) {
      robotsEl.setAttribute('content', route.page === 'admin' ? 'noindex, nofollow' : 'index, follow');
    }
  }, [route]);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
      setSelectedServiceForContact(readInitialSearchService());
      setSelectedAdminTab(readInitialAdminTab());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((target: string) => {
    const [pathWithQuery] = target.split('#');
    const [cleanPath, queryString] = pathWithQuery.split('?');

    const nextRoute = parseRoute(cleanPath || '/');
    const nextUrl = `${nextRoute.normalizedPath}${queryString ? `?${queryString}` : ''}`;

    if (queryString) {
      const params = new URLSearchParams(queryString);
      setSelectedServiceForContact(params.get('service') ?? '');
      const tab = params.get('tab');
      setSelectedAdminTab(tab === 'events' || tab === 'leads' ? tab : 'reviews');
    } else {
      if (nextRoute.page !== 'contact') {
        setSelectedServiceForContact('');
      }
      if (nextRoute.page === 'admin') {
        setSelectedAdminTab('reviews');
      }
    }

    window.history.pushState({}, '', nextUrl);
    setPathname(nextRoute.normalizedPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage onNavigate={navigate} />;
      case 'about':
        return <AboutPage onNavigate={navigate} />;
      case 'services':
        return <ServicesOverviewPage onNavigate={navigate} />;
      case 'service-detail':
        return (
          <ServiceDetailPage
            slug={(route.slug ?? 'digital-marketing-social-media') as ServiceSlug}
            onNavigate={navigate}
          />
        );
      case 'portfolio':
        return <PortfolioPage onNavigate={navigate} />;
      case 'events':
        return <EventsPage onNavigate={navigate} />;
      case 'founder':
        return <FounderPage onNavigate={navigate} />;
      case 'contact':
        return <ContactPage initialService={selectedServiceForContact} />;
      case 'admin':
        return <AdminReviewsPage onNavigate={navigate} initialTab={selectedAdminTab} />;
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#051635]">
      <Header
        currentPage={route.page}
        currentPath={route.normalizedPath}
        onNavigate={navigate}
      />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[55vh] flex items-center justify-center bg-[#F6F7FA]">
              <span className="ax-index text-[11px] text-[#0037B1]">Loading…</span>
            </div>
          }
        >
          {renderPage()}
        </Suspense>
      </main>
      <Footer onNavigate={navigate} />
      <BackToTop />
    </div>
  );
}
