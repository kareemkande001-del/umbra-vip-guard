import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  CreditCard,
  FileBarChart2,
  FileCheck2,
  IdCard,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import {AcademyCredentialTemplatesPanel} from '../components/AcademyCredentials';
import {AdminAssessmentsPanel} from '../components/AdminAssessmentsPanel';
import {
  AdminAdmissionsPanel,
  AdminAttendancePanel,
  AdminCertificatesPanel,
  AdminCoursesPanel,
  AdminInstructorsPanel,
  AdminPaymentsPanel,
  AdminReportsPanel,
  AdminSchedulesPanel,
} from '../components/AdminDashboardPanels';
import {CertificateVerifierPanel} from '../components/StudentDashboardPanels';
import {useAcademyPortal} from '../context/AcademyPortalContext';
import {formatNaira, PORTAL_PROGRAMME_TRACKS} from '../data/siteData';

export type AdminDashboardTab =
  | 'overview'
  | 'admissions'
  | 'students'
  | 'courses'
  | 'schedules'
  | 'instructors'
  | 'users'
  | 'attendance'
  | 'assessments'
  | 'templates'
  | 'generate-certificates'
  | 'verify-certificates'
  | 'payments'
  | 'academic-reports'
  | 'financial-reports'
  | 'operations';

interface SidebarGroup {
  role: string;
  items: Array<{
    id: AdminDashboardTab;
    label: string;
    icon: React.FC<{className?: string}>;
  }>;
}

const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    role: 'Workspace',
    items: [{id: 'overview', label: 'Overview', icon: LayoutDashboard}],
  },
  {
    role: 'Admission Officer',
    items: [{id: 'admissions', label: 'Manage Admissions', icon: FileCheck2}],
  },
  {
    role: 'Administrator',
    items: [
      {id: 'students', label: 'Manage Student Records', icon: Users},
      {id: 'courses', label: 'Manage Courses & Prog.', icon: BookOpen},
      {id: 'schedules', label: 'Manage Schedules', icon: Calendar},
      {id: 'instructors', label: 'Assign Instructors', icon: UserCheck},
      {id: 'users', label: 'Manage System Users', icon: UserCog},
    ],
  },
  {
    role: 'Instructor / Trainer',
    items: [
      {id: 'attendance', label: 'Record Attendance', icon: ClipboardCheck},
      {id: 'assessments', label: 'Grade Assessments', icon: CheckCircle2},
    ],
  },
  {
    role: 'Certification Body',
    items: [
      {id: 'templates', label: 'ID & Cert Templates', icon: IdCard},
      {id: 'generate-certificates', label: 'Generate Certificates', icon: Award},
      {id: 'verify-certificates', label: 'Verify Certificates', icon: ShieldCheck},
    ],
  },
  {
    role: 'Accountant / Finance',
    items: [{id: 'payments', label: 'Manage Payments', icon: CreditCard}],
  },
  {
    role: 'Academy Director',
    items: [
      {id: 'academic-reports', label: 'Academic Reports', icon: BarChart3},
      {id: 'financial-reports', label: 'Financial Reports', icon: FileBarChart2},
      {id: 'operations', label: 'Monitor Operations', icon: Activity},
    ],
  },
];

