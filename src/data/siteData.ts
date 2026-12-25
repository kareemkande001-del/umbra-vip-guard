import heroUmbraCommand from '../assets/images/hero_umbra_command_1797510133882.jpg';
import servicePhysicalGuarding from '../assets/images/service_physical_guarding_1797510134679.jpg';
import serviceElectronicSoc from '../assets/images/service_electronic_soc_1797510135514.jpg';
import serviceTrainingAcademy from '../assets/images/service_training_academy_1797510137190.jpg';
import serviceExecutiveProtection from '../assets/images/service_executive_protection_1797510138059.jpg';
import serviceCyberIntelligence from '../assets/images/service_cyber_intelligence_1797510138306.jpg';
import teamManagingDirector from '../assets/images/md_mystery_man_1797960806557.jpg';
import teamDirectorOperations from '../assets/images/team_director_operations_1797537945797.jpg';
import teamHeadProtection from '../assets/images/team_head_protection_1797537946468.jpg';
import teamHeadElectronic from '../assets/images/team_head_electronic_1797537946493.jpg';
import teamLeadInvestigations from '../assets/images/team_lead_investigations_1797537947308.jpg';
import teamHeadAcademy from '../assets/images/team_head_academy_1797537947181.jpg';

export type DepartmentSlug =
  | 'physical-security'
  | 'electronic-security'
  | 'executive-protection'
  | 'escort-security'
  | 'investigative-services'
  | 'cybersecurity'
  | 'place-of-worship-security'
  | 'event-security'
  | 'diplomatic-protocol'
  | 'institutions';

export type DepartmentVisualType =
  | 'photo'
  | 'escort-schematic'
  | 'intel-dossier'
  | 'sanctuary-grid'
  | 'institution-schematic'
  | 'event-security-schematic'
  | 'protocol-schematic';

export interface DepartmentDetail {
  slug: DepartmentSlug;
  indexLabel: string;
  name: string;
  shortName: string;
  route: string;
  tagline: string;
  overviewSummary: string;
  description: string;
  heroImage?: string;
  imageAlt: string;
  visualType: DepartmentVisualType;
  services: string[];
  targetClients?: string[];
  specialSection?: {
    title: string;
    subtitle: string;
    paragraphs: string[];
    pillars: string[];
  };
  benefits: Array<{title: string; detail: string}>;
  approachTitle: string;
  approachSteps: Array<{step: string; detail: string}>;
  seoTitle: string;
  seoDescription: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  division: string;
  location: string;
  experience: string;
  bio: string;
  remit: string[];
  image: string;
  imageAlt: string;
  organogramNodeId: string;
  departmentRoute?: string;
}

export interface OrganogramNode {
  id: string;
  tier: 'board' | 'executive' | 'directorate' | 'department';
  parentId?: string;
  title: string;
  leadName: string;
  leadRole: string;
  reportingLine: string;
  mandate: string;
  keyFunctions: string[];
  route?: string;
  routeLabel?: string;
}

export interface CourseDurationMeta {
  weeks: number;
  label: string;
}

export type TestimonialSector =
  | 'Corporate Clients'
  | 'Embassies & Diplomatic'
  | 'VIP Individuals';

export interface ClientTestimonial {
  id: string;
  sector: TestimonialSector;
  quote: string;
  roleLabel: string;
  organisationDescriptor: string;
  district: string;
  serviceEngaged: string;
  verifiedLabel: string;
}

export type FaqCategory =
  | 'Security Services'
  | 'Vetting & Compliance'
  | 'Training Academy';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  ctaLabel?: string;
  ctaRoute?: string;
}

export const COMPANY_INFO = {
  legalName: 'UMBRA VIP SECURITY SERVICES LIMITED',
  shortName: 'UMBRA VIP SECURITY',
  tagline: 'Safety · Trust · Integrity',
  phoneDisplay: '08053744779',
  phoneIntl: '+2348053744779',
  email: 'umbravipsecurity@gmail.com',
  address: 'Area 10, Garki, Abuja, Federal Capital Territory, Nigeria',
  whatsappUrl:
    'https://wa.me/2348053744779?text=Hello%20UMBRA%20VIP%20SECURITY%2C%20I%20would%20like%20to%20request%20a%20security%20assessment.',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Area+10+Garki+Abuja+FCT+Nigeria',
} as const;

export const HERO_IMAGES = {
  command: heroUmbraCommand,
  portal: serviceTrainingAcademy,
  physical: servicePhysicalGuarding,
  electronic: serviceElectronicSoc,
  executive: serviceExecutiveProtection,
  cyber: serviceCyberIntelligence,
} as const;

export const CAPABILITY_HIGHLIGHTS: Array<{
  title: string;
  detail: string;
  route: string;
}> = [
  {
    title: 'Physical & Institutional Guarding',
    detail:
      'Disciplined, thoroughly vetted operatives deployed across corporate offices, residential estates, schools, hospitals, and places of worship.',
    route: '/services/physical-security',
  },
  {
    title: 'Executive Protection & Escort',
    detail:
      'Discreet close protection officers, advance route reconnaissance, and coordinated convoy movements for principals and diplomatic delegations.',
    route: '/services/executive-protection',
  },
  {
    title: 'Electronic Security & Control Room',
    detail:
      '24/7 CCTV surveillance, biometric access control, intrusion alarms, perimeter sensing, and active incident dispatch from Abuja.',
    route: '/services/electronic-security',
  },
  {
    title: 'Investigations & Cyber Intelligence',
    detail:
      'Corporate due diligence, background screening, fraud inquiries, digital risk assessments, and defensive security-awareness training.',
    route: '/services/investigative-services',
  },
];

export const WHY_PARTNER_POINTS: Array<{
  number: string;
  title: string;
  detail: string;
}> = [
  {
    number: '01',
    title: 'Ten Integrated Service Divisions',
    detail:
      'From manned guarding and place of worship protection to event bouncers, diplomatic protocol, escort operations, and cybersecurity under one accountable command.',
  },
  {
    number: '02',
    title: 'Rigorous Background Vetting',
    detail:
      'Every operative passes identity verification, guarantor checks, criminal-record screening, medical fitness clearance, and ethics sign-off before deployment.',
  },
  {
    number: '03',
    title: 'Dedicated Training Academy',
    detail:
      'Structured courses lasting from 3 days to 6 weeks in unarmed combat, obstacle training, first aid, fire safety, close protection, and electronic systems.',
  },
  {
    number: '04',
    title: 'Rapid Abuja Command Oversight',
    detail:
      'Area 10, Garki headquarters with round-the-clock supervisory spot checks, daily situation reports, and direct executive escalation lines.',
  },
];

export const CORE_VALUES: Array<{
  number: string;
  name: string;
  detail: string;
}> = [
  {
    number: '01',
    name: 'Integrity',
    detail:
      'We act honestly, transparently, and in strict accordance with the law across every assignment and client relationship.',
  },
  {
    number: '02',
    name: 'Confidentiality',
    detail:
      'Principal movements, client records, facility layouts, and investigative findings remain strictly protected on a need-to-know basis.',
  },
  {
    number: '03',
    name: 'Discipline',
    detail:
      'Uniform bearing, punctuality, chain-of-command compliance, and calm judgement define our field culture.',
  },
  {
    number: '04',
    name: 'Professionalism',
    detail:
      'Every officer is trained, briefed, equipped, and supervised to international corporate and diplomatic standards.',
  },
  {
    number: '05',
    name: 'Vigilance',
    detail:
      'Proactive observation, early anomaly reporting, and situational awareness prevent incidents before they escalate.',
  },
  {
    number: '06',
    name: 'Respect for Human Dignity',
    detail:
      'Firm protection never sacrifices courtesy, lawful proportionality, or respect for visitors, congregations, and staff.',
  },
  {
    number: '07',
    name: 'Accountability',
    detail:
      'Written post orders, timestamped patrol logs, and measurable service-level reviews keep every team answerable.',
  },
  {
    number: '08',
    name: 'Readiness',
    detail:
      'Continuous refresher drills in first aid, fire response, and de-escalation keep personnel prepared for emergencies.',
  },
  {
    number: '09',
    name: 'Technology Adoption',
    detail:
      'We pair alert human judgement with reliable CCTV, access control, GPS tracking, and encrypted radio communications.',
  },
  {
    number: '10',
    name: 'Client Partnership',
    detail:
      'We design every protection plan around the specific operational tempo, culture, and risk profile of each client.',
  },
];

