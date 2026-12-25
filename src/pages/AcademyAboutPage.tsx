import React from 'react';
import {ArrowRight} from 'lucide-react';
import {ACADEMY_FACILITIES, ACADEMY_MEDIA} from '../data/academySiteData';
import {PORTAL_FOUR_WEEK_CURRICULUM, TEAM_MEMBERS} from '../data/siteData';

interface AcademyAboutPageProps {
  onNavigate: (path: string) => void;
}

export const AcademyAboutPage: React.FC<AcademyAboutPageProps> = ({onNavigate}) => {
  const faculty = TEAM_MEMBERS.filter((m) =>
    ['team-head-academy', 'team-md', 'team-dir-ops', 'team-head-protection'].includes(m.id),
  );

  // Put Head of Academy first on the school faculty grid
  const orderedFaculty = [...faculty].sort((a, b) => {
    if (a.id === 'team-head-academy') return -1;
    if (b.id === 'team-head-academy') return 1;
    return 0;
  });

  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="bg-white text-[#101116]">
      {/* Header Band */}
      <section className="bg-[#101522] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-5">
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[#DFC28A]">
            About UMBRA Training Academy
          </p>
          <h1 className="font-display font-bold text-[clamp(2rem,4vw,3.25rem)] leading-[1.1] tracking-tight text-white max-w-3xl [text-wrap:balance]">
            Building Disciplined, Field-Ready Security Professionals in Abuja.
          </h1>
          <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-2xl">
            Founded as the dedicated training school of UMBRA VIP Security Services Limited, our Academy prepares recruits, corporate teams, protocol officers, and tactical specialists to operate lawfully, calmly, and decisively.
          </p>
        </div>
      </section>

      {/* Mission & Field Training Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
        <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
          <h2 className="font-display font-bold text-3xl tracking-tight text-[#171C2B] [text-wrap:balance]">
            Our Mandate &amp; Training Standards
          </h2>
          <p className="text-base text-[#475569] leading-relaxed">
            Private security requires far more than uniform presence. Trainees at UMBRA Training Academy learn statutory boundaries, ethical conduct, proportionate response, medical readiness, and clear written reporting before ever stepping onto a live post.
          </p>
          <p className="text-base text-[#475569] leading-relaxed">
            We run open individual cohorts as well as custom corporate workshops for banks, embassies, residential estates, schools, hospitals, and event venues across the Federal Capital Territory and nationwide.
          </p>
          <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-200">
            <div>
              <p className="font-display font-bold text-lg text-[#171C2B]">Hands-On First</p>
              <p className="text-sm text-[#475569] mt-1">
                Every written module is paired with practical role-play, field drills, or equipment labs.
              </p>
            </div>
            <div>
              <p className="font-display font-bold text-lg text-[#171C2B]">Verified Output</p>
              <p className="text-sm text-[#475569] mt-1">
                Certificates are issued only after verified tuition, attendance, and examination review.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-lg overflow-hidden bg-[#171C2B] min-h-[320px]">
          <img
            src={ACADEMY_MEDIA.fieldTraining}
            alt="Security trainees completing structured first-aid and agility drills at the Academy courtyard"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </section>

      {/* Campus Facilities */}
      <section className="bg-[#F8F9FB] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium tracking-wide text-[#9D7D43]">
              Campus &amp; Facilities
            </p>
            <h2 className="font-display font-bold text-3xl tracking-tight text-[#171C2B] [text-wrap:balance]">
              Purpose-Built Learning Spaces in Area 10, Garki
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
            {ACADEMY_FACILITIES.map((facility) => (
              <div key={facility.number} className="pt-5 border-t border-slate-300 space-y-2">
                <p className="font-mono text-sm font-semibold text-[#9D7D43] tabular-nums">
                  {facility.number}.
                </p>
                <h3 className="font-display font-bold text-xl text-[#171C2B]">
                  {facility.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  {facility.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Four-Phase Curriculum Structure */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#9D7D43]">
            Academic Framework
          </p>
          <h2 className="font-display font-bold text-3xl tracking-tight text-[#171C2B] [text-wrap:balance]">
            How Every Academy Programme Is Structured
          </h2>
          <p className="text-base text-[#475569]">
            Intensive short courses compress these milestones into 3–5 days, while core and specialist tracks run across 2 to 6 weeks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PORTAL_FOUR_WEEK_CURRICULUM.map((phase) => (
            <div
              key={phase.code}
              className="p-6 rounded-lg border border-slate-200 bg-white space-y-3"
            >
              <div className="text-xs text-[#64748B] flex items-center gap-2 font-mono">
                <span>{phase.code}</span>
                <span aria-hidden="true">·</span>
                <span>{phase.dateLabel}</span>
              </div>
              <h3 className="font-display font-bold text-base text-[#171C2B] leading-snug">
                {phase.titleSuffix}
              </h3>
              <p className="text-xs text-[#475569] leading-relaxed pt-2 border-t border-slate-100">
                {phase.venue}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Faculty & Leadership */}
      <section className="bg-[#F8F9FB] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#9D7D43]">
                Academy Leadership
              </p>
              <h2 className="font-display font-bold text-3xl tracking-tight text-[#171C2B] [text-wrap:balance]">
                Command Faculty &amp; Oversight
              </h2>
            </div>
            <a
              href="/training-academy/courses"
              onClick={(e) => handleNav(e, '/training-academy/courses')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#171C2B] border-b-2 border-[#C6A66B] pb-1 hover:text-[#9D7D43] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <span>Browse Courses</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
            {orderedFaculty.map((member) => (
              <article
                key={member.id}
                className="flex flex-col rounded-lg overflow-hidden border border-slate-200 bg-white"
              >
                <div className="aspect-[3/4] w-full bg-[#171C2B] overflow-hidden">
                  <img
                    src={member.image}
                    alt={member.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col gap-2">
                  <h3 className="font-display font-bold text-base text-[#171C2B]">
                    {member.name}
                  </h3>
                  <p className="text-xs font-medium text-[#9D7D43]">{member.role}</p>
                  <p className="text-xs text-[#475569] leading-relaxed pt-1 flex-1">
                    {member.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