const ALL_TABS = SIDEBAR_GROUPS.flatMap((g) => g.items);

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

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({onNavigate}) => {
  const {
    sessionToken,
    currentUser,
    allStudents,
    allLogs,
    allSubmissions,
    mergedAssignments,
    adminAssignmentSubmissions,
    adminExamSubmissions,
    allAdmins,
    adminInvites,
    customCourses,
    academySchedules,
    academyInstructors,
    fetchAdminOverview,
    signOutPortal,
    downloadProtectedFile,
    adminCreateStudent,
    adminUpdateStudent,
    adminDeleteStudent,
    adminDeleteAdmin,
    adminGenerateStudentResetCode,
    adminCreateInvite,
    adminCreateAssignment,
    adminGradeAssignment,
    adminGradeExam,
    adminCreateCourse,
    adminDeleteCourse,
    adminCreateSchedule,
    adminDeleteSchedule,
    adminCreateInstructor,
    adminUpdateInstructor,
    adminDeleteInstructor,
    adminTestWebhook,
  } = useAcademyPortal();

  const [activeTab, setActiveTab] = useState<AdminDashboardTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{ok: boolean; text: string} | null>(null);
  const [previewStudentId, setPreviewStudentId] = useState<string | null>(null);

  // Manage Student Records state
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newTrack, setNewTrack] = useState<string>(PORTAL_PROGRAMME_TRACKS[0]);
  const [newCohort, setNewCohort] = useState('');
  const [newPass, setNewPass] = useState('');
  const [creatingStu, setCreatingStu] = useState(false);
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPassVal, setResetPassVal] = useState('');
  const [generatedResetCode, setGeneratedResetCode] = useState<{
    studentRecordId: string;
    studentId: string;
    code: string;
  } | null>(null);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deletingStuId, setDeletingStuId] = useState<string | null>(null);
  const [deleteAdminTargetId, setDeleteAdminTargetId] = useState<string | null>(null);
  const hasFetchedOverviewRef = useRef<string | null>(null);

  // System Users state
  const [usersView, setUsersView] = useState<'admins' | 'logs' | 'enquiries'>('admins');
  const [inviteLabel, setInviteLabel] = useState('');
  const [createdInvite, setCreatedInvite] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const param = new URLSearchParams(window.location.search).get('tab');
    if (param && ALL_TABS.some((t) => t.id === param)) {
      setActiveTab(param as AdminDashboardTab);
    }
  }, []);

  useEffect(() => {
    if (
      sessionToken &&
      currentUser?.role === 'admin' &&
      hasFetchedOverviewRef.current !== sessionToken
    ) {
      hasFetchedOverviewRef.current = sessionToken;
      void fetchAdminOverview(sessionToken);
    }
  }, [sessionToken, currentUser?.role, fetchAdminOverview]);

  const handleSelectTab = (tab: AdminDashboardTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    setBannerMsg(null);
    if (typeof window !== 'undefined') {
      const next =
        tab === 'overview' ? '/training-academy/admin' : `/training-academy/admin?tab=${tab}`;
      window.history.replaceState({}, '', next);
    }
  };

  const notify = (res: {ok: boolean; message: string}) => {
    setBannerMsg({ok: res.ok, text: res.message});
    return res;
  };

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allStudents;
    return allStudents.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.programmeTrack.toLowerCase().includes(q),
    );
  }, [allStudents, search]);

  const handleSignOut = async () => {
    await signOutPortal();
    onNavigate('/training-academy/portal?mode=admin');
  };

  // Unauthenticated / non-admin gate
  if (!sessionToken || currentUser?.role !== 'admin') {
    return (
      <div className="bg-[#F8F9FB] min-h-[calc(100vh-4rem)] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="bg-white border border-slate-200 rounded-lg p-8 sm:p-10 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#9D7D43]">
                UMBRA Training Academy
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
                Administrator Sign-In Required
              </h1>
              <p className="text-sm sm:text-base text-[#475569]">
                Sign in with an authorized Academy administrator account to access Admissions,
                Student Records, Courses, Schedules, Instructors, Attendance, Assessments,
                Certificates, Payments, Reports, and Operations.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/training-academy/portal?mode=admin')}
                className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-sm font-semibold hover:bg-[#101116] whitespace-nowrap cursor-pointer"
              >
                Admin Sign In
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/training-academy')}
                className="px-5 py-2.5 rounded-md border border-slate-300 text-[#171C2B] text-sm font-semibold hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                Academy Home
              </button>
            </div>
          </div>

          <CertificateVerifierPanel />
        </div>
      </div>
    );
  }

  const activeMeta = ALL_TABS.find((t) => t.id === activeTab) ?? ALL_TABS[0];

  // Executive KPI values
  const pendingAdmissions = allStudents.filter(
    (s) => s.admissionStatus === 'Submitted' || s.admissionStatus === 'Under Review',
  ).length;
  const pendingPayments = allStudents.filter(
    (s) => s.paymentStatus === 'Pending Verification',
  ).length;
  const verifiedRevenue = allStudents
    .filter((s) => s.paymentStatus === 'Paid')
    .reduce((sum, s) => sum + (s.courseFeeNaira || 0), 0);
  const certsIssued = allStudents.filter((s) => s.certificateApproved).length;

  const handleCreateStu = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingStu(true);
    const res = notify(
      await adminCreateStudent({
        fullName: newName,
        email: newEmail,
        phone: newPhone,
        programmeTrack: newTrack,
        cohort: newCohort,
        initialPassword: newPass,
      }),
    );
    if (res.ok) {
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setNewPass('');
    }
    setCreatingStu(false);
  };

  const handleGenerateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatedInvite(null);
    const res = await adminCreateInvite(inviteLabel);
    notify(res);
    if (res.ok && res.inviteCode) {
      setCreatedInvite(res.inviteCode);
      setInviteLabel('');
    }
  };

  const handleGenerateReset = async (studentRecordId: string) => {
    const res = await adminGenerateStudentResetCode(studentRecordId);
    notify(res);
    if (res.ok && res.code) {
      setGeneratedResetCode({
        studentRecordId,
        studentId: res.studentId || '',
        code: res.code,
      });
    }
  };

  return (
    <div className="bg-[#F8F9FB] min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 bg-white border-r border-slate-200 print:hidden">
        <div className="p-5 border-b border-slate-200 space-y-1">
          <p className="font-mono text-xs font-medium text-[#9D7D43]">Administrator Console</p>
          <p className="font-display font-bold text-sm text-[#171C2B] truncate">
            {currentUser.fullName}
          </p>
          <p className="text-xs text-[#64748B] truncate">{currentUser.email}</p>
        </div>

        <nav className="flex-1 p-3 space-y-4 overflow-y-auto" aria-label="Admin dashboard modules">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.role} className="space-y-1">
              <p className="px-3 text-[11px] font-semibold text-[#64748B]">{group.role}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap text-left cursor-pointer ${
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
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((p) => !p)}
              aria-expanded={sidebarOpen}
              aria-label={sidebarOpen ? 'Close admin menu' : 'Open admin menu'}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-slate-200 text-[#171C2B] shrink-0 cursor-pointer"
            >
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[#64748B] truncate">
                Admin Dashboard /{' '}
                <span className="text-[#171C2B] font-medium">{activeMeta.label}</span>
              </p>
              <h1 className="font-display font-bold text-xl sm:text-2xl text-[#171C2B] truncate">
                {activeMeta.label}
              </h1>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-4 text-xs text-[#64748B] shrink-0 font-mono tabular-nums">
            <span>{allStudents.length} students</span>
            <span aria-hidden="true">·</span>
            <span>{pendingPayments} pending payments</span>
          </div>
        </div>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 p-4 space-y-4 print:hidden max-h-[70vh] overflow-y-auto">
            {SIDEBAR_GROUPS.map((group) => (
              <div key={group.role} className="space-y-1">
                <p className="px-2 text-[11px] font-semibold text-[#64748B]">{group.role}</p>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-semibold text-left cursor-pointer ${
                        activeTab === item.id
                          ? 'bg-[#171C2B] text-white'
                          : 'text-[#475569] hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="w-full py-2.5 rounded-md border border-slate-300 text-sm font-semibold text-[#171C2B] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        )}

        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {bannerMsg && (
            <div
              role="status"
              className={`p-4 rounded-md border text-sm ${
                bannerMsg.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {bannerMsg.text}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                <div className="p-5 space-y-1">
                  <p className="text-xs text-[#64748B]">Registered Students</p>
                  <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
                    {allStudents.length}
                  </p>
                  <p className="text-xs text-[#64748B]">{pendingAdmissions} awaiting review</p>
                </div>
                <div className="p-5 space-y-1">
                  <p className="text-xs text-[#64748B]">Verified Tuition Revenue</p>
                  <p className="font-display font-bold text-2xl text-emerald-700 tabular-nums">
                    {formatNaira(verifiedRevenue)}
                  </p>
                  <p className="text-xs text-[#64748B]">{pendingPayments} pending verification</p>
                </div>
                <div className="p-5 space-y-1">
                  <p className="text-xs text-[#64748B]">Certificates Issued</p>
                  <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
                    {certsIssued}
                  </p>
                  <p className="text-xs text-[#64748B]">Approved &amp; verifiable</p>
                </div>
                <div className="p-5 space-y-1">
                  <p className="text-xs text-[#64748B]">Faculty &amp; Administrators</p>
                  <p className="font-display font-bold text-2xl text-[#171C2B] tabular-nums">
                    {academyInstructors.length + allAdmins.length}
                  </p>
                  <p className="text-xs text-[#64748B]">
                    {academyInstructors.length} trainers · {allAdmins.length} admins
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2 className="font-display font-bold text-lg text-[#171C2B]">
                    Academy Management Modules
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Jump directly to any role workspace defined in the Security Academy Management
                    System diagram.
                  </p>
                </div>
                <div className="divide-y divide-slate-100">
                  {SIDEBAR_GROUPS.filter((g) => g.role !== 'Workspace').map((group) => (
                    <div
                      key={group.role}
                      className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <p className="font-semibold text-sm text-[#171C2B]">{group.role}</p>
                      <div className="flex flex-wrap gap-3">
                        {group.items.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelectTab(item.id)}
                            className="text-xs font-semibold text-[#171C2B] underline underline-offset-4 decoration-[#C6A66B] hover:text-[#9D7D43] whitespace-nowrap cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ADMISSION OFFICER */}
          {activeTab === 'admissions' && (
            <AdminAdmissionsPanel
              students={allStudents}
              onUpdateStudent={async (id, payload) => notify(await adminUpdateStudent(id, payload))}
              onDownloadFile={downloadProtectedFile}
            />
          )}

          {/* MANAGE STUDENT RECORDS */}
          {activeTab === 'students' && (
            <div className="space-y-8">
              <form
                onSubmit={(e) => void handleCreateStu(e)}
                className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
              >
                <h2 className="font-display font-bold text-lg text-[#171C2B]">
                  Create Student Record
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Full Name"
                    className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                  />
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="Email Address"
                    className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                  />
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                  />
                  <select
                    value={newTrack}
                    onChange={(e) => setNewTrack(e.target.value)}
                    className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#171C2B]"
                  >
                    {PORTAL_PROGRAMME_TRACKS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <input
                    value={newCohort}
                    onChange={(e) => setNewCohort(e.target.value)}
                    placeholder="Cohort"
                    className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Initial Password (8+ chars)"
                    className="h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={creatingStu}
                  className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] disabled:opacity-50 cursor-pointer"
                >
                  {creatingStu ? 'Creating...' : 'Create Student Account'}
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-display font-bold text-base text-[#171C2B]">
                    Student Directory ({filteredStudents.length})
                  </h2>
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search name, email, or ID..."
                      className="w-full h-9 pl-9 pr-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                    />
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {filteredStudents.map((stu) => (
                    <div key={stu.id} className="p-6 space-y-3">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#64748B]">
                            <span className="font-mono text-[#9D7D43] font-medium">
                              {stu.studentId}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{stu.email}</span>
                            {stu.resetRequestedAt && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-amber-700 font-semibold">
                                  Password Reset Requested
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="font-display font-bold text-base text-[#171C2B]">
                            {stu.fullName}
                          </h3>
                          <p className="text-xs text-[#475569]">
                            {stu.programmeTrack} · {stu.status} · Tuition:{' '}
                            {stu.paymentStatus || 'Pending Payment'} · Attendance:{' '}
                            <span className="font-mono tabular-nums">{stu.attendancePercent}%</span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleGenerateReset(stu.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Reset Code</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setResetTargetId(resetTargetId === stu.id ? null : stu.id)
                            }
                            className="px-3 py-1.5 rounded-md border border-slate-300 text-xs font-semibold text-[#171C2B] hover:bg-slate-50 cursor-pointer"
                          >
                            Set Password
                          </button>
                          <select
                            aria-label={`Status for ${stu.fullName}`}
                            value={stu.status}
                            onChange={(e) =>
                              void adminUpdateStudent(stu.id, {status: e.target.value}).then(notify)
                            }
                            className="h-8 px-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#171C2B]"
                          >
                            <option value="Active">Active</option>
                            <option value="On Hold">On Hold</option>
                            <option value="Completed">Completed</option>
                          </select>
                          {deleteTargetId === stu.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={deletingStuId === stu.id}
                                onClick={async () => {
                                  setDeletingStuId(stu.id);
                                  const res = notify(await adminDeleteStudent(stu.id));
                                  setDeletingStuId(null);
                                  if (res.ok) setDeleteTargetId(null);
                                }}
                                className="px-2.5 py-1.5 rounded-md bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                              >
                                {deletingStuId === stu.id ? 'Deleting...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTargetId(null)}
                                className="px-2.5 py-1.5 rounded-md border border-slate-300 text-xs font-semibold text-[#475569] hover:bg-slate-50 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeleteTargetId(stu.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                              aria-label={`Delete ${stu.fullName}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {generatedResetCode?.studentRecordId === stu.id && (
                        <div className="p-3 rounded-md bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span>
                            One-time reset code (30 min):{' '}
                            <strong className="font-mono">{generatedResetCode.code}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void navigator.clipboard?.writeText(generatedResetCode.code)
                            }
                            className="inline-flex items-center gap-1 font-semibold text-[#171C2B] underline cursor-pointer"
                          >
                            <Copy className="w-3 h-3" aria-hidden="true" />
                            <span>Copy</span>
                          </button>
                        </div>
                      )}

                      {resetTargetId === stu.id && (
                        <div className="flex flex-col sm:flex-row gap-2 max-w-md pt-2">
                          <input
                            type="password"
                            minLength={8}
                            value={resetPassVal}
                            onChange={(e) => setResetPassVal(e.target.value)}
                            placeholder="New password (8+ chars)"
                            className="flex-1 h-9 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              const res = notify(
                                await adminUpdateStudent(stu.id, {resetPassword: resetPassVal}),
                              );
                              if (res.ok) {
                                setResetPassVal('');
                                setResetTargetId(null);
                              }
                            }}
                            className="h-9 px-4 rounded-md bg-[#171C2B] text-white text-xs font-semibold cursor-pointer"
                          >
                            Save Password
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                  {filteredStudents.length === 0 && (
                    <div className="p-10 text-center text-sm text-[#64748B]">
                      {allStudents.length === 0
                        ? 'No students enrolled yet. Real student records will appear here once registered or added above.'
                        : 'No student records match your search.'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* COURSES & PROGRAMMES */}
          {activeTab === 'courses' && (
            <AdminCoursesPanel
              customCourses={customCourses}
              onCreateCourse={async (p) => notify(await adminCreateCourse(p))}
              onDeleteCourse={async (id) => notify(await adminDeleteCourse(id))}
            />
          )}

          {/* TRAINING SCHEDULES */}
          {activeTab === 'schedules' && (
            <AdminSchedulesPanel
              schedules={academySchedules}
              instructors={academyInstructors}
              onCreateSchedule={async (p) => notify(await adminCreateSchedule(p))}
              onDeleteSchedule={async (id) => notify(await adminDeleteSchedule(id))}
            />
          )}

          {/* ASSIGN INSTRUCTORS */}
          {activeTab === 'instructors' && (
            <AdminInstructorsPanel
              instructors={academyInstructors}
              onCreateInstructor={async (p) => notify(await adminCreateInstructor(p))}
              onUpdateInstructor={async (id, p) => notify(await adminUpdateInstructor(id, p))}
              onDeleteInstructor={async (id) => notify(await adminDeleteInstructor(id))}
            />
          )}

          {/* MANAGE SYSTEM USERS */}
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg w-fit">
                {(
                  [
                    {id: 'admins', label: `Administrators (${allAdmins.length})`},
                    {id: 'logs', label: `Audit Logs (${allLogs.length})`},
                    {id: 'enquiries', label: `Enquiries (${allSubmissions.length})`},
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setUsersView(t.id)}
                    className={`px-4 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      usersView === t.id
                        ? 'bg-[#171C2B] text-white'
                        : 'text-[#475569] hover:text-[#171C2B]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {usersView === 'admins' && (
                <div className="space-y-6">
                  <form
                    onSubmit={(e) => void handleGenerateInvite(e)}
                    className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                  >
                    <h2 className="font-display font-bold text-base text-[#171C2B]">
                      Generate One-Time Admin Invite Code
                    </h2>
                    <div className="flex flex-col sm:flex-row gap-3 max-w-xl">
                      <input
                        type="text"
                        value={inviteLabel}
                        onChange={(e) => setInviteLabel(e.target.value)}
                        placeholder="Admin account label"
                        className="flex-1 h-10 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                      />
                      <button
                        type="submit"
                        className="h-10 px-4 rounded-md bg-[#171C2B] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        Create Invite Code
                      </button>
                    </div>
                    {createdInvite && (
                      <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-xs">
                        <span className="font-mono font-semibold text-emerald-900">
                          {createdInvite}
                        </span>
                        <button
                          type="button"
                          onClick={() => void navigator.clipboard?.writeText(createdInvite)}
                          className="font-semibold text-emerald-900 underline cursor-pointer"
                        >
                          Copy Code
                        </button>
                      </div>
                    )}
                  </form>

                  <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 bg-[#F8F9FB] text-xs font-semibold text-[#64748B]">
                            <th className="py-3 px-6">Name</th>
                            <th className="py-3 px-4">Email</th>
                            <th className="py-3 px-4">Last Sign-In</th>
                            <th className="py-3 px-6 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {allAdmins.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="py-8 px-6 text-center text-sm text-[#64748B]">
                                No administrator accounts found.
                              </td>
                            </tr>
                          ) : (
                            allAdmins.map((adm) => {
                              const isSelf = adm.id === currentUser?.id;
                              const isOwner = adm.email.toLowerCase() === 'kareemkande001@gmail.com';
                              const canRemove = !isSelf && !isOwner && allAdmins.length > 1;
                              return (
                                <tr key={adm.id}>
                                  <td className="py-3 px-6 font-semibold text-[#171C2B]">
                                    {adm.fullName}
                                  </td>
                                  <td className="py-3 px-4 text-xs text-[#475569]">{adm.email}</td>
                                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#64748B]">
                                    {formatDateTime(adm.lastLoginAt)}
                                  </td>
                                  <td className="py-3 px-6 text-right">
                                    {canRemove ? (
                                      deleteAdminTargetId === adm.id ? (
                                        <div className="inline-flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick={async () => {
                                              const res = notify(await adminDeleteAdmin(adm.id));
                                              if (res.ok) setDeleteAdminTargetId(null);
                                            }}
                                            className="px-2.5 py-1 rounded bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
                                          >
                                            Confirm
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setDeleteAdminTargetId(null)}
                                            className="px-2.5 py-1 rounded border border-slate-300 text-xs font-semibold text-[#475569] hover:bg-slate-50 cursor-pointer"
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => setDeleteAdminTargetId(adm.id)}
                                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                          <span>Remove</span>
                                        </button>
                                      )
                                    ) : (
                                      <span className="text-xs text-[#64748B]">
                                        {isSelf ? 'Current' : 'Owner'}
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {adminInvites.length > 0 && (
                    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                      <div className="px-6 py-4 border-b border-slate-200">
                        <h3 className="font-display font-bold text-sm text-[#171C2B]">
                          Admin Invites
                        </h3>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 bg-[#F8F9FB] text-[#64748B]">
                              <th className="py-2.5 px-6 font-semibold">Label</th>
                              <th className="py-2.5 px-4 font-semibold">Status</th>
                              <th className="py-2.5 px-6 font-semibold text-right">Expires</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {adminInvites.map((inv) => (
                              <tr key={inv.id}>
                                <td className="py-2.5 px-6 font-medium text-[#171C2B]">
                                  {inv.label}
                                </td>
                                <td className="py-2.5 px-4 text-[#475569]">{inv.status}</td>
                                <td className="py-2.5 px-6 font-mono tabular-nums text-right text-[#64748B]">
                                  {formatDateTime(inv.expiresAt)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {usersView === 'logs' && (
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-[#F8F9FB] text-[#64748B]">
                          <th className="py-3 px-6 font-semibold">Timestamp</th>
                          <th className="py-3 px-4 font-semibold">Role</th>
                          <th className="py-3 px-4 font-semibold">User</th>
                          <th className="py-3 px-4 font-semibold">Event</th>
                          <th className="py-3 px-6 font-semibold text-right">Outcome</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {allLogs.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-8 px-6 text-center text-sm text-[#64748B]">
                              No audit events recorded yet.
                            </td>
                          </tr>
                        ) : (
                          allLogs.map((log) => (
                            <tr key={log.id}>
                              <td className="py-3 px-6 font-mono text-xs tabular-nums text-[#475569] whitespace-nowrap">
                                {formatDateTime(log.timestamp)}
                              </td>
                              <td className="py-3 px-4 text-xs capitalize text-[#475569]">
                                {log.role}
                              </td>
                              <td className="py-3 px-4 text-xs text-[#171C2B]">{log.displayName}</td>
                              <td className="py-3 px-4 text-xs text-[#171C2B]">{log.event}</td>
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
              )}

              {usersView === 'enquiries' && (
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  {allSubmissions.length === 0 ? (
                    <div className="p-8 text-sm text-[#64748B]">No enquiries received yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {allSubmissions.map((sub) => (
                        <div key={sub.id} className="p-5 space-y-1 text-xs">
                          <div className="flex items-center justify-between gap-4">
                            <span className="font-semibold text-[#171C2B] uppercase">
                              {sub.type}
                            </span>
                            <span className="font-mono tabular-nums text-[#64748B]">
                              {formatDateTime(sub.receivedAt)}
                            </span>
                          </div>
                          <p className="text-[#475569] break-words">
                            {Object.entries(sub.payload)
                              .slice(0, 6)
                              .map(([k, v]) => `${k}: ${String(v)}`)
                              .join(' · ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* RECORD ATTENDANCE */}
          {activeTab === 'attendance' && (
            <AdminAttendancePanel
              students={allStudents}
              onUpdateStudent={async (id, p) => notify(await adminUpdateStudent(id, p))}
            />
          )}

          {/* GRADE ASSESSMENTS */}
          {activeTab === 'assessments' && (
            <AdminAssessmentsPanel
              assignments={mergedAssignments}
              assignmentSubmissions={adminAssignmentSubmissions}
              examSubmissions={adminExamSubmissions}
              sessionToken={sessionToken}
              onCreateAssignment={async (payload) => {
                const res = notify(await adminCreateAssignment(payload));
                return res.ok;
              }}
              onGradeAssignmentSubmission={async (id, score, fb) => {
                notify(await adminGradeAssignment(id, score, fb));
              }}
              onGradeExamSubmission={async (id, obj, wr, fb) => {
                notify(await adminGradeExam(id, obj, wr, fb));
              }}
            />
          )}

          {/* ID & CERTIFICATE TEMPLATES */}
          {activeTab === 'templates' && (
            <AcademyCredentialTemplatesPanel
              students={allStudents}
              sessionToken={sessionToken}
              initialStudentId={previewStudentId}
            />
          )}

          {/* GENERATE / VERIFY CERTIFICATES */}
          {activeTab === 'generate-certificates' && (
            <AdminCertificatesPanel
              mode="generate"
              students={allStudents}
              onUpdateStudent={async (id, p) => notify(await adminUpdateStudent(id, p))}
              onPreviewTemplates={(studentId) => {
                setPreviewStudentId(studentId || null);
                handleSelectTab('templates');
              }}
            />
          )}
          {activeTab === 'verify-certificates' && (
            <AdminCertificatesPanel
              mode="verify"
              students={allStudents}
              onUpdateStudent={async (id, p) => notify(await adminUpdateStudent(id, p))}
            />
          )}

          {/* MANAGE PAYMENTS */}
          {activeTab === 'payments' && (
            <AdminPaymentsPanel
              students={allStudents}
              onUpdateStudent={async (id, p) => notify(await adminUpdateStudent(id, p))}
              onDownloadFile={downloadProtectedFile}
            />
          )}

          {/* DIRECTOR REPORTS & OPERATIONS */}
          {activeTab === 'academic-reports' && (
            <AdminReportsPanel
              mode="academic"
              students={allStudents}
              assignmentSubmissions={adminAssignmentSubmissions}
              examSubmissions={adminExamSubmissions}
              logs={allLogs}
              submissions={allSubmissions}
              onTestWebhook={adminTestWebhook}
            />
          )}
          {activeTab === 'financial-reports' && (
            <AdminReportsPanel
              mode="financial"
              students={allStudents}
              assignmentSubmissions={adminAssignmentSubmissions}
              examSubmissions={adminExamSubmissions}
              logs={allLogs}
              submissions={allSubmissions}
              onTestWebhook={adminTestWebhook}
            />
          )}
          {activeTab === 'operations' && (
            <AdminReportsPanel
              mode="operations"
              students={allStudents}
              assignmentSubmissions={adminAssignmentSubmissions}
              examSubmissions={adminExamSubmissions}
              logs={allLogs}
              submissions={allSubmissions}
              onTestWebhook={adminTestWebhook}
            />
          )}
        </div>
      </div>
    </div>
  );
};