export const DEPARTMENTS: DepartmentDetail[] = [
  {
    slug: 'physical-security',
    indexLabel: '01',
    name: 'Physical Security & Manned Guarding',
    shortName: 'Physical Security',
    route: '/services/physical-security',
    tagline: 'Disciplined Static Guarding & Access Control Across Abuja and Nigeria',
    overviewSummary:
      'Vetted uniformed guards, estate gate control, lobby reception security, roving patrols, and 24/7 supervisory inspections.',
    description:
      'Our Physical Security division supplies professionally trained, thoroughly vetted, and uniformed security operatives to corporate headquarters, banks, industrial sites, retail plazas, warehouses, and private residential estates. Every post operates under documented site-specific post orders, shift handover logs, and unannounced supervisory checks from our Area 10 command desk.',
    heroImage: servicePhysicalGuarding,
    imageAlt:
      'Uniformed UMBRA VIP Security operatives conducting structured access control at a corporate building in Abuja',
    visualType: 'photo',
    services: [
      'Corporate office and reception security',
      'Private residential estate and gate guarding',
      'Industrial facility, depot, and warehouse protection',
      'Retail complex and banking hall security',
      'Roving foot and mobile perimeter patrols',
      'Visitor screening, badge issuance, and vehicle inspection',
      'Night-watch supervision and incident escalation',
      'Site-specific emergency evacuation marshalling',
    ],
    targetClients: [
      'Corporate Headquarters',
      'Residential Estates',
      'Commercial Plazas',
      'Manufacturing & Logistics Sites',
    ],
    benefits: [
      {
        title: 'Strict Vetting & Bonding',
        detail:
          'Identity, address, guarantor, medical, and criminal-record checks completed prior to first shift.',
      },
      {
        title: '24/7 Supervisory Oversight',
        detail:
          'Field inspectors conduct regular day and night spot checks with written compliance reporting.',
      },
      {
        title: 'Custom Site Post Orders',
        detail:
          'Every entry point, key-control rule, and emergency escalation protocol is documented and drilled.',
      },
    ],
    approachTitle: 'Our Guarding Deployment Process',
    approachSteps: [
      {
        step: 'Site Vulnerability Walkthrough',
        detail:
          'Inspect perimeters, lighting, access choke points, visitor flows, and existing handover records.',
      },
      {
        step: 'Post Orders & Roster Design',
        detail:
          'Define shift patterns, guard strengths, uniform grades, radio channels, and escalation contacts.',
      },
      {
        step: 'Briefing & Mobilisation',
        detail:
          'Onboard vetted officers specifically to site rules, client etiquette, and fire/first-aid procedures.',
      },
      {
        step: 'Continuous Quality Audits',
        detail:
          'Monthly KPI reviews covering attendance, incident logs, patrol coverage, and client feedback.',
      },
    ],
    seoTitle: 'Physical Security & Manned Guarding in Abuja | UMBRA VIP SECURITY',
    seoDescription:
      'Professional manned guarding, estate gate control, corporate lobby security, and roving patrols in Abuja by UMBRA VIP SECURITY SERVICES LIMITED.',
  },
  {
    slug: 'electronic-security',
    indexLabel: '02',
    name: 'Electronic Security & Control Room',
    shortName: 'Electronic Security',
    route: '/services/electronic-security',
    tagline: 'Integrated CCTV, Access Control, Intrusion Detection & 24/7 Monitoring',
    overviewSummary:
      'System design, installation, preventive maintenance, and control-room monitoring for CCTV, biometrics, alarms, and perimeter sensing.',
    description:
      'Modern protection requires seamless integration between alert human guards and dependable technology. Our Electronic Security division engineers, installs, and maintains commercial-grade CCTV surveillance, biometric and smart-card access control, electric fencing, intrusion alarms, intercoms, and command-room video walls tailored to Nigerian power and connectivity realities.',
    heroImage: serviceElectronicSoc,
    imageAlt:
      'UMBRA VIP Security electronic operations control room displaying multi-camera surveillance feeds',
    visualType: 'photo',
    services: [
      'IP CCTV and thermal perimeter camera installations',
      'Biometric, PIN, and RFID access-control systems',
      'Intrusion alarms, glass-break, and panic-button networks',
      'Solar-backed electric perimeter fencing and barriers',
      '24/7 control-room monitoring and alert verification',
      'Video intercoms and automatic number-plate capture',
      'Vehicle GPS telemetry and fleet panic integration',
      'Preventive maintenance and rapid fault servicing',
    ],
    targetClients: [
      'Embassy Compounds',
      'Corporate Campuses',
      'Hospitals & Universities',
      'High-Value Private Residences',
    ],
    benefits: [
      {
        title: 'Power-Resilient Design',
        detail:
          'Engineered with UPS, inverter, and solar backup options to sustain uptime across grid outages.',
      },
      {
        title: 'Unified Human-Tech Response',
        detail:
          'Alarms feed directly to trained operators capable of verifying threats and dispatching responders.',
      },
      {
        title: 'Clean Evidence Retention',
        detail:
          'Structured NVR storage policies and timestamped exports ready for internal audit or law enforcement.',
      },
    ],
    approachTitle: 'Our Electronic Security Workflow',
    approachSteps: [
      {
        step: 'Technical Site Survey',
        detail:
          'Map blind spots, lighting angles, cable routes, network capacity, and backup power requirements.',
      },
      {
        step: 'Architecture & Proposal',
        detail:
          'Specify camera optics, storage retention targets, access tiers, and phased budget options.',
      },
      {
        step: 'Installation & Commissioning',
        detail:
          'Certified technicians mount hardware, terminate cabling cleanly, and stress-test failover alerts.',
      },
      {
        step: 'SLA Support & Audits',
        detail:
          'Scheduled camera-health checks, firmware hygiene, and rapid hardware replacement support.',
      },
    ],
    seoTitle: 'Electronic Security, CCTV & Access Control Abuja | UMBRA VIP SECURITY',
    seoDescription:
      'Enterprise CCTV surveillance, biometric access control, electric fencing, and 24/7 control-room monitoring in Abuja, Nigeria.',
  },
  {
    slug: 'executive-protection',
    indexLabel: '03',
    name: 'Executive Protection & VIP Close Protection',
    shortName: 'Executive Protection',
    route: '/services/executive-protection',
    tagline: 'Discreet, Intelligence-Led Close Protection for Principals and Families',
    overviewSummary:
      'Tailored personal protection officers, residential security teams, advance venue checks, and travel-risk coordination for executives and VIPs.',
    description:
      'High-profile executives, visiting dignitaries, diplomatic officials, and private families require protection that preserves privacy and freedom of movement. Our Executive Protection specialists operate quietly and professionally—combining advance route reconnaissance, dynamic threat awareness, medical readiness, and disciplined defensive posture.',
    heroImage: serviceExecutiveProtection,
    imageAlt:
      'UMBRA VIP Security close protection specialist accompanying a corporate principal discreetly',
    visualType: 'photo',
    services: [
      'Dedicated Close Protection Officers (CPOs)',
      'Executive family and residential security teams (RST)',
      'Pre-arrival advance reconnaissance of venues and hotels',
      'Airport meet-and-assist and secure transfer planning',
      'Threat-informed itinerary and route management',
      'Low-profile corporate boardroom and AGM protection',
      'Emergency trauma first-aid and extraction coordination',
      '24/7 principal operations watch desk',
    ],
    targetClients: [
      'C-Suite Executives',
      'Diplomatic Principals',
      'Private Families',
      'Visiting Business Delegations',
    ],
    benefits: [
      {
        title: 'Low-Profile Discretion',
        detail:
          'Suited, articulate officers who blend naturally into corporate, social, and diplomatic environments.',
      },
      {
        title: 'Intelligence Before Movement',
        detail:
          'Every trip incorporates route timing, hospital proximity mapping, and real-time corridor updates.',
      },
      {
        title: 'First-Aid Trained Detail',
        detail:
          'Close protection operatives maintain active emergency medical and evacuation-response drills.',
      },
    ],
    approachTitle: 'Our Close Protection Methodology',
    approachSteps: [
      {
        step: 'Principal Risk Profiling',
        detail:
          'Confidential consultation covering lifestyle patterns, exposure factors, and preferred posture.',
      },
      {
        step: 'Advance & Route Planning',
        detail:
          'Physical checks of primary/alternate routes, safe havens, parking access, and venue layouts.',
      },
      {
        step: 'Coordinated Detail Execution',
        detail:
          'Seamless communication between principal officer, driver, residential post, and command desk.',
      },
      {
        step: 'After-Action Debrief',
        detail:
          'Continuous refinement of standing plans based on changing schedules and local conditions.',
      },
    ],
    seoTitle: 'Executive & VIP Close Protection Abuja | UMBRA VIP SECURITY',
    seoDescription:
      'Discreet close protection officers, residential security teams, and advance travel risk support for VIPs and executives in Abuja.',
  },
  {
    slug: 'escort-security',
    indexLabel: '04',
    name: 'Escort & Secure Transit Security',
    shortName: 'Escort Security',
    route: '/services/escort-security',
    tagline: 'Coordinated Convoy Planning, Airport Transfers & Inter-State Escort Support',
    overviewSummary:
      'Vetted security drivers, lead/chase convoy coordination, route-risk monitoring, and lawful agency liaison across key corridors.',
    description:
      'Moving personnel, visiting delegations, or sensitive consignments along Nigerian road corridors requires disciplined planning and live command tracking. Our Escort Security unit coordinates secure airport transfers, inter-city movement briefings, vetted defensive drivers, and—where authorised—lawful liaison with relevant state security agencies.',
    imageAlt: 'Structured convoy and route escort schematic for Abuja and inter-city corridors',
    visualType: 'escort-schematic',
    services: [
      'Nnamdi Azikiwe Airport secure arrival and departure transfers',
      'Lead and rear-guard convoy coordination',
      'Defensive security-trained drivers and route marshals',
      'Corridor threat briefings and timed checkpoint reporting',
      'GPS-tracked movement monitoring from Abuja command',
      'High-value corporate asset and document transit escort',
      'Contingency staging points and recovery planning',
      'Lawful interagency liaison where mandated',
    ],
    targetClients: [
      'NGO & Development Missions',
      'Energy & Infrastructure Teams',
      'Diplomatic & Corporate Visitors',
      'Event Delegations',
    ],
    benefits: [
      {
        title: 'Live Movement Tracking',
        detail:
          'Command desk maintains scheduled check-ins and real-time route visibility from departure to arrival.',
      },
      {
        title: 'Alternate Corridor Readiness',
        detail:
          'Primary, secondary, and diversion routes are pre-mapped with emergency fuel and medical points.',
      },
      {
        title: 'Disciplined Defensive Driving',
        detail:
          'Drivers trained in anti-ambush spacing, hazard scanning, and calm urban/highway composure.',
      },
    ],
    approachTitle: 'Our Convoy Movement Protocol',
    approachSteps: [
      {
        step: 'Corridor Assessment',
        detail:
          'Evaluate timing, weather, traffic choke points, recent advisories, and safe-stop facilities.',
      },
      {
        step: 'Pre-Departure Briefing',
        detail:
          'Inspect vehicles, communications, trauma kits, call signs, and contingency abort triggers.',
      },
      {
        step: 'Active Transit Oversight',
        detail:
          'Continuous check-ins at designated waypoints until confirmed arrival inside secure perimeter.',
      },
      {
        step: 'Journey Closure Report',
        detail:
          'Log arrival timestamp, route observations, and advisory notes for future operations.',
      },
    ],
    seoTitle: 'Escort & Secure Transit Security Abuja | UMBRA VIP SECURITY',
    seoDescription:
      'Secure airport transfers, convoy planning, GPS-monitored inter-state transit, and defensive driving support across Abuja and Nigeria.',
  },
  {
    slug: 'investigative-services',
    indexLabel: '05',
    name: 'Investigative & Risk Intelligence',
    shortName: 'Investigations',
    route: '/services/investigative-services',
    tagline: 'Confidential Corporate Inquiries, Due Diligence & Background Screening',
    overviewSummary:
      'Discrete internal-fraud reviews, pre-employment verification, vendor due diligence, asset tracing support, and risk briefings.',
    description:
      'Sound decisions depend on verified facts. Our Investigative Services unit conducts lawful, strictly confidential inquiries for corporate boards, legal teams, HR departments, and private clients—delivering structured, evidence-backed reports without speculation or reputational exposure.',
    imageAlt: 'Confidential risk intelligence and due-diligence dossier layout',
    visualType: 'intel-dossier',
    services: [
      'Pre-employment and executive background verification',
      'Vendor, contractor, and counterparty due diligence',
      'Internal theft, shrinkage, and workplace misconduct inquiries',
      'Corporate fraud fact-finding and documentation review',
      'Physical address, reference, and guarantor verification',
      'Recurring threat and Abuja corridor risk briefings',
      'Incident reconstruction and witness-interview support',
      'Confidential litigation-support fact gathering',
    ],
    targetClients: [
      'Corporate Boards & Legal Counsel',
      'Human Resources Departments',
      'Embassies & International Agencies',
      'Private Estates & Principals',
    ],
    benefits: [
      {
        title: 'Strict Non-Disclosure',
        detail:
          'Findings are handled under tight compartmentalisation and delivered solely to authorised sponsors.',
      },
      {
        title: 'Lawful Evidence Discipline',
        detail:
          'Every inquiry respects Nigerian privacy, labour, and evidentiary statutes to preserve defensibility.',
      },
      {
        title: 'Actionable Executive Briefs',
        detail:
          'Clear summaries separate verified facts, corroborated indicators, and recommended next steps.',
      },
    ],
    approachTitle: 'Our Investigative Workflow',
    approachSteps: [
      {
        step: 'Mandate Scoping & NDA',
        detail:
          'Define objective questions, legal boundaries, timelines, and authorised reporting channels.',
      },
      {
        step: 'Multi-Source Verification',
        detail:
          'Cross-check records, physical site verifications, and lawful open-source indicators.',
      },
      {
        step: 'Analysis & Corroboration',
        detail:
          'Reconcile conflicting accounts and eliminate unverified rumour prior to reporting.',
      },
      {
        step: 'Confidential Dossier Delivery',
        detail:
          'Present structured findings with remedial control recommendations to prevent recurrence.',
      },
    ],
    seoTitle: 'Corporate Investigations & Background Checks Abuja | UMBRA VIP SECURITY',
    seoDescription:
      'Confidential background screening, vendor due diligence, corporate inquiries, and risk intelligence in Abuja, Nigeria.',
  },
  {
    slug: 'cybersecurity',
    indexLabel: '06',
    name: 'Cybersecurity & Digital Risk Protection',
    shortName: 'Cybersecurity',
    route: '/services/cybersecurity',
    tagline: 'Defensive Cyber Hygiene, Security Assessments & Workforce Awareness',
    overviewSummary:
      'Vulnerability reviews, phishing resilience, executive digital-privacy audits, endpoint hardening, and incident-readiness playbooks.',
    description:
      'Physical threats and digital exposures increasingly intersect—compromised email accounts, exposed CCTV portals, and social-engineering attacks threaten executives and organisations alike. Our Cybersecurity division delivers practical, defensive risk assessments, policy frameworks, and staff awareness workshops tailored to Nigerian enterprises.',
    heroImage: serviceCyberIntelligence,
    imageAlt:
      'UMBRA VIP Security analyst reviewing defensive network telemetry and digital risk alerts',
    visualType: 'photo',
    services: [
      'Corporate vulnerability and configuration assessments',
      'CCTV and IoT network-segmentation security reviews',
      'Executive digital-footprint and privacy audits',
      'Phishing simulations and staff security-awareness training',
      'Incident-response playbooks and breach-tabletop exercises',
      'Data-protection readiness aligned with Nigerian standards',
      'Access-control, MFA, and password-hygiene rollouts',
      'Information-security policy drafting and reviews',
    ],
    targetClients: [
      'SMEs & Growing Enterprises',
      'Financial & Professional Firms',
      'Educational & Medical Institutions',
      'High-Profile Executives',
    ],
    benefits: [
      {
        title: 'Bridges Physical & Digital',
        detail:
          'Secures the networked cameras, badge servers, and executive devices that attackers target first.',
      },
      {
        title: 'Plain-English Remediation',
        detail:
          'Prioritised risk registers that management and IT teams can act on immediately without jargon.',
      },
      {
        title: 'Human-Factor Readiness',
        detail:
          'Interactive awareness sessions cut credential-theft and business-email-compromise exposure.',
      },
    ],
    approachTitle: 'Our Digital Risk Engagement Model',
    approachSteps: [
      {
        step: 'Discovery & Exposure Mapping',
        detail:
          'Inventory critical assets, email domains, remote-access paths, and networked security gear.',
      },
      {
        step: 'Defensive Assessment',
        detail:
          'Authorised review identifying misconfigurations, weak credentials, and process blind spots.',
      },
      {
        step: 'Remediation Roadmap',
        detail:
          'Quick-win hardening actions paired with medium-term governance and backup controls.',
      },
      {
        step: 'Awareness & Retesting',
        detail:
          'Staff briefings and periodic checks to verify defences hold as systems evolve.',
      },
    ],
    seoTitle: 'Cybersecurity & Digital Risk Advisory Abuja | UMBRA VIP SECURITY',
    seoDescription:
      'Defensive cybersecurity assessments, CCTV network hardening, executive privacy audits, and staff security training in Abuja.',
  },
  {
    slug: 'place-of-worship-security',
    indexLabel: '07',
    name: 'Place of Worship Security',
    shortName: 'Place of Worship',
    route: '/services/place-of-worship-security',
    tagline: 'Welcoming, Respectful Protection for Churches, Mosques & Faith Centres',
    overviewSummary:
      'Congregational entry screening, parking-lot marshalling, emergency evacuation readiness, and volunteer-usher safety training.',
    description:
      'Places of worship must remain open, welcoming, and reverent while still safeguarding large congregations, children, visiting clergy, and community facilities. Our dedicated Place of Worship Security division delivers calm, courteous, and thoroughly trained personnel who integrate seamlessly with church ushers, mosque committees, and faith-centre leadership.',
    imageAlt:
      'Structured sanctuary safety zone and perimeter layout for places of worship in Abuja',
    visualType: 'sanctuary-grid',
    services: [
      'Discreet, respectful congregation and bag screening',
      'Sanctuary, prayer-hall, and pulpit perimeter protection',
      'Children’s wing and nursery access verification',
      'Parking-lot traffic flow and vehicle-screening marshals',
      'Vigil, crusade, Eid, Christmas, and special-service deployments',
      'Volunteer usher and safety-team de-escalation training',
      'Fire-safety and orderly crowd-evacuation drills',
      'Cash-collection and tithe/offering escort support',
    ],
    targetClients: [
      'Churches & Cathedrals',
      'Mosques & Islamic Centres',
      'Faith-Based Event Grounds',
      'Pastoral & Clerical Residences',
    ],
    specialSection: {
      title: 'Open Doors, Prepared Protectors',
      subtitle: 'Security Designed Specifically for Faith Communities',
      paragraphs: [
        'Unlike industrial sites, a sanctuary welcomes strangers every service. Heavy-handed posture creates anxiety and undermines worship, while complacency exposes vulnerable crowds.',
        'UMBRA trains faith-centre teams in warm hospitality paired with quiet situational awareness—ensuring elderly members, families, and children feel cared for from gate entry to final dismissal.',
      ],
      pillars: [
        'Courteous, non-intrusive bag & entry screening',
        'Dedicated children’s ministry check-in vigilance',
        'Clear fire & emergency evacuation corridors',
        'Coordinated parking & roadside departure control',
      ],
    },
    benefits: [
      {
        title: 'Reverent Field Conduct',
        detail:
          'Officers uphold calm demeanour, respectful dress standards, and sensitivity to worship traditions.',
      },
      {
        title: 'Volunteer Team Synergy',
        detail:
          'We strengthen—never displace—existing ushering, protocol, and traffic committees with clear drills.',
      },
      {
        title: 'Peak-Season Scalability',
        detail:
          'Rapidly add vetted personnel for conventions, festive prayers, funerals, and night vigils.',
      },
    ],
    approachTitle: 'How We Secure a Faith Centre',
    approachSteps: [
      {
        step: 'Sanctuary & Gate Assessment',
        detail:
          'Walk entry gates, auditorium exits, children’s wings, generator areas, and street parking.',
      },
      {
        step: 'Layered Zone Design',
        detail:
          'Separate outer vehicle control, respectful welcome screening, and inner sanctuary watch.',
      },
      {
        step: 'Usher & Committee Drills',
        detail:
          'Brief volunteers on radio codes, medical aid calls, lost-child steps, and calm evacuation.',
      },
      {
        step: 'Service-Day Command',
        detail:
          'Visible, approachable supervisors coordinate smooth arrivals, services, and post-service exits.',
      },
    ],
    seoTitle: 'Place of Worship Security in Abuja | Churches & Mosques | UMBRA VIP',
    seoDescription:
      'Dedicated, respectful security for churches, mosques, and faith centres in Abuja—entry screening, children’s wing safety, and crowd management.',
  },
  {
    slug: 'institutions',
    indexLabel: '08',
    name: 'Institutions Security',
    shortName: 'Institutions',
    route: '/services/institutions',
    tagline: 'Structured Campus & Public-Facing Protection for Schools, Hospitals & Agencies',
    overviewSummary:
      'Dedicated security frameworks for schools, universities, hospitals, clinics, research institutes, and public institutions.',
    description:
      'Institutions manage high daily foot traffic, strict safeguarding duties, sensitive equipment, and regulatory accountability. Separated cleanly from our Place of Worship division, our Institutions unit designs bespoke campus-access regimes for educational institutions, healthcare facilities, embassies’ affiliated centres, and civic bodies across Abuja and Nigeria.',
    imageAlt:
      'Campus perimeter, gatehouse, and layered safeguarding schematic for schools and hospitals',
    visualType: 'institution-schematic',
    services: [
      'Primary, secondary school, and university campus guarding',
      'Hospital, clinic, and emergency-ward crowd de-escalation',
      'Student drop-off, pick-up, and authorised-guardian verification',
      'Laboratory, pharmacy, and sensitive-records access control',
      'Hostel, dormitory, and staff-quarters perimeter patrols',
      'Public-agency reception screening and visitor logging',
      'Fire-safety, lockdown, and emergency muster coordination',
      'Night-time asset protection and utility-room monitoring',
    ],
    targetClients: [
      'Schools & Universities',
      'Hospitals & Medical Centres',
      'NGOs & Research Institutes',
      'Civic & Public Agencies',
    ],
    specialSection: {
      title: 'Safeguarding Vulnerable Populations & Critical Operations',
      subtitle: 'Purpose-Built Standards for Education & Healthcare Environments',
      paragraphs: [
        'Schools demand child-safeguarding vigilance and strict pickup authorisation. Hospitals require empathetic conflict de-escalation in high-stress emergency bays without obstructing ambulances or clinicians.',
        'Our institutional operatives receive targeted orientation on safeguarding ethics, incident documentation, and emergency coordination tailored to each campus.',
      ],
      pillars: [
        'Child-safeguarding & verified pickup protocols',
        'Ambulance-lane & ER de-escalation readiness',
        'Asset & pharmacy zone access discipline',
        'Clear fire-drill & campus lockdown procedures',
      ],
    },
    benefits: [
      {
        title: 'Dedicated Institutional Division',
        detail:
          'Policies, shift patterns, and officer briefs built solely for campuses and public institutions.',
      },
      {
        title: 'Trained in De-Escalation',
        detail:
          'Calm, verbal conflict management suited to parents, students, patients, and visiting families.',
      },
      {
        title: 'Audit-Ready Logs',
        detail:
          'Complete visitor registers, gate passes, and incident reports supporting board and regulator reviews.',
      },
    ],
    approachTitle: 'Our Institutional Security Framework',
    approachSteps: [
      {
        step: 'Campus Risk & Safeguarding Audit',
        detail:
          'Review entry gates, drop-off zones, blind corridors, medical bays, and fencing vulnerabilities.',
      },
      {
        step: 'Tailored SOP & Visitor Rules',
        detail:
          'Establish badge tiers, authorised-pickup lists, vendor passes, and restricted-area controls.',
      },
      {
        step: 'Staff & Guard Integration',
        detail:
          'Run joint orientation with administrators, teachers, nurses, or facilities managers.',
      },
      {
        step: 'Termly / Quarterly Reviews',
        detail:
          'Update rosters and emergency drills around academic terms, patient volume, or new buildings.',
      },
    ],
    seoTitle: 'Institutional Security for Schools & Hospitals Abuja | UMBRA VIP',
    seoDescription:
      'Dedicated campus security, safeguarding protocols, and access control for schools, universities, hospitals, and public institutions in Abuja.',
  },
  {
    slug: 'event-security',
    indexLabel: '09',
    name: 'Event Security (Bouncers) & Crowd Management',
    shortName: 'Event Security',
    route: '/services/event-security',
    tagline: 'Firm, Courteous Crowd Control, Access Screening & Venue Safety',
    overviewSummary:
      'Trained event bouncers, ticket/wristband verification, backstage control, VIP cordon management, and rapid incident response.',
    description:
      'Successful concerts, corporate summits, weddings, galas, exhibitions, and nightlife venues rely on invisible order and visible assurance. Our Event Security division deploys physically fit, trained bouncers and crowd-control marshals who enforce entry policies firmly, defuse altercations early, and protect guests, artists, and venue infrastructure.',
    imageAlt:
      'Structured venue ingress, VIP zone, and crowd-control schematic for major Abuja events',
    visualType: 'event-security-schematic',
    services: [
      'Trained male and female event bouncers and floor teams',
      'Ticket, QR, guest-list, and wristband verification',
      'Backstage, green-room, and media-zone access control',
      'VIP table, red-carpet, and stage-front barricade protection',
      'Prohibited-item screening and bag-check operations',
      'Calm conflict de-escalation and orderly ejections',
      'Emergency exit monitoring and crowd-crush prevention',
      'Parking, valet, and late-night guest-departure oversight',
    ],
    targetClients: [
      'Concerts & Festivals',
      'Weddings & Private Galas',
      'Corporate Conferences & Expos',
      'Lounges & Hospitality Venues',
    ],
    benefits: [
      {
        title: 'Balanced Presence',
        detail:
          'Smartly attired, disciplined teams who project authority without intimidating your guests.',
      },
      {
        title: 'De-Escalation First',
        detail:
          'Officers trained in non-violent intervention, unarmed control, and lawful ejection protocols.',
      },
      {
        title: 'Scalable Event Command',
        detail:
          'Single-point event supervisor liaising smoothly with planners, hotel managers, and audio crews.',
      },
    ],
    approachTitle: 'Our Event Protection Cycle',
    approachSteps: [
      {
        step: 'Venue & Capacity Survey',
        detail:
          'Inspect ingress/egress lanes, bottle-necks, emergency gates, power rooms, and stage layout.',
      },
      {
        step: 'Deployment & Post Matrix',
        detail:
          'Assign exact officer counts, dress code (suit or tactical polo), radios, and supervisor zones.',
      },
      {
        step: 'Pre-Doors Briefing',
        detail:
          'Align with event organisers on VIP lists, media access, curfew rules, and escalation signals.',
      },
      {
        step: 'Show-Time & Load-Out Close',
        detail:
          'Active floor monitoring through last guest departure and post-event vendor load-out.',
      },
    ],
    seoTitle: 'Event Security & Trained Bouncers in Abuja | UMBRA VIP SECURITY',
    seoDescription:
      'Professional event security, bouncers, crowd management, VIP cordon, and venue safety for conferences, weddings, and concerts in Abuja.',
  },
  {
    slug: 'diplomatic-protocol',
    indexLabel: '10',
    name: 'Diplomatic Protocol & VIP Reception',
    shortName: 'Diplomatic Protocol',
    route: '/services/diplomatic-protocol',
    tagline: 'Refined Protocol Ushering, Precedence Handling & Dignitary Reception',
    overviewSummary:
      'Experienced protocol officers for embassy functions, state dinners, ministerial summits, airport VIP lounges, and bilateral forums.',
    description:
      'Protocol governs how institutions welcome distinguished guests—with precision, grace, cultural fluency, and absolute discretion. Separated from crowd-control bouncers, our Diplomatic Protocol division supplies articulate, polished protocol officers trained in order of precedence, seating choreography, flag etiquette, VIP meet-and-greet, and secure escort coordination.',
    imageAlt:
      'Diplomatic reception and protocol precedence layout for high-level summits in Abuja',
    visualType: 'protocol-schematic',
    services: [
      'Airport VIP lounge meet-and-assist and fast-track coordination',
      'Order-of-precedence seating and dais choreography',
      'Embassy national-day and bilateral reception protocol teams',
      'Summit, AGM, and ministerial keynote stage escorts',
      'Flag placement, nameplate, and receiving-line management',
      'Dedicated liaison officers for visiting delegations',
      'High-profile wedding and traditional-ruler guest handling',
      'Seamless handoff with Close Protection details',
    ],
    targetClients: [
      'Embassies & Diplomatic Missions',
      'Government & Ministerial Desks',
      'Multilateral Summits & NGOs',
      'High-Net-Worth Families & Boards',
    ],
    benefits: [
      {
        title: 'Refined Diplomatic Poise',
        detail:
          'Articulate, immaculately groomed personnel trained in formal etiquette and intercultural courtesy.',
      },
      {
        title: 'Integrated Security Instinct',
        detail:
          'Unlike general ushers, our protocol officers carry formal situational-awareness and risk training.',
      },
      {
        title: 'Zero-Friction Choreography',
        detail:
          'Rehearsed arrivals, media photo moments, and quiet departures that reflect credit on your host.',
      },
    ],
    approachTitle: 'Our Protocol Delivery Standard',
    approachSteps: [
      {
        step: 'Guest-List & Precedence Review',
        detail:
          'Confirm VIP tiers, diplomatic titles, language cues, dietary/access needs, and security details.',
      },
      {
        step: 'Run-of-Show Walkthrough',
        detail:
          'Rehearse motorcade drop-off, receiving line, stage cueing, and private holding-room flows.',
      },
      {
        step: 'Formal Execution',
        detail:
          'Polished, discreet guidance from first arrival through keynote sessions and departure.',
      },
      {
        step: 'Post-Event Debrief',
        detail:
          'Summary review documenting guest-flow timings and lessons for future bilateral engagements.',
      },
    ],
    seoTitle: 'Diplomatic Protocol & VIP Reception Abuja | UMBRA VIP SECURITY',
    seoDescription:
      'Refined diplomatic protocol officers, VIP airport reception, precedence seating, and summit escort services in Abuja.',
  },
];

