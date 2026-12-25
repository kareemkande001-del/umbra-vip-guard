import academyCampusHero from '../assets/images/academy_campus_hero_1798102160705.jpg';
import academyClassroomDrill from '../assets/images/academy_classroom_drill_1798102161697.jpg';
import academyFieldTraining from '../assets/images/academy_field_training_1798102160742.jpg';
import martialArtsHero from '../assets/images/martial_arts_hero_1797716224576.jpg';
import serviceCyberIntelligence from '../assets/images/service_cyber_intelligence_1797510138306.jpg';
import serviceElectronicSoc from '../assets/images/service_electronic_soc_1797510135514.jpg';
import serviceExecutiveProtection from '../assets/images/service_executive_protection_1797510138059.jpg';
import servicePhysicalGuarding from '../assets/images/service_physical_guarding_1797510134679.jpg';
import {ACADEMY_STUDY_MATERIALS} from './academyStudyMaterials';
import {
  getCourseDurationLabel,
  getCourseFeeNaira,
} from './siteData';

export const ACADEMY_MEDIA = {
  campusHero: academyCampusHero,
  classroomDrill: academyClassroomDrill,
  fieldTraining: academyFieldTraining,
  martialArts: martialArtsHero,
  cyber: serviceCyberIntelligence,
  electronic: serviceElectronicSoc,
  executive: serviceExecutiveProtection,
  physical: servicePhysicalGuarding,
} as const;

export type AcademyCourseCategory =
  | 'All'
  | 'Core & Protection'
  | 'Technical & Risk'
  | 'Events & Protocol'
  | 'Combat & Tactical'
  | 'Life Safety';

export const ACADEMY_COURSE_CATEGORIES: AcademyCourseCategory[] = [
  'All',
  'Core & Protection',
  'Technical & Risk',
  'Events & Protocol',
  'Combat & Tactical',
  'Life Safety',
];

export interface AcademyCourseItem {
  id: string;
  code: string;
  title: string;
  category: Exclude<AcademyCourseCategory, 'All'>;
  durationLabel: string;
  feeNaira: number;
  summary: string;
  audience: string;
  objectives: string[];
  drills: string[];
  image: string;
  imageAlt: string;
  featured?: boolean;
  /** False for specialised tracks handled via Martial Arts page/enrolment desk. */
  portalEnrollable: boolean;
  enrollPath: string;
}

function getMaterialForTrack(trackTitle: string) {
  return ACADEMY_STUDY_MATERIALS.find((m) => m.courseTracks.includes(trackTitle));
}

function buildCourse(config: {
  id: string;
  code: string;
  title: string;
  category: Exclude<AcademyCourseCategory, 'All'>;
  summary: string;
  audience: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  portalEnrollable?: boolean;
  enrollPath?: string;
  fallbackObjectives: string[];
  fallbackDrills: string[];
}): AcademyCourseItem {
  const mat = getMaterialForTrack(config.title);
  const portalEnrollable = config.portalEnrollable ?? true;
  return {
    id: config.id,
    code: config.code,
    title: config.title,
    category: config.category,
    durationLabel: getCourseDurationLabel(config.title),
    feeNaira: getCourseFeeNaira(config.title),
    summary: mat?.summary || config.summary,
    audience: config.audience,
    objectives: mat?.objectives?.length ? mat.objectives : config.fallbackObjectives,
    drills: mat?.drillChecklist?.length ? mat.drillChecklist : config.fallbackDrills,
    image: config.image,
    imageAlt: config.imageAlt,
    featured: config.featured,
    portalEnrollable,
    enrollPath:
      config.enrollPath ??
      `/training-academy/portal?mode=register&track=${encodeURIComponent(config.title)}`,
  };
}

