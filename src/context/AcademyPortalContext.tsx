import React, {createContext, useCallback, useContext, useMemo, useState} from 'react';
import {signOut as firebaseSignOut} from 'firebase/auth';
import {
  AssignmentSubmissionItem,
  ExamSubmissionItem,
} from '../components/AcademyAssessmentsSection';
import {getActivePortalBearerToken} from '../components/AuthenticatedPassportImage';
import {PaymentMethod, PaymentStatus} from '../components/StudentOnboardingGate';
import {
  AcademyAssignmentItem,
  DEFAULT_ACADEMY_ASSIGNMENTS,
} from '../data/academyAssessments';
import {auth} from '../firebase';

export type PortalBackend = 'express';

export interface AcademyPortalUser {
  id: string;
  role: 'student' | 'admin';
  studentId?: string;
  fullName: string;
  email: string;
  backend: PortalBackend;
}

export interface StudentModule {
  id: string;
  weekNumber?: number;
  code: string;
  title: string;
  status: 'Not Started' | 'In Progress' | 'Completed';
  score: number | null;
  studentNote?: string;
}

export interface StudentScheduleItem {
  id: string;
  dateLabel: string;
  title: string;
  venue: string;
  instructor: string;
}

export interface StudentAdmissionDocument {
  id: string;
  docType: string;
  filename: string;
  url: string;
  uploadedAt: string;
}

export interface StudentEnrolledCourse {
  code: string;
  title: string;
  feeNaira: number;
  durationWeeks: number;
  enrolledAt: string;
  status: 'Enrolled' | 'In Progress' | 'Completed';
}

