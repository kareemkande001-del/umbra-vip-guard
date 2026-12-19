import React, {useMemo, useState} from 'react';
import {BookOpen, CheckCircle2, Download, Lock, Printer, ShieldAlert} from 'lucide-react';
import {AcademyStudyMaterial, getMaterialsForTrack} from '../data/academyStudyMaterials';
import {downloadStudyMaterialPdf} from '../data/studyMaterialPdf';

interface AcademyStudyMaterialsPanelProps {
  studentTrack?: string;
}

export const AcademyStudyMaterialsPanel: React.FC<AcademyStudyMaterialsPanelProps> = ({
  studentTrack,
}) => {
  const courseMaterials = useMemo(() => getMaterialsForTrack(studentTrack), [studentTrack]);
  const [activeId, setActiveId] = useState<string>('');

  const activeMaterial: AcademyStudyMaterial | undefined =
    courseMaterials.find((m) => m.id === activeId) ?? courseMaterials[0];

  const handleDownload = (material: AcademyStudyMaterial) => {
    // Re-verify enrolled-course authorisation before generating the PDF
    const authorised = getMaterialsForTrack(studentTrack).some((m) => m.id === material.id);
    if (!authorised) return;
    downloadStudyMaterialPdf(material);
  };

  if (!activeMaterial) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 text-center space-y-2">
        <Lock className="w-7 h-7 text-[#9D7D43] mx-auto" aria-hidden="true" />
        <h2 className="font-display font-bold text-lg text-[#171C2B]">
          No Study Materials Assigned Yet
        </h2>
        <p className="text-sm text-[#475569] max-w-md mx-auto">
          Study materials are restricted strictly to your registered course. Please contact the
          Training Academy administrator if materials for{' '}
          <span className="font-semibold text-[#171C2B]">{studentTrack || 'your course'}</span>{' '}
          have not been posted yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Course-Only PDF Download Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 print:hidden">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#475569]">
            Registered Course Library · Downloadable PDF
          </p>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#171C2B]">
            Course Study Materials
          </h2>
          {studentTrack && (
            <p className="text-sm text-[#475569] break-words">
              Enrolled Course:{' '}
              <span className="font-semibold text-[#171C2B]">{studentTrack}</span>
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleDownload(activeMaterial)}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
            <span>Download PDF</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-slate-300 bg-white text-[#171C2B] text-xs font-semibold hover:border-[#171C2B] transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print Manual</span>
          </button>
        </div>
      </div>

      <p className="inline-flex items-center gap-2 text-xs text-[#475569] print:hidden">
        <Lock className="w-3.5 h-3.5 text-[#9D7D43] shrink-0" aria-hidden="true" />
        <span>Access is limited strictly to the course you registered for.</span>
      </p>

      {/* Editorial Reader Layout (restricted to registered course only) */}
      <div
        className={`grid grid-cols-1 gap-6 items-start ${
          courseMaterials.length > 1 ? 'lg:grid-cols-12' : ''
        }`}
      >
        {courseMaterials.length > 1 && (
          <div className="lg:col-span-4 space-y-2.5 print:hidden">
            {courseMaterials.map((item) => {
              const isSelected = item.id === activeMaterial.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-[#171C2B] text-white border-[#171C2B]'
                      : 'bg-white text-[#101116] border-slate-200 hover:border-[#171C2B]'
                  }`}
                >
                  <div
                    className={`flex items-center gap-2 text-xs font-mono ${
                      isSelected ? 'text-[#C6A66B]' : 'text-[#475569]'
                    }`}
                  >
                    <span>{item.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readMinutes} min read</span>
                  </div>
                  <h3 className="font-display font-bold text-sm leading-snug">{item.title}</h3>
                </button>
              );
            })}
          </div>
        )}

        <article
          className={`${
            courseMaterials.length > 1 ? 'lg:col-span-8' : 'max-w-4xl'
          } bg-white border border-slate-200 rounded-lg p-5 sm:p-8 space-y-6 sm:space-y-7 print:border-0 print:p-0`}
        >
          <header className="space-y-2.5 pb-5 border-b border-slate-200">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#475569]">
              <BookOpen className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
              <span>{activeMaterial.code}</span>
              <span aria-hidden="true">·</span>
              <span>{activeMaterial.category}</span>
              <span aria-hidden="true">·</span>
              <span>{activeMaterial.weekLabel}</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#171C2B] tracking-tight">
              {activeMaterial.title}
            </h3>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              {activeMaterial.summary}
            </p>
          </header>

          {/* Learning Objectives */}
          <div className="space-y-2.5">
            <h4 className="font-display font-bold text-sm uppercase tracking-wider text-[#171C2B]">
              Learning Objectives
            </h4>
            <ul className="space-y-2">
              {activeMaterial.objectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2.5 text-sm text-[#334155]">
                  <CheckCircle2
                    className="w-4 h-4 text-[#C6A66B] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Structured Manual Sections */}
          <div className="space-y-6">
            {activeMaterial.sections.map((section) => (
              <section key={section.heading} className="space-y-2.5">
                <h4 className="font-display font-bold text-base sm:text-lg text-[#171C2B]">
                  {section.heading}
                </h4>
                <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                  {section.content}
                </p>
                <ul className="space-y-1.5 pl-4 list-disc text-sm text-[#334155]">
                  {section.bulletPoints.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {/* Drill Checklist */}
          <div className="p-4 sm:p-5 rounded-md bg-[#F8F9FB] border border-slate-200 space-y-2.5">
            <h4 className="font-display font-bold text-sm uppercase tracking-wider text-[#171C2B]">
              Practical Drill Checklist
            </h4>
            <ul className="space-y-2 text-sm text-[#334155]">
              {activeMaterial.drillChecklist.map((step, idx) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#9D7D43] mt-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Safety Notice */}
          <div className="p-4 rounded-md bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3 text-sm">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-semibold">Safety &amp; Compliance Notice</p>
              <p className="text-amber-900 mt-0.5 leading-relaxed">{activeMaterial.safetyNotice}</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
