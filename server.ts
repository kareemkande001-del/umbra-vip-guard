import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express from 'express';
import type {NextFunction, Request, Response} from 'express';
import {MongoClient, ServerApiVersion, type AnyBulkWriteOperation, type Db} from 'mongodb';
import multer from 'multer';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const IS_VERCEL = Boolean(process.env.VERCEL);

const ROOT_DIR = process.cwd();
const DATA_DIR = IS_VERCEL ? path.resolve(os.tmpdir(), 'umbra-data') : path.resolve(ROOT_DIR, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const SUBMISSIONS_FILE = path.resolve(DATA_DIR, 'submissions.json');
const PORTAL_FILE = path.resolve(DATA_DIR, 'portal.json');

try {
  fs.mkdirSync(DATA_DIR, {recursive: true});
  fs.mkdirSync(UPLOADS_DIR, {recursive: true});
} catch (fsErr) {
  console.warn('Unable to initialize local data directories:', fsErr);
}

const SESSION_SECRET =
  process.env.PORTAL_SESSION_SECRET?.trim() ||
  (process.env.MONGODB_URI?.trim()
    ? crypto
        .createHash('sha256')
        .update(`umbra-session-v1::${process.env.MONGODB_URI.trim()}`)
        .digest('hex')
    : crypto.randomBytes(32).toString('hex'));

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

interface StudentAdmissionDocument {
  id: string;
  docType: string;
  filename: string;
  storedFilename: string;
  url: string;
  uploadedAt: string;
}

interface StudentEnrolledCourse {
  code: string;
  title: string;
  feeNaira: number;
  durationWeeks: number;
  enrolledAt: string;
  status: 'Enrolled' | 'In Progress' | 'Completed';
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
  admissionStatus?: 'Draft' | 'Submitted' | 'Under Review' | 'Approved' | 'Rejected';
  admissionStatement?: string;
  admissionSubmittedAt?: string | null;
  highestQualification?: string;
  emergencyContact?: string;
  admissionDocuments?: StudentAdmissionDocument[];
  enrolledCourses?: StudentEnrolledCourse[];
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
  resetRequestedAt?: string | null;
  resetCodeHash?: string | null;
  resetCodeExpiresAt?: string | null;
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

interface AdminInviteRecord {
  id: string;
  label: string;
  codeHash: string;
  createdBy: string;
  createdAt: string;
  expiresAt: string;
  usedAt: string | null;
  usedByEmail: string | null;
}

interface AcademyCourseRecord {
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

interface AcademyScheduleRecord {
  id: string;
  dateLabel: string;
  title: string;
  programmeTrack: string;
  venue: string;
  instructor: string;
  createdBy: string;
  createdAt: string;
}

interface AcademyInstructorRecord {
  id: string;
  fullName: string;
  specialty: string;
  email: string;
  phone: string;
  assignedTracks: string[];
  active: boolean;
  createdAt: string;
}

interface PortalStore {
  admin: AdminCredentialRecord | null;
  admins?: AdminCredentialRecord[];
  adminInvites?: AdminInviteRecord[];
  students: StudentRecord[];
  loginLogs: LoginLogRecord[];
  customAssignments: AcademyAssignmentRecord[];
  assignmentSubmissions: AssignmentSubmissionRecord[];
  examSubmissions: ExamSubmissionRecord[];
  customCourses?: AcademyCourseRecord[];
  academySchedules?: AcademyScheduleRecord[];
  academyInstructors?: AcademyInstructorRecord[];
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

const COURSE_TRACK_CODES: Record<string, string> = {
  'Physical Security & Manned Guarding': 'UMB-101',
  'Executive Protection & VIP Close Protection': 'UMB-201',
  'Electronic Security & Control Room Operations': 'UMB-202',
  'Investigative & Risk Intelligence': 'UMB-301',
  'Cybersecurity Fundamentals for Security Officers': 'UMB-302',
  'Event Security (Bouncers) & Crowd Management': 'UMB-104',
  'Diplomatic Protocol & VIP Reception': 'UMB-204',
  'Event Security & Diplomatic Protocol': 'UMB-204',
  'Unarmed Combat Training': 'UMB-105',
  'Obstacle Training': 'UMB-106',
  'First Aid Training': 'UMB-107',
  'Fire Training': 'UMB-108',
  'Martial Arts Training (Karate, Kungfu, Taekwondo, Combat Jiu-Jitsu)': 'UMB-401',
};

const VALID_ADMISSION_DOC_TYPES = new Set([
  'National ID / NIN',
  'Academic Certificate',
  'Birth Certificate',
  'Guarantor Letter',
  'Medical Fitness Note',
  'Employment Reference',
]);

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
  if (submissionsCache) {
    return submissionsCache;
  }
  try {
    if (!fs.existsSync(SUBMISSIONS_FILE)) return [];
    const raw = fs.readFileSync(SUBMISSIONS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : [];
    submissionsCache = list;
    return list;
  } catch {
    return [];
  }
}

function saveSubmission(record: SubmissionRecord): void {
  const existing = [...readSubmissions(), record];
  submissionsCache = existing;
  if (mongoConnected && mongoDb) {
    const db = mongoDb;
    mongoWriteQueue = mongoWriteQueue
      .then(async () => {
        await db
          .collection<SubmissionRecord>(MONGO_COLLECTIONS.submissions)
          .replaceOne({id: record.id} as never, structuredClone(record) as never, {upsert: true});
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        console.error('MongoDB submission sync failed:', msg);
      });
  } else {
    try {
      writeJsonAtomic(SUBMISSIONS_FILE, existing);
    } catch (err) {
      console.warn('Unable to write local submissions file:', err);
    }
  }
}

function stripOuterQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function extractDbNameFromMongoUri(uri: string): string {
  try {
    const afterHost = uri.replace(/^mongodb(\+srv)?:\/\//, '').split('?')[0];
    const slashIdx = afterHost.indexOf('/');
    if (slashIdx === -1) return '';
    const candidate = decodeURIComponent(afterHost.slice(slashIdx + 1).trim());
    return /^[a-zA-Z0-9_-]{1,64}$/.test(candidate) ? candidate : '';
  } catch {
    return '';
  }
}

function getMongoRuntimeConfig() {
  const uri = stripOuterQuotes(process.env.MONGODB_URI || '');
  const username = stripOuterQuotes(process.env.MONGODB_USERNAME || '');
  const password = stripOuterQuotes(process.env.MONGODB_PASSWORD || '');
  const dbNameRaw = stripOuterQuotes(process.env.MONGODB_DB_NAME || '');
  const dbName = /^[a-zA-Z0-9_-]{1,64}$/.test(dbNameRaw)
    ? dbNameRaw
    : extractDbNameFromMongoUri(uri) || 'umbra_academy';
  return {uri, username, password, dbName};
}

const MONGO_COLLECTIONS = {
  admin: 'academy_admin',
  admins: 'academy_admins',
  adminInvites: 'academy_admin_invites',
  students: 'academy_students',
  loginLogs: 'academy_login_logs',
  customAssignments: 'academy_assignments',
  assignmentSubmissions: 'academy_assignment_submissions',
  examSubmissions: 'academy_exam_submissions',
  customCourses: 'academy_courses',
  academySchedules: 'academy_schedules',
  academyInstructors: 'academy_instructors',
  submissions: 'site_submissions',
  uploads: 'academy_uploads',
} as const;

interface StoredUploadRecord {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64: string;
  uploadedAt: string;
}

let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let mongoConnected = false;
let portalStoreCache: PortalStore | null = null;
let submissionsCache: SubmissionRecord[] | null = null;
let lastMongoRefreshAt = 0;
let mongoWriteQueue: Promise<void> = Promise.resolve();

function createEmptyPortalStore(): PortalStore {
  return {
    admin: null,
    admins: [],
    adminInvites: [],
    students: [],
    loginLogs: [],
    customAssignments: [],
    assignmentSubmissions: [],
    examSubmissions: [],
    customCourses: [],
    academySchedules: [],
    academyInstructors: [],
  };
}

function getAllAdmins(store: PortalStore): AdminCredentialRecord[] {
  const byId = new Map<string, AdminCredentialRecord>();
  if (Array.isArray(store.admins)) {
    for (const adm of store.admins) {
      if (adm && typeof adm.id === 'string' && typeof adm.email === 'string') {
        byId.set(adm.id, adm);
      }
    }
  }
  if (store.admin && typeof store.admin.id === 'string' && !byId.has(store.admin.id)) {
    byId.set(store.admin.id, store.admin);
  }
  return Array.from(byId.values());
}

function sanitizeAdminForClient(adm: AdminCredentialRecord) {
  return {
    id: adm.id,
    fullName: adm.fullName,
    email: adm.email,
    createdAt: adm.createdAt,
    lastLoginAt: adm.lastLoginAt,
  };
}

function sanitizeInviteForClient(inv: AdminInviteRecord) {
  return {
    id: inv.id,
    label: inv.label,
    createdBy: inv.createdBy,
    createdAt: inv.createdAt,
    expiresAt: inv.expiresAt,
    usedAt: inv.usedAt,
    usedByEmail: inv.usedByEmail,
    status: inv.usedAt
      ? 'Used'
      : Date.parse(inv.expiresAt) <= Date.now()
        ? 'Expired'
        : 'Active',
  };
}

function readLocalPortalStoreFile(): PortalStore {
  try {
    if (!fs.existsSync(PORTAL_FILE)) {
      return createEmptyPortalStore();
    }
    const raw = fs.readFileSync(PORTAL_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PortalStore>;
    const legacyAdmin = parsed.admin ?? null;
    const adminsList = Array.isArray(parsed.admins) ? parsed.admins : legacyAdmin ? [legacyAdmin] : [];
    return {
      admin: legacyAdmin ?? adminsList[0] ?? null,
      admins: adminsList,
      adminInvites: Array.isArray(parsed.adminInvites) ? parsed.adminInvites : [],
      students: Array.isArray(parsed.students) ? parsed.students : [],
      loginLogs: Array.isArray(parsed.loginLogs) ? parsed.loginLogs : [],
      customAssignments: Array.isArray(parsed.customAssignments) ? parsed.customAssignments : [],
      assignmentSubmissions: Array.isArray(parsed.assignmentSubmissions)
        ? parsed.assignmentSubmissions
        : [],
      examSubmissions: Array.isArray(parsed.examSubmissions) ? parsed.examSubmissions : [],
    };
  } catch {
    return createEmptyPortalStore();
  }
}

function stripMongoId<T extends object>(doc: T & {_id?: unknown}): T {
  const {_id: _ignored, ...rest} = doc;
  return rest as T;
}

function clonePortalStore(store: PortalStore): PortalStore {
  return structuredClone(store);
}

async function syncCollectionById<T extends {id: string}>(
  db: Db,
  collectionName: string,
  items: T[],
): Promise<void> {
  const col = db.collection<T>(collectionName);
  const validIds: string[] = [];
  const ops: AnyBulkWriteOperation<T>[] = [];

  for (const item of items) {
    if (!item || typeof item.id !== 'string' || item.id.length === 0) continue;
    validIds.push(item.id);
    ops.push({
      replaceOne: {
        filter: {id: item.id} as never,
        replacement: structuredClone(item) as never,
        upsert: true,
      },
    });
  }

  if (ops.length > 0) {
    await col.bulkWrite(ops, {ordered: false});
  }

  if (validIds.length === 0) {
    await col.deleteMany({});
  } else {
    await col.deleteMany({id: {$nin: validIds}} as never);
  }
}

async function persistPortalStoreToMongo(db: Db, snapshot: PortalStore): Promise<void> {
  const allAdmins = getAllAdmins(snapshot);
  const primaryAdmin = allAdmins[0] ?? null;
  const adminCol = db.collection<AdminCredentialRecord>(MONGO_COLLECTIONS.admin);
  if (primaryAdmin) {
    await adminCol.replaceOne(
      {id: primaryAdmin.id} as never,
      structuredClone(primaryAdmin) as never,
      {upsert: true},
    );
    await adminCol.deleteMany({id: {$ne: primaryAdmin.id}} as never);
  } else {
    await adminCol.deleteMany({});
  }

  await Promise.all([
    syncCollectionById(db, MONGO_COLLECTIONS.admins, allAdmins),
    syncCollectionById(db, MONGO_COLLECTIONS.adminInvites, snapshot.adminInvites ?? []),
    syncCollectionById(db, MONGO_COLLECTIONS.students, snapshot.students),
    syncCollectionById(db, MONGO_COLLECTIONS.loginLogs, snapshot.loginLogs.slice(0, 500)),
    syncCollectionById(db, MONGO_COLLECTIONS.customAssignments, snapshot.customAssignments),
    syncCollectionById(
      db,
      MONGO_COLLECTIONS.assignmentSubmissions,
      snapshot.assignmentSubmissions,
    ),
    syncCollectionById(db, MONGO_COLLECTIONS.examSubmissions, snapshot.examSubmissions),
    syncCollectionById(db, MONGO_COLLECTIONS.customCourses, snapshot.customCourses ?? []),
    syncCollectionById(db, MONGO_COLLECTIONS.academySchedules, snapshot.academySchedules ?? []),
    syncCollectionById(db, MONGO_COLLECTIONS.academyInstructors, snapshot.academyInstructors ?? []),
  ]);
}

function enqueueMongoSync(snapshot: PortalStore): void {
  const db = mongoDb;
  if (!db || !mongoConnected) return;
  mongoWriteQueue = mongoWriteQueue
    .then(() => persistPortalStoreToMongo(db, snapshot))
    .catch((err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      console.error('MongoDB Academy sync failed:', msg);
    });
}

let lastMongoAttemptAt = 0;
let mongoConnectPromise: Promise<void> | null = null;
const MONGO_RECONNECT_COOLDOWN_MS = 60_000;

function formatMongoConnectionError(err: unknown, authSourceLabel = 'MONGODB_URI'): string {
  const raw = err instanceof Error ? err.message : 'Connection failed';
  if (/SSL alert number 80|tlsv1 alert internal error/i.test(raw)) {
    return 'Atlas rejected the TLS handshake (SSL alert 80). Verify your server IP (or 0.0.0.0/0) is allowed in MongoDB Atlas -> Network Access and confirm the cluster is active.';
  }
  if (/bad auth|Authentication failed/i.test(raw)) {
    if (authSourceLabel === 'embedded URI credentials') {
      return 'Atlas rejected the username or password embedded inside MONGODB_URI. Confirm the Database Access user/password matches exactly (no spaces or Atlas website login) and URL-encode any special characters.';
    }
    return 'Atlas rejected MONGODB_USERNAME / MONGODB_PASSWORD. Confirm the Database Access user/password matches exactly and has Read and Write permissions.';
  }
  if (/ServerSelectionError|timed out|ECONNREFUSED|ENOTFOUND/i.test(raw)) {
    return 'Unable to reach MongoDB Atlas cluster. Check MONGODB_URI and Atlas Network Access rules.';
  }
  return raw.split('\n')[0].slice(0, 220);
}

async function initMongoAcademyStore(isRetry = false): Promise<void> {
  if (mongoConnectPromise) {
    return mongoConnectPromise;
  }

  const run = async (): Promise<void> => {
    const localFallback = portalStoreCache ?? readLocalPortalStoreFile();
    if (!portalStoreCache) {
      portalStoreCache = localFallback;
    }

    const {uri: mongoUri, username: mongoUsername, password: mongoPassword, dbName: mongoDbName} =
      getMongoRuntimeConfig();

    if (!mongoUri) {
      if (!isRetry) {
        console.warn(
          'MONGODB_URI is not set — Umbra Academy is using local JSON fallback until MONGODB_URI is configured.',
        );
      }
      return;
    }

    if (!mongoUri.startsWith('mongodb://') && !mongoUri.startsWith('mongodb+srv://')) {
      if (!isRetry) {
        console.warn('MONGODB_URI must start with mongodb:// or mongodb+srv://; using local JSON fallback.');
      }
      return;
    }

    if (/<(?:db_)?password>|<username>/i.test(mongoUri)) {
      if (!isRetry) {
        console.warn(
          'MONGODB_URI still contains a placeholder (<db_password> or <username>). Replace it in Settings -> Secrets with your real Atlas credentials.',
        );
      }
      return;
    }

    lastMongoAttemptAt = Date.now();
    let client: MongoClient | null = null;
    let authSourceLabel = 'embedded URI credentials';

    const stripCredsFromUri = (uri: string): string =>
      uri.replace(/^(mongodb(?:\+srv)?:\/\/)[^/@]+:[^/@]+@/, '$1');

    const getSafeAuthDiagnostics = (uri: string, hasSeparateCreds: boolean): string => {
      const m = /^mongodb(?:\+srv)?:\/\/([^/@]+):([^/@]+)@/.exec(uri);
      const userPart = m?.[1] ?? '';
      const passPart = m?.[2] ?? '';
      const hasSpace = /\s|%20/i.test(userPart) || /\s|%20/i.test(passPart);
      const hasUnencodedSpecial = /[?#[\]@]/.test(passPart);
      const passHasPercent = /%[0-9a-f]{2}/i.test(passPart);
      return `db=${mongoDbName}, separateCreds=${hasSeparateCreds ? 'yes' : 'no'}, credsHasSpace=${hasSpace ? 'yes' : 'no'}, unencodedSpecial=${hasUnencodedSpecial ? 'yes' : 'no'}, percentEncoded=${passHasPercent ? 'yes' : 'no'}`;
    };

    const connectAttempt = async (
      targetUri: string,
      opts: ConstructorParameters<typeof MongoClient>[1],
    ): Promise<MongoClient> => {
      const c = new MongoClient(targetUri, opts);
      try {
        await c.connect();
        await c.db(mongoDbName).command({ping: 1});
        return c;
      } catch (e) {
        try {
          await c.close();
        } catch {
          // ignore close errors on failed handshake
        }
        throw e;
      }
    };

    try {
      const isSrv = mongoUri.startsWith('mongodb+srv://');
      const uriHasCreds = /^mongodb(\+srv)?:\/\/[^/@]+:[^/@]+@/.test(mongoUri);
      const uriHasAuthSource = /[?&]authSource=/i.test(mongoUri);
      const hasSeparateCreds = Boolean(mongoUsername && mongoPassword);
      const baseOptions: ConstructorParameters<typeof MongoClient>[1] = {
        serverSelectionTimeoutMS: 8000,
        connectTimeoutMS: 8000,
        maxPoolSize: 10,
        ignoreUndefined: true,
        family: 4,
        autoSelectFamily: false,
        serverApi: {version: ServerApiVersion.v1},
      };
      if (isSrv) {
        baseOptions.tls = true;
      }
      if (!uriHasCreds && hasSeparateCreds) {
        authSourceLabel = 'MONGODB_USERNAME/MONGODB_PASSWORD';
        baseOptions.auth = {
          username: mongoUsername,
          password: mongoPassword,
        };
      }
      if (!uriHasAuthSource && (isSrv || baseOptions.auth)) {
        baseOptions.authSource = 'admin';
      }

      try {
        client = await connectAttempt(mongoUri, baseOptions);
      } catch (primaryErr: unknown) {
        const primaryMsg = primaryErr instanceof Error ? primaryErr.message : '';
        if (
          uriHasCreds &&
          hasSeparateCreds &&
          /bad auth|Authentication failed/i.test(primaryMsg)
        ) {
          authSourceLabel = 'MONGODB_USERNAME/MONGODB_PASSWORD (fallback)';
          const fallbackOptions: ConstructorParameters<typeof MongoClient>[1] = {
            ...baseOptions,
            auth: {username: mongoUsername, password: mongoPassword},
          };
          if (!uriHasAuthSource) {
            fallbackOptions.authSource = 'admin';
          }
          client = await connectAttempt(stripCredsFromUri(mongoUri), fallbackOptions);
        } else {
          throw primaryErr;
        }
      }

      const db = client.db(mongoDbName);
      mongoClient = client;
      mongoDb = db;
      mongoConnected = true;

    // Ensure idempotent unique/lookup indexes
    await Promise.allSettled([
      db.collection(MONGO_COLLECTIONS.admin).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.admins).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.admins).createIndex({email: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.adminInvites).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.students).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.students).createIndex({email: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.students).createIndex({studentId: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.loginLogs).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.loginLogs).createIndex({timestamp: -1}),
      db.collection(MONGO_COLLECTIONS.customAssignments).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.assignmentSubmissions).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.examSubmissions).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.customCourses).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.academySchedules).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.academyInstructors).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.submissions).createIndex({id: 1}, {unique: true}),
      db.collection(MONGO_COLLECTIONS.uploads).createIndex({id: 1}, {unique: true}),
    ]);

    const [
      adminDoc,
      adminDocs,
      adminInviteDocs,
      studentsDocs,
      loginLogDocs,
      assignmentDocs,
      assignmentSubmissionDocs,
      examSubmissionDocs,
      customCourseDocs,
      scheduleDocs,
      instructorDocs,
      submissionDocs,
    ] = await Promise.all([
      db.collection<AdminCredentialRecord>(MONGO_COLLECTIONS.admin).findOne({}),
      db.collection<AdminCredentialRecord>(MONGO_COLLECTIONS.admins).find({}).toArray(),
      db.collection<AdminInviteRecord>(MONGO_COLLECTIONS.adminInvites).find({}).toArray(),
      db.collection<StudentRecord>(MONGO_COLLECTIONS.students).find({}).toArray(),
      db
        .collection<LoginLogRecord>(MONGO_COLLECTIONS.loginLogs)
        .find({})
        .sort({timestamp: -1})
        .limit(500)
        .toArray(),
      db.collection<AcademyAssignmentRecord>(MONGO_COLLECTIONS.customAssignments).find({}).toArray(),
      db
        .collection<AssignmentSubmissionRecord>(MONGO_COLLECTIONS.assignmentSubmissions)
        .find({})
        .toArray(),
      db.collection<ExamSubmissionRecord>(MONGO_COLLECTIONS.examSubmissions).find({}).toArray(),
      db.collection<AcademyCourseRecord>(MONGO_COLLECTIONS.customCourses).find({}).toArray(),
      db.collection<AcademyScheduleRecord>(MONGO_COLLECTIONS.academySchedules).find({}).toArray(),
      db.collection<AcademyInstructorRecord>(MONGO_COLLECTIONS.academyInstructors).find({}).toArray(),
      db
        .collection<SubmissionRecord>(MONGO_COLLECTIONS.submissions)
        .find({})
        .sort({receivedAt: 1})
        .limit(500)
        .toArray(),
    ]);

    const primaryAdmin = adminDoc ? stripMongoId(adminDoc) : null;
    const mappedAdmins = adminDocs.map(stripMongoId);
    const mergedAdmins =
      mappedAdmins.length > 0 ? mappedAdmins : primaryAdmin ? [primaryAdmin] : [];
    const mongoStore: PortalStore = {
      admin: primaryAdmin ?? mergedAdmins[0] ?? null,
      admins: mergedAdmins,
      adminInvites: adminInviteDocs.map(stripMongoId),
      students: studentsDocs.map(stripMongoId),
      loginLogs: loginLogDocs.map(stripMongoId),
      customAssignments: assignmentDocs.map(stripMongoId),
      assignmentSubmissions: assignmentSubmissionDocs.map(stripMongoId),
      examSubmissions: examSubmissionDocs.map(stripMongoId),
      customCourses: customCourseDocs.map(stripMongoId),
      academySchedules: scheduleDocs.map(stripMongoId),
      academyInstructors: instructorDocs.map(stripMongoId),
    };

    const mongoIsEmpty =
      !mongoStore.admin &&
      mergedAdmins.length === 0 &&
      mongoStore.students.length === 0 &&
      mongoStore.customAssignments.length === 0 &&
      mongoStore.assignmentSubmissions.length === 0 &&
      mongoStore.examSubmissions.length === 0;
    const localHasData =
      getAllAdmins(localFallback).length > 0 ||
      localFallback.students.length > 0 ||
      localFallback.customAssignments.length > 0 ||
      localFallback.assignmentSubmissions.length > 0 ||
      localFallback.examSubmissions.length > 0;

    if (mongoIsEmpty && localHasData) {
      await persistPortalStoreToMongo(db, localFallback);
      portalStoreCache = clonePortalStore(localFallback);
      console.log(`MongoDB Academy connected (${mongoDbName}) and seeded from existing local data.`);
    } else {
      portalStoreCache = mongoStore;
      console.log(`MongoDB Academy connected (${mongoDbName}) with ${mongoStore.students.length} students.`);
    }
    submissionsCache = submissionDocs.map(stripMongoId);
    lastMongoRefreshAt = Date.now();
    } catch (err: unknown) {
      if (client) {
        try {
          await client.close();
        } catch {
          // ignore close errors on failed handshake
        }
      }
      const friendlyMsg = formatMongoConnectionError(err, authSourceLabel);
      if (!isRetry) {
        const diag = getSafeAuthDiagnostics(mongoUri, Boolean(mongoUsername && mongoPassword));
        console.warn(
          `MongoDB Academy unavailable (${authSourceLabel}): ${friendlyMsg} [${diag}] Using local JSON fallback for now.`,
        );
      }
      mongoClient = null;
      mongoDb = null;
      mongoConnected = false;
      portalStoreCache = localFallback;
    }
  };

  mongoConnectPromise = run().finally(() => {
    mongoConnectPromise = null;
  });
  return mongoConnectPromise;
}

