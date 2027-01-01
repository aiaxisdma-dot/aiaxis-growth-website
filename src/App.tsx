/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { AboutPage } from './components/pages/AboutPage';
import { AdminReviewsPage } from './components/pages/AdminReviewsPage';
import { ContactPage } from './components/pages/ContactPage';
import { EventsPage } from './components/pages/EventsPage';
import { FounderPage } from './components/pages/FounderPage';
import { HomePage } from './components/pages/HomePage';
import { PortfolioPage } from './components/pages/PortfolioPage';
import { ServiceDetailPage } from './components/pages/ServiceDetailPage';
import { ServicesOverviewPage } from './components/pages/ServicesOverviewPage';
import { BackToTop } from './components/ui/BackToTop';
import { getRouteTitle, parseRoute, type ServiceSlug } from './lib/routing';

function readInitialSearchService(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  return params.get('service') ?? '';
}

function readInitialAdminTab(): 'reviews' | 'events' {
  if (typeof window === 'undefined') return 'reviews';
  const params = new URLSearchParams(window.location.search);
  return params.get('tab') === 'events' ? 'events' : 'reviews';
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [selectedServiceForContact, setSelectedServiceForContact] = useState<string>(() =>
    readInitialSearchService()
  );
  const [selectedAdminTab, setSelectedAdminTab] = useState<'reviews' | 'events'>(() =>
    readInitialAdminTab()
  );

  const route = parseRoute(pathname);

  useEffect(() => {
    document.title = getRouteTitle(route);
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
      setSelectedAdminTab(params.get('tab') === 'events' ? 'events' : 'reviews');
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
        {renderPage()}
      </main>
      <Footer onNavigate={navigate} />
      <BackToTop />
    </div>
  );
}
