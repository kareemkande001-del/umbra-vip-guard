# UMBRA VIP Portal — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` are denied (`allow read, write: if false`).
2. **Admin Privilege Integrity**:
   - Admin status is strictly determined via `/admins/{uid}` existence or verified email matching the bootstrapped admin account (`kareemkande001@gmail.com` with `request.auth.token.email_verified == true`).
   - Students cannot self-assign admin status, create `/admins/*` docs, or forge `'admin'` login logs.
3. **Student PII Isolation & Ownership**:
   - `/students/{studentId}` contains PII (`email`, `phone`, `fullName`). Reads (`get`, `list`) are strictly restricted to the owning student (`resource.data.uid == request.auth.uid` / `studentId == request.auth.uid`) or a verified Admin.
   - Student self-registration enforces `studentId == request.auth.uid`, `data.uid == request.auth.uid`, `data.durationWeeks == 4`, `data.status == 'Active'`, `data.clearanceStatus == 'Pending Review'`, `data.attendancePercent == 100`, `data.paymentStatus == 'Pending Payment'`, `data.paymentVerifiedAt == null`, `data.paymentVerifiedBy == null`, and `data.createdAt == request.time`.
   - Students cannot escalate `attendancePercent`, `clearanceStatus`, `durationWeeks`, `courseFeeNaira`, `paymentStatus: 'Paid'`, `paymentVerifiedAt`, `paymentVerifiedBy`, or `uid`, and cannot alter profile records once `status == 'Completed'`.
   - Passport & receipt URLs must be authenticated `/api/portal/students/(passport|receipt)/...` paths or `https://` URLs (never base64 `data:` blobs or `javascript:` URLs).
4. **Master Gate Subcollection Sync (`/students/{studentId}/modules/{moduleId}`) & Payment Gate**:
   - Access to weekly coursework modules, assignment submissions, and final exam submissions requires checking parent `/students/{studentId}` via `exists()` and `get()`, AND verifying `parent.paymentStatus == 'Paid'` for student writes/reads of coursework.
   - Students may update only `status`, `studentNote`, and `updatedAt` on non-completed modules after payment verification; only Admins can assign `score`, verify tuition payments, or reopen `Completed` modules.
5. **Immutable Audit Logs (`/loginLogs/{logId}`)**:
   - Login logs cannot be updated or deleted by any client.
   - Students may only read/list their own logs (`resource.data.uid == request.auth.uid`) and create logs strictly for `uid == request.auth.uid` with `role == 'student'`.
   - Verified Admins can list all login logs and create admin logs.

## 2. Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Student Read**: `GET /students/{uid}` with `auth = null`.
2. **Cross-Student PII Read**: Student A (`uid_A`) tries `GET /students/{uid_B}`.
3. **Blanket Student List Scrape**: Student A runs unfiltered `LIST /students` without `where('uid', '==', uid_A)`.
4. **Self-Elevation via Admin Doc**: Student A writes `/admins/{uid_A}` (`{ uid: uid_A, email: 'a@test.com', fullName: 'Attacker', ... }`).
5. **Unverified Admin Email Spoof**: Token with `email: 'kareemkande001@gmail.com'` and `email_verified: false` tries `LIST /students`.
6. **Shadow / Ghost Field Injection**: Student A creates `/students/{uid_A}` with extra field `isAdmin: true` or `scholarship: true`.
7. **Self-Attendance / Clearance Tampering**: Student A updates `/students/{uid_A}` changing `attendancePercent: 100` or `clearanceStatus: 'Verified'`.
8. **Training Duration Tampering**: Student A creates `/students/{uid_A}` with `durationWeeks: 12` (must be `4`).
9. **Client Timestamp Forgery**: Student A creates `/students/{uid_A}` with past client `createdAt` instead of `request.time`.
10. **Module Score Tampering (Master Gate)**: Student A updates `/students/{uid_A}/modules/w1` with `score: 99`.
11. **Terminal State Bypass**: Student A updates `/students/{uid_A}/modules/w1` after `status` is `'Completed'`.
12. **Audit Log Tampering / Role Forgery**: Student A updates/deletes `/loginLogs/{logId}` OR creates a `/loginLogs/{logId}` with `role: 'admin'`.
13. **Tuition Self-Approval Bypass**: Student A updates `/students/{uid_A}` setting `paymentStatus: 'Paid'` or modifying `courseFeeNaira`.
14. **Unpaid Coursework / Exam Bypass**: Student A (with `paymentStatus == 'Pending Payment'`) creates or updates `/students/{uid_A}/modules/week-1`, `/assignmentSubmissions/*`, or `/examSubmissions/*`.
15. **Malicious / Base64 Passport URL**: Student A updates `passportUrl` with `data:image/png;base64,...` or `javascript:alert(1)`.