export const PORTAL_PROGRAMME_TRACKS = [
  'Physical Security & Manned Guarding',
  'Executive Protection & VIP Close Protection',
  'Electronic Security & Control Room Operations',
  'Investigative & Risk Intelligence',
  'Cybersecurity Fundamentals for Security Officers',
  'Event Security (Bouncers) & Crowd Management',
  'Diplomatic Protocol & VIP Reception',
  'Unarmed Combat Training',
  'Obstacle Training',
  'First Aid Training',
  'Fire Training',
] as const;

export type AcademyProgrammeTrack = (typeof PORTAL_PROGRAMME_TRACKS)[number];

export const COURSE_TRACK_PRICING: Record<string, number> = {
  'Physical Security & Manned Guarding': 75000,
  'Executive Protection & VIP Close Protection': 150000,
  'Electronic Security & Control Room Operations': 110000,
  'Investigative & Risk Intelligence': 120000,
  'Cybersecurity Fundamentals for Security Officers': 130000,
  'Event Security (Bouncers) & Crowd Management': 95000,
  'Diplomatic Protocol & VIP Reception': 125000,
  'Event Security & Diplomatic Protocol': 125000,
  'Unarmed Combat Training': 110000,
  'Obstacle Training': 95000,
  'First Aid Training': 80000,
  'Fire Training': 85000,
  'Martial Arts Training (Karate, Kungfu, Taekwondo, Combat Jiu-Jitsu)': 135000,
};

