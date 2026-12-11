// The two student paths: "I want a PM internship" and "I want a full-time PM job".
// Built on Nathan McCauley's 5-step APM playbook (src/lib/apmPlaybook.ts) plus the
// recruiting research in agents/RESEARCH.md. Dates in KEY_PROGRAMS are from the last
// cycle and need a refresh every June (see agents/BACKLOG.md).

export type PathId = "internship" | "full-time";

/** A task links to a place on the site (`to`) or off it (`href`). */
export interface PathTask {
  text: string;
  to?: string;
  href?: string;
  linkLabel?: string;
}

export interface PathPhase {
  id: string;
  /** Months this phase covers, 1 = January. Used to mark "you are here". */
  months: number[];
  when: string;
  title: string;
  /** Two or three words for the timeline bar. */
  short: string;
  /** One sentence: the whole point of this stretch. What the path pages show. */
  focus: string;
  why: string;
  tasks: PathTask[];
}

export interface StudentPath {
  id: PathId;
  name: string;
  headline: string;
  summary: string;
  whoFor: string;
  phases: PathPhase[];
}

// BYU semesters: Fall Sep to Dec, Winter Jan to Apr, Spring and Summer May to Aug.

export const INTERNSHIP_PATH: StudentPath = {
  id: "internship",
  name: "Internship",
  headline: "Land a PM internship",
  summary:
    "Most PM internships open August to October for the following summer, and some close in under two weeks. Students who get them start about a year early.",
  whoFor: "Freshmen through juniors. Your target is usually the summer after junior year.",
  phases: [
    {
      id: "build",
      months: [1, 2, 3, 4],
      when: "Winter semester",
      title: "Build something real",
      short: "Build something",
      focus: "Make one small thing people actually use. It becomes the story you tell in every interview.",
      why: "The PM paradox: you need experience to get experience. A small product with real users beats any certificate.",
      tasks: [
        { text: "Ship a small product that solves a real problem for real people, even five of them", to: "/resources?q=build", linkLabel: "Build with AI" },
        { text: "Do the PMA winter hackathon for a fast, real deliverable", to: "/events", linkLabel: "Events" },
        { text: "Take the Strategy or OCI APM class if you can fit it in" },
        { text: "Write up what you built: the problem, what you shipped, what changed", to: "/resources?q=portfolio", linkLabel: "Portfolio Factory" },
      ],
    },
    {
      id: "connect",
      months: [5, 6],
      when: "Spring term",
      title: "Coffee chats, no ask",
      short: "Coffee chats",
      focus: "Have coffee chats with BYU alumni PMs. Ask about their work, not for a referral.",
      why: "Referrals are the biggest lever. Referred candidates get interviews many times more often than cold applicants, and the relationship has to exist first.",
      tasks: [
        { text: "List 15 to 25 target companies, big tech and Utah both" },
        { text: "Reach out to BYU alumni PMs at those companies and ask about their work, not for a referral", to: "/resources?q=coffee%20chat", linkLabel: "Coffee Chat Guide" },
        { text: "Turn your resume into a PM resume: outcomes, cross-functional work, your project on top", to: "/resources?q=resume", linkLabel: "Resume help" },
      ],
    },
    {
      id: "early",
      months: [7],
      when: "July",
      title: "Watch for the early openers",
      short: "Early openers",
      focus: "A few programs open in July. Set alerts and check back in with the people you met.",
      why: "A few programs open in July with short windows. Salesforce's APM internship was open for about two weeks.",
      tasks: [
        { text: "Set alerts on APM List and the career pages of your targets", to: "/resources?q=apm%20list", linkLabel: "APM List" },
        { text: "Follow up with your coffee chat contacts. Now it's natural to ask how referrals work there" },
        { text: "Get your resume reviewed by a PM or a PMA officer", to: "/resources#talk-to-an-officer", linkLabel: "Book an officer" },
      ],
    },
    {
      id: "apply",
      months: [8, 9, 10],
      when: "August to October",
      title: "Apply within hours, not weeks",
      short: "Apply",
      focus: "Peak season. Apply the day applications open, referral in hand, and practice interviews every week.",
      why: "This is peak season. Recruiters can fill a cohort from the first few hundred applications, so speed matters as much as polish.",
      tasks: [
        { text: "Submit the day an application opens, with your referral already in" },
        { text: "Come to the PMA career fair in October and meet the recruiters in person", to: "/events", linkLabel: "Events" },
        { text: "Do a mock interview every week: product sense, metrics, behavioral", to: "/resources#practice-interviews", linkLabel: "Practice interviews" },
        { text: "Learn the five case types and the STPAR story format", to: "/resources#apm-playbook", linkLabel: "APM Playbook" },
      ],
    },
    {
      id: "keep-going",
      months: [11, 12],
      when: "November and December",
      title: "Keep going. Most offers aren't from the first wave",
      short: "Keep going",
      focus: "Startups and Utah companies hire now, and a second wave opens in January. Keep applying.",
      why: "Startups and Utah companies hire off-cycle, and a second wave opens in January. Students who stop in October leave offers on the table.",
      tasks: [
        { text: "Apply to Utah companies and startups, where a warm intro matters most" },
        { text: "Cold email founders at small startups with one specific observation about their product" },
        { text: "Keep doing mocks. Interviewing is a muscle, not a script" },
      ],
    },
  ],
};

