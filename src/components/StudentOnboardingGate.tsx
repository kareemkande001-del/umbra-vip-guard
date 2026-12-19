import React, {useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock,
  CreditCard,
  FileUp,
  Lock,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import {
  PAYMENT_INSTRUCTIONS,
  formatNaira,
  getCourseDurationLabel,
  getCourseFeeNaira,
} from '../data/siteData';
import {useAuthenticatedMediaSrc} from './AuthenticatedPassportImage';

export type PaymentStatus = 'Pending Payment' | 'Pending Verification' | 'Paid' | 'Rejected';
export type PaymentMethod = 'Bank Transfer' | 'Online Checkout' | 'Corporate Invoice';

interface GateStudentSummary {
  studentId: string;
  fullName: string;
  email: string;
  programmeTrack: string;
  cohort: string;
  passportUrl?: string | null;
  passportFilename?: string | null;
  courseFeeNaira?: number;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod | null;
  paymentReference?: string | null;
  paymentReceiptUrl?: string | null;
  paymentReceiptName?: string | null;
}

interface StudentOnboardingGateProps {
  student: GateStudentSummary;
  backend: 'express' | 'firebase';
  sessionToken: string | null;
  onUploadPassport: (file: File) => Promise<{ok: boolean; message: string}>;
  onSubmitPayment: (params: {
    paymentMethod: PaymentMethod;
    paymentReference: string;
    receiptFile: File | null;
  }) => Promise<{ok: boolean; message: string}>;
  onSignOut: () => void;
}

export const StudentOnboardingGate: React.FC<StudentOnboardingGateProps> = ({
  student,
  backend,
  sessionToken,
  onUploadPassport,
  onSubmitPayment,
  onSignOut,
}) => {
  const passportFileRef = useRef<HTMLInputElement>(null);
  const receiptFileRef = useRef<HTMLInputElement>(null);

  const [selectedPassport, setSelectedPassport] = useState<File | null>(null);
  const [passportPreview, setPassportPreview] = useState<string | null>(null);
  const [uploadingPassport, setUploadingPassport] = useState(false);
  const [passportMsg, setPassportMsg] = useState<{type: 'ok' | 'err'; text: string} | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    student.paymentMethod || 'Bank Transfer',
  );
  const [paymentReference, setPaymentReference] = useState<string>(
    student.paymentReference || '',
  );
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentMsg, setPaymentMsg] = useState<{type: 'ok' | 'err'; text: string} | null>(null);

  const storedPassportSrc = useAuthenticatedMediaSrc(
    student.passportUrl,
    backend,
    sessionToken,
  );

  useEffect(() => {
    if (!selectedPassport) {
      setPassportPreview(null);
      return;
    }
    const localUrl = URL.createObjectURL(selectedPassport);
    setPassportPreview(localUrl);
    return () => URL.revokeObjectURL(localUrl);
  }, [selectedPassport]);

  const hasPassport = Boolean(student.passportUrl);
  const paymentStatus: PaymentStatus = student.paymentStatus || 'Pending Payment';
  const feeNaira =
    typeof student.courseFeeNaira === 'number' && student.courseFeeNaira > 0
      ? student.courseFeeNaira
      : getCourseFeeNaira(student.programmeTrack);

  const handlePassportPick = (file: File | null) => {
    setPassportMsg(null);
    if (!file) {
      setSelectedPassport(null);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPassportMsg({
        type: 'err',
        text: 'Please choose a JPEG, PNG, or WEBP passport photograph.',
      });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPassportMsg({
        type: 'err',
        text: 'Passport photograph must be 2 MB or smaller.',
      });
      return;
    }
    setSelectedPassport(file);
  };

  const handlePassportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPassport) {
      setPassportMsg({type: 'err', text: 'Select a passport photograph first.'});
      return;
    }
    setUploadingPassport(true);
    setPassportMsg(null);
    const res = await onUploadPassport(selectedPassport);
    setUploadingPassport(false);
    if (res.ok) {
      setPassportMsg({type: 'ok', text: res.message});
      setSelectedPassport(null);
      if (passportFileRef.current) passportFileRef.current.value = '';
    } else {
      setPassportMsg({type: 'err', text: res.message});
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentMsg(null);
    const trimmedRef = paymentReference.trim();
    if (trimmedRef.length < 4) {
      setPaymentMsg({
        type: 'err',
        text: 'Please enter your bank transfer or transaction reference (at least 4 characters).',
      });
      return;
    }
    setSubmittingPayment(true);
    const res = await onSubmitPayment({
      paymentMethod,
      paymentReference: trimmedRef,
      receiptFile,
    });
    setSubmittingPayment(false);
    if (res.ok) {
      setPaymentMsg({type: 'ok', text: res.message});
      setReceiptFile(null);
      if (receiptFileRef.current) receiptFileRef.current.value = '';
    } else {
      setPaymentMsg({type: 'err', text: res.message});
    }
  };

  const initials = student.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'UA';

  return (
    <div className="space-y-8">
      {/* Gate Header Banner */}
      <div className="rounded-xl bg-[#171C2B] text-white p-6 sm:p-8 border border-white/10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Student Onboarding Clearance · Portal Locked</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              Complete Passport Upload &amp; Course Tuition Payment
            </h2>
            <p className="text-sm sm:text-base text-[#B8BEC9] leading-relaxed">
              Welcome, <strong className="text-white">{student.fullName}</strong> ({student.studentId}). Before your 4-week modules, assignments, final examination, and official ID card download unlock, please complete both required enrolment steps below.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            <div className="bg-[#101116] border border-white/15 rounded-lg px-4 py-3 text-left lg:text-right">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#B8BEC9]">
                Enrolled Programme Fee
              </p>
              <p className="font-display font-extrabold text-2xl text-[#C6A66B] tabular-nums">
                {formatNaira(feeNaira)}
              </p>
              <p className="text-xs text-[#E2E6EE] mt-0.5">{student.programmeTrack}</p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-white/25 text-xs font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Checklist Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/10">
          <div className="flex items-center gap-3">
            {hasPassport ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
            ) : (
              <Clock className="w-5 h-5 text-[#C6A66B] shrink-0" aria-hidden="true" />
            )}
            <div className="text-sm">
              <p className="font-semibold text-white">1. Passport Photograph</p>
              <p className="text-xs text-[#B8BEC9]">
                {hasPassport
                  ? `Uploaded (${student.passportFilename || 'Saved securely'})`
                  : 'Required for Student ID Card verification'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {paymentStatus === 'Paid' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
            ) : (
              <Clock className="w-5 h-5 text-[#C6A66B] shrink-0" aria-hidden="true" />
            )}
            <div className="text-sm">
              <p className="font-semibold text-white">2. Course Tuition Payment</p>
              <p className="text-xs text-[#B8BEC9]">Status: {paymentStatus}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column Action Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Step 1: Passport Photograph */}
        <form
          onSubmit={handlePassportSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase tracking-wider text-[#9D7D43]">
                Step 01 · Identity Record
              </p>
              <h3 className="font-display font-bold text-xl text-[#171C2B]">
                Upload Passport Photograph
              </h3>
            </div>
            <Camera className="w-5 h-5 text-[#C6A66B] shrink-0" aria-hidden="true" />
          </div>

          <div className="flex items-center gap-5 p-4 rounded-lg bg-[#F8F9FB] border border-slate-200">
            <div className="w-24 h-28 rounded-md bg-[#171C2B] border-2 border-[#C6A66B] overflow-hidden flex items-center justify-center shrink-0">
              {passportPreview || storedPassportSrc ? (
                <img
                  src={passportPreview || storedPassportSrc || ''}
                  alt={`Passport preview for ${student.fullName}`}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <span className="font-display font-bold text-2xl text-[#C6A66B]">{initials}</span>
              )}
            </div>
            <div className="text-xs text-[#475569] space-y-1.5">
              <p className="font-semibold text-[#171C2B]">
                {hasPassport ? 'Passport photo on file' : 'No passport photo yet'}
              </p>
              <p>Clear front-facing portrait against a plain background.</p>
              <p className="font-mono text-[11px] text-[#64748B]">JPEG, PNG, or WEBP · Max 2 MB</p>
            </div>
          </div>

          <div>
            <label
              htmlFor="gate-passport-file"
              className="block text-sm font-semibold text-[#171C2B] mb-1.5"
            >
              {hasPassport ? 'Replace Passport Photograph' : 'Select Passport Photograph *'}
            </label>
            <input
              ref={passportFileRef}
              id="gate-passport-file"
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={(e) => handlePassportPick(e.target.files?.[0] ?? null)}
              className="w-full text-xs text-[#334155] file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#171C2B] file:text-white hover:file:bg-[#101116] cursor-pointer"
            />
          </div>

          {passportMsg && (
            <div
              className={`p-3 rounded-md text-xs flex items-start gap-2 ${
                passportMsg.type === 'ok'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border border-red-200 text-red-900'
              }`}
              role="status"
            >
              {passportMsg.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
              )}
              <span>{passportMsg.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={uploadingPassport || !selectedPassport}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#171C2B] text-white text-xs font-bold hover:bg-[#101116] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <FileUp className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
            <span>{uploadingPassport ? 'Uploading Passport...' : 'Save Passport Photograph'}</span>
          </button>
        </form>

        {/* Step 2: Tuition Payment */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase tracking-wider text-[#9D7D43]">
                Step 02 · Tuition Clearance
              </p>
              <h3 className="font-display font-bold text-xl text-[#171C2B]">
                Course Payment &amp; Verification
              </h3>
            </div>
            <CreditCard className="w-5 h-5 text-[#C6A66B] shrink-0" aria-hidden="true" />
          </div>

          {paymentStatus === 'Pending Verification' && (
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-sm space-y-1">
              <p className="font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-700" aria-hidden="true" />
                <span>Payment Proof Submitted — Awaiting Admin Approval</span>
              </p>
              <p className="text-xs text-amber-900">
                Reference <span className="font-mono font-semibold">{student.paymentReference}</span> ({student.paymentMethod}) has been logged for verification. Once approved by an Administrator, your full Training Academy portal unlocks automatically.
              </p>
            </div>
          )}

          {paymentStatus === 'Rejected' && (
            <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-950 text-sm space-y-1">
              <p className="font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-700" aria-hidden="true" />
                <span>Payment Verification Declined — Please Resubmit</span>
              </p>
              <p className="text-xs text-red-900">
                Your previous payment reference could not be verified. Please confirm your transfer details and submit updated proof below.
              </p>
            </div>
          )}

          {/* Corporate Bank Transfer Details */}
          <div className="p-5 rounded-lg bg-[#F8F9FB] border border-slate-200 space-y-3">
            <p className="text-xs font-mono uppercase tracking-wider text-[#171C2B] font-semibold">
              Tuition Payment Instructions
            </p>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div>
                <dt className="text-[#475569]">Account Name</dt>
                <dd className="font-semibold text-[#171C2B]">{PAYMENT_INSTRUCTIONS.accountName}</dd>
              </div>
              <div>
                <dt className="text-[#475569]">
                  Amount Due ({getCourseDurationLabel(student.programmeTrack)})
                </dt>
                <dd className="font-mono font-bold text-[#171C2B] tabular-nums">
                  {formatNaira(feeNaira)}
                </dd>
              </div>
              <div>
                <dt className="text-[#475569]">Bank Name</dt>
                <dd className="font-mono text-[#334155]">{PAYMENT_INSTRUCTIONS.bankName}</dd>
              </div>
              <div>
                <dt className="text-[#475569]">Account Number</dt>
                <dd className="font-mono text-[#334155]">{PAYMENT_INSTRUCTIONS.accountNumber}</dd>
              </div>
            </dl>
            <p className="text-xs text-[#475569] leading-relaxed">{PAYMENT_INSTRUCTIONS.sortNote}</p>
          </div>

          {paymentStatus !== 'Paid' && (
            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="gate-pay-method"
                    className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                  >
                    Payment Method *
                  </label>
                  <select
                    id="gate-pay-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm text-[#101116] focus:outline-none focus:border-[#171C2B]"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Online Checkout">Online Checkout</option>
                    <option value="Corporate Invoice">Corporate Invoice</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="gate-pay-ref"
                    className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                  >
                    Payment / Transfer Reference *
                  </label>
                  <input
                    id="gate-pay-ref"
                    type="text"
                    required
                    minLength={4}
                    maxLength={120}
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="e.g., TRF-2026-849201"
                    className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm text-[#101116] font-mono focus:outline-none focus:border-[#171C2B]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="gate-pay-receipt"
                  className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                >
                  Upload Payment Receipt / Teller (Optional · PDF, JPG, PNG · Max 5 MB)
                </label>
                <input
                  ref={receiptFileRef}
                  id="gate-pay-receipt"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                  onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
                  className="w-full text-xs text-[#334155] file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#F1F5F9] file:text-[#171C2B] hover:file:bg-slate-200 cursor-pointer"
                />
                {student.paymentReceiptName && !receiptFile && (
                  <p className="text-xs text-[#475569] mt-1 font-mono">
                    Previously attached: {student.paymentReceiptName}
                  </p>
                )}
              </div>

              {paymentMsg && (
                <div
                  className={`p-3 rounded-md text-xs flex items-start gap-2 ${
                    paymentMsg.type === 'ok'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border border-red-200 text-red-900'
                  }`}
                  role="status"
                >
                  {paymentMsg.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                  )}
                  <span>{paymentMsg.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submittingPayment}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>
                  {submittingPayment
                    ? 'Submitting Proof...'
                    : paymentStatus === 'Pending Verification'
                      ? 'Update Payment Proof'
                      : 'Submit Payment Proof for Verification'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
