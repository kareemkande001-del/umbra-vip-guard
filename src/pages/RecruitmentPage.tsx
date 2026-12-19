import React, {useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  FileUp,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import {CAREER_AREAS} from '../data/siteData';

const RECRUITMENT_STAGES = [
  {
    step: '01',
    title: 'Online CV Submission',
    detail: 'Complete the recruitment form and attach your updated CV in PDF, DOC, or DOCX format.',
  },
  {
    step: '02',
    title: 'Screening & Shortlisting',
    detail: 'HR reviews qualifications, relevant field experience, and role availability.',
  },
  {
    step: '03',
    title: 'Vetting & Background Checks',
    detail: 'Shortlisted candidates undergo lawful reference, identity, and guarantor verification.',
  },
  {
    step: '04',
    title: 'Induction & Onboarding',
    detail: 'Successful candidates complete orientation and deployment briefing at Abuja HQ.',
  },
] as const;

export const RecruitmentPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [positionApplied, setPositionApplied] = useState<string>(CAREER_AREAS[0].title);
  const [location, setLocation] = useState('');
  const [experience, setExperience] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [coverMessage, setCoverMessage] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{referenceId: string; message: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedRole = params.get('role');
    if (requestedRole) {
      const match = CAREER_AREAS.find((a) => a.title === requestedRole);
      if (match) {
        setPositionApplied(match.title);
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setReceipt(null);

    if (!cvFile) {
      setErrorMessage('Please attach your CV in PDF, DOC, or DOCX format (maximum 5 MB).');
      return;
    }
    if (!consentAccepted) {
      setErrorMessage('Please confirm consent for processing your recruitment information.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('fullName', fullName);
      formData.append('email', email);
      formData.append('phone', phone);
      formData.append('positionApplied', positionApplied);
      formData.append('location', location);
      formData.append('experience', experience);
      formData.append('qualifications', qualifications);
      formData.append('coverMessage', coverMessage);
      formData.append('consentAccepted', String(consentAccepted));
      formData.append('website_honeypot', honeypot);
      formData.append('cv', cvFile);

      const response = await fetch('/api/careers', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(
          data.error || 'Application submission could not be completed. Please review your details.',
        );
      } else {
        setReceipt({referenceId: data.referenceId, message: data.message});
        setFullName('');
        setEmail('');
        setPhone('');
        setLocation('');
        setExperience('');
        setQualifications('');
        setCoverMessage('');
        setCvFile(null);
        setConsentAccepted(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    } catch {
      setErrorMessage('Network error while uploading your application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-[#171C2B] text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Recruitment &amp; Vetting Portal</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight max-w-3xl">
            APPLY FOR EMPLOYMENT &amp; VETTING.
          </h1>
          <p className="text-base sm:text-lg text-[#B8BEC9] max-w-2xl leading-relaxed">
            This dedicated recruitment desk processes candidate applications, CV submissions, background screening, and shortlisting for active openings at UMBRA VIP SECURITY SERVICES LIMITED.
          </p>
        </div>
      </section>

      {/* 4-Stage Recruitment Process */}
      <section className="bg-[#F8F9FB] py-12 lg:py-16 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#475569] mb-6">
            <ClipboardCheck className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
            <span>Selection &amp; Vetting Workflow</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {RECRUITMENT_STAGES.map((stage) => (
              <div
                key={stage.step}
                className="p-5 rounded-lg bg-white border border-slate-200 space-y-2"
              >
                <span className="font-mono text-xs font-bold text-[#9D7D43]">{stage.step}</span>
                <h2 className="font-display font-bold text-base text-[#171C2B]">{stage.title}</h2>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{stage.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Online Application Form */}
      <section id="recruitment-application-form" className="bg-white py-16 lg:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-2 mb-8">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
              Candidate Submission
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
              Online Recruitment Application
            </h2>
            <p className="text-sm sm:text-base text-[#475569]">
              Complete every required field and attach your CV. Applications are transmitted directly to our recruitment server and assigned a tracking reference upon receipt.
            </p>
          </div>

          {receipt && (
            <div
              className="mb-6 p-5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1.5"
              role="status"
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>Application Received — Reference {receipt.referenceId}</span>
              </div>
              <p className="text-sm text-emerald-900">{receipt.message}</p>
            </div>
          )}

          {errorMessage && (
            <div
              className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-900 flex items-start gap-2.5 text-sm"
              role="alert"
            >
              <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5 p-6 sm:p-8 rounded-lg bg-[#F8F9FB] border border-slate-200"
          >
            {/* Honeypot */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="rec-hp">Leave blank</label>
              <input
                id="rec-hp"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="rec-name" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="rec-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                />
              </div>

              <div>
                <label htmlFor="rec-email" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                  Email *
                </label>
                <input
                  id="rec-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="applicant@email.com"
                  className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="rec-phone" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                  Phone Number *
                </label>
                <input
                  id="rec-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="080..."
                  className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                />
              </div>

              <div>
                <label
                  htmlFor="rec-location"
                  className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                >
                  Location (City / State) *
                </label>
                <input
                  id="rec-location"
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Garki, Abuja FCT"
                  className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="rec-position"
                className="block text-sm font-semibold text-[#171C2B] mb-1.5"
              >
                Position Applied For *
              </label>
              <select
                id="rec-position"
                value={positionApplied}
                onChange={(e) => setPositionApplied(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
              >
                {CAREER_AREAS.map((area) => (
                  <option key={area.title} value={area.title}>
                    {area.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="rec-exp" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                  Relevant Experience *
                </label>
                <textarea
                  id="rec-exp"
                  rows={3}
                  required
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="Summarise relevant security, technical, or operational roles held."
                  className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                />
              </div>

              <div>
                <label htmlFor="rec-qual" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                  Educational Qualifications *
                </label>
                <textarea
                  id="rec-qual"
                  rows={3}
                  required
                  value={qualifications}
                  onChange={(e) => setQualifications(e.target.value)}
                  placeholder="List academic qualifications, trade certificates, or relevant training."
                  className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rec-cover" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                Short Cover Message
              </label>
              <textarea
                id="rec-cover"
                rows={3}
                value={coverMessage}
                onChange={(e) => setCoverMessage(e.target.value)}
                placeholder="Briefly explain your suitability, readiness, and commitment to ethical standards."
                className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
              />
            </div>

            <div>
              <label htmlFor="rec-cv" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                CV Upload (PDF, DOC, or DOCX — Max 5 MB) *
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-md bg-white border border-dashed border-slate-300">
                <FileUp className="w-5 h-5 text-[#171C2B] shrink-0" aria-hidden="true" />
                <input
                  ref={fileInputRef}
                  id="rec-cv"
                  type="file"
                  required
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
                  className="text-sm text-[#334155] file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#171C2B] file:text-white hover:file:bg-[#101116] cursor-pointer"
                />
                {cvFile && (
                  <span className="text-xs font-mono text-[#475569] truncate">
                    {cvFile.name} ({Math.max(1, Math.round(cvFile.size / 1024))} KB)
                  </span>
                )}
              </div>
            </div>

            <div className="p-4 rounded-md bg-white border border-slate-200 space-y-3">
              <div className="flex items-start gap-3">
                <input
                  id="rec-consent"
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#171C2B] cursor-pointer"
                />
                <label
                  htmlFor="rec-consent"
                  className="text-xs sm:text-sm text-[#334155] leading-relaxed cursor-pointer"
                >
                  <strong>Recruitment Information Processing Consent:</strong> I confirm that the information provided in this application and attached CV is accurate, and I consent to UMBRA VIP SECURITY SERVICES LIMITED collecting, storing, and reviewing my recruitment records strictly for employment vetting, background verification where lawfully required, and selection purposes in accordance with applicable Nigerian data-protection requirements.
                </label>
              </div>
              <p className="text-xs text-[#475569] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#C6A66B] shrink-0" aria-hidden="true" />
                <span>Applications are confirmed only after verified receipt by our recruitment server.</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-7 py-3.5 rounded-md bg-[#171C2B] text-white text-sm font-bold tracking-wide hover:bg-[#101116] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'UPLOADING & SUBMITTING...' : 'SUBMIT APPLICATION'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
