import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import type {NextFunction, Request, Response} from 'express';
import multer from 'multer';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const SUBMISSIONS_FILE = path.resolve(DATA_DIR, 'submissions.json');
const PORTAL_FILE = path.resolve(DATA_DIR, 'portal.json');

fs.mkdirSync(DATA_DIR, {recursive: true});
fs.mkdirSync(UPLOADS_DIR, {recursive: true});

const SESSION_SECRET =
  process.env.PORTAL_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface SubmissionRecord {
  id: string;
  type: 'contact' | 'assessment' | 'career' | 'store-order';
  receivedAt: string;
  payload: Record<string, unknown>;
}

interface StudentModule {
  id: string;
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

interface StudentRecord {
  id: string;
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
  certificateApproved?: boolean;
  certificateNumber?: string | null;
  certificateApprovedAt?: string | null;
  certificateApprovedBy?: string | null;
  passportUrl?: string | null;
  passportFilename?: string | null;
  passportStoredFilename?: string | null;
  passportUploadedAt?: string | null;
  courseFeeNaira?: number;
  paymentStatus?: 'Pending Payment' | 'Pending Verification' | 'Paid' | 'Rejected';
  paymentMethod?: 'Bank Transfer' | 'Online Checkout' | 'Corporate Invoice' | null;
  paymentReference?: string | null;
  paymentReceiptUrl?: string | null;
  paymentReceiptName?: string | null;
  paymentReceiptStoredFilename?: string | null;
  paymentSubmittedAt?: string | null;
  paymentVerifiedAt?: string | null;
  paymentVerifiedBy?: string | null;
  passwordHash: string;
  createdAt: string;
  lastLoginAt: string | null;
  modules: StudentModule[];
  schedule: StudentScheduleItem[];
}

interface AdminCredentialRecord {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  lastLoginAt: string | null;
}

interface LoginLogRecord {
  id: string;
  timestamp: string;
  role: 'student' | 'admin';
  userId: string;
  identifier: string;
  displayName: string;
  event: string;
  success: boolean;
  ipAddress: string;
}

interface AcademyAssignmentRecord {
  id: string;
  code: string;
  weekNumber: number;
  title: string;
  description: string;
  deliverables: string;
  dueLabel: string;
  maxScore: number;
  published: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface AssignmentSubmissionRecord {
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
  createdAt: string;
  updatedAt: string;
}

interface ExamSubmissionRecord {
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
  createdAt: string;
  updatedAt: string;
}

interface PortalStore {
  admin: AdminCredentialRecord | null;
  students: StudentRecord[];
  loginLogs: LoginLogRecord[];
  customAssignments: AcademyAssignmentRecord[];
  assignmentSubmissions: AssignmentSubmissionRecord[];
  examSubmissions: ExamSubmissionRecord[];
}

interface SessionTokenPayload {
  sub: string;
  role: 'student' | 'admin';
  email: string;
  name: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  auth?: SessionTokenPayload;
}

interface AnyPortalAuthPayload {
  sub: string;
  role: 'student' | 'admin';
  email: string;
  name: string;
  source: 'express' | 'firebase';
}

interface AnyAuthenticatedRequest extends AuthenticatedRequest {
  anyAuth?: AnyPortalAuthPayload;
}

const BOOTSTRAPPED_ADMIN_EMAIL = 'kareemkande001@gmail.com';
let FIREBASE_WEB_API_KEY = '';
try {
  const cfgPath = path.resolve(ROOT_DIR, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsedCfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as {apiKey?: string};
    FIREBASE_WEB_API_KEY = typeof parsedCfg.apiKey === 'string' ? parsedCfg.apiKey.trim() : '';
  }
} catch {
  FIREBASE_WEB_API_KEY = '';
}

const VALID_DEPARTMENTS = new Set([
  'Physical Security',
  'Electronic Security & Access Control',
  'Executive & Close Protection',
  'Escort Security Services',
  'Investigative Services',
  'Cybersecurity',
  'Place of Worship Security',
  'Institutions',
  'Worship & Institutions',
  'Event Security (Bouncers)',
  'Diplomatic Protocol',
  'Event Security & Diplomatic Protocol',
]);

const COURSE_TRACK_PRICING: Record<string, number> = {
  'Physical Security & Manned Guarding': 75000,
  'Executive Protection & VIP Close Protection': 150000,
  'Electronic Security & Control Room Operations': 110000,
  'Investigative & Risk Intelligence': 120000,
  'Cybersecurity Fundamentals for Security Officers': 130000,
  'Event Security (Bouncers) & Crowd Management': 95000,
  'Diplomatic Protocol & VIP Reception': 125000,
  'Event Security & Diplomatic Protocol': 125000,
  'Unarmed Combat Training': 110000,
  'Martial Arts Training (Karate, Kungfu, Taekwondo, Combat Jiu-Jitsu)': 135000,
  'Obstacle Training': 95000,
  'First Aid Training': 80000,
  'Fire Training': 85000,
};

function getCourseFeeNaira(track: string): number {
  return COURSE_TRACK_PRICING[track] ?? 95000;
}

const COURSE_TRACK_DURATION_WEEKS: Record<string, number> = {
  'Physical Security & Manned Guarding': 4,
  'Executive Protection & VIP Close Protection': 6,
  'Electronic Security & Control Room Operations': 4,
  'Investigative & Risk Intelligence': 4,
  'Cybersecurity Fundamentals for Security Officers': 6,
  'Event Security (Bouncers) & Crowd Management': 2,
  'Diplomatic Protocol & VIP Reception': 3,
  'Event Security & Diplomatic Protocol': 4,
  'Unarmed Combat Training': 2,
  'Obstacle Training': 1,
  'First Aid Training': 1,
  'Fire Training': 1,
  'Martial Arts Training (Karate, Kungfu, Taekwondo, Combat Jiu-Jitsu)': 12,
};

function getCourseDurationWeeks(track: string): number {
  return COURSE_TRACK_DURATION_WEEKS[track] ?? 4;
}

const STORE_SKU_PRICING: Record<string, {name: string; priceNaira: number}> = {
  'UMB-CAM-01': {name: 'Body-Worn HD Night-Vision Camera', priceNaira: 85000},
  'UMB-RAD-02': {name: 'Encrypted Two-Way Tactical Radio Pair', priceNaira: 120000},
  'UMB-CCT-03': {name: '4K IP Dome & Bullet CCTV Surveillance Kit', priceNaira: 195000},
  'UMB-DET-04': {name: 'Handheld Metal Detector & Flashlight Set', priceNaira: 55000},
  'UMB-FAK-05': {name: 'Tactical Trauma & First-Aid Response Kit', priceNaira: 38000},
  'UMB-ACC-06': {name: 'Biometric & RFID Access Control Terminal', priceNaira: 95000},
};

const VALID_STORE_BUYER_TYPES = new Set([
  'Client / Organisation',
  'UMBRA Staff',
  'General Public',
]);

const VALID_STORE_DELIVERY_METHODS = new Set([
  'Pickup at Abuja HQ (Area 10, Garki)',
  'Courier Delivery',
]);

const VALID_PAYMENT_METHODS = new Set(['Bank Transfer', 'Online Checkout', 'Corporate Invoice']);
const VALID_PAYMENT_STATUSES = new Set([
  'Pending Payment',
  'Pending Verification',
  'Paid',
  'Rejected',
]);

const VALID_CONTACT_METHODS = new Set(['Phone Call', 'Email', 'WhatsApp', 'In-Person Meeting']);

const ALLOWED_CV_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const ALLOWED_CV_MIMES = new Set([
  'application/pdf',
  'application/x-pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/octet-stream',
]);

const ALLOWED_ASSIGNMENT_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.txt', '.png', '.jpg', '.jpeg']);
const ALLOWED_ASSIGNMENT_MIMES = new Set([
  'application/pdf',
  'application/x-pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'image/png',
  'image/jpeg',
  'application/octet-stream',
]);

const ALLOWED_PASSPORT_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const ALLOWED_PASSPORT_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const ALLOWED_RECEIPT_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png', '.webp']);
const ALLOWED_RECEIPT_MIMES = new Set([
  'application/pdf',
  'application/x-pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

function safeOwnerTag(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || 'user';
}

// Authoritative answer key for UMB-EXAM-2026 kept strictly server-side
const SERVER_EXAM_ANSWER_KEY: readonly string[] = ['1', '0', '2', '1', '3', '1', '0', '1', '2', '1'];

const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 25;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

function cleanMultiline(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.length >= 7 && digits.length <= 15 && /^[+\d\s()-]+$/.test(phone);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signSessionToken(payload: Omit<SessionTokenPayload, 'exp'>): string {
  const fullPayload: SessionTokenPayload = {
    ...payload,
    exp: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
  };
  const body = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifySessionToken(token: string): SessionTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  if (!safeEqualStrings(sig, expectedSig)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionTokenPayload;
    if (!decoded.sub || !decoded.role || !decoded.exp || decoded.exp <= Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  const tempFile = path.resolve(DATA_DIR, `${path.basename(resolved)}.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempFile, resolved);
}

function readSubmissions(): SubmissionRecord[] {
  try {
    if (!fs.existsSync(SUBMISSIONS_FILE)) return [];
    const raw = fs.readFileSync(SUBMISSIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSubmission(record: SubmissionRecord): void {
  const existing = readSubmissions();
  existing.push(record);
  writeJsonAtomic(SUBMISSIONS_FILE, existing);
}

function readPortalStore(): PortalStore {
  try {
    if (!fs.existsSync(PORTAL_FILE)) {
      return {
        admin: null,
        students: [],
        loginLogs: [],
        customAssignments: [],
        assignmentSubmissions: [],
        examSubmissions: [],
      };
    }
    const raw = fs.readFileSync(PORTAL_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PortalStore>;
    return {
      admin: parsed.admin ?? null,
      students: Array.isArray(parsed.students) ? parsed.students : [],
      loginLogs: Array.isArray(parsed.loginLogs) ? parsed.loginLogs : [],
      customAssignments: Array.isArray(parsed.customAssignments) ? parsed.customAssignments : [],
      assignmentSubmissions: Array.isArray(parsed.assignmentSubmissions)
        ? parsed.assignmentSubmissions
        : [],
      examSubmissions: Array.isArray(parsed.examSubmissions) ? parsed.examSubmissions : [],
    };
  } catch {
    return {
      admin: null,
      students: [],
      loginLogs: [],
      customAssignments: [],
      assignmentSubmissions: [],
      examSubmissions: [],
    };
  }
}

function savePortalStore(store: PortalStore): void {
  writeJsonAtomic(PORTAL_FILE, store);
}

function appendLoginLog(
  store: PortalStore,
  entry: Omit<LoginLogRecord, 'id' | 'timestamp'>,
): LoginLogRecord {
  const log: LoginLogRecord = {
    id: `LOG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  store.loginLogs.unshift(log);
  if (store.loginLogs.length > 500) {
    store.loginLogs = store.loginLogs.slice(0, 500);
  }
  return log;
}

function createStarterModules(track: string): StudentModule[] {
  return [
    {
      id: `mod-${crypto.randomBytes(3).toString('hex')}`,
      code: 'UMB-W1',
      title: 'Week 1: Private Security Ethics, Law & Human Rights',
      status: 'In Progress',
      score: null,
    },
    {
      id: `mod-${crypto.randomBytes(3).toString('hex')}`,
      code: 'UMB-W2',
      title: `Week 2: ${track} — Core Operational Procedures`,
      status: 'Not Started',
      score: null,
    },
    {
      id: `mod-${crypto.randomBytes(3).toString('hex')}`,
      code: 'UMB-W3',
      title: 'Week 3: Observation, Access Control & Incident Reporting',
      status: 'Not Started',
      score: null,
    },
    {
      id: `mod-${crypto.randomBytes(3).toString('hex')}`,
      code: 'UMB-W4',
      title: 'Week 4: Emergency Response, Capstone Drills & Evaluation',
      status: 'Not Started',
      score: null,
    },
  ];
}

function createStarterSchedule(track: string): StudentScheduleItem[] {
  return [
    {
      id: 'sch-1',
      dateLabel: 'Week 1 · Mon–Fri · 09:00 WAT',
      title: `${track} Orientation, Ethics & Post Orders`,
      venue: 'Area 10 Briefing Room A, Garki, Abuja',
      instructor: 'Operations Lead Instructor',
    },
    {
      id: 'sch-2',
      dateLabel: 'Week 2 · Mon–Fri · 09:00 WAT',
      title: 'Core Field Operations, Patrols & Radio Protocol',
      venue: 'Operations Simulation Suite, Abuja',
      instructor: 'Senior Field Supervisor',
    },
    {
      id: 'sch-3',
      dateLabel: 'Week 3 · Mon–Fri · 09:00 WAT',
      title: 'SOC Surveillance, Access Verification & Incident Logs',
      venue: 'SOC Monitoring & Control Lab, Abuja',
      instructor: 'Electronic & Intelligence Lead',
    },
    {
      id: 'sch-4',
      dateLabel: 'Week 4 · Mon–Fri · 09:00 WAT',
      title: 'Emergency Drills & Final Evaluation',
      venue: 'Garki Operations Courtyard, Abuja',
      instructor: 'Assessment Panel',
    },
  ];
}

function sanitizeStudentForClient(student: StudentRecord) {
  const {
    passwordHash: _hidden,
    passportStoredFilename: _hiddenPassport,
    paymentReceiptStoredFilename: _hiddenReceipt,
    ...rest
  } = student;
  return {
    ...rest,
    durationWeeks: rest.durationWeeks || getCourseDurationWeeks(rest.programmeTrack),
    certificateApproved: Boolean(rest.certificateApproved),
    certificateNumber: rest.certificateNumber ?? null,
    certificateApprovedAt: rest.certificateApprovedAt ?? null,
    certificateApprovedBy: rest.certificateApprovedBy ?? null,
    passportUrl: rest.passportUrl ?? null,
    passportFilename: rest.passportFilename ?? null,
    passportUploadedAt: rest.passportUploadedAt ?? null,
    courseFeeNaira:
      typeof rest.courseFeeNaira === 'number' && rest.courseFeeNaira > 0
        ? rest.courseFeeNaira
        : getCourseFeeNaira(rest.programmeTrack),
    paymentStatus: rest.paymentStatus ?? 'Pending Payment',
    paymentMethod: rest.paymentMethod ?? null,
    paymentReference: rest.paymentReference ?? null,
    paymentReceiptUrl: rest.paymentReceiptUrl ?? null,
    paymentReceiptName: rest.paymentReceiptName ?? null,
    paymentSubmittedAt: rest.paymentSubmittedAt ?? null,
    paymentVerifiedAt: rest.paymentVerifiedAt ?? null,
    paymentVerifiedBy: rest.paymentVerifiedBy ?? null,
  };
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function notifyWebhook(record: SubmissionRecord): Promise<void> {
  const webhookUrl = process.env.SUBMISSION_WEBHOOK_URL?.trim();
  if (!webhookUrl || !isSafeWebhookUrl(webhookUrl)) return;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        referenceId: record.id,
        type: record.type,
        receivedAt: record.receivedAt,
      }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Non-blocking notification failure does not drop persisted record
  }
}

const cvStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_CV_EXTENSIONS.has(ext) ? ext : '.pdf';
    cb(null, `cv_${Date.now()}_${crypto.randomUUID()}${safeExt}`);
  },
});

const uploadCv = multer({
  storage: cvStorage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_CV_EXTENSIONS.has(ext) || !ALLOWED_CV_MIMES.has(file.mimetype)) {
      cb(new Error('Unsupported file format. Please upload a PDF, DOC, or DOCX file.'));
      return;
    }
    cb(null, true);
  },
});

const assignmentStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_ASSIGNMENT_EXTENSIONS.has(ext) ? ext : '.pdf';
    cb(null, `asg_${Date.now()}_${crypto.randomUUID()}${safeExt}`);
  },
});