export const ACADEMY_COURSES: AcademyCourseItem[] = [
  buildCourse({
    id: 'course-physical',
    code: 'UMB-101',
    title: 'Physical Security & Manned Guarding',
    category: 'Core & Protection',
    summary:
      'Foundational officer training covering Nigerian private security law, access control, visitor screening, patrol discipline, and incident occurrence logging.',
    audience: 'New recruits, gatehouse personnel, residential & corporate guards',
    image: servicePhysicalGuarding,
    imageAlt: 'Security officers performing structured access control and site supervision',
    featured: true,
    fallbackObjectives: [
      'Apply lawful, proportionate decision-making before escalation.',
      'Execute visitor, contractor, and vehicle screening consistently.',
      'Maintain accurate shift-handover and incident logs.',
    ],
    fallbackDrills: [
      'Unscheduled visitor credential verification role-play.',
      'Sample shift occurrence entry with timeline and witnesses.',
      'Escalation walkthrough from Gate Post to Operations Command.',
    ],
  }),
  buildCourse({
    id: 'course-executive',
    code: 'UMB-201',
    title: 'Executive Protection & VIP Close Protection',
    category: 'Core & Protection',
    summary:
      'Specialist close-protection doctrine covering principal threat profiling, advance site work, walking formations, motorcade coordination, and emergency extraction.',
    audience: 'Experienced officers, VIP detail leads, corporate protection teams',
    image: serviceExecutiveProtection,
    imageAlt: 'Executive protection officers escorting a principal in discreet formation',
    featured: true,
    fallbackObjectives: [
      'Plan primary, alternate, and contingency routes with medical staging points.',
      'Maintain discreet 360-degree visual coverage inside one-person and team formations.',
      'Coordinate protective handovers with drivers, venue staff, and protocol liaisons.',
    ],
    fallbackDrills: [
      'Draft a venue advance sheet for an Abuja conference site.',
      'Execute vehicle embus and debus sector drills.',
      'Rehearse low-profile principal extraction.',
    ],
  }),
  buildCourse({
    id: 'course-electronic',
    code: 'UMB-202',
    title: 'Electronic Security & Control Room Operations',
    category: 'Technical & Risk',
    summary:
      'Hands-on instruction across IP CCTV monitoring, biometric access terminals, intrusion alarm triage, radio discipline, and incident dispatch logging.',
    audience: 'Control room operators, CCTV technicians, site supervisors',
    image: serviceElectronicSoc,
    imageAlt: 'Security operations control room monitoring multiple live surveillance screens',
    featured: true,
    fallbackObjectives: [
      'Monitor multi-camera surveillance feeds with structured zone rotation.',
      'Triage access-control and intrusion alarms using verified escalation checklists.',
      'Preserve video evidence chains and issue clear dispatch logs.',
    ],
    fallbackDrills: [
      'Live alarm triage and radio dispatch simulation.',
      'Export and label a sample incident clip properly.',
      'Audit access-card logs for tailgating anomalies.',
    ],
  }),
  buildCourse({
    id: 'course-investigative',
    code: 'UMB-301',
    title: 'Investigative & Risk Intelligence',
    category: 'Technical & Risk',
    summary:
      'Corporate fact-finding, background vetting interviews, fraud-indicator analysis, site vulnerability surveys, and concise executive briefing reports.',
    audience: 'Risk analysts, corporate compliance staff, senior investigators',
    image: academyClassroomDrill,
    imageAlt: 'Trainees studying floorplans and risk assessment reports inside the Academy hall',
    fallbackObjectives: [
      'Conduct structured, unbiased vetting and fact-finding interviews.',
      'Identify operational vulnerabilities during site risk surveys.',
      'Write clear, evidence-backed executive intelligence briefs.',
    ],
    fallbackDrills: [
      'Perform a tabletop facility vulnerability walkthrough.',
      'Draft a concise 1-page incident investigation summary.',
      'Cross-verify guarantor and employment history red flags.',
    ],
  }),
  buildCourse({
    id: 'course-cyber',
    code: 'UMB-302',
    title: 'Cybersecurity Fundamentals for Security Officers',
    category: 'Technical & Risk',
    summary:
      'Defensive cyber awareness for physical and hybrid security teams covering phishing detection, endpoint hygiene, social-engineering defence, and incident reporting.',
    audience: 'Operations staff, control-room teams, corporate officers',
    image: serviceCyberIntelligence,
    imageAlt: 'Cyber and intelligence analyst reviewing defensive security dashboards',
    fallbackObjectives: [
      'Spot phishing, impersonation, and physical-to-digital tailgating attempts.',
      'Apply strong password, MFA, and removable-media hygiene at guard stations.',
      'Escalate suspected cyber incidents swiftly to IT security teams.',
    ],
    fallbackDrills: [
      'Identify social-engineering attempts in simulated emails and calls.',
      'Inspect a visitor USB / device check-in protocol.',
      'Complete a rapid cyber-incident escalation report.',
    ],
  }),
  buildCourse({
    id: 'course-event',
    code: 'UMB-104',
    title: 'Event Security (Bouncers) & Crowd Management',
    category: 'Events & Protocol',
    summary:
      'Venue ingress/egress flow, guest screening, calm conflict de-escalation, VIP zone separation, and emergency crowd-dispersal planning for concerts, weddings, and summits.',
    audience: 'Event staff, hospitality security, venue supervisors',
    image: academyFieldTraining,
    imageAlt: 'Academy trainees practicing coordinated formation and response drills outdoors',
    fallbackObjectives: [
      'Manage high-volume guest entry queues courteously and safely.',
      'De-escalate intoxicated or confrontational guests verbally first.',
      'Execute rapid venue evacuation and medical-access lane clearing.',
    ],
    fallbackDrills: [
      'Simulate peak-hour credential check and bag screening.',
      'Practice two-person verbal de-escalation positioning.',
      'Map emergency exit lanes for a 500-guest banquet hall.',
    ],
  }),
  buildCourse({
    id: 'course-protocol',
    code: 'UMB-204',
    title: 'Diplomatic Protocol & VIP Reception',
    category: 'Events & Protocol',
    summary:
      'Formal etiquette, order of precedence, embassy guest reception, discreet security screening, seating coordination, and polished cross-cultural communication.',
    audience: 'Protocol officers, embassy liaison staff, executive aides',
    image: academyCampusHero,
    imageAlt: 'Executive academy campus courtyard prepared for formal diplomatic arrival',
    fallbackObjectives: [
      'Apply order-of-precedence standards during formal arrivals and seating.',
      'Coordinate seamless handoffs between protocol aides and close protection.',
      'Maintain calm, discreet hospitality under tight executive schedules.',
    ],
    fallbackDrills: [
      'Stage a formal arrival reception line for visiting dignitaries.',
      'Coordinate vehicle drop-off timing with escort leads.',
      'Resolve last-minute seating changes calmly.',
    ],
  }),
  buildCourse({
    id: 'course-unarmed',
    code: 'UMB-105',
    title: 'Unarmed Combat Training',
    category: 'Combat & Tactical',
    summary:
      'Practical defensive tactics, safe break-falls, wrist/grab escapes, distance management, weapon-disarm awareness, and lawful restraint positioning.',
    audience: 'Field operatives, close-protection details, event teams',
    image: martialArtsHero,
    imageAlt: 'Structured unarmed defensive training inside a modern dojo hall',
    fallbackObjectives: [
      'Maintain safe defensive stance and reaction-gap control.',
      'Execute proportionate escapes from grabs and close-range threats.',
      'Work cleanly in two-officer non-lethal control formations.',
    ],
    fallbackDrills: [
      'Safe reaction-distance and verbal-command footwork.',
      'Partnered escape drills from front and rear holds.',
      'Controlled team escort movement without excessive force.',
    ],
  }),
  buildCourse({
    id: 'course-obstacle',
    code: 'UMB-106',
    title: 'Obstacle Training',
    category: 'Combat & Tactical',
    summary:
      'High-discipline outdoor endurance, balance, agility, team casualty-carry readiness, and timed confidence-course conditioning under instructor supervision.',
    audience: 'Cadets, physical readiness teams, tactical officers',
    image: academyFieldTraining,
    imageAlt: 'Security trainees running structured obstacle agility drills on the courtyard track',
    fallbackObjectives: [
      'Build functional agility, endurance, and safe landing technique.',
      'Communicate clearly under physical fatigue during team obstacles.',
      'Complete timed physical readiness benchmarks safely.',
    ],
    fallbackDrills: [
      'Timed agility cone and barrier circuit.',
      'Team stretcher carry across courtyard checkpoints.',
      'Safe cool-down and injury-prevention protocol.',
    ],
  }),
  buildCourse({
    id: 'course-first-aid',
    code: 'UMB-107',
    title: 'First Aid Training',
    category: 'Life Safety',
    summary:
      'Intensive 3-day emergency response course covering scene safety, CPR basics, bleeding control, shock management, fracture stabilisation, and ambulance handover.',
    audience: 'All security officers, facility wardens, corporate staff',
    image: academyFieldTraining,
    imageAlt: 'Academy trainees practicing stretcher readiness and first-aid response drills',
    fallbackObjectives: [
      'Perform rapid primary surveys (DRABC) safely at incident scenes.',
      'Control severe bleeding and stabilise suspected fractures.',
      'Deliver clear handover briefings to emergency medical teams.',
    ],
    fallbackDrills: [
      'Hands-on bleeding control and bandage wrapping.',
      'Recovery position and CPR compression timing practice.',
      'Two-rescuer casualty lift and handover briefing.',
    ],
  }),
  buildCourse({
    id: 'course-fire',
    code: 'UMB-108',
    title: 'Fire Training',
    category: 'Life Safety',
    summary:
      'Intensive 3-day workplace fire prevention, fire-class identification, extinguisher selection, smoke evacuation drills, and muster-point headcount procedures.',
    audience: 'Fire wardens, estate managers, security & facility teams',
    image: academyCampusHero,
    imageAlt: 'Modern academy campus grounds designated for fire evacuation and safety drills',
    fallbackObjectives: [
      'Identify common workplace fire hazards and ignition classes.',
      'Select and operate the correct extinguisher safely using PASS.',
      'Coordinate calm building evacuation and muster-point verification.',
    ],
    fallbackDrills: [
      'Extinguisher class matching for electrical, fuel, and solid fires.',
      'Timed floor evacuation walkthrough and radio check-in.',
      'Post-drill muster headcount and missing-person report.',
    ],
  }),
  buildCourse({
    id: 'course-martial-arts',
    code: 'UMB-401',
    title: 'Martial Arts Training (Karate, Kungfu, Taekwondo, Combat Jiu-Jitsu)',
    category: 'Combat & Tactical',
    summary:
      'Structured 12-week multi-discipline martial arts programme cultivating balance, striking precision, grappling control, stamina, and mental composure.',
    audience: 'Dedicated students, tactical personnel, discipline enthusiasts',
    image: martialArtsHero,
    imageAlt: 'Martial arts instructor guiding students in disciplined technique',
    portalEnrollable: false,
    enrollPath: '/martial-arts',
    fallbackObjectives: [
      'Build core conditioning, stance discipline, and flexibility.',
      'Progress through structured striking and grappling fundamentals.',
      'Develop calm composure and respect for dojo safety standards.',
    ],
    fallbackDrills: [
      'Daily warm-up mobility and balance sequences.',
      'Instructor-supervised pad work and positional sparring.',
      'Periodic grading readiness assessments.',
    ],
  }),
];

