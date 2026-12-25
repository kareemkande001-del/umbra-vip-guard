import React, {useMemo, useState} from 'react';
import {
  CheckCircle2,
  Download,
  Printer,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import {
  AcademyCourseRecord,
  AcademyInstructorRecord,
  AcademyScheduleRecord,
  AdminSubmissionItem,
  LoginLogEntry,
  StudentProfile,
} from '../context/AcademyPortalContext';
import {ExamSubmissionItem, AssignmentSubmissionItem} from './AcademyAssessmentsSection';
import {ACADEMY_COURSE_CATEGORIES, ACADEMY_COURSES} from '../data/academySiteData';
import {formatNaira, PORTAL_PROGRAMME_TRACKS} from '../data/siteData';
import {CertificateVerifierPanel} from './StudentDashboardPanels';

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return 'Not set';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-NG', {year: 'numeric', month: 'short', day: '2-digit'});
}

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return 'Never';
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

function statusClass(state: 'good' | 'warn' | 'bad' | 'muted'): string {
  if (state === 'good') return 'text-emerald-700 font-semibold';
  if (state === 'warn') return 'text-amber-700 font-semibold';
  if (state === 'bad') return 'text-red-700 font-semibold';
  return 'text-[#64748B] font-medium';
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* =========================================================================
 * 1. MANAGE ADMISSIONS (Admission Officer)
 * ========================================================================= */
export const AdminAdmissionsPanel: React.FC<{
  students: StudentProfile[];
  onUpdateStudent: (id: string, payload: Record<string, unknown>) => Promise<{ok: boolean; message: string}>;
  onDownloadFile: (url: string, filename: string) => Promise<{ok: boolean; message: string}>;
}> = ({students, onUpdateStudent, onDownloadFile}) => {
  const [filter, setFilter] = useState<string>('All');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'All') return students;
    return students.filter((s) => (s.admissionStatus || 'Draft') === filter);
  }, [students, filter]);

  const handleSet = async (id: string, admissionStatus: string) => {
    setBusyId(id);
    await onUpdateStudent(id, {admissionStatus});
    setBusyId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#475569]">
          Review applicant qualifications, emergency contacts, passport files, and supporting
          admission documents before clearing trainees for full Academy enrolment.
        </p>
        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg overflow-x-auto max-w-full shrink-0">
          {['All', 'Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                filter === st
                  ? 'bg-[#171C2B] text-white'
                  : 'text-[#475569] hover:bg-slate-100 hover:text-[#171C2B]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-100">
        {filtered.length === 0 ? (
          <div className="p-8 text-sm text-[#64748B]">No admission applications match this filter.</div>
        ) : (
          filtered.map((stu) => {
            const st = stu.admissionStatus || 'Draft';
            const docs = stu.admissionDocuments ?? [];
            return (
              <div key={stu.id} className="p-6 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                      <span className="font-mono text-[#9D7D43] font-medium">{stu.studentId}</span>
                      <span aria-hidden="true">·</span>
                      <span>{stu.email}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={statusClass(
                          st === 'Approved'
                            ? 'good'
                            : st === 'Rejected'
                              ? 'bad'
                              : st === 'Submitted' || st === 'Under Review'
                                ? 'warn'
                                : 'muted',
                        )}
                      >
                        {st}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-[#171C2B]">
                      {stu.fullName}
                    </h3>
                    <p className="text-xs text-[#475569]">{stu.programmeTrack} · {stu.cohort}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === stu.id || st === 'Under Review'}
                      onClick={() => void handleSet(stu.id, 'Under Review')}
                      className="px-3 py-1.5 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                    >
                      Mark Review
                    </button>
                    <button
                      type="button"
                      disabled={busyId === stu.id || st === 'Approved'}
                      onClick={() => void handleSet(stu.id, 'Approved')}
                      className="px-3 py-1.5 rounded-md bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                    >
                      Approve Admission
                    </button>
                    <button
                      type="button"
                      disabled={busyId === stu.id || st === 'Rejected'}
                      onClick={() => void handleSet(stu.id, 'Rejected')}
                      className="px-3 py-1.5 rounded-md border border-red-300 text-red-700 text-xs font-semibold hover:bg-red-50 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100 text-xs">
                  <div>
                    <p className="text-[#64748B]">Qualification</p>
                    <p className="font-medium text-[#171C2B]">
                      {stu.highestQualification || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">Emergency Contact</p>
                    <p className="font-medium text-[#171C2B]">
                      {stu.emergencyContact || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">Passport Photo</p>
                    <p className={statusClass(stu.passportUrl ? 'good' : 'warn')}>
                      {stu.passportUrl ? 'Uploaded' : 'Missing'}
                    </p>
                  </div>
                </div>

                {stu.admissionStatement && (
                  <p className="text-xs text-[#475569] italic">"{stu.admissionStatement}"</p>
                )}

                {docs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <span className="text-xs font-semibold text-[#64748B]">Uploaded Documents:</span>
                    {docs.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => void onDownloadFile(doc.url, doc.filename)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171C2B] underline underline-offset-4 decoration-[#C6A66B] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{doc.docType}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* =========================================================================
 * 2. MANAGE COURSES & PROGRAMMES (Administrator)
 * ========================================================================= */
export const AdminCoursesPanel: React.FC<{
  customCourses: AcademyCourseRecord[];
  onCreateCourse: (payload: {
    code: string;
    title: string;
    category: string;
    durationWeeks: number;
    feeNaira: number;
    summary: string;
  }) => Promise<{ok: boolean; message: string}>;
  onDeleteCourse: (id: string) => Promise<{ok: boolean; message: string}>;
}> = ({customCourses, onCreateCourse, onDeleteCourse}) => {
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('Core & Protection');
  const [durationWeeks, setDurationWeeks] = useState('');
  const [feeNaira, setFeeNaira] = useState('');
  const [summary, setSummary] = useState('');
  const [busy, setBusy] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await onCreateCourse({
      code,
      title,
      category,
      durationWeeks: Number(durationWeeks),
      feeNaira: Number(feeNaira),
      summary,
    });
    if (res.ok) {
      setCode('');
      setTitle('');
      setSummary('');
    }
    setBusy(false);
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={(e) => void handleAdd(e)}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
      >
        <div>
          <h2 className="font-display font-bold text-lg text-[#171C2B]">
            Add New Course or Programme
          </h2>
          <p className="text-xs text-[#64748B]">
            Create custom courses stored in MongoDB alongside the 12 core Academy tracks.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Course Code"
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs font-mono text-[#101116]"
          />
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Programme Title"
            className="sm:col-span-2 h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#171C2B]"
          >
            {ACADEMY_COURSE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            max={52}
            required
            value={durationWeeks}
            onChange={(e) => setDurationWeeks(e.target.value)}
            placeholder="Duration (weeks)"
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs tabular-nums text-[#101116]"
          />
          <input
            type="number"
            min={5000}
            max={5000000}
            required
            value={feeNaira}
            onChange={(e) => setFeeNaira(e.target.value)}
            placeholder="Fee (NGN)"
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs tabular-nums text-[#101116]"
          />
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Short course overview"
            className="sm:col-span-2 h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          {busy ? 'Saving...' : 'Add Programme'}
        </button>
      </form>

      {customCourses.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display font-bold text-base text-[#171C2B]">
              Custom Academy Programmes ({customCourses.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                  <th className="py-3 px-6">Code</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4 text-right">Fee</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customCourses.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-6 font-mono text-xs text-[#9D7D43]">{c.code}</td>
                    <td className="py-3 px-4 font-semibold text-[#171C2B]">{c.title}</td>
                    <td className="py-3 px-4 text-xs text-[#475569]">{c.category}</td>
                    <td className="py-3 px-4 text-xs tabular-nums text-[#475569]">
                      {c.durationWeeks} wk{c.durationWeeks === 1 ? '' : 's'}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-right text-[#171C2B]">
                      {formatNaira(c.feeNaira)}
                    </td>
                    <td className="py-3 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => void onDeleteCourse(c.id)}
                        aria-label={`Remove ${c.title}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display font-bold text-base text-[#171C2B]">
            Core Published Curriculum ({ACADEMY_COURSES.length} Programmes)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                <th className="py-3 px-6">Code</th>
                <th className="py-3 px-4">Course Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-6 text-right">Tuition Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ACADEMY_COURSES.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-6 font-mono text-xs text-[#9D7D43]">{c.code}</td>
                  <td className="py-3 px-4 font-semibold text-[#171C2B]">{c.title}</td>
                  <td className="py-3 px-4 text-xs text-[#475569]">{c.category}</td>
                  <td className="py-3 px-4 text-xs tabular-nums text-[#475569]">
                    {c.durationLabel}
                  </td>
                  <td className="py-3 px-6 font-mono text-xs tabular-nums text-right text-[#171C2B]">
                    {formatNaira(c.feeNaira)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * 3. MANAGE TRAINING SCHEDULES (Administrator)
 * ========================================================================= */
export const AdminSchedulesPanel: React.FC<{
  schedules: AcademyScheduleRecord[];
  instructors: AcademyInstructorRecord[];
  onCreateSchedule: (payload: {
    dateLabel: string;
    title: string;
    programmeTrack: string;
    venue: string;
    instructor: string;
  }) => Promise<{ok: boolean; message: string}>;
  onDeleteSchedule: (id: string) => Promise<{ok: boolean; message: string}>;
}> = ({schedules, instructors, onCreateSchedule, onDeleteSchedule}) => {
  const [dateLabel, setDateLabel] = useState('');
  const [title, setTitle] = useState('');
  const [track, setTrack] = useState('All Programmes');
  const [venue, setVenue] = useState('');
  const [instructor, setInstructor] = useState(instructors[0]?.fullName || '');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await onCreateSchedule({
      dateLabel,
      title,
      programmeTrack: track,
      venue,
      instructor,
    });
    if (res.ok) {
      setDateLabel('');
      setTitle('');
    }
    setBusy(false);
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
      >
        <div>
          <h2 className="font-display font-bold text-lg text-[#171C2B]">
            Schedule Training Session
          </h2>
          <p className="text-xs text-[#64748B]">
            Published sessions are automatically pushed to matching students' timetables.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            type="text"
            required
            value={dateLabel}
            onChange={(e) => setDateLabel(e.target.value)}
            placeholder="Date / Time"
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
          />
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Session Title"
            className="lg:col-span-2 h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
          />
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#171C2B]"
          >
            <option value="All Programmes">All Programmes</option>
            {PORTAL_PROGRAMME_TRACKS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="Venue"
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
          />
          <input
            type="text"
            required
            value={instructor}
            onChange={(e) => setInstructor(e.target.value)}
            list="instructor-options"
            placeholder="Assigned Instructor"
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
          />
          <datalist id="instructor-options">
            {instructors.map((i) => (
              <option key={i.id} value={i.fullName} />
            ))}
          </datalist>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          {busy ? 'Publishing...' : 'Publish Session'}
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display font-bold text-base text-[#171C2B]">
            Published Schedules ({schedules.length})
          </h2>
        </div>
        {schedules.length === 0 ? (
          <div className="p-8 text-sm text-[#64748B]">
            No custom training sessions published yet. Add one above to update student timetables.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                  <th className="py-3 px-6">Date / Time</th>
                  <th className="py-3 px-4">Session</th>
                  <th className="py-3 px-4">Programme</th>
                  <th className="py-3 px-4">Venue</th>
                  <th className="py-3 px-4">Instructor</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedules.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-6 font-mono text-xs text-[#9D7D43] whitespace-nowrap">
                      {s.dateLabel}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#171C2B]">{s.title}</td>
                    <td className="py-3 px-4 text-xs text-[#475569]">{s.programmeTrack}</td>
                    <td className="py-3 px-4 text-xs text-[#475569]">{s.venue}</td>
                    <td className="py-3 px-4 text-xs text-[#171C2B] whitespace-nowrap">
                      {s.instructor}
                    </td>
                    <td className="py-3 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => void onDeleteSchedule(s.id)}
                        className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                      >
                        Remove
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
 * 4. ASSIGN INSTRUCTORS (Administrator)
 * ========================================================================= */
export const AdminInstructorsPanel: React.FC<{
  instructors: AcademyInstructorRecord[];
  onCreateInstructor: (payload: {
    fullName: string;
    specialty: string;
    email: string;
    phone: string;
    assignedTracks: string[];
  }) => Promise<{ok: boolean; message: string}>;
  onUpdateInstructor: (
    id: string,
    payload: {assignedTracks?: string[]; active?: boolean},
  ) => Promise<{ok: boolean; message: string}>;
  onDeleteInstructor: (id: string) => Promise<{ok: boolean; message: string}>;
}> = ({instructors, onCreateInstructor, onUpdateInstructor, onDeleteInstructor}) => {
  const [fullName, setFullName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [initialTrack, setInitialTrack] = useState<string>(PORTAL_PROGRAMME_TRACKS[0]);
  const [busy, setBusy] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await onCreateInstructor({
      fullName,
      specialty,
      email,
      phone,
      assignedTracks: [initialTrack],
    });
    if (res.ok) {
      setFullName('');
      setSpecialty('');
      setEmail('');
      setPhone('');
    }
    setBusy(false);
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={(e) => void handleAdd(e)}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
      >
        <div>
          <h2 className="font-display font-bold text-lg text-[#171C2B]">
            Add &amp; Assign Instructor
          </h2>
          <p className="text-xs text-[#64748B]">
            Manage faculty members and assign them to Academy training programmes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name"
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
          />
          <input
            type="text"
            required
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            placeholder="Specialty"
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
          />
          <select
            value={initialTrack}
            onChange={(e) => setInitialTrack(e.target.value)}
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#171C2B]"
          >
            {PORTAL_PROGRAMME_TRACKS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (optional)"
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (optional)"
            className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          {busy ? 'Adding...' : 'Add Instructor'}
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display font-bold text-base text-[#171C2B]">
            Assigned Instructors ({instructors.length})
          </h2>
        </div>
        {instructors.length === 0 ? (
          <div className="p-8 text-sm text-[#64748B]">
            No instructors recorded yet. Add your first trainer above to assign courses and sessions.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {instructors.map((ins) => (
              <div
                key={ins.id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                    <span className="font-semibold text-[#171C2B] text-sm">{ins.fullName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ins.specialty}</span>
                    <span aria-hidden="true">·</span>
                    <span className={statusClass(ins.active ? 'good' : 'muted')}>
                      {ins.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  {(ins.email || ins.phone) && (
                    <p className="text-xs text-[#64748B]">
                      {[ins.email, ins.phone].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  <p className="text-xs text-[#475569]">
                    Assigned Tracks: {ins.assignedTracks.join(', ') || 'Unassigned'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void onUpdateInstructor(ins.id, {active: !ins.active})}
                    className="px-3 py-1.5 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 cursor-pointer"
                  >
                    {ins.active ? 'Set Inactive' : 'Set Active'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteInstructor(ins.id)}
                    className="px-3 py-1.5 rounded-md border border-red-300 text-red-700 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
 * 5. RECORD ATTENDANCE (Instructor / Trainer)
 * ========================================================================= */
export const AdminAttendancePanel: React.FC<{
  students: StudentProfile[];
  onUpdateStudent: (id: string, payload: Record<string, unknown>) => Promise<{ok: boolean; message: string}>;
}> = ({students, onUpdateStudent}) => {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleSave = async (stu: StudentProfile, value: number) => {
    setBusyId(stu.id);
    await onUpdateStudent(stu.id, {attendancePercent: Math.max(0, Math.min(100, value))});
    setBusyId(null);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200">
        <h2 className="font-display font-bold text-lg text-[#171C2B]">
          Trainee Attendance Register
        </h2>
        <p className="text-xs text-[#64748B]">
          Record or adjust student attendance percentages. Minimum 75% is required for graduation.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
              <th className="py-3 px-6">Student</th>
              <th className="py-3 px-4">Programme</th>
              <th className="py-3 px-4">Standing</th>
              <th className="py-3 px-6 text-right">Attendance (%)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-10 px-6 text-center text-sm text-[#64748B]">
                  No enrolled students yet. Attendance rows will appear once students register.
                </td>
              </tr>
            ) : (
              students.map((stu) => {
                const currentDraft = drafts[stu.id] ?? String(stu.attendancePercent);
                return (
                  <tr key={stu.id}>
                    <td className="py-3 px-6">
                      <p className="font-semibold text-[#171C2B]">{stu.fullName}</p>
                      <p className="font-mono text-xs text-[#9D7D43]">{stu.studentId}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#475569]">{stu.programmeTrack}</td>
                    <td className="py-3 px-4 text-xs">
                      <span className={statusClass(stu.attendancePercent >= 75 ? 'good' : 'warn')}>
                        {stu.attendancePercent >= 75 ? 'Eligible' : 'Below 75%'}
                      </span>
                    </td>
                    <td className="py-3 px-6">
                      <div className="flex items-center justify-end gap-2">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={currentDraft}
                          onChange={(e) =>
                            setDrafts((prev) => ({...prev, [stu.id]: e.target.value}))
                          }
                          className="w-20 h-9 px-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs font-mono tabular-nums text-right text-[#171C2B]"
                        />
                        <button
                          type="button"
                          disabled={busyId === stu.id}
                          onClick={() => void handleSave(stu, Number(currentDraft))}
                          className="h-9 px-3 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                        >
                          {busyId === stu.id ? '...' : 'Save'}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* =========================================================================
 * 6. MANAGE PAYMENTS (Accountant / Finance Officer)
 * ========================================================================= */
export const AdminPaymentsPanel: React.FC<{
  students: StudentProfile[];
  onUpdateStudent: (id: string, payload: Record<string, unknown>) => Promise<{ok: boolean; message: string}>;
  onDownloadFile: (url: string, filename: string) => Promise<{ok: boolean; message: string}>;
}> = ({students, onUpdateStudent, onDownloadFile}) => {
  const [filter, setFilter] = useState<string>('All');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'All') return students;
    return students.filter((s) => (s.paymentStatus || 'Pending Payment') === filter);
  }, [students, filter]);

  const handleSetPayment = async (id: string, paymentStatus: string) => {
    setBusyId(id);
    await onUpdateStudent(id, {paymentStatus});
    setBusyId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-[#475569]">
          Verify student tuition transfers, inspect uploaded payment receipts, and confirm Paid or
          Rejected statuses.
        </p>
        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg overflow-x-auto max-w-full shrink-0">
          {['All', 'Pending Verification', 'Pending Payment', 'Paid', 'Rejected'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                filter === st
                  ? 'bg-[#171C2B] text-white'
                  : 'text-[#475569] hover:bg-slate-100 hover:text-[#171C2B]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                <th className="py-3 px-6">Student</th>
                <th className="py-3 px-4">Method &amp; Ref</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 px-6 text-center text-sm text-[#64748B]">
                    No tuition payment records match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((stu) => {
                  const ps = stu.paymentStatus || 'Pending Payment';
                  return (
                    <tr key={stu.id}>
                      <td className="py-3.5 px-6">
                        <p className="font-semibold text-[#171C2B]">{stu.fullName}</p>
                        <p className="font-mono text-xs text-[#9D7D43]">{stu.studentId}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#475569]">
                        <p>{stu.paymentMethod || 'Not submitted'}</p>
                        <p className="font-mono text-[#64748B]">{stu.paymentReference || '—'}</p>
                        {stu.paymentReceiptUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              void onDownloadFile(
                                stu.paymentReceiptUrl!,
                                stu.paymentReceiptName || 'receipt',
                              )
                            }
                            className="mt-1 inline-flex items-center gap-1 text-[#171C2B] font-semibold underline underline-offset-2 decoration-[#C6A66B] cursor-pointer"
                          >
                            <Download className="w-3 h-3" aria-hidden="true" />
                            <span>Receipt</span>
                          </button>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-right text-[#171C2B] whitespace-nowrap">
                        {formatNaira(stu.courseFeeNaira || 0)}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <span
                          className={statusClass(
                            ps === 'Paid' ? 'good' : ps === 'Rejected' ? 'bad' : 'warn',
                          )}
                        >
                          {ps}
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={busyId === stu.id || ps === 'Paid'}
                            onClick={() => void handleSetPayment(stu.id, 'Paid')}
                            className="px-3 py-1.5 rounded-md bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                          >
                            Verify Paid
                          </button>
                          <button
                            type="button"
                            disabled={busyId === stu.id || ps === 'Rejected'}
                            onClick={() => void handleSetPayment(stu.id, 'Rejected')}
                            className="px-3 py-1.5 rounded-md border border-red-300 text-red-700 text-xs font-semibold hover:bg-red-50 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * 7. GENERATE & VERIFY CERTIFICATES (Certification Body)
 * ========================================================================= */
export const AdminCertificatesPanel: React.FC<{
  mode: 'generate' | 'verify';
  students: StudentProfile[];
  onUpdateStudent: (id: string, payload: Record<string, unknown>) => Promise<{ok: boolean; message: string}>;
  onPreviewTemplates?: (studentId?: string) => void;
}> = ({mode, students, onUpdateStudent, onPreviewTemplates}) => {
  const [busyId, setBusyId] = useState<string | null>(null);

  if (mode === 'verify') {
    const issued = students.filter((s) => s.certificateApproved && s.certificateNumber);
    return (
      <div className="space-y-8">
        <CertificateVerifierPanel />
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-display font-bold text-base text-[#171C2B]">
              Issued Certificate Registry ({issued.length})
            </h2>
          </div>
          {issued.length === 0 ? (
            <div className="p-8 text-sm text-[#64748B]">No certificates issued yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                    <th className="py-3 px-6">Certificate No</th>
                    <th className="py-3 px-4">Graduate</th>
                    <th className="py-3 px-4">Programme</th>
                    <th className="py-3 px-6 text-right">Issued</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {issued.map((stu) => (
                    <tr key={stu.id}>
                      <td className="py-3 px-6 font-mono text-xs text-[#9D7D43] font-semibold">
                        {stu.certificateNumber}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#171C2B]">{stu.fullName}</td>
                      <td className="py-3 px-4 text-xs text-[#475569]">{stu.programmeTrack}</td>
                      <td className="py-3 px-6 font-mono text-xs tabular-nums text-right text-[#64748B]">
                        {formatShortDate(stu.certificateApprovedAt)}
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
  }

  const handleToggle = async (stu: StudentProfile, approve: boolean) => {
    setBusyId(stu.id);
    await onUpdateStudent(stu.id, {certificateApproved: approve});
    setBusyId(null);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-[#171C2B]">
            Certificate Eligibility &amp; Issuance
          </h2>
          <p className="text-xs text-[#64748B]">
            Approve and generate official Academy certificate numbers once tuition is Paid and
            programme requirements are completed.
          </p>
        </div>
        {onPreviewTemplates && (
          <button
            type="button"
            onClick={() => onPreviewTemplates()}
            className="px-3.5 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-[#171C2B] hover:border-[#171C2B] whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            View ID &amp; Certificate Templates
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
              <th className="py-3 px-6">Student</th>
              <th className="py-3 px-4">Fee Status</th>
              <th className="py-3 px-4">Attendance</th>
              <th className="py-3 px-4">Certificate</th>
              <th className="py-3 px-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 px-6 text-center text-sm text-[#64748B]">
                  No enrolled students yet. You can still inspect the blank ID card and certificate
                  layouts under ID &amp; Certificate Templates.
                </td>
              </tr>
            ) : (
              students.map((stu) => {
                const eligible =
                  stu.paymentStatus === 'Paid' &&
                  (stu.status === 'Completed' || stu.modules.every((m) => m.status === 'Completed'));
                return (
                  <tr key={stu.id}>
                    <td className="py-3 px-6">
                      <p className="font-semibold text-[#171C2B]">{stu.fullName}</p>
                      <p className="font-mono text-xs text-[#9D7D43]">{stu.studentId}</p>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className={statusClass(stu.paymentStatus === 'Paid' ? 'good' : 'warn')}>
                        {stu.paymentStatus || 'Pending Payment'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#171C2B]">
                      {stu.attendancePercent}%
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {stu.certificateApproved ? (
                        <span className="font-mono text-emerald-700 font-semibold">
                          {stu.certificateNumber}
                        </span>
                      ) : (
                        <span className="text-[#64748B]">
                          {eligible ? 'Ready to Issue' : 'Requirements Pending'}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-6">
                      <div className="flex items-center justify-end gap-2">
                        {onPreviewTemplates && (
                          <button
                            type="button"
                            onClick={() => onPreviewTemplates(stu.studentId)}
                            className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                          >
                            Preview
                          </button>
                        )}
                        {stu.certificateApproved ? (
                          <button
                            type="button"
                            disabled={busyId === stu.id}
                            onClick={() => void handleToggle(stu, false)}
                            className="px-3 py-1.5 rounded-md border border-red-300 text-red-700 text-xs font-semibold hover:bg-red-50 disabled:opacity-50 whitespace-nowrap cursor-pointer"
                          >
                            Revoke
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busyId === stu.id || !eligible}
                            onClick={() => void handleToggle(stu, true)}
                            className="px-3 py-1.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-40 whitespace-nowrap cursor-pointer"
                          >
                            Generate Certificate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* =========================================================================
 * 8. DIRECTOR REPORTS & OPERATIONS (Academy Director)
 * ========================================================================= */
export const AdminReportsPanel: React.FC<{
  mode: 'academic' | 'financial' | 'operations';
  students: StudentProfile[];
  assignmentSubmissions: AssignmentSubmissionItem[];
  examSubmissions: ExamSubmissionItem[];
  logs: LoginLogEntry[];
  submissions: AdminSubmissionItem[];
  onTestWebhook: () => Promise<{ok: boolean; message: string}>;
}> = ({mode, students, assignmentSubmissions, examSubmissions, logs, submissions, onTestWebhook}) => {
  const [hookFeedback, setHookFeedback] = useState<{ok: boolean; text: string} | null>(null);
  const [hookBusy, setHookBusy] = useState(false);

  const byProgramme = useMemo(() => {
    const map = new Map<
      string,
      {track: string; count: number; paid: number; totalFee: number; avgAttendance: number; completed: number}
    >();
    for (const s of students) {
      const cur = map.get(s.programmeTrack) ?? {
        track: s.programmeTrack,
        count: 0,
        paid: 0,
        totalFee: 0,
        avgAttendance: 0,
        completed: 0,
      };
      cur.count += 1;
      cur.totalFee += s.courseFeeNaira || 0;
      if (s.paymentStatus === 'Paid') cur.paid += s.courseFeeNaira || 0;
      cur.avgAttendance += s.attendancePercent;
      if (s.status === 'Completed' || s.certificateApproved) cur.completed += 1;
      map.set(s.programmeTrack, cur);
    }
    return Array.from(map.values()).map((row) => ({
      ...row,
      avgAttendance: row.count > 0 ? Math.round(row.avgAttendance / row.count) : 0,
    }));
  }, [students]);

  if (mode === 'academic') {
    const avgAtt = students.length
      ? Math.round(students.reduce((s, x) => s + x.attendancePercent, 0) / students.length)
      : 0;
    const gradedExams = examSubmissions.filter((e) => e.status === 'Graded');
    const passedExams = gradedExams.filter((e) => e.passed).length;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#475569]">
            Live enrollment, attendance, coursework, and examination pass metrics across cohorts.
          </p>
          <div className="flex gap-2 print:hidden">
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'umbra-academic-report.csv',
                  ['Programme', 'Enrolled', 'Completed', 'Avg Attendance %'],
                  byProgramme.map((r) => [r.track, r.count, r.completed, r.avgAttendance]),
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print Report</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#64748B]">Total Trainees</p>
            <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
              {students.length}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#64748B]">Average Attendance</p>
            <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
              {avgAtt}%
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#64748B]">Assignments Submitted</p>
            <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
              {assignmentSubmissions.length}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#64748B]">Exams Passed / Graded</p>
            <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
              {passedExams}/{gradedExams.length}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                  <th className="py-3 px-6">Programme Track</th>
                  <th className="py-3 px-4 text-right">Enrolled</th>
                  <th className="py-3 px-4 text-right">Completed</th>
                  <th className="py-3 px-6 text-right">Avg Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {byProgramme.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 px-6 text-center text-sm text-[#64748B]">
                      No enrollment data recorded yet.
                    </td>
                  </tr>
                ) : (
                  byProgramme.map((row) => (
                    <tr key={row.track}>
                      <td className="py-3 px-6 font-semibold text-[#171C2B]">{row.track}</td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-right">
                        {row.count}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-right">
                        {row.completed}
                      </td>
                      <td className="py-3 px-6 font-mono text-xs tabular-nums text-right">
                        {row.avgAttendance}%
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
  }

  if (mode === 'financial') {
    const totalAssessed = students.reduce((s, x) => s + (x.courseFeeNaira || 0), 0);
    const totalPaid = students
      .filter((x) => x.paymentStatus === 'Paid')
      .reduce((s, x) => s + (x.courseFeeNaira || 0), 0);
    const totalPending = students
      .filter((x) => x.paymentStatus === 'Pending Verification')
      .reduce((s, x) => s + (x.courseFeeNaira || 0), 0);
    const outstanding = Math.max(0, totalAssessed - totalPaid);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#475569]">
            Tuition revenue collected, pending verification pipeline, and outstanding balances.
          </p>
          <div className="flex gap-2 print:hidden">
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  'umbra-financial-report.csv',
                  ['Programme', 'Students', 'Assessed (NGN)', 'Verified Paid (NGN)'],
                  byProgramme.map((r) => [r.track, r.count, r.totalFee, r.paid]),
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print Report</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#64748B]">Total Assessed</p>
            <p className="font-display font-bold text-xl text-[#171C2B] tabular-nums">
              {formatNaira(totalAssessed)}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#64748B]">Verified Revenue</p>
            <p className="font-display font-bold text-xl text-emerald-700 tabular-nums">
              {formatNaira(totalPaid)}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#64748B]">Pending Verification</p>
            <p className="font-display font-bold text-xl text-amber-700 tabular-nums">
              {formatNaira(totalPending)}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#64748B]">Outstanding Balance</p>
            <p className="font-display font-bold text-xl text-[#171C2B] tabular-nums">
              {formatNaira(outstanding)}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                  <th className="py-3 px-6">Programme Track</th>
                  <th className="py-3 px-4 text-right">Students</th>
                  <th className="py-3 px-4 text-right">Assessed</th>
                  <th className="py-3 px-6 text-right">Verified Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {byProgramme.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 px-6 text-center text-sm text-[#64748B]">
                      No financial records yet.
                    </td>
                  </tr>
                ) : (
                  byProgramme.map((row) => (
                    <tr key={row.track}>
                      <td className="py-3 px-6 font-semibold text-[#171C2B]">{row.track}</td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-right">
                        {row.count}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-right">
                        {formatNaira(row.totalFee)}
                      </td>
                      <td className="py-3 px-6 font-mono text-xs tabular-nums text-right text-emerald-700 font-semibold">
                        {formatNaira(row.paid)}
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
  }

  // Operations Monitoring
  const handleTestHook = async () => {
    setHookBusy(true);
    setHookFeedback(null);
    const res = await onTestWebhook();
    setHookFeedback({ok: res.ok, text: res.message});
    setHookBusy(false);
  };

  const resetRequests = students.filter((s) => Boolean(s.resetRequestedAt)).length;
  const docsCount = students.reduce((sum, s) => sum + (s.admissionDocuments?.length || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#64748B]">Audit Events</p>
          <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
            {logs.length}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#64748B]">Website Enquiries</p>
          <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
            {submissions.length}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#64748B]">Uploaded Admission Docs</p>
          <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
            {docsCount}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#64748B]">Pending Reset Requests</p>
          <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
            {resetRequests}
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-base text-[#171C2B]">
            Notification Webhook Check
          </h2>
          <p className="text-xs text-[#64748B]">
            Send a test alert to confirm your configured admin webhook receives password-reset and
            submission notices.
          </p>
        </div>
        <button
          type="button"
          disabled={hookBusy}
          onClick={() => void handleTestHook()}
          className="px-4 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {hookBusy ? 'Sending...' : 'Send Test Alert'}
        </button>
      </div>

      {hookFeedback && (
        <div
          role="status"
          className={`p-4 rounded-md border text-sm flex items-center gap-2 ${
            hookFeedback.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {hookFeedback.ok ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
          )}
          <span>{hookFeedback.text}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="font-display font-bold text-base text-[#171C2B]">
            Recent Academy Operations Log
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8F9FB] text-[#64748B]">
                <th className="py-3 px-6 font-semibold">Timestamp</th>
                <th className="py-3 px-4 font-semibold">Actor</th>
                <th className="py-3 px-4 font-semibold">Event</th>
                <th className="py-3 px-6 font-semibold text-right">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 px-6 text-center text-sm text-[#64748B]">
                    No operations events recorded yet.
                  </td>
                </tr>
              ) : (
                logs.slice(0, 25).map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 px-6 font-mono text-xs tabular-nums text-[#475569] whitespace-nowrap">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#171C2B]">{log.displayName}</td>
                    <td className="py-3 px-4 text-[#171C2B]">{log.event}</td>
                    <td
                      className={`py-3 px-6 text-right text-xs font-semibold ${
                        log.success ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {log.success ? 'Verified' : 'Rejected'}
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
