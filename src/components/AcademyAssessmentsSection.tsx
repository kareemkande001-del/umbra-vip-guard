import React, {useState} from 'react';
import {
  AlertCircle,
  BookCheck,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  Lock,
  Send,
  Upload,
} from 'lucide-react';
import {
  AcademyAssignmentItem,
  FINAL_EXAM_DETAILS,
  FINAL_EXAM_QUESTIONS,
} from '../data/academyAssessments';

export interface AssignmentSubmissionItem {
  id: string;
  studentDocId: string;
  uid: string;
  studentIdCode: string;
  studentName: string;
  assignmentCode: string;
  assignmentTitle: string;
  weekNumber: number;
  responseText: string;
  attachmentName: string | null;
  attachmentStoredFilename?: string | null;
  attachmentUrl: string | null;
  status: 'Submitted' | 'Graded';
  score: number | null;
  instructorFeedback: string;
  submittedAt: string;
  gradedAt: string | null;
  gradedBy: string | null;
}

export interface ExamSubmissionItem {
  id: string;
  studentDocId: string;
  uid: string;
  studentIdCode: string;
  studentName: string;
  examCode: string;
  examTitle: string;
  answers: string[];
  writtenResponse: string;
  status: 'Submitted' | 'Graded';
  objectiveScore: number | null;
  writtenScore: number | null;
  finalScore: number | null;
  passed: boolean;
  instructorFeedback: string;
  submittedAt: string;
  gradedAt: string | null;
  gradedBy: string | null;
}

interface StudentAssignmentsPanelProps {
  assignments: AcademyAssignmentItem[];
  submissions: AssignmentSubmissionItem[];
  backend: 'express' | 'firebase';
  sessionToken: string | null;
  onSubmitAssignment: (params: {
    assignment: AcademyAssignmentItem;
    responseText: string;
    attachmentFile: File | null;
    attachmentName: string;
    attachmentUrl: string;
  }) => Promise<{ok: boolean; message: string}>;
}