export interface StudentProfile {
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
  admissionStatus?: 'Draft' | 'Submitted' | 'Under Review' | 'Approved' | 'Rejected';
  admissionStatement?: string;
  admissionSubmittedAt?: string | null;
  highestQualification?: string;
  emergencyContact?: string;
  admissionDocuments?: StudentAdmissionDocument[];
  enrolledCourses?: StudentEnrolledCourse[];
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

export interface LoginLogEntry {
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

export interface AdminSubmissionItem {
  id: string;
  type: 'contact' | 'assessment' | 'career' | 'store-order';
  receivedAt: string;
  payload: Record<string, unknown>;
}

export interface AdminSummary {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AdminInviteSummary {
  id: string;
  label: string;
  createdBy: string;
  createdAt: string;
  expiresAt: string;
  usedAt: string | null;
  usedByEmail: string | null;
  status: 'Active' | 'Used' | 'Expired';
}

export interface AcademyCourseRecord {
  id: string;
  code: string;
  title: string;
  category: string;
  durationWeeks: number;
  feeNaira: number;
  summary: string;
  active: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AcademyScheduleRecord {
  id: string;
  dateLabel: string;
  title: string;
  programmeTrack: string;
  venue: string;
  instructor: string;
  createdBy: string;
  createdAt: string;
}

export interface AcademyInstructorRecord {
  id: string;
  fullName: string;
  specialty: string;
  email: string;
  phone: string;
  assignedTracks: string[];
  active: boolean;
  createdAt: string;
}

export interface ActionResult {
  ok: boolean;
  message: string;
}

interface AcademyPortalContextValue {
  sessionToken: string | null;
  currentUser: AcademyPortalUser | null;
  // Student state
  studentData: StudentProfile | null;
  studentLogs: LoginLogEntry[];
  customAssignments: AcademyAssignmentItem[];
  mergedAssignments: AcademyAssignmentItem[];
  studentAssignmentSubmissions: AssignmentSubmissionItem[];
  studentExamSubmission: ExamSubmissionItem | null;
  noteDrafts: Record<string, string>;
  setNoteDrafts: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  // Admin state
  allStudents: StudentProfile[];
  allLogs: LoginLogEntry[];
  allSubmissions: AdminSubmissionItem[];
  adminAssignmentSubmissions: AssignmentSubmissionItem[];
  adminExamSubmissions: ExamSubmissionItem[];
  allAdmins: AdminSummary[];
  adminInvites: AdminInviteSummary[];
  customCourses: AcademyCourseRecord[];
  academySchedules: AcademyScheduleRecord[];
  academyInstructors: AcademyInstructorRecord[];
  // Session setters
  setStudentSession: (token: string, user: AcademyPortalUser) => void;
  setAdminSession: (token: string, user: AcademyPortalUser) => void;
  setStudentData: React.Dispatch<React.SetStateAction<StudentProfile | null>>;
  setCustomAssignments: React.Dispatch<React.SetStateAction<AcademyAssignmentItem[]>>;
  fetchStudentDashboard: (token: string) => Promise<boolean>;
  fetchAdminOverview: (token?: string) => Promise<boolean>;
  signOutPortal: () => Promise<void>;
  // Student actions
  updateModule: (
    moduleId: string,
    status: StudentModule['status'],
    studentNote?: string,
  ) => Promise<ActionResult>;
  uploadPassport: (file: File) => Promise<ActionResult>;
  submitPayment: (params: {
    paymentMethod: PaymentMethod;
    paymentReference: string;
    receiptFile: File | null;
  }) => Promise<ActionResult>;
  submitAssignment: (params: {
    assignment: AcademyAssignmentItem;
    responseText: string;
    attachmentFile: File | null;
    attachmentName: string;
    attachmentUrl: string;
  }) => Promise<ActionResult>;
  submitExam: (params: {answers: string[]; writtenResponse: string}) => Promise<ActionResult>;
  submitAdmissionApplication: (params: {
    highestQualification: string;
    emergencyContact: string;
    admissionStatement: string;
  }) => Promise<ActionResult>;
  uploadAdmissionDocument: (params: {docType: string; file: File}) => Promise<ActionResult>;
  enrollInCourse: (title: string) => Promise<ActionResult>;
  downloadProtectedFile: (url: string, filename: string) => Promise<ActionResult>;
  // Admin actions
  adminCreateStudent: (payload: {
    fullName: string;
    email: string;
    phone: string;
    programmeTrack: string;
    cohort: string;
    initialPassword: string;
    markPaid?: boolean;
  }) => Promise<ActionResult>;
  adminUpdateStudent: (
    studentRecordId: string,
    payload: Record<string, unknown>,
  ) => Promise<ActionResult>;
  adminDeleteStudent: (studentRecordId: string) => Promise<ActionResult>;
  adminDeleteAdmin: (adminId: string) => Promise<ActionResult>;
  adminGenerateStudentResetCode: (
    studentRecordId: string,
  ) => Promise<{ok: boolean; message: string; code?: string; studentId?: string; expiresAt?: string}>;
  adminCreateInvite: (
    label: string,
  ) => Promise<{ok: boolean; message: string; inviteCode?: string}>;
  adminCreateAssignment: (payload: {
    code: string;
    weekNumber: number;
    title: string;
    description: string;
    deliverables: string;
    dueLabel: string;
  }) => Promise<ActionResult>;
  adminGradeAssignment: (
    submissionId: string,
    score: number,
    instructorFeedback: string,
  ) => Promise<ActionResult>;
  adminGradeExam: (
    examId: string,
    objectiveScore: number,
    writtenScore: number,
    instructorFeedback: string,
  ) => Promise<ActionResult>;
  adminCreateCourse: (payload: {
    code: string;
    title: string;
    category: string;
    durationWeeks: number;
    feeNaira: number;
    summary: string;
  }) => Promise<ActionResult>;
  adminDeleteCourse: (id: string) => Promise<ActionResult>;
  adminCreateSchedule: (payload: {
    dateLabel: string;
    title: string;
    programmeTrack: string;
    venue: string;
    instructor: string;
  }) => Promise<ActionResult>;
  adminDeleteSchedule: (id: string) => Promise<ActionResult>;
  adminCreateInstructor: (payload: {
    fullName: string;
    specialty: string;
    email: string;
    phone: string;
    assignedTracks: string[];
  }) => Promise<ActionResult>;
  adminUpdateInstructor: (
    id: string,
    payload: {assignedTracks?: string[]; active?: boolean; specialty?: string},
  ) => Promise<ActionResult>;
  adminDeleteInstructor: (id: string) => Promise<ActionResult>;
  adminTestWebhook: () => Promise<ActionResult>;
}

const AcademyPortalContext = createContext<AcademyPortalContextValue | null>(null);

export const AcademyPortalProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  // Held strictly in React memory (never persisted to localStorage/sessionStorage)
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AcademyPortalUser | null>(null);

