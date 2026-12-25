import React from 'react';
import {ArrowRight, Award, BookOpen, Calendar, MapPin, Phone} from 'lucide-react';
import {
  ACADEMY_ADMISSIONS_STEPS,
  ACADEMY_COURSES,
  ACADEMY_MEDIA,
} from '../data/academySiteData';
import {COMPANY_INFO, formatNaira} from '../data/siteData';

interface AcademyHomePageProps {
  onNavigate: (path: string) => void;
}

export const AcademyHomePage: React.FC<AcademyHomePageProps> = ({onNavigate}) => {
  const featuredCourses = ACADEMY_COURSES.filter((c) => c.featured);

  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="bg-white text-[#101116]">
      {/* Hero Section */}
      <section className="relative bg-[#101522] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={ACADEMY_MEDIA.campusHero}
            alt="UMBRA Training Academy campus courtyard at golden hour in Abuja"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F1A]/95 via-[#101522]/80 to-[#101522]/45" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#DFC28A]">
              Area 10, Garki, Abuja · Security &amp; Risk Training Institute
            </p>
            <h1 className="font-display font-bold text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.08] tracking-tight text-white [text-wrap:balance]">
              Train for Real-World Security, Protection, and Command.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#CBD5E1] max-w-xl">
              Practical classroom instruction, tactical field drills, downloadable study manuals, and verified certification across twelve specialist tracks — taught by active operations leaders.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="/training-academy/courses"
                onClick={(e) => handleNav(e, '/training-academy/courses')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
              >
                <span>Explore Courses</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="/training-academy/portal"
                onClick={(e) => handleNav(e, '/training-academy/portal')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white border-b-2 border-white/40 hover:border-[#C6A66B] hover:text-[#DFC28A] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Open Student Portal</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Proof Strip */}
      <section className="bg-[#F8F9FB] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div className="space-y-1">
            <p className="font-display font-bold text-xl sm:text-2xl text-[#171C2B] tabular-nums">
              12 Tracks
            </p>
            <p className="text-xs sm:text-sm text-[#475569]">
              Guard, VIP, technical, combat &amp; life safety
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-display font-bold text-xl sm:text-2xl text-[#171C2B] tabular-nums">
              3 Days – 6 Weeks
            </p>
            <p className="text-xs sm:text-sm text-[#475569]">
              Flexible intensive &amp; diploma cohorts
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-display font-bold text-xl sm:text-2xl text-[#171C2B]">
              Abuja Campus
            </p>
            <p className="text-xs sm:text-sm text-[#475569]">
              Classroom, simulation suite &amp; field bays
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-display font-bold text-xl sm:text-2xl text-[#171C2B]">
              Verified ID &amp; Cert
            </p>
            <p className="text-xs sm:text-sm text-[#475569]">
              Digital student card &amp; completion certificate
            </p>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#9D7D43]">
              Academic Programmes
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#171C2B] [text-wrap:balance]">
              Featured Training Programmes
            </h2>
            <p className="text-base text-[#475569]">
              Built around current corporate, residential, diplomatic, and emergency-response standards across Nigeria.
            </p>
          </div>
          <a
            href="/training-academy/courses"
            onClick={(e) => handleNav(e, '/training-academy/courses')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#171C2B] border-b-2 border-[#C6A66B] pb-1 hover:text-[#9D7D43] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <span>View All 12 Courses</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {featuredCourses.map((course) => (
            <article
              key={course.id}
              className="flex flex-col rounded-lg overflow-hidden border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] w-full bg-[#171C2B] overflow-hidden">
                <img
                  src={course.image}
                  alt={course.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="flex-1 p-6 flex flex-col gap-4">
                <div className="text-xs text-[#64748B] flex flex-wrap items-center gap-2">
                  <span className="font-mono">{course.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{course.category}</span>
                </div>
                <h3 className="font-display font-bold text-xl text-[#171C2B] leading-snug">
                  {course.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed flex-1">
                  {course.summary}
                </p>
                <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
                  <div className="text-xs text-[#475569]">
                    <p className="font-mono font-bold text-sm text-[#171C2B] tabular-nums">
                      {formatNaira(course.feeNaira)}
                    </p>
                    <p className="mt-0.5">{course.durationLabel}</p>
                  </div>
                  <a
                    href={course.enrollPath}
                    onClick={(e) => handleNav(e, course.enrollPath)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171C2B] hover:text-[#9D7D43] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* About / Practical Doctrine Split */}
      <section className="bg-[#F8F9FB] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 rounded-lg overflow-hidden bg-[#171C2B] min-h-[300px]">
            <img
              src={ACADEMY_MEDIA.classroomDrill}
              alt="Trainees reviewing architectural floorplans and briefing binders inside the Academy hall"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium tracking-wide text-[#9D7D43]">
              About the Academy
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#171C2B] [text-wrap:balance]">
              Disciplined Training Backed by Active Field Command
            </h2>
            <p className="text-base text-[#475569] leading-relaxed">
              Every course is designed and supervised by experienced operations leads from UMBRA VIP Security Services Limited. Students move directly from structured theory and downloadable PDF manuals into live briefing exercises, emergency drills, and practical examinations.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2 border-t border-slate-200">
              <div className="space-y-1.5 pt-3">
                <BookOpen className="w-4 h-4 text-[#9D7D43]" aria-hidden="true" />
                <p className="font-display font-semibold text-sm text-[#171C2B]">
                  PDF Study Manuals
                </p>
                <p className="text-xs text-[#475569]">
                  Structured doctrine notes inside your portal
                </p>
              </div>
              <div className="space-y-1.5 pt-3">
                <Calendar className="w-4 h-4 text-[#9D7D43]" aria-hidden="true" />
                <p className="font-display font-semibold text-sm text-[#171C2B]">
                  Practical Drills
                </p>
                <p className="text-xs text-[#475569]">
                  Guided exercises on our Abuja training grounds
                </p>
              </div>
              <div className="space-y-1.5 pt-3">
                <Award className="w-4 h-4 text-[#9D7D43]" aria-hidden="true" />
                <p className="font-display font-semibold text-sm text-[#171C2B]">
                  Official Credentials
                </p>
                <p className="text-xs text-[#475569]">
                  Student ID card &amp; approved certificate
                </p>
              </div>
            </div>

            <div className="pt-2">
              <a
                href="/training-academy/about"
                onClick={(e) => handleNav(e, '/training-academy/about')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#171C2B] border-b-2 border-[#C6A66B] pb-1 hover:text-[#9D7D43] transition-colors"
              >
                <span>Meet Our Faculty &amp; Campus</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Admissions Process */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#9D7D43]">
            Admissions Process
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#171C2B] [text-wrap:balance]">
            Four Steps From Application to Certification
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {ACADEMY_ADMISSIONS_STEPS.map((step) => (
            <div key={step.number} className="pt-5 border-t border-slate-300 space-y-3">
              <p className="font-mono text-sm font-semibold text-[#9D7D43] tabular-nums">
                {step.number}.
              </p>
              <h3 className="font-display font-bold text-lg text-[#171C2B]">
                {step.title}
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Final Enrollment Call to Action */}
      <section className="bg-[#101522] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white [text-wrap:balance]">
              Ready to Join the Next Academy Cohort?
            </h2>
            <p className="text-base text-[#CBD5E1] leading-relaxed">
              Register online in minutes using email or Google Sign-In, or speak directly with our Abuja admissions desk for corporate group training.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                <span>Area 10, Garki, Abuja</span>
              </span>
              <a
                href={`tel:${COMPANY_INFO.phoneIntl}`}
                className="inline-flex items-center gap-1.5 font-mono tabular-nums hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                <span>{COMPANY_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <a
              href="/training-academy/portal?mode=register"
              onClick={(e) => handleNav(e, '/training-academy/portal?mode=register')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Register for Cohort</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="/training-academy/courses"
              onClick={(e) => handleNav(e, '/training-academy/courses')}
              className="inline-flex items-center px-5 py-3.5 rounded-md border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              Compare Courses
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
