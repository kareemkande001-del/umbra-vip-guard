import {jsPDF} from 'jspdf';
import {AcademyStudyMaterial} from './academyStudyMaterials';

function safePdfText(value: string): string {
  return value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, ' - ')
    .replace(/\u2026/g, '...')
    .replace(/\u00B7/g, '|')
    .replace(/\u20A6/g, 'NGN ');
}

export function getStudyMaterialPdfFilename(material: AcademyStudyMaterial): string {
  return `UMBRA-${material.code}-${material.id}.pdf`;
}

export function buildStudyMaterialPdf(material: AcademyStudyMaterial): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 20;

  let y = 0;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > bottomLimit) {
      doc.addPage();
      doc.setFillColor(23, 28, 43);
      doc.rect(0, 0, pageWidth, 8, 'F');
      doc.setFillColor(198, 166, 107);
      doc.rect(0, 8, pageWidth, 0.8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(226, 230, 238);
      doc.text(
        safePdfText(`UMBRA VIP TRAINING ACADEMY  |  ${material.code}  |  ${material.category}`),
        marginX,
        5.5,
      );
      y = 18;
    }
  };

  // Cover banner
  doc.setFillColor(23, 28, 43);
  doc.rect(0, 0, pageWidth, 44, 'F');
  doc.setFillColor(198, 166, 107);
  doc.rect(0, 44, pageWidth, 1.8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(198, 166, 107);
  doc.text('UMBRA VIP SECURITY SERVICES LIMITED  |  TRAINING ACADEMY', marginX, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(184, 190, 201);
  doc.text(
    safePdfText(`${material.code}  |  ${material.category}  |  ${material.weekLabel}`),
    marginX,
    21,
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15.5);
  doc.setTextColor(255, 255, 255);
  const titleLines = doc.splitTextToSize(safePdfText(material.title), contentWidth);
  doc.text(titleLines, marginX, 30);

  y = 54;

  // Summary strip
  doc.setFillColor(248, 249, 251);
  doc.setDrawColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const summaryLines = doc.splitTextToSize(safePdfText(material.summary), contentWidth - 8);
  const metaLines = doc.splitTextToSize(
    safePdfText(
      `Estimated Reading Time: ${material.readMinutes} minutes   |   Authorised Course: ${material.courseTracks.join(' / ')}`,
    ),
    contentWidth - 8,
  );
  const summaryBoxHeight = summaryLines.length * 4.8 + metaLines.length * 4.2 + 11;

  doc.roundedRect(marginX, y, contentWidth, summaryBoxHeight, 2, 2, 'FD');
  doc.setTextColor(51, 65, 85);
  doc.text(summaryLines, marginX + 4, y + 6.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(157, 125, 67);
  doc.text(metaLines, marginX + 4, y + summaryLines.length * 4.8 + 10.5);

  y += summaryBoxHeight + 8;

  // Learning objectives
  ensureSpace(22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(23, 28, 43);
  doc.text('LEARNING OBJECTIVES', marginX, y);
  doc.setDrawColor(198, 166, 107);
  doc.setLineWidth(0.5);
  doc.line(marginX, y + 1.8, marginX + 48, y + 1.8);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  for (let i = 0; i < material.objectives.length; i++) {
    const objLines = doc.splitTextToSize(
      safePdfText(`${i + 1}.  ${material.objectives[i]}`),
      contentWidth - 2,
    );
    ensureSpace(objLines.length * 4.8 + 2);
    doc.text(objLines, marginX + 1, y);
    y += objLines.length * 4.8 + 2;
  }

  y += 4;

  // Sections
  for (const section of material.sections) {
    ensureSpace(24);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(23, 28, 43);
    const headingLines = doc.splitTextToSize(safePdfText(section.heading), contentWidth);
    doc.text(headingLines, marginX, y);
    y += headingLines.length * 5.6 + 2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(51, 65, 85);
    const bodyLines = doc.splitTextToSize(safePdfText(section.content), contentWidth);
    ensureSpace(bodyLines.length * 4.8 + 4);
    doc.text(bodyLines, marginX, y);
    y += bodyLines.length * 4.8 + 3;

    for (const point of section.bulletPoints) {
      const bulletLines = doc.splitTextToSize(safePdfText(point), contentWidth - 7);
      ensureSpace(bulletLines.length * 4.6 + 1.8);
      doc.setFillColor(198, 166, 107);
      doc.circle(marginX + 2.2, y - 1.2, 0.85, 'F');
      doc.text(bulletLines, marginX + 6, y);
      y += bulletLines.length * 4.6 + 1.8;
    }

    y += 5;
  }

  // Drill checklist
  const drillPrepared = material.drillChecklist.map((step, idx) =>
    doc.splitTextToSize(safePdfText(`${String(idx + 1).padStart(2, '0')}.  ${step}`), contentWidth - 10),
  );
  const drillHeight =
    drillPrepared.reduce((acc, lines) => acc + lines.length * 4.6 + 2.2, 0) + 14;
  ensureSpace(drillHeight + 4);

  doc.setFillColor(248, 249, 251);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, y, contentWidth, drillHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(23, 28, 43);
  doc.text('PRACTICAL DRILL CHECKLIST', marginX + 5, y + 7.5);
  let dy = y + 13.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(51, 65, 85);
  for (const lines of drillPrepared) {
    doc.text(lines, marginX + 5, dy);
    dy += lines.length * 4.6 + 2.2;
  }
  y += drillHeight + 6;

  // Safety notice
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  const safetyLines = doc.splitTextToSize(safePdfText(material.safetyNotice), contentWidth - 10);
  const safetyHeight = safetyLines.length * 4.6 + 14;
  ensureSpace(safetyHeight + 4);

  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(252, 211, 77);
  doc.setLineWidth(0.4);
  doc.roundedRect(marginX, y, contentWidth, safetyHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(120, 53, 15);
  doc.text('SAFETY & COMPLIANCE NOTICE', marginX + 5, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(146, 64, 14);
  doc.text(safetyLines, marginX + 5, y + 12.5);
  y += safetyHeight + 8;

  // Official Academy Verification Seal Block (final page)
  ensureSpace(42);
  const sealR = 16;
  const sealCx = pageWidth - marginX - sealR - 2;
  const sealCy = y + 21;
  const noticeMaxW = contentWidth - sealR * 2 - 12;

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(marginX, y, pageWidth - marginX, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(157, 125, 67);
  doc.text('OFFICIAL ACADEMY STUDY MANUAL', marginX, y + 10);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(23, 28, 43);
  doc.text('UMBRA VIP SECURITY SERVICES LIMITED', marginX, y + 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.1);
  doc.setTextColor(71, 85, 105);
  const authLines = doc.splitTextToSize(
    safePdfText(
      `Authorised Training Manual | Code: ${material.code} | Area 10, Garki, Abuja`,
    ),
    noticeMaxW,
  );
  doc.text(authLines, marginX, y + 21.5);
  const distLines = doc.splitTextToSize(
    'Unauthorised reproduction or external distribution is prohibited without Academy approval.',
    noticeMaxW,
  );
  doc.text(distLines, marginX, y + 21.5 + authLines.length * 4 + 1.5);

  // Concentric Gold & Navy Circular Official Seal
  doc.setFillColor(198, 166, 107);
  doc.setDrawColor(142, 108, 46);
  doc.setLineWidth(0.6);
  doc.circle(sealCx, sealCy, sealR, 'FD');

  doc.setFillColor(23, 28, 43);
  doc.setDrawColor(243, 226, 179);
  doc.setLineWidth(0.45);
  doc.circle(sealCx, sealCy, sealR - 1.5, 'FD');

  doc.setFillColor(250, 248, 243);
  doc.setDrawColor(198, 166, 107);
  doc.setLineWidth(0.4);
  doc.circle(sealCx, sealCy, sealR - 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(3.8);
  doc.setTextColor(244, 226, 180);
  doc.text('UMBRA ACADEMY', sealCx, sealCy - 11.4, {align: 'center'});
  doc.text('ABUJA, NIGERIA', sealCx, sealCy + 12.6, {align: 'center'});

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.4);
  doc.setTextColor(23, 28, 43);
  doc.text('OFFICIAL', sealCx, sealCy - 1.4, {align: 'center'});
  doc.text('SEAL', sealCx, sealCy + 1.8, {align: 'center'});

  doc.setDrawColor(198, 166, 107);
  doc.setLineWidth(0.35);
  doc.line(sealCx - 5.5, sealCy + 3.4, sealCx + 5.5, sealCy + 3.4);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(4);
  doc.setTextColor(142, 108, 46);
  doc.text('VERIFIED', sealCx, sealCy + 5.9, {align: 'center'});

  // Running footer
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(marginX, pageHeight - 13, pageWidth - marginX, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'UMBRA VIP SECURITY SERVICES LIMITED  |  Area 10, Garki, Abuja  |  08053744779  |  umbravipsecurity@gmail.com',
      marginX,
      pageHeight - 8.5,
    );
    doc.text(`Page ${p} of ${pageCount}`, pageWidth - marginX, pageHeight - 8.5, {align: 'right'});
  }

  return doc;
}

export function downloadStudyMaterialPdf(material: AcademyStudyMaterial): void {
  const doc = buildStudyMaterialPdf(material);
  doc.save(getStudyMaterialPdfFilename(material));
}
