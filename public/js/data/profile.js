// Starting profile, from the baseline assessment (career-map/ayaan-assessment.json, 2026-12-19):
// transcript, LinkedIn and resume, no interview yet. Social and interview scores are Ayaan's own
// estimate (below average / far below average) until the mock interview re-scores them.
//
// Scale for every dimension (benchmarks.json, checked 2026-12-20):
//   50 = typical student actively recruiting for finance/IB internships
//   ~15-38 = typical Rutgers undergrad who is not recruiting (varies by dimension)
//   ~65-72 = typical IB summer analyst offer holder · ~88 = elite
// To plug in new results call importAssessment() in store.js, e.g.
//   { skills: { communication: 48, interview: 35 }, gpa: 3.2, source: 'mock-interview' }

export const DIMENSIONS = {
  communication: { label: 'Social', hint: 'Coffee chats, events, small talk, cold messages. 30 typical Rutgers student · 50 typical recruiter · 70 offer holder' },
  interview:     { label: 'Interview', hint: 'Behavioral story, technicals, poise under pushback. 25 untrained student · 50 passes about half of HireVues · 72 offer holder' },
  finance:       { label: 'Finance technicals', hint: 'Accounting, valuation, EV vs equity value, DCF in words' },
  technical:     { label: 'Excel & modeling', hint: '15 typical student · 30 lookups + pivots + shortcuts · 45 simple 3-statement model · 68 offer holder' },
  building:      { label: 'Using AI', hint: 'Getting real finance work done with Claude and Claude Code. Most students have the tools; few use them for real output.' },
  experience:    { label: 'Experience', hint: 'Internships, jobs, club roles, real shipped projects. 25 typical Rutgers student · 45 recruiter · 70 offer holder' },
  network:       { label: 'Network', hint: 'People who would vouch for you. 15 typical student · 40 recruiter · 65 offer holder' },
  academics:     { label: 'Academics', hint: 'From GPA: 3.0 → 32 · 3.3 → 48 · 3.5 → 63 · 3.7 → 75, plus progress from GPA repair' },
};

// Where each kind of person sits, for the benchmark ticks on the Profile page.
export const BENCHMARKS = {
  communication: { rutgers: 30, recruiter: 50, offer: 70 },
  interview: { rutgers: 25, recruiter: 50, offer: 72 },
  finance: { rutgers: 15, recruiter: 45, offer: 70 },
  technical: { rutgers: 15, recruiter: 45, offer: 68 },
  building: { rutgers: 10, recruiter: 20, offer: 25 },
  experience: { rutgers: 25, recruiter: 45, offer: 70 },
  network: { rutgers: 15, recruiter: 40, offer: 65 },
  academics: { rutgers: 38, recruiter: 50, offer: 70 },
};

export const defaultProfile = () => ({
  name: 'Ayaan Shah',
  school: 'Rutgers Business School–New Brunswick',
  major: 'Finance',
  gradYear: 2028,
  gpa: 3.01,
  skills: {
    communication: 40, // below average (own estimate)
    interview: 20,     // far below average (own estimate)
    finance: 15,
    technical: 10,     // no Excel yet
    building: 25,      // uses Claude Code like most students; a bit above the typical candidate
    experience: 15,
    network: 25,
  },
  experience: [
    { title: 'Volunteer Personal Finance Tutor', org: 'Muslim Center of Greater Princeton', kind: 'job', start: '2022-09', end: '2023-06' },
    { title: 'RU Employed (HackRU)', org: 'Hackathon project', kind: 'project', start: '2025', end: '2025' },
    { title: 'Delivery driver', org: 'DoorDash', kind: 'job', start: '', end: '' },
  ],
  sources: {
    communication: 'own estimate, interview pending',
    interview: 'own estimate, interview pending',
    gpa: 'transcript 2026-12-19',
    experience: 'assessment 2026-12-19',
  },
  weeklyPrepHours: 8,
  // Fixed weekly schedule. day: 0=Sun..6=Sat. Placeholder classes until he enters his real ones.
  schedule: [
    { day: 1, start: '10:20', end: '11:40', label: 'Class (placeholder)' },
    { day: 3, start: '10:20', end: '11:40', label: 'Class (placeholder)' },
    { day: 2, start: '14:00', end: '15:20', label: 'Class (placeholder)' },
    { day: 4, start: '14:00', end: '15:20', label: 'Class (placeholder)' },
  ],
});

// Benchmark mapping, interpolated (benchmarks.json gpa_to_score).
const GPA_TABLE = [[0, 0], [2.0, 2], [2.5, 12], [2.8, 22], [3.0, 32], [3.2, 42], [3.3, 48], [3.4, 55], [3.5, 63], [3.6, 69], [3.7, 75], [3.8, 82], [3.9, 88], [4.0, 92]];
export function academicsFromGpa(gpa) {
  const g = Math.max(0, Math.min(4, Number(gpa) || 0));
  for (let i = 1; i < GPA_TABLE.length; i++) {
    const [g1, s1] = GPA_TABLE[i - 1], [g2, s2] = GPA_TABLE[i];
    if (g <= g2) return Math.round(s1 + ((g - g1) / (g2 - g1)) * (s2 - s1));
  }
  return 92;
}

// Moves that improve the profile most (from the assessment). Doing one pays points and raises scores.
export const MOVES = [
  { id: 'resume-truth', title: 'Back every line on your resume: do the Costco, Celsius and certification sprints in the Resume tab', why: 'Any interviewer asks you to walk through your model. Once you have actually built it, that question is your best moment.', weeks: 0, gains: { experience: 2 }, pts: 50 },
  { id: 'resume-real', title: 'Add what is real: RU Employed (HackRU), your other hackathons, the personal finance tutor role, DoorDash', weeks: 0, gains: { experience: 4 }, pts: 40 },
  { id: 'story-bank', title: 'Write and say out loud 6 stories: about you, why finance, a failure (Spring 2026), teamwork, leadership, a project', weeks: 2, gains: { interview: 12, communication: 4 }, pts: 80 },
  { id: 'excel-basics', title: 'Learn Excel for finance: formulas, lookups, pivot tables, shortcuts', weeks: 3, gains: { technical: 20 }, pts: 80 },
  { id: 'ai-finance-project', title: 'Use Claude to produce one real piece of finance work people use (the EDGAR model builder in the Resume tab)', why: 'Turns "I use AI" into a finished thing interviewers can see.', weeks: 3, gains: { building: 6, experience: 10, interview: 4 }, pts: 120 },
  { id: 'real-model', title: 'Build one 3-statement model with a short write-up you can defend line by line', weeks: 4, gains: { finance: 12, technical: 10, experience: 4 }, pts: 120 },
  { id: 'low-stakes-reps', title: 'Two low-stakes social reps a week for 6 weeks: club meetings, one question per speaker event', weeks: 6, gains: { communication: 10, network: 6 }, pts: 120 },
  { id: 'mock-interview', title: 'Do the real mock interview and re-score', weeks: 0, gains: {}, pts: 60 },
  { id: 'fall26-grades', title: 'Finish strong and keep Spring 2027 free of withdrawals (a 3.5+ term)', why: 'Puts your cumulative near 3.2 and clears most non-banking cutoffs.', weeks: 16, gains: { academics: 10 }, pts: 200 },
];
