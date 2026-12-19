import React, {useState} from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Network,
  Shield,
  Users,
} from 'lucide-react';
import {ORGANOGRAM_NODES, OrganogramNode} from '../data/siteData';

interface OrganogramChartProps {
  onNavigate: (path: string) => void;
  selectedId?: string;
  onSelectId?: (id: string) => void;
}

const DIRECTORATE_IDS = [
  'org-dir-ops',
  'org-dir-special',
  'org-dir-tech',
  'org-dir-admin',
] as const;

export const OrganogramChart: React.FC<OrganogramChartProps> = ({
  onNavigate,
  selectedId,
  onSelectId,
}) => {
  const [internalSelectedId, setInternalSelectedId] = useState<string>('org-md');
  const activeId = selectedId ?? internalSelectedId;

  const setActive = (id: string) => {
    setInternalSelectedId(id);
    if (onSelectId) {
      onSelectId(id);
    }
  };

  const boardNode = ORGANOGRAM_NODES.find((n) => n.id === 'org-board');
  const mdNode = ORGANOGRAM_NODES.find((n) => n.id === 'org-md');
  const directorates = DIRECTORATE_IDS.map((id) =>
    ORGANOGRAM_NODES.find((n) => n.id === id),
  ).filter((n): n is OrganogramNode => Boolean(n));

  const selectedNode =
    ORGANOGRAM_NODES.find((n) => n.id === activeId) ?? mdNode ?? ORGANOGRAM_NODES[0];

  const getDepartmentsForDirectorate = (directorateId: string) =>
    ORGANOGRAM_NODES.filter((n) => n.tier === 'department' && n.parentId === directorateId);

  return (
    <section
      id="organogram"
      className="bg-[#F8F9FB] py-16 lg:py-20 border-b border-slate-200 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
              Command Hierarchy · Corporate Governance
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B] tracking-tight">
              Company Organogram &amp; Command Structure
            </h2>
            <p className="text-base text-[#475569]">
              Every field unit, electronic monitoring desk, intelligence enquiry, and Training Academy cohort operates under a single accountable chain of command headquartered in Abuja. Select any node below to inspect its reporting line and operational mandate.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono text-[#475569] shrink-0">
            <Network className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
            <span>4 Governance Tiers · 10 Operational &amp; Academy Units</span>
          </div>
        </div>

        {/* Hierarchical Organogram Tree */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-8 lg:p-10 space-y-0">
          {/* Tier 1: Board of Directors */}
          {boardNode && (
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => setActive(boardNode.id)}
                className={`w-full max-w-md text-left p-4 sm:p-5 rounded-md border transition-colors cursor-pointer ${
                  activeId === boardNode.id
                    ? 'bg-[#101116] text-white border-[#C6A66B]'
                    : 'bg-[#171C2B] text-white border-white/15 hover:border-[#C6A66B]/70'
                }`}
              >
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
                  Tier 01 · Governance
                </p>
                <h3 className="font-display font-bold text-base sm:text-lg text-white mt-1">
                  {boardNode.title}
                </h3>
                <p className="text-xs text-[#B8BEC9] mt-1">{boardNode.leadRole}</p>
              </button>

              {/* Vertical Connector to Managing Director */}
              <div className="w-px h-7 bg-slate-300" aria-hidden="true" />
            </div>
          )}

          {/* Tier 2: Managing Director / CEO */}
          {mdNode && (
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => setActive(mdNode.id)}
                className={`w-full max-w-lg text-left p-5 rounded-md border transition-colors cursor-pointer ${
                  activeId === mdNode.id
                    ? 'bg-[#171C2B] text-white border-[#C6A66B] ring-1 ring-[#C6A66B]'
                    : 'bg-white text-[#171C2B] border-slate-300 hover:border-[#171C2B]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p
                      className={`text-[11px] font-mono uppercase tracking-[0.18em] ${
                        activeId === mdNode.id ? 'text-[#C6A66B]' : 'text-[#9D7D43]'
                      }`}
                    >
                      Tier 02 · Executive Command
                    </p>
                    <h3 className="font-display font-bold text-lg mt-1">{mdNode.title}</h3>
                    <p
                      className={`text-sm font-medium mt-1 ${
                        activeId === mdNode.id ? 'text-[#E2E6EE]' : 'text-[#334155]'
                      }`}
                    >
                      {mdNode.leadName}
                    </p>
                  </div>
                  <Shield className="w-5 h-5 text-[#C6A66B] shrink-0 mt-1" aria-hidden="true" />
                </div>
              </button>

              {/* Vertical Connector to Directorate Bus */}
              <div className="w-px h-7 bg-slate-300" aria-hidden="true" />
            </div>
          )}

          {/* Horizontal Branch Bus (Desktop) */}
          <div className="hidden lg:grid lg:grid-cols-4 gap-5">
            {directorates.map((dir, index) => (
              <div key={`bus-${dir.id}`} className="relative h-6 flex justify-center" aria-hidden="true">
                {index > 0 && (
                  <div className="absolute top-0 left-0 right-1/2 h-px bg-slate-300" />
                )}
                {index < directorates.length - 1 && (
                  <div className="absolute top-0 left-1/2 right-0 h-px bg-slate-300" />
                )}
                <div className="w-px h-full bg-slate-300" />
              </div>
            ))}
          </div>

          {/* Tier 3 & Tier 4: 4 Directorates and their Reporting Departments */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 pt-2 lg:pt-0">
            {directorates.map((dir) => {
              const childDepartments = getDepartmentsForDirectorate(dir.id);
              const isDirActive = activeId === dir.id;

              return (
                <div key={dir.id} className="flex flex-col">
                  {/* Directorate Node */}
                  <button
                    type="button"
                    onClick={() => setActive(dir.id)}
                    className={`w-full text-left p-4 rounded-md border transition-colors cursor-pointer ${
                      isDirActive
                        ? 'bg-[#171C2B] text-white border-[#C6A66B] ring-1 ring-[#C6A66B]'
                        : 'bg-[#F8F9FB] text-[#171C2B] border-slate-200 hover:border-[#171C2B]'
                    }`}
                  >
                    <p
                      className={`text-[11px] font-mono uppercase tracking-wider ${
                        isDirActive ? 'text-[#C6A66B]' : 'text-[#475569]'
                      }`}
                    >
                      Tier 03 · Directorate
                    </p>
                    <h4 className="font-display font-bold text-sm sm:text-base mt-1 leading-snug">
                      {dir.title}
                    </h4>
                    <p
                      className={`text-xs mt-1.5 ${
                        isDirActive ? 'text-[#B8BEC9]' : 'text-[#475569]'
                      }`}
                    >
                      {dir.leadName}
                    </p>
                  </button>

                  {/* Departmental Leaves */}
                  {childDepartments.length > 0 ? (
                    <div className="mt-3 pl-4 border-l border-slate-300 space-y-2.5 ml-3">
                      {childDepartments.map((dept) => {
                        const isDeptActive = activeId === dept.id;
                        return (
                          <button
                            key={dept.id}
                            type="button"
                            onClick={() => setActive(dept.id)}
                            className={`w-full text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                              isDeptActive
                                ? 'bg-[#101116] text-white border-[#C6A66B]'
                                : 'bg-white text-[#171C2B] border-slate-200 hover:border-[#C6A66B]'
                            }`}
                          >
                            <p
                              className={`text-[10px] font-mono uppercase tracking-wider ${
                                isDeptActive ? 'text-[#C6A66B]' : 'text-[#64748B]'
                              }`}
                            >
                              Operational Unit
                            </p>
                            <p className="font-display font-semibold text-sm mt-0.5 leading-snug">
                              {dept.title}
                            </p>
                            <p
                              className={`text-xs mt-1 ${
                                isDeptActive ? 'text-[#B8BEC9]' : 'text-[#64748B]'
                              }`}
                            >
                              {dept.leadName}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-3 pl-4 border-l border-slate-300 ml-3">
                      <div className="p-3.5 rounded-md border border-dashed border-slate-200 bg-[#F8F9FB] text-xs text-[#475569] space-y-1">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                          Corporate Support Functions
                        </p>
                        <p>Vetting · HR Records · Payroll · Client Compliance</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Node Command Brief Inspector */}
        {selectedNode && (
          <div className="bg-[#171C2B] text-white rounded-lg p-6 sm:p-8 border border-white/10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3">
                <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
                  Reporting Line · {selectedNode.reportingLine}
                </p>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
                  {selectedNode.title}
                </h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#B8BEC9]">
                  <span className="inline-flex items-center gap-1.5 text-white font-medium">
                    <Users className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                    {selectedNode.leadName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedNode.leadRole}</span>
                </div>
                <p className="text-sm sm:text-base text-[#E2E6EE] leading-relaxed pt-1">
                  {selectedNode.mandate}
                </p>
              </div>

              <div className="lg:col-span-5 bg-[#101116] border border-white/10 rounded-md p-5 space-y-4">
                <p className="text-xs font-mono uppercase tracking-wider text-[#C6A66B] flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Primary Responsibilities</span>
                </p>
                <ul className="space-y-2.5 text-sm text-[#E2E6EE]">
                  {selectedNode.keyFunctions.map((fn) => (
                    <li key={fn} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="w-4 h-4 text-[#C6A66B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{fn}</span>
                    </li>
                  ))}
                </ul>
                {selectedNode.route && (
                  <div className="pt-2">
                    <a
                      href={selectedNode.route}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(selectedNode.route!);
                      }}
                      className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] transition-colors"
                    >
                      <span>{selectedNode.routeLabel ?? 'Explore Unit'}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
