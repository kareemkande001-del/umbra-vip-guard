import React, {useState} from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import martialHeroImg from '../assets/images/martial_arts_hero_1797716224576.jpg';
import martialJiujitsuImg from '../assets/images/martial_jiujitsu_1797716227529.jpg';
import martialKarateImg from '../assets/images/martial_karate_1797716226258.jpg';
import martialKungfuImg from '../assets/images/martial_kungfu_1797716226548.jpg';
import martialTaekwondoImg from '../assets/images/martial_taekwondo_1797716224578.jpg';
import {COMPANY_INFO, formatNaira} from '../data/siteData';

interface MartialArtsPageProps {
  onNavigate: (path: string) => void;
}

interface DisciplineInfo {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  duration: string;
  sessions: string;
  schedule: string;
  feeNaira: number;
  image: string;
  imageAlt: string;
  description: string;
  focusPoints: string[];
  progression: string;
}

const DISCIPLINES: DisciplineInfo[] = [
  {
    id: 'karate',
    number: '01',
    name: 'Karate',
    subtitle: 'Linear Structure, Defensive Blocks & Mental Composure',
    duration: '12 Weeks',
    sessions: '36 Guided Sessions',
    schedule: 'Mon, Wed & Fri · 17:30 WAT',
    feeNaira: 120000,
    image: martialKarateImg,
    imageAlt: 'Focused Karate instructor demonstrating a defensive block stance on padded mats',
    description:
      'Cultivates decisive posture, crisp forearm parries, disciplined breathing, and calm situational composure (zanshin) suitable for operatives and dedicated civilian practitioners.',
    focusPoints: [
      'Fundamental stances, hip torque, and balance recovery',
      'High-percentage deflection blocks and linear counter drills',
      'Structured kata discipline, breathing control, and dojo etiquette',
    ],
    progression: 'Foundation Cycle (12 Weeks) · Ongoing belt grading pathway',
  },
  {
    id: 'kungfu',
    number: '02',
    name: 'Kungfu',
    subtitle: 'Fluid Redirection, Footwork & Close-Range Sensitivity',
    duration: '12 Weeks',
    sessions: '36 Guided Sessions',
    schedule: 'Tue, Thu & Sat · 16:30 WAT',
    feeNaira: 120000,
    image: martialKungfuImg,
    imageAlt: 'Martial artist demonstrating a fluid Kungfu circular deflection stance in sunlit studio',
    description:
      'Develops rooted balance, circular deflection, off-line stepping, and close-quarter adaptability—teaching trainees to redirect incoming force efficiently rather than relying on brute strength.',
    focusPoints: [
      'Circular hand parries and centreline control mechanics',
      'Low-stance leg conditioning, wrist flexibility, and posture alignment',
      'Partner sensitivity exercises and smooth angle exits',
    ],
    progression: 'Foundation Cycle (12 Weeks) · Continuous forms progression',
  },
  {
    id: 'taekwondo',
    number: '03',
    name: 'Taekwondo',
    subtitle: 'Dynamic Footwork, Distance Control & Athletic Agility',
    duration: '12 Weeks',
    sessions: '36 Guided Sessions',
    schedule: 'Mon, Wed & Sat · 08:30 WAT',
    feeNaira: 120000,
    image: martialTaekwondoImg,
    imageAlt: 'Martial arts practitioner executing a controlled Taekwondo side kick on a focus pad',
    description:
      'Builds explosive lower-body stamina, reaction speed, lateral pivoting, and precise range management. Practical sessions prioritise balance, spacing kicks, and safe hip mobility.',
    focusPoints: [
      'Hip flexibility warm-ups and safe joint conditioning',
      'Defensive push kicks, side kicks, and rapid pivot step-outs',
      'Timed focus-pad rounds for accuracy, breath pacing, and recovery',
    ],
    progression: 'Foundation Cycle (12 Weeks) · Periodic belt promotion exams',
  },
  {
    id: 'combat-jiujitsu',
    number: '04',
    name: 'Combat Jiu-Jitsu',
    subtitle: 'Leverage, Safe Breakfalls & Ground-Control Escapes',
    duration: '8 Weeks',
    sessions: '24 Intensive Sessions',
    schedule: 'Tue, Thu & Sat · 10:30 WAT',
    feeNaira: 135000,
    image: martialJiujitsuImg,
    imageAlt: 'Two trainees practicing controlled Combat Jiu-Jitsu positional drills on mats',
    description:
      'Equips trainees to handle close-contact clinches and ground encounters using leverage, protective framing, safe fall mechanics, and rapid technical stand-up recovery.',
    focusPoints: [
      'Forward, side, and rear breakfalls to protect head and spine',
      'Escapes from pins, grabs, and close-quarter clinch pressure',
      'Controlled positional holds and technical stand-up transitions',
    ],
    progression: 'Intensive Core (8 Weeks) · Optional ongoing live-drilling track',
  },
];

