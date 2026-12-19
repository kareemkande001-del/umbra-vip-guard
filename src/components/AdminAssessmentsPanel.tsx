import React, {useState} from 'react';
import {
  BookCheck,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  PlusCircle,
} from 'lucide-react';
import {
  AcademyAssignmentItem,
  FINAL_EXAM_QUESTIONS,
} from '../data/academyAssessments';
import {
  AssignmentSubmissionItem,
  ExamSubmissionItem,
} from './AcademyAssessmentsSection';

interface AdminAssessmentsPanelProps {
  assignments: AcademyAssignmentItem[];
  assignmentSubmissions: AssignmentSubmissionItem[];
  examSubmissions: ExamSubmissionItem[];
  sessionToken: string | null;
  onCreateAssignment: (payload: {
    code: string;
    weekNumber: number;
    title: string;
    description: string;
    deliverables: string;
    dueLabel: string;
  }) => Promise<boolean>;
  onGradeAssignmentSubmission: (
    submissionId: string,
    score: number,
    instructorFeedback: string,
  ) => Promise<void>;
  onGradeExamSubmission: (
    examId: string,
    objectiveScore: number,
    writtenScore: number,
    instructorFeedback: string,
  ) => Promise<void>;
}

function formatDateTimeShort(iso: string | null): string {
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

export const AdminAssessmentsPanel: React.FC<AdminAssessmentsPanelProps> = ({
  assignments,
  assignmentSubmissions,
  examSubmissions,
  sessionToken,
  onCreateAssignment,
  onGradeAssignmentSubmission,
  onGradeExamSubmission,
}) => {
  // Custom assignment creation state
  const [code, setCode] = useState('ASG-W1B');
  const [weekNumber, setWeekNumber] = useState(1);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [dueLabel, setDueLabel] = useState('End of Week · Friday 17:00 WAT');
  const [creating, setCreating] = useState(false);

  // Assignment grading drafts
  const [asgFilter, setAsgFilter] = useState<'all' | 'Submitted' | 'Graded'>('all');
  const [asgScoreDrafts, setAsgScoreDrafts] = useState<Record<string, string>>({});
  const [asgFeedbackDrafts, setAsgFeedbackDrafts] = useState<Record<string, string>>({});
  const [savingAsgId, setSavingAsgId] = useState<string | null>(null);

  // Exam grading drafts
  const [examObjDrafts, setExamObjDrafts] = useState<Record<string, string>>({});
  const [examWrittenDrafts, setExamWrittenDrafts] = useState<Record<string, string>>({});
  const [examFeedbackDrafts, setExamFeedbackDrafts] = useState<Record<string, string>>({});
  const [savingExamId, setSavingExamId] = useState<string | null>(null);
  const [expandedExamId, setExpandedExamId] = useState<string | null>(null);

  const optionLabels = ['A', 'B', 'C', 'D'];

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
        link.download = filename || 'student-assignment';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(blobUrl);
      } catch {
        // ignore download interruption
      }
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const ok = await onCreateAssignment({
        code: code.trim().toUpperCase(),
        weekNumber,
        title: title.trim(),
        description: description.trim(),
        deliverables: deliverables.trim(),
        dueLabel: dueLabel.trim(),
      });
      if (ok) {
        setTitle('');
        setDescription('');
        setDeliverables('');
        setCode(`ASG-W${weekNumber}B`);
      }
    } finally {
      setCreating(false);
    }
  };

  const filteredSubmissions =
    asgFilter === 'all'
      ? assignmentSubmissions
      : assignmentSubmissions.filter((sub) => sub.status === asgFilter);

  return (
    <div className="space-y-8">
      {/* 1. Publish Custom Cohort Assignment */}
      <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <PlusCircle className="w-5 h-5 text-[#C6A66B]" aria-hidden="true" />
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              Publish Training Academy Assignment
            </h2>
          </div>
          <span className="text-xs font-mono text-[#475569] tabular-nums">
            {assignments.length} Active Assignments (4 Weekly + Custom)
          </span>
        </div>

        <form onSubmit={(e) => void handleCreateSubmit(e)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="adm-asg-code" className="block text-xs font-semibold text-[#171C2B] mb-1">
              Assignment Code *
            </label>
            <input
              id="adm-asg-code"
              type="text"
              required
              minLength={3}
              maxLength={32}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g., ASG-W2B"
              className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm font-mono"
            />
          </div>

          <div>
            <label htmlFor="adm-asg-week" className="block text-xs font-semibold text-[#171C2B] mb-1">
              Training Week *
            </label>
            <select
              id="adm-asg-week"
              value={weekNumber}
              onChange={(e) => setWeekNumber(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
            >
              <option value={1}>Week 1</option>
              <option value={2}>Week 2</option>
              <option value={3}>Week 3</option>
              <option value={4}>Week 4</option>
            </select>
          </div>

          <div>
            <label htmlFor="adm-asg-due" className="block text-xs font-semibold text-[#171C2B] mb-1">
              Due Schedule *
            </label>
            <input
              id="adm-asg-due"
              type="text"
              required
              minLength={3}
              maxLength={120}
              value={dueLabel}
              onChange={(e) => setDueLabel(e.target.value)}
              placeholder="End of Week 2 · Friday 17:00 WAT"
              className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="adm-asg-title" className="block text-xs font-semibold text-[#171C2B] mb-1">
              Assignment Title *
            </label>
            <input
              id="adm-asg-title"
              type="text"
              required
              minLength={3}
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Diplomatic Gate Access Protocol Exercise"
              className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="adm-asg-desc" className="block text-xs font-semibold text-[#171C2B] mb-1">
              Scenario &amp; Instructions *
            </label>
            <textarea
              id="adm-asg-desc"
              required
              minLength={10}
              maxLength={3000}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide the operational scenario and instructions for trainees..."
              className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label htmlFor="adm-asg-deliv" className="block text-xs font-semibold text-[#171C2B] mb-1">
              Expected Deliverables *
            </label>
            <textarea
              id="adm-asg-deliv"
              required
              minLength={5}
              maxLength={1000}
              rows={3}
              value={deliverables}
              onChange={(e) => setDeliverables(e.target.value)}
              placeholder="Checklist items students must address..."
              className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-bold hover:bg-[#101116] disabled:opacity-60 cursor-pointer"
            >
              {creating ? 'PUBLISHING ASSIGNMENT...' : 'PUBLISH ASSIGNMENT TO ACADEMY'}
            </button>
          </div>
        </form>
      </div>

      {/* 2. Student Assignment Submissions Queue */}
      <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-[#171C2B]" aria-hidden="true" />
            <div>
              <h2 className="font-display font-bold text-lg text-[#171C2B]">
                Student Assignment Submissions ({assignmentSubmissions.length})
              </h2>
              <p className="text-xs text-[#475569]">
                Review submitted coursework briefs and record instructor marks and remarks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F8F9FB] border border-slate-200 rounded-md w-fit">
            {(
              [
                {id: 'all', label: 'All'},
                {id: 'Submitted', label: 'Pending Grading'},
                {id: 'Graded', label: 'Graded'},
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAsgFilter(opt.id)}
                className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                  asgFilter === opt.id
                    ? 'bg-[#171C2B] text-white'
                    : 'text-[#475569] hover:text-[#171C2B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {filteredSubmissions.length === 0 ? (
          <p className="text-sm text-[#475569] py-3">
            No assignment submissions match this filter yet.
          </p>
        ) : (
          <div className="space-y-4">
            {filteredSubmissions.map((sub) => {
              const scoreVal = asgScoreDrafts[sub.id] ?? (sub.score !== null ? String(sub.score) : '85');
              const feedbackVal = asgFeedbackDrafts[sub.id] ?? sub.instructorFeedback ?? '';
              return (
                <div
                  key={sub.id}
                  className="p-5 rounded-lg bg-[#F8F9FB] border border-slate-200 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-[#9D7D43]">{sub.assignmentCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#171C2B]">{sub.studentIdCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#171C2B]">{sub.studentName}</span>
                    </div>
                    <span className="font-mono tabular-nums">
                      Submitted: {formatDateTimeShort(sub.submittedAt)} · {sub.status}
                      {sub.score !== null ? ` (${sub.score}%)` : ''}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-base text-[#171C2B]">
                    {sub.assignmentTitle}
                  </h3>

                  <div className="p-4 rounded-md bg-white border border-slate-200 text-sm text-[#334155] whitespace-pre-wrap leading-relaxed">
                    {sub.responseText}
                  </div>

                  {sub.attachmentName && (
                    <div className="flex items-center justify-between gap-3 text-xs text-[#334155]">
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#9D7D43]" aria-hidden="true" />
                        <span>Attachment: {sub.attachmentName}</span>
                      </span>
                      {sub.attachmentUrl &&
                        (sub.attachmentUrl.startsWith('/api/portal/assignments/file/') ? (
                          <button
                            type="button"
                            onClick={() =>
                              void handleDownloadAttachment(
                                sub.attachmentUrl!,
                                sub.attachmentName || 'assignment-file',
                              )
                            }
                            className="inline-flex items-center gap-1 font-semibold text-[#171C2B] underline cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Download File</span>
                          </button>
                        ) : (
                          <a
                            href={sub.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#171C2B] underline"
                          >
                            Open Attachment Link
                          </a>
                        ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-200 items-end">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor={`adm-grade-score-${sub.id}`}
                        className="block text-xs font-semibold text-[#171C2B] mb-1"
                      >
                        Score (0–100)
                      </label>
                      <input
                        id={`adm-grade-score-${sub.id}`}
                        type="number"
                        min={0}
                        max={100}
                        value={scoreVal}
                        onChange={(e) =>
                          setAsgScoreDrafts((prev) => ({...prev, [sub.id]: e.target.value}))
                        }
                        className="w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-xs font-mono tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-7">
                      <label
                        htmlFor={`adm-grade-fb-${sub.id}`}
                        className="block text-xs font-semibold text-[#171C2B] mb-1"
                      >
                        Instructor Feedback
                      </label>
                      <input
                        id={`adm-grade-fb-${sub.id}`}
                        type="text"
                        maxLength={1000}
                        value={feedbackVal}
                        onChange={(e) =>
                          setAsgFeedbackDrafts((prev) => ({...prev, [sub.id]: e.target.value}))
                        }
                        placeholder="Add evaluation notes or guidance..."
                        className="w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <button
                        type="button"
                        disabled={savingAsgId === sub.id}
                        onClick={async () => {
                          setSavingAsgId(sub.id);
                          try {
                            const numeric = Math.max(0, Math.min(100, Math.round(Number(scoreVal) || 0)));
                            await onGradeAssignmentSubmission(sub.id, numeric, feedbackVal.trim());
                          } finally {
                            setSavingAsgId(null);
                          }
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] disabled:opacity-60 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{savingAsgId === sub.id ? 'SAVING...' : 'Save Grade'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Final Examination Marking Queue */}
      <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-5">
        <div className="flex items-center gap-2.5">
          <BookCheck className="w-5 h-5 text-[#C6A66B]" aria-hidden="true" />
          <div>
            <h2 className="font-display font-bold text-lg text-[#171C2B]">
              Final Examination Submissions &amp; Marking ({examSubmissions.length})
            </h2>
            <p className="text-xs text-[#475569]">
              Verify Section A objective answers, grade Section B practical case responses, and record official pass/fail outcomes (Pass Mark: 70%).
            </p>
          </div>
        </div>

        {examSubmissions.length === 0 ? (
          <p className="text-sm text-[#475569] py-3">
            No students have submitted the Training Academy Final Examination yet.
          </p>
        ) : (
          <div className="space-y-4">
            {examSubmissions.map((ex) => {
              const objDraft =
                examObjDrafts[ex.id] ?? (ex.objectiveScore !== null ? String(ex.objectiveScore) : '80');
              const writtenDraft =
                examWrittenDrafts[ex.id] ?? (ex.writtenScore !== null ? String(ex.writtenScore) : '80');
              const fbDraft = examFeedbackDrafts[ex.id] ?? ex.instructorFeedback ?? '';
              const previewFinal = Math.round(
                Math.max(0, Math.min(100, Number(objDraft) || 0)) * 0.6 +
                  Math.max(0, Math.min(100, Number(writtenDraft) || 0)) * 0.4,
              );
              const isExpanded = expandedExamId === ex.id;

              return (
                <div
                  key={ex.id}
                  className="p-5 rounded-lg bg-[#F8F9FB] border border-slate-200 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-[#9D7D43]">{ex.examCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#171C2B]">{ex.studentIdCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#171C2B]">{ex.studentName}</span>
                    </div>
                    <span className="font-mono tabular-nums">
                      Submitted: {formatDateTimeShort(ex.submittedAt)} ·{' '}
                      {ex.status === 'Graded'
                        ? `Final ${ex.finalScore}% (${ex.passed ? 'PASSED' : 'RESIT'})`
                        : 'Pending Examiner Grading'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#171C2B]">
                      Section B — Practical Case Response
                    </p>
                    <div className="p-4 rounded-md bg-white border border-slate-200 text-sm text-[#334155] whitespace-pre-wrap leading-relaxed">
                      {ex.writtenResponse}
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => setExpandedExamId(isExpanded ? null : ex.id)}
                      className="text-xs font-semibold text-[#171C2B] underline underline-offset-4 cursor-pointer"
                    >
                      {isExpanded
                        ? 'Hide Section A Question Responses'
                        : 'Inspect Section A Question Responses (10 MCQs)'}
                    </button>

                    {isExpanded && (
                      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {FINAL_EXAM_QUESTIONS.map((q, idx) => {
                          const choiceIdx = Number(ex.answers[idx]);
                          const choiceText =
                            Number.isInteger(choiceIdx) && q.options[choiceIdx]
                              ? `${optionLabels[choiceIdx]}. ${q.options[choiceIdx]}`
                              : 'Unanswered';
                          return (
                            <div
                              key={q.id}
                              className="p-3 rounded bg-white border border-slate-200 text-xs space-y-1"
                            >
                              <p className="font-mono text-[#9D7D43]">
                                Q{q.number} · {q.weekLabel}
                              </p>
                              <p className="font-semibold text-[#171C2B]">{q.prompt}</p>
                              <p className="text-[#334155]">Selected: {choiceText}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-200 items-end">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor={`adm-ex-obj-${ex.id}`}
                        className="block text-xs font-semibold text-[#171C2B] mb-1"
                      >
                        Section A (60%)
                      </label>
                      <input
                        id={`adm-ex-obj-${ex.id}`}
                        type="number"
                        min={0}
                        max={100}
                        value={objDraft}
                        onChange={(e) =>
                          setExamObjDrafts((prev) => ({...prev, [ex.id]: e.target.value}))
                        }
                        className="w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-xs font-mono tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        htmlFor={`adm-ex-wr-${ex.id}`}
                        className="block text-xs font-semibold text-[#171C2B] mb-1"
                      >
                        Section B (40%)
                      </label>
                      <input
                        id={`adm-ex-wr-${ex.id}`}
                        type="number"
                        min={0}
                        max={100}
                        value={writtenDraft}
                        onChange={(e) =>
                          setExamWrittenDrafts((prev) => ({...prev, [ex.id]: e.target.value}))
                        }
                        className="w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-xs font-mono tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label
                        htmlFor={`adm-ex-fb-${ex.id}`}
                        className="block text-xs font-semibold text-[#171C2B] mb-1"
                      >
                        Examiner Remarks (Final Preview: {previewFinal}% ·{' '}
                        {previewFinal >= 70 ? 'PASS' : 'RESIT'})
                      </label>
                      <input
                        id={`adm-ex-fb-${ex.id}`}
                        type="text"
                        maxLength={1000}
                        value={fbDraft}
                        onChange={(e) =>
                          setExamFeedbackDrafts((prev) => ({...prev, [ex.id]: e.target.value}))
                        }
                        placeholder="Add examination feedback..."
                        className="w-full px-3 py-2 rounded-md bg-white border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <button
                        type="button"
                        disabled={savingExamId === ex.id}
                        onClick={async () => {
                          setSavingExamId(ex.id);
                          try {
                            const objNum = Math.max(0, Math.min(100, Math.round(Number(objDraft) || 0)));
                            const wrNum = Math.max(0, Math.min(100, Math.round(Number(writtenDraft) || 0)));
                            await onGradeExamSubmission(ex.id, objNum, wrNum, fbDraft.trim());
                          } finally {
                            setSavingExamId(null);
                          }
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#171C2B] text-white text-xs font-bold hover:bg-[#101116] disabled:opacity-60 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
                        <span>{savingExamId === ex.id ? 'SAVING...' : 'Finalize Exam Grade'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
