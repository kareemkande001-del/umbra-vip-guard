import React, {useCallback, useEffect, useState} from 'react';
import {
  AlertCircle,
  Award,
  BookCheck,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Copy,
  CreditCard,
  Download,
  GraduationCap,
  IdCard,
  KeyRound,
  LogOut,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  AssignmentSubmissionItem,
  ExamSubmissionItem,
  StudentAssignmentsPanel,
  StudentExamPanel,
} from '../components/AcademyAssessmentsSection';
import {AcademyCertificateView, StudentIdCardView} from '../components/AcademyCredentials';
import {AcademyStudyMaterialsPanel} from '../components/AcademyStudyMaterialsPanel';
import {AdminAssessmentsPanel} from '../components/AdminAssessmentsPanel';
import {
  AuthenticatedPassportImage,
  getActivePortalBearerToken,
  useAuthenticatedMediaSrc,
} from '../components/AuthenticatedPassportImage';
import {
  PaymentMethod,
  PaymentStatus,
  StudentOnboardingGate,
} from '../components/StudentOnboardingGate';
import {UmbraAcademyLogo} from '../components/UmbraAcademyLogo';
import {
  AcademyAssignmentItem,
  DEFAULT_ACADEMY_ASSIGNMENTS,
  FINAL_EXAM_DETAILS,
} from '../data/academyAssessments';
import {
  HERO_IMAGES,
  PORTAL_PROGRAMME_TRACKS,
  PORTAL_TRAINING_DURATION,
  formatCourseDuration,
  formatNaira,
  getCourseDurationLabel,
  getCourseDurationWeeks,
  getCourseFeeNaira,
} from '../data/siteData';
import {signInWithPopup, signOut as firebaseSignOut} from 'firebase/auth';
import {useAcademyPortal} from '../context/AcademyPortalContext';
import {auth, googleProvider} from '../firebase';

const GoogleBadgeIcon: React.FC<{className?: string}> = ({className = 'w-4 h-4'}) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.82-.07-1.64-.21-2.44H12v4.62h6.46a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.55-5.15 3.55-8.8Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.96-1.07 7.94-2.93l-3.87-3c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.28v3.1A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.26A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.26v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.36l3.99-3.1Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.78c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.64l3.99 3.1c.95-2.85 3.6-4.96 6.73-4.96Z"
    />
  </svg>
);

type AuthMode =
  | 'student-login'
  | 'student-register'
  | 'student-forgot'
  | 'admin-login'
  | 'admin-register';
type StudentTab =
  | 'modules'
  | 'study-materials'
  | 'assignments'
  | 'exams'
  | 'schedule'
  | 'id-card'
  | 'certificate'
  | 'login-history';
type AdminTab = 'students' | 'assessments' | 'logs' | 'admins' | 'enquiries';
type AuthBackend = 'express';

interface PortalUser {
  id: string;
  role: 'student' | 'admin';
  studentId?: string;
  fullName: string;
  email: string;
  backend: AuthBackend;
}

interface StudentModule {
  id: string;
  weekNumber?: number;
  code: string;
  title: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  score: number | null;
  studentNote?: string;
}

interface StudentScheduleItem {
  id: string;
  dateLabel: string;
  title: string;
  venue: string;
  instructor: string;
}

interface StudentProfile {
  id: string;
  uid?: string;
  studentId: string;
  fullName: string;
  email: string;
  phone: string;
  programmeTrack: string;
  cohort: string;
  durationWeeks: number;
  status: 'Active' | 'On Hold' | 'Completed';
  clearanceStatus: 'Verified' | 'Pending Review';
  attendancePercent: number;
  authProvider?: 'google' | 'portal';
  certificateApproved?: boolean;
  certificateNumber?: string | null;
  certificateApprovedAt?: string | null;
  certificateApprovedBy?: string | null;
  passportUrl?: string | null;
  passportFilename?: string | null;
  passportUploadedAt?: string | null;
  courseFeeNaira?: number;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod | null;
  paymentReference?: string | null;
  paymentReceiptUrl?: string | null;
  paymentReceiptName?: string | null;
  paymentSubmittedAt?: string | null;
  paymentVerifiedAt?: string | null;
  paymentVerifiedBy?: string | null;
  resetRequestedAt?: string | null;
  hasActiveResetCode?: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  modules: StudentModule[];
  schedule: StudentScheduleItem[];
}

interface LoginLogEntry {
  id: string;
  timestamp: string;
  role: 'student' | 'admin';
  userId: string;
  identifier: string;
  displayName: string;
  event: string;
  provider?: string;
  success: boolean;
  ipAddress: string;
}

interface SubmissionItem {
  id: string;
  type: 'contact' | 'assessment' | 'career' | 'store-order';
  receivedAt: string;
  payload: Record<string, unknown>;
}

interface AdminSummary {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
  lastLoginAt: string | null;
}

interface AdminInviteSummary {
  id: string;
  label: string;
  createdBy: string;
  createdAt: string;
  expiresAt: string;
  usedAt: string | null;
  usedByEmail: string | null;
  status: 'Active' | 'Used' | 'Expired';
}

interface PortalStatus {
  adminConfigured: boolean;
  adminCount?: number;
  envPasscodeActive: boolean;
  studentCount: number;
}

async function safeReadJson<T = Record<string, unknown>>(res: Response): Promise<T | null> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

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



interface PortalPageProps {
  onNavigate?: (path: string) => void;
  currentUrl?: string;
}

