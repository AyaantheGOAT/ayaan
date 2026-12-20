// Career paths. Each path has a target profile, a plan of tasks laid out by week,
// and a sample resume whose bullets are produced by those tasks.
// "Buying" (adopting) a resume puts its tasks on your schedule. Editing or removing
// a bullet edits or removes the tasks behind it.
//
// Week 1 = the week you adopt the plan. The IB plan follows the research thread's
// best-ratio order (rutgers-opportunities.json README, checked 2026-12-20) and assumes
// you start around late December 2026, so dated items (SMBC Launch Jan 22, Mega Fair
// Feb 3, RCG applications late Jan, LIBOR Finance Summit in April) land in the right weeks.
//
// task: { id, title, start, weeks, hpw (hours/week), gains, opp? (opportunity id), kind }
// bullet: { id, section, org?, role?, text, tasks: [taskId] }
// Bullets are a SAMPLE of what you could truthfully write after doing the tasks.

export const paths = [
  {
    id: 'ib', name: 'Investment Banking', blurb: 'Analyst at a bank. The strongest finance exit options and the hardest door. LIBOR is the main road in at Rutgers.',
    target: { communication: 75, interview: 80, finance: 70, technical: 68, experience: 60, network: 65, academics: 63 }, // IB summer analyst bar (assessment benchmarks)
    targetOpp: 'stifel-2028-sa',
    tasks: [
      { id: 'ib-toast', title: 'Toastmasters, every meeting', start: 1, weeks: 16, hpw: 1.5, gains: { communication: 18, network: 3 }, opp: 'toastmasters', kind: 'club' },
      { id: 'ib-libor-gm', title: 'LIBOR general meetings: sit in the back, take notes', start: 3, weeks: 8, hpw: 1.5, gains: { finance: 6, network: 4 }, opp: 'libor-general', kind: 'club' },
      { id: 'ib-excel', title: 'Excel + 3-statement / DCF self-study', start: 1, weeks: 6, hpw: 4, gains: { technical: 12, finance: 14 }, opp: 'excel-modeling', kind: 'skill' },
      { id: 'ib-truth', title: 'Fix the resume: pull made-up lines, add the real ones', start: 1, weeks: 1, hpw: 2, gains: { experience: 4 }, kind: 'project' },
      { id: 'ib-stories', title: 'Story bank: 6 stories, said out loud until smooth', start: 2, weeks: 2, hpw: 3, gains: { interview: 12, communication: 4 }, kind: 'skill' },
      { id: 'ib-ai', title: 'Ship an AI finance tool with real users (your edge)', start: 3, weeks: 4, hpw: 4, gains: { building: 6, experience: 10, interview: 4 }, kind: 'project' },
      { id: 'ib-mocks', title: 'Weekly mock interview (behavioral + technicals)', start: 8, weeks: 20, hpw: 1, gains: { interview: 30, communication: 6 }, kind: 'skill' },
      { id: 'ib-forage', title: 'Forage JPMorgan IB job simulation (free)', start: 2, weeks: 1, hpw: 5, gains: { finance: 4, experience: 3 }, opp: 'forage-jpm-ib', kind: 'skill' },
      { id: 'ib-gpa', title: 'GPA repair: office hours + fixed study blocks (aim above 3.0)', start: 1, weeks: 18, hpw: 3, gains: { academics: 14 }, opp: 'gpa-repair', kind: 'academics' },
      { id: 'ib-smbc', title: 'SMBC Launch (virtual): register by Jan 22', start: 5, weeks: 2, hpw: 1.5, gains: { finance: 2, network: 2 }, opp: 'smbc-launch-soph', kind: 'event' },
      { id: 'ib-rcg', title: 'Rutgers Consulting Group CAP: apply late January', start: 5, weeks: 12, hpw: 4, gains: { experience: 10, communication: 6 }, opp: 'rcg-cap', kind: 'club' },
      { id: 'ib-fair', title: 'Winter Mega Fair: scouting walk (Feb 3)', start: 7, weeks: 1, hpw: 3, gains: { network: 3, communication: 3 }, opp: 'mega-fair-scout', kind: 'event' },
      { id: 'ib-wm', title: 'Part-time job at a wealth management office', start: 6, weeks: 16, hpw: 8, gains: { experience: 18, communication: 8, finance: 4 }, opp: 'part-time-wm', kind: 'internship' },
      { id: 'ib-sof', title: 'Scholars of Finance new-member program (8 weeks)', start: 8, weeks: 8, hpw: 3, gains: { finance: 8, network: 5, experience: 4 }, opp: 'scholars-of-finance', kind: 'club' },
      { id: 'ib-libor-active', title: 'Become an active LIBOR member: resume into the alumni bundle', start: 11, weeks: 10, hpw: 3, gains: { network: 10, finance: 4, experience: 4 }, opp: 'libor-active', kind: 'club' },
      { id: 'ib-summit', title: 'LIBOR Finance Summit (NYC, April)', start: 17, weeks: 1, hpw: 8, gains: { network: 10, communication: 4 }, opp: 'libor-summit', kind: 'event' },
      { id: 'ib-tech', title: 'IB technicals drill (400-question guide)', start: 18, weeks: 8, hpw: 4, gains: { finance: 14, interview: 8 }, kind: 'skill' },
      { id: 'ib-model', title: 'Build a 3-statement model + DCF on a real company', start: 9, weeks: 4, hpw: 3, gains: { technical: 16, finance: 8 }, kind: 'project' },
      { id: 'ib-recruit', title: '2028 summer analyst recruiting push (networking + apps)', start: 24, weeks: 12, hpw: 6, gains: { network: 10, experience: 4 }, opp: 'stifel-2028-sa', kind: 'internship' },
    ],
    resume: [
      { id: 'b1', section: 'Experience', org: 'Local wealth management office', role: 'Part-time Associate', text: 'Prepared client review packets and portfolio summaries in Excel for an advisor team managing ~$100M (sample figure)', tasks: ['ib-wm'] },
      { id: 'b2', section: 'Experience', org: 'Rutgers Consulting Group', role: 'Analyst, CAP', text: 'Researched market sizing and competitors for a client project; presented findings to the client team', tasks: ['ib-rcg'] },
      { id: 'b3', section: 'Leadership', org: 'Little Investment Bankers of Rutgers (LIBOR)', role: 'Member', text: 'Completed technical interview workshops; attended the LIBOR Finance Summit in New York', tasks: ['ib-libor-gm', 'ib-libor-active', 'ib-summit'] },
      { id: 'b4', section: 'Leadership', org: 'Scholars of Finance', role: 'New Member', text: 'Completed the 8-week finance foundations program; built and presented a stock pitch', tasks: ['ib-sof'] },
      { id: 'b5', section: 'Leadership', org: 'Rutgers Toastmasters', role: 'Member', text: 'Delivered 8 prepared speeches and weekly impromptu table topics', tasks: ['ib-toast'] },
      { id: 'b6', section: 'Skills', text: 'Excel (three-statement modeling, DCF, comps); JPMorgan Investment Banking job simulation (Forage)', tasks: ['ib-excel', 'ib-forage', 'ib-tech'] },
      { id: 'b7', section: 'Projects', org: 'AI finance tool (name it)', role: 'Builder', text: 'Built an AI tool that summarizes 10-K filings and pulls comps; used weekly by 30+ classmates (sample target)', tasks: ['ib-ai'] },
      { id: 'b9', section: 'Projects', org: 'Independent', role: 'Analyst', text: 'Built a three-statement model and DCF on a public company; wrote a 2-page buy/sell memo', tasks: ['ib-model'] },
      { id: 'b10', section: 'Projects', org: 'HackRU', role: 'Builder', text: 'Built RU Employed, a voice AI mock interviewer, in 24 hours', tasks: [] },
      { id: 'b11', section: 'Experience', org: 'Muslim Center of Greater Princeton', role: 'Volunteer Personal Finance Tutor', text: 'Taught weekly budgeting, saving, credit and investing lessons; built budgeting templates and simulations (2022–23)', tasks: [] },
      { id: 'b8', section: 'Education', text: 'Rutgers Business School, BS Finance, May 2028 · Last two terms 3.5+ (target)', tasks: ['ib-gpa'] },
    ],
  },
  {
    id: 'corpfin', name: 'Corporate Finance / FP&A', blurb: 'Finance inside a company (think J&J in New Brunswick). Normal hours, values Excel over pedigree. A real bridge into IB later.',
    target: { communication: 60, interview: 60, finance: 45, technical: 45, experience: 40, network: 35, academics: 42 }, // Big 4 / corporate finance bar
    targetOpp: 'jnj-fin-2027',
    tasks: [
      { id: 'cf-excel', title: 'Excel + 3-statement / DCF self-study', start: 1, weeks: 6, hpw: 4, gains: { technical: 12, finance: 14 }, opp: 'excel-modeling', kind: 'skill' },
      { id: 'cf-gpa', title: 'GPA repair: get above the 3.0 floor', start: 1, weeks: 18, hpw: 3, gains: { academics: 14 }, opp: 'gpa-repair', kind: 'academics' },
      { id: 'cf-toast', title: 'Toastmasters', start: 1, weeks: 12, hpw: 1.5, gains: { communication: 14, network: 2 }, opp: 'toastmasters', kind: 'club' },
      { id: 'cf-cfs', title: 'Corporate Finance Society meetings', start: 3, weeks: 12, hpw: 1.5, gains: { finance: 6, network: 5 }, opp: 'corp-fin-society', kind: 'club' },
      { id: 'cf-wm', title: 'Part-time job at a wealth management office', start: 5, weeks: 16, hpw: 8, gains: { experience: 18, communication: 8, finance: 4 }, opp: 'part-time-wm', kind: 'internship' },
      { id: 'cf-fair', title: 'Winter Mega Fair: scouting walk', start: 7, weeks: 1, hpw: 3, gains: { network: 3, communication: 3 }, opp: 'mega-fair-scout', kind: 'event' },
      { id: 'cf-stories', title: 'Story bank: 6 stories said out loud', start: 2, weeks: 2, hpw: 3, gains: { interview: 12, communication: 4 }, kind: 'skill' },
      { id: 'cf-mocks', title: 'Biweekly mock interview', start: 6, weeks: 14, hpw: 1, gains: { interview: 22 }, kind: 'skill' },
      { id: 'cf-jnj', title: 'Apply to J&J Summer 2028 Finance Internship when it reopens', start: 22, weeks: 4, hpw: 4, gains: { experience: 3 }, opp: 'jnj-fin-2027', kind: 'internship' },
    ],
    resume: [
      { id: 'c1', section: 'Experience', org: 'Local wealth management office', role: 'Part-time Associate', text: 'Maintained client reporting and reconciliations in Excel', tasks: ['cf-wm'] },
      { id: 'c2', section: 'Leadership', org: 'Corporate Finance Society', role: 'Member', text: 'Attended FP&A and valuation workshops', tasks: ['cf-cfs'] },
      { id: 'c3', section: 'Leadership', org: 'Rutgers Toastmasters', role: 'Member', text: 'Delivered 6 prepared speeches', tasks: ['cf-toast'] },
      { id: 'c4', section: 'Skills', text: 'Excel modeling, three-statement accounting, budgeting', tasks: ['cf-excel'] },
      { id: 'c6', section: 'Projects', org: 'HackRU', role: 'Builder', text: 'Built RU Employed, a voice AI mock interviewer, in 24 hours', tasks: [] },
      { id: 'c5', section: 'Education', text: 'Rutgers Business School, BS Finance, May 2028 · GPA 3.2+ (target)', tasks: ['cf-gpa'] },
    ],
  },
  {
    id: 'consulting', name: 'Consulting', blurb: 'Solve business problems for clients. Heavy on structured talking. RCG and Road to Consulting are the Rutgers on-ramps.',
    target: { communication: 70, interview: 70, finance: 30, technical: 40, experience: 50, network: 45, academics: 55 },
    targetOpp: 'road-to-consulting',
    tasks: [
      { id: 'co-toast', title: 'Toastmasters', start: 1, weeks: 16, hpw: 1.5, gains: { communication: 18, network: 3 }, opp: 'toastmasters', kind: 'club' },
      { id: 'co-bcg', title: 'BCG Launch (register by Mar 29)', start: 2, weeks: 1, hpw: 2, gains: { network: 2 }, opp: 'bcg-launch', kind: 'event' },
      { id: 'co-rap', title: 'Rutgers Consulting Group RAP (less live talking)', start: 5, weeks: 12, hpw: 3, gains: { experience: 10, communication: 4 }, opp: 'rcg-rap', kind: 'club' },
      { id: 'co-excel', title: 'Excel self-study', start: 1, weeks: 5, hpw: 3, gains: { technical: 10 }, opp: 'excel-modeling', kind: 'skill' },
      { id: 'co-gpa', title: 'GPA repair', start: 1, weeks: 18, hpw: 3, gains: { academics: 14 }, opp: 'gpa-repair', kind: 'academics' },
      { id: 'co-tamid', title: 'TAMID: apply with a case-prep story', start: 14, weeks: 10, hpw: 3, gains: { experience: 8, network: 6, communication: 4 }, opp: 'tamid', kind: 'club' },
      { id: 'co-cases', title: 'Case interview practice: 2 cases a week', start: 6, weeks: 14, hpw: 2, gains: { interview: 28, communication: 6 }, kind: 'skill' },
      { id: 'co-rtc', title: 'Road to Consulting application', start: 18, weeks: 3, hpw: 4, gains: { network: 6, experience: 4 }, opp: 'road-to-consulting', kind: 'program' },
    ],
    resume: [
      { id: 'k1', section: 'Experience', org: 'Rutgers Consulting Group', role: 'Analyst, RAP', text: 'Wrote a research report on market entry for a client; synthesized 20+ sources', tasks: ['co-rap'] },
      { id: 'k2', section: 'Leadership', org: 'TAMID Group', role: 'Member', text: 'Consulted for an early-stage company through the TAMID program', tasks: ['co-tamid'] },
      { id: 'k3', section: 'Leadership', org: 'Rutgers Toastmasters', role: 'Member', text: 'Delivered 8 prepared speeches', tasks: ['co-toast'] },
      { id: 'k4', section: 'Skills', text: 'Excel, structured problem solving, market sizing', tasks: ['co-excel'] },
      { id: 'k5', section: 'Education', text: 'Rutgers Business School, BS Finance, May 2028', tasks: ['co-gpa'] },
    ],
  },
  {
    id: 'swe', name: 'Software / Product', blurb: 'Build things with AI. Your strongest score already lives here. Not covered by the Rutgers research yet, so the plan is a sketch.',
    target: { building: 70, interview: 50, communication: 40, experience: 40, network: 20, academics: 32 },
    targetOpp: null,
    tasks: [
      { id: 'sw-proj', title: 'Ship one polished AI product with real users', start: 1, weeks: 8, hpw: 5, gains: { building: 8, experience: 16 }, kind: 'project' },
      { id: 'sw-lc', title: 'Interview prep: 3 problems a week + mock interviews', start: 3, weeks: 12, hpw: 3, gains: { interview: 24, building: 4 }, kind: 'skill' },
      { id: 'sw-toast', title: 'Toastmasters', start: 1, weeks: 10, hpw: 1.5, gains: { communication: 12 }, opp: 'toastmasters', kind: 'club' },
      { id: 'sw-apply', title: 'Apply to 40 software internships', start: 10, weeks: 6, hpw: 4, gains: { experience: 3, network: 4 }, kind: 'internship' },
    ],
    resume: [
      { id: 's1', section: 'Projects', org: 'Self-directed', role: 'Creator', text: 'Built and launched a web app with 500+ users (sample target)', tasks: ['sw-proj'] },
      { id: 's2', section: 'Skills', text: 'JavaScript, Node, HTML/CSS, data structures', tasks: ['sw-lc'] },
      { id: 's3', section: 'Leadership', org: 'Rutgers Toastmasters', role: 'Member', text: 'Delivered 6 prepared speeches', tasks: ['sw-toast'] },
      { id: 's5', section: 'Projects', org: 'HackRU', role: 'Builder', text: 'Built RU Employed, a voice AI mock interviewer, in 24 hours', tasks: [] },
      { id: 's4', section: 'Education', text: 'Rutgers Business School, BS Finance, May 2028', tasks: [] },
    ],
  },
];