  // Student state
  const [studentData, setStudentData] = useState<StudentProfile | null>(null);
  const [studentLogs, setStudentLogs] = useState<LoginLogEntry[]>([]);
  const [customAssignments, setCustomAssignments] = useState<AcademyAssignmentItem[]>([]);
  const [studentAssignmentSubmissions, setStudentAssignmentSubmissions] = useState<
    AssignmentSubmissionItem[]
  >([]);
  const [studentExamSubmission, setStudentExamSubmission] = useState<ExamSubmissionItem | null>(
    null,
  );
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Admin state
  const [allStudents, setAllStudents] = useState<StudentProfile[]>([]);
  const [allLogs, setAllLogs] = useState<LoginLogEntry[]>([]);
  const [allSubmissions, setAllSubmissions] = useState<AdminSubmissionItem[]>([]);
  const [adminAssignmentSubmissions, setAdminAssignmentSubmissions] = useState<
    AssignmentSubmissionItem[]
  >([]);
  const [adminExamSubmissions, setAdminExamSubmissions] = useState<ExamSubmissionItem[]>([]);
  const [allAdmins, setAllAdmins] = useState<AdminSummary[]>([]);
  const [adminInvites, setAdminInvites] = useState<AdminInviteSummary[]>([]);
  const [customCourses, setCustomCourses] = useState<AcademyCourseRecord[]>([]);
  const [academySchedules, setAcademySchedules] = useState<AcademyScheduleRecord[]>([]);
  const [academyInstructors, setAcademyInstructors] = useState<AcademyInstructorRecord[]>([]);

  const setStudentSession = useCallback((token: string, user: AcademyPortalUser) => {
    setSessionToken(token);
    setCurrentUser(user);
  }, []);

  const setAdminSession = useCallback((token: string, user: AcademyPortalUser) => {
    setSessionToken(token);
    setCurrentUser(user);
  }, []);

  const fetchStudentDashboard = useCallback(async (token: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/portal/student/me', {
        headers: {Authorization: `Bearer ${token}`},
      });
      if (!res.ok) return false;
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
      return true;
    } catch {
      return false;
    }
  }, []);

  const fetchAdminOverview = useCallback(
    async (explicitToken?: string): Promise<boolean> => {
      const token = explicitToken || sessionToken;
      if (!token) return false;
      try {
        const res = await fetch('/api/portal/admin/overview', {
          headers: {Authorization: `Bearer ${token}`},
        });
        if (!res.ok) return false;
        const data = await res.json();
        setAllStudents(data.students || []);
        setAllLogs(data.loginLogs || []);
        setAllSubmissions(data.submissions || []);
        setCustomAssignments(data.customAssignments || []);
        setAdminAssignmentSubmissions(data.assignmentSubmissions || []);
        setAdminExamSubmissions(data.examSubmissions || []);
        setAllAdmins(data.admins || []);
        setAdminInvites(data.adminInvites || []);
        setCustomCourses(data.customCourses || []);
        setAcademySchedules(data.academySchedules || []);
        setAcademyInstructors(data.academyInstructors || []);
        return true;
      } catch {
        return false;
      }
    },
    [sessionToken],
  );

  const signOutPortal = useCallback(async () => {
    await firebaseSignOut(auth).catch(() => undefined);
    setSessionToken(null);
    setCurrentUser(null);
    setStudentData(null);
    setStudentLogs([]);
    setCustomAssignments([]);
    setStudentAssignmentSubmissions([]);
    setStudentExamSubmission(null);
    setNoteDrafts({});
    setAllStudents([]);
    setAllLogs([]);
    setAllSubmissions([]);
    setAdminAssignmentSubmissions([]);
    setAdminExamSubmissions([]);
    setAllAdmins([]);
    setAdminInvites([]);
    setCustomCourses([]);
    setAcademySchedules([]);
    setAcademyInstructors([]);
  }, []);

  // ---------------- STUDENT ACTIONS ----------------

  const updateModule = useCallback(
    async (
      moduleId: string,
      status: StudentModule['status'],
      studentNote?: string,
    ): Promise<ActionResult> => {
      if (!sessionToken || !currentUser) {
        return {ok: false, message: 'Session expired. Please sign in again.'};
      }
      try {
        const res = await fetch(`/api/portal/student/modules/${encodeURIComponent(moduleId)}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessionToken}`,
          },
          body: JSON.stringify({status, studentNote}),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not update module progress.'};
        setStudentData(data.student);
        return {ok: true, message: 'Module progress saved.'};
      } catch {
        return {ok: false, message: 'Network error while saving module progress.'};
      }
    },
    [sessionToken, currentUser],
  );