export const PortalPage: React.FC<PortalPageProps> = ({onNavigate, currentUrl}) => {
  const academyPortal = useAcademyPortal();
  const [portalStatus, setPortalStatus] = useState<PortalStatus>({
    adminConfigured: true,
    envPasscodeActive: false,
    studentCount: 0,
  });
  const [statusLoading, setStatusLoading] = useState(true);

  const [authMode, setAuthMode] = useState<AuthMode>('student-login');
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<PortalUser | null>(null);

  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  // Student login state
  const [studentIdentifier, setStudentIdentifier] = useState('');
  const [studentPassword, setStudentPassword] = useState('');

  // Student forgot / reset password state
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotStep, setForgotStep] = useState<'request' | 'reset'>('request');
  const [resetCodeInput, setResetCodeInput] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');

  // Student registration state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regTrack, setRegTrack] = useState<string>(PORTAL_PROGRAMME_TRACKS[0]);
  const [regPassword, setRegPassword] = useState('');
  const [regPassportFile, setRegPassportFile] = useState<File | null>(null);
  const [regPassportPreview, setRegPassportPreview] = useState<string | null>(null);
  const [regHoneypot, setRegHoneypot] = useState('');

  // Admin login / signup / bootstrap state
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [adminAuthCode, setAdminAuthCode] = useState('');
  const [adminHoneypot, setAdminHoneypot] = useState('');

  // Authenticated Student Dashboard state
  const [studentTab, setStudentTab] = useState<StudentTab>('modules');
  const [studentData, setStudentData] = useState<StudentProfile | null>(null);
  const [studentLogs, setStudentLogs] = useState<LoginLogEntry[]>([]);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [studentActionMsg, setStudentActionMsg] = useState<string | null>(null);
  const [customAssignments, setCustomAssignments] = useState<AcademyAssignmentItem[]>([]);
  const [studentAssignmentSubmissions, setStudentAssignmentSubmissions] = useState<
    AssignmentSubmissionItem[]
  >([]);
  const [studentExamSubmission, setStudentExamSubmission] = useState<ExamSubmissionItem | null>(
    null,
  );

  // Unconditional hook for authenticated passport photo on Student ID Card
  const activeStudentPassportSrc = useAuthenticatedMediaSrc(
    studentData?.passportUrl,
    currentUser?.backend ?? 'express',
    sessionToken,
  );

  useEffect(() => {
    if (!regPassportFile) {
      setRegPassportPreview(null);
      return;
    }
    const url = URL.createObjectURL(regPassportFile);
    setRegPassportPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [regPassportFile]);

  // Authenticated Admin Dashboard state
  const [adminTab, setAdminTab] = useState<AdminTab>('students');
  const [allStudents, setAllStudents] = useState<StudentProfile[]>([]);
  const [allLogs, setAllLogs] = useState<LoginLogEntry[]>([]);
  const [allSubmissions, setAllSubmissions] = useState<SubmissionItem[]>([]);
  const [adminAssignmentSubmissions, setAdminAssignmentSubmissions] = useState<
    AssignmentSubmissionItem[]
  >([]);
  const [adminExamSubmissions, setAdminExamSubmissions] = useState<ExamSubmissionItem[]>([]);
  const [allAdmins, setAllAdmins] = useState<AdminSummary[]>([]);
  const [adminInvites, setAdminInvites] = useState<AdminInviteSummary[]>([]);
  const [inviteLabel, setInviteLabel] = useState('');
  const [createdInviteCode, setCreatedInviteCode] = useState<string | null>(null);
  const [creatingInvite, setCreatingInvite] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [logRoleFilter, setLogRoleFilter] = useState<'all' | 'student' | 'admin'>('all');
  const [adminActionMsg, setAdminActionMsg] = useState<string | null>(null);
  const [adminActionErr, setAdminActionErr] = useState<string | null>(null);

  // Admin add student form state
  const [newStuName, setNewStuName] = useState('');
  const [newStuEmail, setNewStuEmail] = useState('');
  const [newStuPhone, setNewStuPhone] = useState('');
  const [newStuTrack, setNewStuTrack] = useState<string>(PORTAL_PROGRAMME_TRACKS[0]);
  const [newStuCohort, setNewStuCohort] = useState('2026 Cohort A');
  const [newStuPassword, setNewStuPassword] = useState('');
  const [creatingStudent, setCreatingStudent] = useState(false);

  // Admin password reset inline state
  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [generatedStudentResetCode, setGeneratedStudentResetCode] = useState<{
    studentRecordId: string;
    studentId: string;
    code: string;
    expiresAt: string;
  } | null>(null);
  const [copiedStudentReset, setCopiedStudentReset] = useState(false);

  const loadPortalStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/portal/status');
      if (res.ok) {
        const data = await safeReadJson<PortalStatus>(res);
        if (data) {
          setPortalStatus(data);
        }
      }
    } catch {
      // ignore transient network check
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPortalStatus();
  }, [loadPortalStatus]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const rawSearch =
      currentUrl && currentUrl.includes('?')
        ? currentUrl.slice(currentUrl.indexOf('?'))
        : currentUrl
          ? ''
          : window.location.search;
    const params = new URLSearchParams(rawSearch.split('#')[0]);
    const modeParam = params.get('mode');
    const trackParam = params.get('track');
    if (modeParam === 'register') {
      setAuthMode('student-register');
      setAuthError(null);
      setAuthSuccess(null);
    } else if (modeParam === 'login') {
      setAuthMode('student-login');
      setAuthError(null);
      setAuthSuccess(null);
    } else if (modeParam === 'admin') {
      setAuthMode('admin-login');
      setAuthError(null);
      setAuthSuccess(null);
    }
    if (
      trackParam &&
      (PORTAL_PROGRAMME_TRACKS as readonly string[]).includes(trackParam)
    ) {
      setRegTrack(trackParam);
      if (!modeParam) {
        setAuthMode('student-register');
      }
    }
  }, [currentUrl]);


  // =========================================================================
  // ACADEMY API LOADERS (MONGODB / EXPRESS)
  // =========================================================================

  const fetchStudentDashboard = useCallback(async (token: string) => {
    const res = await fetch('/api/portal/student/me', {
      headers: {Authorization: `Bearer ${token}`},
    });
    if (!res.ok) return;
    const data = await res.json();
    setStudentData(data.student);
    setStudentLogs(data.loginLogs || []);
    setCustomAssignments(data.customAssignments || []);
    setStudentAssignmentSubmissions(data.assignmentSubmissions || []);
    setStudentExamSubmission(data.examSubmission || null);
    const drafts: Record<string, string> = {};
    for (const m of data.student?.modules || []) {
      drafts[m.id] = m.studentNote || '';
    }
    setNoteDrafts(drafts);
  }, []);

  const fetchAdminOverview = useCallback(async (token: string) => {
    const res = await fetch('/api/portal/admin/overview', {
      headers: {Authorization: `Bearer ${token}`},
    });
    if (!res.ok) return;
    const data = await safeReadJson<{
      students?: StudentProfile[];
      loginLogs?: LoginLogEntry[];
      submissions?: SubmissionItem[];
      customAssignments?: AcademyAssignmentItem[];
      assignmentSubmissions?: AssignmentSubmissionItem[];
      examSubmissions?: ExamSubmissionItem[];
      admins?: AdminSummary[];
      adminInvites?: AdminInviteSummary[];
    }>(res);
    if (!data) return;
    setAllStudents(data.students || []);
    setAllLogs(data.loginLogs || []);
    setAllSubmissions(data.submissions || []);
    setCustomAssignments(data.customAssignments || []);
    setAdminAssignmentSubmissions(data.assignmentSubmissions || []);
    setAdminExamSubmissions(data.examSubmissions || []);
    setAllAdmins(data.admins || []);
    setAdminInvites(data.adminInvites || []);
  }, []);

  const handleSignOut = async () => {
    await firebaseSignOut(auth).catch(() => undefined);
    setSessionToken(null);
    setCurrentUser(null);
    setStudentData(null);
    setStudentLogs([]);
    setCustomAssignments([]);
    setStudentAssignmentSubmissions([]);
    setStudentExamSubmission(null);
    setAllStudents([]);
    setAllLogs([]);
    setAllSubmissions([]);
    setAdminAssignmentSubmissions([]);
    setAdminExamSubmissions([]);
    setAllAdmins([]);
    setAdminInvites([]);
    setCreatedInviteCode(null);
    setAuthMode('student-login');
    setAuthError(null);
    setAuthSuccess(null);
    setStudentActionMsg(null);
    setAdminActionMsg(null);
    setAdminActionErr(null);
    void loadPortalStatus();
  };

  // =========================================================================
  // GOOGLE SIGN-IN & SIGN-UP HANDLERS (verified server-side; MongoDB-backed)
  // =========================================================================

  const handleGoogleAuth = async (role: 'student' | 'admin', intent: 'login' | 'signup') => {
    setAuthError(null);
    setAuthSuccess(null);

    if (
      role === 'admin' &&
      intent === 'signup' &&
      (portalStatus.adminConfigured || portalStatus.envPasscodeActive) &&
      !adminAuthCode.trim()
    ) {
      setAuthError(
        'Enter your Authorization or One-Time Invite Code below before continuing with Google.',
      );
      return;
    }

    setGoogleBusy(true);
    setAuthBusy(true);

    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const idToken = await credential.user.getIdToken(true);

      const res = await fetch('/api/portal/google-auth', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          idToken,
          role,
          intent,
          programmeTrack: role === 'student' && intent === 'signup' ? regTrack : undefined,
          authorizationCode:
            role === 'admin' && intent === 'signup' ? adminAuthCode.trim() : undefined,
        }),
      });

      const data = await safeReadJson<{
        error?: string;
        token?: string;
        user?: Omit<PortalUser, 'backend'>;
      }>(res);

      if (!res.ok || !data?.token || !data?.user) {
        setAuthError(data?.error || 'Unable to complete Google sign-in. Please try again.');
        return;
      }

      setStudentPassword('');
      setAdminPassword('');
      setAdminConfirmPassword('');
      setAdminAuthCode('');

      if (data.user.role === 'admin') {
        academyPortal.setAdminSession(data.token, {...data.user, backend: 'express'});
        await academyPortal.fetchAdminOverview(data.token);
        void loadPortalStatus();
        if (onNavigate) {
          onNavigate('/training-academy/admin');
          return;
        }
        setSessionToken(data.token);
        setCurrentUser({...data.user, backend: 'express'});
        await fetchAdminOverview(data.token);
      } else {
        academyPortal.setStudentSession(data.token, {...data.user, backend: 'express'});
        await academyPortal.fetchStudentDashboard(data.token);
        if (onNavigate) {
          onNavigate('/training-academy/dashboard');
          return;
        }
        setSessionToken(data.token);
        setCurrentUser({...data.user, backend: 'express'});
        await fetchStudentDashboard(data.token);
      }
      void loadPortalStatus();
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String((err as {code?: unknown}).code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Google sign-in popup was closed before completing authentication.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the Google sign-in popup. Please allow popups and try again.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          'This domain is not yet authorized for Google sign-in. Add it in Firebase Authentication authorized domains.',
        );
      } else {
        setAuthError('Unable to complete Google sign-in right now. Please try again.');
      }
    } finally {
      await firebaseSignOut(auth).catch(() => undefined);
      setGoogleBusy(false);
      setAuthBusy(false);
    }
  };



  // =========================================================================
  // EXPRESS CREDENTIAL AUTH HANDLERS
  // =========================================================================

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setAuthBusy(true);

    try {
      const res = await fetch('/api/portal/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          role: 'student',
          identifier: studentIdentifier,
          password: studentPassword,
        }),
      });
      const data = await safeReadJson<{
        error?: string;
        token?: string;
        user?: Omit<PortalUser, 'backend'>;
      }>(res);
      if (!res.ok || !data?.token || !data?.user) {
        setAuthError(data?.error || 'Unable to sign in. Please check your credentials and try again.');
      } else {
        setStudentPassword('');
        academyPortal.setStudentSession(data.token, {...data.user, backend: 'express'});
        await academyPortal.fetchStudentDashboard(data.token);
        if (onNavigate) {
          onNavigate('/training-academy/dashboard');
          return;
        }
        setSessionToken(data.token);
        setCurrentUser({...data.user, backend: 'express'});
        await fetchStudentDashboard(data.token);
      }
    } catch {
      setAuthError('Network error while connecting to the portal server.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (!regPassportFile) {
      setAuthError('Please upload your passport photograph (JPEG, PNG, or WEBP, max 2 MB) to register.');
      return;
    }

    setAuthBusy(true);

    try {
      const formData = new FormData();
      formData.append('fullName', regName);
      formData.append('email', regEmail);
      formData.append('phone', regPhone);
      formData.append('programmeTrack', regTrack);
      formData.append('password', regPassword);
      formData.append('website_honeypot', regHoneypot);
      formData.append('passport', regPassportFile);

      const res = await fetch('/api/portal/student/register', {
        method: 'POST',
        body: formData,
      });
      const data = await safeReadJson<{
        error?: string;
        token?: string;
        user?: Omit<PortalUser, 'backend'>;
      }>(res);
      if (!res.ok || !data?.token || !data?.user) {
        setAuthError(data?.error || 'Unable to register student account.');
      } else {
        setRegName('');
        setRegEmail('');
        setRegPhone('');
        setRegPassword('');
        setRegPassportFile(null);
        academyPortal.setStudentSession(data.token, {...data.user, backend: 'express'});
        await academyPortal.fetchStudentDashboard(data.token);
        void loadPortalStatus();
        if (onNavigate) {
          onNavigate('/training-academy/dashboard');
          return;
        }
        setSessionToken(data.token);
        setCurrentUser({...data.user, backend: 'express'});
        await fetchStudentDashboard(data.token);
      }
    } catch {
      setAuthError('Network error during registration.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStudentUploadPassport = async (
    file: File,
  ): Promise<{ok: boolean; message: string}> => {
    if (!currentUser) return {ok: false, message: 'Please sign in first.'};
    const token = await getActivePortalBearerToken(currentUser.backend, sessionToken);
    if (!token) return {ok: false, message: 'Session expired. Please sign in again.'};

    try {
      const fd = new FormData();
      fd.append('passport', file);
      const res = await fetch('/api/portal/student/passport', {
        method: 'POST',
        headers: {Authorization: `Bearer ${token}`},
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        return {ok: false, message: data.error || 'Unable to upload passport photograph.'};
      }

      if (data.student) {
        setStudentData(data.student);
      }

      return {ok: true, message: 'Passport photograph uploaded and attached to your ID Card.'};
    } catch {
      return {ok: false, message: 'Network error while uploading passport photograph.'};
    }
  };

  const handleStudentSubmitPayment = async (params: {
    paymentMethod: PaymentMethod;
    paymentReference: string;
    receiptFile: File | null;
  }): Promise<{ok: boolean; message: string}> => {
    if (!currentUser) return {ok: false, message: 'Please sign in first.'};
    const token = await getActivePortalBearerToken(currentUser.backend, sessionToken);
    if (!token) return {ok: false, message: 'Session expired. Please sign in again.'};

    try {
      const fd = new FormData();
      fd.append('paymentMethod', params.paymentMethod);
      fd.append('paymentReference', params.paymentReference);
      if (params.receiptFile) {
        fd.append('receipt', params.receiptFile);
      }
      const res = await fetch('/api/portal/student/payment', {
        method: 'POST',
        headers: {Authorization: `Bearer ${token}`},
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        return {ok: false, message: data.error || 'Unable to submit payment proof.'};
      }

      if (data.student) {
        setStudentData(data.student);
      }

      return {
        ok: true,
        message:
          'Payment proof submitted. An Administrator will verify your tuition payment to unlock the full Student Portal.',
      };
    } catch {
      return {ok: false, message: 'Network error while submitting payment proof.'};
    }
  };

  const handleDownloadProtectedReceipt = async (
    receiptUrl: string,
    receiptName: string | null | undefined,
  ) => {
    if (!currentUser) return;
    const token = await getActivePortalBearerToken(currentUser.backend, sessionToken);
    if (!token) return;
    try {
      const res = await fetch(receiptUrl, {
        headers: {Authorization: `Bearer ${token}`},
      });
      if (!res.ok) {
        setAdminActionErr('Unable to download payment receipt.');
        return;
      }
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = receiptName || 'payment-receipt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objUrl);
    } catch {
      setAdminActionErr('Network error while downloading receipt.');
    }
  };

  const handleAdminBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setAuthBusy(true);

    try {
      const res = await fetch('/api/portal/admin/bootstrap', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          fullName: adminName,
          email: adminEmail,
          password: adminPassword,
        }),
      });
      const data = await safeReadJson<{
        error?: string;
        token?: string;
        user?: Omit<PortalUser, 'backend'>;
      }>(res);
      if (!res.ok || !data?.token || !data?.user) {
        setAuthError(data?.error || 'Unable to complete administrator setup.');
      } else {
        setAdminPassword('');
        setAdminConfirmPassword('');
        setAdminAuthCode('');
        academyPortal.setAdminSession(data.token, {...data.user, backend: 'express'});
        await academyPortal.fetchAdminOverview(data.token);
        void loadPortalStatus();
        if (onNavigate) {
          onNavigate('/training-academy/admin');
          return;
        }
        setSessionToken(data.token);
        setCurrentUser({...data.user, backend: 'express'});
        await fetchAdminOverview(data.token);
      }
    } catch {
      setAuthError('Network error during administrator setup.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (adminPassword.length < 8) {
      setAuthError('Administrator password must be at least 8 characters.');
      return;
    }
    if (adminPassword !== adminConfirmPassword) {
      setAuthError('Passwords do not match. Please re-enter them.');
      return;
    }
    const needsAuthCode = portalStatus.adminConfigured || portalStatus.envPasscodeActive;
    if (needsAuthCode && !adminAuthCode.trim()) {
      setAuthError(
        'Please enter your administrator authorization code or one-time invite code.',
      );
      return;
    }

    setAuthBusy(true);
    try {
      const res = await fetch('/api/portal/admin/register', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          fullName: adminName,
          email: adminEmail,
          password: adminPassword,
          confirmPassword: adminConfirmPassword,
          authorizationCode: adminAuthCode,
          website_honeypot: adminHoneypot,
        }),
      });
      const data = await safeReadJson<{
        error?: string;
        token?: string;
        user?: Omit<PortalUser, 'backend'>;
      }>(res);
      if (!res.ok || !data?.token || !data?.user) {
        setAuthError(data?.error || 'Unable to create administrator account.');
      } else {
        setAdminName('');
        setAdminEmail('');
        setAdminPassword('');
        setAdminConfirmPassword('');
        setAdminAuthCode('');
        academyPortal.setAdminSession(data.token, {...data.user, backend: 'express'});
        await academyPortal.fetchAdminOverview(data.token);
        void loadPortalStatus();
        if (onNavigate) {
          onNavigate('/training-academy/admin');
          return;
        }
        setSessionToken(data.token);
        setCurrentUser({...data.user, backend: 'express'});
        await fetchAdminOverview(data.token);
      }
    } catch {
      setAuthError('Network error during administrator sign-up.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setAuthBusy(true);

    try {
      const res = await fetch('/api/portal/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          role: 'admin',
          identifier: adminEmail,
          password: adminPassword,
        }),
      });
      const data = await safeReadJson<{
        error?: string;
        token?: string;
        user?: Omit<PortalUser, 'backend'>;
      }>(res);
      if (!res.ok || !data?.token || !data?.user) {
        setAuthError(data?.error || 'Invalid administrator credentials.');
      } else {
        setAdminPassword('');
        academyPortal.setAdminSession(data.token, {...data.user, backend: 'express'});
        await academyPortal.fetchAdminOverview(data.token);
        if (onNavigate) {
          onNavigate('/training-academy/admin');
          return;
        }
        setSessionToken(data.token);
        setCurrentUser({...data.user, backend: 'express'});
        await fetchAdminOverview(data.token);
      }
    } catch {
      setAuthError('Network error during administrator sign-in.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGenerateAdminInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken || currentUser?.backend !== 'express') return;
    setAdminActionErr(null);
    setAdminActionMsg(null);
    setCreatedInviteCode(null);
    setCopiedInvite(false);
    setCreatingInvite(true);
    try {
      const res = await fetch('/api/portal/admin/invites', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({label: inviteLabel.trim() || 'New Administrator Invite'}),
      });
      const data = await safeReadJson<{
        error?: string;
        inviteCode?: string;
        invite?: AdminInviteSummary;
      }>(res);
      if (!res.ok || !data?.inviteCode) {
        setAdminActionErr(data?.error || 'Unable to generate invite code.');
      } else {
        setCreatedInviteCode(data.inviteCode);
        setInviteLabel('');
        setAdminActionMsg(
          'One-time admin invite code generated (valid for 7 days). Copy and share it securely now.',
        );
        await fetchAdminOverview(sessionToken);
      }
    } catch {
      setAdminActionErr('Network error while generating invite code.');
    } finally {
      setCreatingInvite(false);
    }
  };

  // =========================================================================
  // DASHBOARD MUTATIONS
  // =========================================================================

  const handleStudentModuleUpdate = async (
    moduleId: string,
    status: StudentModule['status'],
    studentNote?: string,
  ) => {
    if (!sessionToken || !currentUser) return;
    setStudentActionMsg(null);


    const res = await fetch(`/api/portal/student/modules/${encodeURIComponent(moduleId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sessionToken}`,
      },
      body: JSON.stringify({status, studentNote}),
    });
    if (res.ok) {
      const data = await res.json();
      setStudentData(data.student);
      setStudentActionMsg('Module progress saved.');
    }
  };

  const handleAdminCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken || !currentUser) return;
    setAdminActionMsg(null);
    setAdminActionErr(null);
    setCreatingStudent(true);

    try {

      const res = await fetch('/api/portal/admin/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          fullName: newStuName,
          email: newStuEmail,
          phone: newStuPhone,
          programmeTrack: newStuTrack,
          cohort: newStuCohort,
          initialPassword: newStuPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminActionErr(data.error || 'Could not create student record.');
      } else {
        setAdminActionMsg(
          `Student account created: ${data.student.fullName} — Student ID: ${data.student.studentId} · Email: ${data.student.email}`,
        );
        setNewStuName('');
        setNewStuEmail('');
        setNewStuPhone('');
        setNewStuPassword('');
        await fetchAdminOverview(sessionToken);
      }
    } catch {
      setAdminActionErr('Unable to create student record.');
    } finally {
      setCreatingStudent(false);
    }
  };

  const handleAdminUpdateStudent = async (
    studentRecordId: string,
    payload: Record<string, unknown>,
  ) => {
    if (!sessionToken || !currentUser) return;
    setAdminActionMsg(null);
    setAdminActionErr(null);


    const res = await fetch(`/api/portal/admin/students/${encodeURIComponent(studentRecordId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sessionToken}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setAdminActionErr(data.error || 'Failed to update student record.');
    } else {
      setAdminActionMsg(`Updated record for ${data.student.studentId}.`);
      setResetTargetId(null);
      setResetPasswordValue('');
      setGeneratedStudentResetCode(null);
      await fetchAdminOverview(sessionToken);
    }
  };

  const handleGenerateStudentResetCode = async (studentRecordId: string) => {
    if (!sessionToken || !currentUser) return;
    setAdminActionMsg(null);
    setAdminActionErr(null);
    setCopiedStudentReset(false);
    try {
      const res = await fetch(
        `/api/portal/admin/students/${encodeURIComponent(studentRecordId)}/reset-code`,
        {
          method: 'POST',
          headers: {Authorization: `Bearer ${sessionToken}`},
        },
      );
      const data = await safeReadJson<{
        error?: string;
        resetCode?: string;
        expiresAt?: string;
        studentId?: string;
      }>(res);
      if (!res.ok || !data?.resetCode) {
        setAdminActionErr(data?.error || 'Unable to generate reset code.');
        return;
      }
      setGeneratedStudentResetCode({
        studentRecordId,
        studentId: data.studentId || '',
        code: data.resetCode,
        expiresAt: data.expiresAt || '',
      });
      setAdminActionMsg(
        `Generated a 30-minute one-time reset code for ${data.studentId || 'student'}. Share it securely.`,
      );
      await fetchAdminOverview(sessionToken);
    } catch {
      setAdminActionErr('Network error while generating student reset code.');
    }
  };

  const handleStudentForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    if (!forgotIdentifier.trim()) {
      setAuthError('Please enter your Student ID or registered email address.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/portal/student/forgot-password', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({identifier: forgotIdentifier.trim()}),
      });
      const data = await safeReadJson<{error?: string; message?: string}>(res);
      if (!res.ok) {
        setAuthError(data?.error || 'Unable to submit password reset request.');
        return;
      }
      setAuthSuccess(
        data?.message ||
          'If an account matches that Student ID or email, a reset request has been logged for the Academy Administrator.',
      );
      setForgotStep('reset');
    } catch {
      setAuthError('Network error while submitting password reset request.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStudentResetWithCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    if (resetNewPassword.length < 8) {
      setAuthError('New password must be at least 8 characters long.');
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setAuthError('Passwords do not match. Please re-enter them.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/portal/student/reset-password', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          identifier: forgotIdentifier.trim(),
          resetCode: resetCodeInput.trim(),
          newPassword: resetNewPassword,
          confirmPassword: resetConfirmPassword,
        }),
      });
      const data = await safeReadJson<{error?: string; message?: string}>(res);
      if (!res.ok) {
        setAuthError(data?.error || 'Unable to reset password. Check your code and try again.');
        return;
      }
      setStudentIdentifier(forgotIdentifier.trim());
      setStudentPassword('');
      setResetCodeInput('');
      setResetNewPassword('');
      setResetConfirmPassword('');
      setForgotStep('request');
      setAuthMode('student-login');
      setAuthSuccess(
        data?.message || 'Your password has been updated. Please sign in with your new password.',
      );
    } catch {
      setAuthError('Network error while resetting password.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStudentSubmitAssignment = async (params: {
    assignment: AcademyAssignmentItem;
    responseText: string;
    attachmentFile: File | null;
    attachmentName: string;
    attachmentUrl: string;
  }): Promise<{ok: boolean; message: string}> => {
    if (!sessionToken || !currentUser || !studentData) {
      return {ok: false, message: 'Session expired. Please sign in again.'};
    }


    const formData = new FormData();
    formData.append('assignmentCode', params.assignment.code);
    formData.append('assignmentTitle', params.assignment.title);
    formData.append('weekNumber', String(params.assignment.weekNumber));
    formData.append('responseText', params.responseText);
    if (params.attachmentUrl.trim()) {
      formData.append('attachmentUrl', params.attachmentUrl.trim());
    }
    if (params.attachmentName.trim()) {
      formData.append('attachmentName', params.attachmentName.trim());
    }
    if (params.attachmentFile) {
      formData.append('attachment', params.attachmentFile);
    }

    try {
      const res = await fetch('/api/portal/student/assignments/submit', {
        method: 'POST',
        headers: {Authorization: `Bearer ${sessionToken}`},
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        return {ok: false, message: data.error || 'Could not submit assignment.'};
      }
      await fetchStudentDashboard(sessionToken);
      return {
        ok: true,
        message: `Assignment ${params.assignment.code} submitted successfully.`,
      };
    } catch {
      return {ok: false, message: 'Network error while submitting assignment.'};
    }
  };

  const handleStudentSubmitExam = async (params: {
    answers: string[];
    writtenResponse: string;
  }): Promise<{ok: boolean; message: string}> => {
    if (!sessionToken || !currentUser || !studentData) {
      return {ok: false, message: 'Session expired. Please sign in again.'};
    }


    try {
      const res = await fetch('/api/portal/student/exam/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      if (!res.ok) {
        return {ok: false, message: data.error || 'Could not submit Final Examination.'};
      }
      await fetchStudentDashboard(sessionToken);
      return {
        ok: true,
        message: 'Final Examination recorded. Official results will appear once the examiner completes marking.',
      };
    } catch {
      return {ok: false, message: 'Network error while submitting examination.'};
    }
  };

  const handleAdminCreateAssignment = async (payload: {
    code: string;
    weekNumber: number;
    title: string;
    description: string;
    deliverables: string;
    dueLabel: string;
  }): Promise<boolean> => {
    if (!sessionToken || !currentUser) return false;
    setAdminActionMsg(null);
    setAdminActionErr(null);


    try {
      const res = await fetch('/api/portal/admin/assignments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdminActionErr(data.error || 'Could not publish assignment.');
        return false;
      }
      setAdminActionMsg(`Published assignment ${data.assignment.code}.`);
      await fetchAdminOverview(sessionToken);
      return true;
    } catch {
      setAdminActionErr('Network error while publishing assignment.');
      return false;
    }
  };

  const handleAdminGradeAssignment = async (
    submissionId: string,
    score: number,
    instructorFeedback: string,
  ) => {
    if (!sessionToken || !currentUser) return;
    setAdminActionMsg(null);
    setAdminActionErr(null);


    const res = await fetch(
      `/api/portal/admin/assignment-submissions/${encodeURIComponent(submissionId)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({score, instructorFeedback}),
      },
    );
    const data = await res.json();
    if (!res.ok) {
      setAdminActionErr(data.error || 'Failed to save assignment grade.');
    } else {
      setAdminActionMsg(
        `Graded ${data.assignmentSubmission.assignmentCode} for ${data.assignmentSubmission.studentIdCode} (${data.assignmentSubmission.score}%).`,
      );
      await fetchAdminOverview(sessionToken);
    }
  };

  const handleAdminGradeExam = async (
    examId: string,
    objectiveScore: number,
    writtenScore: number,
    instructorFeedback: string,
  ) => {
    if (!sessionToken || !currentUser) return;
    setAdminActionMsg(null);
    setAdminActionErr(null);


    const res = await fetch(`/api/portal/admin/exam-submissions/${encodeURIComponent(examId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sessionToken}`,
      },
      body: JSON.stringify({objectiveScore, writtenScore, instructorFeedback}),
    });
    const data = await res.json();
    if (!res.ok) {
      setAdminActionErr(data.error || 'Failed to finalize exam score.');
    } else {
      setAdminActionMsg(
        `Finalized ${data.examSubmission.studentIdCode} exam: ${data.examSubmission.finalScore}% (${data.examSubmission.passed ? 'PASSED' : 'RESIT'}).`,
      );
      await fetchAdminOverview(sessionToken);
    }
  };

  const mergedAssignments: AcademyAssignmentItem[] = [
    ...DEFAULT_ACADEMY_ASSIGNMENTS,
    ...customAssignments,
  ];

  // If an admin session is already active in context and user lands on /portal,
  // route them directly to the separate Admin Dashboard page.
  if (academyPortal.sessionToken && academyPortal.currentUser?.role === 'admin' && onNavigate) {
    return (
      <div className="bg-[#F8F9FB] min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-lg p-8 space-y-5 text-center">
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#9D7D43]">
            Administrator Session Active
          </p>
          <h1 className="font-display font-bold text-2xl text-[#171C2B]">
            Welcome back, {academyPortal.currentUser.fullName}
          </h1>
          <p className="text-sm text-[#475569]">
            Open the standalone Admin Dashboard to manage admissions, students, courses, schedules,
            instructors, attendance, assessments, certificates, payments, and director reports.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/training-academy/admin')}
              className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-sm font-semibold hover:bg-[#101116] whitespace-nowrap cursor-pointer"
            >
              Open Admin Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                void academyPortal.signOutPortal();
                void handleSignOut();
              }}
              className="px-5 py-2.5 rounded-md border border-slate-300 text-[#171C2B] text-sm font-semibold hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If a student session is already active in context and user lands on /portal,
  // route them directly to the separate Student Dashboard page.
  if (academyPortal.sessionToken && academyPortal.currentUser?.role === 'student' && onNavigate) {
    return (
      <div className="bg-[#F8F9FB] min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white border border-slate-200 rounded-lg p-8 space-y-5 text-center">
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#9D7D43]">
            Signed In · {academyPortal.studentData?.studentId || academyPortal.currentUser.studentId}
          </p>
          <h1 className="font-display font-bold text-2xl text-[#171C2B]">
            Welcome back, {academyPortal.currentUser.fullName}
          </h1>
          <p className="text-sm text-[#475569]">
            Your Student Dashboard is hosted on its own dedicated page with admissions, courses,
            fees and receipts, timetable, learning materials, exams, and certificates.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/training-academy/dashboard')}
              className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-sm font-semibold hover:bg-[#101116] whitespace-nowrap cursor-pointer"
            >
              Open Student Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                void academyPortal.signOutPortal();
                void handleSignOut();
              }}
              className="px-5 py-2.5 rounded-md border border-slate-300 text-[#171C2B] text-sm font-semibold hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED STUDENT PORTAL VIEW (fallback if rendered without onNavigate)
  // =========================================================================
  if (sessionToken && currentUser?.role === 'student' && studentData) {
    const isPortalUnlocked =
      Boolean(studentData.passportUrl) && studentData.paymentStatus === 'Paid';

    if (!isPortalUnlocked) {
      return (
        <div className="bg-[#F8F9FB] min-h-[80vh]">
          <section className="bg-[#171C2B] text-white py-8 border-b border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <UmbraAcademyLogo variant="dark" size="sm" showWordmark showSubmark />
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
                Enrolment Verification Gate · {studentData.studentId}
              </p>
            </div>
          </section>
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <StudentOnboardingGate
              student={studentData}
              backend={currentUser.backend}
              sessionToken={sessionToken}
              onUploadPassport={handleStudentUploadPassport}
              onSubmitPayment={handleStudentSubmitPayment}
              onSignOut={() => void handleSignOut()}
            />
          </section>
        </div>
      );
    }

    return (
      <div className="bg-[#F8F9FB] min-h-[80vh]">
        <section className="bg-[#171C2B] text-white py-10 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <UmbraAcademyLogo variant="dark" size="sm" showWordmark showSubmark />
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
                Training Academy Student Workspace · {studentData.studentId}
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Welcome, {studentData.fullName}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#B8BEC9] break-words">
                <span className="break-words">{studentData.programmeTrack}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#C6A66B]">
                  Duration: {formatCourseDuration(studentData.durationWeeks, studentData.programmeTrack)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{studentData.cohort}</span>
                <span aria-hidden="true">·</span>
                <span>Status: {studentData.status}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Attendance: {studentData.attendancePercent}%
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-white/25 text-xs font-semibold text-white hover:bg-white hover:text-[#171C2B] transition-colors self-start cursor-pointer print:hidden"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <div className="flex items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-lg w-full max-w-full overflow-x-auto sm:flex-wrap sm:w-fit print:hidden">
            {(
              [
                {id: 'modules', label: 'Course Modules'},
                {id: 'study-materials', label: 'Study Materials', icon: 'study'},
                {
                  id: 'assignments',
                  label: `Assignments (${studentAssignmentSubmissions.length}/${mergedAssignments.length})`,
                  icon: 'asg',
                },
                {
                  id: 'exams',
                  label: studentExamSubmission
                    ? studentExamSubmission.status === 'Graded'
                      ? `Final Exam (${studentExamSubmission.finalScore}%)`
                      : 'Final Exam (Submitted)'
                    : 'Final Exam',
                  icon: 'exam',
                },
                {id: 'schedule', label: 'Schedule'},
                {id: 'id-card', label: 'Student ID Card', icon: 'id'},
                {id: 'certificate', label: 'Certificate', icon: 'cert'},
                {id: 'login-history', label: 'Login History'},
              ] as {id: StudentTab; label: string; icon?: 'study' | 'id' | 'cert' | 'asg' | 'exam'}[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStudentTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  studentTab === tab.id
                    ? 'bg-[#171C2B] text-white'
                    : 'text-[#475569] hover:text-[#171C2B] hover:bg-slate-100'
                }`}
              >
                {tab.icon === 'study' && <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />}
                {tab.icon === 'asg' && <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />}
                {tab.icon === 'exam' && <BookCheck className="w-3.5 h-3.5" aria-hidden="true" />}
                {tab.icon === 'id' && <IdCard className="w-3.5 h-3.5" aria-hidden="true" />}
                {tab.icon === 'cert' && <Award className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {studentActionMsg && (
            <div
              className="p-4 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm flex items-center gap-2"
              role="status"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{studentActionMsg}</span>
            </div>
          )}

          {studentTab === 'modules' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {studentData.modules.map((mod) => {
                const lockedByCompletion =
                  false;
                return (
                  <div
                    key={mod.id}
                    className="p-6 rounded-lg bg-white border border-slate-200 space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#475569]">
                        <span className="font-mono font-medium text-[#9D7D43]">{mod.code}</span>
                        <span className="font-mono tabular-nums">
                          Score: {mod.score !== null ? `${mod.score}%` : 'Pending Evaluation'}
                        </span>
                      </div>
                      <h2 className="font-display font-bold text-lg text-[#171C2B]">{mod.title}</h2>
                    </div>

                    <div className="space-y-3 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between gap-3">
                        <label
                          htmlFor={`mod-status-${mod.id}`}
                          className="text-xs font-semibold text-[#334155]"
                        >
                          Study Status
                        </label>
                        <select
                          id={`mod-status-${mod.id}`}
                          value={mod.status}
                          disabled={lockedByCompletion}
                          onChange={(e) =>
                            void handleStudentModuleUpdate(
                              mod.id,
                              e.target.value as StudentModule['status'],
                              noteDrafts[mod.id],
                            )
                          }
                          className="px-3 py-1.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs font-medium text-[#171C2B] disabled:opacity-60"
                        >
                          <option value="Not Started">Not Started</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>

                      {lockedByCompletion ? (
                        <p className="text-xs text-emerald-800">
                          Module completed and locked. Contact an administrator if updates are required.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          <label
                            htmlFor={`mod-note-${mod.id}`}
                            className="block text-xs font-semibold text-[#334155]"
                          >
                            Personal Study Reflection
                          </label>
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              id={`mod-note-${mod.id}`}
                              type="text"
                              value={noteDrafts[mod.id] ?? ''}
                              onChange={(e) =>
                                setNoteDrafts((prev) => ({...prev, [mod.id]: e.target.value}))
                              }
                              placeholder="Add study note..."
                              className="flex-1 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#101116]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                void handleStudentModuleUpdate(mod.id, mod.status, noteDrafts[mod.id])
                              }
                              className="min-h-[40px] sm:min-h-0 px-3.5 py-1.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {studentTab === 'schedule' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {studentData.schedule.map((item) => (
                <div
                  key={item.id}
                  className="p-6 rounded-lg bg-white border border-slate-200 space-y-3"
                >
                  <div className="flex items-center gap-2 text-xs font-mono text-[#9D7D43]">
                    <Calendar className="w-4 h-4" aria-hidden="true" />
                    <span>{item.dateLabel}</span>
                  </div>
                  <h2 className="font-display font-bold text-base text-[#171C2B]">{item.title}</h2>
                  <p className="text-sm text-[#475569]">{item.venue}</p>
                  <p className="text-xs text-[#334155] pt-2 border-t border-slate-100">
                    Facilitator: {item.instructor}
                  </p>
                </div>
              ))}
            </div>
          )}

          {studentTab === 'login-history' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 p-6 rounded-lg bg-white border border-slate-200 space-y-4">
                <h2 className="font-display font-bold text-lg text-[#171C2B]">
                  Student Account &amp; Login Details
                </h2>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <dt className="text-[#475569]">Student ID</dt>
                    <dd className="font-mono font-semibold text-[#171C2B]">
                      {studentData.studentId}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <dt className="text-[#475569]">Login Email</dt>
                    <dd className="font-medium text-[#171C2B] break-all">{studentData.email}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <dt className="text-[#475569]">Training Duration</dt>
                    <dd className="font-semibold text-[#171C2B]">
                      {formatCourseDuration(studentData.durationWeeks, studentData.programmeTrack)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <dt className="text-[#475569]">Clearance</dt>
                    <dd className="font-medium text-[#171C2B]">{studentData.clearanceStatus}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <dt className="text-[#475569]">Last Sign-In</dt>
                    <dd className="font-mono text-xs text-[#334155]">
                      {formatDateTime(studentData.lastLoginAt)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-8 p-6 rounded-lg bg-white border border-slate-200 space-y-4 overflow-x-auto">
                <h2 className="font-display font-bold text-lg text-[#171C2B]">
                  Recent Authentication Activity
                </h2>
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[#475569]">
                      <th className="py-2.5 pr-4 font-semibold">Timestamp</th>
                      <th className="py-2.5 pr-4 font-semibold">Event</th>
                      <th className="py-2.5 pr-4 font-semibold">Outcome</th>
                      <th className="py-2.5 font-semibold">Session Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studentLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#475569]">
                          {formatDateTime(log.timestamp)}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#171C2B]">{log.event}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={
                              log.success
                                ? 'text-emerald-700 font-semibold'
                                : 'text-red-700 font-semibold'
                            }
                          >
                            {log.success ? 'Verified' : 'Rejected'}
                          </span>
                        </td>
                        <td className="py-3 font-mono text-xs text-[#475569]">{log.ipAddress}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {studentTab === 'study-materials' && (
            <AcademyStudyMaterialsPanel studentTrack={studentData.programmeTrack} />
          )}

          {studentTab === 'assignments' && (
            <StudentAssignmentsPanel
              assignments={mergedAssignments}
              submissions={studentAssignmentSubmissions}
              backend={currentUser.backend}
              sessionToken={sessionToken}
              onSubmitAssignment={handleStudentSubmitAssignment}
            />
          )}

          {studentTab === 'exams' && (
            <StudentExamPanel
              examSubmission={studentExamSubmission}
              onSubmitExam={handleStudentSubmitExam}
            />
          )}

          {studentTab === 'id-card' && (
            <StudentIdCardView
              student={studentData}
              passportImageSrc={activeStudentPassportSrc}
            />
          )}

          {studentTab === 'certificate' && <AcademyCertificateView student={studentData} />}
        </section>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED ADMIN PORTAL VIEW
  // =========================================================================
  if (sessionToken && currentUser?.role === 'admin') {
    const filteredStudents = allStudents.filter((stu) => {
      const q = studentSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        stu.fullName.toLowerCase().includes(q) ||
        stu.email.toLowerCase().includes(q) ||
        stu.studentId.toLowerCase().includes(q) ||
        stu.programmeTrack.toLowerCase().includes(q)
      );
    });

    const filteredLogs =
      logRoleFilter === 'all'
        ? allLogs
        : allLogs.filter((log) => log.role === logRoleFilter);

    return (
      <div className="bg-[#F8F9FB] min-h-[80vh]">
        <section className="bg-[#171C2B] text-white py-10 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <UmbraAcademyLogo variant="dark" size="sm" showWordmark showSubmark />
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
                UMBRA VIP Training Academy Administration
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Administrator Command Console
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#B8BEC9]">
                <span>
                  Signed in as {currentUser.fullName} ({currentUser.email})
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {allStudents.length} Enrolled Students
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {adminAssignmentSubmissions.length} Assignments Submitted
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {adminExamSubmissions.length} Exams Submitted
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#C6A66B] font-semibold">
                  Programme Duration: {PORTAL_TRAINING_DURATION}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-white/25 text-xs font-semibold text-white hover:bg-white hover:text-[#171C2B] transition-colors self-start cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          <div className="flex items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-lg w-full max-w-full overflow-x-auto sm:flex-wrap sm:w-fit">
            {(
              [
                {id: 'students', label: `Students & Certificates (${allStudents.length})`},
                {
                  id: 'assessments',
                  label: `Assignments & Exams (${adminAssignmentSubmissions.length + adminExamSubmissions.length})`,
                },
                {id: 'logs', label: `Login Logs (${allLogs.length})`},
                ...(currentUser.backend === 'express'
                  ? [
                      {id: 'admins' as AdminTab, label: `Admins & Invites (${allAdmins.length})`},
                      {id: 'enquiries' as AdminTab, label: `Website Enquiries (${allSubmissions.length})`},
                    ]
                  : []),
              ] as {id: AdminTab; label: string}[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAdminTab(tab.id)}
                className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  adminTab === tab.id
                    ? 'bg-[#171C2B] text-white'
                    : 'text-[#475569] hover:text-[#171C2B] hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {adminActionMsg && (
            <div
              className="p-4 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-950 text-sm flex items-center gap-2"
              role="status"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{adminActionMsg}</span>
            </div>
          )}

          {adminActionErr && (
            <div
              className="p-4 rounded-md bg-red-50 border border-red-200 text-red-900 text-sm flex items-center gap-2"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
              <span>{adminActionErr}</span>
            </div>
          )}

          {adminTab === 'students' && (
            <div className="space-y-8">
              {/* Create Student Form */}
              <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <UserPlus className="w-5 h-5 text-[#C6A66B]" aria-hidden="true" />
                    <h2 className="font-display font-bold text-lg text-[#171C2B]">
                      Enroll Student &amp; Provision Login Details
                    </h2>
                  </div>
                  <span className="text-xs font-mono text-[#475569]">
                    Standard Duration: {PORTAL_TRAINING_DURATION}
                  </span>
                </div>

                <form
                  onSubmit={handleAdminCreateStudent}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  <div>
                    <label
                      htmlFor="adm-stu-name"
                      className="block text-xs font-semibold text-[#171C2B] mb-1"
                    >
                      Full Name *
                    </label>
                    <input
                      id="adm-stu-name"
                      type="text"
                      required
                      value={newStuName}
                      onChange={(e) => setNewStuName(e.target.value)}
                      placeholder="Student full name"
                      className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="adm-stu-email"
                      className="block text-xs font-semibold text-[#171C2B] mb-1"
                    >
                      Student Login Email *
                    </label>
                    <input
                      id="adm-stu-email"
                      type="email"
                      required
                      value={newStuEmail}
                      onChange={(e) => setNewStuEmail(e.target.value)}
                      placeholder="student@email.com"
                      className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="adm-stu-phone"
                      className="block text-xs font-semibold text-[#171C2B] mb-1"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="adm-stu-phone"
                      type="tel"
                      required
                      value={newStuPhone}
                      onChange={(e) => setNewStuPhone(e.target.value)}
                      placeholder="080..."
                      className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="adm-stu-track"
                      className="block text-xs font-semibold text-[#171C2B] mb-1"
                    >
                      Programme Course ({getCourseDurationLabel(newStuTrack)}) *
                    </label>
                    <select
                      id="adm-stu-track"
                      value={newStuTrack}
                      onChange={(e) => setNewStuTrack(e.target.value)}
                      className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                    >
                      {PORTAL_PROGRAMME_TRACKS.map((track) => (
                        <option key={track} value={track}>
                          {track} ({getCourseDurationLabel(track)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="adm-stu-cohort"
                      className="block text-xs font-semibold text-[#171C2B] mb-1"
                    >
                      Cohort
                    </label>
                    <input
                      id="adm-stu-cohort"
                      type="text"
                      value={newStuCohort}
                      onChange={(e) => setNewStuCohort(e.target.value)}
                      className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                    />
                  </div>

                  {currentUser.backend === 'express' && (
                    <div>
                      <label
                        htmlFor="adm-stu-pass"
                        className="block text-xs font-semibold text-[#171C2B] mb-1"
                      >
                        Initial Password (min 8 chars) *
                      </label>
                      <input
                        id="adm-stu-pass"
                        type="password"
                        required
                        minLength={8}
                        value={newStuPassword}
                        onChange={(e) => setNewStuPassword(e.target.value)}
                        placeholder="Assign initial password"
                        className="w-full px-3 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                      />
                    </div>
                  )}

                  <div className="sm:col-span-2 lg:col-span-3 pt-1">
                    <button
                      type="submit"
                      disabled={creatingStudent}
                      className="px-6 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-bold hover:bg-[#101116] disabled:opacity-60 cursor-pointer"
                    >
                      {creatingStudent ? 'CREATING STUDENT ACCOUNT...' : 'CREATE STUDENT ACCOUNT'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Students Directory */}
              <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#171C2B]" aria-hidden="true" />
                    <h2 className="font-display font-bold text-lg text-[#171C2B]">
                      Enrolled Students Roster
                    </h2>
                  </div>
                  <input
                    type="search"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search by Student ID, name, or email..."
                    aria-label="Search students"
                    className="w-full sm:w-72 px-3.5 py-2 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                  />
                </div>

                {filteredStudents.length === 0 ? (
                  <p className="text-sm text-[#475569] py-4">
                    No students enrolled yet. Enroll students above or let students register through the portal.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {filteredStudents.map((stu) => (
                      <div
                        key={stu.id}
                        className="p-5 rounded-lg bg-[#F8F9FB] border border-slate-200 space-y-4"
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <AuthenticatedPassportImage
                              passportUrl={stu.passportUrl}
                              alt={`Passport photo for ${stu.fullName}`}
                              fallbackText={
                                stu.fullName
                                  .split(/\s+/)
                                  .filter(Boolean)
                                  .slice(0, 2)
                                  .map((p) => p[0]?.toUpperCase() || '')
                                  .join('') || 'UA'
                              }
                              backend={currentUser.backend}
                              sessionToken={sessionToken}
                            />
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
                                <span className="font-mono font-bold text-[#9D7D43]">
                                  {stu.studentId}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="break-all">{stu.email}</span>
                                <span aria-hidden="true">·</span>
                                <span>{stu.phone}</span>
                              </div>
                              <h3 className="font-display font-bold text-base text-[#171C2B] break-words">
                                {stu.fullName}
                              </h3>
                              <p className="text-xs text-[#475569] break-words">
                                {stu.programmeTrack} · Duration:{' '}
                                {formatCourseDuration(stu.durationWeeks, stu.programmeTrack)} ·{' '}
                                {stu.cohort} · Last login: {formatDateTime(stu.lastLoginAt)}
                              </p>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs">
                                <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#171C2B]">
                                  <CreditCard className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
                                  <span>
                                    {formatNaira(
                                      stu.courseFeeNaira || getCourseFeeNaira(stu.programmeTrack),
                                    )}
                                  </span>
                                </span>
                                <span
                                  className={`font-semibold ${
                                    stu.paymentStatus === 'Paid'
                                      ? 'text-emerald-700'
                                      : stu.paymentStatus === 'Pending Verification'
                                        ? 'text-amber-700'
                                        : stu.paymentStatus === 'Rejected'
                                          ? 'text-red-700'
                                          : 'text-[#475569]'
                                  }`}
                                >
                                  Payment: {stu.paymentStatus || 'Pending Payment'}
                                </span>
                                {stu.paymentReference && (
                                  <span className="font-mono text-[#475569]">
                                    Ref: {stu.paymentReference}
                                  </span>
                                )}
                                {stu.paymentReceiptUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleDownloadProtectedReceipt(
                                        stu.paymentReceiptUrl!,
                                        stu.paymentReceiptName,
                                      )
                                    }
                                    className="inline-flex items-center gap-1 font-semibold text-[#171C2B] underline underline-offset-2 hover:text-[#9D7D43] cursor-pointer"
                                  >
                                    <Download className="w-3 h-3" aria-hidden="true" />
                                    <span>Receipt</span>
                                  </button>
                                )}
                                {stu.resetRequestedAt && (
                                  <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                                    <AlertCircle className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                                    <span>Password Reset Requested</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            {stu.paymentStatus !== 'Paid' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleAdminUpdateStudent(stu.id, {paymentStatus: 'Paid'})
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Approve Payment</span>
                              </button>
                            )}
                            {stu.paymentStatus === 'Pending Verification' && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleAdminUpdateStudent(stu.id, {paymentStatus: 'Rejected'})
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-red-300 bg-red-50 text-xs font-semibold text-red-900 hover:bg-red-100 cursor-pointer"
                              >
                                <span>Reject Payment</span>
                              </button>
                            )}
                            <select
                              aria-label={`Status for ${stu.fullName}`}
                              value={stu.status}
                              onChange={(e) =>
                                void handleAdminUpdateStudent(stu.id, {status: e.target.value})
                              }
                              className="px-3 py-1.5 rounded-md bg-white border border-slate-300 text-xs font-semibold text-[#171C2B]"
                            >
                              <option value="Active">Active</option>
                              <option value="On Hold">On Hold</option>
                              <option value="Completed">Completed</option>
                            </select>

                            <select
                              aria-label={`Clearance for ${stu.fullName}`}
                              value={stu.clearanceStatus}
                              onChange={(e) =>
                                void handleAdminUpdateStudent(stu.id, {
                                  clearanceStatus: e.target.value,
                                })
                              }
                              className="px-3 py-1.5 rounded-md bg-white border border-slate-300 text-xs font-semibold text-[#171C2B]"
                            >
                              <option value="Verified">Clearance: Verified</option>
                              <option value="Pending Review">Clearance: Pending Review</option>
                            </select>

                            {stu.certificateApproved ? (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleAdminUpdateStudent(stu.id, {
                                    certificateApproved: false,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-emerald-300 bg-emerald-50 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                                <span>Approved ({stu.certificateNumber}) · Revoke</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={
                                  stu.status !== 'Completed' &&
                                  !(
                                    stu.modules.length > 0 &&
                                    stu.modules.every((m) => m.status === 'Completed')
                                  )
                                }
                                title={
                                  stu.status === 'Completed'
                                    ? 'Approve Student Completion Certificate'
                                    : 'Mark student status Completed after 4-week training to approve certificate'
                                }
                                onClick={() =>
                                  void handleAdminUpdateStudent(stu.id, {
                                    status: 'Completed',
                                    certificateApproved: true,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                              >
                                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Approve Certificate</span>
                              </button>
                            )}

                            {currentUser.backend === 'express' && (
                              <button
                                type="button"
                                onClick={() =>
                                  setResetTargetId(resetTargetId === stu.id ? null : stu.id)
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-semibold text-[#171C2B] hover:border-[#171C2B] cursor-pointer"
                              >
                                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Reset Password</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {currentUser.backend === 'express' && resetTargetId === stu.id && (
                          <div className="space-y-3 pt-3 border-t border-slate-200">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-md bg-[#F8F9FB] border border-slate-200">
                              <div className="text-xs text-[#475569]">
                                <strong className="text-[#171C2B]">Recommended:</strong> Issue a single-use 30-minute reset code so the student sets their own password.
                              </div>
                              <button
                                type="button"
                                onClick={() => void handleGenerateStudentResetCode(stu.id)}
                                className="px-3.5 py-1.5 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] whitespace-nowrap cursor-pointer"
                              >
                                Generate Reset Code
                              </button>
                            </div>

                            {generatedStudentResetCode?.studentRecordId === stu.id && (
                              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                                <span>
                                  One-time code:{' '}
                                  <strong className="font-mono tracking-wider">
                                    {generatedStudentResetCode.code}
                                  </strong>{' '}
                                  (valid 30 mins)
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    void navigator.clipboard?.writeText(
                                      generatedStudentResetCode.code,
                                    );
                                    setCopiedStudentReset(true);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-emerald-300 font-semibold text-emerald-900 cursor-pointer"
                                >
                                  <Copy className="w-3 h-3" aria-hidden="true" />
                                  <span>{copiedStudentReset ? 'Copied' : 'Copy Code'}</span>
                                </button>
                              </div>
                            )}

                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                              <input
                                type="password"
                                minLength={8}
                                value={resetPasswordValue}
                                onChange={(e) => setResetPasswordValue(e.target.value)}
                                placeholder="Or set a temporary password directly (min 8 chars)"
                                className="flex-1 px-3 py-1.5 rounded-md bg-white border border-slate-300 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  void handleAdminUpdateStudent(stu.id, {
                                    resetPassword: resetPasswordValue,
                                  })
                                }
                                className="px-4 py-1.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold cursor-pointer"
                              >
                                Save New Password
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {adminTab === 'logs' && (
            <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#171C2B]">
                    Student &amp; Admin Authentication Logs
                  </h2>
                  <p className="text-xs text-[#475569]">
                    Auditable record of student and admin sign-ins, failed attempts, account creations, invite codes, and credential resets.
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#F8F9FB] border border-slate-200 rounded-md">
                  {(['all', 'student', 'admin'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setLogRoleFilter(r)}
                      className={`px-3 py-1.5 rounded text-xs font-semibold capitalize cursor-pointer ${
                        logRoleFilter === r
                          ? 'bg-[#171C2B] text-white'
                          : 'text-[#475569] hover:text-[#171C2B]'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[#475569]">
                      <th className="py-2.5 pr-4 font-semibold">Timestamp</th>
                      <th className="py-2.5 pr-4 font-semibold">Role</th>
                      <th className="py-2.5 pr-4 font-semibold">Identifier</th>
                      <th className="py-2.5 pr-4 font-semibold">Name</th>
                      <th className="py-2.5 pr-4 font-semibold">Event</th>
                      <th className="py-2.5 pr-4 font-semibold">Status</th>
                      <th className="py-2.5 font-semibold">Session Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 pr-4 font-mono text-xs tabular-nums text-[#475569] whitespace-nowrap">
                          {formatDateTime(log.timestamp)}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs uppercase text-[#171C2B]">
                          {log.role}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-[#334155]">
                          {log.identifier}
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#171C2B]">{log.displayName}</td>
                        <td className="py-3 pr-4 text-[#334155]">{log.event}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={
                              log.success
                                ? 'text-emerald-700 font-semibold'
                                : 'text-red-700 font-semibold'
                            }
                          >
                            {log.success ? 'Success' : 'Failed'}
                          </span>
                        </td>
                        <td className="py-3 font-mono text-xs text-[#475569]">{log.ipAddress}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {adminTab === 'assessments' && (
            <AdminAssessmentsPanel
              assignments={mergedAssignments}
              assignmentSubmissions={adminAssignmentSubmissions}
              examSubmissions={adminExamSubmissions}
              sessionToken={sessionToken}
              onCreateAssignment={handleAdminCreateAssignment}
              onGradeAssignmentSubmission={handleAdminGradeAssignment}
              onGradeExamSubmission={handleAdminGradeExam}
            />
          )}

          {adminTab === 'admins' && currentUser.backend === 'express' && (
            <div className="space-y-8">
              <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-5 h-5 text-[#171C2B]" aria-hidden="true" />
                    <h2 className="font-display font-bold text-lg text-[#171C2B]">
                      Invite Another Administrator
                    </h2>
                  </div>
                  <p className="text-sm text-[#475569]">
                    Generate a single-use invite code valid for 7 days. Share it securely with a trusted colleague so they can register via the <strong>Admin Sign Up</strong> form.
                  </p>
                </div>

                <form
                  onSubmit={handleGenerateAdminInvite}
                  className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
                >
                  <div className="flex-1">
                    <label
                      htmlFor="invite-label"
                      className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                    >
                      Invite Label (Optional)
                    </label>
                    <input
                      id="invite-label"
                      type="text"
                      maxLength={80}
                      value={inviteLabel}
                      onChange={(e) => setInviteLabel(e.target.value)}
                      placeholder="e.g. Academy Commandant or Registrar"
                      className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={creatingInvite}
                    className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-sm font-bold hover:bg-[#101116] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    {creatingInvite ? 'Generating...' : 'Generate Invite Code'}
                  </button>
                </form>

                {createdInviteCode && (
                  <div className="p-4 rounded-md bg-[#171C2B] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-[#C6A66B]">
                        One-Time Admin Invite Code (Shown Once)
                      </p>
                      <p className="font-mono text-base sm:text-lg font-bold tracking-wider break-all">
                        {createdInviteCode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(createdInviteCode).then(() => {
                          setCopiedInvite(true);
                          window.setTimeout(() => setCopiedInvite(false), 2500);
                        });
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] transition-colors shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{copiedInvite ? 'Copied' : 'Copy Code'}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-6 rounded-lg bg-white border border-slate-200 space-y-4">
                  <h3 className="font-display font-bold text-base text-[#171C2B]">
                    Registered Administrators ({allAdmins.length})
                  </h3>
                  {allAdmins.length === 0 ? (
                    <p className="text-sm text-[#475569]">
                      Signed in using the server passcode. You can invite named administrators above.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-200">
                      {allAdmins.map((adm) => (
                        <li key={adm.id} className="py-3 space-y-0.5">
                          <p className="text-sm font-semibold text-[#171C2B]">{adm.fullName}</p>
                          <p className="text-xs font-mono text-[#475569] break-all">{adm.email}</p>
                          <p className="text-[11px] text-[#64748B]">
                            Last sign-in: {formatDateTime(adm.lastLoginAt)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="p-6 rounded-lg bg-white border border-slate-200 space-y-4">
                  <h3 className="font-display font-bold text-base text-[#171C2B]">
                    Recent Invite Codes ({adminInvites.length})
                  </h3>
                  {adminInvites.length === 0 ? (
                    <p className="text-sm text-[#475569]">
                      No invite codes have been issued yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-200">
                      {adminInvites.map((inv) => (
                        <li key={inv.id} className="py-3 flex items-start justify-between gap-3">
                          <div className="space-y-0.5 min-w-0">
                            <p className="text-sm font-semibold text-[#171C2B]">{inv.label}</p>
                            <p className="text-[11px] text-[#64748B]">
                              Expires: {formatDateTime(inv.expiresAt)}
                              {inv.usedByEmail ? ` · Used by ${inv.usedByEmail}` : ''}
                            </p>
                          </div>
                          <span
                            className={`text-[11px] font-mono font-semibold shrink-0 ${
                              inv.status === 'Active'
                                ? 'text-emerald-700'
                                : inv.status === 'Used'
                                  ? 'text-[#475569]'
                                  : 'text-red-700'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {adminTab === 'enquiries' && currentUser.backend === 'express' && (
            <div className="p-6 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-5">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#171C2B]" aria-hidden="true" />
                <h2 className="font-display font-bold text-lg text-[#171C2B]">
                  Protected Website Submissions (Contact, Assessments, Careers &amp; Store Orders)
                </h2>
              </div>
              {allSubmissions.length === 0 ? (
                <p className="text-sm text-[#475569]">No website enquiries have been submitted yet.</p>
              ) : (
                <div className="space-y-3">
                  {allSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-4 rounded-md bg-[#F8F9FB] border border-slate-200 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                        <span className="font-mono font-bold text-[#9D7D43]">{sub.id}</span>
                        <span className="uppercase font-mono">{sub.type}</span>
                        <span className="font-mono tabular-nums">
                          {formatDateTime(sub.receivedAt)}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#171C2B]">
                        {String(sub.payload.fullName || 'Applicant')} ·{' '}
                        {String(sub.payload.email || '')} · {String(sub.payload.phone || '')}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {sub.type === 'store-order'
                          ? `${String(sub.payload.buyerType || 'Customer')} · ${String(
                              sub.payload.deliveryMethod || 'Pickup',
                            )} · Total ${formatNaira(Number(sub.payload.totalNaira || 0))}`
                          : String(
                              sub.payload.subject ||
                                sub.payload.positionApplied ||
                                sub.payload.location ||
                                '',
                            )}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    );
  }

  // =========================================================================
  // SIGNED-OUT PORTAL LOGIN / REGISTRATION / ADMIN SETUP VIEW
  // =========================================================================
  return (
    <div>
      <section className="bg-[#171C2B] text-white py-14 lg:py-18 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <UmbraAcademyLogo variant="dark" size="lg" showWordmark showSubmark />
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>UMBRA VIP Training Academy · {PORTAL_TRAINING_DURATION}</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white">
              TRAINING ACADEMY
            </h1>
            <p className="text-base sm:text-lg text-[#B8BEC9] leading-relaxed max-w-2xl">
              Sign in or register to access your enrolled course modules, downloadable PDF study manuals, assignments, final examinations, Student ID Card, and admin-approved completion certificates.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[16/10] rounded-lg overflow-hidden border border-white/15 bg-[#101116]">
              <img
                src={HERO_IMAGES.portal}
                alt="UMBRA VIP Training Academy briefing classroom"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F8F9FB] py-14 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Info Column: 4-Week Programme & Login Guidance */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-lg bg-[#171C2B] text-white space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs font-mono uppercase tracking-wider text-[#C6A66B]">
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Academy Access Guide</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-white">
                  <Clock className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
                  <span>Duration: {PORTAL_TRAINING_DURATION}</span>
                </span>
              </div>
              <h2 className="font-display font-bold text-xl text-white">
                Training Academy Courses &amp; Credentials
              </h2>
              <div className="space-y-4 text-sm text-[#B8BEC9]">
                <div className="space-y-1">
                  <p className="font-semibold text-white">Flexible Course Durations &amp; Credentials</p>
                  <p>
                    Each course carries its own training duration—from <strong className="text-white">3 days</strong> (First Aid &amp; Fire Training) and{' '}
                    <strong className="text-white">1 week</strong> (Obstacle Training) to <strong className="text-white">2–6 weeks</strong> for specialist tracks. Every enrolled student receives a digital{' '}
                    <strong className="text-white">Student ID Card</strong> and an Administrator-approved certificate.
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-white">Admin Access &amp; Certificate Approval</p>
                  <p>
                    {statusLoading
                      ? 'Checking administrator configuration...'
                      : portalStatus.envPasscodeActive
                        ? 'Authorized administrators can sign in with their admin credentials or server passcode, or register a new admin via the Admin Sign Up tab.'
                        : portalStatus.adminConfigured
                          ? 'Authorized administrators can sign in with their registered email and password, or invite colleagues via one-time codes on Admin Sign Up.'
                          : 'Complete the primary administrator setup using the Admin Sign Up tab.'}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 space-y-2">
                <p className="text-xs font-mono uppercase tracking-wider text-[#C6A66B]">
                  Course Durations at a Glance
                </p>
                <ul className="space-y-1.5 text-xs text-[#B8BEC9]">
                  {PORTAL_PROGRAMME_TRACKS.map((track) => (
                    <li key={track} className="flex items-start justify-between gap-3">
                      <span>{track}</span>
                      <span className="font-mono text-white shrink-0">
                        {getCourseDurationLabel(track)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="pt-2 text-xs text-[#B8BEC9]">
                  Looking for Karate, Kungfu, Taekwondo, or Combat Jiu-Jitsu? Visit our dedicated{' '}
                  <a
                    href="/martial-arts"
                    className="text-[#C6A66B] font-semibold underline underline-offset-2 hover:text-white"
                  >
                    Martial Arts Programme
                  </a>
                  .
                </p>
              </div>
            </div>

            <div className="p-6 rounded-lg bg-white border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#171C2B]">
                <ShieldCheck className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                <span>Audited Session Security</span>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                All portal sessions are verified on the server before Academy database access, passwords are hashed securely, and every Student and Admin sign-in is logged.
              </p>
              <p className="text-xs font-mono tabular-nums text-[#475569]">
                Enrolled Roster: {portalStatus.studentCount}
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Auth Panels */}
          <div className="lg:col-span-7">
            <div className="p-4 sm:p-8 rounded-lg bg-white border border-slate-200 space-y-6">
              <div className="flex items-center gap-1.5 p-1.5 bg-[#F8F9FB] border border-slate-200 rounded-lg overflow-x-auto sm:flex-wrap">
                {(
                  [
                    {id: 'student-login', label: 'Student Login'},
                    {id: 'student-register', label: 'Register Student'},
                    {id: 'admin-login', label: 'Admin Login'},
                    {id: 'admin-register', label: 'Admin Sign Up'},
                  ] as {id: AuthMode; label: string}[]
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      setAuthMode(mode.id);
                      setAuthError(null);
                      setAuthSuccess(null);
                    }}
                    className={`flex-1 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      authMode === mode.id
                        ? 'bg-[#171C2B] text-white'
                        : 'text-[#475569] hover:text-[#171C2B]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {authError && (
                <div
                  className="p-4 rounded-md bg-red-50 border border-red-200 text-red-900 flex items-start gap-2.5 text-sm"
                  role="alert"
                >
                  <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              {authSuccess && (
                <div
                  className="p-4 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-2.5 text-sm"
                  role="status"
                >
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{authSuccess}</span>
                </div>
              )}

              {/* 1. Student Login */}
              {authMode === 'student-login' && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="font-display font-bold text-xl text-[#171C2B]">
                      Training Academy Student Sign-In
                    </h2>
                    <p className="text-sm text-[#475569]">
                      Sign in with Google or use your assigned Student ID / email and password to access your enrolled course, downloadable PDF study manuals, Student ID Card, and certificates.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleGoogleAuth('student', 'login')}
                    className="w-full px-4 py-2.5 rounded-md bg-white border border-slate-300 text-[#171C2B] text-sm font-semibold hover:bg-[#F8F9FB] hover:border-slate-400 disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <GoogleBadgeIcon />
                    <span>{googleBusy ? 'Connecting to Google...' : 'Continue with Google'}</span>
                  </button>

                  <div className="relative flex items-center" aria-hidden="true">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="px-3 text-[11px] font-mono uppercase tracking-wider text-[#64748B]">
                      Or email &amp; password
                    </span>
                    <div className="flex-grow border-t border-slate-200" />
                  </div>

                  <form onSubmit={handleStudentLogin} className="space-y-4">
                    <div>
                      <label
                        htmlFor="stu-login-id"
                        className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                      >
                        Student ID or Email *
                      </label>
                      <input
                        id="stu-login-id"
                        type="text"
                        required
                        value={studentIdentifier}
                        onChange={(e) => setStudentIdentifier(e.target.value)}
                        placeholder="UMB-STU-2026-001 or student@email.com"
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <label
                          htmlFor="stu-login-pw"
                          className="block text-sm font-semibold text-[#171C2B]"
                        >
                          Password *
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setForgotIdentifier(studentIdentifier.trim());
                            setForgotStep('request');
                            setAuthError(null);
                            setAuthSuccess(null);
                            setAuthMode('student-forgot');
                          }}
                          className="text-xs font-semibold text-[#9D7D43] underline underline-offset-4 hover:text-[#171C2B] cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <input
                        id="stu-login-pw"
                        type="password"
                        required
                        value={studentPassword}
                        onChange={(e) => setStudentPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={authBusy}
                        className="px-6 py-3 rounded-md bg-[#171C2B] text-white text-sm font-bold hover:bg-[#101116] disabled:opacity-60 cursor-pointer"
                      >
                        {authBusy ? 'SIGNING IN...' : 'SIGN IN AS STUDENT'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthMode('student-register')}
                        className="text-xs font-semibold text-[#171C2B] underline underline-offset-4 hover:text-[#9D7D43] cursor-pointer"
                      >
                        New student? Sign up here
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* 1b. Student Forgot / Reset Password */}
              {authMode === 'student-forgot' && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="font-display font-bold text-xl text-[#171C2B]">
                      Reset Student Password
                    </h2>
                    <p className="text-sm text-[#475569]">
                      Request a one-time reset code from the Academy Administrator, or enter a code you already received to set a new password. Students registered with Google can sign in directly with Google anytime.
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 p-1 bg-[#F8F9FB] border border-slate-200 rounded-md">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotStep('request');
                        setAuthError(null);
                      }}
                      className={`flex-1 px-3 py-2 rounded text-xs font-semibold cursor-pointer ${
                        forgotStep === 'request'
                          ? 'bg-[#171C2B] text-white'
                          : 'text-[#475569] hover:text-[#171C2B]'
                      }`}
                    >
                      1. Request Reset Code
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotStep('reset');
                        setAuthError(null);
                      }}
                      className={`flex-1 px-3 py-2 rounded text-xs font-semibold cursor-pointer ${
                        forgotStep === 'reset'
                          ? 'bg-[#171C2B] text-white'
                          : 'text-[#475569] hover:text-[#171C2B]'
                      }`}
                    >
                      2. I Have a Reset Code
                    </button>
                  </div>

                  {forgotStep === 'request' ? (
                    <form onSubmit={handleStudentForgotPassword} className="space-y-4">
                      <div>
                        <label
                          htmlFor="stu-forgot-id"
                          className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                        >
                          Student ID or Registered Email *
                        </label>
                        <input
                          id="stu-forgot-id"
                          type="text"
                          required
                          value={forgotIdentifier}
                          onChange={(e) => setForgotIdentifier(e.target.value)}
                          placeholder="UMB-STU-2026-001 or student@email.com"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <button
                          type="submit"
                          disabled={authBusy}
                          className="px-6 py-3 rounded-md bg-[#171C2B] text-white text-sm font-bold hover:bg-[#101116] disabled:opacity-60 cursor-pointer"
                        >
                          {authBusy ? 'SENDING REQUEST...' : 'REQUEST RESET CODE'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('student-login');
                            setAuthError(null);
                            setAuthSuccess(null);
                          }}
                          className="text-xs font-semibold text-[#171C2B] underline underline-offset-4 hover:text-[#9D7D43] cursor-pointer"
                        >
                          Back to Student Login
                        </button>
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={handleStudentResetWithCode} className="space-y-4">
                      <div>
                        <label
                          htmlFor="stu-reset-id"
                          className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                        >
                          Student ID or Registered Email *
                        </label>
                        <input
                          id="stu-reset-id"
                          type="text"
                          required
                          value={forgotIdentifier}
                          onChange={(e) => setForgotIdentifier(e.target.value)}
                          placeholder="UMB-STU-2026-001 or student@email.com"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="stu-reset-code"
                          className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                        >
                          One-Time Reset Code *
                        </label>
                        <input
                          id="stu-reset-code"
                          type="text"
                          required
                          value={resetCodeInput}
                          onChange={(e) => setResetCodeInput(e.target.value.toUpperCase())}
                          placeholder="UMB-RST-XXXX-XXXX"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm font-mono text-[#101116]"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="stu-reset-pw"
                            className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                          >
                            New Password (min 8 chars) *
                          </label>
                          <input
                            id="stu-reset-pw"
                            type="password"
                            required
                            minLength={8}
                            value={resetNewPassword}
                            onChange={(e) => setResetNewPassword(e.target.value)}
                            placeholder="Enter new password"
                            className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="stu-reset-pw2"
                            className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                          >
                            Confirm Password *
                          </label>
                          <input
                            id="stu-reset-pw2"
                            type="password"
                            required
                            minLength={8}
                            value={resetConfirmPassword}
                            onChange={(e) => setResetConfirmPassword(e.target.value)}
                            placeholder="Re-enter new password"
                            className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <button
                          type="submit"
                          disabled={authBusy}
                          className="px-6 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] disabled:opacity-60 cursor-pointer"
                        >
                          {authBusy ? 'UPDATING PASSWORD...' : 'SET NEW PASSWORD'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('student-login');
                            setAuthError(null);
                            setAuthSuccess(null);
                          }}
                          className="text-xs font-semibold text-[#171C2B] underline underline-offset-4 hover:text-[#9D7D43] cursor-pointer"
                        >
                          Back to Student Login
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* 2. Student Registration */}
              {authMode === 'student-register' && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="font-display font-bold text-xl text-[#171C2B]">
                      Sign Up for Training Academy
                    </h2>
                    <p className="text-sm text-[#475569]">
                      Select your course (durations range from 3 days to 6 weeks), upload your passport photograph, and register to receive your Student ID Card.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-track"
                      className="block text-sm font-semibold text-[#171C2B] mb-1"
                    >
                      Course Track (Duration: {getCourseDurationLabel(regTrack)}) *
                    </label>
                    <select
                      id="reg-track"
                      value={regTrack}
                      onChange={(e) => setRegTrack(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                    >
                      {PORTAL_PROGRAMME_TRACKS.map((track) => (
                        <option key={track} value={track}>
                          {track} — {formatNaira(getCourseFeeNaira(track))} ({getCourseDurationLabel(track)})
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-[#475569] mt-1.5">
                      Tuition fee: <strong className="text-[#171C2B] font-mono">{formatNaira(getCourseFeeNaira(regTrack))}</strong> · Duration: <strong className="text-[#171C2B]">{getCourseDurationLabel(regTrack)}</strong> · Access unlocks after passport upload and payment verification.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleGoogleAuth('student', 'signup')}
                    className="w-full px-4 py-2.5 rounded-md bg-white border border-slate-300 text-[#171C2B] text-sm font-semibold hover:bg-[#F8F9FB] hover:border-slate-400 disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <GoogleBadgeIcon />
                    <span>
                      {googleBusy ? 'Connecting to Google...' : 'Sign up with Google'}
                    </span>
                  </button>

                  <div className="relative flex items-center" aria-hidden="true">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="px-3 text-[11px] font-mono uppercase tracking-wider text-[#64748B]">
                      Or register with email
                    </span>
                    <div className="flex-grow border-t border-slate-200" />
                  </div>

                  <form onSubmit={handleStudentRegister} className="space-y-4">
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="stu-reg-hp">Leave blank</label>
                      <input
                        id="stu-reg-hp"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={regHoneypot}
                        onChange={(e) => setRegHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="reg-name"
                          className="block text-sm font-semibold text-[#171C2B] mb-1"
                        >
                          Full Name *
                        </label>
                        <input
                          id="reg-name"
                          type="text"
                          required
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Enter full name"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="reg-email"
                          className="block text-sm font-semibold text-[#171C2B] mb-1"
                        >
                          Email Address *
                        </label>
                        <input
                          id="reg-email"
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="student@email.com"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="reg-phone"
                          className="block text-sm font-semibold text-[#171C2B] mb-1"
                        >
                          Phone Number *
                        </label>
                        <input
                          id="reg-phone"
                          type="tel"
                          required
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          placeholder="080..."
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="reg-pw"
                          className="block text-sm font-semibold text-[#171C2B] mb-1"
                        >
                          Create Password (min 8 chars) *
                        </label>
                        <input
                          id="reg-pw"
                          type="password"
                          required
                          minLength={8}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Create a secure password"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-lg bg-[#F8F9FB] border border-dashed border-slate-300 flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="w-20 h-24 rounded-md bg-[#171C2B] border border-[#C6A66B] overflow-hidden flex items-center justify-center shrink-0">
                        {regPassportPreview ? (
                          <img
                            src={regPassportPreview}
                            alt="Selected passport preview"
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <Camera className="w-6 h-6 text-[#C6A66B]" aria-hidden="true" />
                        )}
                      </div>
                      <div className="space-y-1.5 flex-1">
                        <label
                          htmlFor="reg-passport"
                          className="block text-sm font-semibold text-[#171C2B]"
                        >
                          Upload Passport Photograph (JPEG, PNG, or WEBP · Max 2 MB) *
                        </label>
                        <input
                          id="reg-passport"
                          type="file"
                          required
                          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                          onChange={(e) => {
                            const file = e.target.files?.[0] ?? null;
                            if (!file) {
                              setRegPassportFile(null);
                              return;
                            }
                            if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                              setAuthError('Passport must be a JPEG, PNG, or WEBP image.');
                              setRegPassportFile(null);
                              return;
                            }
                            if (file.size > 2 * 1024 * 1024) {
                              setAuthError('Passport photograph must be 2 MB or smaller.');
                              setRegPassportFile(null);
                              return;
                            }
                            setAuthError(null);
                            setRegPassportFile(file);
                          }}
                          className="w-full text-xs text-[#334155] file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#171C2B] file:text-white hover:file:bg-[#101116] cursor-pointer"
                        />
                        <p className="text-[11px] text-[#475569]">
                          Displayed on your official Academy Student Identification Card.
                        </p>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={authBusy}
                      className="px-6 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] disabled:opacity-60 cursor-pointer"
                    >
                      {authBusy ? 'CREATING STUDENT ACCOUNT...' : 'REGISTER & CONTINUE TO PAYMENT'}
                    </button>
                  </form>
                </div>
              )}

              {/* 3. Admin Login OR First-Run Admin Setup */}
              {authMode === 'admin-login' && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="font-display font-bold text-xl text-[#171C2B]">
                      Administrator Sign-In
                    </h2>
                    <p className="text-sm text-[#475569]">
                      Sign in with your administrator email and password (or server passcode) to manage students, verify payments, grade exams, and issue certificates.
                    </p>
                  </div>

                  {!portalStatus.adminConfigured && !portalStatus.envPasscodeActive ? (
                    <form onSubmit={handleAdminBootstrap} className="space-y-4">
                      <p className="text-xs font-mono uppercase tracking-wider text-[#9D7D43]">
                        First-Run Administrator Setup
                      </p>
                      <div>
                        <label
                          htmlFor="boot-name"
                          className="block text-sm font-semibold text-[#171C2B] mb-1"
                        >
                          Administrator Full Name *
                        </label>
                        <input
                          id="boot-name"
                          type="text"
                          required
                          value={adminName}
                          onChange={(e) => setAdminName(e.target.value)}
                          placeholder="Enter administrator full name"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="boot-email"
                          className="block text-sm font-semibold text-[#171C2B] mb-1"
                        >
                          Administrator Email *
                        </label>
                        <input
                          id="boot-email"
                          type="email"
                          required
                          value={adminEmail}
                          onChange={(e) => setAdminEmail(e.target.value)}
                          placeholder="admin@organisation.com"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="boot-pw"
                          className="block text-sm font-semibold text-[#171C2B] mb-1"
                        >
                          Administrator Password (minimum 8 characters) *
                        </label>
                        <input
                          id="boot-pw"
                          type="password"
                          required
                          minLength={8}
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          placeholder="Create a strong administrator password"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={authBusy}
                        className="px-6 py-3 rounded-md bg-[#171C2B] text-white text-sm font-bold hover:bg-[#101116] disabled:opacity-60 cursor-pointer"
                      >
                        {authBusy ? 'CLAIMING ADMIN ACCOUNT...' : 'CLAIM ADMIN ACCESS & SIGN IN'}
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-5">
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => void handleGoogleAuth('admin', 'login')}
                        className="w-full px-4 py-2.5 rounded-md bg-white border border-slate-300 text-[#171C2B] text-sm font-semibold hover:bg-[#F8F9FB] hover:border-slate-400 disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
                      >
                        <GoogleBadgeIcon />
                        <span>
                          {googleBusy ? 'Verifying with Google...' : 'Sign in with Google'}
                        </span>
                      </button>

                      <div className="relative flex items-center" aria-hidden="true">
                        <div className="flex-grow border-t border-slate-200" />
                        <span className="px-3 text-[11px] font-mono uppercase tracking-wider text-[#64748B]">
                          Or email &amp; passcode
                        </span>
                        <div className="flex-grow border-t border-slate-200" />
                      </div>

                      <form onSubmit={handleAdminLogin} className="space-y-4">
                      <div>
                        <label
                          htmlFor="adm-login-email"
                          className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                        >
                          Administrator Email *
                        </label>
                        <input
                          id="adm-login-email"
                          type="email"
                          required
                          value={adminEmail}
                          onChange={(e) => setAdminEmail(e.target.value)}
                          placeholder="umbravipsecurity@gmail.com"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adm-login-pw"
                          className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                        >
                          {portalStatus.envPasscodeActive ? 'Administrator Passcode *' : 'Password *'}
                        </label>
                        <input
                          id="adm-login-pw"
                          type="password"
                          required
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          placeholder="Enter administrator password"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <button
                          type="submit"
                          disabled={authBusy}
                          className="px-6 py-3 rounded-md bg-[#171C2B] text-white text-sm font-bold hover:bg-[#101116] disabled:opacity-60 cursor-pointer"
                        >
                          {authBusy ? 'VERIFYING...' : 'SIGN IN AS ADMIN'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('admin-register');
                            setAuthError(null);
                            setAuthSuccess(null);
                          }}
                          className="text-xs font-semibold text-[#171C2B] underline underline-offset-4 hover:text-[#9D7D43] cursor-pointer"
                        >
                          Need an admin account? Sign up
                        </button>
                      </div>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* 4. Administrator Sign-Up */}
              {authMode === 'admin-register' && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="font-display font-bold text-xl text-[#171C2B]">
                      Administrator Sign Up
                    </h2>
                    <p className="text-sm text-[#475569]">
                      {portalStatus.adminConfigured || portalStatus.envPasscodeActive
                        ? 'Register a new administrator account using your server passcode or a one-time invite code issued by an existing admin.'
                        : 'Create the primary administrator account for the UMBRA Training Academy portal.'}
                    </p>
                  </div>

                  <form onSubmit={handleAdminRegister} className="space-y-4">
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="adm-reg-hp">Leave blank</label>
                      <input
                        id="adm-reg-hp"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={adminHoneypot}
                        onChange={(e) => setAdminHoneypot(e.target.value)}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="adm-reg-name"
                        className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                      >
                        Administrator Full Name *
                      </label>
                      <input
                        id="adm-reg-name"
                        type="text"
                        required
                        minLength={2}
                        value={adminName}
                        onChange={(e) => setAdminName(e.target.value)}
                        placeholder="Enter full name"
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="adm-reg-email"
                        className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                      >
                        Administrator Email *
                      </label>
                      <input
                        id="adm-reg-email"
                        type="email"
                        required
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="admin@organisation.com"
                        className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="adm-reg-pw"
                          className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                        >
                          Password (min 8 chars) *
                        </label>
                        <input
                          id="adm-reg-pw"
                          type="password"
                          required
                          minLength={8}
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          placeholder="Create a strong password"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adm-reg-pw2"
                          className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                        >
                          Confirm Password *
                        </label>
                        <input
                          id="adm-reg-pw2"
                          type="password"
                          required
                          minLength={8}
                          value={adminConfirmPassword}
                          onChange={(e) => setAdminConfirmPassword(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm text-[#101116]"
                        />
                      </div>
                    </div>

                    {(portalStatus.adminConfigured || portalStatus.envPasscodeActive) && (
                      <div>
                        <label
                          htmlFor="adm-reg-code"
                          className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                        >
                          Authorization / One-Time Invite Code *
                        </label>
                        <input
                          id="adm-reg-code"
                          type="text"
                          required
                          value={adminAuthCode}
                          onChange={(e) => setAdminAuthCode(e.target.value)}
                          placeholder="UMB-ADM-XXXX-XXXX-XXXX"
                          className="w-full px-3.5 py-2.5 rounded-md bg-[#F8F9FB] border border-slate-300 text-sm font-mono text-[#101116]"
                        />
                        <p className="text-xs text-[#64748B] mt-1.5">
                          To protect student records and payment verification, additional admin accounts require an invite code generated from inside the Admin Dashboard or your server&apos;s <span className="font-mono">PORTAL_ADMIN_PASSCODE</span>.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={authBusy}
                        className="px-6 py-3 rounded-md bg-[#171C2B] text-white text-sm font-bold hover:bg-[#101116] disabled:opacity-60 cursor-pointer"
                      >
                        {authBusy ? 'CREATING ADMIN ACCOUNT...' : 'CREATE ADMIN ACCOUNT'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('admin-login');
                          setAuthError(null);
                          setAuthSuccess(null);
                        }}
                        className="text-xs font-semibold text-[#171C2B] underline underline-offset-4 hover:text-[#9D7D43] cursor-pointer"
                      >
                        Already have an admin account? Sign in
                      </button>
                    </div>
                  </form>

                  <div className="relative flex items-center" aria-hidden="true">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="px-3 text-[11px] font-mono uppercase tracking-wider text-[#64748B]">
                      Or register via Google
                    </span>
                    <div className="flex-grow border-t border-slate-200" />
                  </div>

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleGoogleAuth('admin', 'signup')}
                    className="w-full px-4 py-2.5 rounded-md bg-white border border-slate-300 text-[#171C2B] text-sm font-semibold hover:bg-[#F8F9FB] hover:border-slate-400 disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <GoogleBadgeIcon />
                    <span>
                      {googleBusy ? 'Connecting to Google...' : 'Sign up with Google'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