export const COURSE_TRACK_DURATIONS: Record<string, CourseDurationMeta> = {
  'Physical Security & Manned Guarding': {weeks: 4, label: '4 Weeks'},
  'Executive Protection & VIP Close Protection': {weeks: 6, label: '6 Weeks'},
  'Electronic Security & Control Room Operations': {weeks: 4, label: '4 Weeks'},
  'Investigative & Risk Intelligence': {weeks: 4, label: '4 Weeks'},
  'Cybersecurity Fundamentals for Security Officers': {weeks: 6, label: '6 Weeks'},
  'Event Security (Bouncers) & Crowd Management': {weeks: 2, label: '2 Weeks'},
  'Diplomatic Protocol & VIP Reception': {weeks: 3, label: '3 Weeks'},
  'Event Security & Diplomatic Protocol': {weeks: 4, label: '4 Weeks'},
  'Unarmed Combat Training': {weeks: 2, label: '2 Weeks'},
  'Obstacle Training': {weeks: 1, label: '1 Week (5 Days)'},
  'First Aid Training': {weeks: 1, label: '3 Days'},
  'Fire Training': {weeks: 1, label: '3 Days'},
  'Martial Arts Training (Karate, Kungfu, Taekwondo, Combat Jiu-Jitsu)': {
    weeks: 12,
    label: '12 Weeks',
  },
};

