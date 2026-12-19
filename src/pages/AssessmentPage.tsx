import React, {useEffect, useState} from 'react';
import {AlertCircle, CheckCircle2, ClipboardCheck, ShieldCheck} from 'lucide-react';
import {DEPARTMENTS} from '../data/siteData';

const DEPARTMENT_OPTIONS = DEPARTMENTS.map((dept) =>
  dept.slug === 'electronic-security'
    ? 'Electronic Security & Access Control'
    : dept.slug === 'executive-protection'
      ? 'Executive & Close Protection'
      : dept.slug === 'escort-security'
        ? 'Escort Security Services'
        : dept.shortName,
);

const CONTACT_METHODS = ['Phone Call', 'Email', 'WhatsApp', 'In-Person Meeting'] as const;
const FORMSPREE_ASSESSMENT_ENDPOINT = 'https://formspree.io/f/mwlbngop';

export const AssessmentPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [securityTypes, setSecurityTypes] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] = useState<string>('Phone Call');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{referenceId: string; message: string} | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const preselected = params.get('service');
    if (preselected) {
      const matched = DEPARTMENT_OPTIONS.find((opt) =>
        opt.toLowerCase().includes(preselected.toLowerCase()),
      );
      if (matched) {
        setSecurityTypes((prev) => (prev.includes(matched) ? prev : [...prev, matched]));
      }
    }
  }, []);

  const toggleDepartment = (deptName: string) => {
    setSecurityTypes((prev) =>
      prev.includes(deptName) ? prev.filter((item) => item !== deptName) : [...prev, deptName],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setReceipt(null);

    if (securityTypes.length === 0) {
      setErrorMessage('Please select at least one security department required.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/assessment', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          fullName,
          organisation,
          email,
          phone,
          location,
          securityTypes,
          description,
          preferredContactMethod,
          website_honeypot: honeypot,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || 'Unable to submit your security enquiry.');
        return;
      }

      const refId = String(data.referenceId || 'UMB-RISK');
      let formspreeDelivered = false;
      try {
        const fsRes = await fetch(FORMSPREE_ASSESSMENT_ENDPOINT, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            _subject: `New Security Assessment Request (${refId}) — ${fullName}`,
            email,
            'Reference ID': refId,
            'Full Name': fullName,
            Organisation: organisation || 'Not provided',
            'Email Address': email,
            'Telephone Number': phone,
            Location: location,
            'Security Departments Required': securityTypes.join(', '),
            'Description of Requirements': description,
            'Preferred Contact Method': preferredContactMethod,
          }),
        });
        formspreeDelivered = fsRes.ok;
      } catch {
        formspreeDelivered = false;
      }

      setReceipt({
        referenceId: refId,
        message: formspreeDelivered
          ? data.message
          : `${data.message} (Email forwarding via Formspree could not be confirmed—please keep your reference ID or call us if urgent.)`,
      });
      setFullName('');
      setOrganisation('');
      setEmail('');
      setPhone('');
      setLocation('');
      setSecurityTypes([]);
      setDescription('');
    } catch {
      setErrorMessage('Network error while submitting your enquiry. Please try again.');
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
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            <span>Confidential Consultation &amp; Site Survey</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight max-w-3xl">
            LET&apos;S UNDERSTAND YOUR SECURITY NEEDS.
          </h1>
          <p className="text-base sm:text-lg text-[#B8BEC9] max-w-2xl leading-relaxed">
            Every environment has unique security requirements. Our team is available to discuss your operational environment, assess your requirements and recommend suitable security solutions.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="bg-[#F8F9FB] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Process Guidance */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-lg bg-[#171C2B] text-white space-y-4">
              <h2 className="font-display font-bold text-xl text-white">
                How Our Assessment Process Works
              </h2>
              <div className="space-y-4 text-sm text-[#B8BEC9]">
                <div className="space-y-1">
                  <p className="font-mono text-xs text-[#C6A66B]">01. Initial Requirement Intake</p>
                  <p>We review your location, asset profile, occupancy, and preferred operational departments.</p>
                </div>
                <div className="space-y-1">
                  <p className="font-mono text-xs text-[#C6A66B]">02. Confidential Coordinator Contact</p>
                  <p>A specialist coordinator contacts you via your chosen channel to clarify risks and constraints.</p>
                </div>
                <div className="space-y-1">
                  <p className="font-mono text-xs text-[#C6A66B]">03. Tailored Protection Recommendation</p>
                  <p>Where required, we arrange an on-site survey and present a structured security proposal.</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-lg bg-white border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#171C2B]">
                <ShieldCheck className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                <span>Confidentiality Assurance</span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                All information shared through this form—including facility locations, operational routines, and risk concerns—is handled under strict client confidentiality and Nigerian data-protection principles.
              </p>
            </div>
          </div>

          {/* Right Column: Assessment Enquiry Form */}
          <div className="lg:col-span-8">
            {receipt && (
              <div
                className="mb-6 p-5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1.5"
                role="status"
              >
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>Security Assessment Enquiry Logged — Reference {receipt.referenceId}</span>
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
              className="space-y-6 p-6 sm:p-8 rounded-lg bg-white border border-slate-200"
            >
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="assess-hp">Leave blank</label>
                <input
                  id="assess-hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="as-name" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="as-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                  />
                </div>

                <div>
                  <label htmlFor="as-org" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                    Organisation / Company
                  </label>
                  <input
                    id="as-org"
                    type="text"
                    value={organisation}
                    onChange={(e) => setOrganisation(e.target.value)}
                    placeholder="Company, institution, or residence"
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="as-email" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="as-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                  />
                </div>

                <div>
                  <label htmlFor="as-phone" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                    Telephone Number *
                  </label>
                  <input
                    id="as-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="080..."
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="as-location" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                  Location *
                </label>
                <input
                  id="as-location"
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Maitama, Abuja / Lagos / Nationwide"
                  className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                />
              </div>

              {/* All 10 Departments Selector */}
              <fieldset className="space-y-2.5">
                <legend className="text-sm font-semibold text-[#171C2B]">
                  Type of Security Required * (Select all applicable departments)
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {DEPARTMENT_OPTIONS.map((dept) => {
                    const checked = securityTypes.includes(dept);
                    return (
                      <label
                        key={dept}
                        className={`flex items-center gap-3 p-3 rounded-md border text-sm cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#171C2B] text-white border-[#171C2B]'
                            : 'bg-[#F8F9FB] text-[#171C2B] border-slate-200 hover:border-[#171C2B]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleDepartment(dept)}
                          className="w-4 h-4 accent-[#C6A66B] cursor-pointer"
                        />
                        <span className="font-medium">{dept}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="as-desc" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                  Description of Security Requirements *
                </label>
                <textarea
                  id="as-desc"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the site or movement requirements, shift coverage, system scope, or risk concerns."
                  className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                />
              </div>

              <div>
                <label htmlFor="as-method" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                  Preferred Contact Method *
                </label>
                <select
                  id="as-method"
                  value={preferredContactMethod}
                  onChange={(e) => setPreferredContactMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                >
                  {CONTACT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-7 py-3.5 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold tracking-wide hover:bg-[#DFC28A] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'SUBMITTING ENQUIRY...' : 'SUBMIT SECURITY ENQUIRY'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
