import React from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {CAREER_AREAS} from '../data/siteData';

interface CareersPageProps {
  onNavigate?: (path: string) => void;
}

const CAREER_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Ethical & Lawful Standards',
    detail:
      'Every officer works under clear post orders, human-rights respect, and statutory compliance across Nigeria.',
  },
  {
    icon: GraduationCap,
    title: 'Structured Academy Training',
    detail:
      'Advance from field entry to specialist certification through the UMBRA Training Academy with graded assessments.',
  },
  {
    icon: TrendingUp,
    title: 'Clear Rank Progression',
    detail:
      'Performance reviews open pathways from guard and door officer to Shift Lead, Area Supervisor, and Division Head.',
  },
  {
    icon: Award,
    title: 'Multi-Domain Exposure',
    detail:
      'Build cross-functional experience spanning physical guarding, diplomatic protocol, electronic SOC, and cyber hygiene.',
  },
] as const;

export const CareersPage: React.FC<CareersPageProps> = ({onNavigate}) => {
  const go = (e: React.MouseEvent, path: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-[#171C2B] text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
            <Briefcase className="w-4 h-4" aria-hidden="true" />
            <span>Careers &amp; Professional Growth</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight max-w-3xl">
            BUILD YOUR CAREER IN PROFESSIONAL SECURITY.
          </h1>
          <p className="text-base sm:text-lg text-[#B8BEC9] max-w-2xl leading-relaxed">
            At UMBRA VIP SECURITY SERVICES LIMITED, we cultivate long-term careers for disciplined, principled, and growth-minded professionals across ten specialist divisions.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="/recruitment"
              onClick={(e) => go(e, '/recruitment')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors"
            >
              <span>Go to Recruitment Portal</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="/training-academy"
              onClick={(e) => go(e, '/training-academy')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
              <span>Explore Training Academy</span>
            </a>
          </div>
        </div>
      </section>

      {/* Why Build a Career Here */}
      <section className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
              Culture &amp; Progression
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
              Why Build Your Career With Us
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CAREER_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="p-6 rounded-lg bg-[#F8F9FB] border border-slate-200 space-y-3"
                >
                  <div className="w-10 h-10 rounded-md bg-[#171C2B] text-[#C6A66B] flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#171C2B]">{pillar.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{pillar.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Career Pathways */}
      <section className="bg-[#F8F9FB] py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
              Career Tracks
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
              Operational &amp; Specialist Career Areas
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              Select any discipline below to view openings and submit your application on our dedicated Recruitment page.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CAREER_AREAS.map((area, idx) => (
              <a
                key={area.title}
                href={`/recruitment?role=${encodeURIComponent(area.title)}`}
                onClick={(e) => go(e, `/recruitment?role=${encodeURIComponent(area.title)}`)}
                className="group p-6 rounded-lg bg-white border border-slate-200 hover:border-[#171C2B] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="font-mono text-xs tabular-nums text-[#475569]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display font-bold text-lg text-[#171C2B] group-hover:text-[#101116]">
                    {area.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">{area.summary}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171C2B] group-hover:text-[#9D7D43]">
                  <span>Apply via Recruitment</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* CTA to Recruitment */}
      <section className="bg-[#171C2B] text-white py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display font-bold text-2xl text-white">Ready to Apply?</h2>
            <p className="text-sm text-[#B8BEC9]">
              Submit your CV, qualifications, and vetting consent directly through our Recruitment portal to receive a tracking reference.
            </p>
          </div>
          <a
            href="/recruitment"
            onClick={(e) => go(e, '/recruitment')}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open Recruitment Form</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
};