export const PORTAL_TRAINING_DURATION_WEEKS = 4;
export const PORTAL_TRAINING_DURATION = '3 Days – 6 Weeks';

export function getCourseFeeNaira(track?: string | null): number {
  if (!track) return 75000;
  return COURSE_TRACK_PRICING[track] ?? 75000;
}

export function getCourseDurationWeeks(track?: string | null): number {
  if (!track) return PORTAL_TRAINING_DURATION_WEEKS;
  return COURSE_TRACK_DURATIONS[track]?.weeks ?? PORTAL_TRAINING_DURATION_WEEKS;
}

export function getCourseDurationLabel(track?: string | null): string {
  if (!track) return `${PORTAL_TRAINING_DURATION_WEEKS} Weeks`;
  return COURSE_TRACK_DURATIONS[track]?.label ?? `${PORTAL_TRAINING_DURATION_WEEKS} Weeks`;
}

export function formatCourseDuration(weeks?: number | null, track?: string | null): string {
  if (track && COURSE_TRACK_DURATIONS[track]) {
    return COURSE_TRACK_DURATIONS[track].label;
  }
  const safeWeeks = typeof weeks === 'number' && Number.isFinite(weeks) && weeks > 0 ? weeks : 4;
  if (safeWeeks === 1) return '1 Week';
  return `${safeWeeks} Weeks`;
}

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export const PAYMENT_INSTRUCTIONS = {
  bankName: 'Contact Academy Bursar for Verified Account',
  accountName: 'UMBRA VIP SECURITY SERVICES LIMITED',
  accountNumber: 'Issued upon registration / Call 08053744779',
  sortNote:
    'Always include your Student ID (e.g. UMB-2025-XXXX) in the transfer narration and upload your payment receipt below for admin verification before course access unlocks.',
} as const;

export const PORTAL_FOUR_WEEK_CURRICULUM: Array<{
  weekNumber: number;
  code: string;
  dateLabel: string;
  titleSuffix: string;
  venue: string;
  instructor: string;
}> = [
  {
    weekNumber: 1,
    code: 'MOD-01',
    dateLabel: 'Phase 1',
    titleSuffix: 'Induction, Ethics, Legal Framework & Core Fundamentals',
    venue: 'Area 10 Training Hall, Garki, Abuja',
    instructor: 'Academy Commandant',
  },
  {
    weekNumber: 2,
    code: 'MOD-02',
    dateLabel: 'Phase 2',
    titleSuffix: 'Core Operational Procedures & Specialist Drills',
    venue: 'Tactical Simulation Bay & Field Grounds',
    instructor: 'Senior Specialist Instructor',
  },
  {
    weekNumber: 3,
    code: 'MOD-03',
    dateLabel: 'Phase 3',
    titleSuffix: 'Applied Scenarios, Reporting & Emergency Response',
    venue: 'Command Simulation Suite, Area 10',
    instructor: 'Operations Training Lead',
  },
  {
    weekNumber: 4,
    code: 'MOD-04',
    dateLabel: 'Phase 4',
    titleSuffix: 'Practical Evaluation, Written Exam & Certification Review',
    venue: 'Main Assessment Hall, Abuja HQ',
    instructor: 'Examination & Standards Board',
  },
];