export const FULL_TIME_PATH: StudentPath = {
  id: "full-time",
  name: "Full-time",
  headline: "Land a full-time PM job",
  summary:
    "The most common way into a new grad PM job is converting an internship. After that come the fall APM programs, a winter second wave, and direct hires at Utah companies and startups.",
  whoFor: "Seniors and grad students, and anyone graduating in the next 12 months.",
  phases: [
    {
      id: "convert",
      months: [5, 6, 7, 8],
      when: "Summer before senior year",
      title: "Turn your internship into the offer",
      short: "Convert your internship",
      focus: "Your internship is the interview. Ship something real and ask what a return offer takes.",
      why: "Many new grad programs now hire mostly or only from their own interns. Your internship is the interview.",
      tasks: [
        { text: "Ask your manager early what a return offer takes and when it's decided" },
        { text: "Ship one thing you can point to, with a metric" },
        { text: "Meet PMs outside your team. They'll be your references and referrals" },
        { text: "No PM internship? Product-adjacent internships (analyst, design, SWE, product marketing) count. Frame them through a PM lens", to: "/resources?q=resume", linkLabel: "Resume help" },
      ],
    },
    {
      id: "apm-season",
      months: [9, 10, 11],
      when: "September to November",
      title: "APM program season",
      short: "APM season",
      focus: "APM programs open with short windows. Apply on day one with referrals lined up.",
      why: "Rotational APM programs open in the fall with short windows. Google's was open about two weeks. They're very selective, so don't bet everything on one.",
      tasks: [
        { text: "Track exact open dates and apply the same day", to: "/resources?q=apm%20list", linkLabel: "APM List" },
        { text: "Line up referrals from the alumni you met last spring and summer", to: "/resources?q=coffee%20chat", linkLabel: "Coffee Chat Guide" },
        { text: "Practice out loud with a partner every week", to: "/resources#practice-interviews", linkLabel: "Practice interviews" },
        { text: "Holding a return offer? Ask for its deadline in writing before you interview elsewhere" },
      ],
    },
    {
      id: "second-wave",
      months: [12, 1, 2, 3],
      when: "December to March",
      title: "The second wave",
      short: "Second wave",
      focus: "A second round of new grad roles opens. Keep alerts on and have an AI prototype to talk about.",
      why: "A second round of new grad PM roles opens in winter, and some windows are only a week long.",
      tasks: [
        { text: "Keep alerts on. Last cycle Atlassian, Visa, Instacart and Square all hired new grad PMs in this window" },
        { text: "Expect take-homes and questions about how you use AI. Have a recent AI prototype ready to talk about" },
        { text: "Come to PMA recruiting nights and company visits", to: "/events", linkLabel: "Events" },
      ],
    },
    {
      id: "direct",
      months: [4],
      when: "April through graduation",
      title: "Direct hires, Utah and startups",
      short: "Direct hires",
      focus: "Utah companies and startups hire when a team needs someone. Ask the people you know who's hiring.",
      why: "Utah companies mostly hire junior PMs off-cycle, when a team needs someone. These jobs move through people, not portals.",
      tasks: [
        { text: "Look at APM and junior PM roles at Utah companies like Podium and Backcountry" },
        { text: "Consider proven side doors into PM: product specialist (Qualtrics), product analyst, product ops, TPM" },
        { text: "Ask the alumni you know who's hiring. Most of these roles fill before they're posted widely" },
      ],
    },
  ],
};

export const PATHS: Record<PathId, StudentPath> = {
  internship: INTERNSHIP_PATH,
  "full-time": FULL_TIME_PATH,
};

