import React, {useState} from 'react';
import {ArrowRight, Check} from 'lucide-react';
import {DEPARTMENTS} from '../data/siteData';
import type {DepartmentSlug} from '../data/siteData';
import {DepartmentIcon} from '../components/DepartmentIcon';
import {MediaFrame} from '../components/MediaFrame';

interface ServicesOverviewPageProps {
  onNavigate: (path: string) => void;
}

type SectorFilter = 'all' | 'corporate' | 'vip' | 'worship' | 'institutions' | 'digital';

const SECTOR_MAPPING: Record<SectorFilter, DepartmentSlug[]> = {
  all: DEPARTMENTS.map((d) => d.slug),
  corporate: [
    'physical-security',
    'electronic-security',
    'investigative-services',
    'cybersecurity',
    'event-security',
    'diplomatic-protocol',
  ],
  vip: [
    'executive-protection',
    'escort-security',
    'event-security',
    'diplomatic-protocol',
    'physical-security',
    'electronic-security',
  ],
  worship: ['place-of-worship-security', 'physical-security', 'electronic-security'],
  institutions: ['institutions', 'physical-security', 'electronic-security', 'cybersecurity'],
  digital: ['cybersecurity', 'electronic-security', 'investigative-services'],
};

export const ServicesOverviewPage: React.FC<ServicesOverviewPageProps> = ({onNavigate}) => {
  const [activeFilter, setActiveFilter] = useState<SectorFilter>('all');

  const visibleDepartments = DEPARTMENTS.filter((dept) =>
    SECTOR_MAPPING[activeFilter].includes(dept.slug),
  );

  return (
    <div>
      {/* Header */}
      <section className="bg-[#171C2B] text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
            Integrated Capabilities · 10 Specialist Divisions
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight max-w-3xl">
            Our Core Security Departments
          </h1>
          <p className="text-base sm:text-lg text-[#B8BEC9] max-w-2xl leading-relaxed">
            Every UMBRA VIP engagement draws from coordinated physical guarding, electronic surveillance, close protection, escort logistics, lawful investigations, cybersecurity, place of worship security, institutions security, event security (bouncers), and diplomatic protocol.
          </p>
        </div>
      </section>

      {/* Interactive Client Environment Filter + Grid */}
      <section className="bg-[#F8F9FB] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display font-bold text-xl text-[#171C2B]">
                Filter by Operational Environment
              </h2>
              <p className="text-sm text-[#475569]">
                Select a sector below or inspect all ten departments.
              </p>
            </div>

            <div className="flex items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-lg w-full max-w-full overflow-x-auto sm:flex-wrap sm:w-fit">
              {(
                [
                  {id: 'all', label: 'All Departments'},
                  {id: 'corporate', label: 'Corporate & Industrial'},
                  {id: 'vip', label: 'VIP & Residential'},
                  {id: 'worship', label: 'Places of Worship'},
                  {id: 'institutions', label: 'Institutions'},
                  {id: 'digital', label: 'Digital & Intelligence'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeFilter === tab.id
                      ? 'bg-[#171C2B] text-white'
                      : 'text-[#475569] hover:text-[#171C2B] hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {visibleDepartments.map((dept) => (
              <article
                key={dept.slug}
                className="bg-white rounded-lg border border-slate-200 overflow-hidden flex flex-col hover:border-[#171C2B] transition-colors"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch flex-1">
                  <div className="sm:col-span-5">
                    <MediaFrame
                      src={dept.heroImage}
                      alt={dept.imageAlt}
                      visualType={dept.visualType}
                      aspectClass="aspect-[4/3] sm:aspect-auto sm:h-full"
                      className="h-full"
                    />
                  </div>
                  <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#475569]">
                        <span className="font-mono tabular-nums">Department {dept.indexLabel}</span>
                        <DepartmentIcon slug={dept.slug} className="w-4 h-4 text-[#171C2B]" />
                      </div>
                      <h3 className="font-display font-bold text-xl text-[#171C2B]">
                        {dept.name}
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed">{dept.description}</p>
                      <ul className="grid grid-cols-1 gap-1.5 pt-1">
                        {dept.services.slice(0, 4).map((srv) => (
                          <li key={srv} className="flex items-center gap-2 text-xs text-[#334155]">
                            <Check className="w-3.5 h-3.5 text-[#C6A66B] shrink-0" aria-hidden="true" />
                            <span>{srv}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <a
                        href={dept.route}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(dept.route);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Explore Department</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
                      </a>
                      <a
                        href={`/request-assessment?service=${encodeURIComponent(dept.shortName)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/request-assessment?service=${encodeURIComponent(dept.shortName)}`);
                        }}
                        className="text-xs font-semibold text-[#171C2B] hover:text-[#9D7D43] underline underline-offset-4 whitespace-nowrap shrink-0"
                      >
                        Request Consultation
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#171C2B] text-white py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display font-bold text-2xl text-white">
              Need an Integrated Multi-Department Security Plan?
            </h2>
            <p className="text-sm text-[#B8BEC9]">
              Combine physical guarding, electronic surveillance, close protection, or cyber audits into a single coordinated assessment.
            </p>
          </div>
          <a
            href="/request-assessment"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/request-assessment');
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Request a Security Assessment</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
};
