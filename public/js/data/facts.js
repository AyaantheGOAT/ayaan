// The ONLY things the applier may put on a resume, cover letter or form. Every line here
// is something Ayaan has actually done (sources: his resume, LinkedIn, transcript and the
// RU Employed repo, 2026-12-19). The two made-up projects and the Excel / Capital IQ /
// Bloomberg / DCF claims are deliberately absent. Lines marked `unlock` appear only once
// the plan task that makes them true is done in the ledger.
//
// Contact details (phone, address, email, LinkedIn) are NOT stored here because this file
// is in a public repo. He enters them once in the app ("Your info") and they stay in his
// Claude account.

export const education = {
  school: 'Rutgers Business School–New Brunswick',
  degree: 'Bachelor of Science in Business, Finance major',
  grad: 'Expected May 2028',
  lines: [
    { id: 'ed-deans', text: "Dean's List, Fall 2025", tags: ['all'] },
    { id: 'ed-course', text: 'Relevant coursework: Financial Accounting, Business Statistics, Microeconomics, Macroeconomics', tags: ['finance', 'corpfin', 'risk', 'am', 'analytics'] },
  ],
};

export const entries = [
  {
    id: 'x-ruemployed', section: 'Projects', org: 'RU Employed (HackRU)', role: 'Builder', dates: '2025',
    tags: ['ai', 'product', 'analytics', 'strategy', 'client', 'all'],
    lines: [
      { id: 'rue-1', text: 'Built a voice AI mock interviewer at HackRU that asks interview questions out loud, listens to spoken answers and gives feedback', tags: ['ai', 'product', 'all'] },
      { id: 'rue-2', text: 'Wired speech-to-text, text-to-speech (ElevenLabs) and an LLM (Claude or OpenAI) into a Node/Express web app using AI-assisted development', tags: ['ai', 'analytics', 'product'] },
    ],
  },
  {
    id: 'x-ledger', section: 'Projects', org: 'Career Ledger', role: 'Builder', dates: '2026',
    tags: ['ai', 'product', 'analytics', 'strategy', 'corpfin', 'am', 'all'],
    lines: [
      { id: 'cl-1', text: 'Built a career-planning web app with Claude Code that scores a student profile against recruiting benchmarks and ranks 600+ live internship postings by chance, effort and return', tags: ['ai', 'product', 'analytics', 'strategy', 'all'] },
      { id: 'cl-2', text: 'Designed the scoring model (skill gaps, GPA screens, cold-apply odds) and an apply pipeline that tailors resumes and tracks application status', tags: ['ai', 'analytics', 'product', 'corpfin'] },
    ],
  },
  {
    id: 'x-hack', section: 'Projects', org: 'Hackathons', role: 'Participant', dates: '2025–2026',
    tags: ['ai', 'product'],
    lines: [
      { id: 'hk-1', text: 'Shipped working prototypes under 24-hour deadlines at a few student hackathons', tags: ['ai', 'product', 'all'] },
    ],
  },
  {
    id: 'x-doordash', section: 'Experience', org: 'DoorDash', role: 'Delivery Driver (part-time)', dates: 'Nov 2025 – Present', where: 'New Brunswick, NJ',
    tags: ['all'],
    lines: [
      { id: 'dd-1', text: 'Complete deliveries on time while keeping customer satisfaction high', tags: ['client', 'all'] },
      { id: 'dd-2', text: 'Balance multiple orders and adapt to changing demand in a fast-paced environment', tags: ['strategy', 'all'] },
      { id: 'dd-3', text: 'Manage my own schedule independently to balance demand and delivery efficiency', tags: ['strategy', 'analytics'] },
    ],
  },
  {
    id: 'x-tutor', section: 'Experience', org: 'Muslim Center of Greater Princeton', role: 'Volunteer Personal Finance Tutor', dates: 'Sep 2022 – Jun 2023', where: 'Princeton, NJ',
    tags: ['all', 'client', 'corpfin', 'am', 'ib'],
    lines: [
      { id: 'tu-1', text: 'Taught weekly lessons on budgeting, saving, investing, credit and goal setting, tailored to each student’s age and experience', tags: ['all'] },
      { id: 'tu-2', text: 'Created budgeting templates, slides and real-world financial simulations to build financial literacy', tags: ['corpfin', 'am', 'ib', 'analytics'] },
      { id: 'tu-3', text: 'Gave one-on-one guidance on personal finance concepts, expenses and money habits', tags: ['client', 'all'] },
    ],
  },
];

export const skills = [
  { id: 'sk-ai', text: 'AI-assisted software development (Claude Code), prompt design, LLM APIs', tags: ['all'] },
  { id: 'sk-lang', text: 'Languages: conversational Urdu and Hindi', tags: ['all'] },
  { id: 'sk-int', text: 'Interests: hiking, travel, film', tags: ['all'] },
  // unlocked by finishing these plan tasks in the ledger
  { id: 'sk-excel', text: 'Excel: three-statement modeling, DCF, comps', tags: ['all'], unlock: ['ib-excel', 'cf-excel'] },
  { id: 'sk-forage', text: 'JPMorgan Investment Banking job simulation (Forage)', tags: ['ib', 'am', 'corpfin'], unlock: ['ib-forage'] },
];

// What he wants employers to know, in his words, for cover letters. Edit in the app.
export const story = {
  why: 'Finance student who builds real software with AI. I learn fast by shipping things people use.',
  edge: 'I can automate the repetitive parts of analyst work with AI tools, which most interns cannot.',
};
