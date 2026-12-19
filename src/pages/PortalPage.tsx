import React, {useCallback, useEffect, useState} from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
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
import {WordPressExportPanel} from '../components/WordPressExportPanel';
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
  PORTAL_FOUR_WEEK_CURRICULUM,
  PORTAL_PROGRAMME_TRACKS,
  PORTAL_TRAINING_DURATION,
  formatCourseDuration,
  formatNaira,
  getCourseDurationLabel,
  getCourseDurationWeeks,
  getCourseFeeNaira,
} from '../data/siteData';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';

type AuthMode = 'student-login' | 'student-register' | 'admin-login';
type StudentTab =
  | 'modules'
  | 'study-materials'
  | 'assignments'
  | 'exams'
  | 'schedule'
  | 'id-card'
  | 'certificate'
  | 'login-history';
type AdminTab = 'students' | 'assessments' | 'logs' | 'enquiries' | 'wordpress';
type AuthBackend = 'express' | 'firebase';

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

interface PortalStatus {
  adminConfigured: boolean;
  envPasscodeActive: boolean;
  studentCount: number;
}

function buildFourWeekSchedule(track: string): StudentScheduleItem[] {
  return PORTAL_FOUR_WEEK_CURRICULUM.map((week) => ({
    id: `week-${week.weekNumber}`,
    dateLabel: week.dateLabel,
    title: week.weekNumber === 2 ? `${track} — ${week.titleSuffix}` : week.titleSuffix,
    venue: week.venue,
    instructor: week.instructor,
  }));
}

function buildSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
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

function buildLegacyStudentBackfill(
  raw: Record<string, unknown>,
  track: string,
): Record<string, unknown> {
  const backfill: Record<string, unknown> = {};
  if (!('certificateApproved' in raw)) backfill.certificateApproved = false;
  if (!('certificateNumber' in raw)) backfill.certificateNumber = null;
  if (!('certificateApprovedAt' in raw)) backfill.certificateApprovedAt = null;
  if (!('certificateApprovedBy' in raw)) backfill.certificateApprovedBy = null;
  if (!('passportUrl' in raw)) backfill.passportUrl = null;
  if (!('passportFilename' in raw)) backfill.passportFilename = null;
  if (!('passportUploadedAt' in raw)) backfill.passportUploadedAt = null;
  if (!('courseFeeNaira' in raw)) backfill.courseFeeNaira = getCourseFeeNaira(track);
  if (!('paymentStatus' in raw)) backfill.paymentStatus = 'Pending Payment';
  if (!('paymentMethod' in raw)) backfill.paymentMethod = null;
  if (!('paymentReference' in raw)) backfill.paymentReference = null;
  if (!('paymentReceiptUrl' in raw)) backfill.paymentReceiptUrl = null;
  if (!('paymentReceiptName' in raw)) backfill.paymentReceiptName = null;
  if (!('paymentSubmittedAt' in raw)) backfill.paymentSubmittedAt = null;
  if (!('paymentVerifiedAt' in raw)) backfill.paymentVerifiedAt = null;
  if (!('paymentVerifiedBy' in raw)) backfill.paymentVerifiedBy = null;
  return backfill;
}