  const uploadPassport = useCallback(
    async (file: File): Promise<ActionResult> => {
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
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Unable to upload passport photograph.'};
        if (data.student) setStudentData(data.student);
        return {ok: true, message: 'Passport photograph uploaded and attached to your ID Card.'};
      } catch {
        return {ok: false, message: 'Network error while uploading passport photograph.'};
      }
    },
    [currentUser, sessionToken],
  );

  const submitPayment = useCallback(
    async (params: {
      paymentMethod: PaymentMethod;
      paymentReference: string;
      receiptFile: File | null;
    }): Promise<ActionResult> => {
      if (!currentUser) return {ok: false, message: 'Please sign in first.'};
      const token = await getActivePortalBearerToken(currentUser.backend, sessionToken);
      if (!token) return {ok: false, message: 'Session expired. Please sign in again.'};
      try {
        const fd = new FormData();
        fd.append('paymentMethod', params.paymentMethod);
        fd.append('paymentReference', params.paymentReference);
        if (params.receiptFile) fd.append('receipt', params.receiptFile);
        const res = await fetch('/api/portal/student/payment', {
          method: 'POST',
          headers: {Authorization: `Bearer ${token}`},
          body: fd,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Unable to submit payment proof.'};
        if (data.student) setStudentData(data.student);
        return {
          ok: true,
          message:
            'Payment proof submitted. The Finance / Admin office will verify your transfer and issue your official receipt.',
        };
      } catch {
        return {ok: false, message: 'Network error while submitting payment proof.'};
      }
    },
    [currentUser, sessionToken],
  );

  const submitAssignment = useCallback(
    async (params: {
      assignment: AcademyAssignmentItem;
      responseText: string;
      attachmentFile: File | null;
      attachmentName: string;
      attachmentUrl: string;
    }): Promise<ActionResult> => {
      if (!sessionToken || !currentUser || !studentData) {
        return {ok: false, message: 'Session expired. Please sign in again.'};
      }
      const formData = new FormData();
      formData.append('assignmentCode', params.assignment.code);
      formData.append('assignmentTitle', params.assignment.title);
      formData.append('weekNumber', String(params.assignment.weekNumber));
      formData.append('responseText', params.responseText);
      if (params.attachmentUrl.trim()) formData.append('attachmentUrl', params.attachmentUrl.trim());
      if (params.attachmentName.trim()) formData.append('attachmentName', params.attachmentName.trim());
      if (params.attachmentFile) formData.append('attachment', params.attachmentFile);

      try {
        const res = await fetch('/api/portal/student/assignments/submit', {
          method: 'POST',
          headers: {Authorization: `Bearer ${sessionToken}`},
          body: formData,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not submit assignment.'};
        await fetchStudentDashboard(sessionToken);
        return {ok: true, message: `Assignment ${params.assignment.code} submitted successfully.`};
      } catch {
        return {ok: false, message: 'Network error while submitting assignment.'};
      }
    },
    [sessionToken, currentUser, studentData, fetchStudentDashboard],
  );

  const submitExam = useCallback(
    async (params: {answers: string[]; writtenResponse: string}): Promise<ActionResult> => {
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
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not submit Final Examination.'};
        await fetchStudentDashboard(sessionToken);
        return {
          ok: true,
          message:
            'Final Examination recorded. Official results will appear once the examiner completes marking.',
        };
      } catch {
        return {ok: false, message: 'Network error while submitting examination.'};
      }
    },
    [sessionToken, currentUser, studentData, fetchStudentDashboard],
  );

  const submitAdmissionApplication = useCallback(
    async (params: {
      highestQualification: string;
      emergencyContact: string;
      admissionStatement: string;
    }): Promise<ActionResult> => {
      if (!sessionToken || !currentUser) return {ok: false, message: 'Session expired. Please sign in again.'};
      try {
        const res = await fetch('/api/portal/student/admission/apply', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessionToken}`,
          },
          body: JSON.stringify(params),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Unable to submit admission details.'};
        if (data.student) setStudentData(data.student);
        return {ok: true, message: 'Admission application saved and logged for Admission Officer review.'};
      } catch {
        return {ok: false, message: 'Network error while submitting admission details.'};
      }
    },
    [sessionToken, currentUser],
  );

  const uploadAdmissionDocument = useCallback(
    async (params: {docType: string; file: File}): Promise<ActionResult> => {
      if (!sessionToken || !currentUser) return {ok: false, message: 'Session expired. Please sign in again.'};
      try {
        const fd = new FormData();
        fd.append('docType', params.docType);
        fd.append('document', params.file);
        const res = await fetch('/api/portal/student/admission/documents', {
          method: 'POST',
          headers: {Authorization: `Bearer ${sessionToken}`},
          body: fd,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Unable to upload document.'};
        if (data.student) setStudentData(data.student);
        return {ok: true, message: `${params.docType} uploaded to your admission file.`};
      } catch {
        return {ok: false, message: 'Network error while uploading document.'};
      }
    },
    [sessionToken, currentUser],
  );

  const enrollInCourse = useCallback(
    async (title: string): Promise<ActionResult> => {
      if (!sessionToken || !currentUser) return {ok: false, message: 'Session expired. Please sign in again.'};
      try {
        const res = await fetch('/api/portal/student/courses/enroll', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessionToken}`,
          },
          body: JSON.stringify({title}),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Unable to register for course.'};
        if (data.student) setStudentData(data.student);
        return {ok: true, message: `Registered for ${title}.`};
      } catch {
        return {ok: false, message: 'Network error while registering for course.'};
      }
    },
    [sessionToken, currentUser],
  );

  const downloadProtectedFile = useCallback(
    async (url: string, filename: string): Promise<ActionResult> => {
      if (!currentUser) return {ok: false, message: 'Please sign in first.'};
      const token = await getActivePortalBearerToken(currentUser.backend, sessionToken);
      if (!token) return {ok: false, message: 'Session expired. Please sign in again.'};
      try {
        const res = await fetch(url, {headers: {Authorization: `Bearer ${token}`}});
        if (!res.ok) return {ok: false, message: 'Unable to download this file.'};
        const blob = await res.blob();
        const objUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(objUrl);
        return {ok: true, message: 'Download started.'};
      } catch {
        return {ok: false, message: 'Network error while downloading file.'};
      }
    },
    [currentUser, sessionToken],
  );

  // ---------------- ADMIN ACTIONS ----------------

  const adminCreateStudent = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      phone: string;
      programmeTrack: string;
      cohort: string;
      initialPassword: string;
      markPaid?: boolean;
    }): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch('/api/portal/admin/students', {
          method: 'POST',
          headers: {'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}`},
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not create student record.'};
        await fetchAdminOverview(sessionToken);
        return {ok: true, message: `Created student ${data.student.fullName} (${data.student.studentId}).`};
      } catch {
        return {ok: false, message: 'Network error creating student.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminUpdateStudent = useCallback(
    async (studentRecordId: string, payload: Record<string, unknown>): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch(
          `/api/portal/admin/students/${encodeURIComponent(studentRecordId)}`,
          {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}`},
            body: JSON.stringify(payload),
          },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not update student record.'};
        await fetchAdminOverview(sessionToken);
        return {ok: true, message: `Updated record for ${data.student.studentId}.`};
      } catch {
        return {ok: false, message: 'Network error updating student.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminDeleteStudent = useCallback(
    async (studentRecordId: string): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch(
          `/api/portal/admin/students/${encodeURIComponent(studentRecordId)}`,
          {
            method: 'DELETE',
            headers: {Authorization: `Bearer ${sessionToken}`},
          },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not delete student record.'};
        await fetchAdminOverview(sessionToken);
        return {
          ok: true,
          message: `Deleted student record ${data.studentId || studentRecordId}.`,
        };
      } catch {
        return {ok: false, message: 'Network error deleting student.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminDeleteAdmin = useCallback(
    async (adminId: string): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch(
          `/api/portal/admin/admins/${encodeURIComponent(adminId)}`,
          {
            method: 'DELETE',
            headers: {Authorization: `Bearer ${sessionToken}`},
          },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not remove administrator.'};
        await fetchAdminOverview(sessionToken);
        return {
          ok: true,
          message: `Removed administrator account ${data.email || adminId}.`,
        };
      } catch {
        return {ok: false, message: 'Network error removing administrator.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminGenerateStudentResetCode = useCallback(async (studentRecordId: string) => {
    if (!sessionToken) return {ok: false, message: 'Session expired.'};
    try {
      const res = await fetch(
        `/api/portal/admin/students/${encodeURIComponent(studentRecordId)}/reset-code`,
        {method: 'POST', headers: {Authorization: `Bearer ${sessionToken}`}},
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.resetCode) {
        return {ok: false, message: data.error || 'Unable to generate reset code.'};
      }
      await fetchAdminOverview(sessionToken);
      return {
        ok: true,
        message: `Generated 30-minute reset code for ${data.studentId || 'student'}.`,
        code: data.resetCode,
        studentId: data.studentId,
        expiresAt: data.expiresAt,
      };
    } catch {
      return {ok: false, message: 'Network error generating reset code.'};
    }
  }, [sessionToken, fetchAdminOverview]);

  const adminCreateInvite = useCallback(async (label: string) => {
    if (!sessionToken) return {ok: false, message: 'Session expired.'};
    try {
      const res = await fetch('/api/portal/admin/invites', {
        method: 'POST',
        headers: {'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}`},
        body: JSON.stringify({label: label.trim() || 'New Administrator Invite'}),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.inviteCode) {
        return {ok: false, message: data.error || 'Unable to generate invite code.'};
      }
      await fetchAdminOverview(sessionToken);
      return {ok: true, message: 'One-time admin invite code generated.', inviteCode: data.inviteCode};
    } catch {
      return {ok: false, message: 'Network error generating invite code.'};
    }
  }, [sessionToken, fetchAdminOverview]);

  const adminCreateAssignment = useCallback(
    async (payload: {
      code: string;
      weekNumber: number;
      title: string;
      description: string;
      deliverables: string;
      dueLabel: string;
    }): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch('/api/portal/admin/assignments', {
          method: 'POST',
          headers: {'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}`},
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not publish assignment.'};
        await fetchAdminOverview(sessionToken);
        return {ok: true, message: `Published assignment ${data.assignment.code}.`};
      } catch {
        return {ok: false, message: 'Network error publishing assignment.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminGradeAssignment = useCallback(
    async (submissionId: string, score: number, instructorFeedback: string): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch(
          `/api/portal/admin/assignment-submissions/${encodeURIComponent(submissionId)}`,
          {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}`},
            body: JSON.stringify({score, instructorFeedback}),
          },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Failed to save assignment grade.'};
        await fetchAdminOverview(sessionToken);
        return {
          ok: true,
          message: `Graded ${data.assignmentSubmission.assignmentCode} (${data.assignmentSubmission.score}%).`,
        };
      } catch {
        return {ok: false, message: 'Network error saving grade.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminGradeExam = useCallback(
    async (
      examId: string,
      objectiveScore: number,
      writtenScore: number,
      instructorFeedback: string,
    ): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch(
          `/api/portal/admin/exam-submissions/${encodeURIComponent(examId)}`,
          {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}`},
            body: JSON.stringify({objectiveScore, writtenScore, instructorFeedback}),
          },
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Failed to finalize exam score.'};
        await fetchAdminOverview(sessionToken);
        return {
          ok: true,
          message: `Finalized exam score: ${data.examSubmission.finalScore}% (${data.examSubmission.passed ? 'Passed' : 'Resit'}).`,
        };
      } catch {
        return {ok: false, message: 'Network error grading exam.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminCreateCourse = useCallback(
    async (payload: {
      code: string;
      title: string;
      category: string;
      durationWeeks: number;
      feeNaira: number;
      summary: string;
    }): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch('/api/portal/admin/courses', {
          method: 'POST',
          headers: {'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}`},
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not add course.'};
        await fetchAdminOverview(sessionToken);
        return {ok: true, message: `Added course ${data.course.code} · ${data.course.title}.`};
      } catch {
        return {ok: false, message: 'Network error adding course.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminDeleteCourse = useCallback(
    async (id: string): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch(`/api/portal/admin/courses/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: {Authorization: `Bearer ${sessionToken}`},
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not remove course.'};
        await fetchAdminOverview(sessionToken);
        return {ok: true, message: 'Course removed from custom catalogue.'};
      } catch {
        return {ok: false, message: 'Network error removing course.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminCreateSchedule = useCallback(
    async (payload: {
      dateLabel: string;
      title: string;
      programmeTrack: string;
      venue: string;
      instructor: string;
    }): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch('/api/portal/admin/schedules', {
          method: 'POST',
          headers: {'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}`},
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not add training session.'};
        await fetchAdminOverview(sessionToken);
        return {ok: true, message: `Added session "${data.schedule.title}" to matching timetables.`};
      } catch {
        return {ok: false, message: 'Network error adding schedule.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminDeleteSchedule = useCallback(
    async (id: string): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch(`/api/portal/admin/schedules/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: {Authorization: `Bearer ${sessionToken}`},
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not remove schedule.'};
        await fetchAdminOverview(sessionToken);
        return {ok: true, message: 'Training session removed.'};
      } catch {
        return {ok: false, message: 'Network error removing schedule.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminCreateInstructor = useCallback(
    async (payload: {
      fullName: string;
      specialty: string;
      email: string;
      phone: string;
      assignedTracks: string[];
    }): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch('/api/portal/admin/instructors', {
          method: 'POST',
          headers: {'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}`},
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not add instructor.'};
        await fetchAdminOverview(sessionToken);
        return {ok: true, message: `Added instructor ${data.instructor.fullName}.`};
      } catch {
        return {ok: false, message: 'Network error adding instructor.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminUpdateInstructor = useCallback(
    async (
      id: string,
      payload: {assignedTracks?: string[]; active?: boolean; specialty?: string},
    ): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch(`/api/portal/admin/instructors/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: {'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}`},
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not update instructor.'};
        await fetchAdminOverview(sessionToken);
        return {ok: true, message: `Updated assignments for ${data.instructor.fullName}.`};
      } catch {
        return {ok: false, message: 'Network error updating instructor.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminDeleteInstructor = useCallback(
    async (id: string): Promise<ActionResult> => {
      if (!sessionToken) return {ok: false, message: 'Session expired.'};
      try {
        const res = await fetch(`/api/portal/admin/instructors/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: {Authorization: `Bearer ${sessionToken}`},
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return {ok: false, message: data.error || 'Could not remove instructor.'};
        await fetchAdminOverview(sessionToken);
        return {ok: true, message: 'Instructor removed.'};
      } catch {
        return {ok: false, message: 'Network error removing instructor.'};
      }
    },
    [sessionToken, fetchAdminOverview],
  );

  const adminTestWebhook = useCallback(async (): Promise<ActionResult> => {
    if (!sessionToken) return {ok: false, message: 'Session expired.'};
    try {
      const res = await fetch('/api/portal/admin/webhook/test', {
        method: 'POST',
        headers: {Authorization: `Bearer ${sessionToken}`},
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return {ok: false, message: data.error || 'Webhook test failed.'};
      return {ok: true, message: 'Test notification delivered to your configured webhook.'};
    } catch {
      return {ok: false, message: 'Network error testing webhook.'};
    }
  }, [sessionToken]);

  const mergedAssignments = useMemo<AcademyAssignmentItem[]>(
    () => [...DEFAULT_ACADEMY_ASSIGNMENTS, ...customAssignments],
    [customAssignments],
  );

  const value: AcademyPortalContextValue = {
    sessionToken,
    currentUser,
    studentData,
    studentLogs,
    customAssignments,
    mergedAssignments,
    studentAssignmentSubmissions,
    studentExamSubmission,
    noteDrafts,
    setNoteDrafts,
    allStudents,
    allLogs,
    allSubmissions,
    adminAssignmentSubmissions,
    adminExamSubmissions,
    allAdmins,
    adminInvites,
    customCourses,
    academySchedules,
    academyInstructors,
    setStudentSession,
    setAdminSession,
    setStudentData,
    setCustomAssignments,
    fetchStudentDashboard,
    fetchAdminOverview,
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
  };

  return (
    <AcademyPortalContext.Provider value={value}>{children}</AcademyPortalContext.Provider>
  );
};

export function useAcademyPortal(): AcademyPortalContextValue {
  const ctx = useContext(AcademyPortalContext);
  if (!ctx) {
    throw new Error('useAcademyPortal must be used inside <AcademyPortalProvider>.');
  }
  return ctx;
}
