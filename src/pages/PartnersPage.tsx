import React from 'react';
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Handshake,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {COMPANY_INFO} from '../data/siteData';

interface PartnersPageProps {
  onNavigate: (path: string) => void;
  context?: 'academy' | 'main';
}

const PARTNER_SECTORS = [
  {
    code: '01',
    title: 'Diplomatic & International Missions',
    detail:
      'Protocol-aligned personnel vetting, access-control standards, and discreet close-protection readiness tailored for diplomatic communities in Abuja.',
  },
  {
    code: '02',
    title: 'Corporate Enterprises & Financial Institutions',
    detail:
      'Custom manned-guarding benchmarks, SOC monitoring coordination, and executive risk-awareness workshops for offices, branches, and headquarters.',
  },
  {
    code: '03',
    title: 'Educational & Healthcare Institutions',
    detail:
      'Campus safeguarding regimes, emergency evacuation drills, visitor screening protocols, and life-safety training for staff and security teams.',
  },
  {
    code: '04',
    title: 'Residential Estates & Hospitality',
    detail:
      'Integrated gatehouse procedures, night-patrol supervision, electronic surveillance design, and courteous resident/guest security operations.',
  },
  {
    code: '05',
    title: 'Event Organisers & Venues',
    detail:
      'Crowd-flow planning, VIP accreditation zoning, perimeter coordination, and rapid incident escalation for conferences, summits, and ceremonies.',
  },
  {
    code: '06',
    title: 'Faith-Based & Civic Organisations',
    detail:
      'Calm, welcoming congregation safety teams trained in situational awareness, medical first response, and orderly emergency evacuation.',
  },
] as const;

const PARTNERSHIP_MODELS = [
  {
    icon: GraduationCap,
    title: 'Corporate & Institutional Training Cohorts',
    detail:
      'Enrol your internal security officers, facility supervisors, or front-desk teams in tailored Academy programmes covering guarding, VIP protocol, electronic systems, and first aid.',
  },
  {
    icon: ShieldCheck,
    title: 'Technical Systems & Equipment Supply',
    detail:
      'Coordinate site-ready CCTV, access control, radio communications, screening devices, and trauma kits through our Area 10 Security Store and technical engineering desk.',
  },
  {
    icon: Users,
    title: 'Joint Operational Readiness & Staffing',
    detail:
      'Work directly with our operations leadership to align post orders, contingency drills, relief coverage, and ongoing supervisory audits across single or multi-site operations.',
  },
  {
    icon: Building2,
    title: 'Advisory & Risk-Assessment Collaboration',
    detail:
      'Partner with our investigative, physical-security, and cyber-awareness specialists for structured facility assessments and executive briefings.',
  },
] as const;

export const PartnersPage: React.FC<PartnersPageProps> = ({
  onNavigate,
  context = 'main',
}) => {
  const isAcademy = context === 'academy';
  const primaryCtaPath = isAcademy ? '/training-academy/courses' : '/request-assessment';
  const primaryCtaLabel = isAcademy ? 'Explore Academy Courses' : 'Request an Assessment';

  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="bg-white text-[#101116]">
      {/* Header Band */}
      <section className="bg-[#101522] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#DFC28A]">
            <Handshake className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
            <span>
              {isAcademy
                ? 'UMBRA Training Academy · Institutional Partners'
                : 'UMBRA VIP Security · Our Partners'}
            </span>
          </div>
          <h1 className="font-display font-bold text-[clamp(2rem,4vw,3.25rem)] leading-[1.1] tracking-tight text-white max-w-3xl [text-wrap:balance]">
            Trusted Collaboration Across Sectors Requiring Disciplined Protection.
          </h1>
          <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-2xl">
            We partner with organisations, facilities, and institutional leaders across Abuja and Nigeria to raise operational readiness, train personnel, and deliver accountable security standards.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <a
              href="/contact"
              onClick={(e) => handleNav(e, '/contact')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Discuss a Partnership</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={primaryCtaPath}
              onClick={(e) => handleNav(e, primaryCtaPath)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{primaryCtaLabel}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Confidentiality Notice Strip */}
      <section className="bg-[#F8F9FB] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3 max-w-3xl">
            <ShieldCheck
              className="w-5 h-5 text-[#9D7D43] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-sm text-[#334155] leading-relaxed">
              <strong className="font-semibold text-[#171C2B]">
                Confidentiality Policy:
              </strong>{' '}
              In line with our non-disclosure commitments, partner organisation names, logos, and site details are published solely upon explicit written authorisation. Verified references are available privately to qualified institutional enquiries.
            </p>
          </div>
          <a
            href="/contact"
            onClick={(e) => handleNav(e, '/contact')}
            className="text-sm font-semibold text-[#171C2B] border-b-2 border-[#C6A66B] pb-0.5 hover:text-[#9D7D43] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            Request References
          </a>
        </div>
      </section>

      {/* Partnership Models */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#9D7D43]">
            How We Collaborate
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#171C2B] [text-wrap:balance]">
            Structured Partnership Pathways
          </h2>
          <p className="text-base text-[#475569]">
            Whether you need cohort-based staff training, technical equipment support, or long-term operational alignment, engagements follow documented standards and clear points of contact.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {PARTNERSHIP_MODELS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-7 rounded-lg border border-slate-200 bg-white space-y-3"
              >
                <div className="w-10 h-10 rounded-md bg-[#171C2B] flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#C6A66B]" aria-hidden="true" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#171C2B]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Partner Sectors */}
      <section className="bg-[#F8F9FB] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium tracking-wide text-[#9D7D43]">
              Sectors Served
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#171C2B] [text-wrap:balance]">
              Organisations &amp; Communities We Support
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
            {PARTNER_SECTORS.map((sector) => (
              <div
                key={sector.code}
                className="pt-5 border-t border-slate-300 space-y-2"
              >
                <p className="font-mono text-sm font-semibold text-[#9D7D43] tabular-nums">
                  {sector.code}.
                </p>
                <h3 className="font-display font-bold text-lg text-[#171C2B]">
                  {sector.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {sector.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Become a Partner CTA */}
      <section className="bg-[#101522] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white [text-wrap:balance]">
              Partner With {COMPANY_INFO.legalName}
            </h2>
            <p className="text-base text-[#CBD5E1] leading-relaxed">
              Reach our Abuja management desk directly to discuss institutional training agreements, supplier collaboration, or multi-site security partnerships.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                <span>{COMPANY_INFO.address}</span>
              </span>
              <a
                href={`tel:${COMPANY_INFO.phoneIntl}`}
                className="inline-flex items-center gap-1.5 font-mono tabular-nums hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                <span>{COMPANY_INFO.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                <span>{COMPANY_INFO.email}</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <a
              href="/contact"
              onClick={(e) => handleNav(e, '/contact')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Contact Partnerships Desk</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            {isAcademy && (
              <a
                href="/training-academy/portal?mode=register"
                onClick={(e) =>
                  handleNav(e, '/training-academy/portal?mode=register')
                }
                className="inline-flex items-center px-5 py-3.5 rounded-md border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
              >
                Register a Cohort
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