function formatShortDateTime(iso: string | null): string {
  if (!iso) return 'Pending';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-NG', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const StudentAssignmentsPanel: React.FC<StudentAssignmentsPanelProps> = ({
  assignments,
  submissions,
  backend,
  sessionToken,
  onSubmitAssignment,
}) => {
  const [activeCode, setActiveCode] = useState<string>(assignments[0]?.code || '');
  const [draftResponses, setDraftResponses] = useState<Record<string, string>>({});
  const [draftUrls, setDraftUrls] = useState<Record<string, string>>({});
  const [draftDocNames, setDraftDocNames] = useState<Record<string, string>>({});
  const [draftFiles, setDraftFiles] = useState<Record<string, File | null>>({});
  const [submittingCode, setSubmittingCode] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const submittedCount = assignments.filter((a) =>
    submissions.some((s) => s.assignmentCode === a.code),
  ).length;
  const gradedList = submissions.filter((s) => s.status === 'Graded' && typeof s.score === 'number');
  const averageScore =
    gradedList.length > 0
      ? Math.round(gradedList.reduce((acc, s) => acc + (s.score || 0), 0) / gradedList.length)
      : null;

  const handleDownloadAttachment = async (url: string, filename: string) => {
    if (url.startsWith('/api/portal/assignments/file/') && sessionToken) {
      try {
        const res = await fetch(url, {
          headers: {Authorization: `Bearer ${sessionToken}`},
        });
        if (!res.ok) return;
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename || 'assignment-attachment';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(blobUrl);
      } catch {
        // ignore download interruption
      }
    }
  };

  const handleFormSubmit = async (e: React.FormEvent, assignment: AcademyAssignmentItem) => {
    e.preventDefault();
    setFeedbackBanner(null);

    const existing = submissions.find((s) => s.assignmentCode === assignment.code);
    const responseText = (draftResponses[assignment.code] ?? existing?.responseText ?? '').trim();
    const attachmentUrl = (
      draftUrls[assignment.code] ??
      (existing?.attachmentUrl?.startsWith('https://') ? existing.attachmentUrl : '')
    ).trim();
    const attachmentName = (
      draftDocNames[assignment.code] ??
      existing?.attachmentName ??
      ''
    ).trim();
    const attachmentFile = draftFiles[assignment.code] ?? null;

    if (responseText.length < 10) {
      setFeedbackBanner({
        type: 'error',
        text: `Please enter at least 10 characters in your written submission for ${assignment.code}.`,
      });
      return;
    }

    if (attachmentUrl && !attachmentUrl.startsWith('https://')) {
      setFeedbackBanner({
        type: 'error',
        text: 'External supporting link must start with https://',
      });
      return;
    }

    setSubmittingCode(assignment.code);
    try {
      const result = await onSubmitAssignment({
        assignment,
        responseText,
        attachmentFile,
        attachmentName,
        attachmentUrl,
      });
      setFeedbackBanner({
        type: result.ok ? 'success' : 'error',
        text: result.message,
      });
      if (result.ok) {
        setDraftFiles((prev) => ({...prev, [assignment.code]: null}));
      }
    } finally {
      setSubmittingCode(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="p-6 rounded-lg bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#9D7D43]">
            Practical Coursework &amp; Assessments
          </p>
          <h2 className="font-display font-bold text-xl text-[#171C2B]">
            Academy Assignments &amp; Submission Desk
          </h2>
          <p className="text-sm text-[#475569]">
            Complete each weekly brief and submit your written operational response or supporting documentation below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#334155] shrink-0">
          <div>
            <p className="text-[#64748B] font-mono uppercase">Submitted</p>
            <p className="font-mono font-bold text-lg text-[#171C2B] tabular-nums">
              {submittedCount} / {assignments.length}
            </p>
          </div>
          <div>
            <p className="text-[#64748B] font-mono uppercase">Graded</p>
            <p className="font-mono font-bold text-lg text-[#171C2B] tabular-nums">
              {gradedList.length}
            </p>
          </div>
          <div>
            <p className="text-[#64748B] font-mono uppercase">Average</p>
            <p className="font-mono font-bold text-lg text-[#9D7D43] tabular-nums">
              {averageScore !== null ? `${averageScore}%` : 'Pending'}
            </p>
          </div>
        </div>
      </div>

      {feedbackBanner && (
        <div
          className={`p-4 rounded-md border text-sm flex items-start gap-2.5 ${
            feedbackBanner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
          role={feedbackBanner.type === 'success' ? 'status' : 'alert'}
        >
          {feedbackBanner.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{feedbackBanner.text}</span>
        </div>
      )}

      {/* Assignments Grid + Active Submission Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          {assignments.map((asg) => {
            const sub = submissions.find((s) => s.assignmentCode === asg.code);
            const isSelected = activeCode === asg.code;
            return (
              <button
                key={asg.code}
                type="button"
                onClick={() => setActiveCode(asg.code)}
                className={`w-full text-left p-5 rounded-lg border transition-colors cursor-pointer space-y-2 ${
                  isSelected
                    ? 'bg-[#171C2B] border-[#171C2B] text-white'
                    : 'bg-white border-slate-200 text-[#171C2B] hover:border-slate-400'
                }`}
              >
                <div
                  className={`flex items-center justify-between text-xs font-mono ${
                    isSelected ? 'text-[#C6A66B]' : 'text-[#475569]'
                  }`}
                >
                  <span>
                    {asg.code} · Week {asg.weekNumber}
                  </span>
                  <span className="tabular-nums">
                    {sub
                      ? sub.status === 'Graded'
                        ? `Graded · ${sub.score ?? 0}%`
                        : 'Submitted'
                      : 'Pending Submission'}
                  </span>
                </div>
                <p className="font-display font-bold text-base leading-snug">{asg.title}</p>
                <p
                  className={`text-xs ${
                    isSelected ? 'text-[#B8BEC9]' : 'text-[#64748B]'
                  }`}
                >
                  Due: {asg.dueLabel}
                </p>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          {assignments
            .filter((asg) => asg.code === activeCode)
            .map((asg) => {
              const existing = submissions.find((s) => s.assignmentCode === asg.code);
              const isGraded = existing?.status === 'Graded';
              const currentText =
                draftResponses[asg.code] ?? existing?.responseText ?? '';
              const currentUrl =
                draftUrls[asg.code] ??
                (existing?.attachmentUrl?.startsWith('https://') ? existing.attachmentUrl : '');
              const currentDocName =
                draftDocNames[asg.code] ?? existing?.attachmentName ?? '';
              const pickedFile = draftFiles[asg.code] ?? null;

              return (
                <div
                  key={asg.code}
                  className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-6"
                >
                  <div className="space-y-2 pb-4 border-b border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                      <span className="font-mono font-bold text-[#9D7D43]">
                        {asg.code} · Week {asg.weekNumber} · Max {asg.maxScore} Marks
                      </span>
                      <span className="font-mono">Due: {asg.dueLabel}</span>
                    </div>
                    <h3 className="font-display font-bold text-xl text-[#171C2B]">{asg.title}</h3>
                    <p className="text-sm text-[#334155] leading-relaxed">{asg.description}</p>
                    <div className="pt-2 text-xs text-[#475569] space-y-1">
                      <p className="font-semibold text-[#171C2B]">Required Deliverables</p>
                      <p>{asg.deliverables}</p>
                    </div>
                  </div>

                  {existing && (
                    <div className="p-4 rounded-md bg-[#F8F9FB] border border-slate-200 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#171C2B]">
                          Submission Status: {existing.status}
                        </span>
                        <span className="font-mono tabular-nums text-[#475569]">
                          Submitted: {formatShortDateTime(existing.submittedAt)}
                        </span>
                      </div>

                      {existing.status === 'Graded' && (
                        <div className="pt-2 border-t border-slate-200 space-y-1">
                          <p className="font-mono font-bold text-sm text-emerald-800 tabular-nums">
                            Awarded Score: {existing.score} / {asg.maxScore}
                          </p>
                          {existing.instructorFeedback && (
                            <p className="text-[#334155]">
                              <strong className="text-[#171C2B]">Instructor Remarks:</strong>{' '}
                              {existing.instructorFeedback}
                            </p>
                          )}
                          <p className="text-[#64748B]">
                            Graded by {existing.gradedBy || 'Instructor'} on{' '}
                            {formatShortDateTime(existing.gradedAt)}
                          </p>
                        </div>
                      )}

                      {existing.attachmentName && (
                        <div className="pt-1 flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-1.5 text-[#334155] truncate">
                            <FileText className="w-3.5 h-3.5 text-[#9D7D43] shrink-0" aria-hidden="true" />
                            <span>Attached: {existing.attachmentName}</span>
                          </span>
                          {existing.attachmentUrl &&
                            (existing.attachmentUrl.startsWith('/api/portal/assignments/file/') ? (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleDownloadAttachment(
                                    existing.attachmentUrl!,
                                    existing.attachmentName || 'attachment',
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[#171C2B] font-semibold underline cursor-pointer shrink-0"
                              >
                                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Download</span>
                              </button>
                            ) : (
                              <a
                                href={existing.attachmentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#171C2B] font-semibold underline shrink-0"
                              >
                                Open Link
                              </a>
                            ))}
                        </div>
                      )}
                    </div>
                  )}

                  {isGraded ? (
                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-[#171C2B] flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>Your Graded Written Submission</span>
                      </p>
                      <div className="p-4 rounded-md bg-[#F8F9FB] border border-slate-200 text-sm text-[#334155] whitespace-pre-wrap leading-relaxed">
                        {existing.responseText}
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={(e) => void handleFormSubmit(e, asg)} className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor={`asg-text-${asg.code}`}
                            className="text-sm font-semibold text-[#171C2B]"
                          >
                            Written Assignment Submission *
                          </label>
                          <span className="text-xs font-mono tabular-nums text-[#64748B]">
                            {currentText.length} / 5000
                          </span>
                        </div>
                        <textarea
                          id={`asg-text-${asg.code}`}
                          required
                          minLength={10}
                          maxLength={5000}
                          rows={7}
                          value={currentText}
                          onChange={(e) =>
                            setDraftResponses((prev) => ({
                              ...prev,
                              [asg.code]: e.target.value,
                            }))
                          }
                          placeholder="Write your complete operational brief, checklist, or incident report response here..."
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] leading-relaxed"
                        />
                      </div>

                      {backend === 'express' ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor={`asg-file-${asg.code}`}
                              className="block text-xs font-semibold text-[#171C2B] mb-1.5"
                            >
                              Upload Supporting File (Optional · PDF/DOCX/TXT/Image, max 5 MB)
                            </label>
                            <label
                              htmlFor={`asg-file-${asg.code}`}
                              className="flex items-center gap-2 px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-dashed border-slate-300 hover:border-[#171C2B] text-xs text-[#334155] cursor-pointer"
                            >
                              <Upload className="w-4 h-4 text-[#9D7D43] shrink-0" aria-hidden="true" />
                              <span className="truncate">
                                {pickedFile ? pickedFile.name : 'Choose document file...'}
                              </span>
                            </label>
                            <input
                              id={`asg-file-${asg.code}`}
                              type="file"
                              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
                              onChange={(e) =>
                                setDraftFiles((prev) => ({
                                  ...prev,
                                  [asg.code]: e.target.files?.[0] || null,
                                }))
                              }
                              className="sr-only"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`asg-url-${asg.code}`}
                              className="block text-xs font-semibold text-[#171C2B] mb-1.5"
                            >
                              Or External HTTPS Document Link (Optional)
                            </label>
                            <input
                              id={`asg-url-${asg.code}`}
                              type="url"
                              value={currentUrl}
                              onChange={(e) =>
                                setDraftUrls((prev) => ({
                                  ...prev,
                                  [asg.code]: e.target.value,
                                }))
                              }
                              placeholder="https://docs.google.com/..."
                              className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor={`asg-docname-${asg.code}`}
                              className="block text-xs font-semibold text-[#171C2B] mb-1.5"
                            >
                              Supporting Document Title (Optional)
                            </label>
                            <input
                              id={`asg-docname-${asg.code}`}
                              type="text"
                              maxLength={180}
                              value={currentDocName}
                              onChange={(e) =>
                                setDraftDocNames((prev) => ({
                                  ...prev,
                                  [asg.code]: e.target.value,
                                }))
                              }
                              placeholder="e.g., Area10_Post_Order_Draft.pdf"
                              className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`asg-url-${asg.code}`}
                              className="block text-xs font-semibold text-[#171C2B] mb-1.5"
                            >
                              Cloud Document Link (Optional HTTPS URL)
                            </label>
                            <input
                              id={`asg-url-${asg.code}`}
                              type="url"
                              value={currentUrl}
                              onChange={(e) =>
                                setDraftUrls((prev) => ({
                                  ...prev,
                                  [asg.code]: e.target.value,
                                }))
                              }
                              placeholder="https://drive.google.com/..."
                              className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <p className="text-xs text-[#64748B]">
                          You may edit and resubmit until an instructor marks this assignment.
                        </p>
                        <button
                          type="submit"
                          disabled={submittingCode === asg.code}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-bold hover:bg-[#101116] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Send className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {submittingCode === asg.code
                              ? 'SUBMITTING...'
                              : existing
                                ? 'UPDATE SUBMISSION'
                                : 'SUBMIT ASSIGNMENT'}
                          </span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};

interface StudentExamPanelProps {
  examSubmission: ExamSubmissionItem | null;
  onSubmitExam: (params: {
    answers: string[];
    writtenResponse: string;
  }) => Promise<{ok: boolean; message: string}>;
}

export const StudentExamPanel: React.FC<StudentExamPanelProps> = ({
  examSubmission,
  onSubmitExam,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [writtenResponse, setWrittenResponse] = useState('');
  const [confirmingSubmit, setConfirmingSubmit] = useState(false);
  const [examBusy, setExamBusy] = useState(false);
  const [examMessage, setExamMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const answeredCount = FINAL_EXAM_QUESTIONS.filter(
    (q) => typeof selectedAnswers[q.id] === 'string',
  ).length;
  const allObjectiveAnswered = answeredCount === FINAL_EXAM_QUESTIONS.length;
  const optionLabels = ['A', 'B', 'C', 'D'];

  const handleConfirmExamSubmit = async () => {
    setExamMessage(null);
    if (!allObjectiveAnswered) {
      setExamMessage({
        type: 'error',
        text: `Please answer all ${FINAL_EXAM_QUESTIONS.length} Section A objective questions before submitting.`,
      });
      setConfirmingSubmit(false);
      return;
    }
    if (writtenResponse.trim().length < 10) {
      setExamMessage({
        type: 'error',
        text: 'Please complete your Section B written case response (minimum 10 characters).',
      });
      setConfirmingSubmit(false);
      return;
    }

    const orderedAnswers = FINAL_EXAM_QUESTIONS.map((q) => selectedAnswers[q.id]);
    setExamBusy(true);
    try {
      const res = await onSubmitExam({
        answers: orderedAnswers,
        writtenResponse: writtenResponse.trim(),
      });
      setExamMessage({
        type: res.ok ? 'success' : 'error',
        text: res.message,
      });
      setConfirmingSubmit(false);
    } finally {
      setExamBusy(false);
    }
  };

  if (examSubmission) {
    return (
      <div className="space-y-6">
        <div className="p-6 sm:p-8 rounded-lg bg-[#171C2B] text-white space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#C6A66B]">
            <span>{examSubmission.examCode}</span>
            <span>Submitted: {formatShortDateTime(examSubmission.submittedAt)}</span>
          </div>
          <h2 className="font-display font-bold text-2xl text-white">
            {examSubmission.examTitle}
          </h2>
          <p className="text-sm text-[#B8BEC9] max-w-2xl">
            {examSubmission.status === 'Graded'
              ? 'Your official Training Academy examination has been marked and verified by an administrator.'
              : 'Your examination has been recorded and locked. Your objective answers and practical case response are awaiting final examiner verification.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-3 border-t border-white/10">
            <div>
              <p className="text-xs font-mono text-[#94A3B8]">Exam Status</p>
              <p className="font-display font-bold text-lg text-white mt-0.5">
                {examSubmission.status === 'Graded' ? 'Graded' : 'Under Review'}
              </p>
            </div>
            <div>
              <p className="text-xs font-mono text-[#94A3B8]">Section A (Objective)</p>
              <p className="font-mono font-bold text-lg text-[#C6A66B] tabular-nums mt-0.5">
                {examSubmission.objectiveScore !== null
                  ? `${examSubmission.objectiveScore}%`
                  : 'Pending Review'}
              </p>
            </div>
            <div>
              <p className="text-xs font-mono text-[#94A3B8]">Section B (Practical Case)</p>
              <p className="font-mono font-bold text-lg text-white tabular-nums mt-0.5">
                {examSubmission.writtenScore !== null
                  ? `${examSubmission.writtenScore}%`
                  : 'Pending Review'}
              </p>
            </div>
            <div>
              <p className="text-xs font-mono text-[#94A3B8]">Final Result</p>
              <p
                className={`font-mono font-bold text-lg tabular-nums mt-0.5 ${
                  examSubmission.status === 'Graded'
                    ? examSubmission.passed
                      ? 'text-emerald-400'
                      : 'text-amber-300'
                    : 'text-[#B8BEC9]'
                }`}
              >
                {examSubmission.finalScore !== null
                  ? `${examSubmission.finalScore}% · ${examSubmission.passed ? 'PASSED' : 'RESIT'}`
                  : 'Awaiting Examiner'}
              </p>
            </div>
          </div>

          {examSubmission.instructorFeedback && (
            <div className="p-4 rounded-md bg-white/5 border border-white/15 text-sm text-[#E2E8F0]">
              <strong className="text-[#C6A66B]">Examiner Remarks:</strong>{' '}
              {examSubmission.instructorFeedback}
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-5">
          <h3 className="font-display font-bold text-lg text-[#171C2B]">
            Recorded Exam Submission Receipt
          </h3>

          <div className="space-y-3">
            {FINAL_EXAM_QUESTIONS.map((q, idx) => {
              const chosenIdx = Number(examSubmission.answers[idx]);
              const chosenText =
                Number.isInteger(chosenIdx) && q.options[chosenIdx]
                  ? `${optionLabels[chosenIdx]}. ${q.options[chosenIdx]}`
                  : 'No selection';
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-md bg-[#F8F9FB] border border-slate-200 space-y-1 text-xs"
                >
                  <p className="font-mono text-[#9D7D43]">
                    Question {q.number} · {q.weekLabel}
                  </p>
                  <p className="font-semibold text-sm text-[#171C2B]">{q.prompt}</p>
                  <p className="text-[#334155] pt-1">
                    <strong className="text-[#171C2B]">Recorded Answer:</strong> {chosenText}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="pt-2 space-y-2">
            <p className="text-sm font-semibold text-[#171C2B]">
              Section B — Practical Case Response
            </p>
            <div className="p-4 rounded-md bg-[#F8F9FB] border border-slate-200 text-sm text-[#334155] whitespace-pre-wrap leading-relaxed">
              {examSubmission.writtenResponse}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Exam Briefing Banner */}
      <div className="p-6 sm:p-8 rounded-lg bg-[#171C2B] text-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#C6A66B]">
          <span>
            {FINAL_EXAM_DETAILS.code} · {FINAL_EXAM_DETAILS.durationLabel}
          </span>
          <span>Pass Mark: {FINAL_EXAM_DETAILS.passMarkPercent}%</span>
        </div>
        <h2 className="font-display font-bold text-2xl text-white">
          {FINAL_EXAM_DETAILS.title}
        </h2>
        <p className="text-sm text-[#B8BEC9] max-w-3xl leading-relaxed">
          {FINAL_EXAM_DETAILS.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-[#E2E8F0]">
          <span className="font-mono tabular-nums">
            Section A Progress: {answeredCount} / {FINAL_EXAM_QUESTIONS.length} Answered
          </span>
          <span className="font-mono tabular-nums">
            Section B Written Case:{' '}
            {writtenResponse.trim().length >= 10 ? 'Ready' : 'Minimum 10 characters required'}
          </span>
          <span className="text-[#C6A66B]">
            Weighting: 60% Section A Objective · 40% Section B Practical Case
          </span>
        </div>
      </div>

      {examMessage && (
        <div
          className={`p-4 rounded-md border text-sm flex items-start gap-2.5 ${
            examMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
          role={examMessage.type === 'success' ? 'status' : 'alert'}
        >
          {examMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{examMessage.text}</span>
        </div>
      )}

      {/* Section A: Objective Multiple Choice */}
      <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#9D7D43]">
              Section A · 60% Weight
            </p>
            <h3 className="font-display font-bold text-lg text-[#171C2B]">
              Objective Operational Assessment (10 Questions)
            </h3>
          </div>
          <BookCheck className="w-5 h-5 text-[#C6A66B]" aria-hidden="true" />
        </div>

        <div className="space-y-6">
          {FINAL_EXAM_QUESTIONS.map((q) => (
            <fieldset key={q.id} className="space-y-3 pb-6 border-b border-slate-100 last:border-b-0 last:pb-0">
              <legend className="space-y-1">
                <span className="block text-xs font-mono text-[#9D7D43]">
                  Question {q.number} · {q.weekLabel}
                </span>
                <span className="block font-display font-bold text-base text-[#171C2B]">
                  {q.prompt}
                </span>
              </legend>

              <div className="grid grid-cols-1 gap-2.5 pt-1">
                {q.options.map((opt, optIndex) => {
                  const val = String(optIndex);
                  const isChecked = selectedAnswers[q.id] === val;
                  return (
                    <label
                      key={val}
                      className={`flex items-start gap-3 p-3.5 rounded-md border text-sm cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-[#171C2B] border-[#171C2B] text-white'
                          : 'bg-[#F8F9FB] border-slate-200 text-[#171C2B] hover:border-slate-400'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`exam-${q.id}`}
                        value={val}
                        checked={isChecked}
                        onChange={() =>
                          setSelectedAnswers((prev) => ({
                            ...prev,
                            [q.id]: val,
                          }))
                        }
                        className="mt-1 accent-[#C6A66B]"
                      />
                      <span>
                        <strong className="font-mono mr-2">{optionLabels[optIndex]}.</strong>
                        {opt}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      </div>

      {/* Section B: Written Practical Case */}
      <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-4">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#9D7D43]">
              Section B · 40% Weight
            </p>
            <h3 className="font-display font-bold text-lg text-[#171C2B]">
              Practical Case Scenario Response
            </h3>
          </div>
          <ClipboardCheck className="w-5 h-5 text-[#C6A66B]" aria-hidden="true" />
        </div>

        <p className="text-sm text-[#334155] leading-relaxed bg-[#F8F9FB] p-4 rounded-md border border-slate-200">
          {FINAL_EXAM_DETAILS.writtenPrompt}
        </p>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="exam-written-response"
              className="text-sm font-semibold text-[#171C2B]"
            >
              Your Case Analysis &amp; Response Protocol *
            </label>
            <span className="text-xs font-mono tabular-nums text-[#64748B]">
              {writtenResponse.length} / 4000
            </span>
          </div>
          <textarea
            id="exam-written-response"
            rows={7}
            maxLength={4000}
            value={writtenResponse}
            onChange={(e) => setWrittenResponse(e.target.value)}
            placeholder="Detail your reception containment, SOC camera verification, executive advance briefing, and incident documentation..."
            className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116] leading-relaxed"
          />
        </div>

        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#475569]">
            Official examinations permit a single submission. Review all answers carefully before submitting.
          </p>

          {!confirmingSubmit ? (
            <button
              type="button"
              onClick={() => {
                setExamMessage(null);
                if (!allObjectiveAnswered) {
                  setExamMessage({
                    type: 'error',
                    text: `Please answer all ${FINAL_EXAM_QUESTIONS.length} objective questions in Section A (${answeredCount}/${FINAL_EXAM_QUESTIONS.length} completed).`,
                  });
                  return;
                }
                if (writtenResponse.trim().length < 10) {
                  setExamMessage({
                    type: 'error',
                    text: 'Please write at least 10 characters in Section B before submitting.',
                  });
                  return;
                }
                setConfirmingSubmit(true);
              }}
              className="px-6 py-3 rounded-md bg-[#171C2B] text-white text-xs font-bold hover:bg-[#101116] cursor-pointer whitespace-nowrap shrink-0"
            >
              REVIEW &amp; SUBMIT EXAM
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={examBusy}
                onClick={() => setConfirmingSubmit(false)}
                className="px-4 py-2.5 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 cursor-pointer"
              >
                Back to Edit
              </button>
              <button
                type="button"
                disabled={examBusy}
                onClick={() => void handleConfirmExamSubmit()}
                className="px-5 py-2.5 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
              >
                {examBusy ? 'SUBMITTING EXAM...' : 'CONFIRM OFFICIAL SUBMISSION'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
