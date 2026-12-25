import React, {useMemo, useState} from 'react';
import {ArrowRight, ChevronDown, HelpCircle} from 'lucide-react';
import {COMPANY_INFO, FAQ_ITEMS, FaqCategory} from '../data/siteData';

type FaqFilter = 'All' | FaqCategory;

const FAQ_FILTERS: FaqFilter[] = [
  'All',
  'Security Services',
  'Vetting & Compliance',
  'Training Academy',
];

interface FaqSectionProps {
  onNavigate: (path: string) => void;
}

export const FaqSection: React.FC<FaqSectionProps> = ({onNavigate}) => {
  const [activeCategory, setActiveCategory] = useState<FaqFilter>('All');
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const visibleItems = useMemo(() => {
    if (activeCategory === 'All') {
      return FAQ_ITEMS;
    }
    return FAQ_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const handleToggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="bg-[#F8F9FB] py-16 lg:py-24 border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Header */}
          <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
                <HelpCircle className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                <span>Frequently Asked Questions</span>
              </p>
              <h2
                id="faq-heading"
                className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#171C2B]"
              >
                CLEAR ANSWERS BEFORE YOU ENGAGE
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Key details on our Abuja coverage, personnel vetting standards, specialist service divisions, and Training Academy enrolment.
              </p>
            </div>

            <div className="p-5 rounded-lg bg-white border border-slate-200 space-y-3">
              <p className="text-xs font-mono uppercase tracking-wider text-[#9D7D43] font-medium">
                Need a Specific Briefing?
              </p>
              <p className="text-sm text-[#334155] leading-relaxed">
                Speak directly with our Area 10, Garki operations desk or submit a confidential assessment request.
              </p>
              <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 pt-1">
                <a
                  href="/request-assessment"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/request-assessment');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#1F263B] transition-colors"
                >
                  <span>Request Security Assessment</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
                </a>
                <a
                  href={`tel:${COMPANY_INFO.phoneIntl}`}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-md border border-slate-300 bg-white text-[#171C2B] text-xs font-semibold font-mono tabular-nums hover:border-[#171C2B] transition-colors"
                >
                  Call {COMPANY_INFO.phoneDisplay}
                </a>
              </div>
            </div>
          </div>

          {/* Right Filterable Accordion */}
          <div className="lg:col-span-8 space-y-6">
            <div
              role="tablist"
              aria-label="Filter frequently asked questions"
              className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 border-b border-slate-200"
            >
              {FAQ_FILTERS.map((filter) => {
                const isActive = activeCategory === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveCategory(filter);
                      const firstMatch =
                        filter === 'All'
                          ? FAQ_ITEMS[0]
                          : FAQ_ITEMS.find((item) => item.category === filter);
                      setOpenId(firstMatch?.id ?? null);
                    }}
                    className={`px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 -mb-[1px] transition-colors ${
                      isActive
                        ? 'border-[#C6A66B] text-[#171C2B]'
                        : 'border-transparent text-[#64748B] hover:text-[#171C2B]'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-lg overflow-hidden">
              {visibleItems.map((item) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                const triggerId = `faq-trigger-${item.id}`;
                return (
                  <div key={item.id} className="transition-colors">
                    <button
                      id={triggerId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => handleToggle(item.id)}
                      className="w-full px-5 sm:px-6 py-5 text-left flex items-start justify-between gap-4 hover:bg-slate-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C6A66B]"
                    >
                      <div className="space-y-1 min-w-0">
                        <span className="block text-[11px] font-mono uppercase tracking-wider text-[#9D7D43]">
                          {item.category}
                        </span>
                        <span className="block font-display font-bold text-sm sm:text-base text-[#171C2B] leading-snug">
                          {item.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-[#475569] shrink-0 mt-1 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#C6A66B]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        className="px-5 sm:px-6 pb-5 pt-0 space-y-3"
                      >
                        <p className="text-sm text-[#334155] leading-relaxed max-w-3xl">
                          {item.answer}
                        </p>
                        {item.ctaLabel && item.ctaRoute && (
                          <a
                            href={item.ctaRoute}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(item.ctaRoute!);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171C2B] hover:text-[#9D7D43] transition-colors"
                          >
                            <span>{item.ctaLabel}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
