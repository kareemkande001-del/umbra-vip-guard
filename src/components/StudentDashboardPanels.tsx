import React, {useMemo, useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileUp,
  Printer,
  Search,
  Upload,
} from 'lucide-react';
import {
  AssignmentSubmissionItem,
  ExamSubmissionItem,
} from '../components/AcademyAssessmentsSection';
import {PaymentMethod} from '../components/StudentOnboardingGate';
import {
  ACADEMY_COURSE_CATEGORIES,
  ACADEMY_COURSES,
  AcademyCourseCategory,
} from '../data/academySiteData';
import {formatCourseDuration, formatNaira} from '../data/siteData';
import {
  StudentAdmissionDocument,
  StudentEnrolledCourse,
  StudentProfile,
} from '../context/AcademyPortalContext';
import {UmbraAcademyLogo} from './UmbraAcademyLogo';
import {UmbraOfficialSeal} from './UmbraOfficialSeal';

export type DashboardTab =
  | 'overview'
  | 'admission'
  | 'courses'
  | 'fees'
  | 'timetable'
  | 'materials'
  | 'exams'
  | 'certificate'
  | 'account';

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return 'Not recorded';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

function getStatusTextClass(state: 'good' | 'warn' | 'bad' | 'muted'): string {
  if (state === 'good') return 'text-emerald-700 font-semibold';
  if (state === 'warn') return 'text-amber-700 font-semibold';
  if (state === 'bad') return 'text-red-700 font-semibold';
  return 'text-[#64748B] font-medium';
}

/* =========================================================================
 * OVERVIEW PANEL — Student Journey mapped from UML Use Cases (UC1–UC14)
 * ========================================================================= */
