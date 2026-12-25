import React, {useEffect, useState} from 'react';
import {
  Award,
  BookCheck,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  UserCircle2,
  X,
} from 'lucide-react';
import {
  StudentAssignmentsPanel,
  StudentExamPanel,
} from '../components/AcademyAssessmentsSection';
import {AcademyCertificateView, StudentIdCardView} from '../components/AcademyCredentials';
import {AcademyStudyMaterialsPanel} from '../components/AcademyStudyMaterialsPanel';
import {useAuthenticatedMediaSrc} from '../components/AuthenticatedPassportImage';
import {
  AdmissionsPanel,
  CertificateVerifierPanel,
  CoursesPanel,
  DashboardOverviewPanel,
  DashboardTab,
  FeesAndReceiptsPanel,
  GraduationEligibilityCard,
  ResultsTranscriptPanel,
  TimetableAndAttendancePanel,
} from '../components/StudentDashboardPanels';
import {StudentModule, useAcademyPortal} from '../context/AcademyPortalContext';
import {formatCourseDuration} from '../data/siteData';

interface StudentDashboardPageProps {
  onNavigate: (path: string) => void;
}

const SIDEBAR_ITEMS: Array<{
  id: DashboardTab;
  label: string;
  icon: React.FC<{className?: string}>;
}> = [
  {id: 'overview', label: 'Overview', icon: LayoutDashboard},
  {id: 'admission', label: 'Admissions & Docs', icon: FileText},
  {id: 'courses', label: 'Courses & Register', icon: GraduationCap},
  {id: 'fees', label: 'Fees & Receipts', icon: CreditCard},
  {id: 'timetable', label: 'Timetable & Attendance', icon: Calendar},
  {id: 'materials', label: 'Learning Materials', icon: BookOpen},
  {id: 'exams', label: 'Exams & Results', icon: BookCheck},
  {id: 'certificate', label: 'Certificate & ID', icon: Award},
  {id: 'account', label: 'Account & Activity', icon: UserCircle2},
];

