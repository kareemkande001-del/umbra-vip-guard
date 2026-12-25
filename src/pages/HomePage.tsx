import React from 'react';
import {ArrowRight, CheckCircle2, Eye, GraduationCap, Target} from 'lucide-react';
import {
  CAPABILITY_HIGHLIGHTS,
  COMPANY_INFO,
  DEPARTMENTS,
  HERO_IMAGES,
  TEAM_MEMBERS,
  WHY_PARTNER_POINTS,
} from '../data/siteData';
import {DepartmentIcon} from '../components/DepartmentIcon';
import {FaqSection} from '../components/FaqSection';
import {MediaFrame} from '../components/MediaFrame';
import {TestimonialsSection} from '../components/TestimonialsSection';
import {UmbraLogo} from '../components/UmbraLogo';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({onNavigate}) => {
  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#171C2B] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGES.command}
            alt="UMBRA VIP SECURITY SERVICES LIMITED executive operations in Abuja"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F131E] via-[#171C2B]/92 to-[#171C2B]/70" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-3xl space-y-6">
            <UmbraLogo variant="dark" size="lg" showWordmark showSubmark />

            <div className="space-y-4 pt-2">
              <p className="text-xs sm:text-sm font-mono uppercase tracking-[0.2em] text-[#C6A66B]">
                Abuja, Nigeria · {COMPANY_INFO.tagline}
              </p>
              <h1 className="font-display font-extrabold text-[clamp(2rem,4vw,3.5rem)] leading-[1.1] tracking-tight text-white">
                YOUR SECURITY. OUR PRIORITY. YOUR PEACE OF MIND.
              </h1>
              <p className="text-lg sm:text-xl font-medium text-[#E2E6EE]">
                Integrated Security. Intelligent Protection. Uncompromising Professionalism.
              </p>
              <p className="text-base text-[#B8BEC9] leading-relaxed max-w-2xl">
                UMBRA VIP SECURITY SERVICES LIMITED delivers integrated security and risk-management solutions designed to protect lives, property, information and business operations.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-2">
              <a
                href="/request-assessment"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/request-assessment');
                }}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors sm:whitespace-nowrap shrink-0 text-center"
              >
                <span>Request a Security Assessment</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href="/services"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/services');
                }}
                className="inline-flex w-full sm:w-auto items-center justify-center px-5 sm:px-6 py-3.5 rounded-md border border-white/30 bg-[#101116]/60 text-white text-sm font-semibold hover:bg-white hover:text-[#171C2B] transition-colors sm:whitespace-nowrap shrink-0 text-center"
              >
                Explore Our Services
              </a>
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
                className="inline-flex w-full sm:w-auto items-center justify-center px-5 py-3.5 rounded-md text-sm font-semibold text-[#B8BEC9] hover:text-white underline underline-offset-4 transition-colors sm:whitespace-nowrap shrink-0 text-center"
              >
                Contact Our Team
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST AND CAPABILITY SECTION */}
      <section className="bg-white py-16 lg:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
                Integrated Operational Doctrine
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-[#171C2B] tracking-tight leading-tight">
                PROTECTION BEYOND CONVENTIONAL SECURITY.
              </h2>
              <p className="text-base text-[#334155] leading-relaxed">
                We combine professionally trained personnel, modern security technology, intelligence-led operations and disciplined security management to deliver comprehensive protection solutions.
              </p>
              <div className="pt-2">
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/about');
                  }}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#171C2B] hover:text-[#9D7D43] transition-colors"
                >
                  <span>Read about our governance and core values</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CAPABILITY_HIGHLIGHTS.map((cap, idx) => (
                <a
                  key={cap.title}
                  href={cap.route}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(cap.route);
                  }}
                  className="group p-6 rounded-lg bg-[#F8F9FB] border border-slate-200 hover:border-[#171C2B] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono tabular-nums text-[#475569]">
                        0{idx + 1}
                      </span>
                      <ArrowRight
                        className="w-4 h-4 text-[#475569] group-hover:text-[#171C2B] group-hover:translate-x-0.5 transition-transform"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#171C2B] mb-2">
                      {cap.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">{cap.detail}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. SERVICES OVERVIEW — ALL EIGHT DEPARTMENTS */}
      <section className="bg-[#F8F9FB] py-16 lg:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
                Core Security Departments &amp; Portal
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-[#171C2B] tracking-tight">
                Comprehensive Protection Across Physical, Protective &amp; Digital Domains
              </h2>
            </div>
            <a
              href="/services"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/services');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#171C2B] text-sm font-semibold text-[#171C2B] hover:bg-[#171C2B] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start"
            >
              <span>View Full Services Directory</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {DEPARTMENTS.map((dept) => (
              <article
                key={dept.slug}
                className="bg-white rounded-lg border border-slate-200 overflow-hidden flex flex-col hover:border-[#171C2B] transition-colors"
              >
                <MediaFrame
                  src={dept.heroImage}
                  alt={dept.imageAlt}
                  visualType={dept.visualType}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#475569]">
                      <span className="font-mono tabular-nums">Department {dept.indexLabel}</span>
                      <DepartmentIcon slug={dept.slug} className="w-4 h-4 text-[#171C2B]" />
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#171C2B] leading-snug">
                      {dept.name}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {dept.overviewSummary}
                    </p>
                  </div>

                  <a
                    href={dept.route}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(dept.route);
                    }}
                    className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] transition-colors"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}

            <article className="bg-white rounded-lg border border-slate-200 overflow-hidden flex flex-col hover:border-[#171C2B] transition-colors">
              <MediaFrame
                src={HERO_IMAGES.portal}
                alt="UMBRA VIP Training Academy classroom and operations suite"
                visualType="photo"
                aspectClass="aspect-[4/3]"
              />
              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#475569]">
                    <span className="font-mono tabular-nums">3 Days – 6 Weeks</span>
                    <GraduationCap className="w-4 h-4 text-[#171C2B]" aria-hidden="true" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#171C2B] leading-snug">
                    Training Academy
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Structured security courses including Unarmed Combat, Obstacle, First Aid, and Fire Training with study guides, student ID cards, and approved certificates.
                  </p>
                </div>

                <a
                  href="/training-academy"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/training-academy');
                  }}
                  className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] transition-colors"
                >
                  <span>Open Training Academy</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE UMBRA? */}
      <section className="bg-[#171C2B] text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
              Operational Advantage
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white">
              WHY PARTNER WITH UMBRA VIP SECURITY?
            </h2>
            <p className="text-base text-[#B8BEC9]">
              Built for individuals, corporate organisations, institutions, religious centres, and government contractors across Nigeria.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_PARTNER_POINTS.map((item) => (
              <div
                key={item.number}
                className="p-6 rounded-lg bg-[#1F263B]/70 border border-white/10 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tabular-nums text-[#C6A66B]">
                    {item.number}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                </div>
                <h3 className="font-display font-bold text-base text-white capitalize">
                  {item.title}
                </h3>
                <p className="text-sm text-[#B8BEC9] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4B. LEADERSHIP & ORGANISATIONAL STRUCTURE */}
      <section className="bg-[#F8F9FB] py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
                Command Leadership &amp; Governance
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-[#171C2B]">
                ACCOUNTABLE EXECUTIVE LEADERSHIP
              </h2>
              <p className="text-base text-[#475569]">
                Experienced military, field operations, technical engineering, investigative, and cybersecurity leaders directing an integrated 4-tier corporate command structure.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="/about#organogram"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/about#organogram');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#1F263B] transition-colors whitespace-nowrap"
              >
                <span>View Company Organogram</span>
                <ArrowRight className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
              </a>
              <a
                href="/about#leadership"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/about#leadership');
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-slate-300 bg-white text-[#171C2B] text-xs font-semibold hover:border-[#171C2B] transition-colors whitespace-nowrap"
              >
                <span>Full Management Team</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {[TEAM_MEMBERS[0], TEAM_MEMBERS[1], TEAM_MEMBERS[5]]
              .filter(Boolean)
              .map((exec) => (
                <article
                  key={exec.id}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-square w-full bg-[#171C2B] overflow-hidden">
                      <img
                        src={exec.image}
                        alt={exec.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="p-6 space-y-1.5">
                      <p className="text-xs font-mono uppercase tracking-wider text-[#9D7D43] font-medium">
                        {exec.role}
                      </p>
                      <h3 className="font-display font-bold text-lg text-[#171C2B]">
                        {exec.name}
                      </h3>
                      <p className="text-sm text-[#475569]">{exec.division}</p>
                    </div>
                  </div>
                </article>
              ))}
          </div>
        </div>
      </section>

      {/* 5. OUR VISION AND MISSION */}
      <section className="bg-white py-16 lg:py-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            <div className="p-8 sm:p-10 rounded-lg bg-[#171C2B] text-white flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>Our Vision</span>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl leading-snug text-white">
                  Setting the Benchmark for Integrated Protection in Nigeria
                </h2>
              </div>
              <p className="text-base sm:text-lg text-[#E2E6EE] leading-relaxed">
                &ldquo;To become a highly professional, technology-driven and trusted security company providing integrated security and protection solutions across Nigeria.&rdquo;
              </p>
            </div>

            <div className="p-8 sm:p-10 rounded-lg bg-[#F8F9FB] border border-slate-200 text-[#101116] flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#171C2B]">
                  <Target className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                  <span>Our Mission</span>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl leading-snug text-[#171C2B]">
                  Disciplined People, Modern Systems, Ethical Execution
                </h2>
              </div>
              <p className="text-base sm:text-lg text-[#334155] leading-relaxed">
                &ldquo;To protect lives, property, information and business operations through professionally trained personnel, modern security technology, intelligence-led operations and strict ethical standards.&rdquo;
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5B. VERIFIED CLIENT TESTIMONIALS */}
      <TestimonialsSection />

      {/* 5C. FREQUENTLY ASKED QUESTIONS */}
      <FaqSection onNavigate={onNavigate} />

      {/* 6. CALL TO ACTION */}
      <section className="bg-[#101116] text-white py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C6A66B]">
            Abuja Headquarters · Nationwide Operations
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight text-white">
            LET US HELP YOU PROTECT WHAT MATTERS.
          </h2>
          <p className="text-base sm:text-lg text-[#B8BEC9] max-w-2xl mx-auto leading-relaxed">
            Whether you require corporate security, residential protection, executive protection, security technology or specialist risk-management services, UMBRA VIP SECURITY SERVICES LIMITED is ready to discuss your requirements.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3.5 sm:gap-4">
            <a
              href="/request-assessment"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/request-assessment');
              }}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 sm:px-7 py-4 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold tracking-wide hover:bg-[#DFC28A] transition-colors sm:whitespace-nowrap shrink-0 text-center"
            >
              <span>REQUEST A SECURITY ASSESSMENT</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
            <a
              href={`tel:${COMPANY_INFO.phoneIntl}`}
              className="inline-flex w-full sm:w-auto items-center justify-center px-5 sm:px-6 py-4 rounded-md border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors sm:whitespace-nowrap shrink-0 font-mono tabular-nums text-center"
            >
              Call {COMPANY_INFO.phoneDisplay}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
