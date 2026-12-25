import React, {useEffect, useRef, useState} from 'react';
import {Briefcase, ChevronDown, GraduationCap, Menu, UserPlus, X} from 'lucide-react';
import {DEPARTMENTS} from '../data/siteData';
import {DepartmentIcon} from './DepartmentIcon';
import {UmbraLogo} from './UmbraLogo';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({currentPath, onNavigate}) => {
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setServicesOpen(false);
    setMobileOpen(false);
  }, [currentPath]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setServicesOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setServicesOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const isServiceRoute = currentPath.startsWith('/services');

  return (
    <header className="sticky top-0 z-40 bg-[#171C2B] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 xl:gap-6">
        {/* Zone 1: Single-line Brand Title */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="focus-visible:outline-2 focus-visible:outline-[#C6A66B] focus-visible:outline-offset-4 rounded-sm shrink-0 min-w-0"
          aria-label="UMBRA VIP SECURITY SERVICES LIMITED Home"
        >
          <UmbraLogo variant="dark" size="sm" showWordmark showSubmark={false} />
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden xl:flex items-center gap-4 text-sm font-medium text-[#B8BEC9]" aria-label="Primary navigation">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
              currentPath === '/'
                ? 'text-white border-[#C6A66B]'
                : 'border-transparent hover:text-white hover:border-white/40'
            }`}
          >
            Home
          </a>

          <a
            href="/about"
            onClick={(e) => handleLinkClick(e, '/about')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
              currentPath === '/about'
                ? 'text-white border-[#C6A66B]'
                : 'border-transparent hover:text-white hover:border-white/40'
            }`}
          >
            About
          </a>

          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              aria-expanded={servicesOpen}
              aria-haspopup="true"
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 cursor-pointer ${
                isServiceRoute
                  ? 'text-white border-[#C6A66B]'
                  : 'border-transparent hover:text-white hover:border-white/40'
              }`}
            >
              <span>Services</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${servicesOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {servicesOpen && (
              <div
                className="absolute left-0 top-full pt-2 w-[min(360px,calc(100vw-2rem))] z-50"
                role="menu"
                aria-label="Security Service Departments"
              >
                <div className="bg-[#101116] border border-white/15 rounded-lg shadow-2xl p-2">
                  <a
                    href="/services"
                    onClick={(e) => handleLinkClick(e, '/services')}
                    role="menuitem"
                    className={`flex items-center justify-between px-3 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                      currentPath === '/services'
                        ? 'bg-[#1F263B] text-[#C6A66B]'
                        : 'text-white hover:bg-[#171C2B]'
                    }`}
                  >
                    <span>All Services Overview</span>
                    <span className="text-xs font-mono text-[#B8BEC9]">10 Units</span>
                  </a>
                  <div className="my-1.5 h-px bg-white/10" />
                  <div className="grid grid-cols-1 gap-0.5">
                    {DEPARTMENTS.map((dept) => (
                      <a
                        key={dept.slug}
                        href={dept.route}
                        onClick={(e) => handleLinkClick(e, dept.route)}
                        role="menuitem"
                        className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                          currentPath === dept.route
                            ? 'bg-[#1F263B] text-[#C6A66B]'
                            : 'text-[#B8BEC9] hover:bg-[#171C2B] hover:text-white'
                        }`}
                      >
                        <DepartmentIcon slug={dept.slug} className="w-4 h-4 text-[#C6A66B] shrink-0" />
                        <span className="truncate">{dept.shortName}</span>
                      </a>
                    ))}
                  </div>
                  <div className="my-1.5 h-px bg-white/10" />
                  <a
                    href="/careers"
                    onClick={(e) => handleLinkClick(e, '/careers')}
                    role="menuitem"
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                      currentPath === '/careers'
                        ? 'bg-[#1F263B] text-[#C6A66B]'
                        : 'text-[#B8BEC9] hover:bg-[#171C2B] hover:text-white'
                    }`}
                  >
                    <Briefcase className="w-4 h-4 text-[#C6A66B] shrink-0" aria-hidden="true" />
                    <span>Careers</span>
                  </a>
                  <a
                    href="/recruitment"
                    onClick={(e) => handleLinkClick(e, '/recruitment')}
                    role="menuitem"
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                      currentPath === '/recruitment'
                        ? 'bg-[#1F263B] text-[#C6A66B]'
                        : 'text-[#B8BEC9] hover:bg-[#171C2B] hover:text-white'
                    }`}
                  >
                    <UserPlus className="w-4 h-4 text-[#C6A66B] shrink-0" aria-hidden="true" />
                    <span>Recruitment</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          <a
            href="/martial-arts"
            onClick={(e) => handleLinkClick(e, '/martial-arts')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
              currentPath === '/martial-arts'
                ? 'text-white border-[#C6A66B]'
                : 'border-transparent hover:text-white hover:border-white/40'
            }`}
          >
            Martial Arts
          </a>

          <a
            href="/store"
            onClick={(e) => handleLinkClick(e, '/store')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
              currentPath === '/store'
                ? 'text-white border-[#C6A66B]'
                : 'border-transparent hover:text-white hover:border-white/40'
            }`}
          >
            Store
          </a>

          <a
            href="/training-academy"
            onClick={(e) => handleLinkClick(e, '/training-academy')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
              currentPath === '/training-academy' ||
              currentPath.startsWith('/training-academy/') ||
              currentPath === '/portal'
                ? 'text-white border-[#C6A66B]'
                : 'border-transparent hover:text-white hover:border-white/40'
            }`}
          >
            <GraduationCap className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
            <span>Training Academy</span>
          </a>

          <a
            href="/partners"
            onClick={(e) => handleLinkClick(e, '/partners')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
              currentPath === '/partners'
                ? 'text-white border-[#C6A66B]'
                : 'border-transparent hover:text-white hover:border-white/40'
            }`}
          >
            Our Partners
          </a>

          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, '/contact')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 ${
              currentPath === '/contact'
                ? 'text-white border-[#C6A66B]'
                : 'border-transparent hover:text-white hover:border-white/40'
            }`}
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action CTA + Mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/request-assessment"
            onClick={(e) => handleLinkClick(e, '/request-assessment')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide bg-[#C6A66B] text-[#101116] rounded-md hover:bg-[#DFC28A] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Request Assessment
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#101116] border-t border-white/10 max-h-[calc(100vh-4rem)] overflow-y-auto overscroll-contain">
          <nav className="px-4 py-4 space-y-1" aria-label="Mobile navigation">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="block px-3 py-3 rounded-md text-sm font-medium text-white hover:bg-[#171C2B]"
            >
              Home
            </a>
            <a
              href="/about"
              onClick={(e) => handleLinkClick(e, '/about')}
              className="block px-3 py-3 rounded-md text-sm font-medium text-white hover:bg-[#171C2B]"
            >
              About Us
            </a>

            <div>
              <button
                type="button"
                onClick={() => setMobileServicesOpen((prev) => !prev)}
                className="w-full flex items-center justify-between px-3 py-3 rounded-md text-sm font-medium text-white hover:bg-[#171C2B] cursor-pointer"
                aria-expanded={mobileServicesOpen}
              >
                <span>Our Services</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#C6A66B] transition-transform ${
                    mobileServicesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {mobileServicesOpen && (
                <div className="pl-4 mt-1 space-y-1 border-l border-white/15 ml-3">
                  <a
                    href="/services"
                    onClick={(e) => handleLinkClick(e, '/services')}
                    className="block px-3 py-2.5 text-sm font-semibold text-[#C6A66B] hover:text-white"
                  >
                    All Services Overview
                  </a>
                  {DEPARTMENTS.map((dept) => (
                    <a
                      key={dept.slug}
                      href={dept.route}
                      onClick={(e) => handleLinkClick(e, dept.route)}
                      className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-[#B8BEC9] hover:text-white"
                    >
                      <DepartmentIcon slug={dept.slug} className="w-4 h-4 text-[#C6A66B] shrink-0" />
                      <span>{dept.shortName}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            <a
              href="/martial-arts"
              onClick={(e) => handleLinkClick(e, '/martial-arts')}
              className="block px-3 py-3 rounded-md text-sm font-medium text-white hover:bg-[#171C2B]"
            >
              Martial Arts
            </a>
            <a
              href="/store"
              onClick={(e) => handleLinkClick(e, '/store')}
              className="block px-3 py-3 rounded-md text-sm font-medium text-white hover:bg-[#171C2B]"
            >
              Security Store
            </a>
            <a
              href="/training-academy"
              onClick={(e) => handleLinkClick(e, '/training-academy')}
              className="block px-3 py-3 rounded-md text-sm font-medium text-[#C6A66B] hover:bg-[#171C2B]"
            >
              Training Academy
            </a>
            <a
              href="/careers"
              onClick={(e) => handleLinkClick(e, '/careers')}
              className="block px-3 py-3 rounded-md text-sm font-medium text-white hover:bg-[#171C2B]"
            >
              Careers
            </a>
            <a
              href="/recruitment"
              onClick={(e) => handleLinkClick(e, '/recruitment')}
              className="block px-3 py-3 rounded-md text-sm font-medium text-white hover:bg-[#171C2B]"
            >
              Recruitment
            </a>
            <a
              href="/partners"
              onClick={(e) => handleLinkClick(e, '/partners')}
              className="block px-3 py-3 rounded-md text-sm font-medium text-white hover:bg-[#171C2B]"
            >
              Our Partners
            </a>
            <a
              href="/contact"
              onClick={(e) => handleLinkClick(e, '/contact')}
              className="block px-3 py-3 rounded-md text-sm font-medium text-white hover:bg-[#171C2B]"
            >
              Contact Us
            </a>
            <a
              href="/privacy-policy"
              onClick={(e) => handleLinkClick(e, '/privacy-policy')}
              className="block px-3 py-3 rounded-md text-sm font-medium text-[#B8BEC9] hover:text-white hover:bg-[#171C2B]"
            >
              Privacy Policy
            </a>

            <div className="pt-3">
              <a
                href="/request-assessment"
                onClick={(e) => handleLinkClick(e, '/request-assessment')}
                className="block w-full text-center px-4 py-3 rounded-md text-sm font-semibold bg-[#C6A66B] text-[#101116] hover:bg-[#DFC28A]"
              >
                Request a Security Assessment
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
