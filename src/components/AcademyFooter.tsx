import React from 'react';
import {COMPANY_INFO} from '../data/siteData';
import {UmbraAcademyLogo} from './UmbraAcademyLogo';

interface AcademyFooterProps {
  onNavigate: (path: string) => void;
}

export const AcademyFooter: React.FC<AcademyFooterProps> = ({onNavigate}) => {
  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-[#0B0F1A] text-[#CBD5E1] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <a
            href="/training-academy"
            onClick={(e) => handleNav(e, '/training-academy')}
            className="inline-block"
          >
            <UmbraAcademyLogo variant="dark" size="sm" showWordmark showSubmark />
          </a>
          <p className="text-sm leading-relaxed text-[#94A3B8] max-w-sm">
            The professional security, executive protection, technical systems, and life-safety training school of {COMPANY_INFO.legalName} in Abuja.
          </p>
          <p className="text-xs text-[#94A3B8]">
            {COMPANY_INFO.address}
          </p>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="font-display font-semibold text-sm text-white">Academy</h3>
          <ul className="space-y-2 text-sm text-[#94A3B8]">
            <li>
              <a
                href="/training-academy"
                onClick={(e) => handleNav(e, '/training-academy')}
                className="hover:text-white transition-colors"
              >
                Home
              </a>
            </li>
            <li>
              <a
                href="/training-academy/about"
                onClick={(e) => handleNav(e, '/training-academy/about')}
                className="hover:text-white transition-colors"
              >
                About
              </a>
            </li>
            <li>
              <a
                href="/training-academy/courses"
                onClick={(e) => handleNav(e, '/training-academy/courses')}
                className="hover:text-white transition-colors"
              >
                Courses
              </a>
            </li>
            <li>
              <a
                href="/training-academy/partners"
                onClick={(e) => handleNav(e, '/training-academy/partners')}
                className="hover:text-white transition-colors"
              >
                Our Partners
              </a>
            </li>
            <li>
              <a
                href="/training-academy/portal?mode=login"
                onClick={(e) => handleNav(e, '/training-academy/portal?mode=login')}
                className="hover:text-white transition-colors"
              >
                Student Login
              </a>
            </li>
            <li>
              <a
                href="/training-academy/portal?mode=register"
                onClick={(e) => handleNav(e, '/training-academy/portal?mode=register')}
                className="hover:text-white transition-colors"
              >
                Student Register
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="font-display font-semibold text-sm text-white">Company</h3>
          <ul className="space-y-2 text-sm text-[#94A3B8]">
            <li>
              <a
                href="/"
                onClick={(e) => handleNav(e, '/')}
                className="hover:text-white transition-colors"
              >
                Main Security Site
              </a>
            </li>
            <li>
              <a
                href="/services"
                onClick={(e) => handleNav(e, '/services')}
                className="hover:text-white transition-colors"
              >
                Security Services
              </a>
            </li>
            <li>
              <a
                href="/careers"
                onClick={(e) => handleNav(e, '/careers')}
                className="hover:text-white transition-colors"
              >
                Careers
              </a>
            </li>
            <li>
              <a
                href="/contact"
                onClick={(e) => handleNav(e, '/contact')}
                className="hover:text-white transition-colors"
              >
                Contact Office
              </a>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h3 className="font-display font-semibold text-sm text-white">Admissions Desk</h3>
          <ul className="space-y-2 text-sm text-[#94A3B8]">
            <li>
              <a
                href={`tel:${COMPANY_INFO.phoneIntl}`}
                className="font-mono tabular-nums hover:text-white transition-colors"
              >
                {COMPANY_INFO.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="hover:text-white transition-colors break-all"
              >
                {COMPANY_INFO.email}
              </a>
            </li>
            <li className="pt-1">
              <a
                href="/training-academy/portal?mode=register"
                onClick={(e) => handleNav(e, '/training-academy/portal?mode=register')}
                className="text-[#C6A66B] font-semibold hover:text-[#DFC28A] transition-colors"
              >
                Apply for next cohort
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#94A3B8]">
          <p>
            &copy; {new Date().getFullYear()} UMBRA Training Academy · A division of{' '}
            {COMPANY_INFO.legalName}
          </p>
          <div className="flex items-center gap-5">
            <a
              href="/privacy-policy"
              onClick={(e) => handleNav(e, '/privacy-policy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="/terms-of-service"
              onClick={(e) => handleNav(e, '/terms-of-service')}
              className="hover:text-white transition-colors"
            >
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