async function refreshMongoCacheIfServerless(): Promise<void> {
  if (!IS_VERCEL) return;
  const {uri} = getMongoRuntimeConfig();
  if (!uri) return;
  if (!mongoConnected || !mongoDb) {
    await initMongoAcademyStore();
    return;
  }
  if (Date.now() - lastMongoRefreshAt < 1500) return;
  await mongoWriteQueue;
  try {
    const db = mongoDb;
    const [
      adminDoc,
      adminDocs,
      adminInviteDocs,
      studentsDocs,
      loginLogDocs,
      assignmentDocs,
      assignmentSubmissionDocs,
      examSubmissionDocs,
      customCourseDocs,
      scheduleDocs,
      instructorDocs,
      submissionDocs,
    ] = await Promise.all([
      db.collection<AdminCredentialRecord>(MONGO_COLLECTIONS.admin).findOne({}),
      db.collection<AdminCredentialRecord>(MONGO_COLLECTIONS.admins).find({}).toArray(),
      db.collection<AdminInviteRecord>(MONGO_COLLECTIONS.adminInvites).find({}).toArray(),
      db.collection<StudentRecord>(MONGO_COLLECTIONS.students).find({}).toArray(),
      db
        .collection<LoginLogRecord>(MONGO_COLLECTIONS.loginLogs)
        .find({})
        .sort({timestamp: -1})
        .limit(500)
        .toArray(),
      db.collection<AcademyAssignmentRecord>(MONGO_COLLECTIONS.customAssignments).find({}).toArray(),
      db
        .collection<AssignmentSubmissionRecord>(MONGO_COLLECTIONS.assignmentSubmissions)
        .find({})
        .toArray(),
      db.collection<ExamSubmissionRecord>(MONGO_COLLECTIONS.examSubmissions).find({}).toArray(),
      db.collection<AcademyCourseRecord>(MONGO_COLLECTIONS.customCourses).find({}).toArray(),
      db.collection<AcademyScheduleRecord>(MONGO_COLLECTIONS.academySchedules).find({}).toArray(),
      db.collection<AcademyInstructorRecord>(MONGO_COLLECTIONS.academyInstructors).find({}).toArray(),
      db
        .collection<SubmissionRecord>(MONGO_COLLECTIONS.submissions)
        .find({})
        .sort({receivedAt: 1})
        .limit(500)
        .toArray(),
    ]);
    const primaryAdmin = adminDoc ? stripMongoId(adminDoc) : null;
    const mappedAdmins = adminDocs.map(stripMongoId);
    const mergedAdmins =
      mappedAdmins.length > 0 ? mappedAdmins : primaryAdmin ? [primaryAdmin] : [];
    portalStoreCache = {
      admin: primaryAdmin ?? mergedAdmins[0] ?? null,
      admins: mergedAdmins,
      adminInvites: adminInviteDocs.map(stripMongoId),
      students: studentsDocs.map(stripMongoId),
      loginLogs: loginLogDocs.map(stripMongoId),
      customAssignments: assignmentDocs.map(stripMongoId),
      assignmentSubmissions: assignmentSubmissionDocs.map(stripMongoId),
      examSubmissions: examSubmissionDocs.map(stripMongoId),
      customCourses: customCourseDocs.map(stripMongoId),
      academySchedules: scheduleDocs.map(stripMongoId),
      academyInstructors: instructorDocs.map(stripMongoId),
    };
    submissionsCache = submissionDocs.map(stripMongoId);
    lastMongoRefreshAt = Date.now();
  } catch (err) {
    console.warn('MongoDB serverless refresh warning:', err instanceof Error ? err.message : err);
  }
}