export const CAREER_AREAS: Array<{title: string; summary: string}> = [
  {
    title: 'Manned Guarding & Access Control Officer',
    summary:
      'Frontline corporate, estate, institutional, and place-of-worship protection roles with clear progression to supervisor.',
  },
  {
    title: 'Executive Protection & Close Protection Specialist',
    summary:
      'Discreet personal-protection details, advance reconnaissance, and residential security teams for VIP principals.',
  },
  {
    title: 'Electronic Security Technician & Control Room Operator',
    summary:
      'CCTV installation, biometric access systems, alarm response, and 24/7 monitoring desk operations.',
  },
  {
    title: 'Event Security (Bouncer) & Diplomatic Protocol Officer',
    summary:
      'Part-time and full-time specialist event teams handling venue safety, crowd control, or formal protocol reception.',
  },
  {
    title: 'Corporate Investigator & Risk Analyst',
    summary:
      'Confidential background screening, due diligence, fraud inquiries, and corridor risk briefing roles.',
  },
  {
    title: 'Academy Instructor (Tactical, First Aid, Fire & Martial Arts)',
    summary:
      'Certified trainers delivering unarmed combat, obstacle courses, trauma first aid, fire safety, and martial arts.',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'team-md',
    name: 'Executive Managing Director',
    role: 'Managing Director & CEO',
    division: 'Executive Command & Strategy',
    location: 'Area 10, Garki, Abuja',
    experience: 'Executive Security & Corporate Governance Leadership',
    bio: 'Provides overall strategic direction, corporate compliance oversight, and high-level client accountability across all ten operational divisions and the UMBRA Training Academy.',
    remit: [
      'Corporate governance & regulatory compliance',
      'Key diplomatic and enterprise client stewardship',
      'Strategic expansion across Nigeria',
    ],
    image: teamManagingDirector,
    imageAlt: 'Silhouette portrait of the Executive Managing Director and CEO of UMBRA VIP Security Services Limited',
    organogramNodeId: 'org-md',
  },
  {
    id: 'team-dir-ops',
    name: 'Director of Operations',
    role: 'Director, Field Operations',
    division: 'Operations & Guarding Directorate',
    location: 'Area 10, Garki, Abuja',
    experience: 'Multi-Site Field Command & Crisis Response',
    bio: 'Commands nationwide physical guarding deployments, institutional campuses, place-of-worship protection teams, event operations, and 24/7 supervisory inspections.',
    remit: [
      'Static guarding & institutional post standards',
      'Place of worship & event deployment command',
      '24/7 inspection schedules & incident response',
    ],
    image: teamDirectorOperations,
    imageAlt: 'Director of Field Operations at UMBRA VIP Security Services Limited',
    organogramNodeId: 'org-dir-ops',
    departmentRoute: '/services/physical-security',
  },
  {
    id: 'team-head-protection',
    name: 'Head of Special Protection',
    role: 'Head, Executive Protection & Protocol',
    division: 'Special Protection Directorate',
    location: 'Abuja FCT',
    experience: 'Close Protection, Convoy & Diplomatic Protocol',
    bio: 'Leads VIP close protection details, inter-state escort coordination, advance route reconnaissance, and formal diplomatic protocol teams supporting embassies and senior executives.',
    remit: [
      'VIP close protection & residential teams',
      'Airport transfers & convoy planning',
      'Diplomatic protocol & summit reception',
    ],
    image: teamHeadProtection,
    imageAlt: 'Head of Executive Protection and Diplomatic Protocol at UMBRA VIP Security',
    organogramNodeId: 'org-dir-special',
    departmentRoute: '/services/executive-protection',
  },
  {
    id: 'team-head-electronic',
    name: 'Head of Electronic & Cyber',
    role: 'Head, Technology & SOC',
    division: 'Technology & Cyber Directorate',
    location: 'Abuja FCT',
    experience: 'CCTV Systems, Access Control & Defensive Cyber',
    bio: 'Oversees integrated surveillance engineering, biometric access systems, control-room monitoring standards, and defensive digital-risk assessments for enterprise clients.',
    remit: [
      'IP CCTV, alarm & perimeter-fence architecture',
      'Control-room uptime & alert verification',
      'Defensive cyber hygiene & network hardening',
    ],
    image: teamHeadElectronic,
    imageAlt: 'Head of Electronic Security and Control Room Operations at UMBRA VIP Security',
    organogramNodeId: 'org-dir-tech',
    departmentRoute: '/services/electronic-security',
  },
  {
    id: 'team-lead-investigations',
    name: 'Lead, Investigations & Intel',
    role: 'Principal Risk Investigator',
    division: 'Risk Intelligence & Vetting',
    location: 'Abuja FCT',
    experience: 'Corporate Inquiries, Due Diligence & Screening',
    bio: 'Directs confidential internal investigations, counterparty due diligence, pre-employment verification, and internal vetting audits for all UMBRA security personnel.',
    remit: [
      'Background & guarantor vetting oversight',
      'Corporate fraud & misconduct fact-finding',
      'Corridor advisories & threat reporting',
    ],
    image: teamLeadInvestigations,
    imageAlt: 'Lead Investigator and Risk Intelligence Officer at UMBRA VIP Security',
    organogramNodeId: 'org-dept-intel',
    departmentRoute: '/services/investigative-services',
  },
  {
    id: 'team-head-academy',
    name: 'Head of Training Academy',
    role: 'Academy Commandant',
    division: 'Administration & Training Academy',
    location: 'Area 10, Garki, Abuja',
    experience: 'Tactical Curriculum, First Aid & Professional Standards',
    bio: 'Designs and supervises all academy programmes—from manned guarding and close protection to unarmed combat, obstacle training, first aid, fire safety, and the standalone martial arts school.',
    remit: [
      'Curriculum standards & course-locked PDFs',
      'Student verification, exams & certification',
      'Martial arts, combat, first aid & fire drills',
    ],
    image: teamHeadAcademy,
    imageAlt: 'Commandant of the UMBRA VIP Security Training Academy in Abuja',
    organogramNodeId: 'org-dir-admin',
    departmentRoute: '/training-academy',
  },
];

export const ORGANOGRAM_NODES: OrganogramNode[] = [
  {
    id: 'org-board',
    tier: 'board',
    title: 'Board of Directors',
    leadName: 'Corporate Governance Board',
    leadRole: 'Strategic Oversight',
    reportingLine: 'Shareholders & Regulatory Bodies',
    mandate:
      'Sets long-term corporate strategy, ethical governance policy, capital investment, and statutory compliance benchmarks for UMBRA VIP SECURITY SERVICES LIMITED.',
    keyFunctions: [
      'Corporate policy & risk-appetite oversight',
      'Annual audit & regulatory compliance review',
      'Executive appointments & strategic partnerships',
    ],
  },
  {
    id: 'org-md',
    tier: 'executive',
    parentId: 'org-board',
    title: 'Office of the Managing Director',
    leadName: 'Executive Managing Director',
    leadRole: 'Managing Director & CEO',
    reportingLine: 'Reports to Board of Directors',
    mandate:
      'Unifies all four directorates under one accountable command structure ensuring disciplined delivery across client engagements and the Training Academy.',
    keyFunctions: [
      'Enterprise & diplomatic client stewardship',
      'Cross-directorate operational alignment',
      'Final escalation authority & quality assurance',
    ],
  },
  {
    id: 'org-dir-ops',
    tier: 'directorate',
    parentId: 'org-md',
    title: 'Operations & Guarding Directorate',
    leadName: 'Director of Operations',
    leadRole: 'Director, Field Operations',
    reportingLine: 'Reports to Managing Director',
    mandate:
      'Delivers reliable, visibly disciplined uniformed protection across commercial sites, residential estates, faith centres, institutions, and major events.',
    keyFunctions: [
      '24/7 field supervision & post-order audits',
      'Dedicated institutional & sanctuary planning',
      'Event crowd-control command & mobilization',
    ],
    route: '/services/physical-security',
    routeLabel: 'Explore Operations Divisions',
  },
  {
    id: 'org-dir-special',
    tier: 'directorate',
    parentId: 'org-md',
    title: 'Special Protection Directorate',
    leadName: 'Head of Special Protection',
    leadRole: 'Head, EP & Protocol',
    reportingLine: 'Reports to Managing Director',
    mandate:
      'Handles discreet principal protection, inter-state convoy coordination, confidential investigations, and formal diplomatic protocol services.',
    keyFunctions: [
      'Close protection & residential teams',
      'Escort route reconnaissance & tracking',
      'Protocol reception & corporate inquiries',
    ],
    route: '/services/executive-protection',
    routeLabel: 'Explore Special Protection',
  },
  {
    id: 'org-dir-tech',
    tier: 'directorate',
    parentId: 'org-md',
    title: 'Technology & Cyber Directorate',
    leadName: 'Head of Electronic & Cyber',
    leadRole: 'Head, Technology & SOC',
    reportingLine: 'Reports to Managing Director',
    mandate:
      'Integrates physical electronic surveillance, access control, and defensive digital risk management into a single responsive watch environment.',
    keyFunctions: [
      'CCTV, biometric & electric-fence systems',
      '24/7 control-room monitoring',
      'Vulnerability reviews & cyber awareness',
    ],
    route: '/services/electronic-security',
    routeLabel: 'Explore Technology & Cyber',
  },
  {
    id: 'org-dir-admin',
    tier: 'directorate',
    parentId: 'org-md',
    title: 'Administration, Vetting & Academy',
    leadName: 'Head of Training Academy',
    leadRole: 'Academy Commandant',
    reportingLine: 'Reports to Managing Director',
    mandate:
      'Governs recruitment screening, personnel vetting, equipment supply through the Security Store, and professional certification through the Academy.',
    keyFunctions: [
      'Recruitment, HR & guarantor vetting',
      'Training Academy & Martial Arts school',
      'Security Store procurement & logistics',
    ],
    route: '/training-academy',
    routeLabel: 'Open Training Academy',
  },
  // Department units under directorates
  {
    id: 'org-dept-physical',
    tier: 'department',
    parentId: 'org-dir-ops',
    title: 'Physical Guarding',
    leadName: 'Area Operations Supervisors',
    leadRole: 'Manned Guarding',
    reportingLine: 'Operations Directorate',
    mandate: 'Corporate, residential, and industrial static guarding and patrols.',
    keyFunctions: ['Access control', 'Shift handovers', 'Supervisory spot checks'],
    route: '/services/physical-security',
    routeLabel: 'View Division',
  },
  {
    id: 'org-dept-worship',
    tier: 'department',
    parentId: 'org-dir-ops',
    title: 'Place of Worship',
    leadName: 'Sanctuary Security Lead',
    leadRole: 'Faith Centre Unit',
    reportingLine: 'Operations Directorate',
    mandate: 'Respectful, welcoming security for churches, mosques, and faith events.',
    keyFunctions: ['Entry screening', 'Children’s wing watch', 'Crowd evacuation'],
    route: '/services/place-of-worship-security',
    routeLabel: 'View Division',
  },
  {
    id: 'org-dept-institutions',
    tier: 'department',
    parentId: 'org-dir-ops',
    title: 'Institutions',
    leadName: 'Campus Security Lead',
    leadRole: 'Education & Health Unit',
    reportingLine: 'Operations Directorate',
    mandate: 'Safeguarding-led security for schools, universities, hospitals, and agencies.',
    keyFunctions: ['Pickup verification', 'ER de-escalation', 'Campus patrols'],
    route: '/services/institutions',
    routeLabel: 'View Division',
  },
  {
    id: 'org-dept-events',
    tier: 'department',
    parentId: 'org-dir-ops',
    title: 'Event Security',
    leadName: 'Crowd Control Lead',
    leadRole: 'Bouncers & Venue Safety',
    reportingLine: 'Operations Directorate',
    mandate: 'Firm, courteous crowd control, entry screening, and VIP cordons.',
    keyFunctions: ['Venue ingress control', 'Backstage security', 'Incident response'],
    route: '/services/event-security',
    routeLabel: 'View Division',
  },
  {
    id: 'org-dept-ep',
    tier: 'department',
    parentId: 'org-dir-special',
    title: 'Executive Protection',
    leadName: 'Senior Detail Commander',
    leadRole: 'VIP Close Protection',
    reportingLine: 'Special Protection Directorate',
    mandate: 'Discreet close protection officers and residential security teams.',
    keyFunctions: ['Advance checks', 'Close escort', 'Medical readiness'],
    route: '/services/executive-protection',
    routeLabel: 'View Division',
  },
  {
    id: 'org-dept-escort',
    tier: 'department',
    parentId: 'org-dir-special',
    title: 'Escort Security',
    leadName: 'Transit Coordinator',
    leadRole: 'Convoys & Transfers',
    reportingLine: 'Special Protection Directorate',
    mandate: 'Airport transfers, convoy planning, and monitored corridor movements.',
    keyFunctions: ['Route mapping', 'Defensive driving', 'Waypoint tracking'],
    route: '/services/escort-security',
    routeLabel: 'View Division',
  },
  {
    id: 'org-dept-intel',
    tier: 'department',
    parentId: 'org-dir-special',
    title: 'Investigations & Intel',
    leadName: 'Lead, Investigations & Intel',
    leadRole: 'Due Diligence & Risk',
    reportingLine: 'Special Protection Directorate',
    mandate: 'Confidential corporate inquiries, screening, and threat intelligence.',
    keyFunctions: ['Background checks', 'Fraud inquiries', 'Risk briefings'],
    route: '/services/investigative-services',
    routeLabel: 'View Division',
  },
  {
    id: 'org-dept-protocol',
    tier: 'department',
    parentId: 'org-dir-special',
    title: 'Diplomatic Protocol',
    leadName: 'Protocol Desk Lead',
    leadRole: 'Dignitary Reception',
    reportingLine: 'Special Protection Directorate',
    mandate: 'Precedence-aware protocol officers for embassies, summits, and VIP hosts.',
    keyFunctions: ['Airport VIP desk', 'Seating choreography', 'Stage escort'],
    route: '/services/diplomatic-protocol',
    routeLabel: 'View Division',
  },
  {
    id: 'org-dept-elec',
    tier: 'department',
    parentId: 'org-dir-tech',
    title: 'Electronic Security',
    leadName: 'Lead Systems Engineer',
    leadRole: 'CCTV & Access Control',
    reportingLine: 'Technology & Cyber Directorate',
    mandate: 'Integrated surveillance, biometrics, alarms, and perimeter fencing.',
    keyFunctions: ['Site survey & install', 'Control-room watch', 'SLA maintenance'],
    route: '/services/electronic-security',
    routeLabel: 'View Division',
  },
  {
    id: 'org-dept-cyber',
    tier: 'department',
    parentId: 'org-dir-tech',
    title: 'Cybersecurity',
    leadName: 'Defensive Cyber Lead',
    leadRole: 'Digital Risk',
    reportingLine: 'Technology & Cyber Directorate',
    mandate: 'Vulnerability reviews, network segmentation, and workforce awareness.',
    keyFunctions: ['Privacy audits', 'Phishing drills', 'Incident playbooks'],
    route: '/services/cybersecurity',
    routeLabel: 'View Division',
  },
  {
    id: 'org-dept-academy',
    tier: 'department',
    parentId: 'org-dir-admin',
    title: 'Training Academy',
    leadName: 'Academy Commandant',
    leadRole: 'Courses & Certification',
    reportingLine: 'Admin & Training Directorate',
    mandate: 'Course-locked certification programmes from 3 days to 6 weeks.',
    keyFunctions: ['PDF study manuals', 'Practical drills', 'Exams & ID cards'],
    route: '/training-academy',
    routeLabel: 'Open Portal',
  },
  {
    id: 'org-dept-store',
    tier: 'department',
    parentId: 'org-dir-admin',
    title: 'Security Store',
    leadName: 'Logistics & Supply Desk',
    leadRole: 'Equipment Sales',
    reportingLine: 'Admin & Training Directorate',
    mandate: 'Verified tactical gear, CCTV kits, detectors, radios, and first-aid kits.',
    keyFunctions: ['Corporate procurement', 'Staff pricing', 'Public orders'],
    route: '/store',
    routeLabel: 'Visit Store',
  },
];

