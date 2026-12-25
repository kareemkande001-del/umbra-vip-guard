import React, {useMemo, useState} from 'react';
import {CheckCircle2, Download, IdCard, Lock, Printer, ShieldCheck} from 'lucide-react';
import academyLogoImg from '../assets/images/umbra_academy_logo.png';
import {formatCourseDuration} from '../data/siteData';
import {useAuthenticatedMediaSrc} from './AuthenticatedPassportImage';
import {UmbraAcademyLogo} from './UmbraAcademyLogo';
import {UmbraOfficialSeal, drawOfficialSealOnCanvas} from './UmbraOfficialSeal';

export interface CredentialStudent {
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
  createdAt: string;
  modules: {
    id: string;
    code: string;
    title: string;
    status: 'Not Started' | 'In Progress' | 'Completed';
    score: number | null;
  }[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'UA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatDateShort(iso: string | null | undefined): string {
  if (!iso) return new Date().toLocaleDateString('en-NG', {year: 'numeric', month: 'short', day: '2-digit'});
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-NG', {year: 'numeric', month: 'short', day: '2-digit'});
}

function triggerCanvasDownload(canvas: HTMLCanvasElement, filename: string) {
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function drawAcademyShieldOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Outer shield
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(24, -26);
  ctx.lineTo(24, -1);
  ctx.bezierCurveTo(24, 15, 13, 29, 0, 35);
  ctx.bezierCurveTo(-13, 29, -24, 15, -24, -1);
  ctx.lineTo(-24, -26);
  ctx.closePath();
  ctx.fillStyle = '#171C2B';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#C6A66B';
  ctx.stroke();

  // Academic diamond cap
  ctx.beginPath();
  ctx.moveTo(0, -21);
  ctx.lineTo(13, -15);
  ctx.lineTo(0, -9);
  ctx.lineTo(-13, -15);
  ctx.closePath();
  ctx.fillStyle = '#C6A66B';
  ctx.fill();

  // Open book emblem
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.lineTo(0, 5);
  ctx.lineTo(11, 2);
  ctx.lineTo(11, 14);
  ctx.lineTo(0, 17);
  ctx.lineTo(-11, 14);
  ctx.closePath();
  ctx.fillStyle = '#101116';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  ctx.restore();
}

async function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('image load failed'));
      el.src = src;
    });
  } catch {
    return null;
  }
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

async function downloadIdCardPng(
  student: CredentialStudent,
  passportImageSrc?: string | null,
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1020;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Card background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 1020, 640);

  // Header bar
  ctx.fillStyle = '#171C2B';
  ctx.fillRect(0, 0, 1020, 156);
  ctx.fillStyle = '#C6A66B';
  ctx.fillRect(0, 156, 1020, 6);

  // Official Academy logo inside rounded white badge (with vector shield fallback)
  const logoImg = await loadCanvasImage(academyLogoImg);
  if (logoImg) {
    drawRoundedRectPath(ctx, 44, 24, 154, 108, 10);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#C6A66B';
    ctx.stroke();

    const maxW = 140;
    const maxH = 96;
    const ratio = logoImg.width / logoImg.height;
    let drawW = maxW;
    let drawH = drawW / ratio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * ratio;
    }
    ctx.drawImage(logoImg, 44 + (154 - drawW) / 2, 24 + (108 - drawH) / 2, drawW, drawH);
  } else {
    drawAcademyShieldOnCanvas(ctx, 104, 78, 1.35);
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px Inter, Arial, sans-serif';
  ctx.fillText('UMBRA TRAINING ACADEMY', 222, 74);
  ctx.fillStyle = '#C6A66B';
  ctx.font = '600 16px monospace';
  ctx.fillText('OFFICIAL STUDENT IDENTIFICATION CARD · UMBRA ACADEMY', 222, 108);

  // Passport frame (real photo when available, initials fallback)
  ctx.fillStyle = '#171C2B';
  ctx.fillRect(54, 210, 196, 224);

  let drewPhoto = false;
  if (passportImageSrc) {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('image load failed'));
        el.src = passportImageSrc;
      });
      const frameRatio = 196 / 224;
      const imgRatio = img.width / img.height;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;
      if (imgRatio > frameRatio) {
        sw = img.height * frameRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / frameRatio;
        sy = 0;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 54, 210, 196, 224);
      drewPhoto = true;
    } catch {
      drewPhoto = false;
    }
  }

  if (!drewPhoto) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 64px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(getInitials(student.fullName), 152, 342);
    ctx.textAlign = 'left';
  }

  ctx.strokeStyle = '#C6A66B';
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 210, 196, 224);

  // Details
  ctx.fillStyle = '#9D7D43';
  ctx.font = 'bold 17px monospace';
  ctx.fillText(`STUDENT ID: ${student.studentId}`, 290, 232);

  ctx.fillStyle = '#171C2B';
  ctx.font = 'bold 34px Inter, Arial, sans-serif';
  ctx.fillText(student.fullName.slice(0, 32), 290, 282);

  ctx.fillStyle = '#475569';
  ctx.font = '600 20px Inter, Arial, sans-serif';
  ctx.fillText(`Track: ${student.programmeTrack}`, 290, 330);
  const durationLabel = formatCourseDuration(student.durationWeeks, student.programmeTrack);
  ctx.fillText(`Duration: ${durationLabel}  ·  Cohort: ${student.cohort}`, 290, 368);
  ctx.fillText(`Clearance: ${student.clearanceStatus}  ·  Status: ${student.status}`, 290, 406);
  ctx.fillText(`Issued: ${formatDateShort(student.createdAt)}`, 290, 444);

  // Official Embossed Seal
  drawOfficialSealOnCanvas(ctx, 898, 412, 74, 'VERIFIED', 'ABUJA · NG');

  // Footer strip
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(0, 520, 1020, 120);
  ctx.fillStyle = '#171C2B';
  ctx.font = '600 15px monospace';
  ctx.fillText('UMBRA VIP SECURITY SERVICES LIMITED · AREA 10, GARKI, ABUJA', 54, 572);
  ctx.fillStyle = '#475569';
  ctx.font = '14px monospace';
  ctx.fillText(`VERIFIED ENROLMENT RECORD · ${student.email}`, 54, 602);

  triggerCanvasDownload(canvas, `${student.studentId}-ID-Card.png`);
}