const GoogleBadgeIcon: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const PortalPage: React.FC = () => {
  const [portalStatus, setPortalStatus] = useState<PortalStatus>({
    adminConfigured: true,
    envPasscodeActive: false,
    studentCount: 0,
  });
  const [statusLoading, setStatusLoading] = useState(true);

  const [authMode, setAuthMode] = useState<AuthMode>('student-login');
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<PortalUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Student login state
  const [studentIdentifier, setStudentIdentifier] = useState('');
  const [studentPassword, setStudentPassword] = useState('');

  // Student registration state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regTrack, setRegTrack] = useState<string>(PORTAL_PROGRAMME_TRACKS[0]);
  const [regPassword, setRegPassword] = useState('');
  const [regPassportFile, setRegPassportFile] = useState<File | null>(null);
  const [regPassportPreview, setRegPassportPreview] = useState<string | null>(null);
  const [regHoneypot, setRegHoneypot] = useState('');

  // Admin login / bootstrap state
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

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

  const loadPortalStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/portal/status');
      if (res.ok) {
        const data = (await res.json()) as PortalStatus;
        setPortalStatus(data);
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
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // =========================================================================
  // FIRESTORE LOADERS (GOOGLE SIGN-IN / SIGN-UP)
  // =========================================================================

  const writeFirestoreLoginLog = useCallback(
    async (params: {
      uid: string;
      role: 'student' | 'admin';
      identifier: string;
      displayName: string;
      event: string;
      provider: 'google' | 'password';
      success: boolean;
    }) => {
      const logId = buildSafeId('log');
      const path = `loginLogs/${logId}`;
      try {
        await setDoc(doc(db, 'loginLogs', logId), {
          uid: params.uid,
          role: params.role,
          identifier: params.identifier.slice(0, 200),
          displayName: params.displayName.slice(0, 120) || 'UMBRA Portal User',
          event: params.event.slice(0, 160),
          provider: params.provider,
          success: params.success,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [],
  );

  const loadFirestoreStudentDashboard = useCallback(async (uid: string) => {
    const stuPath = `students/${uid}`;
    let stuSnap;
    try {
      stuSnap = await getDoc(doc(db, 'students', uid));
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, stuPath);
    }
    if (!stuSnap?.exists()) return null;

    const raw = stuSnap.data();
    const track = String(raw.programmeTrack || PORTAL_PROGRAMME_TRACKS[0]);
    const legacyBackfill = buildLegacyStudentBackfill(raw, track);
    if (Object.keys(legacyBackfill).length > 0 && raw.status !== 'Completed') {
      try {
        await updateDoc(doc(db, 'students', uid), {
          ...legacyBackfill,
          lastLoginAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking legacy schema migration; sign-in handler surfaces explicit errors if needed
      }
    }
    const paymentStatus: PaymentStatus =
      (raw.paymentStatus as PaymentStatus) || 'Pending Payment';

    let modules: StudentModule[] = [];
    if (paymentStatus === 'Paid') {
      const modulesPath = `students/${uid}/modules`;
      let modSnap;
      try {
        modSnap = await getDocs(
          query(collection(db, 'students', uid, 'modules'), where('uid', '==', uid), limit(12)),
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, modulesPath);
      }

      modules = (modSnap?.docs || [])
        .map((d) => {
          const md = d.data();
          return {
            id: d.id,
            weekNumber: typeof md.weekNumber === 'number' ? md.weekNumber : 1,
            code: String(md.code || 'UMB-W1'),
            title: String(md.title || ''),
            status: (md.status as StudentModule['status']) || 'Not Started',
            score: typeof md.score === 'number' ? md.score : null,
            studentNote: typeof md.studentNote === 'string' ? md.studentNote : '',
          };
        })
        .sort((a, b) => (a.weekNumber || 1) - (b.weekNumber || 1));

      if (modules.length === 0) {
        for (const week of PORTAL_FOUR_WEEK_CURRICULUM) {
          const modId = `week-${week.weekNumber}`;
          const title =
            week.weekNumber === 2
              ? `Week 2: ${track} — ${week.titleSuffix}`
              : `Week ${week.weekNumber}: ${week.titleSuffix}`;
          try {
            await setDoc(doc(db, 'students', uid, 'modules', modId), {
              studentDocId: uid,
              uid,
              weekNumber: week.weekNumber,
              code: week.code,
              title: title.slice(0, 160),
              status: week.weekNumber === 1 ? 'In Progress' : 'Not Started',
              score: null,
              studentNote: '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            modules.push({
              id: modId,
              weekNumber: week.weekNumber,
              code: week.code,
              title: title.slice(0, 160),
              status: week.weekNumber === 1 ? 'In Progress' : 'Not Started',
              score: null,
              studentNote: '',
            });
          } catch {
            // Non-blocking module seed
          }
        }
      }
    }

    const logsPath = 'loginLogs';
    let logsSnap;
    try {
      logsSnap = await getDocs(
        query(collection(db, 'loginLogs'), where('uid', '==', uid), limit(30)),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, logsPath);
    }

    const logs: LoginLogEntry[] = (logsSnap?.docs || [])
      .map((d) => {
        const ld = d.data();
        return {
          id: d.id,
          timestamp: timestampToIso(ld.createdAt),
          role: (ld.role as 'student' | 'admin') || 'student',
          userId: String(ld.uid || uid),
          identifier: String(ld.identifier || ''),
          displayName: String(ld.displayName || ''),
          event: String(ld.event || ''),
          provider: String(ld.provider || 'google'),
          success: Boolean(ld.success),
          ipAddress: 'Google OAuth Session',
        };
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const profile: StudentProfile = {
      id: stuSnap.id,
      uid: String(raw.uid || uid),
      studentId: String(raw.studentId || ''),
      fullName: String(raw.fullName || ''),
      email: String(raw.email || ''),
      phone: String(raw.phone || ''),
      programmeTrack: track,
      cohort: String(raw.cohort || '2026 Cohort A'),
      durationWeeks:
        typeof raw.durationWeeks === 'number'
          ? raw.durationWeeks
          : getCourseDurationWeeks(track),
      status: (raw.status as StudentProfile['status']) || 'Active',
      clearanceStatus: (raw.clearanceStatus as StudentProfile['clearanceStatus']) || 'Pending Review',
      attendancePercent: typeof raw.attendancePercent === 'number' ? raw.attendancePercent : 100,
      authProvider: (raw.authProvider as 'google' | 'portal') || 'google',
      certificateApproved: Boolean(raw.certificateApproved),
      certificateNumber: typeof raw.certificateNumber === 'string' ? raw.certificateNumber : null,
      certificateApprovedAt: raw.certificateApprovedAt ? timestampToIso(raw.certificateApprovedAt) : null,
      certificateApprovedBy:
        typeof raw.certificateApprovedBy === 'string' ? raw.certificateApprovedBy : null,
      passportUrl: typeof raw.passportUrl === 'string' ? raw.passportUrl : null,
      passportFilename: typeof raw.passportFilename === 'string' ? raw.passportFilename : null,
      passportUploadedAt: raw.passportUploadedAt ? timestampToIso(raw.passportUploadedAt) : null,
      courseFeeNaira:
        typeof raw.courseFeeNaira === 'number' && raw.courseFeeNaira > 0
          ? raw.courseFeeNaira
          : getCourseFeeNaira(track),
      paymentStatus,
      paymentMethod: (raw.paymentMethod as PaymentMethod | null) ?? null,
      paymentReference: typeof raw.paymentReference === 'string' ? raw.paymentReference : null,
      paymentReceiptUrl: typeof raw.paymentReceiptUrl === 'string' ? raw.paymentReceiptUrl : null,
      paymentReceiptName: typeof raw.paymentReceiptName === 'string' ? raw.paymentReceiptName : null,
      paymentSubmittedAt: raw.paymentSubmittedAt ? timestampToIso(raw.paymentSubmittedAt) : null,
      paymentVerifiedAt: raw.paymentVerifiedAt ? timestampToIso(raw.paymentVerifiedAt) : null,
      paymentVerifiedBy: typeof raw.paymentVerifiedBy === 'string' ? raw.paymentVerifiedBy : null,
      createdAt: timestampToIso(raw.createdAt),
      lastLoginAt: timestampToIso(raw.lastLoginAt),
      modules,
      schedule: buildFourWeekSchedule(track),
    };

    const combinedAssignments: AcademyAssignmentItem[] = [];
    try {
      const asgSnap = await getDocs(
        query(collection(db, 'academyAssignments'), where('published', '==', true), limit(50)),
      );
      for (const d of asgSnap.docs) {
        const ad = d.data();
        combinedAssignments.push({
          id: d.id,
          code: String(ad.code || ''),
          weekNumber: typeof ad.weekNumber === 'number' ? ad.weekNumber : 1,
          title: String(ad.title || ''),
          description: String(ad.description || ''),
          deliverables: String(ad.deliverables || ''),
          dueLabel: String(ad.dueLabel || ''),
          maxScore: typeof ad.maxScore === 'number' ? ad.maxScore : 100,
          isCustom: true,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'academyAssignments');
    }

    let asgSubs: AssignmentSubmissionItem[] = [];
    try {
      const asgSubSnap = await getDocs(
        query(collection(db, 'assignmentSubmissions'), where('uid', '==', uid), limit(50)),
      );
      asgSubs = asgSubSnap.docs.map((d) => {
        const sd = d.data();
        return {
          id: d.id,
          studentDocId: String(sd.studentDocId || uid),
          uid: String(sd.uid || uid),
          studentIdCode: String(sd.studentIdCode || ''),
          studentName: String(sd.studentName || ''),
          assignmentCode: String(sd.assignmentCode || ''),
          assignmentTitle: String(sd.assignmentTitle || ''),
          weekNumber: typeof sd.weekNumber === 'number' ? sd.weekNumber : 1,
          responseText: String(sd.responseText || ''),
          attachmentName: typeof sd.attachmentName === 'string' ? sd.attachmentName : null,
          attachmentUrl: typeof sd.attachmentUrl === 'string' ? sd.attachmentUrl : null,
          status: (sd.status as 'Submitted' | 'Graded') || 'Submitted',
          score: typeof sd.score === 'number' ? sd.score : null,
          instructorFeedback: String(sd.instructorFeedback || ''),
          submittedAt: timestampToIso(sd.submittedAt),
          gradedAt: sd.gradedAt ? timestampToIso(sd.gradedAt) : null,
          gradedBy: typeof sd.gradedBy === 'string' ? sd.gradedBy : null,
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'assignmentSubmissions');
    }

    let examSub: ExamSubmissionItem | null = null;
    try {
      const examSnap = await getDocs(
        query(collection(db, 'examSubmissions'), where('uid', '==', uid), limit(5)),
      );
      const firstExam = examSnap.docs[0];
      if (firstExam) {
        const ed = firstExam.data();
        examSub = {
          id: firstExam.id,
          studentDocId: String(ed.studentDocId || uid),
          uid: String(ed.uid || uid),
          studentIdCode: String(ed.studentIdCode || ''),
          studentName: String(ed.studentName || ''),
          examCode: String(ed.examCode || FINAL_EXAM_DETAILS.code),
          examTitle: String(ed.examTitle || FINAL_EXAM_DETAILS.title),
          answers: Array.isArray(ed.answers) ? ed.answers.map(String) : [],
          writtenResponse: String(ed.writtenResponse || ''),
          status: (ed.status as 'Submitted' | 'Graded') || 'Submitted',
          objectiveScore: typeof ed.objectiveScore === 'number' ? ed.objectiveScore : null,
          writtenScore: typeof ed.writtenScore === 'number' ? ed.writtenScore : null,
          finalScore: typeof ed.finalScore === 'number' ? ed.finalScore : null,
          passed: Boolean(ed.passed),
          instructorFeedback: String(ed.instructorFeedback || ''),
          submittedAt: timestampToIso(ed.submittedAt),
          gradedAt: ed.gradedAt ? timestampToIso(ed.gradedAt) : null,
          gradedBy: typeof ed.gradedBy === 'string' ? ed.gradedBy : null,
        };
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'examSubmissions');
    }

    setStudentData(profile);
    setStudentLogs(logs);
    setCustomAssignments(combinedAssignments);
    setStudentAssignmentSubmissions(asgSubs);
    setStudentExamSubmission(examSub);
    const drafts: Record<string, string> = {};
    for (const m of profile.modules) {
      drafts[m.id] = m.studentNote || '';
    }
    setNoteDrafts(drafts);
    return profile;
  }, []);

  const loadFirestoreAdminOverview = useCallback(async () => {
    let stuSnap;
    try {
      stuSnap = await getDocs(query(collection(db, 'students'), limit(100)));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'students');
    }

    const students: StudentProfile[] = (stuSnap?.docs || []).map((d) => {
      const raw = d.data();
      const track = String(raw.programmeTrack || PORTAL_PROGRAMME_TRACKS[0]);
      return {
        id: d.id,
        uid: String(raw.uid || d.id),
        studentId: String(raw.studentId || ''),
        fullName: String(raw.fullName || ''),
        email: String(raw.email || ''),
        phone: String(raw.phone || ''),
        programmeTrack: track,
        cohort: String(raw.cohort || '2026 Cohort A'),
        durationWeeks:
          typeof raw.durationWeeks === 'number'
            ? raw.durationWeeks
            : getCourseDurationWeeks(track),
        status: (raw.status as StudentProfile['status']) || 'Active',
        clearanceStatus: (raw.clearanceStatus as StudentProfile['clearanceStatus']) || 'Verified',
        attendancePercent: typeof raw.attendancePercent === 'number' ? raw.attendancePercent : 100,
        authProvider: (raw.authProvider as 'google' | 'portal') || 'google',
        certificateApproved: Boolean(raw.certificateApproved),
        certificateNumber: typeof raw.certificateNumber === 'string' ? raw.certificateNumber : null,
        certificateApprovedAt: raw.certificateApprovedAt ? timestampToIso(raw.certificateApprovedAt) : null,
        certificateApprovedBy:
          typeof raw.certificateApprovedBy === 'string' ? raw.certificateApprovedBy : null,
        passportUrl: typeof raw.passportUrl === 'string' ? raw.passportUrl : null,
        passportFilename: typeof raw.passportFilename === 'string' ? raw.passportFilename : null,
        passportUploadedAt: raw.passportUploadedAt ? timestampToIso(raw.passportUploadedAt) : null,
        courseFeeNaira:
          typeof raw.courseFeeNaira === 'number' && raw.courseFeeNaira > 0
            ? raw.courseFeeNaira
            : getCourseFeeNaira(track),
        paymentStatus: (raw.paymentStatus as PaymentStatus) || 'Pending Payment',
        paymentMethod: (raw.paymentMethod as PaymentMethod | null) ?? null,
        paymentReference: typeof raw.paymentReference === 'string' ? raw.paymentReference : null,
        paymentReceiptUrl: typeof raw.paymentReceiptUrl === 'string' ? raw.paymentReceiptUrl : null,
        paymentReceiptName:
          typeof raw.paymentReceiptName === 'string' ? raw.paymentReceiptName : null,
        paymentSubmittedAt: raw.paymentSubmittedAt ? timestampToIso(raw.paymentSubmittedAt) : null,
        paymentVerifiedAt: raw.paymentVerifiedAt ? timestampToIso(raw.paymentVerifiedAt) : null,
        paymentVerifiedBy: typeof raw.paymentVerifiedBy === 'string' ? raw.paymentVerifiedBy : null,
        createdAt: timestampToIso(raw.createdAt),
        lastLoginAt: timestampToIso(raw.lastLoginAt),
        modules: [],
        schedule: buildFourWeekSchedule(track),
      };
    });

    let logsSnap;
    try {
      logsSnap = await getDocs(query(collection(db, 'loginLogs'), limit(100)));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'loginLogs');
    }

    const logs: LoginLogEntry[] = (logsSnap?.docs || [])
      .map((d) => {
        const ld = d.data();
        return {
          id: d.id,
          timestamp: timestampToIso(ld.createdAt),
          role: (ld.role as 'student' | 'admin') || 'student',
          userId: String(ld.uid || ''),
          identifier: String(ld.identifier || ''),
          displayName: String(ld.displayName || ''),
          event: String(ld.event || ''),
          provider: String(ld.provider || 'google'),
          success: Boolean(ld.success),
          ipAddress: ld.provider === 'google' ? 'Google OAuth Session' : 'Portal Session',
        };
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    let customAsgs: AcademyAssignmentItem[] = [];
    try {
      const asgSnap = await getDocs(query(collection(db, 'academyAssignments'), limit(50)));
      customAsgs = asgSnap.docs.map((d) => {
        const ad = d.data();
        return {
          id: d.id,
          code: String(ad.code || ''),
          weekNumber: typeof ad.weekNumber === 'number' ? ad.weekNumber : 1,
          title: String(ad.title || ''),
          description: String(ad.description || ''),
          deliverables: String(ad.deliverables || ''),
          dueLabel: String(ad.dueLabel || ''),
          maxScore: typeof ad.maxScore === 'number' ? ad.maxScore : 100,
          isCustom: true,
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'academyAssignments');
    }

    let asgSubList: AssignmentSubmissionItem[] = [];
    try {
      const subSnap = await getDocs(query(collection(db, 'assignmentSubmissions'), limit(200)));
      asgSubList = subSnap.docs.map((d) => {
        const sd = d.data();
        return {
          id: d.id,
          studentDocId: String(sd.studentDocId || ''),
          uid: String(sd.uid || ''),
          studentIdCode: String(sd.studentIdCode || ''),
          studentName: String(sd.studentName || ''),
          assignmentCode: String(sd.assignmentCode || ''),
          assignmentTitle: String(sd.assignmentTitle || ''),
          weekNumber: typeof sd.weekNumber === 'number' ? sd.weekNumber : 1,
          responseText: String(sd.responseText || ''),
          attachmentName: typeof sd.attachmentName === 'string' ? sd.attachmentName : null,
          attachmentUrl: typeof sd.attachmentUrl === 'string' ? sd.attachmentUrl : null,
          status: (sd.status as 'Submitted' | 'Graded') || 'Submitted',
          score: typeof sd.score === 'number' ? sd.score : null,
          instructorFeedback: String(sd.instructorFeedback || ''),
          submittedAt: timestampToIso(sd.submittedAt),
          gradedAt: sd.gradedAt ? timestampToIso(sd.gradedAt) : null,
          gradedBy: typeof sd.gradedBy === 'string' ? sd.gradedBy : null,
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'assignmentSubmissions');
    }

    let examSubList: ExamSubmissionItem[] = [];
    try {
      const examSnap = await getDocs(query(collection(db, 'examSubmissions'), limit(200)));
      examSubList = examSnap.docs.map((d) => {
        const ed = d.data();
        return {
          id: d.id,
          studentDocId: String(ed.studentDocId || ''),
          uid: String(ed.uid || ''),
          studentIdCode: String(ed.studentIdCode || ''),
          studentName: String(ed.studentName || ''),
          examCode: String(ed.examCode || FINAL_EXAM_DETAILS.code),
          examTitle: String(ed.examTitle || FINAL_EXAM_DETAILS.title),
          answers: Array.isArray(ed.answers) ? ed.answers.map(String) : [],
          writtenResponse: String(ed.writtenResponse || ''),
          status: (ed.status as 'Submitted' | 'Graded') || 'Submitted',
          objectiveScore: typeof ed.objectiveScore === 'number' ? ed.objectiveScore : null,
          writtenScore: typeof ed.writtenScore === 'number' ? ed.writtenScore : null,
          finalScore: typeof ed.finalScore === 'number' ? ed.finalScore : null,
          passed: Boolean(ed.passed),
          instructorFeedback: String(ed.instructorFeedback || ''),
          submittedAt: timestampToIso(ed.submittedAt),
          gradedAt: ed.gradedAt ? timestampToIso(ed.gradedAt) : null,
          gradedBy: typeof ed.gradedBy === 'string' ? ed.gradedBy : null,
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'examSubmissions');
    }

    setAllStudents(students);
    setAllLogs(logs);
    setCustomAssignments(customAsgs);
    setAdminAssignmentSubmissions(asgSubList);
    setAdminExamSubmissions(examSubList);
  }, []);

  // =========================================================================
  // EXPRESS API LOADERS (EMAIL / STUDENT ID CREDENTIALS)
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
    const data = await res.json();
    setAllStudents(data.students || []);
    setAllLogs(data.loginLogs || []);
    setAllSubmissions(data.submissions || []);
    setCustomAssignments(data.customAssignments || []);
    setAdminAssignmentSubmissions(data.assignmentSubmissions || []);
    setAdminExamSubmissions(data.examSubmissions || []);
  }, []);

  const handleSignOut = async () => {
    if (firebaseUser) {
      try {
        await firebaseSignOut(auth);
      } catch {
        // ignore Firebase signOut failure on disconnect
      }
    }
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
    setAuthMode('student-login');
    setAuthError(null);
    setAuthSuccess(null);
    setStudentActionMsg(null);
    setAdminActionMsg(null);
    setAdminActionErr(null);
    void loadPortalStatus();
  };

  // =========================================================================
  // GOOGLE SIGN-IN & SIGN-UP HANDLERS
  // =========================================================================

  const handleGoogleStudentAuth = async (intent: 'login' | 'signup') => {
    setAuthError(null);
    setAuthSuccess(null);
    setAuthBusy(true);

    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const fbUser = credential.user;
      if (!fbUser.emailVerified) {
        await firebaseSignOut(auth);
        setAuthError('Your Google account email must be verified before accessing the portal.');
        return;
      }

      const uid = fbUser.uid;
      const cleanName = (fbUser.displayName || regName || 'UMBRA Student').trim().slice(0, 120);
      const safeName = cleanName.length >= 2 ? cleanName : 'UMBRA Student';
      const email = (fbUser.email || '').trim().toLowerCase().slice(0, 160);
      const phone = (regPhone.trim() || fbUser.phoneNumber || 'Provided via Google').slice(0, 32);
      const track = (regTrack || PORTAL_PROGRAMME_TRACKS[0]).slice(0, 120);

      let existingSnap;
      try {
        existingSnap = await getDoc(doc(db, 'students', uid));
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `students/${uid}`);
      }

      let studentIdCode = '';
      if (!existingSnap?.exists()) {
        studentIdCode = `UMB-STU-2026-${uid.slice(0, 6).toUpperCase()}`;
        try {
          await setDoc(doc(db, 'students', uid), {
            uid,
            studentId: studentIdCode,
            fullName: safeName,
            email,
            phone,
            programmeTrack: track,
            cohort: '2026 Cohort A',
            durationWeeks: getCourseDurationWeeks(track),
            status: 'Active',
            clearanceStatus: 'Pending Review',
            attendancePercent: 100,
            authProvider: 'google',
            certificateApproved: false,
            certificateNumber: null,
            certificateApprovedAt: null,
            certificateApprovedBy: null,
            passportUrl: null,
            passportFilename: null,
            passportUploadedAt: null,
            courseFeeNaira: getCourseFeeNaira(track),
            paymentStatus: 'Pending Payment',
            paymentMethod: null,
            paymentReference: null,
            paymentReceiptUrl: null,
            paymentReceiptName: null,
            paymentSubmittedAt: null,
            paymentVerifiedAt: null,
            paymentVerifiedBy: null,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `students/${uid}`);
        }

        await writeFirestoreLoginLog({
          uid,
          role: 'student',
          identifier: `${studentIdCode} (${email})`,
          displayName: safeName,
          event:
            intent === 'signup'
              ? `Student Signed Up with Google (${getCourseDurationLabel(track)})`
              : 'Student First Sign-In & Auto-Enrolled with Google',
          provider: 'google',
          success: true,
        });
      } else {
        const data = existingSnap.data();
        const existingTrack = String(data.programmeTrack || track);
        studentIdCode = String(data.studentId || `UMB-STU-2026-${uid.slice(0, 6).toUpperCase()}`);
        if (data.status !== 'Completed') {
          const legacyBackfill = buildLegacyStudentBackfill(data, existingTrack);
          try {
            await updateDoc(doc(db, 'students', uid), {
              ...legacyBackfill,
              lastLoginAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, `students/${uid}`);
          }
        }

        await writeFirestoreLoginLog({
          uid,
          role: 'student',
          identifier: `${studentIdCode} (${email})`,
          displayName: String(data.fullName || safeName),
          event: 'Student Signed In with Google',
          provider: 'google',
          success: true,
        });
      }

      const loaded = await loadFirestoreStudentDashboard(uid);
      setSessionToken('firebase-google-session');
      setCurrentUser({
        id: uid,
        role: 'student',
        studentId: loaded?.studentId || studentIdCode,
        fullName: loaded?.fullName || safeName,
        email,
        backend: 'firebase',
      });
    } catch (err: unknown) {
      const code = (err as {code?: string})?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Google sign-in popup was closed before completion.');
      } else if (err instanceof Error) {
        setAuthError(err.message);
      } else {
        setAuthError('Unable to sign in with Google.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleAdminAuth = async () => {
    setAuthError(null);
    setAuthSuccess(null);
    setAuthBusy(true);

    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const fbUser = credential.user;
      const email = (fbUser.email || '').trim().toLowerCase();

      if (!fbUser.emailVerified) {
        await firebaseSignOut(auth);
        setAuthError('Administrator Google account email must be verified.');
        return;
      }

      const uid = fbUser.uid;
      let adminDocExists = false;
      try {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        adminDocExists = adminSnap.exists();
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `admins/${uid}`);
      }

      const isAuthorizedAdmin = adminDocExists || email === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
      if (!isAuthorizedAdmin) {
        await firebaseSignOut(auth);
        setAuthError(
          `The Google account (${email}) is not authorized for Administrator access. Use Student Sign-In instead.`,
        );
        return;
      }

      const safeName = (fbUser.displayName || 'UMBRA Portal Administrator').trim().slice(0, 120);
      if (!adminDocExists && email === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
        try {
          await setDoc(doc(db, 'admins', uid), {
            uid,
            email: email.slice(0, 160),
            fullName: safeName.length >= 2 ? safeName : 'Portal Administrator',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `admins/${uid}`);
        }
      }

      await writeFirestoreLoginLog({
        uid,
        role: 'admin',
        identifier: email,
        displayName: safeName,
        event: 'Admin Signed In with Google',
        provider: 'google',
        success: true,
      });

      await loadFirestoreAdminOverview();
      setSessionToken('firebase-google-admin');
      setCurrentUser({
        id: uid,
        role: 'admin',
        fullName: safeName,
        email,
        backend: 'firebase',
      });
    } catch (err: unknown) {
      const code = (err as {code?: string})?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Google administrator sign-in popup was closed before completion.');
      } else if (err instanceof Error) {
        setAuthError(err.message);
      } else {
        setAuthError('Unable to complete Google administrator sign-in.');
      }
    } finally {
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
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Unable to sign in.');
      } else {
        setSessionToken(data.token);
        setCurrentUser({...data.user, backend: 'express'});
        setStudentPassword('');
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
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Unable to register student account.');
      } else {
        setSessionToken(data.token);
        setCurrentUser({...data.user, backend: 'express'});
        setRegName('');
        setRegEmail('');
        setRegPhone('');
        setRegPassword('');
        setRegPassportFile(null);
        await fetchStudentDashboard(data.token);
        void loadPortalStatus();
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

      if (currentUser.backend === 'firebase') {
        const snap = await getDoc(doc(db, 'students', currentUser.id));
        if (snap.exists()) {
          const raw = snap.data();
          const backfill = buildLegacyStudentBackfill(
            raw,
            String(raw.programmeTrack || PORTAL_PROGRAMME_TRACKS[0]),
          );
          if (Object.keys(backfill).length > 0) {
            await updateDoc(doc(db, 'students', currentUser.id), {
              ...backfill,
              lastLoginAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await updateDoc(doc(db, 'students', currentUser.id), {
          passportUrl: String(data.passportUrl).slice(0, 300),
          passportFilename: String(data.passportFilename || file.name).slice(0, 140),
          passportUploadedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await loadFirestoreStudentDashboard(currentUser.id);
      } else if (data.student) {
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

      if (currentUser.backend === 'firebase') {
        const snap = await getDoc(doc(db, 'students', currentUser.id));
        if (snap.exists()) {
          const raw = snap.data();
          const backfill = buildLegacyStudentBackfill(
            raw,
            String(raw.programmeTrack || PORTAL_PROGRAMME_TRACKS[0]),
          );
          if (Object.keys(backfill).length > 0) {
            await updateDoc(doc(db, 'students', currentUser.id), {
              ...backfill,
              lastLoginAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        const patch: Record<string, unknown> = {
          paymentStatus: 'Pending Verification',
          paymentMethod: params.paymentMethod,
          paymentReference: params.paymentReference.slice(0, 120),
          paymentSubmittedAt: serverTimestamp(),
          paymentVerifiedAt: null,
          paymentVerifiedBy: null,
          updatedAt: serverTimestamp(),
        };
        if (typeof data.paymentReceiptUrl === 'string' && data.paymentReceiptUrl) {
          patch.paymentReceiptUrl = data.paymentReceiptUrl.slice(0, 300);
          patch.paymentReceiptName = String(data.paymentReceiptName || 'receipt').slice(0, 180);
        }
        await updateDoc(doc(db, 'students', currentUser.id), patch);
        await writeFirestoreLoginLog({
          uid: currentUser.id,
          role: 'student',
          identifier: `${studentData?.studentId || ''} (${currentUser.email})`,
          displayName: currentUser.fullName,
          event: `Submitted Tuition Payment Proof (${params.paymentMethod} · Ref: ${params.paymentReference})`,
          provider: 'google',
          success: true,
        });
        await loadFirestoreStudentDashboard(currentUser.id);
      } else if (data.student) {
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
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Unable to complete administrator setup.');
      } else {
        setSessionToken(data.token);
        setCurrentUser({...data.user, backend: 'express'});
        setAdminPassword('');
        await fetchAdminOverview(data.token);
        void loadPortalStatus();
      }
    } catch {
      setAuthError('Network error during administrator setup.');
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
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid administrator credentials.');
      } else {
        setSessionToken(data.token);
        setCurrentUser({...data.user, backend: 'express'});
        setAdminPassword('');
        await fetchAdminOverview(data.token);
      }
    } catch {
      setAuthError('Network error during administrator sign-in.');
    } finally {
      setAuthBusy(false);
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

    if (currentUser.backend === 'firebase') {
      const modPath = `students/${currentUser.id}/modules/${moduleId}`;
      try {
        await updateDoc(doc(db, 'students', currentUser.id, 'modules', moduleId), {
          status,
          studentNote: (studentNote ?? '').slice(0, 500),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, modPath);
      }
      await loadFirestoreStudentDashboard(currentUser.id);
      setStudentActionMsg('Week progress saved to portal.');
      return;
    }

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
      if (currentUser.backend === 'firebase') {
        const cleanDocId = buildSafeId('stu');
        const seqCode = `UMB-STU-2026-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        const safeName = newStuName.trim().slice(0, 120);
        const safeEmail = newStuEmail.trim().toLowerCase().slice(0, 160);
        const safePhone = newStuPhone.trim().slice(0, 32);
        const safeTrack = newStuTrack.trim().slice(0, 120);
        const safeCohort = (newStuCohort.trim() || '2026 Cohort A').slice(0, 80);

        try {
          await setDoc(doc(db, 'students', cleanDocId), {
            uid: cleanDocId,
            studentId: seqCode,
            fullName: safeName,
            email: safeEmail,
            phone: safePhone,
            programmeTrack: safeTrack,
            cohort: safeCohort,
            durationWeeks: getCourseDurationWeeks(safeTrack),
            status: 'Active',
            clearanceStatus: 'Pending Review',
            attendancePercent: 100,
            authProvider: 'portal',
            certificateApproved: false,
            certificateNumber: null,
            certificateApprovedAt: null,
            certificateApprovedBy: null,
            passportUrl: null,
            passportFilename: null,
            passportUploadedAt: null,
            courseFeeNaira: getCourseFeeNaira(safeTrack),
            paymentStatus: 'Pending Payment',
            paymentMethod: null,
            paymentReference: null,
            paymentReceiptUrl: null,
            paymentReceiptName: null,
            paymentSubmittedAt: null,
            paymentVerifiedAt: null,
            paymentVerifiedBy: null,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `students/${cleanDocId}`);
        }

        await writeFirestoreLoginLog({
          uid: currentUser.id,
          role: 'admin',
          identifier: currentUser.email,
          displayName: currentUser.fullName,
          event: `Enrolled Student (${seqCode} — ${safeEmail})`,
          provider: 'google',
          success: true,
        });

        setAdminActionMsg(
          `Student enrolled (${getCourseDurationLabel(safeTrack)}): ${safeName} — Student ID: ${seqCode} · Email: ${safeEmail}`,
        );
        setNewStuName('');
        setNewStuEmail('');
        setNewStuPhone('');
        setNewStuPassword('');
        await loadFirestoreAdminOverview();
        return;
      }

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

    if (currentUser.backend === 'firebase') {
      const stuPath = `students/${studentRecordId}`;
      const targetStu = allStudents.find((s) => s.id === studentRecordId);
      const allowedPatch: Record<string, unknown> = {updatedAt: serverTimestamp()};

      if (typeof payload.status === 'string') allowedPatch.status = payload.status;
      if (typeof payload.clearanceStatus === 'string') {
        allowedPatch.clearanceStatus = payload.clearanceStatus;
      }
      if (typeof payload.attendancePercent === 'number') {
        allowedPatch.attendancePercent = payload.attendancePercent;
      }
      if (typeof payload.paymentStatus === 'string') {
        allowedPatch.paymentStatus = payload.paymentStatus;
        if (payload.paymentStatus === 'Paid' || payload.paymentStatus === 'Rejected') {
          allowedPatch.paymentVerifiedAt = serverTimestamp();
          allowedPatch.paymentVerifiedBy = (currentUser.fullName || currentUser.email).slice(0, 120);
          if (payload.paymentStatus === 'Paid' && targetStu?.clearanceStatus === 'Pending Review') {
            allowedPatch.clearanceStatus = 'Verified';
          }
        } else if (payload.paymentStatus === 'Pending Payment') {
          allowedPatch.paymentVerifiedAt = null;
          allowedPatch.paymentVerifiedBy = null;
        }
      }
      if (payload.certificateApproved === true) {
        if (!targetStu || targetStu.paymentStatus !== 'Paid') {
          setAdminActionErr(
            'Certificate can only be approved after course tuition payment is verified as Paid.',
          );
          return;
        }
        if (targetStu.status !== 'Completed' && payload.status !== 'Completed') {
          setAdminActionErr(
            'Certificate can only be approved after the student status is set to Completed.',
          );
          return;
        }
        const suffix =
          targetStu.studentId.split('-').pop() ||
          Math.random().toString(36).slice(2, 6).toUpperCase();
        const certCode = targetStu.certificateNumber || `UMB-CERT-2026-${suffix}`;
        allowedPatch.status = 'Completed';
        allowedPatch.certificateApproved = true;
        allowedPatch.certificateNumber = certCode;
        allowedPatch.certificateApprovedAt = serverTimestamp();
        allowedPatch.certificateApprovedBy = (currentUser.fullName || currentUser.email).slice(0, 120);
      } else if (payload.certificateApproved === false) {
        allowedPatch.certificateApproved = false;
        allowedPatch.certificateNumber = null;
        allowedPatch.certificateApprovedAt = null;
        allowedPatch.certificateApprovedBy = null;
      }

      try {
        const existingStuSnap = await getDoc(doc(db, 'students', studentRecordId));
        const legacyBackfill = existingStuSnap.exists()
          ? buildLegacyStudentBackfill(
              existingStuSnap.data(),
              String(existingStuSnap.data().programmeTrack || PORTAL_PROGRAMME_TRACKS[0]),
            )
          : {};
        await updateDoc(doc(db, 'students', studentRecordId), {
          ...legacyBackfill,
          ...allowedPatch,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, stuPath);
      }

      if (typeof payload.paymentStatus === 'string' && targetStu) {
        await writeFirestoreLoginLog({
          uid: currentUser.id,
          role: 'admin',
          identifier: currentUser.email,
          displayName: currentUser.fullName,
          event: `Set Payment Status "${payload.paymentStatus}" for ${targetStu.studentId}`,
          provider: 'google',
          success: true,
        });
      }

      if (typeof payload.certificateApproved === 'boolean' && targetStu) {
        await writeFirestoreLoginLog({
          uid: currentUser.id,
          role: 'admin',
          identifier: currentUser.email,
          displayName: currentUser.fullName,
          event:
            payload.certificateApproved === true
              ? `Approved Certificate (${String(allowedPatch.certificateNumber)}) for ${targetStu.studentId}`
              : `Revoked Certificate Approval for ${targetStu.studentId}`,
          provider: 'google',
          success: true,
        });
      }

      setAdminActionMsg(
        typeof payload.paymentStatus === 'string'
          ? `Updated tuition payment status to "${payload.paymentStatus}" for ${targetStu?.studentId || 'student'}.`
          : payload.certificateApproved === true
            ? `Approved completion certificate for ${targetStu?.studentId || 'student'}.`
            : 'Updated student record in Firestore.',
      );
      await loadFirestoreAdminOverview();
      return;
    }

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
      await fetchAdminOverview(sessionToken);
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

    if (currentUser.backend === 'firebase') {
      const subId = `${currentUser.id}__${params.assignment.code}`.replace(/[^a-zA-Z0-9_-]/g, '_');
      const existingSub = studentAssignmentSubmissions.find(
        (s) => s.assignmentCode === params.assignment.code,
      );
      if (existingSub?.status === 'Graded') {
        return {ok: false, message: 'This assignment has already been graded and locked.'};
      }

      const cleanUrl = params.attachmentUrl.trim();
      const safeUrl = cleanUrl && cleanUrl.startsWith('https://') ? cleanUrl.slice(0, 500) : null;
      const safeDocName = params.attachmentName.trim()
        ? params.attachmentName.trim().slice(0, 180)
        : null;

      try {
        if (existingSub) {
          await updateDoc(doc(db, 'assignmentSubmissions', subId), {
            responseText: params.responseText.slice(0, 5000),
            attachmentName: safeDocName,
            attachmentUrl: safeUrl,
            submittedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'assignmentSubmissions', subId), {
            studentDocId: currentUser.id,
            uid: currentUser.id,
            studentIdCode: studentData.studentId.slice(0, 40),
            studentName: studentData.fullName.slice(0, 120),
            assignmentCode: params.assignment.code.slice(0, 32),
            assignmentTitle: params.assignment.title.slice(0, 160),
            weekNumber: params.assignment.weekNumber,
            responseText: params.responseText.slice(0, 5000),
            attachmentName: safeDocName,
            attachmentUrl: safeUrl,
            status: 'Submitted',
            score: null,
            instructorFeedback: '',
            submittedAt: serverTimestamp(),
            gradedAt: null,
            gradedBy: null,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        await writeFirestoreLoginLog({
          uid: currentUser.id,
          role: 'student',
          identifier: `${studentData.studentId} (${studentData.email})`,
          displayName: studentData.fullName,
          event: `Submitted Assignment ${params.assignment.code} (Week ${params.assignment.weekNumber})`,
          provider: 'google',
          success: true,
        });

        await loadFirestoreStudentDashboard(currentUser.id);
        return {
          ok: true,
          message: `Assignment ${params.assignment.code} submitted successfully to your Training Academy dossier.`,
        };
      } catch (err) {
        handleFirestoreError(
          err,
          existingSub ? OperationType.UPDATE : OperationType.CREATE,
          `assignmentSubmissions/${subId}`,
        );
        return {ok: false, message: 'Unable to submit assignment to Firestore.'};
      }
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

    if (currentUser.backend === 'firebase') {
      const examDocId = `${currentUser.id}__${FINAL_EXAM_DETAILS.code}`.replace(/[^a-zA-Z0-9_-]/g, '_');
      try {
        await setDoc(doc(db, 'examSubmissions', examDocId), {
          studentDocId: currentUser.id,
          uid: currentUser.id,
          studentIdCode: studentData.studentId.slice(0, 40),
          studentName: studentData.fullName.slice(0, 120),
          examCode: FINAL_EXAM_DETAILS.code,
          examTitle: FINAL_EXAM_DETAILS.title,
          answers: params.answers.slice(0, 10),
          writtenResponse: params.writtenResponse.slice(0, 4000),
          status: 'Submitted',
          objectiveScore: null,
          writtenScore: null,
          finalScore: null,
          passed: false,
          instructorFeedback: '',
          submittedAt: serverTimestamp(),
          gradedAt: null,
          gradedBy: null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await writeFirestoreLoginLog({
          uid: currentUser.id,
          role: 'student',
          identifier: `${studentData.studentId} (${studentData.email})`,
          displayName: studentData.fullName,
          event: `Submitted Final Exam (${FINAL_EXAM_DETAILS.code})`,
          provider: 'google',
          success: true,
        });

        await loadFirestoreStudentDashboard(currentUser.id);
        return {
          ok: true,
          message: 'Final Examination submitted and locked for Administrator verification.',
        };
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `examSubmissions/${examDocId}`);
        return {ok: false, message: 'Unable to record Final Examination in Firestore.'};
      }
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

    if (currentUser.backend === 'firebase') {
      const asgDocId = buildSafeId('asg');
      try {
        await setDoc(doc(db, 'academyAssignments', asgDocId), {
          code: payload.code.slice(0, 32),
          weekNumber: payload.weekNumber,
          title: payload.title.slice(0, 160),
          description: payload.description.slice(0, 3000),
          deliverables: payload.deliverables.slice(0, 1000),
          dueLabel: payload.dueLabel.slice(0, 120),
          maxScore: 100,
          published: true,
          createdBy: (currentUser.email || currentUser.id).slice(0, 128),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await writeFirestoreLoginLog({
          uid: currentUser.id,
          role: 'admin',
          identifier: currentUser.email,
          displayName: currentUser.fullName,
          event: `Published Assignment ${payload.code} (Week ${payload.weekNumber})`,
          provider: 'google',
          success: true,
        });

        setAdminActionMsg(`Published custom assignment ${payload.code} to Training Academy.`);
        await loadFirestoreAdminOverview();
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `academyAssignments/${asgDocId}`);
        setAdminActionErr('Unable to publish assignment to Firestore.');
        return false;
      }
    }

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

    if (currentUser.backend === 'firebase') {
      const subTarget = adminAssignmentSubmissions.find((s) => s.id === submissionId);
      try {
        await updateDoc(doc(db, 'assignmentSubmissions', submissionId), {
          status: 'Graded',
          score: Math.max(0, Math.min(100, Math.round(score))),
          instructorFeedback: instructorFeedback.slice(0, 1000),
          gradedAt: serverTimestamp(),
          gradedBy: (currentUser.fullName || currentUser.email).slice(0, 120),
          updatedAt: serverTimestamp(),
        });

        await writeFirestoreLoginLog({
          uid: currentUser.id,
          role: 'admin',
          identifier: currentUser.email,
          displayName: currentUser.fullName,
          event: `Graded Assignment ${subTarget?.assignmentCode || ''} (${Math.round(score)}%)`,
          provider: 'google',
          success: true,
        });

        setAdminActionMsg(`Saved assignment grade (${Math.round(score)}%) and feedback.`);
        await loadFirestoreAdminOverview();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `assignmentSubmissions/${submissionId}`);
        setAdminActionErr('Failed to save assignment grade.');
      }
      return;
    }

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

    if (currentUser.backend === 'firebase') {
      const obj = Math.max(0, Math.min(100, Math.round(objectiveScore)));
      const wr = Math.max(0, Math.min(100, Math.round(writtenScore)));
      const finalScore = Math.round(obj * 0.6 + wr * 0.4);
      const passed = finalScore >= 70;
      const targetExam = adminExamSubmissions.find((ex) => ex.id === examId);

      try {
        await updateDoc(doc(db, 'examSubmissions', examId), {
          status: 'Graded',
          objectiveScore: obj,
          writtenScore: wr,
          finalScore,
          passed,
          instructorFeedback: instructorFeedback.slice(0, 1000),
          gradedAt: serverTimestamp(),
          gradedBy: (currentUser.fullName || currentUser.email).slice(0, 120),
          updatedAt: serverTimestamp(),
        });

        await writeFirestoreLoginLog({
          uid: currentUser.id,
          role: 'admin',
          identifier: currentUser.email,
          displayName: currentUser.fullName,
          event: `Graded Final Exam ${targetExam?.studentIdCode || ''} (${finalScore}% · ${passed ? 'Passed' : 'Resit'})`,
          provider: 'google',
          success: true,
        });

        setAdminActionMsg(`Finalized examination score (${finalScore}% · ${passed ? 'PASSED' : 'RESIT'}).`);
        await loadFirestoreAdminOverview();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `examSubmissions/${examId}`);
        setAdminActionErr('Failed to finalize exam grade.');
      }
      return;
    }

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

  // =========================================================================
  // AUTHENTICATED STUDENT PORTAL VIEW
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
                  currentUser.backend === 'firebase' && mod.status === 'Completed';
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
                  ? [{id: 'enquiries' as AdminTab, label: `Website Enquiries (${allSubmissions.length})`}]
                  : []),
                {id: 'wordpress', label: 'WordPress Export'},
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
                    No students enrolled yet. Enroll students above or let students sign up with Google.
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
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-slate-200">
                            <input
                              type="password"
                              minLength={8}
                              value={resetPasswordValue}
                              onChange={(e) => setResetPasswordValue(e.target.value)}
                              placeholder="Enter new password (min 8 chars)"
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
                    Auditable record of Google and portal sign-ins, failed attempts, account creations, and credential resets.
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

          {adminTab === 'wordpress' && <WordPressExportPanel />}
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
              <span>UMBRA VIP Digital Operations &amp; 4-Week Programme</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white">
              TRAINING ACADEMY
            </h1>
            <p className="text-base sm:text-lg text-[#B8BEC9] leading-relaxed max-w-2xl">
              Sign in or sign up with Google or academy credentials to complete 4-week modules, submit weekly assignments and final examinations, generate your Student ID Card, and receive admin-approved completion certificates.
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
                        ? 'Authorized administrators can sign in with their verified Google admin account or server passcode to approve completion certificates.'
                        : portalStatus.adminConfigured
                          ? 'Authorized administrators can sign in via verified Google Admin Login or registered admin email and password to approve completion certificates.'
                          : 'Sign in with an authorized Google Admin account, or complete the one-time First-Run Admin Setup.'}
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
                Google OAuth sign-ins and portal credential sessions are verified before database access, and every Student and Admin sign-in is logged.
              </p>
              <p className="text-xs font-mono tabular-nums text-[#475569]">
                Portal Sync: {authReady ? 'Ready' : 'Initialising'} · Credential Roster:{' '}
                {portalStatus.studentCount}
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
                      Sign in with Google or use your assigned Student ID / email address to access your coursework, study materials, Student ID Card, and certificates.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleGoogleStudentAuth('login')}
                    className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-md bg-white border border-slate-300 text-sm font-semibold text-[#171C2B] hover:bg-slate-50 hover:border-[#171C2B] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <GoogleBadgeIcon />
                    <span>Sign in with Google</span>
                  </button>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="shrink mx-3 text-xs font-mono uppercase text-[#64748B]">
                      Or Student ID &amp; Password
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
                      <label
                        htmlFor="stu-login-pw"
                        className="block text-sm font-semibold text-[#171C2B] mb-1.5"
                      >
                        Password *
                      </label>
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

              {/* 2. Student Registration */}
              {authMode === 'student-register' && (
                <div className="space-y-6">
                  <div className="space-y-1">
                    <h2 className="font-display font-bold text-xl text-[#171C2B]">
                      Sign Up for Training Academy
                    </h2>
                    <p className="text-sm text-[#475569]">
                      Select your course (durations range from 3 days to 6 weeks) and sign up with Google or email to receive your Student ID Card.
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
                    onClick={() => void handleGoogleStudentAuth('signup')}
                    className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-md bg-white border border-slate-300 text-sm font-semibold text-[#171C2B] hover:bg-slate-50 hover:border-[#171C2B] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <GoogleBadgeIcon />
                    <span>Sign up with Google</span>
                  </button>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="shrink mx-3 text-xs font-mono uppercase text-[#64748B]">
                      Or Register with Email &amp; Password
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
                          Displayed on your official Academy Student Identification Card. (Google Sign-Up students upload their passport on the next screen.)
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
                      Sign in with your authorized Google Administrator account or portal admin credentials.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleGoogleAdminAuth()}
                    className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-md bg-white border border-slate-300 text-sm font-semibold text-[#171C2B] hover:bg-slate-50 hover:border-[#171C2B] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <GoogleBadgeIcon />
                    <span>Sign in with Google (Admin)</span>
                  </button>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="shrink mx-3 text-xs font-mono uppercase text-[#64748B]">
                      Or Admin Credentials
                    </span>
                    <div className="flex-grow border-t border-slate-200" />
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

                      <button
                        type="submit"
                        disabled={authBusy}
                        className="px-6 py-3 rounded-md bg-[#171C2B] text-white text-sm font-bold hover:bg-[#101116] disabled:opacity-60 cursor-pointer"
                      >
                        {authBusy ? 'VERIFYING...' : 'SIGN IN AS ADMIN'}
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
