import React, {useState} from 'react';
import {ArrowRight, Building2, Eye, Scale, ShieldCheck, Target} from 'lucide-react';
import {COMPANY_INFO, CORE_VALUES, HERO_IMAGES} from '../data/siteData';
import {OrganogramChart} from '../components/OrganogramChart';
import {TeamSection} from '../components/TeamSection';
import {UmbraLogo} from '../components/UmbraLogo';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({onNavigate}) => {
  const [selectedOrgNodeId, setSelectedOrgNodeId] = useState<string>('org-md');

  const handleInspectOrganogram = (organogramNodeId: string) => {
    setSelectedOrgNodeId(organogramNodeId);
    const el = document.getElementById('organogram');
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-[#171C2B] text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
                Corporate Profile · Abuja, Nigeria
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white">
                {COMPANY_INFO.legalName}
              </h1>
              <p className="text-base sm:text-lg text-[#B8BEC9] leading-relaxed">
                An Integrated Security and Risk Management Company established to protect lives, property, information, and institutional operations through disciplined personnel, modern technology, and ethical governance.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href="/about#leadership"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('leadership')?.scrollIntoView({behavior: 'smooth'});
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] transition-colors"
                >
                  <span>Leadership Team</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a
                  href="/about#organogram"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('organogram')?.scrollIntoView({behavior: 'smooth'});
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-white/25 text-white text-xs font-semibold hover:bg-white/10 transition-colors"
                >
                  <span>Company Organogram</span>
                </a>
              </div>
            </div>
            <div className="lg:col-span-5 flex lg:justify-end">
              <div className="p-8 rounded-lg bg-[#101116] border border-white/10 w-full max-w-md space-y-4">
                <UmbraLogo variant="dark" size="md" showWordmark showSubmark />
                <p className="text-xs font-mono tracking-[0.2em] uppercase text-[#C6A66B]">
                  {COMPANY_INFO.tagline}
                </p>
                <p className="text-sm text-[#B8BEC9] leading-relaxed">
                  Headquartered in Area 10, Garki, Abuja, serving private individuals, corporate enterprises, educational and religious institutions, and government contractors.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Who We Are */}
      <section className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
                Who We Are
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B] tracking-tight">
                Integrated Security Built on Structure, Intelligence &amp; Training
              </h2>
              <div className="space-y-4 text-base text-[#334155] leading-relaxed">
                <p>
                  UMBRA VIP SECURITY SERVICES LIMITED is an Integrated Security and Risk Management Company established to provide comprehensive physical, electronic, protective, investigative, cybersecurity and security-training solutions.
                </p>
                <p>
                  The company serves individuals, businesses, institutions, religious organisations, government contractors and corporate clients.
                </p>
                <p>
                  Our approach combines professional security personnel, modern technology, intelligence-led operations, structured management systems and continuous training to provide effective security solutions.
                </p>
              </div>
              <div className="pt-2 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-medium text-[#171C2B]">
                {[
                  'Private Individuals',
                  'Corporate Clients',
                  'Businesses',
                  'Institutions',
                  'Religious Organisations',
                  'Government Contractors',
                ].map((sector) => (
                  <div
                    key={sector}
                    className="px-3 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-200 flex items-center gap-2"
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#C6A66B] shrink-0" aria-hidden="true" />
                    <span>{sector}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] rounded-lg overflow-hidden border border-slate-200 bg-[#171C2B]">
                <img
                  src={HERO_IMAGES.command}
                  alt="UMBRA VIP executive headquarters operations at twilight"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="bg-[#F8F9FB] py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="p-8 rounded-lg bg-[#171C2B] text-white space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>Our Vision</span>
            </div>
            <p className="text-lg sm:text-xl font-medium leading-relaxed text-white">
              &ldquo;To become a highly professional, technology-driven and trusted security company providing integrated security and protection solutions across Nigeria.&rdquo;
            </p>
          </div>

          <div className="p-8 rounded-lg bg-white border border-slate-200 text-[#101116] space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#171C2B]">
              <Target className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
              <span>Our Mission</span>
            </div>
            <p className="text-lg sm:text-xl font-medium leading-relaxed text-[#334155]">
              &ldquo;To protect lives, property, information and business operations through professionally trained personnel, modern security technology, intelligence-led operations and strict ethical standards.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Leadership & Management Team */}
      <TeamSection
        onNavigate={onNavigate}
        onInspectOrganogram={handleInspectOrganogram}
      />

      {/* Company Organogram */}
      <OrganogramChart
        onNavigate={onNavigate}
        selectedId={selectedOrgNodeId}
        onSelectId={setSelectedOrgNodeId}
      />

      {/* Core Values (10 Values) */}
      <section className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
              Ethical Foundation
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B] tracking-tight">
              Our Ten Core Values
            </h2>
            <p className="text-base text-[#475569]">
              Every officer, supervisor, technician, investigator, and executive protection specialist is held accountable to these ten principles.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {CORE_VALUES.map((val) => (
              <div
                key={val.number}
                className="p-6 rounded-lg bg-[#F8F9FB] border border-slate-200 space-y-2.5"
              >
                <span className="block font-mono text-xs tabular-nums text-[#9D7D43] font-medium">
                  {val.number}
                </span>
                <h3 className="font-display font-bold text-base text-[#171C2B]">{val.name}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{val.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OUR COMMITMENT + Verified Regulatory Placeholder */}
      <section className="bg-[#171C2B] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
              <Scale className="w-4 h-4" aria-hidden="true" />
              <span>Governance &amp; Standards</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              OUR COMMITMENT
            </h2>
            <p className="text-base text-[#E2E6EE] leading-relaxed">
              UMBRA VIP SECURITY SERVICES LIMITED is committed to professional conduct, lawful operations under the laws of the Federal Republic of Nigeria, strict client confidentiality, continuous improvement, and responsible security service delivery.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                'Compliance with applicable Nigerian laws and statutory requirements',
                'Respect for human rights and proportionate security conduct',
                'Strict protection of client confidentiality and personal data',
                'Workplace safety, supervision, and continuous personnel development',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-sm text-[#B8BEC9]">
                  <ShieldCheck className="w-4 h-4 text-[#C6A66B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Transparent Placeholder for Verified Registration / Licence Details */}
          <div className="lg:col-span-5 p-6 sm:p-8 rounded-lg bg-[#101116] border border-white/15 space-y-4">
            <p className="text-xs font-mono uppercase tracking-wider text-[#C6A66B]">
              Corporate &amp; Regulatory Records (To Be Completed Upon Verification)
            </p>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4 py-2 border-b border-white/10">
                <dt className="text-[#B8BEC9]">Corporate Entity</dt>
                <dd className="text-white font-medium text-right">{COMPANY_INFO.legalName}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2 border-b border-white/10">
                <dt className="text-[#B8BEC9]">CAC Registration No.</dt>
                <dd className="text-[#B8BEC9] font-mono text-right">[Insert Verified RC Number]</dd>
              </div>
              <div className="flex justify-between gap-4 py-2 border-b border-white/10">
                <dt className="text-[#B8BEC9]">Regulatory Licence Ref.</dt>
                <dd className="text-[#B8BEC9] font-mono text-right">[Insert Verified Licence Ref.]</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[#B8BEC9]">Headquarters</dt>
                <dd className="text-white text-right">Area 10, Garki, Abuja</dd>
              </div>
            </dl>
            <div className="pt-2">
              <a
                href="/request-assessment"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/request-assessment');
                }}
                className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors"
              >
                <span>Request a Security Assessment</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