async function downloadCertificatePng(student: CredentialStudent) {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 980;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Outer parchment border
  ctx.fillStyle = '#171C2B';
  ctx.fillRect(0, 0, 1400, 980);
  ctx.fillStyle = '#FAF8F3';
  ctx.fillRect(36, 36, 1328, 908);

  // Gold double frame
  ctx.strokeStyle = '#C6A66B';
  ctx.lineWidth = 5;
  ctx.strokeRect(56, 56, 1288, 868);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(68, 68, 1264, 844);

  // Official Academy Crest Logo centered at top (multiply blends white bg into parchment)
  const logoImg = await loadCanvasImage(academyLogoImg);
  if (logoImg) {
    const drawH = 166;
    const drawW = drawH * (logoImg.width / logoImg.height);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(logoImg, 700 - drawW / 2, 86, drawW, drawH);
    ctx.restore();
  } else {
    drawAcademyShieldOnCanvas(ctx, 700, 152, 1.5);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9D7D43';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('UMBRA VIP SECURITY SERVICES LIMITED · ABUJA, NIGERIA', 700, 286);

  ctx.fillStyle = '#171C2B';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('CERTIFICATE OF COMPLETION', 700, 344);

  ctx.fillStyle = '#334155';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('This certifies that', 700, 412);

  ctx.fillStyle = '#171C2B';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(student.fullName, 700, 482);

  ctx.fillStyle = '#475569';
  ctx.font = '18px monospace';
  ctx.fillText(`STUDENT ID: ${student.studentId}`, 700, 524);

  const certDurationLabel = formatCourseDuration(student.durationWeeks, student.programmeTrack);
  ctx.fillStyle = '#334155';
  ctx.font = '22px Georgia, serif';
  ctx.fillText(`has successfully completed the ${certDurationLabel} programme in`, 700, 582);

  ctx.fillStyle = '#171C2B';
  ctx.font = 'bold 30px Inter, Arial, sans-serif';
  ctx.fillText(student.programmeTrack.toUpperCase(), 700, 634);

  ctx.fillStyle = '#475569';
  ctx.font = '18px Inter, Arial, sans-serif';
  ctx.fillText(`Cohort: ${student.cohort}  ·  Duration: ${certDurationLabel}`, 700, 676);

  // Signatures & Approval block with centered Official Seal
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(130, 822);
  ctx.lineTo(470, 822);
  ctx.moveTo(930, 822);
  ctx.lineTo(1270, 822);
  ctx.stroke();

  ctx.fillStyle = '#171C2B';
  ctx.font = 'bold 18px Inter, Arial, sans-serif';
  ctx.fillText(student.certificateApprovedBy || 'Academy Administrator', 130, 852);
  ctx.fillStyle = '#475569';
  ctx.font = '14px monospace';
  ctx.fillText('ADMINISTRATOR APPROVAL', 130, 877);

  // Official embossed circular seal centered in footer
  drawOfficialSealOnCanvas(ctx, 700, 818, 82, 'OFFICIAL SEAL', 'CERTIFIED');

  ctx.textAlign = 'right';
  ctx.fillStyle = '#171C2B';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(student.certificateNumber || 'UMB-CERT-2026', 1270, 852);
  ctx.fillStyle = '#475569';
  ctx.font = '14px monospace';
  ctx.fillText(`ISSUED: ${formatDateShort(student.certificateApprovedAt)}`, 1270, 877);

  triggerCanvasDownload(canvas, `${student.studentId}-Certificate.png`);
}

export const StudentIdCardView: React.FC<{
  student: CredentialStudent;
  passportImageSrc?: string | null;
}> = ({student, passportImageSrc}) => {
  const barcodeBars = useMemo(() => {
    const seed = student.studentId + student.fullName;
    const bars: number[] = [];
    for (let i = 0; i < 36; i++) {
      const code = seed.charCodeAt(i % seed.length);
      bars.push((code + i * 7) % 3 === 0 ? 3 : (code + i) % 2 === 0 ? 2 : 1);
    }
    return bars;
  }, [student.studentId, student.fullName]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-xl text-[#171C2B]">
            Academy Student Identification Card
          </h2>
          <p className="text-sm text-[#475569]">
            Automatically generated upon Training Academy sign-up for campus &amp; briefing verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <button
            type="button"
            onClick={() => void downloadIdCardPng(student, passportImageSrc)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-bold hover:bg-[#101116] cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
            <span>Download ID Card (PNG)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-slate-300 bg-white text-xs font-semibold text-[#171C2B] hover:border-[#171C2B] cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print Card</span>
          </button>
        </div>
      </div>

      {/* Rendered Digital Student ID Card */}
      <div className="max-w-2xl rounded-xl overflow-hidden border-2 border-[#171C2B] bg-white shadow-lg">
        <div className="bg-[#171C2B] px-6 py-4 border-b-4 border-[#C6A66B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <UmbraAcademyLogo variant="dark" size="sm" showWordmark showSubmark={false} />
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
              Student Identity Card
            </p>
            <p className="text-xs font-mono text-white tabular-nums">{student.studentId}</p>
          </div>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          <div className="sm:col-span-4 flex flex-col items-center gap-3">
            <div className="w-32 h-36 rounded-lg bg-[#171C2B] border-2 border-[#C6A66B] overflow-hidden flex flex-col items-center justify-center text-white">
              {passportImageSrc ? (
                <img
                  src={passportImageSrc}
                  alt={`Passport photograph for ${student.fullName}`}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <>
                  <span className="font-display font-extrabold text-4xl tracking-tight text-white">
                    {getInitials(student.fullName)}
                  </span>
                  <span className="mt-2 text-[10px] font-mono uppercase tracking-widest text-[#C6A66B]">
                    Cadet
                  </span>
                </>
              )}
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>{student.clearanceStatus}</span>
            </div>
          </div>

          <div className="sm:col-span-8 space-y-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#9D7D43]">
                Full Name
              </p>
              <h3 className="font-display font-bold text-2xl text-[#171C2B] leading-tight">
                {student.fullName}
              </h3>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div>
                <dt className="text-[#475569]">Programme Track</dt>
                <dd className="font-semibold text-[#171C2B]">{student.programmeTrack}</dd>
              </div>
              <div>
                <dt className="text-[#475569]">Training Duration</dt>
                <dd className="font-semibold text-[#171C2B]">
                  {formatCourseDuration(student.durationWeeks, student.programmeTrack)} ({student.cohort})
                </dd>
              </div>
              <div>
                <dt className="text-[#475569]">Enrolment Status</dt>
                <dd className="font-semibold text-[#171C2B]">{student.status}</dd>
              </div>
              <div>
                <dt className="text-[#475569]">Issued Date</dt>
                <dd className="font-mono text-xs text-[#171C2B]">
                  {formatDateShort(student.createdAt)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="bg-[#F8F9FB] border-t border-slate-200 px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-[#475569]">
            <IdCard className="w-4 h-4 text-[#171C2B] shrink-0" aria-hidden="true" />
            <span>Area 10, Garki, Abuja · Valid for active Training Academy cohorts</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <UmbraOfficialSeal size="sm" statusLabel="VERIFIED" subLabel="ABUJA · NG" />
            <div className="flex items-end gap-[2px] h-7" aria-hidden="true">
              {barcodeBars.map((w, idx) => (
                <span
                  key={idx}
                  className={`bg-[#171C2B] h-full block ${
                    w === 3 ? 'w-[3px]' : w === 2 ? 'w-[2px]' : 'w-px'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AcademyCertificateView: React.FC<{student: CredentialStudent}> = ({student}) => {
  const completedCount = student.modules.filter((m) => m.status === 'Completed').length;
  const totalCount = Math.max(4, student.modules.length);
  const courseworkDone = student.status === 'Completed' || completedCount >= totalCount;
  const isApproved = Boolean(student.certificateApproved) && student.status === 'Completed';

  if (!isApproved) {
    return (
      <div className="max-w-3xl p-8 rounded-xl bg-white border border-slate-200 space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-[#171C2B] text-[#C6A66B] flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#9D7D43]">
              Administrator-Gated Certification
            </p>
            <h2 className="font-display font-bold text-xl text-[#171C2B]">
              {courseworkDone
                ? 'Training Completed — Pending Administrator Approval'
                : 'Certificate Locked Until Course Completion & Admin Approval'}
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              {courseworkDone
                ? 'Your assigned coursework is complete. An Academy Administrator will review your evaluations and approve your official Certificate of Completion.'
                : 'Complete all required course modules and final evaluation, then wait for an Academy Administrator to approve your official Certificate of Completion.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-lg bg-[#F8F9FB] border border-slate-200 space-y-1">
            <p className="text-xs font-mono text-[#475569]">Weekly Modules</p>
            <p className="font-display font-bold text-lg text-[#171C2B] tabular-nums">
              {completedCount} / {totalCount} Completed
            </p>
          </div>
          <div className="p-4 rounded-lg bg-[#F8F9FB] border border-slate-200 space-y-1">
            <p className="text-xs font-mono text-[#475569]">Academy Status</p>
            <p className="font-display font-bold text-lg text-[#171C2B]">{student.status}</p>
          </div>
          <div className="p-4 rounded-lg bg-[#F8F9FB] border border-slate-200 space-y-1">
            <p className="text-xs font-mono text-[#475569]">Admin Approval</p>
            <p className="font-display font-bold text-lg text-[#9D7D43]">Pending Approval</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            <span>Administrator Approved · Certificate Ref: {student.certificateNumber}</span>
          </div>
          <h2 className="font-display font-bold text-xl text-[#171C2B]">
            Official Certificate of Completion
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <button
            type="button"
            onClick={() => void downloadCertificatePng(student)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download Certificate (PNG)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-slate-300 bg-white text-xs font-semibold text-[#171C2B] hover:border-[#171C2B] cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print Certificate</span>
          </button>
        </div>
      </div>

      {/* Rendered Official Certificate */}
      <div className="max-w-4xl p-3 sm:p-5 rounded-xl bg-[#171C2B] shadow-xl">
        <div className="bg-[#FAF8F3] border-4 border-[#C6A66B] p-8 sm:p-12 text-center space-y-6">
          <div className="flex justify-center">
            <UmbraAcademyLogo variant="light" size="lg" showWordmark={false} showSubmark={false} />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-[#9D7D43]">
              UMBRA VIP SECURITY SERVICES LIMITED · ABUJA, NIGERIA
            </p>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl tracking-wide text-[#171C2B]">
              CERTIFICATE OF COMPLETION
            </h3>
          </div>

          <div className="space-y-2 py-2">
            <p className="text-sm text-[#475569]">This is to certify that</p>
            <p className="font-display font-bold text-3xl sm:text-4xl text-[#171C2B]">
              {student.fullName}
            </p>
            <p className="text-xs font-mono text-[#475569]">Student ID: {student.studentId}</p>
          </div>

          <div className="space-y-2 max-w-xl mx-auto">
            <p className="text-sm text-[#334155] leading-relaxed">
              has satisfied all coursework, practical drills, and assessment requirements of the{' '}
              <strong>
                {formatCourseDuration(student.durationWeeks, student.programmeTrack)} Training Academy Programme
              </strong>{' '}
              in
            </p>
            <p className="font-display font-bold text-lg sm:text-xl text-[#171C2B] uppercase tracking-wide">
              {student.programmeTrack}
            </p>
            <p className="text-xs font-mono text-[#475569]">{student.cohort}</p>
          </div>

          <div className="pt-8 mt-4 border-t border-[#C6A66B]/40 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end text-left">
            <div>
              <p className="text-xs font-bold text-[#171C2B]">
                {student.certificateApprovedBy || 'Academy Administrator'}
              </p>
              <p className="text-[11px] font-mono uppercase text-[#475569]">
                Approved By Administrator
              </p>
            </div>

            <div className="flex justify-start sm:justify-center">
              <UmbraOfficialSeal size="lg" statusLabel="OFFICIAL SEAL" subLabel="CERTIFIED" />
            </div>

            <div className="sm:text-right">
              <p className="text-xs font-mono font-bold text-[#171C2B]">
                {student.certificateNumber}
              </p>
              <p className="text-[11px] font-mono uppercase text-[#475569]">
                Issued {formatDateShort(student.certificateApprovedAt)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * ADMIN ID CARD & CERTIFICATE TEMPLATE VIEWER
 * Renders official templates with neutral field tokens when no student is
 * selected (zero mock data), or populates live from a real enrolled student.
 * ========================================================================= */
export const AcademyCredentialTemplatesPanel: React.FC<{
  students: CredentialStudent[];
  sessionToken: string | null;
  initialStudentId?: string | null;
}> = ({students, sessionToken, initialStudentId}) => {
  const [selectedId, setSelectedId] = useState<string>(initialStudentId || '');
  const [activeDoc, setActiveDoc] = useState<'both' | 'id' | 'certificate'>('both');

  const selectedStudent = useMemo(
    () => students.find((s) => s.studentId === selectedId) || null,
    [students, selectedId],
  );

  const livePassportSrc = useAuthenticatedMediaSrc(
    selectedStudent?.passportUrl ?? null,
    'express',
    sessionToken,
  );

  const previewData = useMemo(
    () => ({
      isTemplate: !selectedStudent,
      studentId: selectedStudent?.studentId || 'UMB-STU-YYYY-XXX',
      fullName: selectedStudent?.fullName || '[Student Full Name]',
      programmeTrack: selectedStudent?.programmeTrack || '[Programme Track]',
      durationLabel: selectedStudent
        ? formatCourseDuration(selectedStudent.durationWeeks, selectedStudent.programmeTrack)
        : '[Course Duration]',
      cohort: selectedStudent?.cohort || '[Cohort Name]',
      clearanceStatus: selectedStudent?.clearanceStatus || '[Clearance Status]',
      status: selectedStudent?.status || '[Enrolment Status]',
      issuedDate: selectedStudent
        ? formatDateShort(selectedStudent.createdAt)
        : '[Issue Date]',
      certificateNumber: selectedStudent?.certificateNumber || 'UMB-CERT-YYYY-XXX',
      approvedBy: selectedStudent?.certificateApprovedBy || '[Approving Administrator]',
      certIssuedDate: selectedStudent?.certificateApprovedAt
        ? formatDateShort(selectedStudent.certificateApprovedAt)
        : '[Approval Date]',
      certApproved: Boolean(selectedStudent?.certificateApproved),
    }),
    [selectedStudent],
  );

  const templateBars = useMemo(() => {
    const seed = previewData.studentId + previewData.fullName;
    const bars: number[] = [];
    for (let i = 0; i < 36; i++) {
      const code = seed.charCodeAt(i % seed.length);
      bars.push((code + i * 7) % 3 === 0 ? 3 : (code + i) % 2 === 0 ? 2 : 1);
    }
    return bars;
  }, [previewData.studentId, previewData.fullName]);

  return (
    <div className="space-y-8">
      {/* Controls Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-lg text-[#171C2B]">
            Official ID Card &amp; Certificate Templates
          </h2>
          <p className="text-xs text-[#64748B]">
            Inspect the Academy&apos;s official credential layouts. Keep Blank Template selected to
            preview layout fields, or select an enrolled student to preview populated data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <select
            aria-label="Select template or student preview"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="h-9 px-3 rounded-md bg-[#F8F9FB] border border-slate-300 text-xs text-[#171C2B] min-w-[210px]"
          >
            <option value="">Blank Institutional Template</option>
            {students.map((stu) => (
              <option key={stu.studentId} value={stu.studentId}>
                {stu.fullName} ({stu.studentId})
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 bg-[#F8F9FB] border border-slate-200 rounded-md">
            {(
              [
                {id: 'both', label: 'Both'},
                {id: 'id', label: 'ID Card'},
                {id: 'certificate', label: 'Certificate'},
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setActiveDoc(v.id)}
                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                  activeDoc === v.id
                    ? 'bg-[#171C2B] text-white'
                    : 'text-[#475569] hover:text-[#171C2B]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-slate-300 bg-white text-xs font-semibold text-[#171C2B] hover:border-[#171C2B] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* 1. Student Identification Card Template */}
      {(activeDoc === 'both' || activeDoc === 'id') && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#9D7D43]">
                {previewData.isTemplate ? 'Template Preview' : 'Live Student Preview'}
              </p>
              <h3 className="font-display font-bold text-lg text-[#171C2B]">
                Student Identification Card
              </h3>
            </div>

            {selectedStudent && (
              <button
                type="button"
                onClick={() => void downloadIdCardPng(selectedStudent, livePassportSrc)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#171C2B] text-white text-xs font-bold hover:bg-[#101116] whitespace-nowrap cursor-pointer print:hidden self-start sm:self-auto"
              >
                <Download className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
                <span>Download ID PNG</span>
              </button>
            )}
          </div>

          <div className="max-w-2xl rounded-xl overflow-hidden border-2 border-[#171C2B] bg-white shadow-lg">
            <div className="bg-[#171C2B] px-6 py-4 border-b-4 border-[#C6A66B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <UmbraAcademyLogo variant="dark" size="sm" showWordmark showSubmark={false} />
              <div className="text-left sm:text-right">
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
                  Student Identity Card
                </p>
                <p className="text-xs font-mono text-white tabular-nums">{previewData.studentId}</p>
              </div>
            </div>

            <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-4 flex flex-col items-center gap-3">
                <div className="w-32 h-36 rounded-lg bg-[#171C2B] border-2 border-[#C6A66B] overflow-hidden flex flex-col items-center justify-center text-white text-center px-2">
                  {livePassportSrc ? (
                    <img
                      src={livePassportSrc}
                      alt={`Passport photograph for ${previewData.fullName}`}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : previewData.isTemplate ? (
                    <>
                      <IdCard className="w-8 h-8 text-[#C6A66B] mb-2" aria-hidden="true" />
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#CBD5E1]">
                        Passport Photo
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-display font-extrabold text-4xl tracking-tight text-white">
                        {getInitials(previewData.fullName)}
                      </span>
                      <span className="mt-2 text-[10px] font-mono uppercase tracking-widest text-[#C6A66B]">
                        Cadet
                      </span>
                    </>
                  )}
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  <span>{previewData.clearanceStatus}</span>
                </div>
              </div>

              <div className="sm:col-span-8 space-y-4">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#9D7D43]">
                    Full Name
                  </p>
                  <h4
                    className={`font-display font-bold text-2xl leading-tight ${
                      previewData.isTemplate ? 'text-[#64748B]' : 'text-[#171C2B]'
                    }`}
                  >
                    {previewData.fullName}
                  </h4>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div>
                    <dt className="text-[#475569]">Programme Track</dt>
                    <dd className="font-semibold text-[#171C2B]">{previewData.programmeTrack}</dd>
                  </div>
                  <div>
                    <dt className="text-[#475569]">Training Duration</dt>
                    <dd className="font-semibold text-[#171C2B]">
                      {previewData.durationLabel} ({previewData.cohort})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#475569]">Enrolment Status</dt>
                    <dd className="font-semibold text-[#171C2B]">{previewData.status}</dd>
                  </div>
                  <div>
                    <dt className="text-[#475569]">Issued Date</dt>
                    <dd className="font-mono text-xs text-[#171C2B]">{previewData.issuedDate}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="bg-[#F8F9FB] border-t border-slate-200 px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-[#475569]">
                <IdCard className="w-4 h-4 text-[#171C2B] shrink-0" aria-hidden="true" />
                <span>Area 10, Garki, Abuja · Valid for active Training Academy cohorts</span>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <UmbraOfficialSeal
                  size="sm"
                  statusLabel={previewData.isTemplate ? 'OFFICIAL' : 'VERIFIED'}
                  subLabel="ABUJA · NG"
                />
                <div className="flex items-end gap-[2px] h-7" aria-hidden="true">
                  {templateBars.map((w, idx) => (
                    <span
                      key={idx}
                      className={`bg-[#171C2B] h-full block ${
                        w === 3 ? 'w-[3px]' : w === 2 ? 'w-[2px]' : 'w-px'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Official Certificate of Completion Template */}
      {(activeDoc === 'both' || activeDoc === 'certificate') && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.14em] text-[#9D7D43]">
                {previewData.isTemplate
                  ? 'Template Preview'
                  : previewData.certApproved
                    ? 'Issued Certificate'
                    : 'Draft Preview (Not Yet Approved)'}
              </p>
              <h3 className="font-display font-bold text-lg text-[#171C2B]">
                Certificate of Completion
              </h3>
            </div>

            {selectedStudent && (
              <button
                type="button"
                onClick={() => void downloadCertificatePng(selectedStudent)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#C6A66B] text-[#101116] text-xs font-bold hover:bg-[#DFC28A] whitespace-nowrap cursor-pointer print:hidden self-start sm:self-auto"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Certificate PNG</span>
              </button>
            )}
          </div>

          <div className="max-w-4xl p-3 sm:p-5 rounded-xl bg-[#171C2B] shadow-xl">
            <div className="bg-[#FAF8F3] border-4 border-[#C6A66B] p-8 sm:p-12 text-center space-y-6">
              <div className="flex justify-center">
                <UmbraAcademyLogo variant="light" size="lg" showWordmark={false} showSubmark={false} />
              </div>

              <div className="space-y-1">
                <p className="text-xs font-mono uppercase tracking-[0.22em] text-[#9D7D43]">
                  UMBRA VIP SECURITY SERVICES LIMITED · ABUJA, NIGERIA
                </p>
                <h4 className="font-display font-extrabold text-2xl sm:text-3xl tracking-wide text-[#171C2B]">
                  CERTIFICATE OF COMPLETION
                </h4>
              </div>

              <div className="space-y-2 py-2">
                <p className="text-sm text-[#475569]">This is to certify that</p>
                <p
                  className={`font-display font-bold text-3xl sm:text-4xl ${
                    previewData.isTemplate ? 'text-[#64748B]' : 'text-[#171C2B]'
                  }`}
                >
                  {previewData.fullName}
                </p>
                <p className="text-xs font-mono text-[#475569]">
                  Student ID: {previewData.studentId}
                </p>
              </div>

              <div className="space-y-2 max-w-xl mx-auto">
                <p className="text-sm text-[#334155] leading-relaxed">
                  has satisfied all coursework, practical drills, and assessment requirements of the{' '}
                  <strong>{previewData.durationLabel} Training Academy Programme</strong> in
                </p>
                <p className="font-display font-bold text-lg sm:text-xl text-[#171C2B] uppercase tracking-wide">
                  {previewData.programmeTrack}
                </p>
                <p className="text-xs font-mono text-[#475569]">{previewData.cohort}</p>
              </div>

              <div className="pt-8 mt-4 border-t border-[#C6A66B]/40 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end text-left">
                <div>
                  <p className="text-xs font-bold text-[#171C2B]">{previewData.approvedBy}</p>
                  <p className="text-[11px] font-mono uppercase text-[#475569]">
                    Approved By Administrator
                  </p>
                </div>

                <div className="flex justify-start sm:justify-center">
                  <UmbraOfficialSeal
                    size="lg"
                    statusLabel={
                      previewData.isTemplate
                        ? 'TEMPLATE'
                        : previewData.certApproved
                          ? 'OFFICIAL SEAL'
                          : 'DRAFT'
                    }
                    subLabel={
                      previewData.isTemplate
                        ? 'PREVIEW'
                        : previewData.certApproved
                          ? 'CERTIFIED'
                          : 'PENDING'
                    }
                  />
                </div>

                <div className="sm:text-right">
                  <p className="text-xs font-mono font-bold text-[#171C2B]">
                    {previewData.certificateNumber}
                  </p>
                  <p className="text-[11px] font-mono uppercase text-[#475569]">
                    Issued {previewData.certIssuedDate}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