export const CLIENT_TESTIMONIALS: ClientTestimonial[] = [
  {
    id: 'test-corp-cbd',
    sector: 'Corporate Clients',
    quote:
      'Shift handovers are punctual, visitor logs are spotless, and the supervisory team conducts unannounced night checks without us having to chase them. Our Abuja headquarters runs noticeably more smoothly since engaging UMBRA.',
    roleLabel: 'Facilities & Admin Director',
    organisationDescriptor: 'Financial Services Headquarters',
    district: 'Central Business District, Abuja',
    serviceEngaged: 'Physical & Electronic Security',
    verifiedLabel: 'Verified Corporate Client',
  },
  {
    id: 'test-emb-dipzone',
    sector: 'Embassies & Diplomatic',
    quote:
      'Their protocol reception team understood diplomatic precedence, receiving-line etiquette, and discreet coordination with our internal security liaison from the first walkthrough. Calm, articulate, and thoroughly briefed.',
    roleLabel: 'Security & Protocol Liaison Officer',
    organisationDescriptor: 'Diplomatic Mission Chancery',
    district: 'Diplomatic Zone, Abuja',
    serviceEngaged: 'Diplomatic Protocol & Event Security',
    verifiedLabel: 'Verified Diplomatic Reference',
  },
  {
    id: 'test-vip-maitama',
    sector: 'VIP Individuals',
    quote:
      'What sets UMBRA apart is quiet restraint. The close protection officer blends comfortably into business meetings and family movements, while advance route checks and airport transfers always run strictly on schedule.',
    roleLabel: 'Private Principal',
    organisationDescriptor: 'Executive Family Residence',
    district: 'Maitama, Abuja',
    serviceEngaged: 'Executive Protection & Escort',
    verifiedLabel: 'Verified Private Client',
  },
  {
    id: 'test-corp-wuse',
    sector: 'Corporate Clients',
    quote:
      'We engaged UMBRA to audit our blind spots, upgrade our IP CCTV with inverter backup, and retrain our reception team. Their plain-language assessment delivered practical improvements within weeks.',
    roleLabel: 'Head of Operations',
    organisationDescriptor: 'Multi-Tenant Commercial Plaza',
    district: 'Wuse II, Abuja',
    serviceEngaged: 'Electronic Security & Risk Audit',
    verifiedLabel: 'Verified Corporate Client',
  },
  {
    id: 'test-emb-garki',
    sector: 'Embassies & Diplomatic',
    quote:
      'Coordinating visiting delegations between Nnamdi Azikiwe Airport and our conference venues demands predictable timing and zero improvisation. UMBRA’s transit desk checked in at every waypoint cleanly.',
    roleLabel: 'Regional Logistics Coordinator',
    organisationDescriptor: 'International Development Mission',
    district: 'Garki II, Abuja',
    serviceEngaged: 'Escort & Secure Transit',
    verifiedLabel: 'Verified Mission Reference',
  },
  {
    id: 'test-vip-asokoro',
    sector: 'VIP Individuals',
    quote:
      'For our family summit and gala dinner, the balance between firm perimeter screening and warm hospitality was spot on. Distinguished guests felt genuinely welcomed and completely at ease all evening.',
    roleLabel: 'Private Host & Board Chair',
    organisationDescriptor: 'Private Estate & Gala Venue',
    district: 'Asokoro, Abuja',
    serviceEngaged: 'Event Security & VIP Reception',
    verifiedLabel: 'Verified Private Client',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-areas-covered',
    category: 'Security Services',
    question: 'Which areas of Abuja and Nigeria do you cover?',
    answer:
      'Our command headquarters is in Area 10, Garki, Abuja, with rapid deployment across the FCT including Central Business District, Maitama, Asokoro, Wuse II, Gwarinpa, Jabi, Guzape, Lugbe, and Airport Road. For corporate estates, escorts, institutions, and major events, we also coordinate operations nationwide across key Nigerian corridors.',
    ctaLabel: 'Request a Site Assessment',
    ctaRoute: '/request-assessment',
  },
  {
    id: 'faq-worship-vs-institutions',
    category: 'Security Services',
    question:
      'How are Place of Worship Security and Institutions Security different?',
    answer:
      'We operate them as two distinct specialist divisions because their environments demand different postures. Place of Worship Security focuses on warm, reverent congregation screening, children’s wing safety, offering escorts, and sanctuary evacuation for churches and mosques. Institutions Security is built for schools, universities, hospitals, clinics, and public agencies—prioritising authorised pickup lists, patient/ER de-escalation, lab/pharmacy access control, and audit-ready visitor logs.',
    ctaLabel: 'Explore All 10 Divisions',
    ctaRoute: '/services',
  },
  {
    id: 'faq-events-vs-protocol',
    category: 'Security Services',
    question:
      'Can we book Event Security (bouncers) and Diplomatic Protocol officers separately or together?',
    answer:
      'Yes. Event Security (bouncers) handles perimeter screening, wristband verification, crowd flow, backstage control, and conflict de-escalation. Diplomatic Protocol provides polished, precedence-aware officers for embassy functions, airport VIP lounges, seating choreography, and dignitary stage escorts. High-profile summits and galas frequently combine both units under one supervisor.',
    ctaLabel: 'Request Event Quote',
    ctaRoute: '/request-assessment',
  },
  {
    id: 'faq-store-access',
    category: 'Security Services',
    question: 'Who can purchase equipment from the UMBRA Security Store?',
    answer:
      'Our Security Store serves corporate clients, security staff, and the general public in Abuja and across Nigeria. Available items include CCTV starter kits, metal detectors, access-control units, radio comms, body cameras, and trauma first-aid kits. Pickup at Area 10, Garki, or arranged dispatch can be selected during order enquiry.',
    ctaLabel: 'Visit Security Store',
    ctaRoute: '/store',
  },
  {
    id: 'faq-vetting-process',
    category: 'Vetting & Compliance',
    question: 'How does UMBRA vet guards and close protection officers before deployment?',
    answer:
      'Every candidate passes a multi-stage verification process before receiving a post assignment: government-issued identity confirmation, physical residential-address verification, two credible guarantors, criminal-record and reference screening, medical fitness clearance, and written ethics/confidentiality sign-off.',
  },
  {
    id: 'faq-supervision-replacement',
    category: 'Vetting & Compliance',
    question:
      'What happens if a guard is absent, unsuitable, or an urgent incident occurs?',
    answer:
      'Every site is supported by a 24/7 Abuja supervisory command desk and standby relief pool. Unannounced day and night spot checks audit alertness, uniform standards, and logbooks. If a client requests a replacement or an officer is unavailable, relief personnel are deployed promptly, and incidents follow a written escalation and reporting protocol.',
  },
  {
    id: 'faq-confidentiality',
    category: 'Vetting & Compliance',
    question: 'How do you protect client confidentiality during VIP and investigative engagements?',
    answer:
      'Client itineraries, residence layouts, camera feeds, and investigative files are restricted on a strict need-to-know basis. Personnel sign enforceable non-disclosure obligations, and sensitive assessment submissions are handled directly by authorised management rather than shared with third parties.',
    ctaLabel: 'Read Privacy Policy',
    ctaRoute: '/privacy-policy',
  },
  {
    id: 'faq-academy-courses',
    category: 'Training Academy',
    question: 'What courses are offered at the Academy, and how long does each take?',
    answer:
      'Course durations match the practical depth of each discipline rather than a single fixed length: First Aid Training (3 Days), Fire Training (3 Days), Obstacle Training (1 Week / 5 Days), Unarmed Combat Training (2 Weeks), Event Security & Crowd Management (2 Weeks), Diplomatic Protocol (3 Weeks), Physical Security, Electronic Security, and Investigations (4 Weeks each), and Executive Protection or Cybersecurity Fundamentals (6 Weeks each). Martial Arts (Karate, Kungfu, Taekwondo, Combat Jiu-Jitsu) runs as a standalone programme page.',
    ctaLabel: 'Open Training Academy',
    ctaRoute: '/training-academy',
  },
  {
    id: 'faq-course-lock-pdf',
    category: 'Training Academy',
    question: 'Can students access and download PDF study materials?',
    answer:
      'Yes—once a student completes registration, passport-photo upload, and payment verification, the portal unlocks downloadable branded A4 PDF study manuals strictly for the single course they registered for. Students cannot access or download materials belonging to other tracks.',
    ctaLabel: 'Go to Student Portal',
    ctaRoute: '/portal',
  },
  {
    id: 'faq-martial-arts',
    category: 'Training Academy',
    question: 'Is Martial Arts training included inside the standard academy tracks?',
    answer:
      'No—Martial Arts Training (Karate, Kungfu, Taekwondo, and Combat Jiu-Jitsu) has its own dedicated page with full discipline details, belt progression, training schedule, and enrolment enquiry, while Unarmed Combat, Obstacle, First Aid, and Fire Training remain core academy courses.',
    ctaLabel: 'View Martial Arts Page',
    ctaRoute: '/martial-arts',
  },
  {
    id: 'faq-careers-vs-recruitment',
    category: 'Training Academy',
    question: 'What is the difference between the Careers and Recruitment pages?',
    answer:
      'Careers outlines the operational tracks, workplace standards, progression pathways, and benefits of building a long-term profession with UMBRA. Recruitment is the dedicated application portal where qualified candidates submit their details, role interest, and screening information.',
    ctaLabel: 'Go to Recruitment',
    ctaRoute: '/recruitment',
  },
];

