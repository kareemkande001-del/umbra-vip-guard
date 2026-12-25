export interface AcademyAssignmentItem {
  id?: string;
  code: string;
  weekNumber: number;
  title: string;
  description: string;
  deliverables: string;
  dueLabel: string;
  maxScore: number;
  isCustom?: boolean;
}

export interface ExamObjectiveQuestion {
  id: string;
  number: number;
  weekLabel: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
}

export const DEFAULT_ACADEMY_ASSIGNMENTS: AcademyAssignmentItem[] = [
  {
    code: 'ASG-W1',
    weekNumber: 1,
    title: 'Post Orders, Legal Boundaries & Access Control Log',
    description:
      'Draft a practical visitor screening checklist and a sample shift occurrence log entry covering an unscheduled contractor arrival at an Abuja corporate facility.',
    deliverables:
      'A structured written response (minimum 150 words) detailing credential checks, host confirmation, badge issuance, and escalation steps.',
    dueLabel: 'Module 1 · Friday 17:00 WAT',
    maxScore: 100,
  },
  {
    code: 'ASG-W2',
    weekNumber: 2,
    title: 'Field Risk & Operational Readiness Brief',
    description:
      'Identify three credible security vulnerabilities relevant to your enrolled course track and outline proportionate preventive controls for each.',
    deliverables:
      'Written brief (or link to PDF/document) linking each vulnerability to likelihood, impact, preventive control, and responsible role.',
    dueLabel: 'Module 2 · Friday 17:00 WAT',
    maxScore: 100,
  },
  {
    code: 'ASG-W3',
    weekNumber: 3,
    title: 'Incident Escalation & De-Escalation Case Study',
    description:
      'Walk through how you would verbally de-escalate a tense dispute at an access point, preserve factual evidence, and notify Command without breaching lawful authority.',
    deliverables:
      'Chronological step-by-step response covering communication, safety distance, backup notification, and post-incident reporting.',
    dueLabel: 'Module 3 · Friday 17:00 WAT',
    maxScore: 100,
  },
  {
    code: 'ASG-W4',
    weekNumber: 4,
    title: 'Final Practical Readiness Reflection',
    description:
      'Summarise the core safety rules, ethical obligations, and emergency drills mastered during your programme and how you will apply them on live duty.',
    deliverables:
      'Clear reflection document (150–300 words) plus optional supporting checklist link.',
    dueLabel: 'Course Completion · Friday 17:00 WAT',
    maxScore: 100,
  },
];

export const FINAL_EXAM_DETAILS = {
  code: 'EXM-FINAL',
  title: 'UMBRA Training Academy Final Certification Examination',
  subtitle:
    'Complete Section A (objective questions) and Section B (written operational scenario). Results are graded and approved by Academy Instructors.',
  durationLabel: '60 Minutes · Open-Book Policy',
  passMarkPercent: 70,
  writtenPrompt:
    'Scenario: An unaccredited individual attempts to bypass your entry checkpoint during a high-profile event while shouting at staff. Describe, step by step, how you maintain personal safety, protect bystanders, apply calm de-escalation, coordinate radio backup, and document the incident lawfully.',
};

export const FINAL_EXAM_QUESTIONS: ExamObjectiveQuestion[] = [
  {
    id: 'q1',
    number: 1,
    weekLabel: 'Legal Authority',
    prompt: 'What is the guiding standard before applying any physical intervention as a private security officer?',
    options: [
      'Show immediate force to deter bystanders',
      'Lawful, proportionate, and necessary last resort for immediate safety',
      'Detain any visitor who refuses to answer personal questions',
      'Act independently without notifying supervisors',
    ],
    correctIndex: 1,
  },
  {
    id: 'q2',
    number: 2,
    weekLabel: 'Access Control',
    prompt: 'When an unscheduled contractor arrives requesting access to a restricted server room, you should:',
    options: [
      'Allow immediate entry if they wear a reflective vest',
      'Hand over a master key after taking their phone number',
      'Verify ID, hold them in reception, and confirm authorisation with the host department',
      'Ask them to return without logging the attempt',
    ],
    correctIndex: 2,
  },
  {
    id: 'q3',
    number: 3,
    weekLabel: 'Fire Safety',
    prompt: 'Which extinguisher type is SAFE to use on an active electrical equipment fire?',
    options: [
      'Water extinguisher',
      'CO2 or Dry Chemical Powder (DCP)',
      'Buckets of tap water',
      'Wet sponge or unsealed cloth',
    ],
    correctIndex: 1,
  },
  {
    id: 'q4',
    number: 4,
    weekLabel: 'First Aid',
    prompt: 'In the DRSABC primary survey, what does the very first letter "D" require you to check?',
    options: [
      'Diagnosis of prior medical history',
      'Danger to yourself, bystanders, and the casualty before approaching',
      'Documenting the casualty’s passport number',
      'Driving route to the nearest pharmacy',
    ],
    correctIndex: 1,
  },
  {
    id: 'q5',
    number: 5,
    weekLabel: 'Cyber Hygiene',
    prompt: 'You find an unlabelled USB flash drive in the client parking lot. What is the safest action?',
    options: [
      'Plug it into the CCTV control-room PC to identify the owner',
      'Forward its files to your personal email',
      'Do not insert it into any workstation; report and hand it over to IT/Security supervision',
      'Leave it plugged into reception Wi-Fi router',
    ],
    correctIndex: 2,
  },
  {
    id: 'q6',
    number: 6,
    weekLabel: 'Incident Reporting',
    prompt: 'A professional incident report should strictly contain:',
    options: [
      'Personal speculation and emotional commentary',
      'Factual timeline, exact location, witnesses, observations, and actions taken',
      'Unverified rumours shared in staff chat groups',
      'Only incidents resulting in hospitalisation',
    ],
    correctIndex: 1,
  },
];