async function flushMongoWrites(): Promise<void> {
  try {
    await mongoWriteQueue;
  } catch {
    // individual writes log their own errors
  }
}

function tryReconnectMongoIfNeeded(): void {
  const {uri} = getMongoRuntimeConfig();
  if (!uri || mongoConnected || mongoConnectPromise) return;
  if (Date.now() - lastMongoAttemptAt < MONGO_RECONNECT_COOLDOWN_MS) return;
  void initMongoAcademyStore(true);
}

async function closeMongoAcademyStore(): Promise<void> {
  await mongoWriteQueue;
  if (mongoClient) {
    try {
      await mongoClient.close();
    } catch {
      // ignore close errors during shutdown
    } finally {
      mongoClient = null;
      mongoDb = null;
      mongoConnected = false;
    }
  }
}

function readPortalStore(): PortalStore {
  if (!portalStoreCache) {
    portalStoreCache = readLocalPortalStoreFile();
  }
  return clonePortalStore(portalStoreCache);
}

function savePortalStore(store: PortalStore): void {
  const snapshot = clonePortalStore(store);
  portalStoreCache = snapshot;
  if (mongoConnected && mongoDb) {
    enqueueMongoSync(snapshot);
  } else {
    writeJsonAtomic(PORTAL_FILE, snapshot);
  }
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

function createStarterSchedule(track: string, store?: PortalStore): StudentScheduleItem[] {
  const published = Array.isArray(store?.academySchedules) ? store!.academySchedules : [];
  return published
    .filter(
      (s) =>
        s.programmeTrack === 'All Programmes' ||
        s.programmeTrack.toLowerCase() === track.toLowerCase(),
    )
    .map((s) => ({
      id: s.id,
      dateLabel: s.dateLabel,
      title: s.title,
      venue: s.venue,
      instructor: s.instructor,
    }));
}

function sanitizeStudentForClient(student: StudentRecord) {
  const {
    passwordHash: _hidden,
    passportStoredFilename: _hiddenPassport,
    paymentReceiptStoredFilename: _hiddenReceipt,
    resetCodeHash: _hiddenResetHash,
    resetCodeExpiresAt: _hiddenResetExpiry,
    admissionDocuments: rawDocs,
    enrolledCourses: rawCourses,
    ...rest
  } = student;
  const hasActiveResetCode = Boolean(
    student.resetCodeHash &&
      student.resetCodeExpiresAt &&
      Date.parse(student.resetCodeExpiresAt) > Date.now(),
  );
  const safeDocs = (Array.isArray(rawDocs) ? rawDocs : []).map((doc) => ({
    id: doc.id,
    docType: doc.docType,
    filename: doc.filename,
    url: doc.url,
    uploadedAt: doc.uploadedAt,
  }));
  const primaryDurationWeeks = rest.durationWeeks || getCourseDurationWeeks(rest.programmeTrack);
  const primaryFeeNaira =
    typeof rest.courseFeeNaira === 'number' && rest.courseFeeNaira > 0
      ? rest.courseFeeNaira
      : getCourseFeeNaira(rest.programmeTrack);
  const safeCourses =
    Array.isArray(rawCourses) && rawCourses.length > 0
      ? rawCourses
      : [
          {
            code: COURSE_TRACK_CODES[rest.programmeTrack] ?? 'UMB-100',
            title: rest.programmeTrack,
            feeNaira: primaryFeeNaira,
            durationWeeks: primaryDurationWeeks,
            enrolledAt: rest.createdAt,
            status:
              rest.status === 'Completed'
                ? ('Completed' as const)
                : rest.paymentStatus === 'Paid'
                  ? ('In Progress' as const)
                  : ('Enrolled' as const),
          },
        ];
  const derivedAdmissionStatus: NonNullable<StudentRecord['admissionStatus']> =
    rest.admissionStatus ??
    (rest.clearanceStatus === 'Verified' || rest.paymentStatus === 'Paid'
      ? 'Approved'
      : rest.admissionSubmittedAt
        ? 'Submitted'
        : 'Draft');
  return {
    ...rest,
    durationWeeks: primaryDurationWeeks,
    admissionStatus: derivedAdmissionStatus,
    admissionStatement: rest.admissionStatement ?? '',
    admissionSubmittedAt: rest.admissionSubmittedAt ?? null,
    highestQualification: rest.highestQualification ?? '',
    emergencyContact: rest.emergencyContact ?? '',
    admissionDocuments: safeDocs,
    enrolledCourses: safeCourses,
    certificateApproved: Boolean(rest.certificateApproved),
    certificateNumber: rest.certificateNumber ?? null,
    certificateApprovedAt: rest.certificateApprovedAt ?? null,
    certificateApprovedBy: rest.certificateApprovedBy ?? null,
    passportUrl: rest.passportUrl ?? null,
    passportFilename: rest.passportFilename ?? null,
    passportUploadedAt: rest.passportUploadedAt ?? null,
    courseFeeNaira: primaryFeeNaira,
    paymentStatus: rest.paymentStatus ?? 'Pending Payment',
    paymentMethod: rest.paymentMethod ?? null,
    paymentReference: rest.paymentReference ?? null,
    paymentReceiptUrl: rest.paymentReceiptUrl ?? null,
    paymentReceiptName: rest.paymentReceiptName ?? null,
    paymentSubmittedAt: rest.paymentSubmittedAt ?? null,
    paymentVerifiedAt: rest.paymentVerifiedAt ?? null,
    paymentVerifiedBy: rest.paymentVerifiedBy ?? null,
    resetRequestedAt: rest.resetRequestedAt ?? null,
    hasActiveResetCode,
  };
}

function getConfiguredWebhookUrl(): string {
  return stripOuterQuotes(process.env.SUBMISSION_WEBHOOK_URL || '');
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host === '[::1]' ||
      host === '169.254.169.254' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('127.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function buildWebhookPayload(webhookUrl: string, record: SubmissionRecord): Record<string, unknown> {
  const safePayload: Record<string, string | number | boolean> = {};
  const blockedKeys = /filename|filepath|path|hash|token|secret|password|honeypot/i;
  for (const [key, value] of Object.entries(record.payload || {})) {
    if (blockedKeys.test(key)) continue;
    if (typeof value === 'string') {
      safePayload[key] = value.slice(0, 300);
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      safePayload[key] = value;
    }
  }

  const label =
    record.type === 'assessment'
      ? 'Security Risk Assessment'
      : record.type === 'career'
        ? 'Career Application'
        : record.type === 'store-order'
          ? 'Security Store Order'
          : 'Contact Enquiry';

  const sender =
    typeof safePayload.fullName === 'string' && safePayload.fullName
      ? safePayload.fullName
      : typeof safePayload.name === 'string' && safePayload.name
        ? safePayload.name
        : typeof safePayload.buyerName === 'string' && safePayload.buyerName
          ? safePayload.buyerName
          : '';
  const contact =
    typeof safePayload.email === 'string' && safePayload.email
      ? safePayload.email
      : typeof safePayload.phone === 'string' && safePayload.phone
        ? safePayload.phone
        : '';

  const headlineParts = [`[UMBRA ${label}]`, record.id];
  if (sender) headlineParts.push(`— ${sender}`);
  if (contact) headlineParts.push(`(${contact})`);
  const summaryLine = headlineParts.join(' ');

  let host = '';
  let pathname = '';
  try {
    const parsed = new URL(webhookUrl);
    host = parsed.hostname.toLowerCase();
    pathname = parsed.pathname.toLowerCase();
  } catch {
    // validated before calling
  }

  if (host === 'hooks.slack.com') {
    return {text: summaryLine};
  }
  if (
    (host === 'discord.com' || host === 'discordapp.com' || host.endsWith('.discord.com')) &&
    pathname.startsWith('/api/webhooks/')
  ) {
    return {content: summaryLine.slice(0, 1900)};
  }

  return {
    event: 'submission.created',
    referenceId: record.id,
    type: record.type,
    label,
    receivedAt: record.receivedAt,
    summary: summaryLine,
    fields: safePayload,
  };
}

async function sendWebhookRequest(
  record: SubmissionRecord,
): Promise<{sent: boolean; status?: number; reason?: string}> {
  const webhookUrl = getConfiguredWebhookUrl();
  if (!webhookUrl) {
    return {sent: false, reason: 'SUBMISSION_WEBHOOK_URL is not configured.'};
  }
  if (!isSafeWebhookUrl(webhookUrl)) {
    console.warn('SUBMISSION_WEBHOOK_URL skipped: must be a valid public HTTPS URL.');
    return {sent: false, reason: 'SUBMISSION_WEBHOOK_URL must be a valid public HTTPS URL.'};
  }
  try {
    const body = buildWebhookPayload(webhookUrl, record);
    const resp = await fetch(webhookUrl, {
      method: 'POST',
      headers: {'Content-Type': 'application/json', Accept: 'application/json'},
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    if (!resp.ok) {
      console.warn(`SUBMISSION_WEBHOOK_URL returned HTTP ${resp.status}.`);
      return {sent: false, status: resp.status, reason: `Webhook returned HTTP ${resp.status}.`};
    }
    return {sent: true, status: resp.status};
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message.split('\n')[0].slice(0, 120) : 'Request failed';
    console.warn(`SUBMISSION_WEBHOOK_URL delivery failed: ${msg}`);
    return {sent: false, reason: `Webhook delivery failed: ${msg}`};
  }
}

async function notifyWebhook(record: SubmissionRecord): Promise<void> {
  await sendWebhookRequest(record);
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

const admissionDocStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_RECEIPT_EXTENSIONS.has(ext) ? ext : '.pdf';
    const authReq = req as AuthenticatedRequest;
    const ownerTag = safeOwnerTag(authReq.auth?.sub || 'doc');
    cb(null, `admdoc_${ownerTag}_${Date.now()}_${crypto.randomUUID()}${safeExt}`);
  },
});

const uploadAdmissionDocFile = multer({
  storage: admissionDocStorage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_RECEIPT_EXTENSIONS.has(ext) || !ALLOWED_RECEIPT_MIMES.has(file.mimetype)) {
      cb(new Error('Unsupported document format. Upload PDF, JPG, PNG, or WEBP (max 5 MB).'));
      return;
    }
    cb(null, true);
  },
});