export const ACADEMY_ADMISSIONS_STEPS = [
  {
    number: '01',
    title: 'Choose Your Course',
    detail:
      'Browse specialist tracks lasting from 3 days to 12 weeks and pick the discipline that fits your career goal or team requirement.',
  },
  {
    number: '02',
    title: 'Register & Upload Passport',
    detail:
      'Create your student account online (or via Google Sign-In) and upload a clear passport photograph for your Academy ID Card.',
  },
  {
    number: '03',
    title: 'Verify Tuition Payment',
    detail:
      'Transfer tuition with your assigned Student ID as reference and upload your receipt for prompt confirmation by the Academy Admin.',
  },
  {
    number: '04',
    title: 'Train, Pass & Certify',
    detail:
      'Access downloadable PDF study manuals, attend Abuja practical drills, pass your final exam, and receive your verified certificate.',
  },
] as const;

export const ACADEMY_FACILITIES = [
  {
    number: '01',
    title: 'Executive Briefing & Lecture Halls',
    detail:
      'Air-conditioned training rooms equipped for scenario briefings, floorplan reviews, legal-framework seminars, and written examinations.',
  },
  {
    number: '02',
    title: 'Command & Control Simulation Suite',
    detail:
      'Multi-screen monitoring practice environment teaching radio discipline, CCTV zone tracking, alarm triage, and dispatch logging.',
  },
  {
    number: '03',
    title: 'Outdoor Obstacle & Response Courtyard',
    detail:
      'Structured agility, endurance, stretcher-carry, and fire-evacuation muster grounds supervised by certified field instructors.',
  },
  {
    number: '04',
    title: 'Combat & Martial Arts Mat Bay',
    detail:
      'Dedicated padded mat area for safe unarmed combat drills, break-falls, Karate, Kungfu, Taekwondo, and Combat Jiu-Jitsu.',
  },
] as const;