const uploadAssignmentFile = multer({
  storage: assignmentStorage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_ASSIGNMENT_EXTENSIONS.has(ext) || !ALLOWED_ASSIGNMENT_MIMES.has(file.mimetype)) {
      cb(new Error('Unsupported file format. Upload PDF, DOC, DOCX, TXT, PNG, or JPG (max 5 MB).'));
      return;
    }
    cb(null, true);
  },
});

const passportStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_PASSPORT_EXTENSIONS.has(ext) ? ext : '.jpg';
    const anyReq = req as AnyAuthenticatedRequest;
    const ownerTag = safeOwnerTag(anyReq.anyAuth?.sub || 'reg');
    cb(null, `passport_${ownerTag}_${Date.now()}_${crypto.randomUUID()}${safeExt}`);
  },
});

const uploadPassportFile = multer({
  storage: passportStorage,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_PASSPORT_EXTENSIONS.has(ext) || !ALLOWED_PASSPORT_MIMES.has(file.mimetype)) {
      cb(new Error('Unsupported passport format. Upload a JPEG, PNG, or WEBP photograph (max 2 MB).'));
      return;
    }
    cb(null, true);
  },
});

const receiptStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_RECEIPT_EXTENSIONS.has(ext) ? ext : '.pdf';
    const anyReq = req as AnyAuthenticatedRequest;
    const ownerTag = safeOwnerTag(anyReq.anyAuth?.sub || 'pay');
    cb(null, `receipt_${ownerTag}_${Date.now()}_${crypto.randomUUID()}${safeExt}`);
  },
});

const uploadReceiptFile = multer({
  storage: receiptStorage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_RECEIPT_EXTENSIONS.has(ext) || !ALLOWED_RECEIPT_MIMES.has(file.mimetype)) {
      cb(new Error('Unsupported receipt format. Upload PDF, JPG, PNG, or WEBP (max 5 MB).'));
      return;
    }
    cb(null, true);
  },
});

function removeUploadIfSafe(filePath?: string): void {
  if (!filePath) return;
  const resolved = path.resolve(filePath);
  if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
  }
}

function isSafeAttachmentUrl(rawUrl: string): boolean {
  if (!rawUrl) return true;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function rateLimitGuard(req: Request, res: Response, next: NextFunction): void {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    res.status(429).json({
      error: 'Too many requests from this network. Please wait a few minutes before trying again.',
    });
    return;
  }
  next();
}

function requirePortalAuth(allowedRole?: 'student' | 'admin') {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({error: 'Authentication required. Please sign in to the portal.'});
      return;
    }
    const token = authHeader.slice(7).trim();
    const payload = verifySessionToken(token);
    if (!payload) {
      res.status(401).json({error: 'Session expired or invalid. Please sign in again.'});
      return;
    }
    if (allowedRole && payload.role !== allowedRole) {
      res.status(403).json({error: 'Access denied for this portal role.'});
      return;
    }
    req.auth = payload;
    next();
  };
}

async function verifyFirebaseIdToken(idToken: string): Promise<AnyPortalAuthPayload | null> {
  if (!FIREBASE_WEB_API_KEY || idToken.length < 40) return null;
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({idToken}),
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
        displayName?: string;
      }>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user.email) return null;
    const lowerEmail = user.email.toLowerCase();
    const isAdminUser = user.emailVerified === true && lowerEmail === BOOTSTRAPPED_ADMIN_EMAIL;
    return {
      sub: user.localId,
      role: isAdminUser ? 'admin' : 'student',
      email: lowerEmail,
      name: user.displayName || lowerEmail.split('@')[0],
      source: 'firebase',
    };
  } catch {
    return null;
  }
}

function requireAnyPortalAuth() {
  return async (req: AnyAuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({error: 'Authentication required. Please sign in to the portal.'});
      return;
    }
    const token = authHeader.slice(7).trim();
    const expressPayload = verifySessionToken(token);
    if (expressPayload) {
      req.auth = expressPayload;
      req.anyAuth = {...expressPayload, source: 'express'};
      next();
      return;
    }
    const firebasePayload = await verifyFirebaseIdToken(token);
    if (firebasePayload) {
      req.anyAuth = firebasePayload;
      next();
      return;
    }
    res.status(401).json({error: 'Session expired or invalid. Please sign in again.'});
  };
}

