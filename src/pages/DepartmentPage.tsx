import React from 'react';
import {ArrowLeft, ArrowRight, CheckCircle2, ShieldAlert} from 'lucide-react';
import {DEPARTMENTS} from '../data/siteData';
import type {DepartmentDetail} from '../data/siteData';
import {DepartmentIcon} from '../components/DepartmentIcon';
import {MediaFrame} from '../components/MediaFrame';

interface DepartmentPageProps {
  department: DepartmentDetail;
  onNavigate: (path: string) => void;
}

export const DepartmentPage: React.FC<DepartmentPageProps> = ({department, onNavigate}) => {
  const otherDepartments = DEPARTMENTS.filter((d) => d.slug !== department.slug).slice(0, 3);

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-[#171C2B] text-white py-14 lg:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <a
              href="/services"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/services');
              }}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#B8BEC9] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All Security Departments</span>
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <div className="inline-flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
                <DepartmentIcon slug={department.slug} className="w-4 h-4" />
                <span>Department {department.indexLabel}</span>
              </div>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white">
                {department.name}
              </h1>
              <p className="text-lg font-medium text-[#E2E6EE]">{department.tagline}</p>
              <p className="text-base text-[#B8BEC9] leading-relaxed">{department.description}</p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-2">
                <a
                  href="/request-assessment"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/request-assessment');
                  }}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors sm:whitespace-nowrap shrink-0 text-center"
                >
                  <span>Request a Consultation</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact');
                  }}
                  className="inline-flex w-full sm:w-auto items-center justify-center px-5 py-3.5 rounded-md border border-white/25 text-white text-sm font-semibold hover:bg-white hover:text-[#171C2B] transition-colors sm:whitespace-nowrap shrink-0 text-center"
                >
                  Contact Operations Desk
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <MediaFrame
                src={department.heroImage}
                alt={department.imageAlt}
                visualType={department.visualType}
                aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full"
                className="rounded-lg border border-white/15 h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Service List + Target Clients (if Worship Security) */}
      <section className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
                Scope of Operations
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B] tracking-tight">
                Core Services Delivered
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                Every service line under {department.name} is delivered with documented procedures, clear supervision, and strict confidentiality.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {department.services.map((service, idx) => (
                <div
                  key={service}
                  className="p-4 rounded-lg bg-[#F8F9FB] border border-slate-200 flex items-start gap-3"
                >
                  <span className="font-mono text-xs tabular-nums text-[#9D7D43] pt-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-semibold text-[#171C2B]">{service}</span>
                </div>
              ))}
            </div>
          </div>

          {department.targetClients && (
            <div className="pt-8 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 space-y-2">
                <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
                  Specialist Coverage
                </p>
                <h3 className="font-display font-bold text-xl text-[#171C2B]">
                  Environments &amp; Gatherings Served
                </h3>
              </div>
              <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {department.targetClients.map((client) => (
                  <div
                    key={client}
                    className="px-4 py-3 rounded-md bg-[#171C2B] text-white text-sm font-medium flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#C6A66B] shrink-0" aria-hidden="true" />
                    <span>{client}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Specialized Section (SOC Technology / Ethics & Law / Digital Protection / Safe Worship) */}
      {department.specialSection && (
        <section className="bg-[#171C2B] text-white py-16 lg:py-20 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
                Departmental Standard
              </p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">
                {department.specialSection.title}
              </h2>
              <p className="text-base font-medium text-[#E2E6EE]">
                {department.specialSection.subtitle}
              </p>
              <div className="space-y-4 text-sm sm:text-base text-[#B8BEC9] leading-relaxed">
                {department.specialSection.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 p-6 sm:p-8 rounded-lg bg-[#101116] border border-white/15 space-y-4">
              <h3 className="font-display font-bold text-lg text-white">
                Key Operational Safeguards
              </h3>
              <ul className="space-y-3">
                {department.specialSection.pillars.map((pillar) => (
                  <li key={pillar} className="flex items-start gap-3 text-sm text-[#E2E6EE]">
                    <ShieldAlert className="w-4 h-4 text-[#C6A66B] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{pillar}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Benefits to Clients */}
      <section className="bg-[#F8F9FB] py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
              Client Value
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
              Benefits to Your Organisation
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {department.benefits.map((benefit) => (
              <div key={benefit.title} className="p-6 rounded-lg bg-white border border-slate-200 space-y-2">
                <h3 className="font-display font-bold text-lg text-[#171C2B]">{benefit.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{benefit.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Approach */}
      <section className="bg-white py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2 mb-10">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
              Our Approach
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
              {department.approachTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {department.approachSteps.map((step) => (
              <div key={step.step} className="p-6 rounded-lg bg-[#171C2B] text-white space-y-3">
                <h3 className="font-display font-bold text-base text-[#C6A66B]">{step.step}</h3>
                <p className="text-sm text-[#E2E6EE] leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA + Related Departments */}
      <section className="bg-[#101116] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="p-8 sm:p-10 rounded-lg bg-[#171C2B] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Discuss Your {department.shortName} Requirements
              </h2>
              <p className="text-sm sm:text-base text-[#B8BEC9]">
                Schedule a confidential assessment with our Abuja security coordinators to evaluate your environment and operational priorities.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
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
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
                className="inline-flex items-center px-5 py-3.5 rounded-md border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
              >
                Request a Consultation
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#B8BEC9]">
              Related Security Departments
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {otherDepartments.map((rel) => (
                <a
                  key={rel.slug}
                  href={rel.route}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(rel.route);
                  }}
                  className="p-5 rounded-lg bg-[#171C2B] border border-white/10 hover:border-[#C6A66B] transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-[#C6A66B]">
                    <span className="font-mono">Department {rel.indexLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <p className="font-display font-bold text-base text-white">{rel.name}</p>
                  <p className="text-xs text-[#B8BEC9] leading-relaxed">{rel.overviewSummary}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
