import React, {useCallback, useEffect, useState} from 'react';
import {AcademyFooter} from './components/AcademyFooter';
import {AcademyNavbar} from './components/AcademyNavbar';
import {ErrorBoundary} from './components/ErrorBoundary';
import {Footer} from './components/Footer';
import {Navbar} from './components/Navbar';
import {AcademyPortalProvider} from './context/AcademyPortalContext';
import {DEPARTMENTS, ROUTE_SEO} from './data/siteData';
import {AboutPage} from './pages/AboutPage';
import {AcademyAboutPage} from './pages/AcademyAboutPage';
import {AcademyCoursesPage} from './pages/AcademyCoursesPage';
import {AcademyHomePage} from './pages/AcademyHomePage';
import {AdminDashboardPage} from './pages/AdminDashboardPage';
import {AssessmentPage} from './pages/AssessmentPage';
import {CareersPage} from './pages/CareersPage';
import {ContactPage} from './pages/ContactPage';
import {DepartmentPage} from './pages/DepartmentPage';
import {HomePage} from './pages/HomePage';
import {PrivacyPolicyPage, TermsOfServicePage} from './pages/LegalPages';
import {MartialArtsPage} from './pages/MartialArtsPage';
import {PartnersPage} from './pages/PartnersPage';
import {PortalPage} from './pages/PortalPage';
import {RecruitmentPage} from './pages/RecruitmentPage';
import {ServicesOverviewPage} from './pages/ServicesOverviewPage';
import {StorePage} from './pages/StorePage';
import {StudentDashboardPage} from './pages/StudentDashboardPage';

function normalizePath(rawPath: string): string {
  const [withoutHash] = rawPath.split('#');
  const [pathname] = withoutHash.split('?');
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export default function App() {
  const [currentUrl, setCurrentUrl] = useState<string>(
    () => `${window.location.pathname}${window.location.search}${window.location.hash}`,
  );

  const navigate = useCallback((targetUrl: string) => {
    const nextUrl = targetUrl.startsWith('/') ? targetUrl : `/${targetUrl}`;
    const currentFull = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentFull) {
      window.history.pushState({}, '', nextUrl);
    }
    setCurrentUrl(nextUrl);

    const hashIndex = nextUrl.indexOf('#');
    if (hashIndex !== -1) {
      const hashId = nextUrl.slice(hashIndex + 1);
      window.setTimeout(() => {
        const el = document.getElementById(hashId);
        if (el) {
          el.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
      }, 60);
    } else {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentUrl(
        `${window.location.pathname}${window.location.search}${window.location.hash}`,
      );
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const currentPath = normalizePath(currentUrl);
  const matchedDepartment = DEPARTMENTS.find((dept) => dept.route === currentPath);

  useEffect(() => {
    const seo = matchedDepartment
      ? {title: matchedDepartment.seoTitle, description: matchedDepartment.seoDescription}
      : ROUTE_SEO[currentPath] ?? ROUTE_SEO['/'];

    document.title = seo.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', seo.description);
    }
  }, [currentPath, matchedDepartment]);

  const renderPage = () => {
    if (currentPath === '/') {
      return <HomePage onNavigate={navigate} />;
    }
    if (currentPath === '/about') {
      return <AboutPage onNavigate={navigate} />;
    }
    if (currentPath === '/services') {
      return <ServicesOverviewPage onNavigate={navigate} />;
    }
    if (currentPath === '/martial-arts') {
      return <MartialArtsPage onNavigate={navigate} />;
    }
    if (currentPath === '/store') {
      return <StorePage />;
    }
    if (currentPath === '/training-academy') {
      return <AcademyHomePage onNavigate={navigate} />;
    }
    if (currentPath === '/training-academy/about') {
      return <AcademyAboutPage onNavigate={navigate} />;
    }
    if (currentPath === '/training-academy/courses') {
      return <AcademyCoursesPage onNavigate={navigate} />;
    }
    if (currentPath === '/training-academy/partners') {
      return <PartnersPage onNavigate={navigate} context="academy" />;
    }
    if (
      currentPath === '/training-academy/admin' ||
      currentPath === '/training-academy/admin-dashboard'
    ) {
      return (
        <ErrorBoundary>
          <AdminDashboardPage onNavigate={navigate} />
        </ErrorBoundary>
      );
    }
    if (
      currentPath === '/training-academy/dashboard' ||
      currentPath === '/training-academy/student-dashboard'
    ) {
      return (
        <ErrorBoundary>
          <StudentDashboardPage onNavigate={navigate} />
        </ErrorBoundary>
      );
    }
    if (currentPath === '/training-academy/portal' || currentPath === '/portal') {
      return (
        <ErrorBoundary>
          <PortalPage onNavigate={navigate} currentUrl={currentUrl} />
        </ErrorBoundary>
      );
    }
    if (matchedDepartment) {
      return <DepartmentPage department={matchedDepartment} onNavigate={navigate} />;
    }
    if (currentPath === '/careers') {
      return <CareersPage onNavigate={navigate} />;
    }
    if (currentPath === '/recruitment') {
      return <RecruitmentPage />;
    }
    if (currentPath === '/request-assessment') {
      return <AssessmentPage />;
    }
    if (currentPath === '/partners') {
      return <PartnersPage onNavigate={navigate} context="main" />;
    }
    if (currentPath === '/contact') {
      return <ContactPage />;
    }
    if (currentPath === '/privacy-policy') {
      return <PrivacyPolicyPage />;
    }
    if (currentPath === '/terms-of-service') {
      return <TermsOfServicePage />;
    }
    return <HomePage onNavigate={navigate} />;
  };

  const isAcademyRoute =
    currentPath === '/training-academy' ||
    currentPath.startsWith('/training-academy/') ||
    currentPath === '/portal';

  if (isAcademyRoute) {
    return (
      <AcademyPortalProvider>
        <div className="min-h-screen flex flex-col bg-white text-[#101116]">
          <AcademyNavbar currentPath={currentPath} onNavigate={navigate} />
          <main className="flex-1">{renderPage()}</main>
          <AcademyFooter onNavigate={navigate} />
        </div>
      </AcademyPortalProvider>
    );
  }

  return (
    <AcademyPortalProvider>
      <div className="min-h-screen flex flex-col bg-white text-[#101116]">
        <Navbar currentPath={currentPath} onNavigate={navigate} />
        <main className="flex-1">{renderPage()}</main>
        <Footer onNavigate={navigate} />
      </div>
    </AcademyPortalProvider>
  );
}