function removeUploadIfSafe(filePath?: string): void {
  if (!filePath) return;
  const resolved = path.resolve(filePath);
  if (resolved.startsWith(UPLOADS_DIR + path.sep)) {
    const filename = path.basename(resolved);
    try {
      if (fs.existsSync(resolved)) {
        fs.unlinkSync(resolved);
      }
    } catch {
      // ignore local cleanup errors
    }
    if (mongoConnected && mongoDb && filename) {
      const db = mongoDb;
      mongoWriteQueue = mongoWriteQueue
        .then(async () => {
          await db.collection<StoredUploadRecord>(MONGO_COLLECTIONS.uploads).deleteOne({id: filename});
        })
        .catch(() => {
          // ignore upload deletion error
        });
    }
  }
}

async function persistUploadToMongo(file: Express.Multer.File): Promise<void> {
  if (!mongoConnected || !mongoDb) return;
  try {
    const resolved = path.resolve(file.path);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) return;
    const buffer = fs.readFileSync(resolved);
    const record: StoredUploadRecord = {
      id: file.filename,
      originalName: cleanString(file.originalname, 180) || file.filename,
      mimeType: cleanString(file.mimetype, 120) || 'application/octet-stream',
      sizeBytes: buffer.length,
      dataBase64: buffer.toString('base64'),
      uploadedAt: new Date().toISOString(),
    };
    await mongoDb
      .collection<StoredUploadRecord>(MONGO_COLLECTIONS.uploads)
      .replaceOne({id: record.id}, record, {upsert: true});
    if (IS_VERCEL) {
      try {
        fs.unlinkSync(resolved);
      } catch {
        // ignore temp file cleanup errors
      }
    }
  } catch (err) {
    console.error('MongoDB upload persist failed:', err instanceof Error ? err.message : err);
  }
}

async function sendStoredUpload(
  res: Response,
  rawFilename: string,
  options: {disposition: 'inline' | 'attachment'; notFoundMessage: string},
): Promise<void> {
  const resolvedPath = path.resolve(UPLOADS_DIR, rawFilename);
  if (resolvedPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolvedPath)) {
    if (options.disposition === 'inline') {
      res.setHeader('Cache-Control', 'private, max-age=300');
      res.sendFile(resolvedPath);
    } else {
      res.download(resolvedPath, rawFilename);
    }
    return;
  }

  if (mongoConnected && mongoDb) {
    try {
      const doc = await mongoDb
        .collection<StoredUploadRecord>(MONGO_COLLECTIONS.uploads)
        .findOne({id: rawFilename});
      if (doc && typeof doc.dataBase64 === 'string') {
        const buffer = Buffer.from(doc.dataBase64, 'base64');
        const safeDownloadName = (doc.originalName || rawFilename).replace(/["\r\n]/g, '_');
        res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
        res.setHeader(
          'Content-Disposition',
          `${options.disposition}; filename="${safeDownloadName}"`,
        );
        if (options.disposition === 'inline') {
          res.setHeader('Cache-Control', 'private, max-age=300');
        }
        res.status(200).send(buffer);
        return;
      }
    } catch (err) {
      console.error('MongoDB upload fetch failed:', err instanceof Error ? err.message : err);
    }
  }

  res.status(404).json({error: options.notFoundMessage});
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

interface VerifiedFirebaseUser {
  localId: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  providerIds: string[];
}

async function verifyFirebaseIdTokenDetails(idToken: string): Promise<VerifiedFirebaseUser | null> {
  if (!FIREBASE_WEB_API_KEY || idToken.length < 40 || idToken.length > 4096) return null;
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({idToken}),
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
        displayName?: string;
        providerUserInfo?: Array<{providerId?: string}>;
      }>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user.email) return null;
    const lowerEmail = user.email.trim().toLowerCase();
    const providerIds = Array.isArray(user.providerUserInfo)
      ? user.providerUserInfo
          .map((p) => (typeof p?.providerId === 'string' ? p.providerId : ''))
          .filter(Boolean)
      : [];
    return {
      localId: user.localId,
      email: lowerEmail,
      emailVerified: user.emailVerified === true,
      displayName: cleanString(user.displayName, 120) || lowerEmail.split('@')[0],
      providerIds,
    };
  } catch {
    return null;
  }
}