export const DashboardOverviewPanel: React.FC<{
  student: StudentProfile;
  assignmentCount: number;
  submittedAssignments: number;
  examSubmission: ExamSubmissionItem | null;
  onSelectTab: (tab: DashboardTab) => void;
}> = ({student, assignmentCount, submittedAssignments, examSubmission, onSelectTab}) => {
  const enrolledCourses = student.enrolledCourses ?? [];
  const documents = student.admissionDocuments ?? [];
  const totalFeeNaira = enrolledCourses.reduce((sum, c) => sum + c.feeNaira, 0) || student.courseFeeNaira || 0;
  const completedModules = student.modules.filter((m) => m.status === 'Completed').length;
  const isPaid = student.paymentStatus === 'Paid';
  const hasAdmission =
    student.admissionStatus === 'Approved' ||
    student.admissionStatus === 'Submitted' ||
    student.admissionStatus === 'Under Review';

  const lifecycleSteps: Array<{
    number: string;
    label: string;
    status: string;
    tone: 'good' | 'warn' | 'muted';
    tab: DashboardTab;
    action: string;
  }> = [
    {
      number: '01',
      label: 'Account & Profile',
      status: `Registered · ${student.studentId}`,
      tone: 'good',
      tab: 'account',
      action: 'View account',
    },
    {
      number: '02',
      label: 'Admission & Documents',
      status: `${student.admissionStatus || 'Draft'} · ${documents.length} file${documents.length === 1 ? '' : 's'}`,
      tone: hasAdmission ? 'good' : 'warn',
      tab: 'admission',
      action: hasAdmission ? 'Manage file' : 'Apply now',
    },
    {
      number: '03',
      label: 'Course Registration',
      status: `${enrolledCourses.length || 1} course${(enrolledCourses.length || 1) === 1 ? '' : 's'} enrolled`,
      tone: 'good',
      tab: 'courses',
      action: 'View courses',
    },
    {
      number: '04',
      label: 'Fees & Receipt',
      status: student.paymentStatus || 'Pending Payment',
      tone: isPaid ? 'good' : 'warn',
      tab: 'fees',
      action: isPaid ? 'View receipt' : 'Pay fees',
    },
    {
      number: '05',
      label: 'Timetable & Attendance',
      status: `${student.attendancePercent}% recorded`,
      tone: student.attendancePercent >= 75 ? 'good' : 'warn',
      tab: 'timetable',
      action: 'View timetable',
    },
    {
      number: '06',
      label: 'Learning Materials',
      status: `${completedModules}/${student.modules.length} modules done`,
      tone: isPaid ? (completedModules === student.modules.length && student.modules.length > 0 ? 'good' : 'warn') : 'muted',
      tab: 'materials',
      action: 'Open manuals',
    },
    {
      number: '07',
      label: 'Exams & Results',
      status: examSubmission
        ? examSubmission.status === 'Graded'
          ? `${examSubmission.finalScore}% · ${examSubmission.passed ? 'Passed' : 'Resit'}`
          : 'Awaiting grading'
        : `${submittedAssignments}/${assignmentCount} assignments`,
      tone: examSubmission?.status === 'Graded' ? (examSubmission.passed ? 'good' : 'warn') : 'muted',
      tab: 'exams',
      action: 'Open assessments',
    },
    {
      number: '08',
      label: 'Certificate & ID Card',
      status: student.certificateApproved ? 'Approved & issued' : 'Pending eligibility',
      tone: student.certificateApproved ? 'good' : 'muted',
      tab: 'certificate',
      action: 'Check eligibility',
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Summary Row — single-level flat hairline strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-[#64748B]">Admission Status</p>
          <p className="font-display font-bold text-xl text-[#171C2B]">
            {student.admissionStatus || 'Draft'}
          </p>
          <p className="text-xs text-[#64748B] font-mono tabular-nums">
            {documents.length} uploaded · {student.passportUrl ? 'Passport on file' : 'Passport needed'}
          </p>
        </div>

        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-[#64748B]">Enrolled Courses</p>
          <p className="font-display font-bold text-xl text-[#171C2B] tabular-nums">
            {enrolledCourses.length || 1}
          </p>
          <p className="text-xs text-[#64748B] truncate" title={student.programmeTrack}>
            {student.programmeTrack}
          </p>
        </div>

        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-[#64748B]">Tuition Fees</p>
          <p className="font-display font-bold text-xl text-[#171C2B] tabular-nums">
            {formatNaira(totalFeeNaira)}
          </p>
          <p
            className={`text-xs ${getStatusTextClass(
              isPaid ? 'good' : student.paymentStatus === 'Rejected' ? 'bad' : 'warn',
            )}`}
          >
            {student.paymentStatus || 'Pending Payment'}
          </p>
        </div>

        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-[#64748B]">Attendance Record</p>
          <p className="font-display font-bold text-xl text-[#171C2B] tabular-nums">
            {student.attendancePercent}%
          </p>
          <p className="text-xs text-[#64748B]">
            {student.attendancePercent >= 75 ? 'Meets graduation threshold' : 'Minimum 75% required'}
          </p>
        </div>
      </div>

      {/* Verification notice when onboarding isn't finished */}
      {(!student.passportUrl || !isPaid) && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display font-semibold text-base text-[#171C2B]">
              Complete Your Admission &amp; Tuition Verification
            </h2>
            <p className="text-sm text-[#475569]">
              You can browse courses, submit admission documents, and view your timetable right
              away. Upload your passport photograph and verify tuition payment to unlock study
              manuals, final exams, and certificate issuance.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            {!student.passportUrl && (
              <button
                type="button"
                onClick={() => onSelectTab('admission')}
                className="px-4 py-2 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Upload Passport
              </button>
            )}
            {!isPaid && (
              <button
                type="button"
                onClick={() => onSelectTab('fees')}
                className="px-4 py-2 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-semibold hover:bg-[#B59356] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Pay Training Fees
              </button>
            )}
          </div>
        </div>
      )}

      {/* Training Lifecycle Table — clean hairline rows covering all student steps */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              Student Training Lifecycle
            </h2>
            <p className="text-xs text-[#64748B]">
              Track every stage from admission and course registration through examination and
              certification.
            </p>
          </div>
          <span className="text-xs font-mono text-[#64748B] whitespace-nowrap shrink-0">
            Cohort: {student.cohort}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-[#64748B] bg-[#F8F9FB]">
                <th className="py-3 px-6">Step</th>
                <th className="py-3 px-4">Student Process</th>
                <th className="py-3 px-4">Current Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lifecycleSteps.map((step) => (
                <tr key={step.number} className="hover:bg-[#F8F9FB]/70 transition-colors">
                  <td className="py-3 px-6 font-mono text-xs tabular-nums text-[#9D7D43]">
                    {step.number}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#171C2B]">{step.label}</td>
                  <td className={`py-3 px-4 text-xs ${getStatusTextClass(step.tone)}`}>
                    {step.status}
                  </td>
                  <td className="py-3 px-6 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectTab(step.tab)}
                      className="text-xs font-semibold text-[#171C2B] underline underline-offset-4 decoration-[#C6A66B] hover:text-[#9D7D43] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {step.action}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upcoming Timetable Preview */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="font-display font-bold text-lg text-[#171C2B]">Upcoming Training Sessions</h2>
          <button
            type="button"
            onClick={() => onSelectTab('timetable')}
            className="text-xs font-semibold text-[#171C2B] underline underline-offset-4 decoration-[#C6A66B] hover:text-[#9D7D43] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Full Timetable
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {student.schedule.slice(0, 3).map((item) => (
            <div
              key={item.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <p className="font-semibold text-sm text-[#171C2B]">{item.title}</p>
                <p className="text-xs text-[#64748B]">
                  {item.venue} · {item.instructor}
                </p>
              </div>
              <span className="font-mono text-xs tabular-nums text-[#9D7D43] whitespace-nowrap shrink-0">
                {item.dateLabel}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * ADMISSIONS & DOCUMENTS PANEL (UC2, UC3, UC4, UC5)
 * ========================================================================= */
const ADMISSION_DOC_TYPES = [
  'National ID / NIN',
  'Academic Certificate',
  'Birth Certificate',
  'Guarantor Letter',
  'Medical Fitness Note',
  'Employment Reference',
];

export const AdmissionsPanel: React.FC<{
  student: StudentProfile;
  passportPreviewSrc: string | null;
  onSubmitApplication: (params: {
    highestQualification: string;
    emergencyContact: string;
    admissionStatement: string;
  }) => Promise<{ok: boolean; message: string}>;
  onUploadDocument: (params: {docType: string; file: File}) => Promise<{ok: boolean; message: string}>;
  onUploadPassport: (file: File) => Promise<{ok: boolean; message: string}>;
  onDownloadFile: (url: string, filename: string) => Promise<{ok: boolean; message: string}>;
}> = ({
  student,
  passportPreviewSrc,
  onSubmitApplication,
  onUploadDocument,
  onUploadPassport,
  onDownloadFile,
}) => {
  const [qualification, setQualification] = useState(student.highestQualification || '');
  const [emergencyContact, setEmergencyContact] = useState(student.emergencyContact || '');
  const [statement, setStatement] = useState(student.admissionStatement || '');
  const [applyBusy, setApplyBusy] = useState(false);

  const [docType, setDocType] = useState(ADMISSION_DOC_TYPES[0]);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docBusy, setDocBusy] = useState(false);

  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [passportBusy, setPassportBusy] = useState(false);

  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);

  const documents: StudentAdmissionDocument[] = student.admissionDocuments ?? [];

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setApplyBusy(true);
    const res = await onSubmitApplication({
      highestQualification: qualification,
      emergencyContact,
      admissionStatement: statement,
    });
    setFeedback({ok: res.ok, text: res.message});
    setApplyBusy(false);
  };

  const handleDocUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile) {
      setFeedback({ok: false, text: 'Please select a document file to upload.'});
      return;
    }
    setFeedback(null);
    setDocBusy(true);
    const res = await onUploadDocument({docType, file: docFile});
    setFeedback({ok: res.ok, text: res.message});
    if (res.ok) setDocFile(null);
    setDocBusy(false);
  };

  const handlePassportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passportFile) {
      setFeedback({ok: false, text: 'Please select a passport photograph first.'});
      return;
    }
    setFeedback(null);
    setPassportBusy(true);
    const res = await onUploadPassport(passportFile);
    setFeedback({ok: res.ok, text: res.message});
    if (res.ok) setPassportFile(null);
    setPassportBusy(false);
  };

  return (
    <div className="space-y-8">
      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-md border text-sm flex items-center gap-2 ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Admission Status Summary */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#64748B]">Admission Status</p>
          <p className="font-display font-bold text-xl text-[#171C2B]">
            {student.admissionStatus || 'Draft'}
          </p>
          <p className="text-xs text-[#64748B]">
            Reviewed by the Academy Admission Officer
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#64748B]">Submitted On</p>
          <p className="font-mono text-sm font-semibold text-[#171C2B] tabular-nums">
            {formatShortDate(student.admissionSubmittedAt)}
          </p>
          <p className="text-xs text-[#64748B]">Clearance: {student.clearanceStatus}</p>
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#64748B]">Supporting Documents</p>
          <p className="font-display font-bold text-xl text-[#171C2B] tabular-nums">
            {documents.length}
          </p>
          <p className="text-xs text-[#64748B]">
            {student.passportUrl ? 'Passport photo verified on file' : 'Passport photo required'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Application Form */}
        <form
          onSubmit={(e) => void handleApply(e)}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-5"
        >
          <div className="space-y-1 border-b border-slate-100 pb-4">
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              Admission Application Details
            </h2>
            <p className="text-xs text-[#64748B]">
              Complete or update your trainee background details for Academy admission processing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="adm-qual"
                className="block text-xs font-semibold text-[#334155]"
              >
                Highest Qualification
              </label>
              <input
                id="adm-qual"
                type="text"
                required
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="e.g., SSCE, OND, HND, B.Sc"
                className="w-full h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="adm-emergency"
                className="block text-xs font-semibold text-[#334155]"
              >
                Emergency Contact (Name &amp; Phone)
              </label>
              <input
                id="adm-emergency"
                type="text"
                required
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="Full name and phone number"
                className="w-full h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="adm-statement"
              className="block text-xs font-semibold text-[#334155]"
            >
              Prior Security Experience or Statement of Intent
            </label>
            <textarea
              id="adm-statement"
              rows={4}
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              placeholder="Briefly describe your motivation for enrolling and any relevant field experience..."
              className="w-full p-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={applyBusy}
              className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {applyBusy ? 'Saving...' : 'Save Admission Application'}
            </button>
          </div>
        </form>

        {/* Passport Photograph Upload */}
        <form
          onSubmit={(e) => void handlePassportSubmit(e)}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-5"
        >
          <div className="space-y-1 border-b border-slate-100 pb-4">
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              Passport Photograph
            </h2>
            <p className="text-xs text-[#64748B]">
              Required for your official Umbra Training Academy Student ID Card.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-24 h-28 rounded-md bg-[#F8F9FB] border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
              {passportPreviewSrc ? (
                <img
                  src={passportPreviewSrc}
                  alt={`${student.fullName} passport`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs text-[#64748B] text-center px-2">No photo</span>
              )}
            </div>
            <div className="space-y-2 text-xs text-[#475569]">
              <p className="font-semibold text-[#171C2B]">
                {student.passportUrl ? 'Passport on file' : 'Upload required'}
              </p>
              <p>Accepted: JPEG, PNG, or WEBP (max 2 MB).</p>
              {student.passportFilename && (
                <p className="font-mono text-[#64748B] truncate max-w-[180px]">
                  {student.passportFilename}
                </p>
              )}
            </div>
          </div>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setPassportFile(e.target.files?.[0] ?? null)}
            className="block w-full text-xs text-[#475569] file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-slate-100 file:text-xs file:font-semibold file:text-[#171C2B] hover:file:bg-slate-200"
          />

          <button
            type="submit"
            disabled={passportBusy || !passportFile}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-semibold hover:bg-[#B59356] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{passportBusy ? 'Uploading...' : 'Upload Passport Photo'}</span>
          </button>
        </form>
      </div>

      {/* Supporting Documents Upload & List */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 space-y-4">
          <div>
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              Supporting Admission Documents
            </h2>
            <p className="text-xs text-[#64748B]">
              Upload identification, academic credentials, guarantor letter, or medical fitness
              confirmation (PDF, JPG, PNG, or WEBP, max 5 MB each).
            </p>
          </div>

          <form
            onSubmit={(e) => void handleDocUpload(e)}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-4 space-y-1">
              <label htmlFor="doc-type" className="block text-xs font-semibold text-[#334155]">
                Document Type
              </label>
              <select
                id="doc-type"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs font-medium text-[#171C2B]"
              >
                {ADMISSION_DOC_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-5 space-y-1">
              <label htmlFor="doc-file" className="block text-xs font-semibold text-[#334155]">
                Choose File
              </label>
              <input
                id="doc-file"
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                className="block w-full h-10 text-xs text-[#475569] file:mr-3 file:h-10 file:px-3 file:rounded-md file:border-0 file:bg-slate-100 file:text-xs file:font-semibold file:text-[#171C2B]"
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={docBusy || !docFile}
                className="w-full h-10 inline-flex items-center justify-center gap-2 px-4 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{docBusy ? 'Uploading...' : 'Upload Document'}</span>
              </button>
            </div>
          </form>
        </div>

        {documents.length === 0 ? (
          <div className="px-6 py-8 text-sm text-[#64748B]">
            No supporting admission documents uploaded yet. Attach your National ID or Academic
            Certificate above to complete your file.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                  <th className="py-3 px-6">Document Type</th>
                  <th className="py-3 px-4">Filename</th>
                  <th className="py-3 px-4">Uploaded</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <tr key={doc.id}>
                    <td className="py-3 px-6 font-semibold text-[#171C2B]">{doc.docType}</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#475569]">{doc.filename}</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#64748B]">
                      {formatShortDate(doc.uploadedAt)}
                    </td>
                    <td className="py-3 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => void onDownloadFile(doc.url, doc.filename)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171C2B] underline underline-offset-4 decoration-[#C6A66B] hover:text-[#9D7D43] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Download</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
 * COURSES & REGISTRATION PANEL (UC6, UC7)
 * ========================================================================= */
export const CoursesPanel: React.FC<{
  student: StudentProfile;
  onEnrollCourse: (title: string) => Promise<{ok: boolean; message: string}>;
}> = ({student, onEnrollCourse}) => {
  const [category, setCategory] = useState<AcademyCourseCategory>('All');
  const [busyTitle, setBusyTitle] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);

  const enrolled: StudentEnrolledCourse[] =
    student.enrolledCourses && student.enrolledCourses.length > 0
      ? student.enrolledCourses
      : [
          {
            code: 'UMB-100',
            title: student.programmeTrack,
            feeNaira: student.courseFeeNaira || 0,
            durationWeeks: student.durationWeeks,
            enrolledAt: student.createdAt,
            status: student.paymentStatus === 'Paid' ? 'In Progress' : 'Enrolled',
          },
        ];

  const enrolledTitles = useMemo(
    () => new Set(enrolled.map((c) => c.title.toLowerCase())),
    [enrolled],
  );

  const filteredCatalogue = useMemo(
    () =>
      category === 'All'
        ? ACADEMY_COURSES
        : ACADEMY_COURSES.filter((c) => c.category === category),
    [category],
  );

  const handleEnroll = async (title: string) => {
    setFeedback(null);
    setBusyTitle(title);
    const res = await onEnrollCourse(title);
    setFeedback({ok: res.ok, text: res.message});
    setBusyTitle(null);
  };

  return (
    <div className="space-y-8">
      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-md border text-sm flex items-center gap-2 ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Enrolled Courses Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              My Registered Courses
            </h2>
            <p className="text-xs text-[#64748B]">
              Active programme enrollments linked to your Student ID.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#64748B] whitespace-nowrap shrink-0">
            {enrolled.length} enrolled
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                <th className="py-3 px-6">Code</th>
                <th className="py-3 px-4">Course Title</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4 text-right">Tuition Fee</th>
                <th className="py-3 px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enrolled.map((c) => (
                <tr key={c.code + c.title}>
                  <td className="py-3 px-6 font-mono text-xs font-medium text-[#9D7D43] whitespace-nowrap">
                    {c.code}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#171C2B]">{c.title}</td>
                  <td className="py-3 px-4 text-xs text-[#475569] tabular-nums whitespace-nowrap">
                    {formatCourseDuration(c.durationWeeks, c.title)}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-right text-[#171C2B] whitespace-nowrap">
                    {formatNaira(c.feeNaira)}
                  </td>
                  <td className="py-3 px-6 text-right text-xs font-semibold text-emerald-700 whitespace-nowrap">
                    {c.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Course Catalogue for Registration (UC6 -> UC7) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              Academy Course Catalogue
            </h2>
            <p className="text-xs text-[#64748B]">
              Browse available tracks and register directly for additional specialist training.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter academy courses"
            className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg overflow-x-auto max-w-full"
          >
            {ACADEMY_COURSE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[#171C2B] text-white'
                    : 'text-[#475569] hover:text-[#171C2B] hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-100">
          {filteredCatalogue.map((course) => {
            const isRegistered = enrolledTitles.has(course.title.toLowerCase());
            return (
              <div
                key={course.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                    <span className="font-mono font-medium text-[#9D7D43]">{course.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{course.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{course.durationLabel}</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#171C2B]">
                    {course.title}
                  </h3>
                  <p className="text-xs text-[#475569]">{course.summary}</p>
                </div>

                <div className="flex sm:flex-row md:flex-col items-center md:items-end justify-between gap-2 shrink-0">
                  <p className="font-mono font-semibold text-sm text-[#171C2B] tabular-nums">
                    {formatNaira(course.feeNaira)}
                  </p>
                  {isRegistered ? (
                    <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap">
                      Registered
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busyTitle === course.title}
                      onClick={() => void handleEnroll(course.title)}
                      className="px-4 py-2 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {busyTitle === course.title ? 'Registering...' : 'Register for Course'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * FEES & RECEIPTS PANEL (UC8, UC26, UC27)
 * ========================================================================= */
export const FeesAndReceiptsPanel: React.FC<{
  student: StudentProfile;
  onSubmitPayment: (params: {
    paymentMethod: PaymentMethod;
    paymentReference: string;
    receiptFile: File | null;
  }) => Promise<{ok: boolean; message: string}>;
  onDownloadFile: (url: string, filename: string) => Promise<{ok: boolean; message: string}>;
}> = ({student, onSubmitPayment, onDownloadFile}) => {
  const [method, setMethod] = useState<PaymentMethod>(
    student.paymentMethod || 'Bank Transfer',
  );
  const [reference, setReference] = useState(student.paymentReference || '');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);

  const enrolled = student.enrolledCourses ?? [];
  const totalFee =
    enrolled.reduce((sum, c) => sum + c.feeNaira, 0) || student.courseFeeNaira || 0;
  const isPaid = student.paymentStatus === 'Paid';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    const res = await onSubmitPayment({
      paymentMethod: method,
      paymentReference: reference.trim(),
      receiptFile,
    });
    setFeedback({ok: res.ok, text: res.message});
    if (res.ok) setReceiptFile(null);
    setBusy(false);
  };

  return (
    <div className="space-y-8">
      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-md border text-sm flex items-center gap-2 ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Fee Breakdown */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg text-[#171C2B]">Tuition Statement</h2>
            <p className="text-xs text-[#64748B]">
              Use Student ID <span className="font-mono">{student.studentId}</span> as your transfer
              reference.
            </p>
          </div>
          <span
            className={`text-xs ${getStatusTextClass(
              isPaid ? 'good' : student.paymentStatus === 'Rejected' ? 'bad' : 'warn',
            )}`}
          >
            {student.paymentStatus || 'Pending Payment'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                <th className="py-3 px-6">Code</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-6 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(enrolled.length > 0
                ? enrolled
                : [
                    {
                      code: 'UMB-100',
                      title: student.programmeTrack,
                      feeNaira: student.courseFeeNaira || 0,
                    },
                  ]
              ).map((c) => (
                <tr key={c.code + c.title}>
                  <td className="py-3 px-6 font-mono text-xs text-[#9D7D43]">{c.code}</td>
                  <td className="py-3 px-4 text-[#171C2B]">{c.title}</td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums text-[#171C2B]">
                    {formatNaira(c.feeNaira)}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#F8F9FB] font-bold">
                <td className="py-3 px-6" colSpan={2}>
                  Total Assessed Tuition
                </td>
                <td className="py-3 px-6 text-right font-mono tabular-nums text-[#171C2B]">
                  {formatNaira(totalFee)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Payment Submission Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4 print:hidden"
        >
          <div className="space-y-1 border-b border-slate-100 pb-3">
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              {isPaid ? 'Payment Verified' : 'Submit Tuition Payment Proof'}
            </h2>
            <p className="text-xs text-[#64748B]">
              Bank transfers, online checkout references, or corporate invoices are verified by the
              Academy Finance Office.
            </p>
          </div>

          {isPaid ? (
            <p className="text-sm text-emerald-800">
              Your primary tuition payment has been verified and confirmed by{' '}
              {student.paymentVerifiedBy || 'Academy Administration'} on{' '}
              {formatShortDate(student.paymentVerifiedAt)}.
            </p>
          ) : (
            <>
              <div className="space-y-1.5">
                <label htmlFor="fee-method" className="block text-xs font-semibold text-[#334155]">
                  Payment Method
                </label>
                <select
                  id="fee-method"
                  value={method}
                  onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                  className="w-full h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#171C2B]"
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Online Checkout">Online Checkout</option>
                  <option value="Corporate Invoice">Corporate Invoice</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="fee-ref" className="block text-xs font-semibold text-[#334155]">
                  Transfer / Transaction Reference
                </label>
                <input
                  id="fee-ref"
                  type="text"
                  required
                  minLength={4}
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="Enter bank transfer or payment reference"
                  className="w-full h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm font-mono text-[#101116]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="fee-receipt" className="block text-xs font-semibold text-[#334155]">
                  Upload Receipt Proof (optional, PDF/Image max 5 MB)
                </label>
                <input
                  id="fee-receipt"
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/webp"
                  onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-xs text-[#475569] file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-slate-100 file:text-xs file:font-semibold file:text-[#171C2B]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {busy ? 'Submitting...' : 'Submit Payment Proof'}
              </button>
            </>
          )}

          {student.paymentReceiptUrl && (
            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() =>
                  void onDownloadFile(
                    student.paymentReceiptUrl!,
                    student.paymentReceiptName || 'payment-proof',
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171C2B] underline underline-offset-4 decoration-[#C6A66B] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download Uploaded Proof ({student.paymentReceiptName || 'Receipt'})</span>
              </button>
            </div>
          )}
        </form>

        {/* Official Printable Payment Receipt (UC27) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <UmbraAcademyLogo variant="light" size="sm" showWordmark={false} showSubmark={false} />
              <div className="space-y-0.5 min-w-0">
                <p className="font-display font-bold text-base text-[#171C2B]">
                  UMBRA Training Academy
                </p>
                <p className="text-xs text-[#64748B]">
                  Official Tuition Receipt · Area 10, Garki, Abuja
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer print:hidden"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print Receipt</span>
            </button>
          </div>

          <dl className="divide-y divide-slate-100 text-xs sm:text-sm">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#64748B]">Student Name</dt>
              <dd className="font-semibold text-[#171C2B] text-right">{student.fullName}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#64748B]">Student ID</dt>
              <dd className="font-mono font-semibold text-[#171C2B]">{student.studentId}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#64748B]">Method</dt>
              <dd className="text-[#171C2B]">{student.paymentMethod || 'Not submitted'}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#64748B]">Reference</dt>
              <dd className="font-mono text-[#171C2B] break-all text-right">
                {student.paymentReference || 'Pending'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#64748B]">Amount</dt>
              <dd className="font-mono font-bold tabular-nums text-[#171C2B]">
                {formatNaira(student.courseFeeNaira || totalFee)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#64748B]">Verification Status</dt>
              <dd
                className={getStatusTextClass(
                  isPaid ? 'good' : student.paymentStatus === 'Rejected' ? 'bad' : 'warn',
                )}
              >
                {student.paymentStatus || 'Pending Payment'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[#64748B]">Verified Date</dt>
              <dd className="font-mono text-xs tabular-nums text-[#475569]">
                {formatShortDate(student.paymentVerifiedAt || student.paymentSubmittedAt)}
              </dd>
            </div>
          </dl>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#9D7D43]">
                Authorised Finance Office
              </p>
              <p className="text-xs text-[#64748B]">
                UMBRA VIP Security Services Limited · Abuja, Nigeria
              </p>
            </div>
            <UmbraOfficialSeal
              size="sm"
              statusLabel={isPaid ? 'PAID' : 'PENDING'}
              subLabel={isPaid ? 'VERIFIED' : 'AWAITING'}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * TIMETABLE & ATTENDANCE PANEL (UC9, UC11, UC22)
 * ========================================================================= */
export const TimetableAndAttendancePanel: React.FC<{student: StudentProfile}> = ({student}) => {
  const attendanceOk = student.attendancePercent >= 75;
  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              Attendance Standing
            </h2>
            <p className="text-xs text-[#64748B]">
              Recorded by Academy Instructors across classroom and practical field sessions. Minimum
              75% attendance is required for graduation eligibility.
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="font-display font-bold text-3xl text-[#171C2B] tabular-nums">
              {student.attendancePercent}%
            </p>
            <p className={`text-xs ${getStatusTextClass(attendanceOk ? 'good' : 'warn')}`}>
              {attendanceOk ? 'Eligible for Final Assessment' : 'Below 75% Requirement'}
            </p>
          </div>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-200 ${
              attendanceOk ? 'bg-emerald-600' : 'bg-amber-500'
            }`}
            style={{width: `${Math.max(0, Math.min(100, student.attendancePercent))}%`}}
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              Cohort Training Timetable
            </h2>
            <p className="text-xs text-[#64748B]">
              {student.programmeTrack} · {student.cohort}
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#64748B] whitespace-nowrap shrink-0">
            {student.schedule.length} sessions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                <th className="py-3 px-6">Date / Schedule</th>
                <th className="py-3 px-4">Training Session</th>
                <th className="py-3 px-4">Venue</th>
                <th className="py-3 px-6">Instructor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {student.schedule.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 px-6 text-center text-sm text-[#64748B]">
                    No training sessions have been published for your cohort yet.
                  </td>
                </tr>
              ) : (
                student.schedule.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3.5 px-6 font-mono text-xs tabular-nums text-[#9D7D43] whitespace-nowrap">
                      {item.dateLabel}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#171C2B]">{item.title}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">{item.venue}</td>
                    <td className="py-3.5 px-6 text-xs text-[#334155] whitespace-nowrap">
                      {item.instructor}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * RESULTS TRANSCRIPT TABLE (UC13, UC24)
 * ========================================================================= */
export const ResultsTranscriptPanel: React.FC<{
  student: StudentProfile;
  assignmentSubmissions: AssignmentSubmissionItem[];
  examSubmission: ExamSubmissionItem | null;
}> = ({student, assignmentSubmissions, examSubmission}) => (
  <div className="space-y-8">
    {/* Final Exam Result Summary */}
    <div className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
      <div className="space-y-1">
        <p className="text-xs font-medium text-[#64748B]">Final Examination</p>
        <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
          {examSubmission?.status === 'Graded' && examSubmission.finalScore !== null
            ? `${examSubmission.finalScore}%`
            : examSubmission
              ? 'Submitted'
              : 'Not Taken'}
        </p>
        <p
          className={`text-xs ${getStatusTextClass(
            examSubmission?.status === 'Graded'
              ? examSubmission.passed
                ? 'good'
                : 'bad'
              : 'muted',
          )}`}
        >
          {examSubmission?.status === 'Graded'
            ? examSubmission.passed
              ? 'Passed'
              : 'Resit Required'
            : examSubmission
              ? 'Awaiting Examiner Grading'
              : 'Complete the exam tab when ready'}
        </p>
      </div>
      <div className="space-y-1">
        <p className="text-xs font-medium text-[#64748B]">Assignments Graded</p>
        <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
          {assignmentSubmissions.filter((a) => a.status === 'Graded').length}/
          {assignmentSubmissions.length}
        </p>
        <p className="text-xs text-[#64748B]">Submitted coursework evaluations</p>
      </div>
      <div className="space-y-1">
        <p className="text-xs font-medium text-[#64748B]">Attendance Score</p>
        <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
          {student.attendancePercent}%
        </p>
        <p className="text-xs text-[#64748B]">Verified by training instructors</p>
      </div>
    </div>

    {/* Module Results Table */}
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <UmbraAcademyLogo variant="light" size="sm" showWordmark={false} showSubmark={false} />
          <div className="min-w-0">
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              Module Assessment Transcript
            </h2>
            <p className="text-xs text-[#64748B]">
              {student.fullName} · {student.studentId} · {student.programmeTrack}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer print:hidden self-start sm:self-auto"
        >
          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Print Transcript</span>
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
              <th className="py-3 px-6">Module Code</th>
              <th className="py-3 px-4">Module Title</th>
              <th className="py-3 px-4">Study Status</th>
              <th className="py-3 px-6 text-right">Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {student.modules.map((mod) => (
              <tr key={mod.id}>
                <td className="py-3 px-6 font-mono text-xs text-[#9D7D43]">{mod.code}</td>
                <td className="py-3 px-4 font-semibold text-[#171C2B]">{mod.title}</td>
                <td className="py-3 px-4 text-xs text-[#475569]">{mod.status}</td>
                <td className="py-3 px-6 text-right font-mono text-xs tabular-nums text-[#171C2B]">
                  {mod.score !== null ? `${mod.score}%` : 'Pending'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* Graded Assignments Table */}
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200">
        <h2 className="font-display font-bold text-lg text-[#171C2B]">Assignment Results</h2>
      </div>
      {assignmentSubmissions.length === 0 ? (
        <div className="px-6 py-8 text-sm text-[#64748B]">
          No assignments submitted yet. Switch to the Assignments view to submit your coursework.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                <th className="py-3 px-6">Code</th>
                <th className="py-3 px-4">Assignment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignmentSubmissions.map((sub) => (
                <tr key={sub.id}>
                  <td className="py-3 px-6 font-mono text-xs text-[#9D7D43]">
                    {sub.assignmentCode}
                  </td>
                  <td className="py-3 px-4 text-[#171C2B]">
                    <p className="font-semibold">{sub.assignmentTitle}</p>
                    {sub.instructorFeedback && (
                      <p className="text-xs text-[#64748B] mt-0.5">{sub.instructorFeedback}</p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#475569]">{sub.status}</td>
                  <td className="py-3 px-6 text-right font-mono text-xs tabular-nums text-[#171C2B]">
                    {sub.score !== null ? `${sub.score}%` : 'Pending'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>

    {/* Official Transcript Seal Footer */}
    <div className="bg-white border border-slate-200 rounded-lg px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#9D7D43]">
          Official Academic Record
        </p>
        <p className="text-xs text-[#64748B]">
          Issued by UMBRA VIP Security Services Limited Training Academy · Area 10, Garki, Abuja.
          Confirm authenticity with the Academy Registrar.
        </p>
      </div>
      <UmbraOfficialSeal size="sm" statusLabel="TRANSCRIPT" subLabel="OFFICIAL" />
    </div>
  </div>
);

/* =========================================================================
 * GRADUATION ELIGIBILITY & PUBLIC CERTIFICATE VERIFIER (UC29, UC32)
 * ========================================================================= */
export const GraduationEligibilityCard: React.FC<{
  student: StudentProfile;
  examSubmission: ExamSubmissionItem | null;
}> = ({student, examSubmission}) => {
  const checks = [
    {label: 'Passport Photograph Uploaded', ok: Boolean(student.passportUrl)},
    {label: 'Tuition Fees Verified (Paid)', ok: student.paymentStatus === 'Paid'},
    {label: 'Attendance Threshold Met (≥ 75%)', ok: student.attendancePercent >= 75},
    {
      label: 'Final Examination Passed',
      ok: Boolean(examSubmission && examSubmission.status === 'Graded' && examSubmission.passed),
    },
    {label: 'Director / Admin Certificate Approval', ok: Boolean(student.certificateApproved)},
  ];
  const passedCount = checks.filter((c) => c.ok).length;

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-lg text-[#171C2B]">
            Graduation Eligibility Check
          </h2>
          <p className="text-xs text-[#64748B]">
            All five criteria must be satisfied before certificate issuance.
          </p>
        </div>
        <span className="font-mono text-xs font-semibold tabular-nums text-[#171C2B] whitespace-nowrap shrink-0">
          {passedCount}/{checks.length} met
        </span>
      </div>
      <div className="divide-y divide-slate-100">
        {checks.map((item) => (
          <div key={item.label} className="px-6 py-3.5 flex items-center justify-between gap-4">
            <span className="text-sm text-[#171C2B]">{item.label}</span>
            <span className={`text-xs ${getStatusTextClass(item.ok ? 'good' : 'muted')}`}>
              {item.ok ? 'Met' : 'Pending'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CertificateVerifierPanel: React.FC<{defaultNumber?: string | null}> = ({
  defaultNumber,
}) => {
  const [certInput, setCertInput] = useState(defaultNumber || '');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{
    valid: boolean;
    certificateNumber?: string;
    fullName?: string;
    programmeTrack?: string;
    cohort?: string;
    issuedAt?: string;
    error?: string;
  } | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = certInput.trim();
    if (!cleaned) return;
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch(
        `/api/portal/certificates/verify/${encodeURIComponent(cleaned)}`,
      );
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({valid: false, error: 'Network error while verifying certificate.'});
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
      <div className="space-y-1">
        <h2 className="font-display font-bold text-lg text-[#171C2B]">
          Verify an Academy Certificate
        </h2>
        <p className="text-xs text-[#64748B]">
          Confirm the authenticity of any approved Umbra Training Academy certificate by number.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleVerify(e)}
        className="flex flex-col sm:flex-row gap-2.5 max-w-xl"
      >
        <input
          type="text"
          value={certInput}
          onChange={(e) => setCertInput(e.target.value)}
          placeholder="Enter certificate number (e.g., UMB-CERT-2026-...)"
          className="flex-1 h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm font-mono text-[#101116]"
        />
        <button
          type="submit"
          disabled={busy || !certInput.trim()}
          className="h-10 inline-flex items-center justify-center gap-2 px-4 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{busy ? 'Checking...' : 'Verify Certificate'}</span>
        </button>
      </form>

      {result && (
        <div
          role="status"
          className={`p-4 rounded-md border text-sm ${
            result.valid
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {result.valid ? (
            <div className="space-y-1">
              <p className="font-semibold text-emerald-800">
                Authentic Academy Certificate Confirmed
              </p>
              <p className="text-xs text-emerald-900">
                Holder: <strong>{result.fullName}</strong> · Track: {result.programmeTrack} ·
                Cohort: {result.cohort} · Issued: {formatShortDate(result.issuedAt)}
              </p>
              <p className="font-mono text-xs text-emerald-800">
                Certificate No: {result.certificateNumber}
              </p>
            </div>
          ) : (
            <p>{result.error || 'Certificate could not be verified.'}</p>
          )}
        </div>
      )}
    </div>
  );
};
