import React, {useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
} from 'lucide-react';
import {COMPANY_INFO} from '../data/siteData';

export const ContactPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{referenceId: string; message: string} | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setReceipt(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          fullName,
          email,
          phone,
          subject,
          message,
          website_honeypot: honeypot,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || 'Unable to send your message. Please verify your inputs.');
      } else {
        setReceipt({referenceId: data.referenceId, message: data.message});
        setFullName('');
        setEmail('');
        setPhone('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setErrorMessage('Network error while contacting the operations desk. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-[#171C2B] text-white py-16 lg:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
            Abuja Headquarters · Direct Operations Channels
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight max-w-3xl">
            YOUR SECURITY STARTS WITH A CONVERSATION.
          </h1>
          <p className="text-base sm:text-lg text-[#B8BEC9] max-w-2xl leading-relaxed">
            Reach UMBRA VIP SECURITY SERVICES LIMITED directly by telephone, email, WhatsApp, or visit our corporate office in Area 10, Garki, Abuja.
          </p>
        </div>
      </section>

      {/* Direct Channels & Contact Form */}
      <section className="bg-[#F8F9FB] py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Official Contact Information */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 sm:p-8 rounded-lg bg-[#171C2B] text-white space-y-6">
              <div>
                <h2 className="font-display font-bold text-xl text-white">
                  {COMPANY_INFO.legalName}
                </h2>
                <p className="text-xs font-mono tracking-[0.18em] uppercase text-[#C6A66B] mt-1">
                  {COMPANY_INFO.tagline}
                </p>
              </div>

              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#C6A66B] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-wider text-[#B8BEC9]">Telephone</p>
                    <a
                      href={`tel:${COMPANY_INFO.phoneIntl}`}
                      className="text-base font-mono tabular-nums font-semibold text-white hover:text-[#C6A66B] transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#C6A66B] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-wider text-[#B8BEC9]">Email</p>
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      className="text-base font-medium text-white hover:text-[#C6A66B] transition-colors break-all"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#C6A66B] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-wider text-[#B8BEC9]">Office Address</p>
                    <p className="text-sm text-[#E2E6EE] leading-relaxed">{COMPANY_INFO.address}</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`tel:${COMPANY_INFO.phoneIntl}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call Operations</span>
                </a>
                <a
                  href={COMPANY_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md border border-white/25 bg-[#101116] text-white text-xs font-semibold hover:border-[#C6A66B] transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                  <span>WhatsApp (+234)</span>
                </a>
              </div>
            </div>

            {/* Abuja Location Map Section */}
            <div className="rounded-lg bg-white border border-slate-200 overflow-hidden">
              <div className="bg-[#101116] p-5 text-white">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-[#C6A66B]">
                      Office Location Map
                    </p>
                    <p className="font-display font-bold text-base text-white">
                      Area 10, Garki, Abuja
                    </p>
                  </div>
                  <MapPin className="w-5 h-5 text-[#C6A66B]" aria-hidden="true" />
                </div>

                {/* Clean Area 10 Garki District Orientation Schematic */}
                <svg
                  viewBox="0 0 460 220"
                  className="w-full h-44 rounded-md bg-[#171C2B] border border-white/10"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="Location map schematic for B12 Green Roof, behind Art & Culture, Area 10, Garki, Abuja"
                >
                  <rect width="460" height="220" fill="#171C2B" />
                  <g stroke="#B8BEC9" strokeOpacity="0.16" strokeWidth="1.2">
                    <path d="M0 55H460M0 110H460M0 165H460" />
                    <path d="M90 0V220M210 0V220M330 0V220" />
                  </g>
                  <path d="M30 148L430 92" stroke="#B8BEC9" strokeOpacity="0.35" strokeWidth="5" />
                  <path d="M165 20L215 205" stroke="#B8BEC9" strokeOpacity="0.35" strokeWidth="4" />

                  <rect x="218" y="64" width="110" height="36" rx="4" fill="#101116" stroke="#B8BEC9" strokeOpacity="0.35" />
                  <text x="273" y="86" textAnchor="middle" fill="#B8BEC9" fontSize="10" fontFamily="Public Sans, sans-serif">
                    Art &amp; Culture Centre
                  </text>

                  <circle cx="292" cy="134" r="16" fill="#C6A66B" fillOpacity="0.22" />
                  <circle cx="292" cy="134" r="8" fill="#C6A66B" stroke="#101116" strokeWidth="2" />
                  <rect x="198" y="156" width="192" height="38" rx="4" fill="#101116" stroke="#C6A66B" strokeOpacity="0.7" />
                  <text x="294" y="173" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
                    UMBRA VIP · B12 Green Roof
                  </text>
                  <text x="294" y="187" textAnchor="middle" fill="#C6A66B" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    Area 10, Garki, Abuja
                  </text>
                </svg>
              </div>

              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-[#475569] leading-relaxed">
                  B12 Green Roof, behind Art &amp; Culture, Area 10, Garki, Abuja, Nigeria.
                </p>
                <a
                  href={COMPANY_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200">
              <div className="space-y-2 mb-6">
                <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
                  Direct Enquiry Form
                </p>
                <h2 className="font-display font-bold text-2xl text-[#171C2B]">
                  Send a Message to Our Abuja Team
                </h2>
                <p className="text-sm text-[#475569]">
                  For general enquiries, partnership discussions, or urgent service follow-ups.
                </p>
              </div>

              {receipt && (
                <div
                  className="mb-6 p-5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1.5"
                  role="status"
                >
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span>Message Logged — Reference {receipt.referenceId}</span>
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

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-hp">Leave blank</label>
                  <input
                    id="contact-hp"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="con-name" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="con-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                    />
                  </div>

                  <div>
                    <label htmlFor="con-email" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="con-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="con-phone" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                      Telephone Number *
                    </label>
                    <input
                      id="con-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="080..."
                      className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                    />
                  </div>

                  <div>
                    <label htmlFor="con-subject" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                      Subject *
                    </label>
                    <input
                      id="con-subject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="How can we assist?"
                      className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="con-msg" className="block text-sm font-semibold text-[#171C2B] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="con-msg"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Provide details of your enquiry or preferred appointment time."
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-md bg-[#171C2B] text-white text-sm font-bold tracking-wide hover:bg-[#101116] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'SENDING MESSAGE...' : 'SEND MESSAGE'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
