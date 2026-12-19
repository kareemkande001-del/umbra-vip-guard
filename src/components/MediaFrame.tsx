import React, {useState} from 'react';
import {ShieldCheck} from 'lucide-react';
import type {DepartmentDetail} from '../data/siteData';

interface MediaFrameProps {
  src?: string;
  alt: string;
  visualType: DepartmentDetail['visualType'];
  aspectClass?: string;
  className?: string;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  visualType,
  aspectClass = 'aspect-[4/3]',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  if (visualType === 'escort-schematic') {
    return (
      <div
        className={`relative overflow-hidden bg-[#171C2B] text-white ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg viewBox="0 0 640 480" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="480" fill="#171C2B" />
          <g opacity="0.14" stroke="#B8BEC9" strokeWidth="1">
            <path d="M0 80H640M0 160H640M0 240H640M0 320H640M0 400H640" />
            <path d="M80 0V480M160 0V480M240 0V480M320 0V480M400 0V480M480 0V480M560 0V480" />
          </g>
          {/* Route corridor */}
          <path
            d="M84 368C164 368 188 264 268 264C348 264 372 172 456 172C504 172 528 134 560 118"
            stroke="#C6A66B"
            strokeWidth="3.5"
            strokeDasharray="8 6"
          />
          <path
            d="M84 368C152 388 240 356 320 318C400 280 492 222 560 118"
            stroke="#B8BEC9"
            strokeOpacity="0.45"
            strokeWidth="2"
          />
          {/* Waypoint nodes */}
          <circle cx="84" cy="368" r="14" fill="#101116" stroke="#C6A66B" strokeWidth="3" />
          <circle cx="84" cy="368" r="4" fill="#FFFFFF" />
          <circle cx="268" cy="264" r="11" fill="#171C2B" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="456" cy="172" r="11" fill="#171C2B" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="560" cy="118" r="14" fill="#C6A66B" />
          <circle cx="560" cy="118" r="5" fill="#171C2B" />

          {/* Clean architectural callout labels */}
          <rect x="44" y="42" width="236" height="62" rx="6" fill="#101116" fillOpacity="0.85" stroke="#B8BEC9" strokeOpacity="0.28" />
          <text x="62" y="68" fill="#C6A66B" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.2">
            JOURNEY MANAGEMENT
          </text>
          <text x="62" y="88" fill="#FFFFFF" fontSize="14" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="600">
            Primary &amp; Alternate Route Matrix
          </text>

          <rect x="332" y="376" width="264" height="62" rx="6" fill="#101116" fillOpacity="0.85" stroke="#B8BEC9" strokeOpacity="0.28" />
          <text x="350" y="402" fill="#B8BEC9" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.2">
            CONVOY COORDINATION
          </text>
          <text x="350" y="422" fill="#FFFFFF" fontSize="14" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="600">
            Lead · Principal · Chase · Comms
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === 'intel-dossier') {
    return (
      <div
        className={`relative overflow-hidden bg-[#101116] text-white ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg viewBox="0 0 640 480" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="480" fill="#101116" />
          <rect x="44" y="40" width="552" height="400" rx="8" fill="#171C2B" stroke="#B8BEC9" strokeOpacity="0.25" />
          <path d="M44 102H596" stroke="#B8BEC9" strokeOpacity="0.2" />
          <text x="72" y="78" fill="#C6A66B" fontSize="12" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.5">
            INVESTIGATIVE &amp; RISK INTELLIGENCE UNIT
          </text>
          {/* Structured analytical matrix */}
          <rect x="72" y="132" width="236" height="124" rx="6" fill="#101116" stroke="#C6A66B" strokeOpacity="0.55" />
          <text x="92" y="164" fill="#FFFFFF" fontSize="15" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="600">
            Due Diligence &amp; Vetting
          </text>
          <path d="M92 186H270M92 206H246M92 226H218" stroke="#B8BEC9" strokeOpacity="0.5" strokeWidth="2" />

          <rect x="332" y="132" width="236" height="124" rx="6" fill="#101116" stroke="#B8BEC9" strokeOpacity="0.3" />
          <text x="352" y="164" fill="#FFFFFF" fontSize="15" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="600">
            Evidential Preservation
          </text>
          <path d="M352 186H530M352 206H506M352 226H478" stroke="#B8BEC9" strokeOpacity="0.5" strokeWidth="2" />

          <rect x="72" y="280" width="496" height="128" rx="6" fill="#1F263B" stroke="#B8BEC9" strokeOpacity="0.25" />
          <text x="92" y="314" fill="#C6A66B" fontSize="12" fontFamily="IBM Plex Mono, monospace">
            ETHICS &amp; LEGAL COMPLIANCE
          </text>
          <text x="92" y="344" fill="#FFFFFF" fontSize="15" fontFamily="Public Sans, sans-serif">
            Nigerian Statutory Law · Privacy Standards · Fact-Based Reporting
          </text>
          <rect x="92" y="366" width="144" height="22" rx="3" fill="#101116" />
          <text x="104" y="381" fill="#B8BEC9" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            CONFIDENTIAL BRIEF
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === 'sanctuary-grid') {
    return (
      <div
        className={`relative overflow-hidden bg-[#171C2B] text-white ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg viewBox="0 0 640 480" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="480" fill="#171C2B" />
          {/* Concentric layered perimeter zones */}
          <rect x="44" y="40" width="552" height="400" rx="10" stroke="#B8BEC9" strokeOpacity="0.3" strokeDasharray="6 6" />
          <rect x="104" y="88" width="432" height="304" rx="8" stroke="#C6A66B" strokeOpacity="0.6" strokeWidth="1.5" />
          <rect x="176" y="138" width="288" height="204" rx="6" fill="#1F263B" stroke="#FFFFFF" strokeOpacity="0.4" />

          <text x="320" y="72" textAnchor="middle" fill="#B8BEC9" fontSize="12" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.4">
            OUTER PARKING &amp; VEHICLE SCREENING PERIMETER
          </text>
          <text x="320" y="120" textAnchor="middle" fill="#C6A66B" fontSize="12" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.4">
            ACCESS CONTROL &amp; USHER COORDINATION RING
          </text>
          <text x="320" y="218" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            SAFE WORSHIP.
          </text>
          <text x="320" y="246" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            PEACEFUL GATHERINGS.
          </text>
          <text x="320" y="286" textAnchor="middle" fill="#B8BEC9" fontSize="13" fontFamily="Public Sans, sans-serif">
            Sanctuary · Children&apos;s Wing · Clergy Protection · Egress Routes
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === 'institution-schematic') {
    return (
      <div
        className={`relative overflow-hidden bg-[#171C2B] text-white ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg viewBox="0 0 640 480" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="480" fill="#171C2B" />
          <g opacity="0.12" stroke="#B8BEC9" strokeWidth="1">
            <path d="M0 96H640M0 192H640M0 288H640M0 384H640" />
            <path d="M128 0V480M256 0V480M384 0V480M512 0V480" />
          </g>
          {/* Outer campus boundary */}
          <rect x="44" y="40" width="552" height="400" rx="10" fill="#101116" stroke="#B8BEC9" strokeOpacity="0.3" strokeDasharray="6 5" />
          <text x="68" y="72" fill="#B8BEC9" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.4">
            CAMPUS PERIMETER · GATEHOUSE &amp; VISITOR LOGGING
          </text>

          {/* Institution blocks */}
          <rect x="82" y="108" width="224" height="114" rx="6" fill="#1F263B" stroke="#C6A66B" strokeOpacity="0.65" />
          <text x="102" y="142" fill="#C6A66B" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
            EDUCATION &amp; CAMPUSES
          </text>
          <text x="102" y="170" fill="#FFFFFF" fontSize="15" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            Schools &amp; Universities
          </text>
          <text x="102" y="194" fill="#B8BEC9" fontSize="11" fontFamily="Public Sans, sans-serif">
            Student ID · Hostel &amp; Gate Control
          </text>

          <rect x="334" y="108" width="224" height="114" rx="6" fill="#1F263B" stroke="#B8BEC9" strokeOpacity="0.35" />
          <text x="354" y="142" fill="#C6A66B" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
            HEALTHCARE &amp; PUBLIC
          </text>
          <text x="354" y="170" fill="#FFFFFF" fontSize="15" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            Hospitals &amp; Clinics
          </text>
          <text x="354" y="194" fill="#B8BEC9" fontSize="11" fontFamily="Public Sans, sans-serif">
            ER Triage · Ward &amp; Asset Security
          </text>

          <rect x="82" y="246" width="476" height="152" rx="6" fill="#141826" stroke="#C6A66B" strokeWidth="1.8" />
          <text x="320" y="286" textAnchor="middle" fill="#C6A66B" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            PUBLIC, FINANCIAL &amp; NGO FACILITIES
          </text>
          <text x="320" y="320" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            INSTITUTIONS SECURITY
          </text>
          <text x="320" y="352" textAnchor="middle" fill="#B8BEC9" fontSize="12" fontFamily="Public Sans, sans-serif">
            Reception Access · Shift Supervision · Incident Logs · Fire &amp; Emergency Drills
          </text>
          <text x="320" y="376" textAnchor="middle" fill="#C6A66B" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
            COMPLIANCE-DRIVEN · 24/7 COMMAND DESK SUPPORT
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === 'event-security-schematic') {
    return (
      <div
        className={`relative overflow-hidden bg-[#101116] text-white ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg viewBox="0 0 640 480" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="480" fill="#101116" />
          <g opacity="0.12" stroke="#B8BEC9" strokeWidth="1">
            <path d="M0 96H640M0 192H640M0 288H640M0 384H640" />
            <path d="M128 0V480M256 0V480M384 0V480M512 0V480" />
          </g>
          {/* Outer crowd queue & barricades */}
          <rect x="44" y="42" width="552" height="396" rx="10" fill="#171C2B" stroke="#B8BEC9" strokeOpacity="0.3" strokeDasharray="6 5" />
          <text x="68" y="72" fill="#B8BEC9" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.4">
            PERIMETER · ENTRY QUEUE &amp; WRISTBAND CHECK
          </text>

          {/* Screening lanes */}
          <rect x="86" y="102" width="144" height="220" rx="6" fill="#141826" stroke="#C6A66B" strokeOpacity="0.5" />
          <text x="158" y="138" textAnchor="middle" fill="#C6A66B" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
            DOOR POST A
          </text>
          <text x="158" y="210" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="600">
            Access &amp; ID
          </text>
          <text x="158" y="232" textAnchor="middle" fill="#B8BEC9" fontSize="11" fontFamily="Public Sans, sans-serif">
            Bag Screening
          </text>

          <rect x="248" y="102" width="144" height="220" rx="6" fill="#1F263B" stroke="#C6A66B" strokeWidth="2" />
          <text x="320" y="138" textAnchor="middle" fill="#C6A66B" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
            FLOOR COMMAND
          </text>
          <text x="320" y="206" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            EVENT SECURITY
          </text>
          <text x="320" y="228" textAnchor="middle" fill="#C6A66B" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            (BOUNCERS)
          </text>
          <text x="320" y="256" textAnchor="middle" fill="#B8BEC9" fontSize="10.5" fontFamily="Public Sans, sans-serif">
            Crowd Control &amp; Calm
          </text>
          <text x="320" y="274" textAnchor="middle" fill="#B8BEC9" fontSize="10.5" fontFamily="Public Sans, sans-serif">
            De-Escalation Units
          </text>

          <rect x="410" y="102" width="144" height="220" rx="6" fill="#141826" stroke="#C6A66B" strokeOpacity="0.5" />
          <text x="482" y="138" textAnchor="middle" fill="#C6A66B" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
            STAGE &amp; BACKSTAGE
          </text>
          <text x="482" y="210" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="600">
            VIP Barrier
          </text>
          <text x="482" y="232" textAnchor="middle" fill="#B8BEC9" fontSize="11" fontFamily="Public Sans, sans-serif">
            Egress Reserve
          </text>

          {/* Bottom command bar */}
          <rect x="86" y="346" width="468" height="62" rx="6" fill="#101116" stroke="#B8BEC9" strokeOpacity="0.28" />
          <text x="320" y="373" textAnchor="middle" fill="#C6A66B" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.3">
            CONCERTS · NIGHTLIFE · WEDDINGS · CORPORATE GALAS · FESTIVALS
          </text>
          <text x="320" y="394" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="Public Sans, sans-serif">
            Licensed Door Supervisors · Radio Linked · Lawful Ejection Protocol
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === 'protocol-schematic') {
    return (
      <div
        className={`relative overflow-hidden bg-[#101116] text-white ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg viewBox="0 0 640 480" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="640" height="480" fill="#101116" />
          <g opacity="0.12" stroke="#B8BEC9" strokeWidth="1">
            <path d="M0 96H640M0 192H640M0 288H640M0 384H640" />
            <path d="M128 0V480M256 0V480M384 0V480M512 0V480" />
          </g>
          {/* Tiered diplomatic zones */}
          <rect x="44" y="42" width="552" height="396" rx="10" fill="#171C2B" stroke="#B8BEC9" strokeOpacity="0.3" strokeDasharray="6 5" />
          <text x="68" y="72" fill="#B8BEC9" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.4">
            TIER 1 · PUBLIC &amp; MOTORCADE ARRIVAL BAY
          </text>

          <rect x="82" y="96" width="476" height="304" rx="8" fill="#141826" stroke="#C6A66B" strokeOpacity="0.5" />
          <text x="106" y="126" fill="#C6A66B" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.4">
            TIER 2 · ACCREDITATION &amp; CREDENTIAL SCREENING
          </text>

          <rect x="132" y="152" width="376" height="206" rx="6" fill="#171C2B" stroke="#FFFFFF" strokeOpacity="0.35" />
          <text x="320" y="182" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.3">
            TIER 3 · VIP RECEPTION &amp; HOLDING SUITE
          </text>

          {/* Core stage / podium */}
          <rect x="206" y="206" width="228" height="106" rx="6" fill="#1F263B" stroke="#C6A66B" strokeWidth="2" />
          <text x="320" y="246" textAnchor="middle" fill="#C6A66B" fontSize="11" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.5">
            TIER 4 · CORE PODIUM
          </text>
          <text x="320" y="274" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700">
            DIPLOMATIC PROTOCOL
          </text>
          <text x="320" y="295" textAnchor="middle" fill="#B8BEC9" fontSize="11" fontFamily="Public Sans, sans-serif">
            Precedence · Flags · Extraction Lane
          </text>

          {/* Red-carpet arrival line */}
          <path d="M320 438V312" stroke="#C6A66B" strokeWidth="4" />
          <circle cx="320" cy="410" r="8" fill="#101116" stroke="#C6A66B" strokeWidth="2.5" />
          <circle cx="320" cy="368" r="6" fill="#C6A66B" />

          {/* Flag markers */}
          <line x1="234" y1="224" x2="234" y2="256" stroke="#B8BEC9" strokeOpacity="0.55" strokeWidth="2" />
          <line x1="406" y1="224" x2="406" y2="256" stroke="#B8BEC9" strokeOpacity="0.55" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (!src || imgError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#171C2B] to-[#101116] text-white p-6 ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <ShieldCheck className="w-10 h-10 text-[#C6A66B] mb-3" />
        <p className="text-sm font-medium text-center text-[#B8BEC9] max-w-xs">{alt}</p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#171C2B] ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
};
