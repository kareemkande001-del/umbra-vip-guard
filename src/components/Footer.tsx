import React, {useState} from 'react';
import {Globe, Mail, MapPin, Phone, Share2} from 'lucide-react';
import {COMPANY_INFO, DEPARTMENTS} from '../data/siteData';
import {UmbraLogo} from './UmbraLogo';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({onNavigate}) => {
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-[#101116] text-[#B8BEC9] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <UmbraLogo variant="dark" size="md" showWordmark showSubmark />
            <p className="text-xs font-mono tracking-[0.2em] uppercase text-[#C6A66B] pt-1">
              {COMPANY_INFO.tagline}
            </p>
            <p className="text-sm leading-relaxed text-[#B8BEC9] max-w-sm">
              {COMPANY_INFO.legalName} is an integrated security and risk-management company headquartered in Abuja, Nigeria, protecting lives, property, information, and institutional operations.
            </p>

            {/* Social Media Channel Placeholders */}
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-white mb-2.5">
                Official Channels
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {(['LinkedIn', 'X (Twitter)', 'Instagram'] as const).map((network) => (
                  <button
                    key={network}
                    type="button"
                    onClick={() =>
                      setSocialNotice(
                        `${network} official corporate profile link pending verification. Reach us directly at ${COMPANY_INFO.email}.`,
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-white/15 bg-[#171C2B] text-xs font-medium text-white hover:border-[#C6A66B] transition-colors cursor-pointer"
                    aria-label={`${network} official channel status`}
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
                    <span>{network}</span>
                  </button>
                ))}
              </div>
              {socialNotice && (
                <p className="mt-2 text-xs text-[#C6A66B]" role="status">
                  {socialNotice}
                </p>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-semibold text-white tracking-wide uppercase">Quick Links</h2>
            <ul className="space-y-2.5 text-sm">
              {[
                {label: 'Home', path: '/'},
                {label: 'About Us', path: '/about'},
                {label: 'Leadership & Organogram', path: '/about#organogram'},
                {label: 'Our Services', path: '/services'},
                {label: 'Martial Arts', path: '/martial-arts'},
                {label: 'Security Store', path: '/store'},
                {label: 'Training Academy', path: '/training-academy'},
                {label: 'Our Partners', path: '/partners'},
                {label: 'Careers', path: '/careers'},
                {label: 'Recruitment', path: '/recruitment'},
                {label: 'Contact Us', path: '/contact'},
                {label: 'Security Assessment', path: '/request-assessment'},
              ].map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => handleLink(e, item.path)}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Services */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-white tracking-wide uppercase">Our Services</h2>
            <ul className="space-y-2.5 text-sm">
              {DEPARTMENTS.map((dept) => (
                <li key={dept.slug}>
                  <a
                    href={dept.route}
                    onClick={(e) => handleLink(e, dept.route)}
                    className="hover:text-white transition-colors"
                  >
                    {dept.shortName}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-white tracking-wide uppercase">Contact</h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={`tel:${COMPANY_INFO.phoneIntl}`}
                  className="inline-flex items-start gap-2.5 text-white hover:text-[#C6A66B] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#C6A66B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{COMPANY_INFO.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${COMPANY_INFO.email}`}
                  className="inline-flex items-start gap-2.5 text-white hover:text-[#C6A66B] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#C6A66B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{COMPANY_INFO.email}</span>
                </a>
              </li>
              <li className="inline-flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C6A66B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{COMPANY_INFO.address}</span>
              </li>
              <li>
                <a
                  href={COMPANY_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-1 px-3.5 py-2 rounded-md bg-[#171C2B] border border-white/15 text-xs font-semibold text-white hover:border-[#C6A66B] transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
                  <span>WhatsApp Operations Desk</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#B8BEC9]">
          <p>© 2026 UMBRA VIP SECURITY SERVICES LIMITED. All Rights Reserved.</p>
          <div className="flex items-center gap-5">
            <a
              href="/privacy-policy"
              onClick={(e) => handleLink(e, '/privacy-policy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/terms-of-service"
              onClick={(e) => handleLink(e, '/terms-of-service')}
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
