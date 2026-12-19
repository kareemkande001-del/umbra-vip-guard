import React from 'react';
import {COMPANY_INFO} from '../data/siteData';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div>
      <section className="bg-[#171C2B] text-white py-14 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
            Governance &amp; Data Protection
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#B8BEC9]">
            {COMPANY_INFO.legalName} · Area 10, Garki, Abuja, Nigeria
          </p>
        </div>
      </section>

      <section className="bg-white py-14 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base text-[#334155] leading-relaxed">
          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-[#171C2B]">
              1. Commitment to Data Protection
            </h2>
            <p>
              {COMPANY_INFO.legalName} (&ldquo;UMBRA VIP&rdquo;) respects your privacy and handles personal information in accordance with applicable Nigerian data-protection legislation, statutory obligations, and strict corporate confidentiality standards.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-[#171C2B]">
              2. Information We Collect Through This Website
            </h2>
            <p>
              When you submit a Security Assessment enquiry, Training Academy registration, general Contact form, or online Careers application, we collect only the contact, organisational, operational, and recruitment details you voluntarily provide (including uploaded CVs for recruitment).
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-[#171C2B]">
              3. Purpose &amp; Lawful Use of Information
            </h2>
            <p>
              Submitted information is used solely to respond to security service enquiries, plan consultations and site assessments, process training admissions, or evaluate recruitment applications. We do not sell, rent, or trade personal information to third parties.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-[#171C2B]">
              4. Confidentiality, Access Control &amp; Retention
            </h2>
            <p>
              Client facility details, principal movement requests, investigative briefings, and applicant records are restricted to authorised personnel on a need-to-know basis and protected through technical and organisational safeguards. Records are retained only for as long as necessary to fulfil the stated purpose or satisfy legal obligations.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-[#171C2B]">
              5. Privacy Enquiries &amp; Data Rights
            </h2>
            <p>
              To request access to, correction of, or deletion of personal information submitted to {COMPANY_INFO.legalName}, please contact us at{' '}
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="font-semibold text-[#171C2B] underline underline-offset-4"
              >
                {COMPANY_INFO.email}
              </a>{' '}
              or call{' '}
              <a
                href={`tel:${COMPANY_INFO.phoneIntl}`}
                className="font-semibold text-[#171C2B] font-mono tabular-nums"
              >
                {COMPANY_INFO.phoneDisplay}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export const TermsOfServicePage: React.FC = () => {
  return (
    <div>
      <section className="bg-[#171C2B] text-white py-14 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
            Corporate Website Terms
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
            Terms of Service
          </h1>
          <p className="text-sm text-[#B8BEC9]">
            {COMPANY_INFO.legalName} · Effective 2026
          </p>
        </div>
      </section>

      <section className="bg-white py-14 lg:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base text-[#334155] leading-relaxed">
          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-[#171C2B]">
              1. Informational Purpose &amp; Formal Engagements
            </h2>
            <p>
              This corporate website provides general information regarding the integrated security and risk-management services of {COMPANY_INFO.legalName}. Submitting an assessment enquiry or training form does not establish a binding service contract until a formal written agreement and scope of operations are executed between the client and the company.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-[#171C2B]">
              2. Lawful Operations
            </h2>
            <p>
              All physical security, electronic monitoring, executive protection, escort, investigative, cybersecurity, worship security, and training services are conducted strictly within the laws of the Federal Republic of Nigeria.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-[#171C2B]">
              3. Intellectual Property &amp; Acceptable Use
            </h2>
            <p>
              The UMBRA VIP GUARD emblem, shield design, brand marks, and website content belong to {COMPANY_INFO.legalName}. Unauthorised reproduction, automated scraping, or misuse of contact and application forms is prohibited.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-display font-bold text-xl text-[#171C2B]">
              4. Contact
            </h2>
            <p>
              Enquiries regarding these terms may be directed to {COMPANY_INFO.address} or{' '}
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="font-semibold text-[#171C2B] underline underline-offset-4"
              >
                {COMPANY_INFO.email}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