/** The phase that covers a month (1 to 12), or the next one coming up. */
export const currentPhase = (path: StudentPath, month: number): PathPhase => {
  const hit = path.phases.find((p) => p.months.includes(month));
  if (hit) return hit;
  for (let step = 1; step < 12; step++) {
    const m = ((month - 1 + step) % 12) + 1;
    const next = path.phases.find((p) => p.months.includes(m));
    if (next) return next;
  }
  return path.phases[0];
};

// Year-based starting points for the internship path.
export const SCHOOL_YEARS = [
  {
    id: "freshman",
    label: "Freshman or sophomore",
    advice:
      "You're early, which is the advantage. Try PM before you commit: come to a few PMA nights, build one small thing, and apply to underclassman programs like Microsoft Explore and Capital One's early internship (they open August to October). Then follow the timeline below a year ahead of everyone else.",
  },
  {
    id: "junior",
    label: "Junior",
    advice:
      "This is the main internship year. Your summer internship applications open August to October, so the steps below are your year.",
  },
  {
    id: "senior",
    label: "Senior or grad student",
    advice:
      "Internships are still open to many grad students and some seniors, but if you graduate within a year, the full-time path is probably your plan.",
  },
] as const;

export interface KeyProgram {
  company: string;
  program: string;
  track: PathId | "both";
  /** Window from the last cycle, as published. */
  lastWindow: string;
  opensMonth: number;
  note?: string;
}

// Last cycle's windows, mostly from apmlist.org's calendar. Verify on the company site.
export const KEY_PROGRAMS: KeyProgram[] = [
  { company: "Salesforce", program: "APM intern", track: "internship", lastWindow: "Jul 13 to 24, 2026", opensMonth: 7, note: "New grad is for returning interns only" },
  { company: "Capital One", program: "Product Development Program", track: "both", lastWindow: "Opens early July", opensMonth: 7 },
  { company: "Pinterest", program: "PM apprentice", track: "internship", lastWindow: "Early July, about 4 days", opensMonth: 7 },
  { company: "Meta", program: "Rotational PM", track: "both", lastWindow: "Aug 18 to about Sep 1, 2025", opensMonth: 8 },
  { company: "Microsoft", program: "Explore (underclassmen)", track: "internship", lastWindow: "Fall", opensMonth: 9, note: "For first- and second-year students" },
  { company: "Google", program: "APM intern and new grad", track: "both", lastWindow: "Sep 22 to Oct 6, 2026", opensMonth: 9 },
  { company: "Duolingo", program: "APM intern", track: "internship", lastWindow: "Mid Sep to early Oct", opensMonth: 9 },
  { company: "Atlassian", program: "New grad APM", track: "full-time", lastWindow: "Jan 17 to Mar 10", opensMonth: 1 },
  { company: "Visa", program: "APM", track: "full-time", lastWindow: "Feb 17 to 23", opensMonth: 2 },
  { company: "Instacart", program: "New grad APM", track: "full-time", lastWindow: "Mar 9 to 20", opensMonth: 3 },
];

export const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTH_NAMES_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export interface CalendarRow {
  /** e.g. "December 2026" or "Jan to Apr 2027" */
  label: string;
  phase: PathPhase;
  isNow: boolean;
}

/**
 * The next 12 months starting with `month` (1 to 12) in `year`, grouped into runs of
 * consecutive months that share a phase. This is the simple calendar on the path pages.
 */
export const nextTwelveMonths = (path: StudentPath, month: number, year: number): CalendarRow[] => {
  const rows: { phase: PathPhase; start: [number, number]; end: [number, number] }[] = [];
  for (let i = 0; i < 12; i++) {
    const m = ((month - 1 + i) % 12) + 1;
    const y = year + Math.floor((month - 1 + i) / 12);
    const phase = path.phases.find((p) => p.months.includes(m)) ?? currentPhase(path, m);
    const last = rows[rows.length - 1];
    if (last && last.phase.id === phase.id) last.end = [m, y];
    else rows.push({ phase, start: [m, y], end: [m, y] });
  }
  return rows.map((r, i) => {
    const [sm, sy] = r.start;
    const [em, ey] = r.end;
    const label =
      sm === em && sy === ey
        ? `${MONTH_NAMES_LONG[sm - 1]} ${sy}`
        : sy === ey
          ? `${MONTH_NAMES[sm - 1]} to ${MONTH_NAMES[em - 1]} ${ey}`
          : `${MONTH_NAMES[sm - 1]} ${sy} to ${MONTH_NAMES[em - 1]} ${ey}`;
    return { label, phase: r.phase, isNow: i === 0 };
  });
};