function isStudentUnlocked(student: StudentRecord): boolean {
  return Boolean(student.passportUrl) && student.paymentStatus === 'Paid';
}

function makeRefId(prefix: string): string {
  return `${prefix}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '1mb'}));

  const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 92" fill="none"><path d="M40 4L73 15V44C73 64.5 58.6 80.7 40 88C21.4 80.7 7 64.5 7 44V15L40 4Z" fill="#171C2B" stroke="#C6A66B" stroke-width="4"/><path d="M17 28C23 27 30 29 35 34L32 40C26 37 21 36 17 36V28Z" fill="#FFFFFF"/><path d="M63 28C57 27 50 29 45 34L48 40C54 37 59 36 63 36V28Z" fill="#FFFFFF"/><path d="M35 48V56C35 59 37 61 40 62.5C43 61 45 59 45 56V48" stroke="#C6A66B" stroke-width="3"/></svg>`;

  app.get(['/favicon.svg', '/favicon.ico'], (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.status(200).send(FAVICON_SVG);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({status: 'ok'});
  });

  // =========================================================================
  // STUDENT & ADMIN PORTAL ROUTES
  // =========================================================================

  app.get('/api/portal/status', (_req: Request, res: Response) => {
    const store = readPortalStore();
    const envPasscodeActive = Boolean(process.env.PORTAL_ADMIN_PASSCODE?.trim());
    res.json({
      adminConfigured: envPasscodeActive || Boolean(store.admin),
      envPasscodeActive,
      studentCount: store.students.length,
    });
  });

  // First-run admin setup when PORTAL_ADMIN_PASSCODE is unset and no admin exists yet
  app.post('/api/portal/admin/bootstrap', rateLimitGuard, (req: Request, res: Response) => {
    const envPasscode = process.env.PORTAL_ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(403).json({
        error: 'An administrator passcode is configured in server secrets. Please use Admin Sign-In.',
      });
      return;
    }

    const store = readPortalStore();
    if (store.admin) {
      res.status(409).json({
        error: 'Administrator account has already been claimed. Please use Admin Sign-In.',
      });
      return;
    }

    const fullName = cleanString(req.body?.fullName, 120);
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2) {
      res.status(400).json({error: 'Please enter the administrator full name.'});
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({error: 'Please enter a valid administrator email address.'});
      return;
    }
    if (password.length < 8) {
      res.status(400).json({error: 'Administrator password must be at least 8 characters.'});
      return;
    }

    const adminRecord: AdminCredentialRecord = {
      id: 'ADMIN-001',
      fullName,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    store.admin = adminRecord;
    appendLoginLog(store, {
      role: 'admin',
      userId: adminRecord.id,
      identifier: adminRecord.email,
      displayName: adminRecord.fullName,
      event: 'Admin Account Claimed & Signed In',
      success: true,
      ipAddress: getClientIp(req),
    });
    savePortalStore(store);

    const token = signSessionToken({
      sub: adminRecord.id,
      role: 'admin',
      email: adminRecord.email,
      name: adminRecord.fullName,
    });

    res.status(201).json({
      token,
      user: {
        id: adminRecord.id,
        role: 'admin',
        fullName: adminRecord.fullName,
        email: adminRecord.email,
      },
    });
  });

  // Student self-registration (supports multipart/form-data with passport photo or JSON)
  app.post('/api/portal/student/register', rateLimitGuard, (req: Request, res: Response) => {
    const handleRegister = (uploadErr?: unknown) => {
      if (uploadErr) {
        removeUploadIfSafe(req.file?.path);
        res.status(400).json({
          error:
            uploadErr instanceof Error ? uploadErr.message : 'Unable to upload passport photograph.',
        });
        return;
      }

      const honeypot = cleanString(req.body?.website_honeypot, 100);
      if (honeypot) {
        removeUploadIfSafe(req.file?.path);
        res.status(400).json({error: 'Registration rejected by spam filter.'});
        return;
      }

      const fullName = cleanString(req.body?.fullName, 120);
      const email = cleanString(req.body?.email, 160).toLowerCase();
      const phone = cleanString(req.body?.phone, 32);
      const programmeTrack = cleanString(req.body?.programmeTrack, 120);
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (fullName.length < 2) {
        removeUploadIfSafe(req.file?.path);
        res.status(400).json({error: 'Please enter your full name.'});
        return;
      }
      if (!isValidEmail(email)) {
        removeUploadIfSafe(req.file?.path);
        res.status(400).json({error: 'Please enter a valid email address.'});
        return;
      }
      if (!isValidPhone(phone)) {
        removeUploadIfSafe(req.file?.path);
        res.status(400).json({error: 'Please enter a valid phone number.'});
        return;
      }
      if (programmeTrack.length < 3) {
        removeUploadIfSafe(req.file?.path);
        res.status(400).json({error: 'Please select a programme track.'});
        return;
      }
      if (password.length < 8) {
        removeUploadIfSafe(req.file?.path);
        res.status(400).json({error: 'Password must be at least 8 characters long.'});
        return;
      }

      const store = readPortalStore();
      if (store.students.some((s) => s.email === email)) {
        removeUploadIfSafe(req.file?.path);
        res.status(409).json({
          error: 'An account with this email address already exists. Please use Student Login.',
        });
        return;
      }

      const now = new Date().toISOString();
      let passportUrl: string | null = null;
      let passportFilename: string | null = null;
      let passportStoredFilename: string | null = null;
      let passportUploadedAt: string | null = null;

      if (req.file) {
        const uploadedResolved = path.resolve(req.file.path);
        if (!uploadedResolved.startsWith(UPLOADS_DIR + path.sep)) {
          removeUploadIfSafe(req.file.path);
          res.status(400).json({error: 'Invalid passport storage path.'});
          return;
        }
        passportStoredFilename = req.file.filename;
        passportFilename = cleanString(req.file.originalname, 140) || req.file.filename;
        passportUrl = `/api/portal/students/passport/${encodeURIComponent(req.file.filename)}`;
        passportUploadedAt = now;
      }

      const seq = String(store.students.length + 1).padStart(3, '0');
      const courseFeeNaira = getCourseFeeNaira(programmeTrack);
      const student: StudentRecord = {
        id: `stu_${crypto.randomUUID()}`,
        studentId: `UMB-STU-2026-${seq}`,
        fullName,
        email,
        phone,
        programmeTrack,
        cohort: '2026 Cohort A',
        durationWeeks: getCourseDurationWeeks(programmeTrack),
        status: 'Active',
        clearanceStatus: 'Pending Review',
        attendancePercent: 100,
        certificateApproved: false,
        certificateNumber: null,
        certificateApprovedAt: null,
        certificateApprovedBy: null,
        passportUrl,
        passportFilename,
        passportStoredFilename,
        passportUploadedAt,
        courseFeeNaira,
        paymentStatus: 'Pending Payment',
        paymentMethod: null,
        paymentReference: null,
        paymentReceiptUrl: null,
        paymentReceiptName: null,
        paymentReceiptStoredFilename: null,
        paymentSubmittedAt: null,
        paymentVerifiedAt: null,
        paymentVerifiedBy: null,
        passwordHash: hashPassword(password),
        createdAt: now,
        lastLoginAt: now,
        modules: createStarterModules(programmeTrack),
        schedule: createStarterSchedule(programmeTrack),
      };

      store.students.push(student);
      appendLoginLog(store, {
        role: 'student',
        userId: student.id,
        identifier: `${student.studentId} (${student.email})`,
        displayName: student.fullName,
        event: passportUrl
          ? 'Student Registered with Passport (Awaiting Tuition Payment)'
          : 'Student Registered (Awaiting Passport & Tuition Payment)',
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);

      const token = signSessionToken({
        sub: student.id,
        role: 'student',
        email: student.email,
        name: student.fullName,
      });

      res.status(201).json({
        token,
        user: {
          id: student.id,
          role: 'student',
          studentId: student.studentId,
          fullName: student.fullName,
          email: student.email,
        },
        student: sanitizeStudentForClient(student),
      });
    };

    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) {
      uploadPassportFile.single('passport')(req, res, (err: unknown) => handleRegister(err));
    } else {
      handleRegister();
    }
  });

  // Upload or replace student passport photograph (Express student or Firebase Google student)
  app.post(
    '/api/portal/student/passport',
    rateLimitGuard,
    requireAnyPortalAuth(),
    (req: AnyAuthenticatedRequest, res: Response) => {
      uploadPassportFile.single('passport')(req, res, (uploadErr: unknown) => {
        if (uploadErr) {
          removeUploadIfSafe(req.file?.path);
          res.status(400).json({
            error:
              uploadErr instanceof Error ? uploadErr.message : 'Unable to upload passport photo.',
          });
          return;
        }
        if (!req.file) {
          res.status(400).json({error: 'Please select a JPEG, PNG, or WEBP passport photograph.'});
          return;
        }
        const uploadedResolved = path.resolve(req.file.path);
        if (!uploadedResolved.startsWith(UPLOADS_DIR + path.sep)) {
          removeUploadIfSafe(req.file.path);
          res.status(400).json({error: 'Invalid passport storage path.'});
          return;
        }

        const now = new Date().toISOString();
        const passportFilename = cleanString(req.file.originalname, 140) || req.file.filename;
        const passportUrl = `/api/portal/students/passport/${encodeURIComponent(req.file.filename)}`;

        if (req.anyAuth?.source === 'express' && req.anyAuth.role === 'student') {
          const store = readPortalStore();
          const student = store.students.find((s) => s.id === req.anyAuth?.sub);
          if (!student) {
            removeUploadIfSafe(req.file.path);
            res.status(404).json({error: 'Student record not found.'});
            return;
          }
          if (student.passportStoredFilename) {
            removeUploadIfSafe(path.resolve(UPLOADS_DIR, student.passportStoredFilename));
          }
          student.passportStoredFilename = req.file.filename;
          student.passportFilename = passportFilename;
          student.passportUrl = passportUrl;
          student.passportUploadedAt = now;
          appendLoginLog(store, {
            role: 'student',
            userId: student.id,
            identifier: `${student.studentId} (${student.email})`,
            displayName: student.fullName,
            event: 'Uploaded Passport Photograph',
            success: true,
            ipAddress: getClientIp(req),
          });
          savePortalStore(store);
          res.status(200).json({
            passportUrl,
            passportFilename,
            passportUploadedAt: now,
            student: sanitizeStudentForClient(student),
          });
          return;
        }

        // Firebase-authenticated user persists returned metadata into Firestore
        res.status(200).json({
          passportUrl,
          passportFilename,
          passportUploadedAt: now,
        });
      });
    },
  );

  // Authenticated passport photo fetch (owning student or admin; supports Express or Firebase token)
  app.get(
    '/api/portal/students/passport/:filename',
    requireAnyPortalAuth(),
    (req: AnyAuthenticatedRequest, res: Response) => {
      const rawFilename = cleanString(req.params.filename, 180);
      if (!/^passport_[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i.test(rawFilename)) {
        res.status(400).json({error: 'Invalid passport filename.'});
        return;
      }
      const resolvedPath = path.resolve(UPLOADS_DIR, rawFilename);
      if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
        res.status(404).json({error: 'Passport photograph not found.'});
        return;
      }

      const authInfo = req.anyAuth!;
      let authorized = authInfo.role === 'admin';
      if (!authorized) {
        const ownerPrefix = `passport_${safeOwnerTag(authInfo.sub)}_`;
        if (rawFilename.startsWith(ownerPrefix)) {
          authorized = true;
        } else if (authInfo.source === 'express') {
          const store = readPortalStore();
          authorized = store.students.some(
            (s) => s.id === authInfo.sub && s.passportStoredFilename === rawFilename,
          );
        }
      }

      if (!authorized) {
        res.status(403).json({error: 'You are not authorised to view this passport photograph.'});
        return;
      }

      res.setHeader('Cache-Control', 'private, max-age=300');
      res.sendFile(resolvedPath);
    },
  );

  // Student submits course tuition payment reference & optional receipt proof
  app.post(
    '/api/portal/student/payment',
    rateLimitGuard,
    requireAnyPortalAuth(),
    (req: AnyAuthenticatedRequest, res: Response) => {
      const handlePayment = (uploadErr?: unknown) => {
        if (uploadErr) {
          removeUploadIfSafe(req.file?.path);
          res.status(400).json({
            error:
              uploadErr instanceof Error ? uploadErr.message : 'Unable to upload payment receipt.',
          });
          return;
        }

        const paymentMethod = cleanString(req.body?.paymentMethod, 40);
        const paymentReference = cleanString(req.body?.paymentReference, 120);
        if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
          removeUploadIfSafe(req.file?.path);
          res.status(400).json({
            error: 'Please select a valid payment method (Bank Transfer, Online Checkout, or Corporate Invoice).',
          });
          return;
        }
        if (paymentReference.length < 4) {
          removeUploadIfSafe(req.file?.path);
          res.status(400).json({
            error: 'Please enter a valid payment or transfer reference (minimum 4 characters).',
          });
          return;
        }

        const now = new Date().toISOString();
        let paymentReceiptUrl: string | null = null;
        let paymentReceiptName: string | null = null;
        let paymentReceiptStoredFilename: string | null = null;

        if (req.file) {
          const uploadedResolved = path.resolve(req.file.path);
          if (!uploadedResolved.startsWith(UPLOADS_DIR + path.sep)) {
            removeUploadIfSafe(req.file.path);
            res.status(400).json({error: 'Invalid receipt storage path.'});
            return;
          }
          paymentReceiptStoredFilename = req.file.filename;
          paymentReceiptName = cleanString(req.file.originalname, 180) || req.file.filename;
          paymentReceiptUrl = `/api/portal/students/receipt/${encodeURIComponent(req.file.filename)}`;
        }

        if (req.anyAuth?.source === 'express' && req.anyAuth.role === 'student') {
          const store = readPortalStore();
          const student = store.students.find((s) => s.id === req.anyAuth?.sub);
          if (!student) {
            removeUploadIfSafe(req.file?.path);
            res.status(404).json({error: 'Student record not found.'});
            return;
          }
          if (student.paymentStatus === 'Paid') {
            removeUploadIfSafe(req.file?.path);
            res.status(409).json({error: 'Course tuition payment has already been verified.'});
            return;
          }
          if (paymentReceiptStoredFilename && student.paymentReceiptStoredFilename) {
            removeUploadIfSafe(path.resolve(UPLOADS_DIR, student.paymentReceiptStoredFilename));
          }
          student.paymentStatus = 'Pending Verification';
          student.paymentMethod = paymentMethod as StudentRecord['paymentMethod'];
          student.paymentReference = paymentReference;
          if (paymentReceiptUrl) {
            student.paymentReceiptUrl = paymentReceiptUrl;
            student.paymentReceiptName = paymentReceiptName;
            student.paymentReceiptStoredFilename = paymentReceiptStoredFilename;
          }
          student.paymentSubmittedAt = now;
          student.paymentVerifiedAt = null;
          student.paymentVerifiedBy = null;

          appendLoginLog(store, {
            role: 'student',
            userId: student.id,
            identifier: `${student.studentId} (${student.email})`,
            displayName: student.fullName,
            event: `Submitted Tuition Payment Proof (${paymentMethod} · Ref: ${paymentReference})`,
            success: true,
            ipAddress: getClientIp(req),
          });
          savePortalStore(store);

          res.status(200).json({
            paymentMethod,
            paymentReference,
            paymentReceiptUrl: student.paymentReceiptUrl,
            paymentReceiptName: student.paymentReceiptName,
            paymentSubmittedAt: now,
            student: sanitizeStudentForClient(student),
          });
          return;
        }

        // Firebase-authenticated user writes returned proof fields to Firestore
        res.status(200).json({
          paymentMethod,
          paymentReference,
          paymentReceiptUrl,
          paymentReceiptName,
          paymentSubmittedAt: now,
        });
      };

      const contentType = req.headers['content-type'] || '';
      if (contentType.includes('multipart/form-data')) {
        uploadReceiptFile.single('receipt')(req, res, (err: unknown) => handlePayment(err));
      } else {
        handlePayment();
      }
    },
  );

  // Authenticated payment receipt fetch (owning student or admin; Express or Firebase token)
  app.get(
    '/api/portal/students/receipt/:filename',
    requireAnyPortalAuth(),
    (req: AnyAuthenticatedRequest, res: Response) => {
      const rawFilename = cleanString(req.params.filename, 180);
      if (!/^receipt_[a-zA-Z0-9._-]+\.(pdf|jpg|jpeg|png|webp)$/i.test(rawFilename)) {
        res.status(400).json({error: 'Invalid receipt filename.'});
        return;
      }
      const resolvedPath = path.resolve(UPLOADS_DIR, rawFilename);
      if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
        res.status(404).json({error: 'Payment receipt not found.'});
        return;
      }

      const authInfo = req.anyAuth!;
      let authorized = authInfo.role === 'admin';
      if (!authorized) {
        const ownerPrefix = `receipt_${safeOwnerTag(authInfo.sub)}_`;
        if (rawFilename.startsWith(ownerPrefix)) {
          authorized = true;
        } else if (authInfo.source === 'express') {
          const store = readPortalStore();
          authorized = store.students.some(
            (s) => s.id === authInfo.sub && s.paymentReceiptStoredFilename === rawFilename,
          );
        }
      }

      if (!authorized) {
        res.status(403).json({error: 'You are not authorised to download this payment receipt.'});
        return;
      }

      res.download(resolvedPath, rawFilename);
    },
  );

  // Student & Admin Login
  app.post('/api/portal/login', rateLimitGuard, (req: Request, res: Response) => {
    const role = req.body?.role === 'admin' ? 'admin' : req.body?.role === 'student' ? 'student' : null;
    const identifier = cleanString(req.body?.identifier, 160);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const ipAddress = getClientIp(req);

    if (!role) {
      res.status(400).json({error: 'Please select Student or Admin login.'});
      return;
    }
    if (!identifier || !password) {
      res.status(400).json({error: 'Please enter both your login identifier and password.'});
      return;
    }

    const store = readPortalStore();

    if (role === 'admin') {
      const envPasscode = process.env.PORTAL_ADMIN_PASSCODE?.trim();
      const lowerEmail = identifier.toLowerCase();

      if (envPasscode) {
        if (!isValidEmail(lowerEmail) || !safeEqualStrings(password, envPasscode)) {
          appendLoginLog(store, {
            role: 'admin',
            userId: 'ADMIN-ENV',
            identifier: lowerEmail || identifier,
            displayName: 'Administrator',
            event: 'Admin Login Failed',
            success: false,
            ipAddress,
          });
          savePortalStore(store);
          res.status(401).json({error: 'Invalid administrator email or passcode.'});
          return;
        }

        appendLoginLog(store, {
          role: 'admin',
          userId: 'ADMIN-ENV',
          identifier: lowerEmail,
          displayName: store.admin?.fullName || 'Portal Administrator',
          event: 'Admin Login Success',
          success: true,
          ipAddress,
        });
        savePortalStore(store);

        const token = signSessionToken({
          sub: 'ADMIN-ENV',
          role: 'admin',
          email: lowerEmail,
          name: store.admin?.fullName || 'Portal Administrator',
        });
        res.json({
          token,
          user: {
            id: 'ADMIN-ENV',
            role: 'admin',
            fullName: store.admin?.fullName || 'Portal Administrator',
            email: lowerEmail,
          },
        });
        return;
      }

      if (!store.admin) {
        res.status(400).json({error: 'Administrator account is not yet configured. Use First-Run Setup.'});
        return;
      }

      const emailMatches = store.admin.email === lowerEmail;
      const passwordMatches = verifyPassword(password, store.admin.passwordHash);
      if (!emailMatches || !passwordMatches) {
        appendLoginLog(store, {
          role: 'admin',
          userId: store.admin.id,
          identifier: lowerEmail,
          displayName: store.admin.fullName,
          event: 'Admin Login Failed',
          success: false,
          ipAddress,
        });
        savePortalStore(store);
        res.status(401).json({error: 'Invalid administrator email or password.'});
        return;
      }

      store.admin.lastLoginAt = new Date().toISOString();
      appendLoginLog(store, {
        role: 'admin',
        userId: store.admin.id,
        identifier: store.admin.email,
        displayName: store.admin.fullName,
        event: 'Admin Login Success',
        success: true,
        ipAddress,
      });
      savePortalStore(store);

      const token = signSessionToken({
        sub: store.admin.id,
        role: 'admin',
        email: store.admin.email,
        name: store.admin.fullName,
      });

      res.json({
        token,
        user: {
          id: store.admin.id,
          role: 'admin',
          fullName: store.admin.fullName,
          email: store.admin.email,
        },
      });
      return;
    }

    // Student login by Email or Student ID
    const normalized = identifier.toLowerCase();
    const student = store.students.find(
      (s) => s.email === normalized || s.studentId.toLowerCase() === normalized,
    );

    if (!student || !verifyPassword(password, student.passwordHash)) {
      appendLoginLog(store, {
        role: 'student',
        userId: student?.id || 'UNKNOWN',
        identifier: normalized,
        displayName: student?.fullName || 'Unregistered Identifier',
        event: 'Student Login Failed',
        success: false,
        ipAddress,
      });
      savePortalStore(store);
      res.status(401).json({error: 'Invalid Student ID/Email or password.'});
      return;
    }

    student.lastLoginAt = new Date().toISOString();
    appendLoginLog(store, {
      role: 'student',
      userId: student.id,
      identifier: `${student.studentId} (${student.email})`,
      displayName: student.fullName,
      event: 'Student Login Success',
      success: true,
      ipAddress,
    });
    savePortalStore(store);

    const token = signSessionToken({
      sub: student.id,
      role: 'student',
      email: student.email,
      name: student.fullName,
    });

    res.json({
      token,
      user: {
        id: student.id,
        role: 'student',
        studentId: student.studentId,
        fullName: student.fullName,
        email: student.email,
      },
      student: sanitizeStudentForClient(student),
    });
  });

  // Student Dashboard Data (self-only)
  app.get(
    '/api/portal/student/me',
    requirePortalAuth('student'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const student = store.students.find((s) => s.id === req.auth?.sub);
      if (!student) {
        res.status(404).json({error: 'Student record not found.'});
        return;
      }
      const myLogs = store.loginLogs.filter((log) => log.userId === student.id).slice(0, 20);
      const customAssignments = store.customAssignments.filter((a) => a.published);
      const assignmentSubmissions = store.assignmentSubmissions.filter(
        (sub) => sub.studentDocId === student.id,
      );
      const examSubmission =
        store.examSubmissions.find((ex) => ex.studentDocId === student.id) || null;
      res.json({
        student: sanitizeStudentForClient(student),
        loginLogs: myLogs,
        customAssignments,
        assignmentSubmissions,
        examSubmission,
      });
    },
  );

  // Student updates their own module progress or reflection note (gated on passport + payment)
  app.patch(
    '/api/portal/student/modules/:moduleId',
    requirePortalAuth('student'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const student = store.students.find((s) => s.id === req.auth?.sub);
      if (!student) {
        res.status(404).json({error: 'Student record not found.'});
        return;
      }
      if (!isStudentUnlocked(student)) {
        res.status(402).json({
          error:
            'Portal locked: please upload your passport photograph and await administrator confirmation of your course tuition payment.',
        });
        return;
      }

      const mod = student.modules.find((m) => m.id === req.params.moduleId);
      if (!mod) {
        res.status(404).json({error: 'Module not found.'});
        return;
      }

      const nextStatus = cleanString(req.body?.status, 30);
      if (nextStatus === 'Not Started' || nextStatus === 'In Progress' || nextStatus === 'Completed') {
        mod.status = nextStatus;
      }
      if (typeof req.body?.studentNote === 'string') {
        mod.studentNote = cleanMultiline(req.body.studentNote, 500);
      }

      savePortalStore(store);
      res.json({student: sanitizeStudentForClient(student)});
    },
  );

  // Admin Portal Overview (Students, Login Logs, Protected Submissions, Assignments & Exams)
  app.get(
    '/api/portal/admin/overview',
    requirePortalAuth('admin'),
    (_req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const submissions = readSubmissions();
      res.json({
        students: store.students.map(sanitizeStudentForClient),
        loginLogs: store.loginLogs.slice(0, 200),
        submissions: submissions.slice().reverse().slice(0, 100),
        customAssignments: store.customAssignments,
        assignmentSubmissions: store.assignmentSubmissions,
        examSubmissions: store.examSubmissions,
      });
    },
  );

  // Admin creates a new student with login details
  app.post(
    '/api/portal/admin/students',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const fullName = cleanString(req.body?.fullName, 120);
      const email = cleanString(req.body?.email, 160).toLowerCase();
      const phone = cleanString(req.body?.phone, 32);
      const programmeTrack = cleanString(req.body?.programmeTrack, 120);
      const cohort = cleanString(req.body?.cohort, 80) || '2026 Cohort A';
      const initialPassword = typeof req.body?.initialPassword === 'string' ? req.body.initialPassword : '';

      if (fullName.length < 2) {
        res.status(400).json({error: 'Student full name is required.'});
        return;
      }
      if (!isValidEmail(email)) {
        res.status(400).json({error: 'Valid student email address is required.'});
        return;
      }
      if (!isValidPhone(phone)) {
        res.status(400).json({error: 'Valid student phone number is required.'});
        return;
      }
      if (programmeTrack.length < 3) {
        res.status(400).json({error: 'Programme track is required.'});
        return;
      }
      if (initialPassword.length < 8) {
        res.status(400).json({error: 'Initial student password must be at least 8 characters.'});
        return;
      }

      const store = readPortalStore();
      if (store.students.some((s) => s.email === email)) {
        res.status(409).json({error: 'A student with this email address is already enrolled.'});
        return;
      }

      const seq = String(store.students.length + 1).padStart(3, '0');
      const now = new Date().toISOString();
      const markPaid = req.body?.markPaid === true;
      const student: StudentRecord = {
        id: `stu_${crypto.randomUUID()}`,
        studentId: `UMB-STU-2026-${seq}`,
        fullName,
        email,
        phone,
        programmeTrack,
        cohort,
        durationWeeks: getCourseDurationWeeks(programmeTrack),
        status: 'Active',
        clearanceStatus: markPaid ? 'Verified' : 'Pending Review',
        attendancePercent: 100,
        certificateApproved: false,
        certificateNumber: null,
        certificateApprovedAt: null,
        certificateApprovedBy: null,
        passportUrl: null,
        passportFilename: null,
        passportStoredFilename: null,
        passportUploadedAt: null,
        courseFeeNaira: getCourseFeeNaira(programmeTrack),
        paymentStatus: markPaid ? 'Paid' : 'Pending Payment',
        paymentMethod: markPaid ? 'Bank Transfer' : null,
        paymentReference: markPaid ? 'ADMIN-VERIFIED' : null,
        paymentReceiptUrl: null,
        paymentReceiptName: null,
        paymentReceiptStoredFilename: null,
        paymentSubmittedAt: markPaid ? now : null,
        paymentVerifiedAt: markPaid ? now : null,
        paymentVerifiedBy: markPaid ? req.auth?.name || req.auth?.email || 'Administrator' : null,
        passwordHash: hashPassword(initialPassword),
        createdAt: now,
        lastLoginAt: null,
        modules: createStarterModules(programmeTrack),
        schedule: createStarterSchedule(programmeTrack),
      };

      store.students.push(student);
      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Created Student Account (${student.studentId})`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);

      res.status(201).json({student: sanitizeStudentForClient(student)});
    },
  );

  // Admin updates student status, attendance, module scores, or resets password
  app.patch(
    '/api/portal/admin/students/:id',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const student = store.students.find((s) => s.id === req.params.id);
      if (!student) {
        res.status(404).json({error: 'Student record not found.'});
        return;
      }

      const status = cleanString(req.body?.status, 30);
      if (status === 'Active' || status === 'On Hold' || status === 'Completed') {
        student.status = status;
      }
      const clearance = cleanString(req.body?.clearanceStatus, 30);
      if (clearance === 'Verified' || clearance === 'Pending Review') {
        student.clearanceStatus = clearance;
      }
      if (typeof req.body?.attendancePercent === 'number') {
        const clamped = Math.max(0, Math.min(100, Math.round(req.body.attendancePercent)));
        student.attendancePercent = clamped;
      }
      if (typeof req.body?.resetPassword === 'string' && req.body.resetPassword.length >= 8) {
        student.passwordHash = hashPassword(req.body.resetPassword);
        appendLoginLog(store, {
          role: 'admin',
          userId: req.auth?.sub || 'ADMIN',
          identifier: req.auth?.email || 'admin',
          displayName: req.auth?.name || 'Administrator',
          event: `Reset Password for ${student.studentId}`,
          success: true,
          ipAddress: getClientIp(req),
        });
      }
      if (req.body?.moduleUpdate && typeof req.body.moduleUpdate === 'object') {
        const {moduleId, score, status: modStatus} = req.body.moduleUpdate as {
          moduleId?: string;
          score?: number | null;
          status?: string;
        };
        const mod = student.modules.find((m) => m.id === moduleId);
        if (mod) {
          if (modStatus === 'Not Started' || modStatus === 'In Progress' || modStatus === 'Completed') {
            mod.status = modStatus;
          }
          if (typeof score === 'number' && !Number.isNaN(score)) {
            mod.score = Math.max(0, Math.min(100, Math.round(score)));
          } else if (score === null) {
            mod.score = null;
          }
        }
      }

      if (typeof req.body?.courseFeeNaira === 'number' && !Number.isNaN(req.body.courseFeeNaira)) {
        const clampedFee = Math.max(10000, Math.min(5000000, Math.round(req.body.courseFeeNaira)));
        student.courseFeeNaira = clampedFee;
      }

      const nextPaymentStatus = cleanString(req.body?.paymentStatus, 32);
      if (nextPaymentStatus && VALID_PAYMENT_STATUSES.has(nextPaymentStatus)) {
        student.paymentStatus = nextPaymentStatus as StudentRecord['paymentStatus'];
        if (nextPaymentStatus === 'Paid' || nextPaymentStatus === 'Rejected') {
          student.paymentVerifiedAt = new Date().toISOString();
          student.paymentVerifiedBy = req.auth?.name || req.auth?.email || 'Academy Administrator';
          if (nextPaymentStatus === 'Paid' && student.clearanceStatus === 'Pending Review') {
            student.clearanceStatus = 'Verified';
          }
        } else if (nextPaymentStatus === 'Pending Payment') {
          student.paymentVerifiedAt = null;
          student.paymentVerifiedBy = null;
        }
        appendLoginLog(store, {
          role: 'admin',
          userId: req.auth?.sub || 'ADMIN',
          identifier: req.auth?.email || 'admin',
          displayName: req.auth?.name || 'Administrator',
          event: `Set Payment Status "${nextPaymentStatus}" for ${student.studentId}`,
          success: true,
          ipAddress: getClientIp(req),
        });
      }

      if (req.body?.certificateApproved === true) {
        if (student.paymentStatus !== 'Paid') {
          res.status(400).json({
            error: 'Certificates can only be approved after course tuition payment is verified as Paid.',
          });
          return;
        }
        const allModulesDone = student.modules.length > 0 && student.modules.every((m) => m.status === 'Completed');
        if (student.status !== 'Completed' && !allModulesDone) {
          res.status(400).json({
            error: 'Certificates can only be approved after the student completes the 4-week programme (status Completed or all 4 modules Completed).',
          });
          return;
        }
        student.status = 'Completed';
        student.certificateApproved = true;
        student.certificateNumber =
          student.certificateNumber ||
          `UMB-CERT-2026-${student.studentId.split('-').pop() || crypto.randomBytes(2).toString('hex').toUpperCase()}`;
        student.certificateApprovedAt = new Date().toISOString();
        student.certificateApprovedBy = req.auth?.name || req.auth?.email || 'Academy Administrator';
        appendLoginLog(store, {
          role: 'admin',
          userId: req.auth?.sub || 'ADMIN',
          identifier: req.auth?.email || 'admin',
          displayName: req.auth?.name || 'Administrator',
          event: `Approved Certificate (${student.certificateNumber}) for ${student.studentId}`,
          success: true,
          ipAddress: getClientIp(req),
        });
      } else if (req.body?.certificateApproved === false) {
        student.certificateApproved = false;
        student.certificateNumber = null;
        student.certificateApprovedAt = null;
        student.certificateApprovedBy = null;
        appendLoginLog(store, {
          role: 'admin',
          userId: req.auth?.sub || 'ADMIN',
          identifier: req.auth?.email || 'admin',
          displayName: req.auth?.name || 'Administrator',
          event: `Revoked Certificate Approval for ${student.studentId}`,
          success: true,
          ipAddress: getClientIp(req),
        });
      }

      savePortalStore(store);
      res.json({student: sanitizeStudentForClient(student)});
    },
  );

  // Student submits or updates an ungraded assignment (JSON or multipart file upload)
  app.post(
    '/api/portal/student/assignments/submit',
    requirePortalAuth('student'),
    (req: AuthenticatedRequest, res: Response) => {
      uploadAssignmentFile.single('attachment')(req, res, (uploadErr: unknown) => {
        const cleanupFile = () => {
          if (req.file?.path) {
            const resolved = path.resolve(req.file.path);
            if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
              fs.unlinkSync(resolved);
            }
          }
        };

        if (uploadErr) {
          res.status(400).json({
            error: uploadErr instanceof Error ? uploadErr.message : 'Unable to upload assignment file.',
          });
          return;
        }

        const store = readPortalStore();
        const student = store.students.find((s) => s.id === req.auth?.sub);
        if (!student) {
          cleanupFile();
          res.status(404).json({error: 'Student record not found.'});
          return;
        }
        if (!isStudentUnlocked(student)) {
          cleanupFile();
          res.status(402).json({
            error:
              'Portal locked: please upload your passport photograph and await administrator confirmation of your course tuition payment before submitting assignments.',
          });
          return;
        }

        const assignmentCode = cleanString(req.body?.assignmentCode, 32).toUpperCase();
        const assignmentTitle = cleanString(req.body?.assignmentTitle, 160);
        const weekNumRaw = Number(req.body?.weekNumber);
        const weekNumber = Number.isInteger(weekNumRaw) && weekNumRaw >= 1 && weekNumRaw <= 4 ? weekNumRaw : 1;
        const responseText = cleanMultiline(req.body?.responseText, 5000);
        const rawUrl = cleanString(req.body?.attachmentUrl, 500);

        if (assignmentCode.length < 3 || assignmentTitle.length < 3) {
          cleanupFile();
          res.status(400).json({error: 'Valid assignment code and title are required.'});
          return;
        }
        if (responseText.length < 10) {
          cleanupFile();
          res.status(400).json({
            error: 'Please enter a written assignment response (minimum 10 characters).',
          });
          return;
        }
        if (rawUrl && !isSafeAttachmentUrl(rawUrl)) {
          cleanupFile();
          res.status(400).json({error: 'Supporting link must begin with https://'});
          return;
        }

        const existingIndex = store.assignmentSubmissions.findIndex(
          (item) => item.studentDocId === student.id && item.assignmentCode === assignmentCode,
        );
        const existing = existingIndex >= 0 ? store.assignmentSubmissions[existingIndex] : null;
        if (existing && existing.status === 'Graded') {
          cleanupFile();
          res.status(409).json({
            error: 'This assignment has already been graded and locked by an instructor.',
          });
          return;
        }

        const now = new Date().toISOString();
        let attachmentName = existing?.attachmentName ?? null;
        let attachmentStoredFilename = existing?.attachmentStoredFilename ?? null;
        let attachmentUrl = rawUrl || existing?.attachmentUrl || null;

        if (req.file) {
          const uploadedResolved = path.resolve(req.file.path);
          if (!uploadedResolved.startsWith(UPLOADS_DIR + path.sep)) {
            cleanupFile();
            res.status(400).json({error: 'Invalid upload storage path.'});
            return;
          }
          // Replace previous uploaded file if student resubmits before grading
          if (existing?.attachmentStoredFilename) {
            const prevPath = path.resolve(UPLOADS_DIR, existing.attachmentStoredFilename);
            if (prevPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(prevPath)) {
              fs.unlinkSync(prevPath);
            }
          }
          attachmentStoredFilename = req.file.filename;
          attachmentName = cleanString(req.file.originalname, 180) || req.file.filename;
          attachmentUrl = `/api/portal/assignments/file/${encodeURIComponent(req.file.filename)}`;
        } else if (cleanString(req.body?.attachmentName, 180)) {
          attachmentName = cleanString(req.body?.attachmentName, 180);
        }

        const record: AssignmentSubmissionRecord = {
          id: existing?.id || `asg_${student.id}__${assignmentCode}`,
          studentDocId: student.id,
          uid: student.id,
          studentIdCode: student.studentId,
          studentName: student.fullName,
          assignmentCode,
          assignmentTitle,
          weekNumber,
          responseText,
          attachmentName,
          attachmentStoredFilename,
          attachmentUrl,
          status: 'Submitted',
          score: null,
          instructorFeedback: '',
          submittedAt: now,
          gradedAt: null,
          gradedBy: null,
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        };

        if (existingIndex >= 0) {
          store.assignmentSubmissions[existingIndex] = record;
        } else {
          store.assignmentSubmissions.unshift(record);
        }

        appendLoginLog(store, {
          role: 'student',
          userId: student.id,
          identifier: `${student.studentId} (${student.email})`,
          displayName: student.fullName,
          event: `Submitted Assignment ${assignmentCode} (Week ${weekNumber})`,
          success: true,
          ipAddress: getClientIp(req),
        });

        savePortalStore(store);
        res.status(existing ? 200 : 201).json({assignmentSubmission: record});
      });
    },
  );

  // Authenticated download of uploaded assignment files (owner student or admin only)
  app.get(
    '/api/portal/assignments/file/:filename',
    requirePortalAuth(),
    (req: AuthenticatedRequest, res: Response) => {
      const rawFilename = cleanString(req.params.filename, 180);
      if (!/^[a-zA-Z0-9._-]+$/.test(rawFilename)) {
        res.status(400).json({error: 'Invalid filename.'});
        return;
      }
      const resolvedPath = path.resolve(UPLOADS_DIR, rawFilename);
      if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
        res.status(404).json({error: 'Assignment attachment not found.'});
        return;
      }

      const store = readPortalStore();
      const isAuthorized =
        req.auth?.role === 'admin' ||
        store.assignmentSubmissions.some(
          (sub) =>
            sub.studentDocId === req.auth?.sub && sub.attachmentStoredFilename === rawFilename,
        );

      if (!isAuthorized) {
        res.status(403).json({error: 'You are not authorised to download this file.'});
        return;
      }

      res.download(resolvedPath, rawFilename);
    },
  );

  // Student submits the 4-Week Final Examination (single attempt; server computes objectiveScore)
  app.post(
    '/api/portal/student/exam/submit',
    requirePortalAuth('student'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const student = store.students.find((s) => s.id === req.auth?.sub);
      if (!student) {
        res.status(404).json({error: 'Student record not found.'});
        return;
      }
      if (!isStudentUnlocked(student)) {
        res.status(402).json({
          error:
            'Portal locked: please upload your passport photograph and await administrator confirmation of your course tuition payment before taking the final exam.',
        });
        return;
      }

      const alreadySubmitted = store.examSubmissions.find((ex) => ex.studentDocId === student.id);
      if (alreadySubmitted) {
        res.status(409).json({
          error: 'You have already submitted the Final Academy Examination.',
        });
        return;
      }

      const rawAnswers = req.body?.answers;
      if (
        !Array.isArray(rawAnswers) ||
        rawAnswers.length !== SERVER_EXAM_ANSWER_KEY.length ||
        !rawAnswers.every((ans) => typeof ans === 'string' && ['0', '1', '2', '3'].includes(ans))
      ) {
        res.status(400).json({
          error: `Please answer all ${SERVER_EXAM_ANSWER_KEY.length} objective questions before submitting.`,
        });
        return;
      }

      const writtenResponse = cleanMultiline(req.body?.writtenResponse, 4000);
      if (writtenResponse.length < 10) {
        res.status(400).json({
          error: 'Please complete Section B practical case response (minimum 10 characters).',
        });
        return;
      }

      let correctCount = 0;
      for (let i = 0; i < SERVER_EXAM_ANSWER_KEY.length; i++) {
        if (rawAnswers[i] === SERVER_EXAM_ANSWER_KEY[i]) {
          correctCount++;
        }
      }
      const objectiveScore = Math.round((correctCount / SERVER_EXAM_ANSWER_KEY.length) * 100);
      const now = new Date().toISOString();

      const examRecord: ExamSubmissionRecord = {
        id: `exam_${student.id}__UMB-EXAM-2026`,
        studentDocId: student.id,
        uid: student.id,
        studentIdCode: student.studentId,
        studentName: student.fullName,
        examCode: 'UMB-EXAM-2026',
        examTitle: 'Training Academy Final Examination',
        answers: rawAnswers,
        writtenResponse,
        status: 'Submitted',
        objectiveScore,
        writtenScore: null,
        finalScore: null,
        passed: false,
        instructorFeedback: '',
        submittedAt: now,
        gradedAt: null,
        gradedBy: null,
        createdAt: now,
        updatedAt: now,
      };

      store.examSubmissions.unshift(examRecord);
      appendLoginLog(store, {
        role: 'student',
        userId: student.id,
        identifier: `${student.studentId} (${student.email})`,
        displayName: student.fullName,
        event: `Submitted Final Exam UMB-EXAM-2026 (Objective: ${objectiveScore}%)`,
        success: true,
        ipAddress: getClientIp(req),
      });

      savePortalStore(store);
      res.status(201).json({examSubmission: examRecord});
    },
  );

  // Admin publishes a custom cohort assignment
  app.post(
    '/api/portal/admin/assignments',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const code = cleanString(req.body?.code, 32).toUpperCase();
      const weekNumRaw = Number(req.body?.weekNumber);
      const title = cleanString(req.body?.title, 160);
      const description = cleanMultiline(req.body?.description, 3000);
      const deliverables = cleanMultiline(req.body?.deliverables, 1000);
      const dueLabel = cleanString(req.body?.dueLabel, 120);

      if (code.length < 3) {
        res.status(400).json({error: 'Assignment code is required (min 3 chars).'});
        return;
      }
      if (!Number.isInteger(weekNumRaw) || weekNumRaw < 1 || weekNumRaw > 4) {
        res.status(400).json({error: 'Training week must be between 1 and 4.'});
        return;
      }
      if (title.length < 3 || description.length < 10 || deliverables.length < 5 || dueLabel.length < 3) {
        res.status(400).json({
          error: 'Please enter complete assignment title, brief, deliverables, and due date.',
        });
        return;
      }

      const store = readPortalStore();
      if (store.customAssignments.some((a) => a.code === code)) {
        res.status(409).json({error: 'An assignment with this code already exists.'});
        return;
      }

      const now = new Date().toISOString();
      const record: AcademyAssignmentRecord = {
        id: `asg-custom-${crypto.randomBytes(3).toString('hex')}`,
        code,
        weekNumber: weekNumRaw,
        title,
        description,
        deliverables,
        dueLabel,
        maxScore: 100,
        published: true,
        createdBy: req.auth?.email || req.auth?.name || 'Academy Admin',
        createdAt: now,
        updatedAt: now,
      };

      store.customAssignments.push(record);
      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Published Assignment ${record.code} (Week ${record.weekNumber})`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);

      res.status(201).json({assignment: record});
    },
  );

  // Admin grades a student's assignment submission
  app.patch(
    '/api/portal/admin/assignment-submissions/:id',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const submission = store.assignmentSubmissions.find((s) => s.id === req.params.id);
      if (!submission) {
        res.status(404).json({error: 'Assignment submission not found.'});
        return;
      }

      const rawScore = Number(req.body?.score);
      if (Number.isNaN(rawScore) || rawScore < 0 || rawScore > 100) {
        res.status(400).json({error: 'Please enter a valid assignment score between 0 and 100.'});
        return;
      }

      const now = new Date().toISOString();
      submission.score = Math.round(rawScore);
      submission.instructorFeedback = cleanMultiline(req.body?.instructorFeedback, 1000);
      submission.status = 'Graded';
      submission.gradedAt = now;
      submission.gradedBy = req.auth?.name || req.auth?.email || 'Academy Administrator';
      submission.updatedAt = now;

      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Graded Assignment ${submission.assignmentCode} for ${submission.studentIdCode} (${submission.score}%)`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);

      res.json({assignmentSubmission: submission});
    },
  );

  // Admin grades a student's final exam submission
  app.patch(
    '/api/portal/admin/exam-submissions/:id',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const exam = store.examSubmissions.find((ex) => ex.id === req.params.id);
      if (!exam) {
        res.status(404).json({error: 'Exam submission not found.'});
        return;
      }

      const rawObj =
        typeof req.body?.objectiveScore === 'number'
          ? req.body.objectiveScore
          : exam.objectiveScore;
      const rawWritten = Number(req.body?.writtenScore);
      if (
        rawObj === null ||
        Number.isNaN(rawObj) ||
        rawObj < 0 ||
        rawObj > 100 ||
        Number.isNaN(rawWritten) ||
        rawWritten < 0 ||
        rawWritten > 100
      ) {
        res.status(400).json({
          error: 'Valid Section A objective and Section B written scores (0–100) are required.',
        });
        return;
      }

      const objectiveScore = Math.round(rawObj);
      const writtenScore = Math.round(rawWritten);
      const finalScore = Math.round(objectiveScore * 0.6 + writtenScore * 0.4);
      const now = new Date().toISOString();

      exam.objectiveScore = objectiveScore;
      exam.writtenScore = writtenScore;
      exam.finalScore = finalScore;
      exam.passed = finalScore >= 70;
      exam.instructorFeedback = cleanMultiline(req.body?.instructorFeedback, 1000);
      exam.status = 'Graded';
      exam.gradedAt = now;
      exam.gradedBy = req.auth?.name || req.auth?.email || 'Academy Administrator';
      exam.updatedAt = now;

      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Graded Final Exam ${exam.examCode} for ${exam.studentIdCode} (${finalScore}% · ${exam.passed ? 'Passed' : 'Resit Required'})`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);

      res.json({examSubmission: exam});
    },
  );

  // =========================================================================
  // CORPORATE CONTACT, ASSESSMENT & CAREERS SUBMISSIONS
  // =========================================================================

  app.post('/api/contact', rateLimitGuard, async (req: Request, res: Response) => {
    const honeypot = cleanString(req.body?.website_honeypot, 100);
    if (honeypot) {
      res.status(400).json({error: 'Submission rejected by spam filter.'});
      return;
    }

    const fullName = cleanString(req.body?.fullName, 120);
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const phone = cleanString(req.body?.phone, 32);
    const subject = cleanString(req.body?.subject, 160);
    const message = cleanMultiline(req.body?.message, 3000);

    if (fullName.length < 2) {
      res.status(400).json({error: 'Please enter your full name.'});
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({error: 'Please provide a valid email address.'});
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({error: 'Please provide a valid telephone number.'});
      return;
    }
    if (subject.length < 3) {
      res.status(400).json({error: 'Please enter a brief subject for your message.'});
      return;
    }
    if (message.length < 10) {
      res.status(400).json({error: 'Please provide details of your enquiry (minimum 10 characters).'});
      return;
    }

    const record: SubmissionRecord = {
      id: makeRefId('UMB-MSG'),
      type: 'contact',
      receivedAt: new Date().toISOString(),
      payload: {fullName, email, phone, subject, message},
    };

    saveSubmission(record);
    await notifyWebhook(record);

    res.status(201).json({
      success: true,
      referenceId: record.id,
      receivedAt: record.receivedAt,
      message: 'Your message has been received and logged by our Abuja operations desk.',
    });
  });

  app.post('/api/assessment', rateLimitGuard, async (req: Request, res: Response) => {
    const honeypot = cleanString(req.body?.website_honeypot, 100);
    if (honeypot) {
      res.status(400).json({error: 'Submission rejected by spam filter.'});
      return;
    }

    const fullName = cleanString(req.body?.fullName, 120);
    const organisation = cleanString(req.body?.organisation, 160);
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const phone = cleanString(req.body?.phone, 32);
    const location = cleanString(req.body?.location, 180);
    const rawTypes = Array.isArray(req.body?.securityTypes) ? req.body.securityTypes : [];
    const securityTypes = rawTypes
      .map((item: unknown) => cleanString(item, 80))
      .filter((item: string) => VALID_DEPARTMENTS.has(item));
    const description = cleanMultiline(req.body?.description, 4000);
    const preferredContactMethod = cleanString(req.body?.preferredContactMethod, 40);

    if (fullName.length < 2) {
      res.status(400).json({error: 'Please provide your full name.'});
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({error: 'Please provide a valid email address.'});
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({error: 'Please provide a valid telephone number.'});
      return;
    }
    if (location.length < 2) {
      res.status(400).json({error: 'Please specify the site or operational location.'});
      return;
    }
    if (securityTypes.length === 0) {
      res.status(400).json({error: 'Please select at least one security department required.'});
      return;
    }
    if (description.length < 15) {
      res.status(400).json({error: 'Please describe your security requirements (minimum 15 characters).'});
      return;
    }
    if (!VALID_CONTACT_METHODS.has(preferredContactMethod)) {
      res.status(400).json({error: 'Please select a valid preferred contact method.'});
      return;
    }

    const record: SubmissionRecord = {
      id: makeRefId('UMB-RISK'),
      type: 'assessment',
      receivedAt: new Date().toISOString(),
      payload: {
        fullName,
        organisation,
        email,
        phone,
        location,
        securityTypes,
        description,
        preferredContactMethod,
      },
    };

    saveSubmission(record);
    await notifyWebhook(record);

    res.status(201).json({
      success: true,
      referenceId: record.id,
      receivedAt: record.receivedAt,
      message: 'Your security assessment enquiry has been recorded. A specialist coordinator will respond via your preferred method.',
    });
  });

  app.post('/api/careers', rateLimitGuard, (req: Request, res: Response) => {
    uploadCv.single('cv')(req, res, async (uploadErr: unknown) => {
      const cleanupUploadedFile = () => {
        if (req.file?.path) {
          const resolved = path.resolve(req.file.path);
          if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
            fs.unlinkSync(resolved);
          }
        }
      };

      if (uploadErr) {
        const errMsg = uploadErr instanceof Error ? uploadErr.message : 'Unable to process CV upload.';
        res.status(400).json({error: errMsg});
        return;
      }

      const honeypot = cleanString(req.body?.website_honeypot, 100);
      if (honeypot) {
        cleanupUploadedFile();
        res.status(400).json({error: 'Submission rejected by spam filter.'});
        return;
      }

      const fullName = cleanString(req.body?.fullName, 120);
      const email = cleanString(req.body?.email, 160).toLowerCase();
      const phone = cleanString(req.body?.phone, 32);
      const positionApplied = cleanString(req.body?.positionApplied, 120);
      const location = cleanString(req.body?.location, 140);
      const experience = cleanMultiline(req.body?.experience, 1500);
      const qualifications = cleanMultiline(req.body?.qualifications, 1000);
      const coverMessage = cleanMultiline(req.body?.coverMessage, 2500);
      const consentAccepted = req.body?.consentAccepted === 'true' || req.body?.consentAccepted === true;

      const validationError = (() => {
        if (fullName.length < 2) return 'Please provide your full name.';
        if (!isValidEmail(email)) return 'Please provide a valid email address.';
        if (!isValidPhone(phone)) return 'Please provide a valid phone number.';
        if (positionApplied.length < 2) return 'Please select the position you are applying for.';
        if (location.length < 2) return 'Please enter your current city or state.';
        if (experience.length < 5) return 'Please summarise your relevant experience.';
        if (qualifications.length < 2) return 'Please list your educational qualifications.';
        if (!req.file) return 'Please upload your CV in PDF, DOC, or DOCX format (maximum 5 MB).';
        if (!consentAccepted) return 'You must confirm consent for processing your recruitment information.';
        return null;
      })();

      if (validationError) {
        cleanupUploadedFile();
        res.status(400).json({error: validationError});
        return;
      }

      const uploadedPath = req.file ? path.resolve(req.file.path) : '';
      if (!uploadedPath.startsWith(UPLOADS_DIR + path.sep)) {
        cleanupUploadedFile();
        res.status(400).json({error: 'Invalid upload storage path.'});
        return;
      }

      const record: SubmissionRecord = {
        id: makeRefId('UMB-APP'),
        type: 'career',
        receivedAt: new Date().toISOString(),
        payload: {
          fullName,
          email,
          phone,
          positionApplied,
          location,
          experience,
          qualifications,
          coverMessage,
          consentAccepted: true,
          cvStoredFilename: req.file?.filename,
          cvSizeBytes: req.file?.size,
        },
      };

      saveSubmission(record);
      await notifyWebhook(record);

      res.status(201).json({
        success: true,
        referenceId: record.id,
        receivedAt: record.receivedAt,
        message: 'Your application and CV have been received and logged by our recruitment unit.',
      });
    });
  });

  app.post('/api/store/order', rateLimitGuard, async (req: Request, res: Response) => {
    const honeypot = cleanString(req.body?.website_honeypot, 100);
    if (honeypot) {
      res.status(400).json({error: 'Order rejected by spam filter.'});
      return;
    }

    const fullName = cleanString(req.body?.fullName, 120);
    const buyerType = cleanString(req.body?.buyerType, 40);
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const phone = cleanString(req.body?.phone, 32);
    const deliveryMethod = cleanString(req.body?.deliveryMethod, 60);
    const deliveryAddress = cleanMultiline(req.body?.deliveryAddress, 500);
    const notes = cleanMultiline(req.body?.notes, 1000);
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (fullName.length < 2) {
      res.status(400).json({error: 'Please enter your full name or organisation contact.'});
      return;
    }
    if (!VALID_STORE_BUYER_TYPES.has(buyerType)) {
      res.status(400).json({error: 'Please select a valid buyer category.'});
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({error: 'Please provide a valid email address.'});
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({error: 'Please provide a valid telephone number.'});
      return;
    }
    if (!VALID_STORE_DELIVERY_METHODS.has(deliveryMethod)) {
      res.status(400).json({error: 'Please choose a valid pickup or delivery method.'});
      return;
    }
    if (deliveryMethod === 'Courier Delivery' && deliveryAddress.length < 8) {
      res.status(400).json({error: 'Please provide a full delivery address for courier dispatch.'});
      return;
    }
    if (rawItems.length === 0 || rawItems.length > 25) {
      res.status(400).json({error: 'Please include at least one valid store item in your order.'});
      return;
    }

    const qtyBySku = new Map<string, number>();
    for (const raw of rawItems) {
      const sku = cleanString((raw as {sku?: unknown})?.sku, 32).toUpperCase();
      const qtyRaw = Number((raw as {quantity?: unknown})?.quantity);
      if (!STORE_SKU_PRICING[sku] || !Number.isFinite(qtyRaw)) {
        res.status(400).json({error: 'Order contains an unrecognized product or invalid quantity.'});
        return;
      }
      const qty = Math.floor(qtyRaw);
      if (qty < 1 || qty > 50) {
        res.status(400).json({error: 'Each item quantity must be between 1 and 50.'});
        return;
      }
      const nextTotalQty = Math.min(50, (qtyBySku.get(sku) ?? 0) + qty);
      qtyBySku.set(sku, nextTotalQty);
    }

    const computedItems = Array.from(qtyBySku.entries()).map(([sku, quantity]) => {
      const catalogItem = STORE_SKU_PRICING[sku];
      const lineTotalNaira = catalogItem.priceNaira * quantity;
      return {
        sku,
        name: catalogItem.name,
        quantity,
        unitPriceNaira: catalogItem.priceNaira,
        lineTotalNaira,
      };
    });

    const totalNaira = computedItems.reduce((sum, item) => sum + item.lineTotalNaira, 0);

    const record: SubmissionRecord = {
      id: makeRefId('UMB-STR'),
      type: 'store-order',
      receivedAt: new Date().toISOString(),
      payload: {
        fullName,
        buyerType,
        email,
        phone,
        deliveryMethod,
        deliveryAddress: deliveryMethod === 'Courier Delivery' ? deliveryAddress : '',
        notes,
        items: computedItems,
        itemCount: computedItems.reduce((sum, item) => sum + item.quantity, 0),
        totalNaira,
        orderStatus: 'Awaiting Payment & Confirmation',
      },
    };

    saveSubmission(record);
    await notifyWebhook(record);

    res.status(201).json({
      success: true,
      referenceId: record.id,
      receivedAt: record.receivedAt,
      buyerType,
      deliveryMethod,
      items: computedItems,
      totalNaira,
      orderStatus: 'Awaiting Payment & Confirmation',
      message:
        'Your security equipment order request has been logged and awaits payment and dispatch confirmation from our Abuja operations desk.',
    });
  });

  const WP_EXPORTS_DIR = path.resolve(ROOT_DIR, 'wordpress-exports');
  const WP_EXPORT_FILES = {
    theme: {
      id: 'theme',
      filename: 'umbra-vip-security-theme.zip',
      downloadUrl: '/api/export/wordpress-theme',
    },
    plugin: {
      id: 'plugin',
      filename: 'umbra-training-academy-plugin.zip',
      downloadUrl: '/api/export/wordpress-plugin',
    },
  } as const;

  app.get('/api/export/status', (_req: Request, res: Response) => {
    const packages = Object.values(WP_EXPORT_FILES).map((pkg) => {
      const filePath = path.resolve(WP_EXPORTS_DIR, pkg.filename);
      const exists = fs.existsSync(filePath);
      const sizeBytes = exists ? fs.statSync(filePath).size : 0;
      return {...pkg, exists, sizeBytes};
    });
    res.json({packages});
  });

  app.get('/api/export/wordpress-theme', (_req: Request, res: Response) => {
    const filePath = path.resolve(WP_EXPORTS_DIR, WP_EXPORT_FILES.theme.filename);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({error: 'WordPress theme archive not found.'});
      return;
    }
    res.setHeader('Content-Type', 'application/zip');
    res.download(filePath, WP_EXPORT_FILES.theme.filename);
  });

  app.get('/api/export/wordpress-plugin', (_req: Request, res: Response) => {
    const filePath = path.resolve(WP_EXPORTS_DIR, WP_EXPORT_FILES.plugin.filename);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({error: 'WordPress academy plugin archive not found.'});
      return;
    }
    res.setHeader('Content-Type', 'application/zip');
    res.download(filePath, WP_EXPORT_FILES.plugin.filename);
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({error: 'API endpoint not found.'});
  });

  const httpServer = http.createServer(app);

  if (!IS_PRODUCTION) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: {server: httpServer},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir, {index: false}));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`UMBRA VIP server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