function formatDateTime(iso: string | null): string {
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

export const StudentDashboardPage: React.FC<StudentDashboardPageProps> = ({onNavigate}) => {
  const {
    sessionToken,
    currentUser,
    studentData,
    studentLogs,
    mergedAssignments,
    studentAssignmentSubmissions,
    studentExamSubmission,
    noteDrafts,
    setNoteDrafts,
    fetchStudentDashboard,
    signOutPortal,
    updateModule,
    uploadPassport,
    submitPayment,
    submitAssignment,
    submitExam,
    submitAdmissionApplication,
    uploadAdmissionDocument,
    enrollInCourse,
    downloadProtectedFile,
  } = useAcademyPortal();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [materialsView, setMaterialsView] = useState<'manuals' | 'modules'>('manuals');
  const [examsView, setExamsView] = useState<'results' | 'assignments' | 'exam'>('results');
  const [certView, setCertView] = useState<'eligibility' | 'certificate' | 'id-card' | 'verify'>(
    'eligibility',
  );
  const [moduleFeedback, setModuleFeedback] = useState<string | null>(null);

  const activePassportSrc = useAuthenticatedMediaSrc(
    studentData?.passportUrl,
    currentUser?.backend ?? 'express',
    sessionToken,
  );

  // Sync optional ?tab=... query parameter on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const param = new URLSearchParams(window.location.search).get('tab');
    if (param && SIDEBAR_ITEMS.some((item) => item.id === param)) {
      setActiveTab(param as DashboardTab);
    }
  }, []);

  // Ensure student data is fresh when navigating directly to the dashboard
  useEffect(() => {
    if (sessionToken && currentUser?.role === 'student' && !studentData) {
      void fetchStudentDashboard(sessionToken);
    }
  }, [sessionToken, currentUser, studentData, fetchStudentDashboard]);

  const handleSelectTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    setModuleFeedback(null);
    if (typeof window !== 'undefined') {
      const next = tab === 'overview' ? '/training-academy/dashboard' : `/training-academy/dashboard?tab=${tab}`;
      window.history.replaceState({}, '', next);
    }
  };

  const handleSignOut = async () => {
    await signOutPortal();
    onNavigate('/training-academy/portal');
  };

  // Unauthenticated or non-student visitor state
  if (!sessionToken || currentUser?.role !== 'student' || !studentData) {
    return (
      <div className="bg-[#F8F9FB] min-h-[calc(100vh-4rem)] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="bg-white border border-slate-200 rounded-lg p-8 sm:p-10 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#9D7D43]">
                UMBRA Training Academy
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
                Student Dashboard Sign-In Required
              </h1>
              <p className="text-sm sm:text-base text-[#475569] max-w-2xl">
                This standalone workspace is for registered Academy trainees to manage admission
                documents, course registration, tuition fees and receipts, timetables, learning
                materials, exams, results, and certificates.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/training-academy/portal')}
                className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-sm font-semibold hover:bg-[#101116] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In to Student Dashboard
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/training-academy/portal?mode=register')}
                className="px-5 py-2.5 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-semibold hover:bg-[#B59356] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Create Student Account
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/training-academy/courses')}
                className="px-5 py-2.5 rounded-md border border-slate-300 text-[#171C2B] text-sm font-semibold hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Browse Courses
              </button>
            </div>
          </div>

          <CertificateVerifierPanel />
        </div>
      </div>
    );
  }

  const isTuitionVerified =
    Boolean(studentData.passportUrl) && studentData.paymentStatus === 'Paid';
  const activeTabMeta = SIDEBAR_ITEMS.find((i) => i.id === activeTab) ?? SIDEBAR_ITEMS[0];

  const handleModuleSave = async (
    moduleId: string,
    status: StudentModule['status'],
    note?: string,
  ) => {
    setModuleFeedback(null);
    const res = await updateModule(moduleId, status, note);
    if (res.ok) setModuleFeedback(res.message);
  };

  return (
    <div className="bg-[#F8F9FB] min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar Navigation (256px) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 bg-white border-r border-slate-200 print:hidden">
        <div className="p-5 border-b border-slate-200 space-y-1">
          <p className="font-mono text-xs font-medium text-[#9D7D43] tabular-nums">
            {studentData.studentId}
          </p>
          <p className="font-display font-bold text-sm text-[#171C2B] truncate">
            {studentData.fullName}
          </p>
          <p className="text-xs text-[#64748B] truncate">{studentData.cohort}</p>
        </div>

        <nav className="flex-1 p-3 space-y-0.5" aria-label="Student dashboard sections">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap text-left cursor-pointer ${
                  isActive
                    ? 'bg-[#171C2B] text-white'
                    : 'text-[#475569] hover:text-[#171C2B] hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Workspace Breadcrumb Bar */}
        <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-expanded={sidebarOpen}
              aria-label={sidebarOpen ? 'Close student menu' : 'Open student menu'}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-slate-200 text-[#171C2B] hover:bg-slate-50 shrink-0 cursor-pointer"
            >
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[#64748B] truncate">
                Student Dashboard / <span className="text-[#171C2B] font-medium">{activeTabMeta.label}</span>
              </p>
              <h1 className="font-display font-bold text-xl sm:text-2xl text-[#171C2B] truncate">
                {activeTabMeta.label}
              </h1>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-4 text-xs text-[#64748B] shrink-0">
            <span className="font-mono tabular-nums whitespace-nowrap">
              {formatCourseDuration(studentData.durationWeeks, studentData.programmeTrack)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">
              Tuition:{' '}
              <strong
                className={
                  studentData.paymentStatus === 'Paid' ? 'text-emerald-700' : 'text-amber-700'
                }
              >
                {studentData.paymentStatus || 'Pending Payment'}
              </strong>
            </span>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {sidebarOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 p-3 space-y-1 print:hidden">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-semibold text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#171C2B] text-white'
                      : 'text-[#475569] hover:bg-slate-100 hover:text-[#171C2B]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2.5 rounded-md border border-slate-300 text-sm font-semibold text-[#171C2B] cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        )}

        {/* Active Panel Viewport */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {activeTab === 'overview' && (
            <DashboardOverviewPanel
              student={studentData}
              assignmentCount={mergedAssignments.length}
              submittedAssignments={studentAssignmentSubmissions.length}
              examSubmission={studentExamSubmission}
              onSelectTab={handleSelectTab}
            />
          )}

          {activeTab === 'admission' && (
            <AdmissionsPanel
              student={studentData}
              passportPreviewSrc={activePassportSrc}
              onSubmitApplication={submitAdmissionApplication}
              onUploadDocument={uploadAdmissionDocument}
              onUploadPassport={uploadPassport}
              onDownloadFile={downloadProtectedFile}
            />
          )}

          {activeTab === 'courses' && (
            <CoursesPanel student={studentData} onEnrollCourse={enrollInCourse} />
          )}

          {activeTab === 'fees' && (
            <FeesAndReceiptsPanel
              student={studentData}
              onSubmitPayment={submitPayment}
              onDownloadFile={downloadProtectedFile}
            />
          )}

          {activeTab === 'timetable' && <TimetableAndAttendancePanel student={studentData} />}

          {activeTab === 'materials' && (
            <div className="space-y-6">
              {!isTuitionVerified ? (
                <VerificationGateBanner
                  student={studentData}
                  title="Learning Materials Require Verified Tuition & Passport"
                  description="Upload your passport photograph and complete tuition payment verification so our instructors can unlock downloadable PDF study manuals and module progress tracking."
                  onSelectTab={handleSelectTab}
                />
              ) : (
                <>
                  <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg w-fit">
                    <button
                      type="button"
                      onClick={() => setMaterialsView('manuals')}
                      className={`px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                        materialsView === 'manuals'
                          ? 'bg-[#171C2B] text-white'
                          : 'text-[#475569] hover:text-[#171C2B]'
                      }`}
                    >
                      PDF Study Manuals
                    </button>
                    <button
                      type="button"
                      onClick={() => setMaterialsView('modules')}
                      className={`px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                        materialsView === 'modules'
                          ? 'bg-[#171C2B] text-white'
                          : 'text-[#475569] hover:text-[#171C2B]'
                      }`}
                    >
                      Module Progress ({studentData.modules.length})
                    </button>
                  </div>

                  {moduleFeedback && (
                    <div
                      role="status"
                      className="p-4 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                      <span>{moduleFeedback}</span>
                    </div>
                  )}

                  {materialsView === 'manuals' ? (
                    <AcademyStudyMaterialsPanel studentTrack={studentData.programmeTrack} />
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {studentData.modules.map((mod) => (
                        <div
                          key={mod.id}
                          className="p-6 rounded-lg bg-white border border-slate-200 space-y-4 flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs text-[#475569]">
                              <span className="font-mono font-medium text-[#9D7D43]">
                                {mod.code}
                              </span>
                              <span className="font-mono tabular-nums">
                                Score: {mod.score !== null ? `${mod.score}%` : 'Pending'}
                              </span>
                            </div>
                            <h2 className="font-display font-bold text-lg text-[#171C2B]">
                              {mod.title}
                            </h2>
                          </div>

                          <div className="space-y-3 pt-3 border-t border-slate-100">
                            <div className="flex items-center justify-between gap-3">
                              <label
                                htmlFor={`dash-mod-status-${mod.id}`}
                                className="text-xs font-semibold text-[#334155]"
                              >
                                Study Status
                              </label>
                              <select
                                id={`dash-mod-status-${mod.id}`}
                                value={mod.status}
                                onChange={(e) =>
                                  void handleModuleSave(
                                    mod.id,
                                    e.target.value as StudentModule['status'],
                                    noteDrafts[mod.id],
                                  )
                                }
                                className="px-3 py-1.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs font-medium text-[#171C2B]"
                              >
                                <option value="Not Started">Not Started</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                type="text"
                                value={noteDrafts[mod.id] ?? ''}
                                onChange={(e) =>
                                  setNoteDrafts((prev) => ({...prev, [mod.id]: e.target.value}))
                                }
                                placeholder="Add study reflection..."
                                className="flex-1 h-9 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  void handleModuleSave(mod.id, mod.status, noteDrafts[mod.id])
                                }
                                className="h-9 px-3.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'exams' && (
            <div className="space-y-6">
              <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg overflow-x-auto w-fit max-w-full">
                <button
                  type="button"
                  onClick={() => setExamsView('results')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    examsView === 'results'
                      ? 'bg-[#171C2B] text-white'
                      : 'text-[#475569] hover:text-[#171C2B]'
                  }`}
                >
                  Results Transcript
                </button>
                <button
                  type="button"
                  onClick={() => setExamsView('assignments')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    examsView === 'assignments'
                      ? 'bg-[#171C2B] text-white'
                      : 'text-[#475569] hover:text-[#171C2B]'
                  }`}
                >
                  <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    Assignments ({studentAssignmentSubmissions.length}/{mergedAssignments.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setExamsView('exam')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    examsView === 'exam'
                      ? 'bg-[#171C2B] text-white'
                      : 'text-[#475569] hover:text-[#171C2B]'
                  }`}
                >
                  {studentExamSubmission
                    ? studentExamSubmission.status === 'Graded'
                      ? `Final Exam (${studentExamSubmission.finalScore}%)`
                      : 'Final Exam (Submitted)'
                    : 'Take Final Exam'}
                </button>
              </div>

              {examsView === 'results' && (
                <ResultsTranscriptPanel
                  student={studentData}
                  assignmentSubmissions={studentAssignmentSubmissions}
                  examSubmission={studentExamSubmission}
                />
              )}

              {examsView === 'assignments' &&
                (!isTuitionVerified ? (
                  <VerificationGateBanner
                    student={studentData}
                    title="Assignments Unlock After Tuition Verification"
                    description="Complete your passport upload and tuition payment verification to submit coursework for instructor grading."
                    onSelectTab={handleSelectTab}
                  />
                ) : (
                  <StudentAssignmentsPanel
                    assignments={mergedAssignments}
                    submissions={studentAssignmentSubmissions}
                    backend={currentUser.backend}
                    sessionToken={sessionToken}
                    onSubmitAssignment={submitAssignment}
                  />
                ))}

              {examsView === 'exam' &&
                (!isTuitionVerified ? (
                  <VerificationGateBanner
                    student={studentData}
                    title="Final Examination Unlocks After Tuition Verification"
                    description="Complete your passport upload and tuition payment verification to sit for the Academy Final Examination."
                    onSelectTab={handleSelectTab}
                  />
                ) : (
                  <StudentExamPanel
                    examSubmission={studentExamSubmission}
                    onSubmitExam={submitExam}
                  />
                ))}
            </div>
          )}

          {activeTab === 'certificate' && (
            <div className="space-y-6">
              <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg overflow-x-auto w-fit max-w-full print:hidden">
                {(
                  [
                    {id: 'eligibility', label: 'Eligibility Check'},
                    {id: 'certificate', label: 'Certificate'},
                    {id: 'id-card', label: 'Student ID Card'},
                    {id: 'verify', label: 'Verify Certificate'},
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCertView(item.id)}
                    className={`px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      certView === item.id
                        ? 'bg-[#171C2B] text-white'
                        : 'text-[#475569] hover:text-[#171C2B]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {certView === 'eligibility' && (
                <GraduationEligibilityCard
                  student={studentData}
                  examSubmission={studentExamSubmission}
                />
              )}
              {certView === 'certificate' && <AcademyCertificateView student={studentData} />}
              {certView === 'id-card' && (
                <StudentIdCardView
                  student={studentData}
                  passportImageSrc={activePassportSrc}
                />
              )}
              {certView === 'verify' && (
                <CertificateVerifierPanel defaultNumber={studentData.certificateNumber} />
              )}
            </div>
          )}

          {activeTab === 'account' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 p-6 rounded-lg bg-white border border-slate-200 space-y-4">
                <h2 className="font-display font-bold text-lg text-[#171C2B]">
                  Student Account Profile
                </h2>
                <dl className="divide-y divide-slate-100 text-sm">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#64748B]">Student ID</dt>
                    <dd className="font-mono font-semibold text-[#171C2B]">
                      {studentData.studentId}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#64748B]">Full Name</dt>
                    <dd className="font-medium text-[#171C2B] text-right">{studentData.fullName}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#64748B]">Email</dt>
                    <dd className="font-medium text-[#171C2B] break-all text-right">
                      {studentData.email}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#64748B]">Phone</dt>
                    <dd className="font-mono text-xs text-[#171C2B]">{studentData.phone || 'Not set'}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#64748B]">Clearance</dt>
                    <dd className="font-medium text-[#171C2B]">{studentData.clearanceStatus}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#64748B]">Last Sign-In</dt>
                    <dd className="font-mono text-xs tabular-nums text-[#475569]">
                      {formatDateTime(studentData.lastLoginAt)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2 className="font-display font-bold text-lg text-[#171C2B]">
                    Account Activity History
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-[#F8F9FB] text-[#64748B]">
                        <th className="py-3 px-6 font-semibold">Timestamp</th>
                        <th className="py-3 px-4 font-semibold">Event</th>
                        <th className="py-3 px-6 font-semibold text-right">Outcome</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {studentLogs.length === 0 ? (
                        <tr>
                          <td className="py-6 px-6 text-[#64748B]" colSpan={3}>
                            No recent activity recorded yet.
                          </td>
                        </tr>
                      ) : (
                        studentLogs.map((log) => (
                          <tr key={log.id}>
                            <td className="py-3 px-6 font-mono text-xs tabular-nums text-[#475569] whitespace-nowrap">
                              {formatDateTime(log.timestamp)}
                            </td>
                            <td className="py-3 px-4 text-[#171C2B]">{log.event}</td>
                            <td
                              className={`py-3 px-6 text-right text-xs font-semibold whitespace-nowrap ${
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
          )}
        </div>
      </div>
    </div>
  );
};

const VerificationGateBanner: React.FC<{
  student: {passportUrl?: string | null; paymentStatus?: string};
  title: string;
  description: string;
  onSelectTab: (tab: DashboardTab) => void;
}> = ({student, title, description, onSelectTab}) => (
  <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
    <div className="space-y-2 max-w-2xl">
      <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-700">
        <Lock className="w-4 h-4" aria-hidden="true" />
        <span>Verification Pending</span>
      </div>
      <h2 className="font-display font-bold text-lg text-[#171C2B]">{title}</h2>
      <p className="text-sm text-[#475569]">{description}</p>
    </div>
    <div className="flex flex-wrap gap-2.5 shrink-0">
      {!student.passportUrl && (
        <button
          type="button"
          onClick={() => onSelectTab('admission')}
          className="px-4 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Upload Passport
        </button>
      )}
      {student.paymentStatus !== 'Paid' && (
        <button
          type="button"
          onClick={() => onSelectTab('fees')}
          className="px-4 py-2.5 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-semibold hover:bg-[#B59356] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Pay Training Fees
        </button>
      )}
    </div>
  </div>
);