export const ROUTE_SEO: Record<string, {title: string; description: string}> = {
  '/': {
    title: 'UMBRA VIP SECURITY SERVICES LIMITED | Integrated Security & Academy in Abuja',
    description:
      'Safety, Trust & Integrity. Corporate security, executive protection, electronic surveillance, place of worship & institutional guarding, event bouncers, diplomatic protocol, and Training Academy in Abuja, Nigeria.',
  },
  '/about': {
    title: 'About Us, Leadership & Organogram | UMBRA VIP SECURITY',
    description:
      'Learn about UMBRA VIP SECURITY SERVICES LIMITED—our ten core values, executive leadership, and 4-tier corporate command structure headquartered in Area 10, Garki, Abuja.',
  },
  '/services': {
    title: 'Ten Integrated Security Divisions | UMBRA VIP SECURITY',
    description:
      'Explore all 10 specialist divisions including physical guarding, electronic security, executive protection, escort, investigations, cybersecurity, place of worship, institutions, event security, and diplomatic protocol.',
  },
  '/martial-arts': {
    title: 'Martial Arts Training — Karate, Kungfu, Taekwondo & Jiu-Jitsu | UMBRA VIP',
    description:
      'Dedicated martial arts school in Abuja covering Shotokan Karate, Kungfu, Taekwondo, and Combat Jiu-Jitsu for discipline, fitness, and practical self-defence.',
  },
  '/store': {
    title: 'Security Store — Verified Gadgets & Equipment | UMBRA VIP SECURITY',
    description:
      'Shop verified CCTV kits, handheld metal detectors, biometric access control, two-way radios, body cameras, and trauma first-aid kits in Abuja for clients, staff, and the public.',
  },
  '/training-academy': {
    title: 'UMBRA Training Academy | Security & Risk Training School in Abuja',
    description:
      'Dedicated security training school in Area 10, Garki, Abuja offering 12 specialist courses across manned guarding, executive protection, electronic security, combat, first aid, and fire safety.',
  },
  '/training-academy/about': {
    title: 'About the Academy, Campus & Faculty | UMBRA Training Academy',
    description:
      'Discover UMBRA Training Academy standards, Area 10 Abuja training facilities, 4-phase curriculum framework, and command faculty.',
  },
  '/training-academy/courses': {
    title: 'Courses & Tuition | UMBRA Training Academy',
    description:
      'Compare all 12 specialist security, close protection, electronic systems, protocol, combat, and life-safety courses with transparent tuition fees and durations.',
  },
  '/training-academy/partners': {
    title: 'Our Partners | UMBRA Training Academy',
    description:
      'Explore institutional training partnerships, sectors served, and collaboration models with UMBRA Training Academy in Abuja.',
  },
  '/partners': {
    title: 'Our Partners | UMBRA VIP SECURITY',
    description:
      'Partner with UMBRA VIP SECURITY SERVICES LIMITED across corporate training, technical systems, risk advisory, and institutional security operations in Abuja and Nigeria.',
  },
  '/training-academy/admin': {
    title: 'Admin Dashboard | UMBRA Training Academy',
    description:
      'Standalone Academy management dashboard for admissions, student records, courses, schedules, instructors, attendance, assessments, certificates, payments, and director reports.',
  },
  '/training-academy/admin-dashboard': {
    title: 'Admin Dashboard | UMBRA Training Academy',
    description:
      'Standalone Academy management dashboard for admissions, student records, courses, schedules, instructors, attendance, assessments, certificates, payments, and director reports.',
  },
  '/training-academy/dashboard': {
    title: 'Student Dashboard | UMBRA Training Academy',
    description:
      'Dedicated student dashboard for admissions, document uploads, course registration, tuition fees and receipts, timetables, learning materials, exams, results, and certificates.',
  },
  '/training-academy/student-dashboard': {
    title: 'Student Dashboard | UMBRA Training Academy',
    description:
      'Dedicated student dashboard for admissions, document uploads, course registration, tuition fees and receipts, timetables, learning materials, exams, results, and certificates.',
  },
  '/training-academy/portal': {
    title: 'Student & Admin Portal | UMBRA Training Academy',
    description:
      'Secure portal for registered UMBRA Training Academy students to view modules, download course PDF study manuals, complete exams, and track certification.',
  },
  '/portal': {
    title: 'Student & Admin Portal | UMBRA Training Academy',
    description:
      'Secure portal for registered UMBRA Training Academy students to view modules, download course PDF study manuals, complete exams, and track certification.',
  },
  '/careers': {
    title: 'Careers & Professional Growth | UMBRA VIP SECURITY',
    description:
      'Discover operational career paths, training progression, and ethical workplace standards at UMBRA VIP SECURITY SERVICES LIMITED in Abuja.',
  },
  '/recruitment': {
    title: 'Recruitment & Candidate Applications | UMBRA VIP SECURITY',
    description:
      'Apply directly to join UMBRA VIP SECURITY SERVICES LIMITED across guarding, close protection, electronic systems, event security, protocol, and training roles.',
  },
  '/request-assessment': {
    title: 'Request a Security Assessment | UMBRA VIP SECURITY',
    description:
      'Request a confidential corporate, residential, diplomatic, institutional, place-of-worship, or event security assessment from our Abuja headquarters.',
  },
  '/contact': {
    title: 'Contact Headquarters — Area 10, Garki, Abuja | UMBRA VIP SECURITY',
    description:
      'Reach UMBRA VIP SECURITY SERVICES LIMITED at Area 10, Garki, Abuja. Call 08053744779 or email umbravipsecurity@gmail.com for immediate security enquiries.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | UMBRA VIP SECURITY SERVICES LIMITED',
    description:
      'How UMBRA VIP SECURITY SERVICES LIMITED protects client, applicant, and student personal information in accordance with Nigerian data-protection standards.',
  },
  '/terms-of-service': {
    title: 'Terms of Service | UMBRA VIP SECURITY SERVICES LIMITED',
    description:
      'Terms governing use of the UMBRA VIP SECURITY SERVICES LIMITED website, Security Store enquiries, and Training Academy portal.',
  },
};
