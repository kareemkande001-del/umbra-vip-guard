export interface StudyMaterialSection {
  heading: string;
  content: string;
  bulletPoints: string[];
}

export interface AcademyStudyMaterial {
  id: string;
  code: string;
  category:
    | 'Physical Security'
    | 'Executive Protection'
    | 'Electronic Security'
    | 'Investigative & Risk'
    | 'Cybersecurity'
    | 'Event Security (Bouncers)'
    | 'Diplomatic Protocol'
    | 'Unarmed Combat Training'
    | 'Martial Arts Training'
    | 'Obstacle Training'
    | 'First Aid Training'
    | 'Fire Training';
  /** Exact Academy course track(s) allowed to view and download this manual. */
  courseTracks: string[];
  title: string;
  summary: string;
  readMinutes: number;
  weekLabel: string;
  objectives: string[];
  sections: StudyMaterialSection[];
  drillChecklist: string[];
  safetyNotice: string;
}

export const ACADEMY_STUDY_MATERIALS: AcademyStudyMaterial[] = [
  {
    id: 'sm-core-ethics',
    code: 'MAT-PS1',
    category: 'Physical Security',
    courseTracks: ['Physical Security & Manned Guarding'],
    title: 'Access Control, Legal Authority & Manned Guarding Doctrine',
    summary:
      'Foundational manual covering Nigerian private security boundaries, courteous visitor screening, post-order discipline, gate logs, and proportionate escalation.',
    readMinutes: 14,
    weekLabel: '4 Weeks · Core Track',
    objectives: [
      'Apply lawful, proportionate, and necessary decision-making before physical intervention.',
      'Execute visitor, contractor, and vehicle screening calmly and consistently.',
      'Maintain accurate shift-handover and incident occurrence logs.',
    ],
    sections: [
      {
        heading: '1. Legal Boundaries of Private Security',
        content:
          'Private security personnel operate under statutory authority and client post orders. Detention, search of persons, and confiscation of property must never exceed lawful citizen boundaries or infringe fundamental human rights.',
        bulletPoints: [
          'Always verify credentials politely before escalating to shift supervision.',
          'Physical intervention is strictly a last resort for immediate self-defence or life protection.',
          'Contact authorised law-enforcement agencies immediately for criminal matters.',
        ],
      },
      {
        heading: '2. Layered Access Control & Shift Handover',
        content:
          'Strong access control combines clear signage, verified visitor logs, escort rules for restricted zones, and zero tailgating tolerance across staff and guest entrances.',
        bulletPoints: [
          'Issue colour-coded temporary passes tied to a valid government or work ID.',
          'Confirm host approval before granting entry to unscheduled visitors.',
          'Audit gatehouse handover books, patrol clocks, and key registers at every shift change.',
        ],
      },
    ],
    drillChecklist: [
      'Role-play greeting an unscheduled visitor with calm credential verification.',
      'Complete a sample shift occurrence entry with timestamp, location, and witness details.',
      'Trace the site escalation tree from Gate Post to Operations Command.',
    ],
    safetyNotice:
      'Never compromise personal safety when confronting aggressive individuals. Maintain safe reaction distance, use calm verbal de-escalation, and summon backup early.',
  },
  {
    id: 'sm-executive-protection',
    code: 'MAT-EP1',
    category: 'Executive Protection',
    courseTracks: ['Executive Protection & VIP Close Protection'],
    title: 'Executive Protection: Advance Work, Formations & Extraction',
    summary:
      'Close-protection doctrine covering principal threat profiling, route reconnaissance, walking formations, motorcade arrivals, and calm emergency extraction.',
    readMinutes: 16,
    weekLabel: '6 Weeks · Specialist Track',
    objectives: [
      'Plan primary, alternate, and contingency routes with medical staging points.',
      'Maintain discreet 360-degree visual coverage inside one-person and team formations.',
      'Coordinate protective handovers with drivers, venue staff, and protocol liaisons.',
    ],
    sections: [
      {
        heading: '1. Protective Advance Work',
        content:
          'The safest close-protection detail prevents emergencies before arrival. Conduct physical site advances reviewing choke points, stairwells, parking bays, lighting, and nearest trauma-ready hospitals.',
        bulletPoints: [
          'Map ingress, egress, safe-room locations, and blind corners prior to VIP arrival.',
          'Brief drivers on staging direction, engine readiness, and convoy spacing.',
          'Confirm discreet communications channels and duress code words.',
        ],
      },
      {
        heading: '2. Low-Profile Formations & Principal Extraction',
        content:
          'Adapt posture to match diplomatic, corporate, or residential settings. When a credible hazard emerges, shield the principal immediately using body positioning and move smoothly toward the pre-briefed exit.',
        bulletPoints: [
          'Avoid crowd tunnel vision — scan hands, elevated balconies, and rear angles.',
          'Use calm directive phrases ("Right shoulder, moving to the vehicle") without shouting.',
          'Debrief every movement to close timing and sightline gaps.',
        ],
      },
    ],
    drillChecklist: [
      'Draft a 1-page advance sheet for a hotel conference venue in Abuja.',
      'Walk a two-officer vehicle embus and debus sequence with clear sector arcs.',
      'Rehearse immediate exit relocation from a crowded reception foyer.',
    ],
    safetyNotice:
      'Executive protection operates strictly within Nigerian law, respecting public roadways, private venue rules, and proportionate force standards.',
  },
  {
    id: 'sm-electronic-security',
    code: 'MAT-ES1',
    category: 'Electronic Security',
    courseTracks: ['Electronic Security & Control Room Operations'],
    title: 'Control Room Operations, CCTV Monitoring & Alarm Triage',
    summary:
      'Technical operations handbook covering camera blind-spot audits, multi-monitor alertness, access-control logs, alarm verification, and evidence preservation.',
    readMinutes: 14,
    weekLabel: '4 Weeks · Technical Track',
    objectives: [
      'Monitor CCTV camera grids methodically without alert fatigue.',
      'Verify intrusion and access-control alarms before dispatching patrol teams.',
      'Preserve timestamped video clips with documented chain-of-custody records.',
    ],
    sections: [
      {
        heading: '1. Structured Video Wall Monitoring',
        content:
          'Effective SOC monitoring pairs active camera tours with scheduled checks on high-risk doors, server rooms, cash points, and perimeter gates.',
        bulletPoints: [
          'Log offline cameras, glare, obstruction, or clock drift immediately.',
          'Rotate monitor-intensive duties to sustain situational concentration.',
          'Never leave control-room doors unlocked or screens visible to unauthorised visitors.',
        ],
      },
      {
        heading: '2. Alarm Verification & Evidence Integrity',
        content:
          'Treat every alarm as live until corroborated visually or by patrol radio check. Export incident footage in native format with verified hash/notes and restricted access.',
        bulletPoints: [
          'Record alarm zone, trigger time, operator name, and dispatch response time.',
          'Avoid sharing CCTV clips over personal messaging apps or public channels.',
          'Confirm power-backup UPS and network failover readiness on every shift.',
        ],
      },
    ],
    drillChecklist: [
      'Complete a blind-spot checklist across entrance, parking, and corridor cameras.',
      'Simulate verifying an after-hours door-forced alarm and dispatching a rover.',
      'Document a sample video-clip chain-of-custody handover entry.',
    ],
    safetyNotice:
      'Never tamper with electrical panels, high-voltage locks, or NVR power rails without certified technical isolation and supervisor authorisation.',
  },
  {
    id: 'sm-investigative',
    code: 'MAT-IN1',
    category: 'Investigative & Risk',
    courseTracks: ['Investigative & Risk Intelligence'],
    title: 'Investigative Ethics, Fact-Finding & Risk Reporting',
    summary:
      'Structured field manual covering discreet background enquiries, objective witness notes, evidence handling, confidentiality, and executive risk briefs.',
    readMinutes: 15,
    weekLabel: '4 Weeks · Intelligence Track',
    objectives: [
      'Distinguish verified facts from hearsay or uncorroborated assumptions.',
      'Conduct structured, respectful, non-coercive fact-finding interviews.',
      'Produce clear, confidential risk assessment briefs for management decisions.',
    ],
    sections: [
      {
        heading: '1. Ethical Boundaries & Confidentiality',
        content:
          'All corporate investigations and due-diligence reviews must obey privacy laws, protect whistleblowers, and maintain strict need-to-know handling of personal records.',
        bulletPoints: [
          'Never impersonate law-enforcement officers or forge authorisation documents.',
          'Store interview notes and digital files inside approved encrypted records.',
          'Escalate criminal evidence immediately to client legal counsel and authorities.',
        ],
      },
      {
        heading: '2. Objective Reporting Structure',
        content:
          'An actionable report clearly separates the timeline of events, verified sources, physical or digital observations, remaining gaps, and practical mitigation recommendations.',
        bulletPoints: [
          'Record dates, exact locations, witness roles, and verbatim key statements.',
          'Preserve original documents without altering annotations or metadata.',
          'Avoid emotive or accusatory language in formal briefs.',
        ],
      },
    ],
    drillChecklist: [
      'Draft a chronological 6-point timeline from a mock workplace inventory loss.',
      'Prepare five open-ended, non-leading witness interview questions.',
      'Write a concise executive summary highlighting verified facts vs. open questions.',
    ],
    safetyNotice:
      'Never undertake covert surveillance or confrontation inside hazardous environments without written mandate, risk clearance, and legal review.',
  },
  {
    id: 'sm-cybersecurity',
    code: 'MAT-CY1',
    category: 'Cybersecurity',
    courseTracks: ['Cybersecurity Fundamentals for Security Officers'],
    title: 'Cyber Hygiene, Phishing Defence & Hybrid Incident Escalation',
    summary:
      'Practical cyber-security guide for physical and SOC security teams covering phishing detection, password hygiene, device security, and incident reporting.',
    readMinutes: 15,
    weekLabel: '6 Weeks · Cyber Track',
    objectives: [
      'Identify phishing, business-email compromise, and social-engineering pretexts.',
      'Secure control-room workstations, visitor Wi-Fi, and removable media.',
      'Escalate suspected account breaches or malware alerts within minutes.',
    ],
    sections: [
      {
        heading: '1. Social Engineering & Phishing Awareness',
        content:
          'Physical security personnel are frequently targeted by pretext callers or deceptive emails attempting to bypass gate access, obtain staff directories, or reset passwords.',
        bulletPoints: [
          'Verify urgent payment, vendor, or credential requests via a known official phone number.',
          'Never plug unknown USB drives found in parking areas into office computers.',
          'Escort visiting IT contractors and verify work tickets with the IT Desk.',
        ],
      },
      {
        heading: '2. Account & Control-Room Security',
        content:
          'Strong cyber hygiene protects both corporate IT and networked CCTV/access systems from unauthorised tampering or ransomware disruption.',
        bulletPoints: [
          'Use unique passphrases and multi-factor authentication on every work account.',
          'Lock unattended workstations immediately when stepping away from the console.',
          'Report unusual login alerts, slowed systems, or disabled cameras immediately.',
        ],
      },
    ],
    drillChecklist: [
      'Inspect three sample emails and identify sender spoofing and urgency red flags.',
      'Verify a simulated telephone pretext requesting an employee roster.',
      'Outline the first 15 minutes of escalating a suspected ransomware screen.',
    ],
    safetyNotice:
      'If a workstation shows a suspected breach or ransomware warning, do not pay demands or wipe evidence—disconnect network access only if directed by IT Security.',
  },
  {
    id: 'sm-event-bouncers',
    code: 'MAT-EV1',
    category: 'Event Security (Bouncers)',
    courseTracks: [
      'Event Security (Bouncers) & Crowd Management',
      'Event Security & Diplomatic Protocol',
    ],
    title: 'Event Security (Bouncers): Door Discipline & Crowd Flow',
    summary:
      'Practical venue manual covering tiered access zoning, guest-list screening, calm door de-escalation, prohibited-item checks, and safe guest removal.',
    readMinutes: 14,
    weekLabel: '2 Weeks · Intensive Course',
    objectives: [
      'Structure event venues into Public, Accredited, Backstage, and VIP zones.',
      'Manage arrival queues and screening politely without bottlenecks.',
      'De-escalate intoxicated or agitated guests using paired calm communication.',
    ],
    sections: [
      {
        heading: '1. Door & Queue Control Discipline',
        content:
          'Trained bouncers blend visible authority with welcoming hospitality. Clear signage, wristband checks, and attentive bag screening keep entries calm and orderly.',
        bulletPoints: [
          'Brief every door post on guest capacity, allowed items, and radio call-signs.',
          'Rotate high-stress entry posts regularly to maintain sharp judgment.',
          'Keep fire exits, emergency corridors, and stage barriers unobstructed at all times.',
        ],
      },
      {
        heading: '2. Safe Verbal De-Escalation & Removal',
        content:
          'Use low voice volume, respectful language, and paired observation whenever addressing disruptive attendees—calling medical or supervisory backup early.',
        bulletPoints: [
          'Position laterally with clear exit space; avoid cornering agitated guests.',
          'Never escalate verbally or apply dangerous neck/chest holds during removal.',
          'Record every refusal of entry or incident in the venue occurrence log.',
        ],
      },
    ],
    drillChecklist: [
      'Map entry queues, bag-check lanes, and emergency exits for a 300-guest hall.',
      'Role-play refusing entry calmly to an unaccredited guest at a VIP gate.',
      'Rehearse a paired radio escalation for a medical faint near the main stage.',
    ],
    safetyNotice:
      'Coordinate venue capacities and emergency access lanes with event managers, onsite medics, and fire wardens before doors open.',
  },
  {
    id: 'sm-diplomatic-protocol',
    code: 'MAT-DP1',
    category: 'Diplomatic Protocol',
    courseTracks: [
      'Diplomatic Protocol & VIP Reception',
      'Event Security & Diplomatic Protocol',
    ],
    title: 'Diplomatic Protocol: Precedence, Reception & Convoy Etiquette',
    summary:
      'Formal protocol reference covering dignitary titles, flag precedence, seating charts, holding-suite privacy, press pens, and staggered arrival choreography.',
    readMinutes: 14,
    weekLabel: '3 Weeks · Specialist Course',
    objectives: [
      'Verify official titles, salutations, and precedence lists prior to formal receptions.',
      'Coordinate flag display order, seating arrangements, and holding-suite access.',
      'Execute seamless handovers between protocol escorts and protective details.',
    ],
    sections: [
      {
        heading: '1. Precedence & Official Reception Standards',
        content:
          'Diplomatic events leave zero margin for avoidable embarrassment. Accurate guest lists, verified titles, and disciplined escort etiquette protect institutional credibility.',
        bulletPoints: [
          'Confirm spelling of names, official titles, and national flags 24 hours ahead.',
          'Keep designated press pens separated from private VIP holding lounges.',
          'Maintain courteous silence and discreet posture inside formal ceremony rooms.',
        ],
      },
      {
        heading: '2. Motorcade Arrival & Departure Choreography',
        content:
          'Align curb arrival times, door-opening order, and liaison greetings so principals transition directly from vehicles to reception areas without congestion.',
        bulletPoints: [
          'Stage vehicles cleanly using pre-assigned bay markers and marshal hand signals.',
          'Preserve a clear secondary departure route for early dignitary exits.',
          'Confirm dietary, accessibility, and medical liaison notes with event coordinators.',
        ],
      },
    ],
    drillChecklist: [
      'Draft a formal welcome and seating precedence sheet for six visiting dignitaries.',
      'Walk a three-vehicle staggered arrival and red-carpet escort handover.',
      'Check holding-suite privacy lines and media boundary rope placement.',
    ],
    safetyNotice:
      'All diplomatic functions require close liaison with host ministries, embassies, venue directors, and statutory security agencies.',
  },
  {
    id: 'sm-unarmed-combat',
    code: 'MAT-UC1',
    category: 'Unarmed Combat Training',
    courseTracks: ['Unarmed Combat Training'],
    title: 'Unarmed Combat Training: Defensive Control & De-Escalation',
    summary:
      'Core close-quarters defensive manual focused on protective stance, wrist and collar grip breaks, non-lethal escort holds, and disengagement under stress.',
    readMinutes: 15,
    weekLabel: '2 Weeks · Intensive Course',
    objectives: [
      'Maintain balanced defensive posture and reactive gap management.',
      'Execute safe releases from common grabs, holds, and sudden lunges.',
      'Apply proportionate control and safe escort holds without excessive force.',
    ],
    sections: [
      {
        heading: '1. Defensive Stance & Reactionary Gap',
        content:
          'Good unarmed defence starts before contact. Maintain a relaxed non-aggressive "interview stance" angled slightly off-centre, hands open near chest height, knees softly bent, and at least one and a half arm lengths from any agitated subject.',
        bulletPoints: [
          'Keep strong-side foot slightly rear for balance and mobility.',
          'Scan hands, waistband, and surrounding escape routes continuously.',
          'Use calm, clear verbal commands while repositioning laterally.',
        ],
      },
      {
        heading: '2. Grip Breaks & Escape Fundamentals',
        content:
          'Against wrist, lapel, or shoulder grabs, attack the weakest part of the attacker’s grip (the thumb gap) using body weight and hip rotation rather than raw arm strength.',
        bulletPoints: [
          'Wrist grab escape: rotate wrist sharply toward the attacker’s thumb and step back.',
          'Two-hand front grab: drop centre of gravity, frame forearms inside, and break downward.',
          'Create distance immediately after breaking contact and reassess the environment.',
        ],
      },
      {
        heading: '3. Lawful Control & Team Separation',
        content:
          'When physical restraint is unavoidable, prioritise breathing clearance, avoid neck compression or dangerous joint hyper-extension, and transition swiftly to verbal control or two-officer escort.',
        bulletPoints: [
          'Monitor subject breathing and distress cues continuously during any restraint.',
          'Release pressure immediately once immediate danger ends.',
          'Document every physical intervention in an official incident report.',
        ],
      },
    ],
    drillChecklist: [
      '10 minutes balanced interview-stance footwork and verbal boundary drills.',
      'Partnered slow-tempo wrist and lapel release repetitions (left and right sides).',
      'Two-officer passive escort walkthrough around doorframes and stairwells.',
    ],
    safetyNotice:
      'Practice unarmed combat techniques only on matted floors under certified instructor supervision. Zero full-force strikes or neck restraints during training.',
  },
  {
    id: 'sm-martial-arts',
    code: 'MAT-MA1',
    category: 'Martial Arts Training',
    courseTracks: ['Martial Arts Training (Karate, Kungfu, Taekwondo, Combat Jiu-Jitsu)'],
    title: 'Martial Arts Training: Karate, Kungfu, Taekwondo & Combat Jiu-Jitsu',
    summary:
      'Integrated martial arts study guide uniting striking discipline, fluid deflection, agility kicks, and ground-control mechanics.',
    readMinutes: 18,
    weekLabel: 'Martial Arts Programme · 8–12 Weeks',
    objectives: [
      'Distinguish the tactical strengths of Karate, Kungfu, Taekwondo, and Combat Jiu-Jitsu.',
      'Build coordination, breathing control, hip power, and disciplined timing.',
      'Apply safe ground-fall breakfalls (ukemi) and rapid standing recovery.',
    ],
    sections: [
      {
        heading: '1. Karate — Linear Structure & Economy of Motion',
        content:
          'Traditional and tactical Karate cultivates decisive posture, explosive hip torque, high-percentage blocks, and calm mental composure ("zanshin") so officers never panic under pressure.',
        bulletPoints: [
          'Focus on crisp forearm parries (age-uke, soto-uke) for deflection.',
          'Practise structured breathing with every movement to delay fatigue.',
          'Respect dojo etiquette, partner safety, and strict self-control.',
        ],
      },
      {
        heading: '2. Kungfu — Fluid Redirection & Close-Range Flow',
        content:
          'Classical Kungfu methods teach continuous sensitivity, circular trapping, off-lining footwork, and using an opponent’s forward momentum to neutralise aggression smoothly.',
        bulletPoints: [
          'Blend circular hand parries with angled stepping off the centreline.',
          'Develop wrist flexibility, rooted stances, and low-centre balance.',
          'Apply soft-to-firm energy transitions rather than rigid muscle clashes.',
        ],
      },
      {
        heading: '3. Taekwondo — Agility, Distance & Dynamic Footwork',
        content:
          'Taekwondo builds explosive leg strength, spatial timing, rapid footwork pivots, and core conditioning. In security operations, distance control and balance matter far more than flashy head-height kicks.',
        bulletPoints: [
          'Emphasise low-line push kicks (teep/side kick) strictly for defensive spacing.',
          'Drill quick lateral pivot steps to exit corners and tight hallways.',
          'Maintain strict hip mobility warm-ups before kicking drills.',
        ],
      },
      {
        heading: '4. Combat Jiu-Jitsu — Leverage, Ground Control & Escapes',
        content:
          'If a confrontation goes to the floor, Combat Jiu-Jitsu equips trainees with leverage-based escapes, framing, safe guard recovery, and positional control—never relying on size alone.',
        bulletPoints: [
          'Master side, rear, and forward breakfalls to protect the head on hard surfaces.',
          'Frame forearms against the opponent’s neck/shoulder to prevent crushing pressure.',
          'Prioritise technical stand-up back to both feet as quickly as safely possible.',
        ],
      },
    ],
    drillChecklist: [
      'Complete dynamic joint warm-up covering ankles, hips, shoulders, and neck.',
      'Execute 3 rounds of pad-work focusing on balance and clean withdrawal to guard.',
      'Drill 10 technical stand-ups and breakfalls from kneeling and seated positions.',
    ],
    safetyNotice:
      'Tap early and tap clearly during all Combat Jiu-Jitsu grappling drills. Mouthguards, shin guards, and instructor oversight are mandatory for controlled sparring.',
  },
  {
    id: 'sm-obstacle',
    code: 'MAT-OB1',
    category: 'Obstacle Training',
    courseTracks: ['Obstacle Training'],
    title: 'Obstacle Training: Tactical Agility, Endurance & Load Mobility',
    summary:
      'Structured physical readiness guide covering obstacle course traversal, wall scaling technique, low-crawl efficiency, balance beams, and stamina pacing.',
    readMinutes: 10,
    weekLabel: '1 Week (5 Days) · Intensive Course',
    objectives: [
      'Navigate vertical, horizontal, and narrow obstacles with controlled energy output.',
      'Execute safe landing mechanics to prevent ankle and knee injuries.',
      'Coordinate team-assist obstacle crossings and casualty carry pacing.',
    ],
    sections: [
      {
        heading: '1. Course Components & Movement Efficiency',
        content:
          'Security obstacle training develops functional strength under mild stress—not reckless speed. Smooth foot placement, steady nasal breathing, and controlled descent keep operatives effective after clearing the obstacle.',
        bulletPoints: [
          'Balance beam & narrow ledge: eyes forward on the exit point, soft knees, steady cadence.',
          'Low-crawl tunnel: keep hips low, push diagonally from opposite elbow and knee.',
          'Wall vault & climb: plant hands securely, drive one knee high, clear hips smoothly, bend knees on drop.',
        ],
      },
      {
        heading: '2. Team Assists & Load Carrying',
        content:
          'Real deployments require moving equipment or helping colleagues and VIPs clear hazards safely. Practise steady two-person carries and braced-knee lifts with neutral spine alignment.',
        bulletPoints: [
          'Communicate "Ready / Lift / Set" clearly on every shared lift.',
          'Distribute weight evenly and keep loads close to your torso.',
          'Hydrate before, during, and after outdoor Abuja heat sessions.',
        ],
      },
    ],
    drillChecklist: [
      '10-minute mobility warm-up and light jog before entering the obstacle yard.',
      'Walk the full course once to verify footing, grip surfaces, and wet-weather hazards.',
      'Record timed steady-pace completion with zero rushed jump-downs.',
    ],
    safetyNotice:
      'Stop immediately if experiencing dizziness, chest tightness, sharp joint pain, or heat exhaustion. Report loose bolts, wet steel rungs, or damaged mats before training.',
  },
  {
    id: 'sm-first-aid',
    code: 'MAT-FA1',
    category: 'First Aid Training',
    courseTracks: ['First Aid Training'],
    title: 'First Aid Training: Primary Survey, Trauma Care & CPR Readiness',
    summary:
      'Essential emergency medical response manual covering scene safety, DRSABC assessment, severe bleeding control, CPR compressions, shock management, and ambulance handover.',
    readMinutes: 14,
    weekLabel: '3 Days · Practical Course',
    objectives: [
      'Perform a structured DRSABC primary survey before touching a casualty.',
      'Apply direct pressure, sterile trauma dressing, and recovery positioning.',
      'Deliver effective hands-only chest compressions and clear EMS handover notes.',
    ],
    sections: [
      {
        heading: '1. DRSABC Primary Survey Protocol',
        content:
          'Before assisting any casualty, pause to verify that the scene is free from traffic, electricity, fire, or active threats. Protect yourself first with disposable nitrile gloves whenever available.',
        bulletPoints: [
          'D — Danger: check surroundings for ongoing hazards before approaching.',
          'R — Response: tap shoulders firmly and ask loudly "Are you alright?".',
          'S — Send for Help: point to a specific bystander to call emergency services and bring a first-aid kit.',
          'A — Airway: tilt head gently and lift chin to open airway (if no suspected spinal trauma).',
          'B — Breathing: look, listen, and feel for normal breathing for up to 10 seconds.',
          'C — CPR / Circulation: begin chest compressions if not breathing normally; stop severe bleeds.',
        ],
      },
      {
        heading: '2. Bleeding Control, Burns & Heat Stress',
        content:
          'Rapid bleeding control saves lives in the critical minutes prior to hospital arrival. Do not remove deeply embedded objects; pack and bandage around them.',
        bulletPoints: [
          'Apply firm direct pressure with sterile gauze and elevate injured limb where safe.',
          'For minor/moderate burns: cool under clean running water for 20 minutes; never apply oils or butter.',
          'Heat exhaustion: move to shade, loosen tight gear, cool neck/wrists, give small sips of water if alert.',
        ],
      },
      {
        heading: '3. Hands-Only CPR Basics',
        content:
          'Place the heel of one hand on the centre of the chest, interlock the second hand on top, lock elbows straight, and push hard and fast at roughly 100–120 compressions per minute, allowing full chest recoil.',
        bulletPoints: [
          'Rotate compressors every 2 minutes when trained helpers are present.',
          'Hand over casualty timeline (time found, known injuries, care given) to paramedics.',
        ],
      },
    ],
    drillChecklist: [
      'Demonstrate full DRSABC check sequence verbally and physically on a training mat.',
      'Apply a snug trauma bandage over a simulated forearm laceration.',
      'Place a cooperative partner safely into the stable recovery position.',
    ],
    safetyNotice:
      'First aid training prepares staff for immediate interim care only—always escalate serious injuries, chest pain, unconsciousness, or severe bleeding to qualified medical professionals immediately.',
  },
  {
    id: 'sm-fire-training',
    code: 'MAT-FT1',
    category: 'Fire Training',
    courseTracks: ['Fire Training'],
    title: 'Fire Training: Prevention, Extinguishers & Safe Evacuation',
    summary:
      'Practical fire-safety manual covering the fire triangle, fire classes, selecting the right extinguisher, PASS operating technique, smoke hazards, and assembly-point marshalling.',
    readMinutes: 12,
    weekLabel: '3 Days · Practical Course',
    objectives: [
      'Classify fires (Class A, B, C, D, Electrical, Class F) and choose safe extinguishing agents.',
      'Operate portable fire extinguishers confidently using the PASS technique.',
      'Lead orderly building evacuations and perform accurate headcounts at muster points.',
    ],
    sections: [
      {
        heading: '1. Fire Classes & Extinguisher Selection',
        content:
          'Using the wrong extinguishing agent can escalate a fire or cause fatal electrocution. Always verify the extinguisher label before discharging.',
        bulletPoints: [
          'Class A (Wood, paper, cloth): Water or Foam extinguisher.',
          'Class B (Flammable liquids/fuel): Foam, Dry Chemical Powder (DCP), or CO2.',
          'Electrical equipment: CO2 or Dry Chemical Powder — never water.',
          'Class F (Kitchen cooking oils): Wet Chemical extinguisher or fire blanket.',
        ],
      },
      {
        heading: '2. PASS Extinguisher Technique',
        content:
          'Only tackle small incipient fires when you have an unobstructed exit route behind you and have already raised the fire alarm.',
        bulletPoints: [
          'P — Pull the safety pin cleanly (do not squeeze the lever while pulling).',
          'A — Aim the nozzle/horn at the BASE of the flames, not the smoke or tips.',
          'S — Squeeze the operating lever smoothly and steadily.',
          'S — Sweep side-to-side across the base until fully extinguished; back away watching for re-ignition.',
        ],
      },
      {
        heading: '3. Evacuation & Smoke Survival',
        content:
          'Toxic smoke causes most fire fatalities before flames arrive. Keep corridors and fire exits unlocked from the inside at all times.',
        bulletPoints: [
          'Stay low beneath thick smoke where cooler, cleaner air remains.',
          'Close doors gently behind you to slow fire spread (never lock exits).',
          'Never use elevators during a fire alarm; guide occupants to the outdoor muster point.',
        ],
      },
    ],
    drillChecklist: [
      'Inspect extinguisher pressure gauge (green zone), hose seal, and service date tag.',
      'Walk through the facility locating fire alarms, exit signs, and outdoor muster point.',
      'Rehearse scripted radio notification to Command & Federal/State Fire Service.',
    ],
    safetyNotice:
      'If a fire grows taller than waist height, fills the room with dense smoke, or involves pressurised gas cylinders, evacuate immediately and leave suppression to professional firefighters.',
  },
];

/**
 * Returns ONLY the study material(s) belonging to the student's registered course track.
 * Prevents cross-course access so enrolled students never see manuals for other courses.
 */
export function getMaterialsForTrack(track?: string): AcademyStudyMaterial[] {
  const normalized = (track || '').trim().toLowerCase();
  if (!normalized) return [];
  return ACADEMY_STUDY_MATERIALS.filter((material) =>
    material.courseTracks.some((allowed) => allowed.trim().toLowerCase() === normalized),
  );
}
