import React, {useMemo, useState} from 'react';
import {BadgeCheck, Building2, Globe2, MapPin, Quote, Shield} from 'lucide-react';
import {CLIENT_TESTIMONIALS, TestimonialSector} from '../data/siteData';

type SectorFilter = 'All Sectors' | TestimonialSector;

const SECTOR_FILTERS: SectorFilter[] = [
  'All Sectors',
  'Corporate Clients',
  'Embassies & Diplomatic',
  'VIP Individuals',
];

function SectorIcon({sector}: {sector: TestimonialSector}) {
  if (sector === 'Corporate Clients') {
    return <Building2 className="w-4 h-4 text-[#C6A66B] shrink-0" aria-hidden="true" />;
  }
  if (sector === 'Embassies & Diplomatic') {
    return <Globe2 className="w-4 h-4 text-[#C6A66B] shrink-0" aria-hidden="true" />;
  }
  return <Shield className="w-4 h-4 text-[#C6A66B] shrink-0" aria-hidden="true" />;
}

export const TestimonialsSection: React.FC = () => {
  const [activeSector, setActiveSector] = useState<SectorFilter>('All Sectors');

  const visibleTestimonials = useMemo(() => {
    if (activeSector === 'All Sectors') {
      return CLIENT_TESTIMONIALS;
    }
    return CLIENT_TESTIMONIALS.filter((item) => item.sector === activeSector);
  }, [activeSector]);

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="bg-[#171C2B] text-white py-16 lg:py-24 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C6A66B]">
              Client Endorsements · Abuja FCT
            </p>
            <h2
              id="testimonials-heading"
              className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white"
            >
              TRUSTED BY CORPORATE, DIPLOMATIC &amp; PRIVATE PRINCIPALS
            </h2>
            <p className="text-base text-[#B8BEC9] leading-relaxed">
              Selected feedback across corporate headquarters, diplomatic missions, and private residences protected by our Abuja command teams.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter client testimonials by sector"
            className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 shrink-0"
          >
            {SECTOR_FILTERS.map((filter) => {
              const isActive = activeSector === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveSector(filter)}
                  className={`px-3.5 py-2 text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#C6A66B] text-[#DFC28A]'
                      : 'border-white/15 text-[#B8BEC9] hover:text-white hover:border-white/40'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleTestimonials.map((item) => (
            <article
              key={item.id}
              className="bg-[#1F263B] border border-white/10 rounded-lg p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors hover:border-[#C6A66B]/60"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div className="inline-flex items-center gap-2 min-w-0">
                    <SectorIcon sector={item.sector} />
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#DFC28A] truncate">
                      {item.sector}
                    </span>
                  </div>
                  <Quote
                    className="w-4 h-4 text-white/25 shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <blockquote className="text-sm sm:text-[15px] text-[#E2E6EE] leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <footer className="pt-4 border-t border-white/10 space-y-2">
                <div className="space-y-0.5">
                  <p className="font-display font-bold text-sm text-white">
                    {item.roleLabel}
                  </p>
                  <p className="text-xs text-[#B8BEC9]">
                    {item.organisationDescriptor}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono text-[#94A3B8]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#C6A66B] shrink-0" aria-hidden="true" />
                    <span>{item.district}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#C6A66B]">
                    <BadgeCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.verifiedLabel}</span>
                  </span>
                </div>

                <p className="text-[11px] text-[#94A3B8]">
                  Engagement: {item.serviceEngaged}
                </p>
              </footer>
            </article>
          ))}
        </div>

        <p className="text-xs text-[#94A3B8] border-t border-white/10 pt-5 max-w-3xl leading-relaxed">
          Note on confidentiality: Client names, mission titles, and principal identities are anonymised under non-disclosure obligations. Direct written references are made available to qualified prospective clients during formal tender review.
        </p>
      </div>
    </section>
  );
};
