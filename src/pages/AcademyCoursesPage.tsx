import React, {useState} from 'react';
import {ArrowRight, ChevronDown} from 'lucide-react';
import {
  ACADEMY_COURSES,
  ACADEMY_COURSE_CATEGORIES,
  AcademyCourseCategory,
} from '../data/academySiteData';
import {COMPANY_INFO, PAYMENT_INSTRUCTIONS, formatNaira} from '../data/siteData';

interface AcademyCoursesPageProps {
  onNavigate: (path: string) => void;
}

export const AcademyCoursesPage: React.FC<AcademyCoursesPageProps> = ({onNavigate}) => {
  const [activeCategory, setActiveCategory] = useState<AcademyCourseCategory>('All');
  const [expandedId, setExpandedId] = useState<string | null>(ACADEMY_COURSES[0]?.id ?? null);

  const visibleCourses =
    activeCategory === 'All'
      ? ACADEMY_COURSES
      : ACADEMY_COURSES.filter((c) => c.category === activeCategory);

  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="bg-white text-[#101116]">
      {/* Header */}
      <section className="bg-[#101522] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-5">
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[#DFC28A]">
            Course Catalogue &amp; Tuition
          </p>
          <h1 className="font-display font-bold text-[clamp(2rem,4vw,3.25rem)] leading-[1.1] tracking-tight text-white max-w-3xl [text-wrap:balance]">
            Twelve Specialist Programmes Built for Operational Excellence.
          </h1>
          <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed max-w-2xl">
            Compare durations, tuition fees, learning objectives, and practical drills. Select any course to begin registration inside the Student Portal with your chosen track pre-selected.
          </p>
        </div>
      </section>

      {/* Filter Bar + Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
        <div
          className="flex items-center gap-1.5 p-1.5 bg-[#F8F9FB] border border-slate-200 rounded-lg overflow-x-auto"
          role="tablist"
          aria-label="Filter Academy courses by category"
        >
          {ACADEMY_COURSE_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                activeCategory === category
                  ? 'bg-[#171C2B] text-white'
                  : 'text-[#475569] hover:text-[#171C2B]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <p className="text-xs text-[#64748B] font-mono tabular-nums">
          Showing {visibleCourses.length} of {ACADEMY_COURSES.length} programmes
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {visibleCourses.map((course) => {
            const isExpanded = expandedId === course.id;
            return (
              <article
                key={course.id}
                className="rounded-lg border border-slate-200 bg-white overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/9] w-full bg-[#171C2B] overflow-hidden">
                  <img
                    src={course.image}
                    alt={course.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-[#9D7D43]">{course.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{course.durationLabel}</span>
                    </div>
                    <span className="font-mono font-bold text-sm text-[#171C2B] tabular-nums">
                      {formatNaira(course.feeNaira)}
                    </span>
                  </div>

                  <h2 className="font-display font-bold text-xl text-[#171C2B] leading-snug">
                    {course.title}
                  </h2>

                  <p className="text-sm text-[#475569] leading-relaxed">
                    {course.summary}
                  </p>

                  <p className="text-xs text-[#64748B]">
                    <strong className="font-semibold text-[#171C2B]">Best suited for:</strong>{' '}
                    {course.audience}
                  </p>

                  <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : course.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#171C2B] transition-colors cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide syllabus highlights' : 'View syllabus highlights'}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-150 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <a
                      href={course.enrollPath}
                      onClick={(e) => handleNav(e, course.enrollPath)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#171C2B] text-white text-xs font-bold hover:bg-[#101116] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>
                        {course.portalEnrollable ? 'Enroll in This Course' : 'View Martial Arts Programme'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  {isExpanded && (
                    <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs text-[#475569]">
                      <div className="space-y-2">
                        <h3 className="font-display font-semibold text-xs text-[#171C2B]">
                          Learning Objectives
                        </h3>
                        <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
                          {course.objectives.map((obj) => (
                            <li key={obj}>{obj}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-display font-semibold text-xs text-[#171C2B]">
                          Practical Drills
                        </h3>
                        <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
                          {course.drills.map((drill) => (
                            <li key={drill}>{drill}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Tuition & Enrollment Note */}
      <section className="bg-[#F8F9FB] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-medium tracking-wide text-[#9D7D43]">
              Tuition &amp; Payment Verification
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
              Transparent Course Fees with Verified Registration
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              {PAYMENT_INSTRUCTIONS.sortNote}
            </p>
            <p className="text-sm text-[#475569]">
              Account Name:{' '}
              <strong className="text-[#171C2B]">{PAYMENT_INSTRUCTIONS.accountName}</strong> ·
              Admissions Hotline:{' '}
              <a
                href={`tel:${COMPANY_INFO.phoneIntl}`}
                className="font-mono font-semibold text-[#171C2B] underline underline-offset-4 hover:text-[#9D7D43]"
              >
                {COMPANY_INFO.phoneDisplay}
              </a>
            </p>
          </div>
          <div className="lg:col-span-5 lg:text-right flex lg:justify-end items-center">
            <a
              href="/training-academy/portal?mode=register"
              onClick={(e) => handleNav(e, '/training-academy/portal?mode=register')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Registration Portal</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