const SCHEDULE_OVERVIEW = [
  {
    discipline: 'Karate',
    duration: '12 Weeks',
    frequency: '3 days / week (90 min)',
    format: 'Standing striking & kata',
    fee: 120000,
  },
  {
    discipline: 'Kungfu',
    duration: '12 Weeks',
    frequency: '3 days / week (90 min)',
    format: 'Deflection & close-range flow',
    fee: 120000,
  },
  {
    discipline: 'Taekwondo',
    duration: '12 Weeks',
    frequency: '3 days / week (90 min)',
    format: 'Footwork, kicks & agility',
    fee: 120000,
  },
  {
    discipline: 'Combat Jiu-Jitsu',
    duration: '8 Weeks',
    frequency: '3 days / week (90 min)',
    format: 'Breakfalls, escapes & grappling',
    fee: 135000,
  },
  {
    discipline: 'Combined All-4 Foundation',
    duration: '16 Weeks',
    frequency: '4 days / week (90 min)',
    format: 'Structured multi-discipline rotation',
    fee: 240000,
  },
];

export const MartialArtsPage: React.FC<MartialArtsPageProps> = ({onNavigate}) => {
  const [selectedFilter, setSelectedFilter] = useState<string>('All Disciplines');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Registration / enquiry form state
  const [discipline, setDiscipline] = useState('Karate (12 Weeks)');
  const [participantType, setParticipantType] = useState('General Public / Civilian');
  const [experienceLevel, setExperienceLevel] = useState('Beginner');
  const [preferredSchedule, setPreferredSchedule] = useState('Weekday Evenings');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmationRef, setConfirmationRef] = useState<string | null>(null);

  const visibleDisciplines =
    selectedFilter === 'All Disciplines'
      ? DISCIPLINES
      : DISCIPLINES.filter((item) => item.name === selectedFilter);

  const selectDisciplineAndScroll = (name: string, duration: string) => {
    setDiscipline(`${name} (${duration})`);
    setConfirmationRef(null);
    const el = document.getElementById('enroll');
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    const compiledMessage = [
      `Discipline Selected: ${discipline}`,
      `Participant Category: ${participantType}`,
      `Experience Level: ${experienceLevel}`,
      `Preferred Schedule: ${preferredSchedule}`,
      notes.trim() ? `Notes: ${notes.trim()}` : 'Notes: None provided',
    ].join('\n');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: `Martial Arts Programme — ${discipline}`,
          message: compiledMessage,
          website_honeypot: honeypot,
        }),
      });

      const data = (await response.json()) as {error?: string; referenceId?: string};
      if (!response.ok || !data.referenceId) {
        setSubmitError(data.error || 'Could not submit your enquiry. Please check your details.');
        return;
      }

      setConfirmationRef(data.referenceId);
      setNotes('');
    } catch {
      setSubmitError('Network error while submitting your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-[#101116]">
      {/* Architectural Hero */}
      <section className="relative bg-[#171C2B] text-white overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          <img
            src={martialHeroImg}
            alt="UMBRA Martial Arts training hall in Abuja with padded mats and natural daylight"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101116]/95 via-[#171C2B]/85 to-[#171C2B]/65" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 space-y-6">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#C6A66B]">
            UMBRA Martial Arts Division · Area 10, Garki, Abuja
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight max-w-3xl leading-[1.08]">
            Martial Arts Programme
          </h1>
          <p className="text-sm sm:text-lg text-[#CBD5E1] max-w-2xl leading-relaxed">
            A dedicated standalone training wing offering structured instruction in Karate, Kungfu,
            Taekwondo, and Combat Jiu-Jitsu—with discipline-specific durations built for genuine
            proficiency, conditioning, and self-control.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#enroll"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('enroll')?.scrollIntoView({behavior: 'smooth'});
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors"
            >
              <span>Register / Enquire</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => onNavigate('/training-academy')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-white/25 text-sm font-semibold text-white hover:bg-white hover:text-[#171C2B] transition-colors cursor-pointer"
            >
              <span>View Academy Courses</span>
            </button>
          </div>
        </div>
      </section>

      {/* Core Highlights Strip */}
      <section className="bg-[#F8F9FB] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-[#334155]">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#9D7D43] shrink-0" aria-hidden="true" />
            <span>Realistic 8 to 16-week cycles (not compressed short courses)</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#9D7D43] shrink-0" aria-hidden="true" />
            <span>Supervised matted sessions with mandatory safety gear</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-[#9D7D43] shrink-0" aria-hidden="true" />
            <span>Open to security personnel, corporate teams &amp; civilians</span>
          </div>
        </div>
      </section>

      {/* Four Disciplines Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#9D7D43]">
              Four Core Disciplines
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
              Choose Your Martial Arts Pathway
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Every discipline follows its own proper training timeline so technique, conditioning,
              and safe execution are never rushed.
            </p>
          </div>

          {/* Interactive Discipline Filter */}
          <div
            className="flex items-center gap-1.5 p-1.5 bg-[#F8F9FB] border border-slate-200 rounded-lg w-full max-w-full overflow-x-auto sm:flex-wrap sm:w-fit"
            role="tablist"
            aria-label="Filter martial arts disciplines"
          >
            {['All Disciplines', ...DISCIPLINES.map((d) => d.name)].map((label) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={selectedFilter === label}
                onClick={() => setSelectedFilter(label)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedFilter === label
                    ? 'bg-[#171C2B] text-white'
                    : 'text-[#475569] hover:text-[#171C2B] hover:bg-slate-200/70'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`grid grid-cols-1 gap-8 ${
            visibleDisciplines.length === 1 ? 'max-w-2xl' : 'md:grid-cols-2'
          }`}
        >
          {visibleDisciplines.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between hover:border-[#171C2B] transition-colors"
            >
              <div>
                <div className="aspect-[4/3] w-full bg-[#ECEFF3] overflow-hidden border-b border-slate-200 flex items-center justify-center">
                  {failedImages[item.id] ? (
                    <div className="flex flex-col items-center gap-2 text-[#64748B]">
                      <ShieldCheck className="w-10 h-10" aria-hidden="true" />
                      <span className="text-xs font-mono uppercase">{item.name}</span>
                    </div>
                  ) : (
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({...prev, [item.id]: true}))
                      }
                      className="w-full h-full object-cover object-top"
                    />
                  )}
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#475569]">
                    <span className="font-mono font-semibold text-[#9D7D43]">
                      Discipline {item.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#171C2B]">{item.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.sessions}</span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-2xl text-[#171C2B]">
                      {item.name}
                    </h3>
                    <p className="text-xs font-medium text-[#475569]">{item.subtitle}</p>
                  </div>

                  <p className="text-sm text-[#334155] leading-relaxed">{item.description}</p>

                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#334155]">
                    {item.focusPoints.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#9D7D43] mt-1.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="text-xs text-[#475569] pt-1 flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#9D7D43] shrink-0" aria-hidden="true" />
                    <span>{item.schedule}</span>
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xl font-bold tabular-nums text-[#171C2B]">
                    {formatNaira(item.feeNaira)}
                  </p>
                  <p className="text-[11px] text-[#475569]">{item.progression}</p>
                </div>
                <button
                  type="button"
                  onClick={() => selectDisciplineAndScroll(item.name, item.duration)}
                  className="px-4 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Select for Registration
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Training Durations & Schedule Table */}
      <section className="bg-[#F8F9FB] border-y border-slate-200 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#9D7D43]">
              Proper Training Durations
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
              Schedule &amp; Tuition Overview
            </h2>
          </div>

          <p className="text-xs text-[#64748B] sm:hidden">
            Swipe horizontally to view the full schedule and tuition.
          </p>

          <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-mono uppercase tracking-wider text-[#475569] bg-[#F8F9FB]">
                  <th className="py-3.5 px-5 font-semibold">Discipline</th>
                  <th className="py-3.5 px-5 font-semibold">Duration</th>
                  <th className="py-3.5 px-5 font-semibold">Weekly Cadence</th>
                  <th className="py-3.5 px-5 font-semibold">Primary Focus</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Tuition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SCHEDULE_OVERVIEW.map((row) => (
                  <tr key={row.discipline} className="hover:bg-slate-50/70">
                    <td className="py-4 px-5 font-semibold text-[#171C2B]">{row.discipline}</td>
                    <td className="py-4 px-5 font-mono text-xs text-[#9D7D43] font-semibold">
                      {row.duration}
                    </td>
                    <td className="py-4 px-5 text-[#334155]">{row.frequency}</td>
                    <td className="py-4 px-5 text-[#475569]">{row.format}</td>
                    <td className="py-4 px-5 font-mono font-bold tabular-nums text-[#171C2B] text-right">
                      {formatNaira(row.fee)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
            <div className="pt-4 border-t border-slate-300 space-y-2">
              <h3 className="font-display font-bold text-base text-[#171C2B]">
                01. Equipment &amp; Attire
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Clean gi or athletic training kit, water bottle, and personal mouthguard or shin
                guards for controlled sparring sessions.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-300 space-y-2">
              <h3 className="font-display font-bold text-base text-[#171C2B]">
                02. Safety &amp; Oversight
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                All grappling and pad drills run strictly on padded mats under certified instructor
                oversight. Tap early and clear communication are mandatory.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-300 space-y-2">
              <h3 className="font-display font-bold text-base text-[#171C2B]">
                03. Looking for Short Courses?
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Unarmed Combat (2 Weeks), Obstacle (1 Week), First Aid (3 Days), and Fire Training
                (3 Days) run inside our{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/training-academy')}
                  className="font-semibold text-[#171C2B] underline underline-offset-2 hover:text-[#9D7D43] cursor-pointer"
                >
                  Training Academy
                </button>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Registration / Enquiry Form */}
      <section id="enroll" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#9D7D43]">
              Cohort Placement
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
              Enrol or Book a Martial Arts Cohort
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              Submit your preferred discipline and schedule below. Our training coordinator in Abuja
              will confirm cohort start dates, medical readiness requirements, and kit guidance.
            </p>

            <div className="pt-4 border-t border-slate-200 space-y-3 text-sm text-[#334155]">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#9D7D43] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{COMPANY_INFO.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#9D7D43] shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${COMPANY_INFO.phoneIntl}`}
                  className="font-mono font-semibold text-[#171C2B] hover:text-[#9D7D43]"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#F8F9FB] border border-slate-200 rounded-lg p-6 sm:p-8">
            {confirmationRef ? (
              <div className="space-y-4">
                <div className="p-5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
                    <span>Martial Arts Enquiry Logged</span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    Thank you. Your interest in <strong>{discipline}</strong> has been logged by our
                    Abuja training desk. Reference: <strong className="font-mono">{confirmationRef}</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmationRef(null)}
                  className="px-5 py-2.5 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#101116] cursor-pointer"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  name="website_honeypot"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="ma-discipline"
                      className="block text-xs font-semibold text-[#171C2B] mb-1"
                    >
                      Discipline *
                    </label>
                    <select
                      id="ma-discipline"
                      value={discipline}
                      onChange={(e) => setDiscipline(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm"
                    >
                      <option value="Karate (12 Weeks)">Karate (12 Weeks)</option>
                      <option value="Kungfu (12 Weeks)">Kungfu (12 Weeks)</option>
                      <option value="Taekwondo (12 Weeks)">Taekwondo (12 Weeks)</option>
                      <option value="Combat Jiu-Jitsu (8 Weeks)">Combat Jiu-Jitsu (8 Weeks)</option>
                      <option value="Combined All-4 Foundation (16 Weeks)">
                        Combined All-4 Foundation (16 Weeks)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ma-type"
                      className="block text-xs font-semibold text-[#171C2B] mb-1"
                    >
                      Participant Category *
                    </label>
                    <select
                      id="ma-type"
                      value={participantType}
                      onChange={(e) => setParticipantType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm"
                    >
                      <option value="General Public / Civilian">General Public / Civilian</option>
                      <option value="Security Operative / Staff">Security Operative / Staff</option>
                      <option value="Corporate / Group Cohort">Corporate / Group Cohort</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="ma-exp"
                      className="block text-xs font-semibold text-[#171C2B] mb-1"
                    >
                      Experience Level
                    </label>
                    <select
                      id="ma-exp"
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm"
                    >
                      <option value="Beginner">Beginner (No prior rank)</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced / Graded</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ma-schedule"
                      className="block text-xs font-semibold text-[#171C2B] mb-1"
                    >
                      Preferred Schedule
                    </label>
                    <select
                      id="ma-schedule"
                      value={preferredSchedule}
                      onChange={(e) => setPreferredSchedule(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm"
                    >
                      <option value="Weekday Evenings">Weekday Evenings</option>
                      <option value="Morning Sessions">Morning Sessions</option>
                      <option value="Weekend Track">Weekend Track</option>
                      <option value="Private Corporate Cohort">Private Corporate Cohort</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="ma-name"
                      className="block text-xs font-semibold text-[#171C2B] mb-1"
                    >
                      Full Name *
                    </label>
                    <input
                      id="ma-name"
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ma-phone"
                      className="block text-xs font-semibold text-[#171C2B] mb-1"
                    >
                      Telephone *
                    </label>
                    <input
                      id="ma-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="080..."
                      className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ma-email"
                    className="block text-xs font-semibold text-[#171C2B] mb-1"
                  >
                    Email Address *
                  </label>
                  <input
                    id="ma-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ma-notes"
                    className="block text-xs font-semibold text-[#171C2B] mb-1"
                  >
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    id="ma-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Questions about belt grading, group size, or training attire..."
                    className="w-full px-3.5 py-2.5 rounded-md bg-white border border-slate-300 text-sm"
                  />
                </div>

                {submitError && (
                  <div
                    className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2"
                    role="alert"
                  >
                    <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'SUBMITTING ENQUIRY...' : 'SUBMIT REGISTRATION ENQUIRY'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