async function verifyFirebaseIdToken(idToken: string): Promise<AnyPortalAuthPayload | null> {
  const user = await verifyFirebaseIdTokenDetails(idToken);
  if (!user) return null;
  const isAdminUser = user.emailVerified && user.email === BOOTSTRAPPED_ADMIN_EMAIL;
  return {
    sub: user.localId,
    role: isAdminUser ? 'admin' : 'student',
    email: user.email,
    name: user.displayName,
    source: 'firebase',
  };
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

async function buildExpressApp() {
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

  // On serverless runtimes (Vercel), ensure MongoDB is connected & fresh before handling API calls,
  // and flush queued MongoDB writes before returning JSON responses so Lambdas never freeze mid-write.
  if (IS_VERCEL) {
    app.use('/api', async (_req: Request, res: Response, next: NextFunction) => {
      await refreshMongoCacheIfServerless();
      const origJson = res.json.bind(res);
      res.json = ((body: unknown) => {
        void flushMongoWrites().finally(() => {
          origJson(body);
        });
        return res;
      }) as typeof res.json;
      next();
    });
  }

  // =========================================================================
  // STUDENT & ADMIN PORTAL ROUTES
  // =========================================================================

  app.get('/api/portal/status', (_req: Request, res: Response) => {
    tryReconnectMongoIfNeeded();
    const store = readPortalStore();
    const envPasscodeActive = Boolean(process.env.PORTAL_ADMIN_PASSCODE?.trim());
    const webhookUrl = getConfiguredWebhookUrl();
    const webhookConfigured = Boolean(webhookUrl && isSafeWebhookUrl(webhookUrl));
    const adminCount = getAllAdmins(store).length;
    res.json({
      adminConfigured: envPasscodeActive || adminCount > 0,
      adminCount,
      envPasscodeActive,
      studentCount: store.students.length,
      databaseProvider: mongoConnected ? 'mongodb' : 'local-file',
      mongoConnected,
      webhookConfigured,
    });
  });

  // Authenticated admin test endpoint for SUBMISSION_WEBHOOK_URL
  app.post(
    '/api/portal/admin/webhook/test',
    rateLimitGuard,
    requirePortalAuth('admin'),
    async (_req: AuthenticatedRequest, res: Response) => {
      const testRecord: SubmissionRecord = {
        id: 'TEST-WEBHOOK-CHECK',
        type: 'contact',
        receivedAt: new Date().toISOString(),
        payload: {
          fullName: 'UMBRA Webhook Test',
          email: 'umbravipsecurity@gmail.com',
          message: 'Test notification from UMBRA Portal server.',
        },
      };
      const result = await sendWebhookRequest(testRecord);
      if (!result.sent) {
        res.status(400).json({
          ok: false,
          status: result.status ?? null,
          error: result.reason || 'Webhook test failed.',
        });
        return;
      }
      res.json({
        ok: true,
        status: result.status ?? 200,
        message: 'Test webhook notification delivered successfully.',
      });
    },
  );

  // First-run admin setup when PORTAL_ADMIN_PASSCODE is unset and no admin exists yet
  app.post('/api/portal/admin/bootstrap', rateLimitGuard, (req: Request, res: Response) => {
    const envPasscode = process.env.PORTAL_ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(403).json({
        error:
          'An administrator passcode is configured in server secrets. Use Admin Sign Up with your authorization code or Admin Sign-In.',
      });
      return;
    }

    const store = readPortalStore();
    if (getAllAdmins(store).length > 0) {
      res.status(409).json({
        error:
          'Primary administrator already exists. Use Admin Sign Up with an invite code or Admin Sign-In.',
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
    store.admins = [adminRecord];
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

  // Administrator Sign-Up:
  // - First admin (when no admins exist and PORTAL_ADMIN_PASSCODE is unset) can register directly.
  // - Additional admins require either PORTAL_ADMIN_PASSCODE or a valid single-use invite code.
  app.post('/api/portal/admin/register', rateLimitGuard, (req: Request, res: Response) => {
    const honeypot = cleanString(req.body?.website_honeypot, 100);
    if (honeypot) {
      res.status(400).json({error: 'Registration rejected by spam filter.'});
      return;
    }

    const fullName = cleanString(req.body?.fullName, 120);
    const email = cleanString(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const confirmPassword =
      typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : password;
    const authorizationCode = cleanString(req.body?.authorizationCode, 120);

    if (fullName.length < 2) {
      res.status(400).json({error: 'Please enter the administrator full name.'});
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({error: 'Please enter a valid administrator email address.'});
      return;
    }
    if (password.length < 8) {
      res.status(400).json({error: 'Password must be at least 8 characters long.'});
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({error: 'Passwords do not match. Please re-enter them.'});
      return;
    }

    const store = readPortalStore();
    const existingAdmins = getAllAdmins(store);
    if (existingAdmins.some((a) => a.email === email)) {
      res.status(409).json({
        error: 'An administrator account with this email address already exists. Please use Admin Login.',
      });
      return;
    }

    const envPasscode = process.env.PORTAL_ADMIN_PASSCODE?.trim();
    const requiresAuthCode = Boolean(envPasscode) || existingAdmins.length > 0;
    let matchedInvite: AdminInviteRecord | null = null;

    if (requiresAuthCode) {
      if (!authorizationCode) {
        res.status(403).json({
          error:
            'An administrator authorization code or one-time invite code is required to register a new admin account.',
        });
        return;
      }

      const matchesEnvPasscode = Boolean(
        envPasscode && safeEqualStrings(authorizationCode, envPasscode),
      );

      if (!matchesEnvPasscode) {
        const nowMs = Date.now();
        const invites = store.adminInvites ?? [];
        matchedInvite =
          invites.find(
            (inv) =>
              !inv.usedAt &&
              Date.parse(inv.expiresAt) > nowMs &&
              verifyPassword(authorizationCode.toUpperCase(), inv.codeHash),
          ) ?? null;

        if (!matchedInvite) {
          appendLoginLog(store, {
            role: 'admin',
            userId: 'ADMIN-SIGNUP-DENIED',
            identifier: email,
            displayName: fullName,
            event: 'Admin Sign-Up Denied (Invalid Authorization Code)',
            success: false,
            ipAddress: getClientIp(req),
          });
          savePortalStore(store);
          res.status(403).json({
            error:
              'Invalid or expired authorization / invite code. Ask an existing administrator for a valid invite code.',
          });
          return;
        }
      }
    }

    const now = new Date().toISOString();
    const nextSeq = String(existingAdmins.length + 1).padStart(3, '0');
    const adminId =
      existingAdmins.length === 0 ? 'ADMIN-001' : `ADMIN-${nextSeq}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const adminRecord: AdminCredentialRecord = {
      id: adminId,
      fullName,
      email,
      passwordHash: hashPassword(password),
      createdAt: now,
      lastLoginAt: now,
    };

    const updatedAdmins = [...existingAdmins, adminRecord];
    store.admins = updatedAdmins;
    store.admin = store.admin ?? adminRecord;

    if (matchedInvite) {
      matchedInvite.usedAt = now;
      matchedInvite.usedByEmail = email;
    }

    appendLoginLog(store, {
      role: 'admin',
      userId: adminRecord.id,
      identifier: adminRecord.email,
      displayName: adminRecord.fullName,
      event:
        existingAdmins.length === 0
          ? 'Primary Administrator Signed Up & Signed In'
          : matchedInvite
            ? `Admin Signed Up via Invite (${matchedInvite.label})`
            : 'Admin Signed Up with Server Passcode',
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

  // Existing signed-in admin generates a one-time invite code (valid 7 days) for a new admin
  app.post(
    '/api/portal/admin/invites',
    rateLimitGuard,
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const label = cleanString(req.body?.label, 80) || 'New Administrator Invite';
      const rawPartA = crypto.randomBytes(2).toString('hex').toUpperCase();
      const rawPartB = crypto.randomBytes(2).toString('hex').toUpperCase();
      const rawPartC = crypto.randomBytes(2).toString('hex').toUpperCase();
      const inviteCode = `UMB-ADM-${rawPartA}-${rawPartB}-${rawPartC}`;

      const now = new Date();
      const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();

      const inviteRecord: AdminInviteRecord = {
        id: `INV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        label,
        codeHash: hashPassword(inviteCode),
        createdBy: req.auth?.email || req.auth?.name || 'Administrator',
        createdAt: now.toISOString(),
        expiresAt,
        usedAt: null,
        usedByEmail: null,
      };

      const store = readPortalStore();
      const currentInvites = Array.isArray(store.adminInvites) ? store.adminInvites : [];
      store.adminInvites = [inviteRecord, ...currentInvites].slice(0, 50);

      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Generated Admin Invite Code (${label})`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);

      res.status(201).json({
        inviteCode,
        invite: sanitizeInviteForClient(inviteRecord),
      });
    },
  );

  // Google Sign-In & Sign-Up (verified server-side; stores 100% of Academy records in MongoDB)
  app.post('/api/portal/google-auth', rateLimitGuard, async (req: Request, res: Response) => {
    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
    const role = req.body?.role === 'admin' ? 'admin' : req.body?.role === 'student' ? 'student' : null;
    const intent = req.body?.intent === 'signup' ? 'signup' : 'login';
    const requestedTrack = cleanString(req.body?.programmeTrack, 120);
    const authorizationCode = cleanString(req.body?.authorizationCode, 120);

    if (!idToken || idToken.length < 40) {
      res.status(400).json({error: 'Missing or invalid Google authentication token.'});
      return;
    }
    if (!role) {
      res.status(400).json({error: 'Invalid portal role requested.'});
      return;
    }

    const verifiedUser = await verifyFirebaseIdTokenDetails(idToken);
    if (!verifiedUser) {
      res.status(401).json({
        error: 'Unable to verify your Google sign-in token. Please try signing in again.',
      });
      return;
    }
    if (!verifiedUser.emailVerified) {
      res.status(401).json({
        error: 'Your Google email address must be verified before signing in to the portal.',
      });
      return;
    }
    if (!verifiedUser.providerIds.includes('google.com')) {
      res.status(401).json({
        error: 'Please complete authentication using a Google account.',
      });
      return;
    }

    const store = readPortalStore();
    const now = new Date().toISOString();
    const verifiedEmail = verifiedUser.email;
    const verifiedName = verifiedUser.displayName;

    if (role === 'admin') {
      const existingAdmins = getAllAdmins(store);
      const existingAdmin = existingAdmins.find((a) => a.email === verifiedEmail);

      if (existingAdmin) {
        existingAdmin.lastLoginAt = now;
        if (store.admin && store.admin.id === existingAdmin.id) {
          store.admin.lastLoginAt = now;
        }
        appendLoginLog(store, {
          role: 'admin',
          userId: existingAdmin.id,
          identifier: existingAdmin.email,
          displayName: existingAdmin.fullName,
          event: 'Admin Signed In with Google',
          success: true,
          ipAddress: getClientIp(req),
        });
        savePortalStore(store);

        const token = signSessionToken({
          sub: existingAdmin.id,
          role: 'admin',
          email: existingAdmin.email,
          name: existingAdmin.fullName,
        });
        res.json({
          token,
          user: {
            id: existingAdmin.id,
            role: 'admin',
            fullName: existingAdmin.fullName,
            email: existingAdmin.email,
          },
        });
        return;
      }

      const isBootstrappedOwner = verifiedEmail === BOOTSTRAPPED_ADMIN_EMAIL;
      let matchedInvite: AdminInviteRecord | null = null;
      let authorizedByPasscode = false;

      if (!isBootstrappedOwner) {
        const envPasscode = process.env.PORTAL_ADMIN_PASSCODE?.trim();
        const requiresAuthCode = Boolean(envPasscode) || existingAdmins.length > 0;

        if (intent === 'signup' && !requiresAuthCode) {
          // First admin setup when no admins exist and no passcode is configured
        } else if (intent === 'signup' && authorizationCode) {
          authorizedByPasscode = Boolean(
            envPasscode && safeEqualStrings(authorizationCode, envPasscode),
          );
          if (!authorizedByPasscode) {
            const nowMs = Date.now();
            const invites = store.adminInvites ?? [];
            matchedInvite =
              invites.find(
                (inv) =>
                  !inv.usedAt &&
                  Date.parse(inv.expiresAt) > nowMs &&
                  verifyPassword(authorizationCode.toUpperCase(), inv.codeHash),
              ) ?? null;
          }
          if (!authorizedByPasscode && !matchedInvite) {
            appendLoginLog(store, {
              role: 'admin',
              userId: 'ADMIN-GOOGLE-DENIED',
              identifier: verifiedEmail,
              displayName: verifiedName,
              event: 'Admin Google Sign-Up Denied (Invalid Authorization Code)',
              success: false,
              ipAddress: getClientIp(req),
            });
            savePortalStore(store);
            res.status(403).json({
              error:
                'Invalid or expired authorization / invite code. Ask an existing administrator for a valid invite code.',
            });
            return;
          }
        } else {
          appendLoginLog(store, {
            role: 'admin',
            userId: 'ADMIN-GOOGLE-DENIED',
            identifier: verifiedEmail,
            displayName: verifiedName,
            event: 'Admin Google Sign-In Denied (Account Not Authorized)',
            success: false,
            ipAddress: getClientIp(req),
          });
          savePortalStore(store);
          res.status(403).json({
            error:
              'This Google account is not registered as an administrator. Use Admin Sign Up with a valid authorization or invite code.',
          });
          return;
        }
      }

      const nextSeq = String(existingAdmins.length + 1).padStart(3, '0');
      const adminId =
        existingAdmins.length === 0
          ? 'ADMIN-001'
          : `ADMIN-${nextSeq}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

      const adminRecord: AdminCredentialRecord = {
        id: adminId,
        fullName: verifiedName,
        email: verifiedEmail,
        passwordHash: hashPassword(crypto.randomBytes(32).toString('hex')),
        createdAt: now,
        lastLoginAt: now,
      };

      store.admins = [...existingAdmins, adminRecord];
      store.admin = store.admin ?? adminRecord;
      if (matchedInvite) {
        matchedInvite.usedAt = now;
        matchedInvite.usedByEmail = verifiedEmail;
      }

      appendLoginLog(store, {
        role: 'admin',
        userId: adminRecord.id,
        identifier: adminRecord.email,
        displayName: adminRecord.fullName,
        event: isBootstrappedOwner
          ? 'Primary Administrator Signed In with Google'
          : matchedInvite
            ? `Admin Signed Up with Google via Invite (${matchedInvite.label})`
            : authorizedByPasscode
              ? 'Admin Signed Up with Google via Server Passcode'
              : 'Primary Administrator Signed Up with Google',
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

      res.status(isBootstrappedOwner ? 200 : 201).json({
        token,
        user: {
          id: adminRecord.id,
          role: 'admin',
          fullName: adminRecord.fullName,
          email: adminRecord.email,
        },
      });
      return;
    }

    // Student Google Sign-In / Sign-Up
    const existingStudent = store.students.find((s) => s.email === verifiedEmail);
    if (existingStudent) {
      existingStudent.lastLoginAt = now;
      appendLoginLog(store, {
        role: 'student',
        userId: existingStudent.id,
        identifier: `${existingStudent.studentId} (${existingStudent.email})`,
        displayName: existingStudent.fullName,
        event: 'Student Signed In with Google',
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);

      const token = signSessionToken({
        sub: existingStudent.id,
        role: 'student',
        email: existingStudent.email,
        name: existingStudent.fullName,
      });
      res.json({
        token,
        user: {
          id: existingStudent.id,
          role: 'student',
          studentId: existingStudent.studentId,
          fullName: existingStudent.fullName,
          email: existingStudent.email,
        },
        student: sanitizeStudentForClient(existingStudent),
      });
      return;
    }

    // New student via Google Sign-In / Sign-Up
    const defaultTrack = 'Physical Security & Manned Guarding';
    const programmeTrack =
      requestedTrack && Object.prototype.hasOwnProperty.call(COURSE_TRACK_PRICING, requestedTrack)
        ? requestedTrack
        : defaultTrack;

    let maxSeq = store.students.length;
    for (const s of store.students) {
      const m = /UMB-STU-\d{4}-(\d+)/.exec(s.studentId);
      if (m) {
        const n = Number.parseInt(m[1], 10);
        if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
      }
    }
    const seq = String(maxSeq + 1).padStart(3, '0');
    const courseFeeNaira = getCourseFeeNaira(programmeTrack);

    const student: StudentRecord = {
      id: `stu_${crypto.randomUUID()}`,
      studentId: `UMB-STU-2026-${seq}`,
      fullName: verifiedName,
      email: verifiedEmail,
      phone: 'Pending Verification',
      programmeTrack,
      cohort: '2026 Cohort A',
      durationWeeks: getCourseDurationWeeks(programmeTrack),
      status: 'Active',
      clearanceStatus: 'Pending Review',
      attendancePercent: 0,
      certificateApproved: false,
      certificateNumber: null,
      certificateApprovedAt: null,
      certificateApprovedBy: null,
      passportUrl: null,
      passportFilename: null,
      passportStoredFilename: null,
      passportUploadedAt: null,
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
      passwordHash: hashPassword(crypto.randomBytes(32).toString('hex')),
      createdAt: now,
      lastLoginAt: now,
      modules: createStarterModules(programmeTrack),
      schedule: createStarterSchedule(programmeTrack, store),
    };

    store.students.push(student);
    appendLoginLog(store, {
      role: 'student',
      userId: student.id,
      identifier: `${student.studentId} (${student.email})`,
      displayName: student.fullName,
      event: 'Student Signed Up with Google (Awaiting Passport & Tuition Payment)',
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
  });

  // Student self-registration (supports multipart/form-data with passport photo or JSON)
  app.post('/api/portal/student/register', rateLimitGuard, (req: Request, res: Response) => {
    const handleRegister = async (uploadErr?: unknown) => {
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
        await persistUploadToMongo(req.file);
        passportStoredFilename = req.file.filename;
        passportFilename = cleanString(req.file.originalname, 140) || req.file.filename;
        passportUrl = `/api/portal/students/passport/${encodeURIComponent(req.file.filename)}`;
        passportUploadedAt = now;
      }

      let maxSeq = store.students.length;
      for (const s of store.students) {
        const m = /UMB-STU-\d{4}-(\d+)/.exec(s.studentId);
        if (m) {
          const n = Number.parseInt(m[1], 10);
          if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
        }
      }
      const seq = String(maxSeq + 1).padStart(3, '0');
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
        attendancePercent: 0,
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
        schedule: createStarterSchedule(programmeTrack, store),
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
      uploadPassportFile.single('passport')(req, res, (err: unknown) => {
        void handleRegister(err);
      });
    } else {
      void handleRegister();
    }
  });

  // Upload or replace student passport photograph (Express student or Firebase Google student)
  app.post(
    '/api/portal/student/passport',
    rateLimitGuard,
    requireAnyPortalAuth(),
    (req: AnyAuthenticatedRequest, res: Response) => {
      uploadPassportFile.single('passport')(req, res, (uploadErr: unknown) => {
        void (async () => {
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

          await persistUploadToMongo(req.file);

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
        })();
      });
    },
  );

  // Authenticated passport photo fetch (owning student or admin; supports Express or Firebase token)
  app.get(
    '/api/portal/students/passport/:filename',
    requireAnyPortalAuth(),
    async (req: AnyAuthenticatedRequest, res: Response) => {
      const rawFilename = cleanString(req.params.filename, 180);
      if (!/^passport_[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i.test(rawFilename)) {
        res.status(400).json({error: 'Invalid passport filename.'});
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

      await sendStoredUpload(res, rawFilename, {
        disposition: 'inline',
        notFoundMessage: 'Passport photograph not found.',
      });
    },
  );

  // Student submits course tuition payment reference & optional receipt proof
  app.post(
    '/api/portal/student/payment',
    rateLimitGuard,
    requireAnyPortalAuth(),
    (req: AnyAuthenticatedRequest, res: Response) => {
      const handlePayment = async (uploadErr?: unknown) => {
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
          await persistUploadToMongo(req.file);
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
        uploadReceiptFile.single('receipt')(req, res, (err: unknown) => {
          void handlePayment(err);
        });
      } else {
        void handlePayment();
      }
    },
  );

  // Authenticated payment receipt fetch (owning student or admin; Express or Firebase token)
  app.get(
    '/api/portal/students/receipt/:filename',
    requireAnyPortalAuth(),
    async (req: AnyAuthenticatedRequest, res: Response) => {
      const rawFilename = cleanString(req.params.filename, 180);
      if (!/^receipt_[a-zA-Z0-9._-]+\.(pdf|jpg|jpeg|png|webp)$/i.test(rawFilename)) {
        res.status(400).json({error: 'Invalid receipt filename.'});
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

      await sendStoredUpload(res, rawFilename, {
        disposition: 'attachment',
        notFoundMessage: 'Payment receipt not found.',
      });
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
      const registeredAdmins = getAllAdmins(store);
      const matchedAdmin = registeredAdmins.find((a) => a.email === lowerEmail) ?? null;

      // Support registered admin email + password even when PORTAL_ADMIN_PASSCODE is also set
      if (matchedAdmin && verifyPassword(password, matchedAdmin.passwordHash)) {
        matchedAdmin.lastLoginAt = new Date().toISOString();
        store.admins = registeredAdmins;
        if (store.admin?.id === matchedAdmin.id) {
          store.admin = matchedAdmin;
        }
        appendLoginLog(store, {
          role: 'admin',
          userId: matchedAdmin.id,
          identifier: matchedAdmin.email,
          displayName: matchedAdmin.fullName,
          event: 'Admin Login Success',
          success: true,
          ipAddress,
        });
        savePortalStore(store);

        const token = signSessionToken({
          sub: matchedAdmin.id,
          role: 'admin',
          email: matchedAdmin.email,
          name: matchedAdmin.fullName,
        });

        res.json({
          token,
          user: {
            id: matchedAdmin.id,
            role: 'admin',
            fullName: matchedAdmin.fullName,
            email: matchedAdmin.email,
          },
        });
        return;
      }

      if (envPasscode && isValidEmail(lowerEmail) && safeEqualStrings(password, envPasscode)) {
        const displayName = matchedAdmin?.fullName || store.admin?.fullName || 'Portal Administrator';
        appendLoginLog(store, {
          role: 'admin',
          userId: matchedAdmin?.id || 'ADMIN-ENV',
          identifier: lowerEmail,
          displayName,
          event: 'Admin Login Success',
          success: true,
          ipAddress,
        });
        savePortalStore(store);

        const token = signSessionToken({
          sub: matchedAdmin?.id || 'ADMIN-ENV',
          role: 'admin',
          email: lowerEmail,
          name: displayName,
        });
        res.json({
          token,
          user: {
            id: matchedAdmin?.id || 'ADMIN-ENV',
            role: 'admin',
            fullName: displayName,
            email: lowerEmail,
          },
        });
        return;
      }

      if (!envPasscode && registeredAdmins.length === 0) {
        res.status(400).json({
          error: 'No administrator account exists yet. Please switch to the Admin Sign Up tab.',
        });
        return;
      }

      appendLoginLog(store, {
        role: 'admin',
        userId: matchedAdmin?.id || 'ADMIN-UNKNOWN',
        identifier: lowerEmail || identifier,
        displayName: matchedAdmin?.fullName || 'Administrator',
        event: 'Admin Login Failed',
        success: false,
        ipAddress,
      });
      savePortalStore(store);
      res.status(401).json({error: 'Invalid administrator email or password.'});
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

  // Student Forgot Password — Step 1: Request a one-time reset code (non-enumerating)
  app.post('/api/portal/student/forgot-password', rateLimitGuard, async (req: Request, res: Response) => {
    const identifier = cleanString(req.body?.identifier, 160).toLowerCase();
    if (!identifier || identifier.length < 3) {
      res.status(400).json({error: 'Please enter your Student ID or registered email address.'});
      return;
    }

    const store = readPortalStore();
    const student = store.students.find(
      (s) => s.email === identifier || s.studentId.toLowerCase() === identifier,
    );

    if (student) {
      const now = new Date().toISOString();
      student.resetRequestedAt = now;
      appendLoginLog(store, {
        role: 'student',
        userId: student.id,
        identifier: `${student.studentId} (${student.email})`,
        displayName: student.fullName,
        event: 'Student Password Reset Requested',
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);

      // Alert Academy operations via webhook if configured (non-blocking)
      void notifyWebhook({
        id: makeRefId('RST'),
        type: 'contact',
        receivedAt: now,
        payload: {
          fullName: student.fullName,
          email: student.email,
          message: `Password reset requested for Student ID ${student.studentId}. Issue a one-time reset code from the Admin Dashboard.`,
        },
      });
    }

    res.json({
      ok: true,
      message:
        'If an account matches that Student ID or email, a password reset request has been sent to the Academy Administrator. Once you receive your one-time reset code, enter it below to set a new password.',
    });
  });

  // Student Forgot Password — Step 2: Verify one-time reset code and set new password
  app.post('/api/portal/student/reset-password', rateLimitGuard, (req: Request, res: Response) => {
    const identifier = cleanString(req.body?.identifier, 160).toLowerCase();
    const resetCode = cleanString(req.body?.resetCode, 64).toUpperCase();
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const confirmPassword =
      typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : newPassword;
    const ipAddress = getClientIp(req);

    if (!identifier || !resetCode) {
      res.status(400).json({error: 'Please enter your Student ID/email and one-time reset code.'});
      return;
    }
    if (newPassword.length < 8) {
      res.status(400).json({error: 'New password must be at least 8 characters long.'});
      return;
    }
    if (newPassword !== confirmPassword) {
      res.status(400).json({error: 'Passwords do not match. Please re-enter them.'});
      return;
    }

    const store = readPortalStore();
    const student = store.students.find(
      (s) => s.email === identifier || s.studentId.toLowerCase() === identifier,
    );

    const isExpired =
      !student?.resetCodeExpiresAt || Date.parse(student.resetCodeExpiresAt) <= Date.now();
    const codeValid =
      Boolean(student?.resetCodeHash) &&
      !isExpired &&
      verifyPassword(resetCode, student!.resetCodeHash!);

    if (!student || !codeValid) {
      appendLoginLog(store, {
        role: 'student',
        userId: student?.id || 'UNKNOWN',
        identifier,
        displayName: student?.fullName || 'Unknown Student',
        event: 'Student Password Reset Failed (Invalid or Expired Code)',
        success: false,
        ipAddress,
      });
      savePortalStore(store);
      res.status(400).json({
        error:
          'Invalid or expired reset code. Request a new code from the Academy Administrator and try again.',
      });
      return;
    }

    student.passwordHash = hashPassword(newPassword);
    student.resetCodeHash = null;
    student.resetCodeExpiresAt = null;
    student.resetRequestedAt = null;
    appendLoginLog(store, {
      role: 'student',
      userId: student.id,
      identifier: `${student.studentId} (${student.email})`,
      displayName: student.fullName,
      event: 'Student Password Reset Completed',
      success: true,
      ipAddress,
    });
    savePortalStore(store);

    res.json({
      ok: true,
      message: 'Your password has been updated. You can now sign in with your new password.',
    });
  });

  // Admin generates a single-use 30-minute student password reset code (stored hashed in MongoDB)
  app.post(
    '/api/portal/admin/students/:id/reset-code',
    rateLimitGuard,
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const student = store.students.find((s) => s.id === req.params.id);
      if (!student) {
        res.status(404).json({error: 'Student record not found.'});
        return;
      }

      const partA = crypto.randomBytes(2).toString('hex').toUpperCase();
      const partB = crypto.randomBytes(2).toString('hex').toUpperCase();
      const resetCode = `UMB-RST-${partA}-${partB}`;
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

      student.resetCodeHash = hashPassword(resetCode);
      student.resetCodeExpiresAt = expiresAt;
      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Generated Password Reset Code for ${student.studentId}`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);

      res.status(201).json({
        resetCode,
        expiresAt,
        studentId: student.studentId,
      });
    },
  );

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

  // Student submits/updates admission application (UC2)
  app.post(
    '/api/portal/student/admission/apply',
    rateLimitGuard,
    requirePortalAuth('student'),
    (req: AuthenticatedRequest, res: Response) => {
      const highestQualification = cleanString(req.body?.highestQualification, 120);
      const emergencyContact = cleanString(req.body?.emergencyContact, 120);
      const admissionStatement = cleanMultiline(req.body?.admissionStatement, 1000);

      if (!highestQualification || !emergencyContact) {
        res.status(400).json({
          error: 'Please enter your highest qualification and an emergency contact.',
        });
        return;
      }

      const store = readPortalStore();
      const student = store.students.find((s) => s.id === req.auth?.sub);
      if (!student) {
        res.status(404).json({error: 'Student record not found.'});
        return;
      }

      student.highestQualification = highestQualification;
      student.emergencyContact = emergencyContact;
      student.admissionStatement = admissionStatement;
      if (!student.admissionSubmittedAt) {
        student.admissionSubmittedAt = new Date().toISOString();
      }
      if (student.admissionStatus !== 'Approved') {
        student.admissionStatus = 'Submitted';
      }

      appendLoginLog(store, {
        role: 'student',
        userId: student.id,
        identifier: `${student.studentId} (${student.email})`,
        displayName: student.fullName,
        event: 'Submitted Admission Application Details',
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);

      res.json({student: sanitizeStudentForClient(student)});
    },
  );

  // Student uploads an admission document (UC3)
  app.post(
    '/api/portal/student/admission/documents',
    rateLimitGuard,
    requirePortalAuth('student'),
    (req: AuthenticatedRequest, res: Response) => {
      uploadAdmissionDocFile.single('document')(req, res, (uploadErr: unknown) => {
        void (async () => {
          if (uploadErr) {
            removeUploadIfSafe(req.file?.path);
            res.status(400).json({
              error:
                uploadErr instanceof Error
                  ? uploadErr.message
                  : 'Unable to upload admission document.',
            });
            return;
          }
          if (!req.file) {
            res.status(400).json({
              error: 'Please choose a PDF, JPG, PNG, or WEBP document (max 5 MB).',
            });
            return;
          }

          const docType = cleanString(req.body?.docType, 80);
          if (!VALID_ADMISSION_DOC_TYPES.has(docType)) {
            removeUploadIfSafe(req.file.path);
            res.status(400).json({error: 'Please select a valid admission document type.'});
            return;
          }

          const uploadedResolved = path.resolve(req.file.path);
          if (!uploadedResolved.startsWith(UPLOADS_DIR + path.sep)) {
            removeUploadIfSafe(req.file.path);
            res.status(400).json({error: 'Invalid document storage path.'});
            return;
          }

          const store = readPortalStore();
          const student = store.students.find((s) => s.id === req.auth?.sub);
          if (!student) {
            removeUploadIfSafe(req.file.path);
            res.status(404).json({error: 'Student record not found.'});
            return;
          }

          await persistUploadToMongo(req.file);

          const docs = Array.isArray(student.admissionDocuments) ? student.admissionDocuments : [];
          const docRecord: StudentAdmissionDocument = {
            id: `doc-${crypto.randomUUID()}`,
            docType,
            filename: cleanString(req.file.originalname, 180) || req.file.filename,
            storedFilename: req.file.filename,
            url: `/api/portal/students/admission-doc/${encodeURIComponent(req.file.filename)}`,
            uploadedAt: new Date().toISOString(),
          };
          docs.unshift(docRecord);
          student.admissionDocuments = docs.slice(0, 20);

          appendLoginLog(store, {
            role: 'student',
            userId: student.id,
            identifier: `${student.studentId} (${student.email})`,
            displayName: student.fullName,
            event: `Uploaded Admission Document (${docType})`,
            success: true,
            ipAddress: getClientIp(req),
          });
          savePortalStore(store);

          res.status(201).json({
            document: {
              id: docRecord.id,
              docType: docRecord.docType,
              filename: docRecord.filename,
              url: docRecord.url,
              uploadedAt: docRecord.uploadedAt,
            },
            student: sanitizeStudentForClient(student),
          });
        })();
      });
    },
  );

  // Authenticated download of a student's admission document (owning student or admin)
  app.get(
    '/api/portal/students/admission-doc/:filename',
    requireAnyPortalAuth(),
    async (req: AnyAuthenticatedRequest, res: Response) => {
      const rawFilename = cleanString(req.params.filename, 180);
      if (!/^admdoc_[a-zA-Z0-9._-]+\.(pdf|jpg|jpeg|png|webp)$/i.test(rawFilename)) {
        res.status(400).json({error: 'Invalid document filename.'});
        return;
      }

      const authInfo = req.anyAuth!;
      let authorized = authInfo.role === 'admin';
      if (!authorized && authInfo.source === 'express') {
        const store = readPortalStore();
        authorized = store.students.some(
          (s) =>
            s.id === authInfo.sub &&
            Array.isArray(s.admissionDocuments) &&
            s.admissionDocuments.some((d) => d.storedFilename === rawFilename),
        );
      }

      if (!authorized) {
        res.status(403).json({error: 'You are not authorised to access this document.'});
        return;
      }

      await sendStoredUpload(res, rawFilename, {
        disposition: 'attachment',
        notFoundMessage: 'Admission document not found.',
      });
    },
  );

  // Student registers for an additional Academy course (UC7)
  app.post(
    '/api/portal/student/courses/enroll',
    rateLimitGuard,
    requirePortalAuth('student'),
    (req: AuthenticatedRequest, res: Response) => {
      const courseTitle = cleanString(req.body?.title, 160);
      if (!courseTitle || !(courseTitle in COURSE_TRACK_PRICING)) {
        res.status(400).json({error: 'Please select a valid Umbra Training Academy course.'});
        return;
      }

      const store = readPortalStore();
      const student = store.students.find((s) => s.id === req.auth?.sub);
      if (!student) {
        res.status(404).json({error: 'Student record not found.'});
        return;
      }

      const existing = Array.isArray(student.enrolledCourses) && student.enrolledCourses.length > 0
        ? student.enrolledCourses
        : [
            {
              code: COURSE_TRACK_CODES[student.programmeTrack] ?? 'UMB-100',
              title: student.programmeTrack,
              feeNaira:
                typeof student.courseFeeNaira === 'number' && student.courseFeeNaira > 0
                  ? student.courseFeeNaira
                  : getCourseFeeNaira(student.programmeTrack),
              durationWeeks: student.durationWeeks || getCourseDurationWeeks(student.programmeTrack),
              enrolledAt: student.createdAt,
              status: student.paymentStatus === 'Paid' ? ('In Progress' as const) : ('Enrolled' as const),
            },
          ];

      if (existing.some((c) => c.title.toLowerCase() === courseTitle.toLowerCase())) {
        res.status(409).json({error: 'You are already registered for this course.'});
        return;
      }

      const newEnrollment: StudentEnrolledCourse = {
        code: COURSE_TRACK_CODES[courseTitle] ?? 'UMB-100',
        title: courseTitle,
        feeNaira: getCourseFeeNaira(courseTitle),
        durationWeeks: getCourseDurationWeeks(courseTitle),
        enrolledAt: new Date().toISOString(),
        status: 'Enrolled',
      };
      student.enrolledCourses = [...existing, newEnrollment];

      appendLoginLog(store, {
        role: 'student',
        userId: student.id,
        identifier: `${student.studentId} (${student.email})`,
        displayName: student.fullName,
        event: `Registered for Course (${newEnrollment.code} · ${newEnrollment.title})`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);

      res.status(201).json({
        course: newEnrollment,
        student: sanitizeStudentForClient(student),
      });
    },
  );

  // Public Certificate Verification Lookup (UC32 — returns minimal non-PII confirmation)
  app.get(
    '/api/portal/certificates/verify/:certificateNumber',
    rateLimitGuard,
    (req: Request, res: Response) => {
      const certNum = cleanString(req.params.certificateNumber, 80).toUpperCase();
      if (!certNum || certNum.length < 5) {
        res.status(400).json({valid: false, error: 'Please enter a valid certificate number.'});
        return;
      }
      const store = readPortalStore();
      const matched = store.students.find(
        (s) =>
          s.certificateApproved === true &&
          typeof s.certificateNumber === 'string' &&
          s.certificateNumber.toUpperCase() === certNum,
      );
      if (!matched) {
        res.status(404).json({
          valid: false,
          error: 'No approved Academy certificate matches that certificate number.',
        });
        return;
      }
      res.json({
        valid: true,
        certificateNumber: matched.certificateNumber,
        fullName: matched.fullName,
        programmeTrack: matched.programmeTrack,
        cohort: matched.cohort,
        issuedAt: matched.certificateApprovedAt ?? matched.createdAt,
      });
    },
  );

  // Admin Portal Overview (Students, Login Logs, Protected Submissions, Assignments, Exams & Admins)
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
        admins: getAllAdmins(store).map(sanitizeAdminForClient),
        adminInvites: (store.adminInvites ?? []).map(sanitizeInviteForClient),
        customCourses: store.customCourses ?? [],
        academySchedules: store.academySchedules ?? [],
        academyInstructors: store.academyInstructors ?? [],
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

      let maxSeq = store.students.length;
      for (const s of store.students) {
        const m = /UMB-STU-\d{4}-(\d+)/.exec(s.studentId);
        if (m) {
          const n = Number.parseInt(m[1], 10);
          if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
        }
      }
      const seq = String(maxSeq + 1).padStart(3, '0');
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
        attendancePercent: 0,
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
        schedule: createStarterSchedule(programmeTrack, store),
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
        student.resetCodeHash = null;
        student.resetCodeExpiresAt = null;
        student.resetRequestedAt = null;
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

      const nextAdmissionStatus = cleanString(req.body?.admissionStatus, 32);
      if (
        nextAdmissionStatus === 'Draft' ||
        nextAdmissionStatus === 'Submitted' ||
        nextAdmissionStatus === 'Under Review' ||
        nextAdmissionStatus === 'Approved' ||
        nextAdmissionStatus === 'Rejected'
      ) {
        student.admissionStatus = nextAdmissionStatus;
        if (nextAdmissionStatus === 'Approved') {
          student.clearanceStatus = 'Verified';
        }
        appendLoginLog(store, {
          role: 'admin',
          userId: req.auth?.sub || 'ADMIN',
          identifier: req.auth?.email || 'admin',
          displayName: req.auth?.name || 'Administrator',
          event: `Set Admission Status "${nextAdmissionStatus}" for ${student.studentId}`,
          success: true,
          ipAddress: getClientIp(req),
        });
      }

      savePortalStore(store);
      res.json({student: sanitizeStudentForClient(student)});
    },
  );

  // Admin permanently deletes a student record and cascades related uploads, submissions, and student login logs
  app.delete(
    '/api/portal/admin/students/:id',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const idx = store.students.findIndex((s) => s.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({error: 'Student record not found.'});
        return;
      }

      const [student] = store.students.splice(idx, 1);

      if (student.passportStoredFilename) {
        removeUploadIfSafe(path.resolve(UPLOADS_DIR, student.passportStoredFilename));
      }
      if (student.paymentReceiptStoredFilename) {
        removeUploadIfSafe(path.resolve(UPLOADS_DIR, student.paymentReceiptStoredFilename));
      }
      for (const doc of student.admissionDocuments || []) {
        if (doc.storedFilename) {
          removeUploadIfSafe(path.resolve(UPLOADS_DIR, doc.storedFilename));
        }
      }

      store.assignmentSubmissions = store.assignmentSubmissions.filter((sub) => {
        const matches =
          sub.studentDocId === student.id ||
          sub.uid === student.id ||
          sub.studentIdCode === student.studentId;
        if (matches && sub.attachmentStoredFilename) {
          removeUploadIfSafe(path.resolve(UPLOADS_DIR, sub.attachmentStoredFilename));
        }
        return !matches;
      });

      store.examSubmissions = store.examSubmissions.filter(
        (sub) =>
          sub.studentDocId !== student.id &&
          sub.uid !== student.id &&
          sub.studentIdCode !== student.studentId,
      );

      store.loginLogs = store.loginLogs.filter(
        (log) => !(log.role === 'student' && log.userId === student.id),
      );

      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Deleted Student Record (${student.studentId})`,
        success: true,
        ipAddress: getClientIp(req),
      });

      savePortalStore(store);
      res.json({deleted: true, id: student.id, studentId: student.studentId});
    },
  );

  // Admin removes an extra administrator account (cannot remove self, owner, or the last remaining admin)
  app.delete(
    '/api/portal/admin/admins/:id',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const targetId = cleanString(req.params.id, 120);
      if (!targetId) {
        res.status(400).json({error: 'Invalid administrator ID.'});
        return;
      }
      if (targetId === req.auth?.sub) {
        res.status(400).json({error: 'You cannot remove the administrator account you are currently signed in with.'});
        return;
      }
      const store = readPortalStore();
      const admins = getAllAdmins(store);
      const target = admins.find((a) => a.id === targetId);
      if (!target) {
        res.status(404).json({error: 'Administrator account not found.'});
        return;
      }
      if (target.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
        res.status(400).json({error: 'The primary owner administrator account cannot be removed.'});
        return;
      }
      if (admins.length <= 1) {
        res.status(400).json({error: 'At least one administrator account must remain active.'});
        return;
      }
      const remaining = admins.filter((a) => a.id !== targetId);
      store.admins = remaining;
      if (store.admin && store.admin.id === targetId) {
        store.admin = remaining[0] ?? null;
      }
      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Removed Administrator Account (${target.email})`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);
      res.json({deleted: true, id: targetId, email: target.email});
    },
  );

  // Admin: Manage Courses & Programmes CRUD
  app.post(
    '/api/portal/admin/courses',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const code = cleanString(req.body?.code, 30).toUpperCase();
      const title = cleanString(req.body?.title, 160);
      const category = cleanString(req.body?.category, 80) || 'Core & Protection';
      const summary = cleanMultiline(req.body?.summary, 500);
      const durationWeeksRaw = Number(req.body?.durationWeeks);
      const feeNairaRaw = Number(req.body?.feeNaira);

      if (!code || title.length < 3) {
        res.status(400).json({error: 'Course code and title are required.'});
        return;
      }
      if (!Number.isFinite(durationWeeksRaw) || durationWeeksRaw < 1 || durationWeeksRaw > 52) {
        res.status(400).json({error: 'Duration must be between 1 and 52 weeks.'});
        return;
      }
      if (!Number.isFinite(feeNairaRaw) || feeNairaRaw < 5000 || feeNairaRaw > 5000000) {
        res.status(400).json({error: 'Fee must be between ₦5,000 and ₦5,000,000.'});
        return;
      }

      const now = new Date().toISOString();
      const store = readPortalStore();
      const courses = Array.isArray(store.customCourses) ? store.customCourses : [];
      const record: AcademyCourseRecord = {
        id: `crs_${crypto.randomUUID()}`,
        code,
        title,
        category,
        durationWeeks: Math.round(durationWeeksRaw),
        feeNaira: Math.round(feeNairaRaw),
        summary,
        active: req.body?.active !== false,
        createdBy: req.auth?.name || req.auth?.email || 'Administrator',
        createdAt: now,
        updatedAt: now,
      };
      courses.unshift(record);
      store.customCourses = courses;
      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Added Course Programme (${record.code} · ${record.title})`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);
      res.status(201).json({course: record});
    },
  );

  app.delete(
    '/api/portal/admin/courses/:id',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const existing = Array.isArray(store.customCourses) ? store.customCourses : [];
      const idx = existing.findIndex((c) => c.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({error: 'Custom course not found.'});
        return;
      }
      const [removed] = existing.splice(idx, 1);
      store.customCourses = existing;
      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Removed Course Programme (${removed.code})`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);
      res.json({removedId: removed.id});
    },
  );

  // Admin: Manage Training Schedules CRUD (syncs matching track sessions into student timetables)
  app.post(
    '/api/portal/admin/schedules',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const dateLabel = cleanString(req.body?.dateLabel, 80);
      const title = cleanString(req.body?.title, 140);
      const programmeTrack = cleanString(req.body?.programmeTrack, 140) || 'All Programmes';
      const venue = cleanString(req.body?.venue, 140);
      const instructor = cleanString(req.body?.instructor, 120) || 'Lead Academy Instructor';

      if (!dateLabel || !title || !venue) {
        res.status(400).json({error: 'Date label, session title, and venue are required.'});
        return;
      }

      const store = readPortalStore();
      const schedules = Array.isArray(store.academySchedules) ? store.academySchedules : [];
      const record: AcademyScheduleRecord = {
        id: `sch_${crypto.randomUUID()}`,
        dateLabel,
        title,
        programmeTrack,
        venue,
        instructor,
        createdBy: req.auth?.name || req.auth?.email || 'Administrator',
        createdAt: new Date().toISOString(),
      };
      schedules.unshift(record);
      store.academySchedules = schedules;

      // Propagate to matching students' timetables
      for (const stu of store.students) {
        if (
          programmeTrack === 'All Programmes' ||
          stu.programmeTrack.toLowerCase() === programmeTrack.toLowerCase()
        ) {
          stu.schedule.push({
            id: record.id,
            dateLabel: record.dateLabel,
            title: record.title,
            venue: record.venue,
            instructor: record.instructor,
          });
        }
      }

      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Added Training Session (${record.title})`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);
      res.status(201).json({schedule: record});
    },
  );

  app.delete(
    '/api/portal/admin/schedules/:id',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const existing = Array.isArray(store.academySchedules) ? store.academySchedules : [];
      const idx = existing.findIndex((s) => s.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({error: 'Training schedule not found.'});
        return;
      }
      const [removed] = existing.splice(idx, 1);
      store.academySchedules = existing;
      for (const stu of store.students) {
        stu.schedule = stu.schedule.filter((item) => item.id !== removed.id);
      }
      savePortalStore(store);
      res.json({removedId: removed.id});
    },
  );

  // Admin: Manage & Assign Instructors CRUD
  app.post(
    '/api/portal/admin/instructors',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const fullName = cleanString(req.body?.fullName, 120);
      const specialty = cleanString(req.body?.specialty, 120);
      const email = cleanString(req.body?.email, 160).toLowerCase();
      const phone = cleanString(req.body?.phone, 40);
      const assignedTracksRaw = Array.isArray(req.body?.assignedTracks)
        ? req.body.assignedTracks
        : [];
      const assignedTracks = assignedTracksRaw
        .map((t: unknown) => cleanString(t, 140))
        .filter(Boolean)
        .slice(0, 12);

      if (fullName.length < 2 || !specialty) {
        res.status(400).json({error: 'Instructor name and specialty are required.'});
        return;
      }
      if (email && !isValidEmail(email)) {
        res.status(400).json({error: 'Please enter a valid instructor email.'});
        return;
      }

      const store = readPortalStore();
      const instructors = Array.isArray(store.academyInstructors) ? store.academyInstructors : [];
      const record: AcademyInstructorRecord = {
        id: `ins_${crypto.randomUUID()}`,
        fullName,
        specialty,
        email,
        phone,
        assignedTracks,
        active: true,
        createdAt: new Date().toISOString(),
      };
      instructors.unshift(record);
      store.academyInstructors = instructors;

      appendLoginLog(store, {
        role: 'admin',
        userId: req.auth?.sub || 'ADMIN',
        identifier: req.auth?.email || 'admin',
        displayName: req.auth?.name || 'Administrator',
        event: `Added Instructor (${record.fullName})`,
        success: true,
        ipAddress: getClientIp(req),
      });
      savePortalStore(store);
      res.status(201).json({instructor: record});
    },
  );

  app.patch(
    '/api/portal/admin/instructors/:id',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const instructors = Array.isArray(store.academyInstructors) ? store.academyInstructors : [];
      const instructor = instructors.find((i) => i.id === req.params.id);
      if (!instructor) {
        res.status(404).json({error: 'Instructor not found.'});
        return;
      }
      if (Array.isArray(req.body?.assignedTracks)) {
        instructor.assignedTracks = req.body.assignedTracks
          .map((t: unknown) => cleanString(t, 140))
          .filter(Boolean)
          .slice(0, 12);
      }
      if (typeof req.body?.active === 'boolean') {
        instructor.active = req.body.active;
      }
      if (typeof req.body?.specialty === 'string' && req.body.specialty.trim()) {
        instructor.specialty = cleanString(req.body.specialty, 120);
      }
      savePortalStore(store);
      res.json({instructor});
    },
  );

  app.delete(
    '/api/portal/admin/instructors/:id',
    requirePortalAuth('admin'),
    (req: AuthenticatedRequest, res: Response) => {
      const store = readPortalStore();
      const existing = Array.isArray(store.academyInstructors) ? store.academyInstructors : [];
      const idx = existing.findIndex((i) => i.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({error: 'Instructor not found.'});
        return;
      }
      const [removed] = existing.splice(idx, 1);
      store.academyInstructors = existing;
      savePortalStore(store);
      res.json({removedId: removed.id});
    },
  );

  // Student submits or updates an ungraded assignment (JSON or multipart file upload)
  app.post(
    '/api/portal/student/assignments/submit',
    requirePortalAuth('student'),
    (req: AuthenticatedRequest, res: Response) => {
      uploadAssignmentFile.single('attachment')(req, res, (uploadErr: unknown) => {
        void (async () => {
          const cleanupFile = () => {
            if (req.file?.path) {
              removeUploadIfSafe(req.file.path);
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
            await persistUploadToMongo(req.file);
            // Replace previous uploaded file if student resubmits before grading
            if (existing?.attachmentStoredFilename) {
              removeUploadIfSafe(path.resolve(UPLOADS_DIR, existing.attachmentStoredFilename));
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
        })();
      });
    },
  );

  // Authenticated download of uploaded assignment files (owner student or admin only)
  app.get(
    '/api/portal/assignments/file/:filename',
    requirePortalAuth(),
    async (req: AuthenticatedRequest, res: Response) => {
      const rawFilename = cleanString(req.params.filename, 180);
      if (!/^[a-zA-Z0-9._-]+$/.test(rawFilename)) {
        res.status(400).json({error: 'Invalid filename.'});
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

      await sendStoredUpload(res, rawFilename, {
        disposition: 'attachment',
        notFoundMessage: 'Assignment attachment not found.',
      });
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

      if (req.file) {
        await persistUploadToMongo(req.file);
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

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({error: 'API endpoint not found.'});
  });

  await initMongoAcademyStore();
  return app;
}

let cachedServerlessAppPromise: Promise<express.Express> | null = null;

export async function createApp(): Promise<express.Express> {
  if (!cachedServerlessAppPromise) {
    cachedServerlessAppPromise = buildExpressApp();
  }
  return cachedServerlessAppPromise;
}

async function startServer() {
  const app = await createApp();
  const httpServer = http.createServer(app);

  if (!IS_PRODUCTION && !IS_VERCEL) {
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
  } else if (!IS_VERCEL) {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir, {index: false}));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const shutdown = () => {
    void closeMongoAcademyStore().finally(() => {
      httpServer.close(() => process.exit(0));
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`UMBRA VIP server listening on http://0.0.0.0:${PORT}`);
  });
}

const isDirectRun =
  !IS_VERCEL &&
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
