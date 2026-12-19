import {assertFails, assertSucceeds, initializeTestEnvironment} from '@firebase/rules-unit-testing';
import fs from 'node:fs';

/**
 * Firestore Security Rules Verification Suite ("Dirty Dozen" Phase 0 TDD)
 * Targets: /admins/{adminId}, /students/{studentId}, /students/{studentId}/modules/{moduleId}, /loginLogs/{logId}
 */
export async function runRulesSecuritySuite() {
  const rules = fs.readFileSync('firestore.rules', 'utf8');
  const testEnv = await initializeTestEnvironment({
    projectId: 'umbra-vip-security-test',
    firestore: {rules},
  });

  const adminCtx = testEnv.authenticatedContext('admin_uid', {
    email: 'kareemkande001@gmail.com',
    email_verified: true,
  });
  const unverifiedAdminCtx = testEnv.authenticatedContext('spoof_admin', {
    email: 'kareemkande001@gmail.com',
    email_verified: false,
  });
  const studentACtx = testEnv.authenticatedContext('student_a', {
    email: 'student.a@example.com',
    email_verified: true,
  });
  const studentBCtx = testEnv.authenticatedContext('student_b', {
    email: 'student.b@example.com',
    email_verified: true,
  });
  const unauthCtx = testEnv.unauthenticatedContext();

  // 1. Unauthenticated read rejected
  await assertFails(unauthCtx.firestore().doc('students/student_a').get());
  // 2. Cross-student PII read rejected
  await assertFails(studentACtx.firestore().doc('students/student_b').get());
  // 3. Blanket student list rejected
  await assertFails(studentACtx.firestore().collection('students').get());
  // 4. Student writing admin doc rejected
  await assertFails(
    studentACtx.firestore().doc('admins/student_a').set({
      uid: 'student_a',
      email: 'student.a@example.com',
      fullName: 'Attacker',
    }),
  );
  // 5. Unverified admin email spoof rejected
  await assertFails(unverifiedAdminCtx.firestore().collection('students').get());
  // 6. Shadow field rejected
  await assertFails(
    studentACtx.firestore().doc('students/student_a').set({
      uid: 'student_a',
      studentId: 'UMB-STU-2026-A',
      fullName: 'Student A',
      email: 'student.a@example.com',
      phone: '08012345678',
      programmeTrack: 'Security Operations & Guarding',
      cohort: '2026 Cohort A',
      durationWeeks: 4,
      status: 'Active',
      clearanceStatus: 'Verified',
      attendancePercent: 100,
      authProvider: 'google',
      isAdmin: true,
    }),
  );
  // 7. Attendance tampering rejected
  await assertFails(studentACtx.firestore().doc('students/student_a').update({attendancePercent: 100}));
  // 8. Duration tampering rejected
  await assertFails(studentACtx.firestore().doc('students/student_a').update({durationWeeks: 12}));
  // 9. Client timestamp forgery rejected
  await assertFails(
    studentACtx.firestore().doc('students/student_a').set({
      uid: 'student_a',
      createdAt: new Date('2020-01-01T00:00:00Z'),
    }),
  );
  // 10. Module score tampering rejected
  await assertFails(
    studentACtx.firestore().doc('students/student_a/modules/week-1').update({score: 99}),
  );
  // 11. Cross-student module access rejected
  await assertFails(
    studentBCtx.firestore().doc('students/student_a/modules/week-1').get(),
  );
  // 12. Audit log mutation & role forgery rejected
  await assertFails(studentACtx.firestore().doc('loginLogs/log-1').delete());
  await assertFails(
    studentACtx.firestore().doc('loginLogs/log-forge').set({
      uid: 'student_a',
      role: 'admin',
      identifier: 'student.a@example.com',
      displayName: 'Student A',
      event: 'Forged Admin Log',
      provider: 'google',
      success: true,
    }),
  );

  // 13. Tuition payment self-approval & fee tampering rejected
  await assertFails(
    studentACtx.firestore().doc('students/student_a').update({paymentStatus: 'Paid'}),
  );
  await assertFails(
    studentACtx.firestore().doc('students/student_a').update({courseFeeNaira: 10000}),
  );
  // 14. Malicious / base64 passport URL rejected
  await assertFails(
    studentACtx.firestore().doc('students/student_a').update({
      passportUrl: 'javascript:alert(1)',
      passportFilename: 'bad.png',
    }),
  );
  await assertFails(
    studentACtx.firestore().doc('students/student_a').update({
      passportUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==',
      passportFilename: 'blob.png',
    }),
  );
  // 15. Unpaid student coursework & exam submissions rejected
  await assertFails(
    studentACtx.firestore().doc('examSubmissions/student_a__UMB-EXAM-2026').set({
      studentDocId: 'student_a',
      uid: 'student_a',
      examCode: 'UMB-EXAM-2026',
    }),
  );

  // Valid admin read succeeds
  await assertSucceeds(adminCtx.firestore().collection('students').get());

  await testEnv.cleanup();
}
