import React, {useEffect, useState} from 'react';
import {Menu, X} from 'lucide-react';
import {useAcademyPortal} from '../context/AcademyPortalContext';
import {UmbraAcademyLogo} from './UmbraAcademyLogo';

interface AcademyNavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const ACADEMY_LINKS = [
  {label: 'Home', path: '/training-academy'},
  {label: 'About', path: '/training-academy/about'},
  {label: 'Courses', path: '/training-academy/courses'},
  {label: 'Our Partners', path: '/training-academy/partners'},
  {label: 'Main Site', path: '/'},
] as const;

export const AcademyNavbar: React.FC<AcademyNavbarProps> = ({currentPath, onNavigate}) => {
  const {currentUser, sessionToken} = useAcademyPortal();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isStudentSignedIn = Boolean(sessionToken && currentUser?.role === 'student');
  const isAdminSignedIn = Boolean(sessionToken && currentUser?.role === 'admin');
  const isSignedIn = isStudentSignedIn || isAdminSignedIn;
  const ctaPath = isAdminSignedIn
    ? '/training-academy/admin'
    : '/training-academy/dashboard';
  const ctaLabel = isAdminSignedIn ? 'Admin Dashboard' : 'Student Dashboard';

  useEffect(() => {
    setMobileOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const isPortal =
    currentPath === '/training-academy/portal' ||
    currentPath === '/portal' ||
    currentPath === '/training-academy/dashboard' ||
    currentPath === '/training-academy/student-dashboard' ||
    currentPath === '/training-academy/admin' ||
    currentPath === '/training-academy/admin-dashboard';

  const isActive = (path: string) => {
    if (path === '/training-academy') return currentPath === '/training-academy';
    if (path === '/') return false;
    return currentPath === path;
  };

  return (
    <header className="sticky top-0 z-40 bg-[#101522] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Title */}
        <a
          href="/training-academy"
          onClick={(e) => handleLinkClick(e, '/training-academy')}
          className="focus-visible:outline-2 focus-visible:outline-[#C6A66B] focus-visible:outline-offset-4 rounded-sm shrink-0 min-w-0"
          aria-label="UMBRA Training Academy Home"
        >
          <UmbraAcademyLogo variant="dark" size="sm" showWordmark showSubmark={false} />
        </a>

        {/* Zone 2: Concise single-line text links */}
        <nav
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#CBD5E1]"
          aria-label="Training Academy navigation"
        >
          {ACADEMY_LINKS.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => handleLinkClick(e, item.path)}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
                isActive(item.path)
                  ? 'text-white border-[#C6A66B]'
                  : 'border-transparent hover:text-white hover:border-white/40'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Login / Register (signed out) or Dashboard CTA (signed in) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isSignedIn ? (
            <a
              href={ctaPath}
              onClick={(e) => handleLinkClick(e, ctaPath)}
              className={`hidden md:inline-flex items-center justify-center px-4 py-2 rounded-md text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#C6A66B] focus-visible:outline-offset-2 ${
                isPortal
                  ? 'bg-white text-[#101522] hover:bg-slate-100'
                  : 'bg-[#C6A66B] text-[#101116] hover:bg-[#DFC28A]'
              }`}
            >
              {ctaLabel}
            </a>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <a
                href="/training-academy/portal?mode=login"
                onClick={(e) => handleLinkClick(e, '/training-academy/portal?mode=login')}
                className="inline-flex items-center justify-center px-4 py-2 rounded-md border border-white/25 text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:bg-white/10 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#C6A66B] focus-visible:outline-offset-2"
              >
                Login
              </a>
              <a
                href="/training-academy/portal?mode=register"
                onClick={(e) => handleLinkClick(e, '/training-academy/portal?mode=register')}
                className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold whitespace-nowrap shrink-0 hover:bg-[#DFC28A] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#C6A66B] focus-visible:outline-offset-2"
              >
                Register
              </a>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close academy menu' : 'Open academy menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#C6A66B] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#101522]">
          <nav
            className="px-4 py-4 flex flex-col gap-1"
            aria-label="Mobile Training Academy navigation"
          >
            {ACADEMY_LINKS.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                className={`px-3 py-3 rounded-md text-sm font-medium transition-colors ${
                  isActive(item.path)
                    ? 'bg-white/10 text-white'
                    : 'text-[#CBD5E1] hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
            {isSignedIn ? (
              <a
                href={ctaPath}
                onClick={(e) => handleLinkClick(e, ctaPath)}
                className="mt-2 px-4 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold text-center hover:bg-[#DFC28A]"
              >
                {ctaLabel}
              </a>
            ) : (
              <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 gap-2.5">
                <a
                  href="/training-academy/portal?mode=login"
                  onClick={(e) => handleLinkClick(e, '/training-academy/portal?mode=login')}
                  className="px-4 py-3 rounded-md border border-white/25 text-white text-sm font-semibold text-center hover:bg-white/10"
                >
                  Login
                </a>
                <a
                  href="/training-academy/portal?mode=register"
                  onClick={(e) => handleLinkClick(e, '/training-academy/portal?mode=register')}
                  className="px-4 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold text-center hover:bg-[#DFC28A]"
                >
                  Register
                </a>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
