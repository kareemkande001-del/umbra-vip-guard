import React, {useId, useMemo} from 'react';

interface UmbraOfficialSealProps {
  size?: 'sm' | 'md' | 'lg';
  statusLabel?: string;
  subLabel?: string;
  className?: string;
}

function buildSerratedCirclePath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  teeth: number,
): string {
  const step = (Math.PI * 2) / (teeth * 2);
  let d = '';
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = i * step - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  return `${d}Z`;
}

export const UmbraOfficialSeal: React.FC<UmbraOfficialSealProps> = ({
  size = 'md',
  statusLabel = 'OFFICIAL SEAL',
  subLabel = 'ABUJA · NG',
  className = '',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const goldGradId = `sealGold-${uid}`;
  const navyGradId = `sealNavy-${uid}`;
  const topArcId = `sealTopArc-${uid}`;
  const bottomArcId = `sealBotArc-${uid}`;

  const dim =
    size === 'sm'
      ? 'w-16 h-16'
      : size === 'lg'
        ? 'w-28 h-28 sm:w-32 sm:h-32'
        : 'w-20 h-20 sm:w-24 sm:h-24';

  const serratedPath = useMemo(() => buildSerratedCirclePath(100, 100, 96, 90, 36), []);

  const labelFontSize = statusLabel.length > 10 ? 11.5 : statusLabel.length > 7 ? 13 : 15;

  return (
    <svg
      viewBox="0 0 200 200"
      className={`${dim} shrink-0 select-none drop-shadow-sm ${className}`}
      role="img"
      aria-label={`UMBRA VIP Security Services Limited Official Seal — ${statusLabel}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={goldGradId} x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F0D89C" />
          <stop offset="45%" stopColor="#C6A66B" />
          <stop offset="100%" stopColor="#8E6C2E" />
        </linearGradient>
        <radialGradient id={navyGradId} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#24304C" />
          <stop offset="100%" stopColor="#101522" />
        </radialGradient>
        {/* Top arc (left to right, upper half) */}
        <path id={topArcId} d="M 28,100 A 72,72 0 1,1 172,100" />
        {/* Bottom arc (left to right, lower half so text reads upright) */}
        <path id={bottomArcId} d="M 28,100 A 72,72 0 0,0 172,100" />
      </defs>

      {/* Outer Serrated Embossed Gold Wafer */}
      <path d={serratedPath} fill={`url(#${goldGradId})`} stroke="#7D5D24" strokeWidth="1.2" />

      {/* Outer Navy Band */}
      <circle cx="100" cy="100" r="84" fill={`url(#${navyGradId})`} stroke="#F3E2B3" strokeWidth="1.6" />

      {/* Inner Gold Rim */}
      <circle cx="100" cy="100" r="61" fill="none" stroke={`url(#${goldGradId})`} strokeWidth="2" />

      {/* Curved Upper Text */}
      <text
        fill="#F4E2B4"
        fontSize="10.2"
        fontWeight="700"
        fontFamily="Inter, Arial, sans-serif"
        letterSpacing="1.6"
      >
        <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
          UMBRA VIP SECURITY SERVICES LTD
        </textPath>
      </text>

      {/* Curved Lower Text */}
      <text
        fill="#F4E2B4"
        fontSize="10.2"
        fontWeight="700"
        fontFamily="Inter, Arial, sans-serif"
        letterSpacing="1.4"
      >
        <textPath href={`#${bottomArcId}`} startOffset="50%" textAnchor="middle">
          TRAINING ACADEMY · OFFICIAL
        </textPath>
      </text>

      {/* Flanking Five-Point Stars */}
      <text x="27" y="104" textAnchor="middle" fill="#E6CC96" fontSize="11">
        ★
      </text>
      <text x="173" y="104" textAnchor="middle" fill="#E6CC96" fontSize="11">
        ★
      </text>

      {/* Inner Parchment Disk */}
      <circle cx="100" cy="100" r="57" fill="#FAF8F3" stroke="#C6A66B" strokeWidth="1.2" />
      <circle
        cx="100"
        cy="100"
        r="51"
        fill="none"
        stroke="#C6A66B"
        strokeWidth="0.9"
        strokeDasharray="2.5 2.5"
      />

      {/* Center Mini Shield */}
      <path
        d="M100 58 L113 62.5 V73.5 C113 82 107.4 88.5 100 91.5 C92.6 88.5 87 82 87 73.5 V62.5 Z"
        fill="#171C2B"
        stroke="#C6A66B"
        strokeWidth="1.6"
      />
      <path
        d="M100 66 L102.3 71.2 L108 71.8 L103.6 75.5 L104.9 81 L100 78 L95.1 81 L96.4 75.5 L92 71.8 L97.7 71.2 Z"
        fill="#E6CC96"
      />

      {/* Center Status Label */}
      <text
        x="100"
        y="110"
        textAnchor="middle"
        fill="#171C2B"
        fontSize={labelFontSize}
        fontWeight="800"
        fontFamily="Georgia, serif"
        letterSpacing="0.8"
      >
        {statusLabel}
      </text>

      {/* Gold Divider Line */}
      <line x1="68" y1="117" x2="132" y2="117" stroke="#C6A66B" strokeWidth="1.2" />

      {/* Center Sub Label */}
      <text
        x="100"
        y="130"
        textAnchor="middle"
        fill="#8E6C2E"
        fontSize="9"
        fontWeight="700"
        fontFamily="monospace"
        letterSpacing="1.2"
      >
        {subLabel}
      </text>
    </svg>
  );
};

function drawArcTextOnCanvas(
  ctx: CanvasRenderingContext2D,
  text: string,
  radius: number,
  top: boolean,
  letterSpacingRad: number,
) {
  ctx.save();
  const chars = text.split('');
  const totalAngle = (chars.length - 1) * letterSpacingRad;
  let angle = top ? -totalAngle / 2 : totalAngle / 2;

  for (const ch of chars) {
    ctx.save();
    if (top) {
      ctx.rotate(angle);
      ctx.fillText(ch, 0, -radius);
      angle += letterSpacingRad;
    } else {
      ctx.rotate(angle);
      ctx.fillText(ch, 0, radius);
      angle -= letterSpacingRad;
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawOfficialSealOnCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  statusLabel = 'OFFICIAL SEAL',
  subLabel = 'ABUJA · NG',
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Subtle shadow
  ctx.shadowColor = 'rgba(16, 21, 34, 0.22)';
  ctx.shadowBlur = radius * 0.14;
  ctx.shadowOffsetY = radius * 0.04;

  // Serrated gold outer wafer
  const teeth = 36;
  const step = (Math.PI * 2) / (teeth * 2);
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.935;
    const angle = i * step - Math.PI / 2;
    const x = r * Math.cos(angle);
    const y = r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const goldGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
  goldGrad.addColorStop(0, '#F0D89C');
  goldGrad.addColorStop(0.5, '#C6A66B');
  goldGrad.addColorStop(1, '#8E6C2E');
  ctx.fillStyle = goldGrad;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = Math.max(1, radius * 0.015);
  ctx.strokeStyle = '#7D5D24';
  ctx.stroke();

  // Outer navy band
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.875, 0, Math.PI * 2);
  ctx.fillStyle = '#171C2B';
  ctx.fill();
  ctx.lineWidth = Math.max(1, radius * 0.018);
  ctx.strokeStyle = '#F3E2B3';
  ctx.stroke();

  // Inner parchment disk
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.6, 0, Math.PI * 2);
  ctx.fillStyle = '#FAF8F3';
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, radius * 0.022);
  ctx.strokeStyle = '#C6A66B';
  ctx.stroke();

  // Dashed hairline inside disk
  ctx.save();
  ctx.setLineDash([radius * 0.03, radius * 0.03]);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.535, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(0.8, radius * 0.012);
  ctx.strokeStyle = '#C6A66B';
  ctx.stroke();
  ctx.restore();

  // Curved ring text
  ctx.fillStyle = '#F4E2B4';
  ctx.font = `bold ${Math.round(radius * 0.11)}px Inter, Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawArcTextOnCanvas(ctx, 'UMBRA VIP SECURITY SERVICES LTD', radius * 0.74, true, 0.105);
  drawArcTextOnCanvas(ctx, 'TRAINING ACADEMY · OFFICIAL', radius * 0.755, false, 0.11);

  // Flanking stars
  ctx.fillStyle = '#E6CC96';
  ctx.font = `bold ${Math.round(radius * 0.12)}px Inter, Arial, sans-serif`;
  ctx.fillText('★', -radius * 0.745, 0);
  ctx.fillText('★', radius * 0.745, 0);

  // Center shield
  const s = radius / 100;
  ctx.beginPath();
  ctx.moveTo(0, -44 * s);
  ctx.lineTo(14 * s, -39 * s);
  ctx.lineTo(14 * s, -27 * s);
  ctx.bezierCurveTo(14 * s, -17 * s, 8 * s, -10 * s, 0, -7 * s);
  ctx.bezierCurveTo(-8 * s, -10 * s, -14 * s, -17 * s, -14 * s, -27 * s);
  ctx.lineTo(-14 * s, -39 * s);
  ctx.closePath();
  ctx.fillStyle = '#171C2B';
  ctx.fill();
  ctx.lineWidth = Math.max(1, 1.8 * s);
  ctx.strokeStyle = '#C6A66B';
  ctx.stroke();

  // Center star inside shield
  ctx.fillStyle = '#E6CC96';
  ctx.font = `bold ${Math.round(14 * s)}px Inter, Arial, sans-serif`;
  ctx.fillText('★', 0, -25 * s);

  // Status label
  const fontSize =
    statusLabel.length > 10 ? 12 * s : statusLabel.length > 7 ? 13.5 * s : 15.5 * s;
  ctx.fillStyle = '#171C2B';
  ctx.font = `bold ${Math.round(fontSize)}px Georgia, serif`;
  ctx.fillText(statusLabel, 0, 12 * s);

  // Divider line
  ctx.beginPath();
  ctx.moveTo(-34 * s, 23 * s);
  ctx.lineTo(34 * s, 23 * s);
  ctx.strokeStyle = '#C6A66B';
  ctx.lineWidth = Math.max(1, 1.4 * s);
  ctx.stroke();

  // Sub label
  ctx.fillStyle = '#8E6C2E';
  ctx.font = `bold ${Math.round(9.5 * s)}px monospace`;
  ctx.fillText(subLabel, 0, 35 * s);

  ctx.restore();
}
